import ipaddress
import logging
import threading

from django.conf import settings
from django.core.mail import EmailMessage
from django.db import transaction
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.throttling import BaseThrottle, ScopedRateThrottle
from rest_framework.views import APIView

from apps.core.models import ActivityLog
from apps.profiles.models import Profile, SiteSettings

from .models import ContactMessage
from .serializers import AdminContactMessageSerializer, ContactCreateSerializer

logger = logging.getLogger(__name__)


def client_ip(request):
    """Client IP using DRF's NUM_PROXIES-aware logic (does not trust spoofed X-Forwarded-For)."""
    ident = BaseThrottle().get_ident(request)
    try:
        ipaddress.ip_address(ident)
        return ident
    except ValueError:
        return None


class ContactCreateView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes: list = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "contact"

    def post(self, request):
        serializer = ContactCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        message = serializer.save(
            ip_address=client_ip(request),
            user_agent=request.META.get("HTTP_USER_AGENT", "")[:300],
        )
        ActivityLog.record(ActivityLog.Action.RECEIVED, "message", f"{message.name}: {message.subject}")
        self._notify(message)
        return Response({"id": message.id, "detail": "Message received."}, status=status.HTTP_201_CREATED)

    @staticmethod
    def _notify(message: ContactMessage) -> None:
        if not SiteSettings.load().notify_on_message:
            return
        recipient = settings.CONTACT_NOTIFY_EMAIL or Profile.load().email
        if not recipient:
            return
        email = EmailMessage(
            subject=f"[Portfolio] {message.subject}",
            body=(
                f"Ism: {message.name}\n"
                f"Email: {message.email}\n"
                f"Mavzu: {message.subject}\n"
                f"Vaqt: {message.created_at:%Y-%m-%d %H:%M}\n\n"
                f"{message.message}\n\n"
                "---\n"
                "Javob berish uchun shu xatga \"Reply\" bosing: javob to'g'ridan-to'g'ri yuboruvchiga boradi."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[recipient],
            reply_to=[message.email],
        )

        def send() -> None:
            try:
                email.send(fail_silently=False)
            except Exception:  # The message is already stored; a mail outage must not lose it.
                logger.exception("Failed to send contact notification email")

        if settings.CONTACT_EMAIL_ASYNC:
            # Send in the background so visitors never wait on the mail server.
            transaction.on_commit(lambda: threading.Thread(target=send, daemon=True).start())
        else:
            send()


class AdminContactMessageViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [permissions.IsAdminUser]
    queryset = ContactMessage.objects.all()
    serializer_class = AdminContactMessageSerializer
    filterset_fields = ("is_read",)
    search_fields = ("name", "email", "subject", "message")
    ordering_fields = ("created_at",)
    http_method_names = ["get", "patch", "delete", "post", "head", "options"]

    def perform_destroy(self, instance):
        label = str(instance)
        instance.delete()
        ActivityLog.record(ActivityLog.Action.DELETED, "message", label, self.request.user.username)

    @action(detail=False, methods=["post"], url_path="mark-all-read")
    def mark_all_read(self, request):
        updated = ContactMessage.objects.filter(is_read=False).update(is_read=True)
        return Response({"updated": updated})
