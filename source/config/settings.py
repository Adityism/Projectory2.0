import os
from pathlib import Path

import dj_database_url
from django.core.management.utils import get_random_secret_key

BASE_DIR = Path(__file__).resolve().parent.parent
DATA = Path(os.getenv("DATA_DIR", BASE_DIR / "data"))
DATA.mkdir(exist_ok=True, parents=True)
DEBUG = False
LIVE = os.getenv("LIVE") == "1"
ORIGIN = os.getenv(
    "SITE_URL",
    "https://" + os.environ["CODEX_PREVIEW_HOST"]
    if os.getenv("CODEX_PREVIEW_HOST")
    else "http://localhost:3000",
).rstrip("/")
if LIVE and not ORIGIN.startswith("https://"):
    raise ValueError("Set HTTPS SITE_URL")
SECRET_KEY = os.environ.get("SECRET_KEY")
if not SECRET_KEY:
    if LIVE:
        raise ValueError("Set SECRET_KEY")
    k = DATA / "secret"
    if not k.exists():
        with open(k, "x") as f:
            k.chmod(0o600)
            f.write(get_random_secret_key())
    SECRET_KEY = k.read_text()
from urllib.parse import urlsplit

ALLOWED_HOSTS = [urlsplit(ORIGIN).hostname]
if not LIVE:
    import socket

    ALLOWED_HOSTS += ["localhost", "127.0.0.1", "testserver"]
    ALLOWED_HOSTS += socket.gethostbyname_ex(socket.gethostname())[2]
    ALLOWED_HOSTS += os.getenv("EXTRA_HOSTS", "").split(",")
CSRF_TRUSTED_ORIGINS = [ORIGIN]
INSTALLED_APPS = [
    "django.contrib." + x
    for x in ["admin", "auth", "contenttypes", "sessions", "messages", "staticfiles"]
] + ["axes", "studio"]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "axes.middleware.AxesMiddleware",
    "studio.views.metrics",
]
ROOT_URLCONF = "config.urls"
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "studio.views.context",
            ]
        },
    }
]
WSGI_APPLICATION = "config.wsgi.application"
DATABASES = {
    "default": dj_database_url.config(
        default="sqlite:///" + str(DATA / "studio.sqlite3"), conn_max_age=60
    )
}
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation." + v + "Validator"}
    for v in [
        "UserAttributeSimilarity",
        "MinimumLength",
        "CommonPassword",
        "NumericPassword",
    ]
]
AUTHENTICATION_BACKENDS = [
    "axes.backends.AxesStandaloneBackend",
    "django.contrib.auth.backends.ModelBackend",
]
AXES_FAILURE_LIMIT = 6
AXES_COOLOFF_TIME = 1
AXES_LOCKOUT_PARAMETERS = [["username", "ip_address"]]
LANGUAGE_CODE = "en-gb"
TIME_ZONE = "Asia/Kolkata"
USE_TZ = True
STATIC_ROOT = BASE_DIR / "public"
STATIC_URL = "/static/"
STATICFILES_DIRS = [BASE_DIR / "assets"]
MEDIA_ROOT = DATA / "uploads"
MEDIA_URL = "/media/"
FILE_UPLOAD_MAX_MEMORY_SIZE = 1024 * 1024
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = SECURE_SSL_REDIRECT = LIVE
SECURE_HSTS_SECONDS = 86400 if LIVE else 0
SECURE_HSTS_INCLUDE_SUBDOMAINS = SECURE_HSTS_PRELOAD = False
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
SESSION_COOKIE_AGE = 28800
DATA_UPLOAD_MAX_MEMORY_SIZE = 6 * 1024 * 1024
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.db.DatabaseCache",
        "LOCATION": "studio_cache",
    }
}
EMAIL_HOST = os.getenv("SMTP_HOST", "")
EMAIL_PORT = int(os.getenv("SMTP_PORT", "587"))
EMAIL_HOST_USER = os.getenv("SMTP_USER", "")
EMAIL_HOST_PASSWORD = os.getenv("SMTP_PASSWORD", "")
EMAIL_USE_TLS = True
EMAIL_TIMEOUT = 8
DEFAULT_FROM_EMAIL = os.getenv("FROM_EMAIL", "")
INBOX = os.getenv("INBOX", "")
CALENDAR = os.getenv("CALENDAR_URL", "")
if CALENDAR and not CALENDAR.startswith("https://"):
    raise ValueError("Invalid calendar")
TEMPLATES[0]["OPTIONS"]["libraries"] = {"dashboard": "studio.dashboard"}
