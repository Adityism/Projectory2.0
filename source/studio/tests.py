from datetime import timedelta

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core import mail
from django.core.management import call_command
from django.test import Client, TestCase, override_settings
from django.utils import timezone

from .models import Entry, Lead, Notice, Slot


@override_settings(
    CACHES={"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}},
    EMAIL_HOST="localhost",
    DEFAULT_FROM_EMAIL="test@example.org",
    INBOX="sales@example.org",
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
)
class Website(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed")

    def setUp(self):
        self.data = dict(
            services=["Automation", "Engineering"],
            name="Demo",
            email="reader@example.org",
            country="India",
            timeline="Flexible",
            brief="Fresh brief",
            consent="on",
        )

    def test_enquiry(self):
        self.assertRedirects(self.client.post("/contact/", self.data), "/thank-you/")
        self.assertEqual(Lead.objects.get().services, "Automation, Engineering")
        self.assertEqual(Notice.objects.count(), 2)
        call_command("deliver")
        call_command("deliver")
        self.assertEqual(len(mail.outbox), 2)
        self.assertEqual(
            {m.to[0] for m in mail.outbox}, {"sales@example.org", "reader@example.org"}
        )
        self.assertRedirects(Client().get("/thank-you/"), "/contact/")

    def test_short_enquiry(self):
        required = {k: self.data[k] for k in ("name", "email", "brief", "consent")}
        self.assertRedirects(self.client.post("/contact/", required), "/thank-you/")
        lead = Lead.objects.get()
        self.assertEqual(lead.services, "Help me decide")
        self.assertEqual(lead.timeline, "Flexible")
        self.assertEqual(lead.country, "")
        self.assertEqual(Notice.objects.count(), 2)

    def test_home_feature(self):
        response = self.client.get("/")
        self.assertContains(response, 'href="/work/forward/"', count=1)
        Entry.objects.filter(section="work", slug="forward").update(published=False)
        self.assertNotContains(self.client.get("/"), 'href="/work/forward/"')

    def test_consent(self):
        for key, value in [
            ("email", "bad"),
            ("company_url", "oops"),
            ("consent", ""),
            ("services", "no"),
            ("brief", ""),
            ("attachment", "javascript:alert()"),
        ]:
            self.assertEqual(
                self.client.post(
                    "/contact/", dict(self.data, **{key: value})
                ).status_code,
                200,
            )
        self.assertFalse(Lead.objects.exists())
        self.assertEqual(
            Client(enforce_csrf_checks=True).post("/contact/", self.data).status_code,
            403,
        )

    def test_booking(self):
        slot = Slot.objects.create(
            start=(timezone.now() + timedelta(days=3)).replace(
                minute=0, second=0, microsecond=0
            )
        )
        self.data["slot"] = slot.pk
        self.assertEqual(self.client.post("/contact/", self.data).status_code, 200)
        self.data["phone"] = "+91 1234567890"
        self.assertRedirects(self.client.post("/contact/", self.data), "/thank-you/")
        self.assertEqual(self.client.post("/contact/", self.data).status_code, 200)
        self.assertEqual(Lead.objects.get().slot, slot)
        self.assertEqual(Lead.objects.get().status, "Discovery scheduled")

    def test_drafts(self):
        p = Entry.objects.get(slug="bluarmor")
        p.published = False
        p.save()
        self.assertNotContains(self.client.get("/sitemap.xml"), p.get_absolute_url())
        self.assertEqual(self.client.get(p.get_absolute_url()).status_code, 404)

    def test_admin(self):
        u = get_user_model().objects.create_user(username="editor", is_staff=True)
        u.groups.add(Group.objects.get(name="Editors"))
        self.client.force_login(u, backend="django.contrib.auth.backends.ModelBackend")
        self.assertEqual(self.client.get("/admin/studio/entry/").status_code, 200)
        self.assertEqual(self.client.get("/admin/studio/lead/").status_code, 403)

    def test_routes(self):
        call_command("seed")
        self.assertEqual(Entry.objects.count(), 38)
        for x in Entry.objects.all():
            self.assertContains(self.client.get(x.get_absolute_url()), "<h1>")
        self.assertContains(self.client.get("/feed.xml"), "Insights")
        self.assertEqual(self.client.get("/not-present/").status_code, 404)

    def test_private_pdf(self):
        import tempfile

        from django.core.files.uploadedfile import SimpleUploadedFile

        with (
            tempfile.TemporaryDirectory() as folder,
            override_settings(MEDIA_ROOT=folder),
        ):
            self.data["document"] = SimpleUploadedFile("brief.pdf", b"not pdf")
            self.assertEqual(self.client.post("/contact/", self.data).status_code, 200)
            self.data["document"] = SimpleUploadedFile("brief.pdf", b"%PDF-1.4\n%%EOF")
            self.assertRedirects(
                self.client.post("/contact/", self.data), "/thank-you/"
            )
            lead = Lead.objects.get()
            url = "/private/brief/" + str(lead.pk) + "/"
            self.assertEqual(self.client.get(url).status_code, 403)
            self.assertEqual(self.client.get(lead.document.url).status_code, 404)
            u = get_user_model().objects.create_user(username="sales", is_staff=True)
            u.groups.add(Group.objects.get(name="Sales"))
            self.client.force_login(
                u, backend="django.contrib.auth.backends.ModelBackend"
            )
            self.assertIn("attachment", self.client.get(url)["Content-Disposition"])

    def test_failed_delivery(self):
        self.client.post("/contact/", self.data)
        with self.settings(
            EMAIL_BACKEND="django.core.mail.backends.dummy.EmailBackend"
        ):
            from unittest.mock import patch

            with patch(
                "studio.management.commands.deliver.send_mail", side_effect=TimeoutError
            ):
                call_command("deliver")
        self.assertEqual(
            Notice.objects.filter(sent=None, attempts=1, error="TimeoutError").count(),
            2,
        )
        call_command("deliver")
        self.assertEqual(len(mail.outbox), 2)
