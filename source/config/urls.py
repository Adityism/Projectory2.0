from django.contrib import admin
from django.urls import path

from studio import views as v

urlpatterns = [
    path("private/brief/<int:pk>/", v.download),
    path("admin/", admin.site.urls),
    path("", v.page),
    path("contact/", v.contact),
    path("sitemap.xml", v.xml),
    path("robots.txt", v.robots),
    path("feed.xml", v.rss),
    path("media/work/<str:file>", v.media),
    path("<slug:section>/", v.page),
    path("<slug:section>/<slug:slug>/", v.page),
]
