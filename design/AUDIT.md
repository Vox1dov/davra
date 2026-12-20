# Davra — audit va reja

Sana: 2026-12-20. Zaxira nusxa: `backup-v1-durak` tarmog'i (hozir ishlayotgan versiya).

## 1. Hozir nima bor (ishlaydi)

- Backend: Python, FastAPI + WebSocket, aiogram 3 bot, SQLite. Bitta server (512 MB, 1 CPU).
- O'yinlar: Shashka, Shaxmat, Bura, 108, Durak. Botlar 3 darajada. Elo reyting (faqat 1 ga 1, odam bilan).
- Telegram initData serverda HMAC bilan tekshiriladi (`app/auth.py`), WebSocket ham birinchi xabarda tekshiriladi.
- Natijalar faqat serverda hisoblanadi (mijoz faqat yurish yuboradi).
- Admin: `/admin`, `/xabar`, izohlarga javob.
- 71 ta avtomatik test.

## 2. Topilgan kamchiliklar (muhimlik bo'yicha)

### Jiddiy
1. **O'yinlar faqat xotirada.** Server yangilansa yoki qayta ishga tushsa, hamma davom etayotgan o'yinlar yo'qoladi.
   "O'yin holati saqlansin" talabi bajarilmaydi.
2. **Navbat vaqti yo'q** (shaxmatdan tashqari). O'yinchi chiqib ketsa, raqib cheksiz kutib qoladi.
3. **Tezkor o'yin (raqib qidirish) yo'q.** Faqat kod bilan yoki "Ochiq xonalar" ro'yxati orqali. Yangi foydalanuvchi uchun bu eng katta to'siq.
4. **Tashlab ketilgan xonalar o'chirilmaydi.** Faqat tugagan xonalar 6 soatdan keyin tozalanadi; kutayotgan/o'ynalayotgan, lekin tashlab ketilganlari xotirada qoladi (512 MB uchun xavfli).

### O'rtacha
5. WebSocket'dagi kutilmagan xatolar jim yutib yuboriladi (`except Exception: pass`) — logga yozilmaydi.
6. So'rovlar soniga cheklov (rate limit) yo'q: bitta odam minglab xona yaratishi mumkin.
7. Ma'lumotlar bazasining avtomatik zaxira nusxasi yo'q.
8. Internet uzilganda faqat qisqa "toast" chiqadi; doimiy "qayta ulanmoqda" belgisi va "Qayta ulanish" tugmasi yo'q.
9. Telegram SDK: `enableClosingConfirmation` (o'yin paytida tasodifan yopib qo'ymaslik), xavfsiz hudud (safe-area) va vertikal surishni o'chirish faqat shaxmatda.
10. Qiyin botlar (shaxmat 2.2 s, durak 1.2 s) asosiy jarayonda ishlaydi; bir vaqtda ko'p o'yin bo'lsa server sekinlashadi.

### Dizayn va UX
11. Och yashil "oddiy" dizayn; yagona dizayn tizimi yo'q (rang, o'lcham, ikonka — emoji).
12. Bosh sahifada asosiy "O'ynash" tugmasi yo'q; o'yinga 3–4 qadamda kiriladi.
13. "Tez kunda" o'yinlar (Domino, So'z, Mafiya, ...) katalogda turibdi — ishlamaydigan tugmalar.
14. Ochilish, ekran o'tishlari, countdown, g'alaba/mag'lubiyat animatsiyalari yo'q.
15. Fon musiqasi yo'q; effekt va musiqani alohida boshqarish yo'q.
16. Profil sahifasida o'yinlar tarixi bor, lekin ko'rinishi oddiy; o'yinni "davom ettirish" bosh sahifada ko'rinmaydi.

## 3. Reja (bosqichma-bosqich)

| # | Bosqich | Nima qilinadi | Arxitektura o'zgarishi? |
|---|---------|---------------|-------------------------|
| 1 | Barqarorlik | O'yinlarni SQLite'ga saqlash va server qayta yonganda tiklash; tashlab ketilgan xonalarni tozalash; xatolarni log qilish; rate limit; kunlik DB zaxirasi | **Ha — tasdiq kerak** |
| 2 | Navbat vaqti | Har bir o'yinda navbat taymeri (masalan 30 s); vaqt tugasa avtomatik harakat yoki mag'lubiyat | Ha (kichik) |
| 3 | Yangi dizayn | Qora-grafit + oltin dizayn tizimi, SVG ikonkalar, yangi bosh sahifa, profil, natija oynasi | Yo'q (faqat ko'rinish) |
| 4 | Tezkor o'yin | Raqib qidirish navbati (server), radar ekrani, 20 s dan keyin bot taklifi, VS + countdown | **Ha — tasdiq kerak** |
| 5 | Animatsiya va ovoz | Ochilish, o'tishlar, harakatlar, g'alaba; CC0 fon musiqasi; effekt/musiqa alohida | Yo'q |
| 6 | Aloqa | "Qayta ulanmoqda" banneri, tugma, o'yin holatini qayta yuklash; Telegram SDK to'liq | Yo'q |
| 7 | Narda | Qoidalar tayyor (`narda-wip` tarmog'i), yangi dizaynda taxta + zar ovozi; qiyin botni kuchaytirish kerak | Yo'q |
| 8 | Test | Barcha ekran/tugma/ovoz, 2–6 o'yinchi bir vaqtda, internet uzilishi, server qayta ishga tushishi, iPhone va Android o'lchamlari | — |

Har bir bosqichdan oldin zaxira tarmoq yaratiladi, har biridan keyin sizga yangilash buyrug'i beriladi.

## 4. Halollik uchun eslatmalar

- Prototipdagi raqamlar (reyting 1 248, onlayn 124 va h.k.) — namuna. Haqiqiy ilovada faqat serverdagi haqiqiy ma'lumot ko'rsatiladi; onlayn soni 0 bo'lsa, 0 ko'rinadi yoki yashiriladi.
- "O'rtacha kutish" faqat haqiqiy hisob bo'lsa ko'rsatiladi.
- Narda: qoidalar va oddiy/o'rta bot ishlaydi; "Qiyin" bot hozircha o'rtadan kuchli emas — tuzatiladi.
