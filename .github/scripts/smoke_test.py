"""Smoke test for the Flask API, run by .github/workflows/smoke-test.yml.

It expects a migrated and seeded database (DATABASE_URL), then drives the real
WSGI app through Flask's test client: the same app object Vercel serves from
api/index.py. It fails if any core route errors, so a dependency bump that
breaks Flask, SQLAlchemy, psycopg2, Flask-Login or Flask-WTF fails the check
that Dependabot auto-merge waits on.

Run locally against a throwaway Postgres database (never the real one: the
seed step wipes and reseeds it), with the same env vars as the workflow.
"""
import sys
from pathlib import Path

# Run from anywhere: put the repo root (two levels up) on the import path.
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from app import app  # noqa: E402

# Read-only routes the React app calls, passed in by the workflow.
ROUTES = sys.argv[1:]
failures = []


def check(label, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {label} {detail}".rstrip())
    if not ok:
        failures.append(label)


# https base URL so the Secure cookies set in production mode round-trip.
client = app.test_client()
base = "https://localhost"

resp = client.get(f"{base}/api/auth/")
check("GET /api/auth/ (anonymous)", resp.status_code == 200, str(resp.status_code))
check("csrf cookie set", client.get_cookie("csrf_token") is not None)

resp = client.post(
    f"{base}/api/auth/login",
    json={"email": "demo@aa.io", "password": "password"},
)
check("POST /api/auth/login (demo user)", resp.status_code == 200, str(resp.status_code))

resp = client.get(f"{base}/api/auth/")
body = resp.get_json(silent=True) or {}
check("GET /api/auth/ (logged in)", body.get("email") == "demo@aa.io", str(resp.status_code))

for path in ROUTES:
    resp = client.get(f"{base}{path}")
    check(f"GET {path}", resp.status_code == 200 and bool(resp.data), str(resp.status_code))

resp = client.get(f"{base}/api/auth/logout")
check("GET /api/auth/logout", resp.status_code == 200, str(resp.status_code))

if failures:
    print(f"\n{len(failures)} smoke check(s) failed: {', '.join(failures)}")
    sys.exit(1)
print("\nAll smoke checks passed.")
