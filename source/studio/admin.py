from django.contrib import admin
from django.utils.html import format_html

from .models import Entry, Lead, Notice, Shot, Slot, Testimonial, Visit

admin.site.site_header = "Projectory / Studio"
admin.site.site_title = "Projectory"
admin.site.index_title = "Content & operations"


class Shots(admin.TabularInline):
    model = Shot
    extra = 0


@admin.register(Entry)
class Pages(admin.ModelAdmin):
    list_display = ["title", "section", "category", "order", "published", "updated"]
    list_filter = ["section", "published", "category"]
    prepopulated_fields = {"slug": ("title",)}
    list_editable = ["published", "order"]
    search_fields = ["title", "summary", "body"]
    inlines = [Shots]


@admin.register(Lead)
class Enquiries(admin.ModelAdmin):
    list_display = [
        "name",
        "company",
        "services",
        "created",
        "slot",
        "owner",
        "status",
        "follow_up",
    ]
    list_editable = ["owner", "status", "follow_up"]
    list_filter = ["owner", "status", "services", "created"]
    search_fields = ["name", "email", "company", "brief"]
    exclude = ["document"]
    readonly_fields = ["created", "brief_file"]

    def brief_file(self, obj):
        if obj and obj.document:
            return format_html(
                '<a href="/private/brief/{}/">Download submitted PDF (untrusted)</a>',
                obj.pk,
            )
        return "—"


@admin.register(Visit)
class Stats(admin.ModelAdmin):
    list_display = ["path", "day", "count"]
    ordering = ["-day", "-count"]
    date_hierarchy = "day"

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(Notice)
class Mail(admin.ModelAdmin):
    list_display = ["__str__", "lead", "sent", "attempts", "error"]
    list_filter = ["customer", "sent"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(Slot)
class Meetings(admin.ModelAdmin):
    list_display = ["__str__", "booking"]

    def booking(self, obj):
        return getattr(obj, "lead", "Available")


admin.site.register([Shot, Testimonial])
admin.site.index_template = "admin/agency.html"
