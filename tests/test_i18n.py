"""Tarjimalar to'liqligi: ikkala lug'at bir xil kalitlarga ega, server xabarlarining hammasi ruschaga tarjima qilingan."""
import ast
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JS = (ROOT / "webapp/app.js").read_text()
HANDLED = {"{} ta karta tanlang", "Bir o'yinda ko'pi bilan {} marta durang taklif qilish mumkin"}  # errText ichida


def _strings(node):
    if isinstance(node, ast.JoinedStr):
        yield "".join(v.value if isinstance(v, ast.Constant) else "{}" for v in node.values)
    elif isinstance(node, ast.Constant) and isinstance(node.value, str):
        yield node.value
    elif isinstance(node, ast.IfExp):
        yield from _strings(node.body)
        yield from _strings(node.orelse)


def test_server_errors_have_russian():
    block = JS[JS.index("const ERR_RU = {"):]
    block = block[:block.index("\n  };")]
    known = {json.loads(m) for m in re.findall(r'^    ("(?:[^"\\\\]|\\\\.)*"): "', block, re.M)}
    missing = set()
    for f in (ROOT / "app").glob("*.py"):
        if f.name == "jumboq.py":  # bu xatolarni faqat admin botda ko'radi
            continue
        for n in ast.walk(ast.parse(f.read_text())):
            texts = []
            if isinstance(n, ast.Raise) and isinstance(n.exc, ast.Call):
                texts = [t for a in n.exc.args for t in _strings(a)]
                if getattr(n.exc.func, "id", "") == "Blocked":  # yozishuv: sabab kodi, matni ilovada
                    assert all(JS.count(f"ch_e_{t}: ") == 2 for t in texts), texts
                    continue
            elif isinstance(n, ast.Dict):
                d = {k.value: v for k, v in zip(n.keys, n.values) if isinstance(k, ast.Constant)}
                if isinstance(d.get("type"), ast.Constant) and d["type"].value == "error" and "message" in d:
                    texts = [t for t in _strings(d["message"]) if t != "auth"]
            missing |= {t for t in texts if t not in known and t not in HANDLED}
    assert known and not missing, missing


def test_bot_texts_same_keys():
    from app.i18n import TEXTS
    assert set(TEXTS["uz"]) == set(TEXTS["ru"])
