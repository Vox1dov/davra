# 🎲 Davra: Online telegram o'yinlari

Telegram bot va Mini App. O'yinlar: **Shashka** (rus shashkasi), **Shaxmat**, **Bura (4 karta)**, **108** va **Durak**, do'stlar bilan yoki bot bilan.

## Nimalar tayyor

**Bot (chatda):**
- `/start`: salomlashish, "🎲 O'ynash" (Mini App'ni ochadi), "Rasmiy guruh", "Kanal" tugmalari
- `/help`: yordam va qoidalar
- `/izoh`: "⚠️ Muammo" yoki "💬 Taklif" tanlanadi, xabar adminga boradi
- `/settings`: til (o'zbekcha va ruscha) va navbat xabarini yoqish yoki o'chirish
- Pastki menyu: "✏️ Izoh yoki taklif yozish", "⚙️ Sozlamalar"
- Guruhda `/start_game`: xona ochiladi va "Xonaga kirish" tugmasi chiqadi
- Navbat kelganda va o'yinchi ilovada bo'lmasa, bot xabar yuboradi
- Ochiq xona yaratilsa, guruhga e'lon chiqadi (`ANNOUNCE_CHAT_ID` sozlangan bo'lsa)

**Mini App:**
- **Bosh sahifa**: kod bilan kirish, o'yinlar katalogi (Shashka, Shaxmat va Karta o'yinlari → Bura, 108 va Durak tayyor, qolganlari "Tez kunda")
- **Bura**: 1 ga 1, 3 kishilik, 2 ga 2, 2:2:2 jamoalar yoki bot bilan (3 daraja); qoidalar sozlanadi
- **Shaxmat**: to'liq qoidalar (rokirovka, o'tib urish, mot, pat, durang qoidalari), shaxmat soati, durang taklifi, yurishlar tarixi, 3 darajali bot
- **108**: 2–6 kishilik yoki bot bilan; 6, 7, 8 va boshqa qoidalarni xona egasi tanlaydi
- **Durak**: 2–6 kishilik yoki bot bilan (Oson / O'rta / Qiyin), "Perevod" (o'tkazish) qoidasi, xonada ovozni o'chirish tugmasi
  (5 karta, urish majburiy, pishgan qo'l, Moskva, 4 konca, jarima chegarasi va h.k.)
- **Xona yaratish**: 1 ga 1 yoki bot bilan (oson, o'rta, qiyin), xususiy yoki ochiq xona
- **O'yin**: real vaqtda (WebSocket), urish majburiy, damka, ketma-ket urish, taslim bo'lish,
  do'stni taklif qilish, ovoz va tebranish
- **Xonalar**: davom etayotgan xonalar ("Navbatingiz" belgisi bilan) va ochiq xonalar
- **Reyting**: "Bugun" va "Umumiy", eng yaxshi 3 o'yinchi, Elo reyting (boshlang'ich 1000)
- **Akkaunt**: statistika, o'yinlar bo'yicha natijalar, so'nggi o'yinlar, sozlamalar
  (til, yorug' yoki qorong'i mavzu, taxta rangi, ovoz, navbat xabari)

## 1. Botni yaratish (@BotFather)

1. Telegramda @BotFather ga yozing, `/newbot` yuboring, bot nomini kiriting (masalan "Davra").
2. Bergan **token**ni saqlab qo'ying. Uni hech kimga ko'rsatmang.
3. `/setdescription` yordamida bot tavsifini kiriting: `Online telegram o'yinlari`.
4. Server ishga tushgach (3-qadam): `/mybots` → botingiz → **Bot Settings** → **Configure Mini App** →
   manzilni kiriting (`https://sizning-domeningiz`). Shunda bot profilida "Ilovani ochish" tugmasi chiqadi.
5. Botni guruhga qo'shmoqchi bo'lsangiz, `/setjoingroups` yoqilgan bo'lsin.

## 2. Server tayyorlash

Mini App faqat **HTTPS** bilan ishlaydi. Kerak bo'ladi:
- VPS (Ubuntu 22.04 yoki 24.04, 1 GB RAM yetadi): oyiga taxminan 5 dollar
- Domen (masalan `davra.uz` yoki arzonroq zona), domenning A yozuvi VPS IP manziliga qaratilgan bo'lsin

## 3. O'rnatish (VPS da)

### Tez yo'l (tavsiya etiladi): bitta buyruq

```bash
cd /opt/davra
sudo bash deploy/install.sh
```

Skript domen, token, admin ID va havolalarni so'raydi (token yozganda ekranda ko'rinmaydi). Keyin o'zi Python, Caddy (HTTPS) va systemd xizmatini o'rnatadi va tekshiradi.
Kod yangilanganda: `sudo bash deploy/update.sh`

