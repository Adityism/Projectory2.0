"""Run mail queue and daily maintenance alongside the web process."""

import logging
import time
from datetime import timedelta

from axes.models import AccessAttempt, AccessLog
from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.db import close_old_connections
from django.utils import timezone

from studio.models import Notice


class Command(BaseCommand):
    help = "Foreground notification worker. Run just one instance."

    def handle(self, **options):
        if not all((settings.INBOX, settings.EMAIL_HOST, settings.DEFAULT_FROM_EMAIL)):
            raise RuntimeError(
                "Set the SMTP sender and sales inbox before enabling delivery"
            )
        cleaned = None
        while True:
            close_old_connections()
            try:
                if cleaned != timezone.localdate():
                    call_command("clearsessions")
                    cutoff = timezone.now() - timedelta(days=30)
                    AccessAttempt.objects.filter(attempt_time__lt=cutoff).delete()
                    AccessLog.objects.filter(attempt_time__lt=cutoff).delete()
                    cleaned = timezone.localdate()
                call_command("deliver")
                if Notice.objects.filter(sent=None, attempts__gte=6).exists():
                    logging.error("Delivery exhausted retries. Review pending notices.")
            except Exception:
                logging.exception("Worker tick failed")
            time.sleep(60)
