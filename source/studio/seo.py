"""Describe visible pages and their relationships for search engines."""
import json
from django.conf import settings


def metadata(request, section, title, description, entry=None, items=()):
    root = settings.ORIGIN.rstrip("/") + "/"
    url = root.rstrip("/") + request.path
    agency = {"@id": root + "#agency"}
    site = {"@id": root + "#site"}
    page = {
        "@id": url + "#page", "@type": {"contact": "ContactPage", "about": "AboutPage"}.get(section, "WebPage"),
        "url": url, "name": title, "description": description, "isPartOf": site,
        "inLanguage": "en", "publisher": agency,
    }
    graph = [
        {**agency, "@type": "Organization", "name": "Projectory Labs",
         "url": root, "logo": root + "static/apple.png",
         "email": "contact@projectory.in", "areaServed": "Worldwide",
         "sameAs": ["https://www.linkedin.com/company/buildwithprojectory", "https://instagram.com/projectory.in"]},
        {**site, "@type": "WebSite", "url": root, "name": "Projectory Labs", "publisher": agency},
        page,
    ]
    if url != root:
        crumbs = [("Home", root)]
        if entry:
            crumbs.append((section.title(), root + section + "/"))
        crumbs.append((title, url))
        page["breadcrumb"] = {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i, "name": label, "item": href}
            for i, (label, href) in enumerate(crumbs, 1)
        ]}
    if entry:
        kind = {"services": "Service", "insights": "Article", "labs": "WebApplication"}.get(section, "CreativeWork")
        main = {"@type": kind, "url": url, "name": title, "description": description}
        if section == "services":
            main.update(provider=agency, serviceType=title, areaServed="Worldwide")
        elif section == "insights":
            main.update(headline=title, author=agency, publisher=agency, articleSection=entry.category,
                        image=root + "static/work/" + entry.artwork + ".webp")
        elif section == "work" and entry.cover:
            main["image"] = root.rstrip("/") + entry.cover.src
        elif section == "labs":
            main.update(applicationCategory="BusinessApplication", operatingSystem="Any")
        page["mainEntity"] = main
    elif section in ("services", "work", "insights", "labs"):
        page["@type"] = "CollectionPage"
        page["mainEntity"] = {"@type": "ItemList", "itemListElement": [
            {"@type": "ListItem", "position": i, "name": item.title,
             "url": root.rstrip("/") + item.get_absolute_url()} for i, item in enumerate(items, 1)
        ]}
    else:
        page["about"] = agency
    return json.dumps({"@context": "https://schema.org", "@graph": graph}).replace("<", r"\u003c")