### Qo'lda o'rnatish

```bash
sudo apt update && sudo apt install -y python3-venv caddy
cd /opt && sudo git clone <repo> davra    # yoki fayllarni nusxalang
cd /opt/davra
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env
nano .env        # BOT_TOKEN, WEBAPP_URL, ADMIN_ID ni yozing
```

**HTTPS (Caddy sertifikatni o'zi oladi).** `/etc/caddy/Caddyfile` fayliga yozing:

```
davra.example.uz {
    reverse_proxy 127.0.0.1:8000
}
```

So'ng `sudo systemctl reload caddy` buyrug'ini bering.

**Doimiy ishlashi uchun (systemd).** `/etc/systemd/system/davra.service` faylini yarating:

```ini
[Unit]
Description=Davra bot
After=network.target

[Service]
WorkingDirectory=/opt/davra
ExecStart=/opt/davra/.venv/bin/python -m app.main
Restart=always

[Install]
WantedBy=multi-user.target
```

Keyin xizmatni yoqing:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now davra
sudo journalctl -u davra -f      # loglarni ko'rish
```

Botga `/start` yozing. Hammasi to'g'ri bo'lsa, "🎲 O'ynash" tugmasi chiqadi.

## Kompyuterda sinash (Telegramsiz)

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt pytest httpx
.venv/bin/python -m pytest -q          # testlar
echo "DEV_MODE=1" > .env
.venv/bin/python -m app.main
```

Brauzerda `http://localhost:8000/?dev=1:Ali` ni oching. Ikkinchi o'yinchi uchun boshqa oynada
`?dev=2:Vali` ni oching. **Serverda `DEV_MODE` doim 0 bo'lsin.**

## Tuzilma

```
app/
  main.py      # ishga tushirish: bot + veb-server bitta jarayonda
  bot.py       # bot buyruqlari va tugmalari
  i18n.py      # bot matnlari (uz/ru)
  api.py       # Mini App uchun API va WebSocket
  rooms.py     # xonalar, yurishlar, reyting
  checkers.py  # shashka qoidalari va kompyuter raqib
  bura.py      # Bura (4 karta) qoidalari, jarimalar va kompyuter raqib
  k108.py      # 108 qoidalari, ochkolar va kompyuter raqib
  durak.py     # Durak qoidalari (perevod bilan) va kompyuter raqib
  chess.py     # Shaxmat qoidalari, soat va kompyuter raqib (alfa-beta qidiruv)
  db.py        # SQLite baza
  auth.py      # Telegram initData imzosini tekshirish
webapp/        # Mini App (HTML/CSS/JS)
tests/         # testlar
```

## Hozirgi cheklovlar va keyingi bosqichlar

- Davom etayotgan xonalar server xotirasida saqlanadi. Server qayta ishga tushsa, ular yo'qoladi
  (tugagan o'yinlar natijasi bazada qoladi).
- Yurish uchun vaqt cheklovi va reytingli tasodifiy raqib qidirish hali yo'q.
- Keyingi o'yinlar: Domino, Durak, Narda va boshqalar. Ular shu tuzilmaga qo'shiladi.

Shaxmat shakllari: cburnett to'plami (Colin M.L. Burnett), CC BY-SA 3.0 — `webapp/pieces/LICENSE.txt`.
Tovushlar: Kenney (www.kenney.nl) — "Impact Sounds" va "Casino Audio", CC0 — `webapp/sounds/LICENSE.txt`.
