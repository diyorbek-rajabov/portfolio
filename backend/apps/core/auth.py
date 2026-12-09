from django.contrib.auth import get_user_model
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

User = get_user_model()


class StaffTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Issue tokens only to active staff users."""

    default_error_messages = {"no_active_account": "Invalid credentials."}

    def validate(self, attrs):
        data = super().validate(attrs)
        if not self.user.is_staff:
            raise serializers.ValidationError({"detail": "Invalid credentials."})
        return data


class LoginView(TokenObtainPairView):
    serializer_class = StaffTokenObtainPairSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"
    authentication_classes: list = []


class RefreshView(TokenRefreshView):
    authentication_classes: list = []


class LogoutView(APIView):
    """Blacklist a refresh token so it cannot be reused."""

    permission_classes = [permissions.AllowAny]
    authentication_classes: list = []

    def post(self, request):
        token = request.data.get("refresh")
        if token:
            try:
                RefreshToken(token).blacklist()
            except TokenError:
                pass
        return Response(status=status.HTTP_205_RESET_CONTENT)


class MeSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "first_name", "last_name", "is_superuser", "last_login")


class MeView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        return Response(MeSerializer(request.user).data)


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=10)

    def validate(self, attrs):
        from django.contrib.auth.password_validation import validate_password

        user = self.context["request"].user
        if not user.check_password(attrs["current_password"]):
            raise serializers.ValidationError({"current_password": "Current password is incorrect."})
        validate_password(attrs["new_password"], user)
        return attrs


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save(update_fields=["password"])
        return Response({"detail": "Password updated."})
