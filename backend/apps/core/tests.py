import io
import shutil
import tempfile

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.http import Http404
from django.test import RequestFactory, TestCase, override_settings
from PIL import Image
from rest_framework.test import APITestCase

from apps.contact.models import ContactMessage
from apps.core.models import ActivityLog
from apps.experience.models import Experience
from apps.profiles.models import Profile
from apps.projects.models import Project, ProjectImage, Technology

User = get_user_model()
MEDIA_ROOT = tempfile.mkdtemp()


def make_image(name="shot.png"):
    buffer = io.BytesIO()
    Image.new("RGB", (40, 30), "#36d6b0").save(buffer, "PNG")
    return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/png")


@override_settings(MEDIA_ROOT=MEDIA_ROOT)
class BaseAPITest(APITestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(MEDIA_ROOT, ignore_errors=True)

    def setUp(self):
        cache.clear()  # reset throttling between tests
        self.admin = User.objects.create_user("admin", "admin@example.com", "a-very-strong-pass-123", is_staff=True)
        self.user = User.objects.create_user("visitor", "v@example.com", "a-very-strong-pass-123")

    def login(self, username="admin"):
        res = self.client.post("/api/auth/token/", {"username": username, "password": "a-very-strong-pass-123"})
        self.assertEqual(res.status_code, 200, res.content)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        return res.data


class PublicApiTests(BaseAPITest):
    def setUp(self):
        super().setUp()
        call_command("seed_content", verbosity=0)

    def test_health(self):
        res = self.client.get("/api/health/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["database"], "ok")

    def test_site_profile_and_settings(self):
        res = self.client.get("/api/public/site/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("profile", res.data)
        self.assertIn("settings", res.data)
        self.assertNotIn("notify_on_message", res.data["settings"])

    def test_only_published_projects_are_listed(self):
        Project.objects.filter(slug="taskforge").update(is_published=False)
        res = self.client.get("/api/public/projects/")
        slugs = [p["slug"] for p in res.data]
        self.assertNotIn("taskforge", slugs)
        self.assertEqual(self.client.get("/api/public/projects/taskforge/").status_code, 404)

    def test_project_detail_has_neighbours(self):
        res = self.client.get("/api/public/projects/ledgerline/")
        self.assertEqual(res.status_code, 200)
        self.assertIsNotNone(res.data["next"])
        self.assertNotIn("is_published", res.data)

    def test_public_endpoints_are_read_only(self):
        self.assertEqual(self.client.post("/api/public/projects/", {}).status_code, 405)
        self.assertEqual(self.client.delete("/api/public/services/1/").status_code, 405)

    def test_skills_grouped(self):
        res = self.client.get("/api/public/skills/")
        self.assertEqual(res.status_code, 200)
        self.assertTrue(all("skills" in c for c in res.data))


class ContactTests(BaseAPITest):
    payload = {
        "name": "Jane Doe",
        "email": "jane@example.com",
        "subject": "Project inquiry",
        "message": "Hello, I would like to discuss a project.",
        "language": "en",
    }

    def test_message_is_stored(self):
        res = self.client.post("/api/public/contact/", self.payload, format="json")
        self.assertEqual(res.status_code, 201, res.content)
        message = ContactMessage.objects.get()
        self.assertEqual(message.email, "jane@example.com")
        self.assertFalse(message.is_read)
        self.assertTrue(ActivityLog.objects.filter(action="received").exists())

    @override_settings(
        EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
        CONTACT_EMAIL_ASYNC=False,
        CONTACT_NOTIFY_EMAIL="owner@example.com",
    )
    def test_notification_email_is_sent_with_reply_to(self):
        from django.core import mail

        res = self.client.post("/api/public/contact/", self.payload, format="json")
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(len(mail.outbox), 1)
        sent = mail.outbox[0]
        self.assertEqual(sent.to, ["owner@example.com"])
        self.assertEqual(sent.reply_to, ["jane@example.com"])
        self.assertIn("Project inquiry", sent.subject)
        self.assertIn("Hello, I would like to discuss a project.", sent.body)

    def test_validation_errors(self):
        res = self.client.post("/api/public/contact/", {**self.payload, "email": "bad", "message": "short"}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("email", res.data)
        self.assertIn("message", res.data)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_honeypot_rejects_bots(self):
        res = self.client.post("/api/public/contact/", {**self.payload, "website": "http://spam"}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_rate_limited(self):
        statuses = [self.client.post("/api/public/contact/", self.payload, format="json").status_code for _ in range(7)]
        self.assertIn(429, statuses)


class AuthTests(BaseAPITest):
    def test_admin_endpoints_require_auth(self):
        for url in ("/api/admin/projects/", "/api/admin/messages/", "/api/admin/dashboard/", "/api/admin/profile/"):
            self.assertEqual(self.client.get(url).status_code, 401, url)

    def test_non_staff_cannot_obtain_token(self):
        res = self.client.post("/api/auth/token/", {"username": "visitor", "password": "a-very-strong-pass-123"})
        self.assertNotEqual(res.status_code, 200)
        self.assertNotIn("access", res.data)

    def test_wrong_password(self):
        res = self.client.post("/api/auth/token/", {"username": "admin", "password": "nope"})
        self.assertEqual(res.status_code, 401)

    def test_staff_login_me_refresh_and_logout(self):
        tokens = self.login()
        me = self.client.get("/api/auth/me/")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["username"], "admin")
        self.assertNotIn("password", me.data)

        refreshed = self.client.post("/api/auth/token/refresh/", {"refresh": tokens["refresh"]})
        self.assertEqual(refreshed.status_code, 200)
        # rotated: the old refresh token is now blacklisted
        self.assertEqual(self.client.post("/api/auth/token/refresh/", {"refresh": tokens["refresh"]}).status_code, 401)

        self.client.post("/api/auth/logout/", {"refresh": refreshed.data["refresh"]})
        self.assertEqual(
            self.client.post("/api/auth/token/refresh/", {"refresh": refreshed.data["refresh"]}).status_code, 401
        )

    def test_change_password(self):
        self.login()
        bad = self.client.post("/api/auth/change-password/", {"current_password": "x", "new_password": "another-strong-pass-9"})
        self.assertEqual(bad.status_code, 400)
        ok = self.client.post(
            "/api/auth/change-password/",
            {"current_password": "a-very-strong-pass-123", "new_password": "another-strong-pass-9"},
        )
        self.assertEqual(ok.status_code, 200)
        self.admin.refresh_from_db()
        self.assertTrue(self.admin.check_password("another-strong-pass-9"))

    def test_regular_user_token_cannot_access_admin(self):
        from rest_framework_simplejwt.tokens import RefreshToken

        token = RefreshToken.for_user(self.user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(self.client.get("/api/admin/projects/").status_code, 403)


class AdminCrudTests(BaseAPITest):
    def setUp(self):
        super().setUp()
        self.login()

    def test_project_crud_with_images(self):
        tech = Technology.objects.create(name="React", icon="react")
        res = self.client.post(
            "/api/admin/projects/",
            {"slug": "demo", "title_uz": "Demo", "title_en": "Demo", "technology_ids": [tech.id], "is_published": True},
            format="json",
        )
        self.assertEqual(res.status_code, 201, res.content)
        pid = res.data["id"]
        self.assertEqual(res.data["technologies"][0]["name"], "React")

        # cover upload (multipart) then clear it
        res = self.client.patch(f"/api/admin/projects/{pid}/", {"cover_image": make_image()}, format="multipart")
        self.assertEqual(res.status_code, 200, res.content)
        self.assertTrue(res.data["cover_image"])
        res = self.client.patch(f"/api/admin/projects/{pid}/", {"cover_image": ""}, format="json")
        self.assertEqual(res.status_code, 200, res.content)
        self.assertIsNone(res.data["cover_image"])

        # gallery
        res = self.client.post("/api/admin/project-images/", {"project": pid, "image": make_image(), "order": 1}, format="multipart")
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(ProjectImage.objects.filter(project_id=pid).count(), 1)

        # duplicate slug is rejected
        dup = self.client.post("/api/admin/projects/", {"slug": "demo", "title_uz": "X", "title_en": "X"}, format="json")
        self.assertEqual(dup.status_code, 400)
        self.assertIn("slug", dup.data)

        # publish toggle, search, delete
        self.client.patch(f"/api/admin/projects/{pid}/", {"is_published": False}, format="json")
        self.assertEqual(self.client.get("/api/public/projects/").data, [])
        self.assertEqual(len(self.client.get("/api/admin/projects/?search=demo").data), 1)
        self.assertEqual(self.client.delete(f"/api/admin/projects/{pid}/").status_code, 204)
        self.assertFalse(ProjectImage.objects.exists())

    def test_rejects_non_image_upload(self):
        res = self.client.post(
            "/api/admin/projects/",
            {"slug": "bad", "title_uz": "B", "title_en": "B", "cover_image": SimpleUploadedFile("x.png", b"not an image")},
            format="multipart",
        )
        self.assertEqual(res.status_code, 400)

    def test_experience_validation_and_current(self):
        bad = self.client.post(
            "/api/admin/experience/",
            {"role_uz": "R", "role_en": "R", "company": "C", "start_date": "2024-05-01", "end_date": "2023-01-01"},
            format="json",
        )
        self.assertEqual(bad.status_code, 400)
        ok = self.client.post(
            "/api/admin/experience/",
            {"role_uz": "R", "role_en": "R", "company": "C", "start_date": "2024-05-01", "end_date": "2025-01-01", "is_current": True, "tags": ["React"]},
            format="json",
        )
        self.assertEqual(ok.status_code, 201, ok.content)
        self.assertIsNone(Experience.objects.get().end_date)

    def test_profile_singleton_update_and_cv_validation(self):
        res = self.client.patch("/api/admin/profile/", {"name": "Ada Lovelace", "initials": "AL"}, format="json")
        self.assertEqual(res.status_code, 200, res.content)
        self.assertEqual(Profile.load().name, "Ada Lovelace")
        bad_cv = self.client.patch(
            "/api/admin/profile/", {"cv_file": SimpleUploadedFile("cv.exe", b"MZ")}, format="multipart"
        )
        self.assertEqual(bad_cv.status_code, 400)
        cv = self.client.patch(
            "/api/admin/profile/", {"cv_file": SimpleUploadedFile("cv.pdf", b"%PDF-1.4", content_type="application/pdf")}, format="multipart"
        )
        self.assertEqual(cv.status_code, 200, cv.content)
        self.assertTrue(cv.data["cv_file"].endswith(".pdf"))

    def test_messages_management(self):
        m = ContactMessage.objects.create(name="A", email="a@a.com", subject="Hi", message="Hello there friend")
        res = self.client.patch(f"/api/admin/messages/{m.id}/", {"is_read": True, "message": "tampered"}, format="json")
        self.assertEqual(res.status_code, 200)
        m.refresh_from_db()
        self.assertTrue(m.is_read)
        self.assertEqual(m.message, "Hello there friend")  # read-only fields stay untouched
        self.assertEqual(len(self.client.get("/api/admin/messages/?is_read=false").data), 0)
        ContactMessage.objects.create(name="B", email="b@b.com", subject="Yo", message="Another message here")
        self.assertEqual(self.client.post("/api/admin/messages/mark-all-read/").data["updated"], 1)
        self.assertEqual(self.client.delete(f"/api/admin/messages/{m.id}/").status_code, 204)

    def test_dashboard(self):
        res = self.client.get("/api/admin/dashboard/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("projects", res.data["stats"])



@override_settings(
    STORAGES={
        "default": {"BACKEND": "apps.core.storage.DatabaseMediaStorage"},
        "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
    }
)
class DatabaseMediaStorageTests(TestCase):
    """Uploaded media survive a wiped disk: they live in the database and are served from there."""

    def test_save_open_url_and_delete(self):
        from django.core.files.base import ContentFile

        from apps.core.models import StoredFile
        from apps.core.storage import DatabaseMediaStorage

        storage = DatabaseMediaStorage()
        name = storage.save("projects/covers/shot.png", ContentFile(b"png-bytes", name="shot.png"))
        self.assertEqual(name, "projects/covers/shot.png")
        again = storage.save("projects/covers/shot.png", ContentFile(b"other", name="shot.png"))
        self.assertNotEqual(again, name)
        self.assertEqual(storage.open(name).read(), b"png-bytes")
        self.assertEqual(storage.size(name), 9)
        self.assertEqual(storage.url(name), "/media/projects/covers/shot.png")
        self.assertEqual(StoredFile.objects.get(name=name).content_type, "image/png")
        storage.delete(name)
        self.assertFalse(storage.exists(name))

    def test_media_view_serves_bytes_with_cache_headers(self):
        from apps.core.models import StoredFile
        from apps.core.views import media_file

        StoredFile.objects.create(name="profile/me.jpg", content=b"jpeg", content_type="image/jpeg", size=4)
        request = RequestFactory().get("/media/profile/me.jpg")
        response = media_file(request, "profile/me.jpg")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.content, b"jpeg")
        self.assertEqual(response["Content-Type"], "image/jpeg")
        self.assertIn("immutable", response["Cache-Control"])
        with self.assertRaises(Http404):
            media_file(RequestFactory().get("/media/missing.jpg"), "missing.jpg")
