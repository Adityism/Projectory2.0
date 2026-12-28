"""Create a private local SQLite snapshot and verify recovery into a temporary location."""

from pathlib import Path
from tempfile import TemporaryDirectory
import datetime, os, sqlite3, shutil, tarfile

if os.getenv("DATABASE_URL"):
    raise SystemExit("Use database-native backups with DATABASE_URL.")
root = Path(__file__).resolve().parent.parent
data = Path(os.getenv("DATA_DIR", root / "data"))
db = data / "studio.sqlite3"
if not db.is_file():
    raise SystemExit("Missing database.")
os.umask(0o077)
folder = Path(os.getenv("BACKUP_DIR", root / "backups"))
folder.mkdir(parents=True, exist_ok=True)
target = folder / (
    datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    + ".tar.gz"
)
with TemporaryDirectory() as temp:
    dest = Path(temp) / db.name
    with sqlite3.connect(db) as origin, sqlite3.connect(dest) as copy:
        origin.backup(copy)
        count = copy.execute("select count(*) from studio_entry").fetchone()
    with tarfile.open(target, "x:gz") as archive:
        archive.add(dest, arcname=db.name)
        if (data / "uploads").is_dir():
            archive.add(data / "uploads", arcname="uploads")
    restore = Path(temp) / "test"
    with tarfile.open(target) as archive:
        archive.extractall(restore, filter="data")
    with sqlite3.connect(restore / db.name) as con:
        assert con.execute("pragma integrity_check").fetchone() == ("ok",)
        assert count == con.execute("select count(*) from studio_entry").fetchone()
print("Verified snapshot", target.name)
