from django.conf import settings as s
from django.core.mail import send_mail
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from studio.models import Notice


class Command(BaseCommand):
    help = (
        "Deliver pending receipts and internal notifications. Schedule once per minute."
    )

    def handle(self, **kwargs):
        if not all([s.INBOX, s.EMAIL_HOST, s.DEFAULT_FROM_EMAIL]):
            raise CommandError("Set INBOX, FROM_EMAIL and SMTP_HOST")
        for pk in Notice.objects.filter(sent=None, attempts__lt=6).values_list(
            "pk", flat=True
        )[:50]:
            with transaction.atomic():
                n = Notice.objects.select_for_update().get(pk=pk)
                if n.sent:
                    continue
                l = n.lead
                title = "Projectory Labs | Enquiry #" + str(l.pk)
                text = "Thank you for contacting Projectory Labs. Your brief is in our inbox."
                if l.slot:
                    text += " Your call is booked for " + str(l.slot) + "."
                if not n.customer:
                    text = (
                        "New brief. Review it at "
                        + s.ORIGIN
                        + "/admin/studio/lead/"
                        + str(l.pk)
                        + "/change/"
                    )
                n.attempts += 1
                try:
                    if not send_mail(
                        title,
                        text,
                        s.DEFAULT_FROM_EMAIL,
                        [l.email if n.customer else s.INBOX],
                    ):
                        raise ValueError()
                    n.sent = timezone.now()
                    n.error = ""
                except Exception as e:
                    n.error = type(e).__name__
                n.save()
