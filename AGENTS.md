# AGENTS.md — DAVRA loyihasi uchun AI yordamchilar yo'riqnomasi

Bu fayl loyihani o'qiydigan har qanday AI yordamchi (ChatGPT, Codex va boshqalar) uchun.
This file is for any AI assistant (ChatGPT, Codex, etc.) that reads this repository.

## Rollar / Roles

- **Asosiy dasturchi (main developer):** Claude. Barcha kod o'zgarishlarini faqat u qiladi.
- **Auditor:** ChatGPT. Faqat kodni o'qiydi va hisobot yozadi.

## Auditor qoidalari / Auditor rules

1. **Kodni o'zgartirma.** Commit, push, pull request, branch yaratma. Faqat hisobot ber.
   Do not modify code, commit, push, open PRs or create branches. Report only.
2. **Maxfiy ma'lumot so'rama.** Bot tokeni, `.env`, server paroli, DuckDNS tokeni audit uchun kerak emas
   va repoda yo'q. Never ask for tokens, passwords or `.env` contents.
3. **Faktni taxmindan ajrat.** Har bir topilmada: bu kodda aniq ko'rinadimi yoki taxminmi — yoz.
   Mark each finding as verified-in-code or a guess.
4. Hisobot o'zbek tilida, oddiy so'zlar bilan bo'lsin (foydalanuvchi dasturchi emas).
   Write the report in Uzbek, in plain words.

## Hisobot formati / Report format

Har bir topilma uchun:

- **Jiddiylik:** yuqori / o'rta / past
- **Joy:** `fayl:qator`
- **Muammo:** nima noto'g'ri
- **Qachon yuz beradi:** aniq holat (qanday harakat, qanday natija)
- **Taklif:** qanday tuzatish mumkin (kod yozmasdan, qisqa)

Topilma bo'lmasa — "jiddiy muammo topilmadi" deb yoz, soxta topilma o'ylab topma.

## Loyiha tuzilishi / Project structure

- `app/main.py` — ishga tushirish (bot + FastAPI server)
- `app/bot.py` — Telegram bot (aiogram 3)
- `app/api.py` — REST `/api`, WebSocket `/ws/{code}`
- `app/auth.py` — Telegram initData tekshiruvi (`DEV_MODE` faqat lokal sinov uchun, serverda 0)
- `app/rooms.py` — xonalar, navbat, taymer, botlar, Elo reyting
- `app/matchmaking.py` — tezkor raqib topish
- `app/db.py` — SQLite (aiosqlite)
- O'yin dvigatellari: `chess.py`, `checkers.py` (shashka), `durak.py`, `bura.py`, `k108.py`,
  `domino.py`, `pool.py` + `pool_physics.py` (bilyard, server hisoblaydi), `sea.py` (dengiz jangi), `narda.py` (uzun narda)
- `app/tournament.py` — turnir setkasi (UI hali yo'q)
- `webapp/` — Mini App frontend (`app.js` vanilla JS, `style.css`, `index.html`)
- `webapp/ads.js` — reklama moduli, **ataylab o'chirilgan**
- `tests/` — pytest testlari: `python -m pytest -q tests`

## Muhim tamoyillar / Key principles

- Server hokim (server-authoritative): o'yin holati va qoidalar serverda tekshiriladi, mijozga ishonilmaydi.
- Pulga o'ynash, tikish, qimor — yo'q va bo'lmaydi.
- Server kichik (512MB RAM, 1 vCPU) — yuklama bo'yicha topilmalar ayniqsa foydali.
