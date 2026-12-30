import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator
from django.db import models as m
from django.utils import timezone


class Entry(m.Model):
    TYPES = [(i, i.title()) for i in ["work", "services", "insights", "labs", "about"]]
    section = m.CharField(max_length=20, choices=TYPES)
    slug = m.SlugField(max_length=90)
    title = m.CharField(max_length=150)
    category = m.CharField(max_length=90)
    summary = m.TextField()
    description = m.CharField(
        max_length=200, blank=True, help_text="Custom search snippet"
    )
    body = m.TextField(
        help_text="Blank line between sections. First line of each section is a heading."
    )
    stack = m.CharField(max_length=180, blank=True)
    order = m.PositiveIntegerField(default=10)
    published = m.BooleanField(default=False)
    updated = m.DateTimeField(auto_now=True)
    repo = m.URLField(blank=True)
    link = m.URLField(blank=True, help_text="Optional live link")
    attribution = m.CharField(max_length=220, blank=True)

    class Meta:
        ordering = ["order", "title"]
        constraints = [m.UniqueConstraint(fields=["section", "slug"], name="route")]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return "/" + self.section + "/" + self.slug + "/"

    @property
    def artwork(self):
        drawn = ("brand-voice", "custom-or-off-the-shelf", "local-search",
                 "recall-policy", "crm-handoff", "listing-review")
        return "art-" + self.slug if self.slug in drawn else "desk"

    @property
    def blocks(self):
        return [
            (s.partition("\n")[0], s.partition("\n")[2])
            for s in self.body.replace("\r", "").split("\n\n")
            if s.strip()
        ]

    @property
    def cover(self):
        return next(iter(self.shots.all()), None)

    @property
    def card(self):
        """Cropped preview from tools/images.py, or the full cover for new projects."""
        name = f"work/card-{self.slug}.webp"
        if (settings.BASE_DIR / "assets" / name).exists():
            return "/static/" + name
        return self.cover.src if self.cover else ""

    @property
    def next_entry(self):
        q = Entry.objects.filter(section=self.section, published=True).exclude(
            pk=self.pk
        )
        return q.filter(order__gt=self.order).first() or q.first()


def media_path(obj, name):
    return "work/" + uuid.uuid4().hex + "." + name.split(".")[-1].lower()


class Shot(m.Model):
    entry = m.ForeignKey(Entry, on_delete=m.CASCADE, related_name="shots")
    asset = m.CharField(
        max_length=80, blank=True, help_text="Bundled filename, leave empty on uploads"
    )
    image = m.ImageField(
        upload_to=media_path,
        blank=True,
        validators=[FileExtensionValidator(["png", "jpg", "jpeg", "webp"])],
    )
    alt = m.CharField(max_length=200)
    order = m.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["order", "pk"]

    def clean(self):
        if not (self.asset or self.image):
            raise ValidationError("Choose an image.")
        if self.image and self.image.size > 5000000:
            raise ValidationError("Maximum file size is 5 MB")

    @property
    def src(self):
        return self.image.url if self.image else "/static/work/" + self.asset

    def __str__(self):
        return self.alt


class Testimonial(m.Model):
    quote = m.TextField()
    name = m.CharField(max_length=100)
    role = m.CharField(max_length=120)
    approved = m.BooleanField(default=False, help_text="Publish only with permission")

    def __str__(self):
        return self.name


class Slot(m.Model):
    start = m.DateTimeField(
        unique=True, help_text="30-minute phone call. Times in India."
    )

    def __str__(self):
        return timezone.localtime(self.start).strftime("%d %b %Y · %H:%M IST")

    def clean(self):
        if self.start and (self.start.minute not in [0, 30] or self.start.second):
            raise ValidationError("Use half hour intervals")


class Lead(m.Model):
    STATES = [
        "New",
        "Contacted",
        "Discovery scheduled",
        "Qualified",
        "Proposal sent",
        "Negotiation",
        "Won",
        "Lost",
    ]
    created = m.DateTimeField(auto_now_add=True)
    name = m.CharField(max_length=100)
    email = m.EmailField()
    company = m.CharField(max_length=140, blank=True)
    country = m.CharField(max_length=80, blank=True)
    phone = m.CharField(max_length=40, blank=True)
    website = m.URLField(blank=True)
    services = m.CharField(max_length=200)
    timeline = m.CharField(max_length=60)
    brief = m.TextField(max_length=4000)
    owner = m.ForeignKey(
        "auth.User",
        on_delete=m.SET_NULL,
        null=True,
        blank=True,
        limit_choices_to={"is_staff": True},
    )
    document = m.FileField(
        upload_to="briefs/%Y/%m/",
        blank=True,
        validators=[FileExtensionValidator(["pdf"])],
    )
    attachment = m.URLField(
        blank=True, help_text="Optional link to a file or project brief"
    )
    slot = m.OneToOneField(Slot, on_delete=m.PROTECT, null=True, blank=True)
    status = m.CharField(max_length=40, choices=[(i, i) for i in STATES], default="New")
    notes = m.TextField(blank=True)
    follow_up = m.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.name} · {self.services}"


class Notice(m.Model):
    lead = m.ForeignKey(Lead, on_delete=m.CASCADE)
    customer = m.BooleanField()
    sent = m.DateTimeField(null=True, blank=True)
    attempts = m.PositiveIntegerField(default=0)
    error = m.CharField(max_length=80, blank=True)

    def __str__(self):
        return ("Receipt" if self.customer else "Team alert") + " #" + str(self.lead_id)


class Visit(m.Model):
    day = m.DateField(default=timezone.localdate)
    path = m.CharField(max_length=190)
    count = m.PositiveIntegerField(default=0)

    class Meta:
        constraints = [m.UniqueConstraint(fields=["day", "path"], name="daily_visits")]

    def __str__(self):
        return self.path
