import hashlib
import hmac
import json
import time
from urllib.parse import urlencode

from app import auth, config


def make_init_data(token: str, user: dict, auth_date: int | None = None) -> str:
    fields = {"auth_date": str(auth_date or int(time.time())), "query_id": "AAH", "user": json.dumps(user)}
    check = "\n".join(f"{k}={v}" for k, v in sorted(fields.items()))
    secret = hmac.new(b"WebAppData", token.encode(), hashlib.sha256).digest()
    fields["hash"] = hmac.new(secret, check.encode(), hashlib.sha256).hexdigest()
    return urlencode(fields)


def test_valid_signature(monkeypatch):
    monkeypatch.setattr(config, "BOT_TOKEN", "123:ABC")
    data = make_init_data("123:ABC", {"id": 42, "first_name": "Ali"})
    assert auth.validate_init_data(data)["id"] == 42


def test_wrong_token_rejected(monkeypatch):
    monkeypatch.setattr(config, "BOT_TOKEN", "123:ABC")
    data = make_init_data("999:XYZ", {"id": 42})
    assert auth.validate_init_data(data) is None


def test_expired_rejected(monkeypatch):
    monkeypatch.setattr(config, "BOT_TOKEN", "123:ABC")
    data = make_init_data("123:ABC", {"id": 42}, auth_date=int(time.time()) - 3 * 24 * 3600)
    assert auth.validate_init_data(data) is None


def test_dev_login_only_in_dev_mode(monkeypatch):
    monkeypatch.setattr(config, "DEV_MODE", False)
    monkeypatch.setattr(config, "BOT_TOKEN", "123:ABC")
    assert auth.validate_init_data("dev:1:Ali") is None
    monkeypatch.setattr(config, "DEV_MODE", True)
    assert auth.validate_init_data("dev:1:Ali")["id"] == 1
