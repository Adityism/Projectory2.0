import hashlib
import json
import logging
import mimetypes
from xml.sax.saxutils import escape

from django.conf import settings as cfg
from django.core.cache import cache
from django.db import IntegrityError, transaction
from django.db.models import F
from django.http import FileResponse, Http404, HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.utils.feedgenerator import Rss201rev2Feed
from django.views.decorators.cache import never_cache

from .editions import slugs
from .forms import Brief
from .models import Entry, Lead, Notice, Slot, Testimonial, Visit


def entries(section):
    return Entry.objects.filter(section=section, published=True).prefetch_related(
        "shots"
    )


def context(request):
    return dict(
        origin=cfg.ORIGIN,
        live=cfg.LIVE,
        nav_services=entries("services"),
        calendar=cfg.CALENDAR,
    )


def metrics(get_response):
    def middleware(req):
        response = get_response(req)
        if req.path.startswith(("/thank-you/", "/private/")):
            response["Cache-Control"] = "no-store, private"
        if not cfg.LIVE:
            response["X-Robots-Tag"] = "noindex, nofollow"
        if req.path.startswith(("/admin/", "/private/", "/thank-you/")):
            response["X-Robots-Tag"] = "noindex, nofollow"
        else:
            response["Content-Security-Policy"] = (
                "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
            )
            if (
                req.method == "GET"
                and response.status_code == 200
                and response.get("Content-Type", "").startswith("text/html")
            ):
                try:
                    v, _ = Visit.objects.get_or_create(
                        day=timezone.localdate(), path=req.path[:190]
                    )
                    Visit.objects.filter(pk=v.pk).update(count=F("count") + 1)
                except Exception:
                    logging.exception("Analytics failed")
        return response

    return middleware


heads = {
    "home": (
        "Digital agency for design, software, SEO & automation",
        "Projectory Labs designs websites, builds software and automates business operations for companies in India and around the world.",
    ),
    "work": (
        "Selected work",
        "Try our open-source adaptations, then explore earlier builds and research.",
    ),
    "services": (
        "Services",
        "Choose a service to see what we make and try it for yourself.",
    ),
    "labs": (
        "Labs",
        "Free tools for scoping projects, checking websites and planning marketing. Your inputs stay in your browser.",
    ),
    "insights": (
        "Insights",
        "The decisions behind our work, from a single line of copy to a new piece of software.",
    ),
    "careers": ("Careers", "Help us find new clients and shape the projects we take on."),
    "about": (
        "About us",
        "We’re Projectory Labs. Designers, developers and marketers working together from the first sketch to the first enquiry.",
    ),
    "contact": (
        "Start a project",
        "Tell us what you want to build or improve. We’ll use your brief to plan our first conversation.",
    ),
    "privacy": (
        "Privacy policy",
        "How we collect and handle information on this website.",
    ),
    "terms": (
        "Terms of use",
        "Using our website, open-source project references and interactive tools.",
    ),
    "thank-you": ("Brief received", "Your enquiry is saved."),
}


def page(request, section="home", slug=None):
    if (
        section in ["contact", "home"]
        and request.path != "/"
        or slug
        and section not in ["work", "services", "labs", "insights", "about"]
    ):
        raise Http404
    obj = None
    if slug:
        obj = get_object_or_404(entries(section), slug=slug)
        title, desc = obj.title, obj.description or obj.summary
    elif section in heads:
        title, desc = heads[section]
    else:
        raise Http404
    if section == "thank-you" and not request.session.get("receipt"):
        return redirect("/contact/")
    d = dict(
        section=section,
        entry=obj,
        title=title,
        description=desc,
        items=entries(section),
        editions=slugs,
        highlights=entries("work").filter(slug__in=slugs[:3]),
        work=entries("work").filter(slug__in=slugs[3:]),
        preview=entries("work").filter(slug="recall").first(),
        articles=entries("insights")[:3],
        quotes=Testimonial.objects.filter(approved=True),
        receipt=request.session.get("receipt"),
    )
    if obj and section in ["services", "insights"]:
        d["related"] = (
            entries("work" if section == "services" else "services")
            .filter(slug=obj.attribution)
            .first()
        )
    if obj and section == "work":
        d["links"] = entries("services").filter(attribution=slug)[:3]
    if section == "about":
        d["team"] = entries("about")
    schema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "Projectory Labs",
        "url": cfg.ORIGIN,
        "logo": cfg.ORIGIN + "/static/projectory.svg",
    }
    if obj:
        schema = {
            "@context": "https://schema.org",
            "@type": {
                "services": "Service",
                "insights": "Article",
                "labs": "WebApplication",
            }.get(section, "CreativeWork"),
            "name": title,
            "description": desc,
            "url": cfg.ORIGIN + request.path,
        }
    d["schema"] = json.dumps(schema).replace("<", r"\u003c")
    return render(request, "page.html", d)


