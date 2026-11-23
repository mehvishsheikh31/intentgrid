"""Run:  python scripts/make_password_hash.py
Asks for the owner password and prints the OWNER_PASSWORD_HASH line, plus a fresh JWT_SECRET line."""
import getpass
import secrets

from argon2 import PasswordHasher

password = getpass.getpass("Choose the owner password (min 8 characters): ")
if len(password) < 8:
    raise SystemExit("Too short. Use at least 8 characters.")
if password != getpass.getpass("Type it again: "):
    raise SystemExit("The two passwords do not match.")

print("\nAdd these two lines to backend/.env (and to Render > Environment).")
print("Keep the single quotes around the hash:\n")
print(f"OWNER_PASSWORD_HASH='{PasswordHasher().hash(password)}'")
print(f"JWT_SECRET={secrets.token_urlsafe(48)}")
