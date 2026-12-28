from datetime import timedelta

from django import template
from django.conf import settings
from django.db.models import Sum
from django.utils import timezone

from .models import Lead, Notice, Visit

register = template.Library()


@register.inclusion_tag("admin/overview.html", takes_context=True)
def overview(context):
    user = context["request"].user
    summary = {}
    if user.has_perm("studio.view_lead"):
        summary["see_leads"] = True
        summary["open_count"] = Lead.objects.filter(status="New").count()
        summary["follow"] = (
            Lead.objects.filter(follow_up__lte=timezone.localdate())
            .exclude(status__in=["Won", "Lost"])
            .count()
        )
        summary["appointments"] = Lead.objects.filter(
            slot__start__gt=timezone.now()
        ).order_by("slot__start")[:5]
    if user.has_perm("studio.view_notice"):
        summary["can_notify"] = bool(
            settings.INBOX and settings.EMAIL_HOST and settings.DEFAULT_FROM_EMAIL
        )
        summary["pending"] = Notice.objects.filter(sent=None).count()
    if user.has_perm("studio.view_visit"):
        summary["pages"] = (
            Visit.objects.filter(day__gte=timezone.localdate() - timedelta(days=6))
            .values("path")
            .annotate(total=Sum("count"))
            .order_by("-total")[:5]
        )
    return summary