@never_cache
def contact(request):
    form = Brief(
        request.POST if request.method == "POST" else None, request.FILES or None
    )
    if request.method == "POST" and form.is_valid():
        key = (
            "brief-"
            + hashlib.sha256(
                (cfg.SECRET_KEY + request.META.get("REMOTE_ADDR", "")).encode()
            ).hexdigest()
        )
        cache.add(key, 0, 600)
        if cache.incr(key) > 8:
            form.add_error(
                None,
                "Too many requests. Please try again in ten minutes or use WhatsApp.",
            )
        else:
            try:
                with transaction.atomic():
                    lead = form.save(commit=False)
                    if lead.slot_id:
                        Slot.objects.select_for_update().get(pk=lead.slot_id)
                        lead.status = "Discovery scheduled"
                    lead.save()
                    Notice.objects.bulk_create(
                        [Notice(lead=lead, customer=c) for c in (True, False)]
                    )
                request.session["receipt"] = {
                    "id": lead.pk,
                    "slot": str(lead.slot) if lead.slot else "",
                }
                return redirect("/thank-you/")
            except (IntegrityError, Slot.DoesNotExist):
                form.add_error(
                    "slot", "This time has just been taken. Choose another slot."
                )
    title, desc = heads["contact"]
    return render(
        request,
        "page.html",
        dict(section="contact", form=form, title=title, description=desc, exporting=getattr(cfg, "EXPORTING", False)),
    )


def xml(request):
    paths = (
        ["/"]
        + ["/" + s + "/" for s in heads if s not in ("home", "thank-you")]
        + [p.get_absolute_url() for p in Entry.objects.filter(published=True)]
    )
    return HttpResponse(
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        + "".join("<url><loc>" + escape(cfg.ORIGIN + p) + "</loc></url>" for p in paths)
        + "</urlset>",
        content_type="application/xml",
    )


def robots(r):
    return HttpResponse(
        "User-agent: *\nDisallow: /admin/\nDisallow: /thank-you/\nSitemap: "
        + cfg.ORIGIN
        + "/sitemap.xml"
        if cfg.LIVE
        else "User-agent: *\nDisallow: /",
        content_type="text/plain",
    )


def rss(r):
    f = Rss201rev2Feed(
        title="Projectory Insights",
        link=cfg.ORIGIN + "/insights/",
        description=heads["insights"][1],
    )
    for a in entries("insights"):
        f.add_item(
            title=a.title,
            link=cfg.ORIGIN + a.get_absolute_url(),
            description=a.summary,
            pubdate=a.updated,
        )
    return HttpResponse(f.writeString("utf-8"), content_type="application/rss+xml")


from django.contrib.auth.decorators import permission_required


@permission_required("studio.view_lead", raise_exception=True)
@never_cache
def download(request, pk):
    obj = get_object_or_404(Lead, pk=pk)
    if not obj.document:
        raise Http404
    result = FileResponse(
        obj.document.open("rb"),
        as_attachment=True,
        filename=f"brief-{pk}.pdf",
        content_type="application/octet-stream",
    )
    result["Content-Security-Policy"] = "sandbox"
    return result


def media(req, file):
    from .models import Shot

    shot = get_object_or_404(Shot, image="work/" + file, entry__published=True)
    return FileResponse(
        shot.image.open("rb"), content_type=mimetypes.guess_type(file)[0]
    )
