# CLAUDE.md — DAVRA loyihasida Claude uchun qoidalar

Loyiha tuzilishi va auditor (ChatGPT) qoidalari: `AGENTS.md`. Bu fayl — asosiy dasturchi (Claude) uchun.

## Foydalanuvchi bilan ishlash

- Foydalanuvchiga o'zbek tilida, oddiy so'zlar bilan, qadamma-qadam javob ber. U dasturchi emas.
- Natijani telefonda tekshiradi va skrinshot yuboradi. Kerak bo'lsa, skrinshot so'ra.
- Qaror foydalanuvchiniki bo'lsa (o'yin qoidasi, dizayn, vaqtlar), belgilab tanlanadigan savollar ber.
- ChatGPT yoki boshqa manbadan kelgan topshiriqlarni tekshirib, halol baholab bajar. Noto'g'ri bandini tushuntir.
- Tugallanmagan ishni "tayyor" dema. Soxta statistika yoki natija yozma. Telefonda sinalmaganini ochiq ayt.

## Git va yangilash

- Har bir ish alohida tarmoqda, kichik commitlar bilan.
- **main'ga faqat foydalanuvchi aniq ruxsat bergandan keyin qo'sh** ("ha yubor", "qo'sh").
- Serverda yangilash (foydalanuvchi o'zi bajaradi): `cd /opt/davra && git pull && bash deploy/update.sh`
- Yangi `app.js` / `style.css` chiqarilganda `webapp/index.html` dagi `?v=` raqamini oshir.
- Testlar: `python -m pytest -q tests` — har o'zgarishdan keyin hammasi o'tishi kerak.
- Lokal sinov: `DEV_MODE=1 PORT=8011 BOT_TOKEN= DB_PATH=<vaqtinchalik.db> python -m app.main`, brauzerda `?dev=<id>:<ism>`.

## Xavfsizlik

- Bot tokeni, parollar, DuckDNS tokeni, `.env` mazmuni hech qachon chatga, kodga yoki commitga yozilmaydi.
- Serverda `DEV_MODE` doim 0.
- Foydalanuvchiga DigitalOcean'dagi qizil tugmalarni (Restart / Turn off / Destroy) bosishni aytma.
- Foydalanuvchining shaxsiy ma'lumotlarini tashqi xizmatlarga yuborma.

## O'zgarmas qarorlar

- Pulga o'ynash, tikish, qimor mexanikasi — yo'q.
- Reklama (`webapp/ads.js`) o'chiq qoladi.
- Domino o'yin mantiqiga tegilmaydi (faqat ko'rinish).
- Asosiy menyu musiqasi olib tashlangan — qaytarilmaydi. Shashka o'yin musiqasi alohida sozlama.
- Ishlayotgan narsani buzma, keraksiz qayta yozma. Yangi server xizmati qo'shishdan oldin tushuntir.
- Rasm va ovozlarni o'zing sifatsiz yasama: foydalanuvchidan so'ra (rasm — ChatGPT, ovoz — Pixabay).
- Xonani tark etish/yopish qoidalarini (BOT_AWAY, FRIEND_AWAY, LEAVE_LIMIT, REJOIN_KEEP) foydalanuvchi so'rovisiz o'zgartirma.

## Shashka: foydalanuvchi tanlagan qoidalar

- Vaqt: 5 / 10 / 15 / 20 / 30 / 60 daqiqa (har o'yinchiga umumiy soat), standart 10. Vaqtsiz varianti yo'q.
- Vaqt, doska va toshlarni xona egasi tanlaydi; ikkala o'yinchiga bir xil ko'rinadi. O'yin paytida o'zgarmaydi,
  faqat natija ekranida (keyingi o'yin uchun).
- O'yindan chiqib, 1 daqiqada qaytmagan o'yinchi yutqazadi (bot bilan ham). Ikkalasi ham chiqib ketsa — durang.
- Do'st xonasi o'yindan keyin 10 daqiqa saqlanadi ("Qaytish mumkin"); ikkalasi qaytsa, ranglar almashib yangi o'yin.
- Durang: 5 yurishdan keyin taklif; do'st bilan har o'yinchiga 3 ta taklif; bot osonroq rozi bo'ladi;
  durangda reyting o'zgarmaydi. Avtomatik durang: damkalar 15 tadan urishsiz, 3 damka vs 1 damka 15 yurish,
  holat 5 marta takrorlansa.
- G'olibni hech qachon urilgan toshlar soni bilan aniqlama — faqat server natijasi.

## Bura: foydalanuvchi tanlagan standart qoidalar

- Urish majburiy emas (pastlasa bo'ladi). Navbatsiz faqat 4 ta kozer yuradi; Moskva va 4 konca o'chiq.
- 4 ta kozer chiqsa: yurish yoki o'tkazish o'yinchi ixtiyorida. O'tkazsa, navbat kimda bo'lsa, o'sha oddiy yuradi.
- Karta tanlash va tugmalar 108 dagidek (ko'tariladi, yashil/to'q sariq tugma, xato tanlovda ogohlantirish).
- Ikki tomonli o'yinda jarima: 30 dan kam +4, 30-59 ball +2, karta olmagan +6. Chegara 12.
- Keyingi raundni oxirgi olgan o'yinchi boshlaydi.
- Stolda "kim oldi" yozuvi va ochko ko'rsatilmaydi: urish va kartalarni kim olgani faqat animatsiyadan bilinadi.
  Ochko raund oxirida chiqadi.
- Karta tanlanganda butun ekran qayta chizilmaydi (`renderBura` ichidagi `refresh`), aks holda karta sakraydi.
- Animatsiya vaqtlari `app.js` dagi `BT` da; o'zgarsa `rooms.py` dagi bot kutishi (2.6 s) ham moslanadi.
- Burada ♪ tugmasi yo'q (foydalanuvchi qarori).
- Tebranish: tanlash `sel`, yurish `light`, urish `heavy`, kartalarni o'zimiz olganda `medium`; raqib olsa va karta stolga tushsa yo'q.
- Past ekran (balandligi 680 px gacha) uchun alohida o'lchamlar `style.css` oxirida; tugma kartalarni yopmasligi shart.
