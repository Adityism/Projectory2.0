from django.contrib.auth.models import Group, Permission
from django.core.management.base import BaseCommand
from django.db import transaction

from studio.editions import editions
from studio.content import articles, projects, services, tools
from studio.models import Entry, Shot


class Command(BaseCommand):
    help = "Install launch content without overwriting editorial changes"

    @transaction.atomic
    def handle(self, **kwargs):
        def create(section, slug, title, cat, summary, body, n, **extra):
            return Entry.objects.get_or_create(
                section=section,
                slug=slug,
                defaults=dict(
                    title=title,
                    category=cat,
                    summary=summary,
                    body=body,
                    order=n,
                    published=True,
                    **extra,
                ),
            )

        for i, (slug, name, category, upstream, feature, summary, usage, decision, stack) in enumerate(editions):
            obj, new = create(
                "work", slug, name, category, summary,
                f"Try {feature.lower()}\n{usage}\n\nBehind the design\n{decision}", i,
                attribution=f"Projectory Labs adaptation of {upstream} · MIT licence",
                stack=stack, link=f"https://github.com/{upstream}",
                repo=f"https://github.com/Adityism/projectory-source-archives/blob/main/{name}.zip",
            )
            if new:
                Shot.objects.create(entry=obj, asset=f"{slug}.webp", alt=f"{feature} · Projectory Labs edition", order=0)
                Shot.objects.create(entry=obj, asset=f"{slug}-source.webp", alt=f"Original {name} interface · {upstream}", order=1)

        for i, (slug, t, c, s, r, att, shots, body) in enumerate(projects):
            obj, new = create(
                "work",
                slug,
                t,
                c,
                s,
                body,
                i + len(editions),
                attribution=att,
                stack=[
                    "React, Vite, Firebase",
                    "Python, FastAPI, React, SQLite",
                    "HTML, CSS, JavaScript",
                    "React, Redux Toolkit, React Router",
                    "Machine learning, semantic analysis",
                ][i],
                repo="https://github.com/Adityism/" + r,
                link="https://adityism.github.io/recall-agent-memory/"
                if slug == "recall"
                else "",
            )
            if new:
                for j, (img, alt) in enumerate(shots):
                    Shot.objects.create(
                        entry=obj, asset=img + ".webp", alt=alt, order=j
                    )
        examples = {
            "brand-identity": "freeframe", "ui-ux-design":"forward", "ecommerce":"forward",
            "custom-software":"tallyo", "mobile-apps":"pocketwatch", "saas-mvp":"chronex",
            "business-automation":"instaauto", "social-media-automation":"chronex",
            "content-strategy":"chronex", "conversion":"forward", "crm":"instaauto",
        }
        for i, (slug, t, c, s, first, how, end, q, a, rel) in enumerate(services):
            create(
                "services",
                slug,
                t,
                c,
                s,
                f"Where we start\n{first}\n\nHow we work\n{how}\n\nWhat you receive\n{end}\n\n{q}\n{a}",
                i,
                attribution=examples.get(slug, rel),
            )
        for i, (slug, t, c, s, body, rel) in enumerate(articles):
            create("insights", slug, t, c, s, body, i, attribution=rel)
        for i, (slug, t, c, s) in enumerate(tools):
            create(
                "labs",
                slug,
                t,
                c,
                s,
                "Local processing\nInputs stay in this browser until you choose to share them.",
                i,
            )
        for role, models in [
            ("Editors", ["entry", "shot", "testimonial"]),
            ("Sales", ["lead", "slot"]),
            ("Analytics", ["visit", "notice"]),
        ]:
            g, _ = Group.objects.get_or_create(name=role)
            perms = Permission.objects.filter(
                content_type__app_label="studio", content_type__model__in=models
            )
            if role == "Analytics":
                perms = perms.filter(codename__startswith="view_")
            g.permissions.add(*perms)
