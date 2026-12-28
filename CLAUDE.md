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
- Domino o'yin mantiqiga so'rovsiz tegilmaydi (istisno: foydalanuvchi ruxsati bilan 3 kishilik o'yin qo'shildi).
- Asosiy menyu musiqasi olib tashlangan — qaytarilmaydi (istisno: yangi yil kuyi, faqat bayram kunlari). Shashka o'yin musiqasi va ♪ tugmasi hozircha o'chirilgan, lekin saqlangan: `app.js` da `GAME_MUSIC = true` qilinsa, hammasi qaytadi. `webapp/music/shashka.mp3` o'chirilmasin.
- Ishlayotgan narsani buzma, keraksiz qayta yozma. Yangi server xizmati qo'shishdan oldin tushuntir.
- Rasm va ovozlarni o'zing sifatsiz yasama: foydalanuvchidan so'ra (rasm — ChatGPT, ovoz — Pixabay).
- Xonani tark etish/yopish qoidalarini (BOT_AWAY, FRIEND_AWAY, LEAVE_LIMIT, REJOIN_KEEP) foydalanuvchi so'rovisiz o'zgartirma.

## Shaxmat

- Vaqt shashkadagidek: do'st bilan 5 / 10 / 30 daqiqa (standart 10), bot bilan vaqtsiz.
- Rang tanlanmaydi: birinchi o'yinda tasodifiy, keyin har o'yinda almashadi (`users.chess_color`). Do'st bilan ikkalasi
  oxirgi marta bir xil rangda o'ynagan bo'lsa - qura.

- Do'st bilan: o'yindan chiqib 1 daqiqada (`LEAVE_LIMIT`) qaytmagan yutqazadi, ikkalasi ham chiqib ketsa durang (shashkadagidek, `Room.leave_loses`).
  Bot bilan o'yinga tegishli emas.

## Shashka: foydalanuvchi tanlagan qoidalar

- Vaqt: do'st bilan 5 / 10 / 30 daqiqa (har o'yinchiga umumiy soat), standart 10. Bot bilan vaqtsiz.
- Vaqt, doska va toshlarni xona egasi tanlaydi; ikkala o'yinchiga bir xil ko'rinadi. O'yin paytida o'zgarmaydi,
  faqat natija ekranida (keyingi o'yin uchun).
- O'yindan chiqib, 1 daqiqada qaytmagan o'yinchi yutqazadi (faqat do'st bilan). Ikkalasi ham chiqib ketsa — durang.
- Do'st xonasi o'yindan keyin 10 daqiqa saqlanadi ("Qaytish mumkin"); ikkalasi qaytsa, ranglar almashib yangi o'yin.
- Durang: 5 yurishdan keyin taklif; do'st bilan har o'yinchiga 3 ta taklif; bot osonroq rozi bo'ladi;
  durangda reyting o'zgarmaydi. Avtomatik durang: damkalar 15 tadan urishsiz, 3 damka vs 1 damka 15 yurish,
  holat 5 marta takrorlansa.
- G'olibni hech qachon urilgan toshlar soni bilan aniqlama — faqat server natijasi.

### O'yin ballari (`app/bal.py`, foydalanuvchi qarori)

- 11 ta o'yinning har birida alohida reyting, o'z menyusida ("Boshlash" tagida): tepada o'zi, keyin eng kuchli 5 kishi, "Hammasi". "Tanga" emas, "bal" deyiladi. "Reyting" bo'limida ham aynan shu ro'yxat.
- Boshida 100, 0 dan pastga tushmaydi, kunlik cheklov yo'q. Yutsa +, yutqazsa −: Nevara 1, Bobo 2, Qora Burgut 3, do'st 7; durang 0. Boshqa o'yinlarda ham xuddi shunday: bot Oson 1, O'rta 2, Qiyin 3, do'st 7. 3-4 tomonli o'yinda birinchi +7, oxirgi −7, o'rtadagilar 0. Jumboq (faqat shashka baliga) qiyinligiga qarab 1-3 (1-55%, 56-80%, 81-100%), har biri bir marta.
- Bot bilan o'yinni tashlab, 10 daqiqada qaytmasa, minus bal (o'yin natijasi baribir yozilmaydi). Har tomon 3 martadan kam yurgan bot o'yini hisoblanmaydi (shashka va shaxmatdan boshqasida faqat yutqazilgani).
- Minora va Quvlashmachoqda bot bilan boshlangan o'yindan chiqish - mag'lubiyat (chiqishda ogohlantiriladi).
- Natija oynasida umumiy ⭐ emas, o'yin bali ko'rinadi: "+7 bal" va "Shaxmat: 107 bal · 1-o'rin" (`balHtml`).
- "Siz" qatori bosilsa o'z tarixi ochiladi: umumiy, botlar, do'stlar, jumboqlar va oxirgi 3 o'yin. Boshqalarning tarixi ko'rsatilmaydi. Tashlab ketilgan bot o'yinlari `shashka_left` da.
- Keyinchalik: tasodifiy raqib ham do'st kabi.
- Reyting chiqquncha o'ynalganlar ham hisobga olingan (`bal._fill_old`, bir marta): bot o'yini o'rtacha 2 bal, Minorada 100, Quvlashmachoqda faqat yutuqlar.
- Jadvallar: `game_bal` (ballar), `bal_log` (shashkadan boshqa o'yinlar tarixi). `shashka_bal` - eski zaxira.

### O'yin tugagandagi tugmalar (foydalanuvchi qarori)

- Hamma o'yinda bir xil: "Davom etish" (o'sha raqib, o'sha sozlama), "Yangi o'yin" (o'yin menyusi), "Chiqish" (bosh sahifa); qolgani (ulashish, taxtani ko'rish) pastda kichik havola (`endBtns`). Do'st bilan ikkalasi rozi bo'lsa boshlanadi.
- Raundlar orasida faqat "Davom etish" va "Chiqish".

## "i" tugmasi

- Foydalanuvchi qarori: har o'yin menyusida yuqorida o'ngda dumaloq "i": qoidalar va tushuntirishlar (`webapp/info.js`, uz va ru). Qoida o'zgarsa, shu yerda ham yangilanadi.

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
- Dasta tugaganda eng oxirgi olingan YOPIQ kartaning turi yangi kozer bo'ladi (`last_trump`, standart yoqiq). Ochiq kozer karta hisobga olinmaydi; keyingi raund odatdagidek.

## Do'st bilan xona: foydalanuvchi qarorlari

- O'yin ochilganda ikki tanlov: "Bot bilan" va "Do'st bilan". Ochiq/xususiy tanlovi va ochiq xonalar ro'yxati yashirilgan (`OPEN_ON`), hamma xona havola/kod bilan.
- Bura, 108, Durak, Domino (`fmt="friends"`, `Room.flex`): soni oldindan tanlanmaydi, 2-4 kishi, bitta havola. Bura va Dominoda 4 kishi 2 ga 2; Dominoda 3 kishi har kim o'zi uchun (7 tadan tosh, 7 tasi bozorda). Shashka, shaxmat, bilyard 2 kishi.
- Faqat xona egasi (odam) boshlaydi; ketsa, egalik keyingi odamga o'tadi. Bot hech qachon egasi bo'lmaydi va hech narsani hal qilmaydi.
- Keyin kelgan tomoshabin bo'ladi (yopiq kartalarni ko'rmaydi). Raund tugagach (Durakda keyingi o'yinda) o'yinga qo'shiladi, hisob hammada noldan.
- 3-4 kishi: chiqib ketgan, uzilgan yoki `SUB_LIMIT` (20 s) yurmagan o'yinchi o'rniga uning darajasidagi bot o'ynaydi; unga yutuq ham, mag'lubiyat ham yozilmaydi. Qaytsa, o'rnini darhol oladi. Egasi botni chiqarsa, o'yin noldan.
- 2 kishi: bot almashtirmaydi. Chiqib, `LEAVE_LIMIT` (60 s) ichida qaytmagan yutqazadi.
- Bot bilan xona: o'yinchi xonadan chiqib 10 daqiqa (`BOT_AWAY`) qaytmasa, ilova ochiq bo'lsa ham yopiladi, natija yozilmaydi (foydalanuvchi qarori; shashkada bal ayriladi, `app/bal.py`). Do'st bilan xona: hamma ilovadan chiqqach 20 daqiqa.
- Hamma chiqib ketsa, botlar o'zaro o'ynamaydi: o'yin birinchi qaytgan odamni kutadi.

## Ko'rinishlar (karta, stol, domino)

- Foydalanuvchi qarori: karta, karta stoli, domino toshi va domino taxtasi - har biri 6 xil, premium, minimalistik va nafis.
- `app.js` dagi `LOOK_SETS` (birinchisi standart, avvalgi ko'rinish), ranglari `style.css` oxiridagi `tbl- / cards- / dtbl- / dom-` sinflarida.
- Har o'yinchi o'zi uchun tanlaydi (telefonida saqlanadi), boshqalarga ta'sir qilmaydi. Yangi rang qo'shilsa, stol ustidagi yozuvlar o'qilishini tekshir.

## Online raqiblar ("Raqiblar" bo'limi, `app/online.py`): foydalanuvchi qarorlari

- "Xonalar" o'rnida. Tepada o'yinlar (rasmsiz, ixcham so'z + belgi, raqiblar pastga tushib ketmasin), pastda online raqiblar. Belgilangan o'yinlar telefonda eslab qolinadi.
- Ro'yxatda faqat hozir ilovada turgan haqiqiy odamlar; bot hech qachon odam qilib ko'rsatilmaydi. Telegramga hech qanday xabar yuborilmaydi (`Room.stranger`, `Duel.stranger`).
- Taklif 20 s turadi: "Raqiblar" sahifasida katta oyna, menyu va bot o'yinida (Minora, Quvlashmachoq ham) tepada kichik qator. Qabul qilinsa, bot o'yini balsiz yopiladi. Boshqa odam bilan o'ynayotganga taklif kelmaydi va u ro'yxatda ko'rinmaydi, o'yindan keyin qidiruv o'zi davom etadi.
- "Kutguncha bot bilan o'ynash": 11 o'yindan istaganini tanlaydi (belgilanganiga majburlanmaydi), qidiruv davom etadi.
- Ilovadan chiqib 30 s qaytmasa, qidiruv to'xtaydi.
- Bal do'st bilan o'yindagidek (+7/−7/0), tarixda alohida "Online raqiblar bilan" qismi.
- "Tugamagan o'yin" bosh sahifa tepasida, "Do'stimda kod bor" eng pastida.

## Tangachalar va "Reyting" bo'limi (`app/daily.py`): foydalanuvchi qarorlari

- Ikki hisob: "bal" - har o'yinning o'z reytingi (kuch), "tangacha" - umumiy reyting (faollik). "Reyting" bo'limida "Umumiy" va 11 o'yin; o'yin ichidagi reyting bilan aynan bir xil. Eski ⭐ (users.rating) ekranda ko'rsatilmaydi.
- Hamma 100 tangachadan boshlaydi, tangacha hech qachon kamaymaydi. Pulga sotilmaydi, almashtirilmaydi, tikilmaydi; g'ildirakni pulga ham, tangachaga ham aylantirib bo'lmaydi.
- Yig'iladi: kunlik bonus (7 kun), 3 ta vazifa, omad g'ildiragi (kuniga 1, hamma vazifa bajarilsa yana 1), online yutuq (+10, kuniga 5 marta), jumboq (+5), yangi do'st birinchi o'yinini tugatsa (+50).
- Har mukofot `quest_claims` da bitta qator: takror berilmaydi. Hali yig'magan odam umumiy ro'yxatga chiqmaydi.

## Bosh sahifa

- Foydalanuvchi qarori: o'yindan qaytganda ekran aynan kirgan joyida turadi, o'zi siljimaydi (`app.js`: `render`, `scrollAt`).
- O'yinlar ikki guruhda (`HOME_GROUPS`): Stol o'yinlari (Shashka, Shaxmat, Domino, Bilyard) 2 tadan, Karta o'yinlari (108, Bura, Durak) 3 tasi bir qatorda. Yolg'iz qolgan katak bo'lmasin.

## Profil

- Foydalanuvchi qarori: Profilda umumiy hisob (O'ynalgan, G'alaba, Mag'lubiyat, foiz) bot, do'st va online raqib bilan o'ynalgan hamma 11 ta o'yinni birga sanaydi. "O'yinlar bo'yicha" qatori va "O'yinlar tarixi" ko'rsatilmaydi (natijalar bazada saqlanaveradi). Taxta, tosh, stol, karta va domino ko'rinishi ham Profilda yo'q: ular har o'yinga kirish oynasida tanlanadi. Umumiy hisob, ovoz, vibratsiya, xabar va til qoladi.

## Til (o'zbek / rus)

- Tanlangan til serverda (`users.lang`) - bot va ilova uchun bitta. Telefondagi nusxa faqat tez ochilish uchun; farq qilsa, server ustun (`syncLang`).
- Serverda yangi xato matni qo'shilsa, `app.js` dagi `ERR_RU` ga ruschasi ham yoziladi (`tests/test_i18n.py` tekshiradi).

## Yangi yil bezagi

- Foydalanuvchi qarori: qorli va oltin bayram aralash, hamma joyda (o'yinda ham), 22-dekabrdan 10-yanvargacha (Toshkent vaqti). `app.js` dagi `NY`, rasmlari `webapp/newyear/`.
- Foydalanuvchi qarori: juda qorong'u bo'lmasin. Bayramda fon rangli shu'lali, bosh sahifada har o'yin tugmasining o'z rangi (`--g1/--g2`) va o'yindan olingan rasmi bor (`webapp/brand/tiles/`, hajmli 3D sahnalar, yaqindan olingan - foydalanuvchi tanlagan), tagida faqat nomi, tartibi `HOME_ROWS` da; karta stollari va bilyardning o'z foni saqlanadi.
- O'yin ichida har o'yinning o'z qisqa uchquni bor (`NYFx`): shashka/shaxmat urishda, domino toshida, bilyard cho'ntagida, 108/Bura/Durak kartasida. Butun o'yin yutilganda mushak (`NYFx.win`, bayram kunlari; raund yutug'ida yo'q), har o'yinning o'z belgisi bilan (`SIGN`: toj, yulduz, domino toshi, sharlar, 108, qor parchasi, yurak).
- Bezak mazmun orqasida (`z-index: -1`): karta, tosh va yozuvlarni to'smasin. Sinash: `?dev=...&ny=2027-01-05` yoki `&ny=off`.
- Yangi yil kuyi (`music/newyear.mp3`): foydalanuvchi tanlagan "Kino uslubi" (ElevenLabs, 48 s halqa), faqat bayram kunlari menyuda, bosh sahifadagi ♪ bilan o'chadi (`NY_MUSIC`). Juda past (`gain` 0.09) va asta (~8 s) kiradi: telefon ovozi baland bo'lsa ham bezovta qilmasin (foydalanuvchi talabi), balandlatma. Qo'ng'iroqchali, multfilmdagidek quvnoq kuylar unga yoqmagan.

## Dengiz jangi (`app/sea.py`, `webapp/sea/`)

Foydalanuvchi tanlagan qoidalar (so'ramasdan o'zgartirilmaydi):
- maydon 8x8, 7 ta kema: 4, 3, 2, 2, 1, 1, 1; kemalar tegmaydi (burchagi bilan ham);
- tegsa yana otadi; kema cho'ksa atrofi o'zi belgilanadi;
- bot (3 daraja) va do'st bilan; do'st bilan umumiy soat 5/10/30 daqiqa (standart 10), bot bilan vaqtsiz;
- ko'rinishi: 6 xil dengiz va 6 xil kema (`wtr`, `shp`), har kim o'zi tanlaydi; standart "Yorqin" + "Rangli". Kema va suv rasmlari OpenAI, `sounds/sea_*.wav` ElevenLabs.
Texnik: joylash uchun do'st bilan 90 soniya (`PLACE_LIMIT`), keyin server o'zi joylaydi; chiqib ketish qoidasi
shaxmatdagidek (`LEAVE_LIMIT`). Raqib kemalari `to_json(seat)` da faqat o'yin tugagach ochiladi. Bot yashirin kemalarni ko'rmaydi.
Bosh sahifada beshinchi stol o'yini butun qatorni egallaydi (yolg'iz katak qolmasin).

## O'yin tugashi: nima bo'lgani ko'rinsin (foydalanuvchi talabi)

Shaxmatda motdan keyin natija oynasi 4,2 soniya kutadi (`chessEnd`): qizil o'q - shoh bergan dona, X - yopiq kataklar,
sariq chiziq - hujumchini himoya qilgan dona. Natijada "Qanday mot bo'ldi?" qayta ko'rsatadi. Shashkada sababi yoziladi, taxta ~2 soniya ochiq turadi.

## Narda (uzun narda, `app/narda.py`)

Faqat uzun narda qoidalari, qisqa narda aralashmaydi. Zarni server tashlaydi; mijoz `step`/`undo`/`done` yuboradi, `mc` (move_count)
mos kelmasa xabar bajarilmaydi (takroriy bosish). Tanlangan qaror: durang va "oxirgi zar" huquqi yo'q, "mars" faqat yoziladi.
Bot: Qiyin raqib javobini ham hisoblaydi (ko'pi bilan ~1,2 s, THINK navbati). Ekran: `S.nd` hodisalar navbati (zar, yurish, o'tkazish).
Ko'rinish: 6 taxta (`nbd`) va 6 tosh (`npc`), rasmlar shashka va doska papkalaridan.

## Minora (`webapp/minora.js`): menyu, qiyinlik, ko'rinish (foydalanuvchi qarori)

O'yin to'g'ridan-to'g'ri boshlanmaydi: menyuda qiyinlik, ko'rinish, ⓘ va "Boshlash". Oson 3, O'rta 2, Qiyin 1 xatoda tugaydi, choyxona bu
sondan oshirmaydi. Raqib faqat Bobo (Nevara/Qora Burgut darajalari faqat Shashkada): bir vaqtda quradi, balandi yutadi, teng bo'lsa balli ko'pi.
6 manzara va 6 kran (Laylak bilan Qorbobo chanasi rad etilgan) alohida tanlanadi.

Do'st bilan (`app/duel.py`, `webapp/duel.js`): xonalardan alohida, `/ws/duel/<kod>`, havola `duel_<kod>`. Do'stning minorasi orqada, o'ngda
kichikroq chiziladi (yarim ekran rad etilgan: qavat qo'yish qiyin). Har qavat 10 ball + tekisligi uchun 5 gacha (`even()` serverda va
minora.js da bir xil bo'lsin). Chiqib 1 daqiqada qaytmagan yutqazadi; raqib tugatgach 1 daqiqa qimirlamaganniki yakunlanadi.
Oltin qavat bahsda yo'q. Holat xotirada: server yangilansa, ketayotgan bahs yo'qoladi.


## Quvlashmachoq (`webapp/qochdi.js`): foydalanuvchi qarorlari
- Vaqt cheklovi (45 soniya) yo'q: raund Nevara tutilguncha yoki kimdir to'siqqa urilguncha davom etadi, tezlik asta oshadi. Bot bilan ham shunday.
- Do'st bilan (`app/duel.py` dagi `Chase`): 2 raund, biri qochadi, biri quvlaydi, keyin almashadi. Nevara tutilsa yoki urilsa Bobo yutadi, Bobo urilsa Nevara yutadi. 1:1 bo'lsa ko'proq metr qochgan yutadi. 1 daqiqa qaytmagan yutqazadi.
- Yo'l ikkala telefonda bitta urug'dan (seed) chiqadi: `row()` ichida faqat `rnd()` ishlatiladi, `Math.random` emas. `way()` va `duel.meters()` bir xil bo'lishi shart (test bor).
- Tutilganini qochayotgan telefon hal qiladi; to'siqqa urilganini har kim o'zi aytadi.
- O'yin ichida musiqa yo'q.

## O'yindagi yozishuv (`app/chat.py`, `app.js` dagi `Chat`): foydalanuvchi qarorlari
- Hamma 11 ta o'yinda, do'st va online raqib bilan; bot bilan o'yinda va tomoshabinda tugma yo'q. Alohida smaylik (😊) tugmasi yo'q: smayliklar yozishuv oynasida.
- Tugma tepada (`topShare`), raqib kirgach 📨 o'rnida; Minora va Quvlashmachoqda suzuvchi `#ch-fab`. Pufakcha yozgan o'yinchi qatoridan chiqadi (`data-ch`, `data-seat`), soat va donalarni to'smasin.
- So'kinish `***` bo'ladi, havola/@nom/7+ raqam yuborilmaydi. O'chirish - shu o'yinda (⋯) yoki Profilda butunlay. Shikoyat adminga oxirgi 12 xabar bilan boradi, admin 1/7/30 kunga yopadi (`users.chat_ban`).
- Xabarlar bazaga yozilmaydi, faqat xotirada. Raqibning Telegram ID si va nomi yozishuvda berilmaydi.
- 2-bosqich (hali yo'q): jonli ovoz, avval faqat 2 kishilik o'yinda, raqib rozi bo'lsa, yozib olinmaydi.

## Qotmaslik va tezlik (buzilmasin)
- Fon vazifalari faqat `manager._spawn` orqali; bot `_go_bot` bilan yurgiziladi. Bot xato bersa oddiy yurish qiladi, jim qolsa `_bot_watch` 6 soniyada qayta yurgizadi.
- Ulanishlarga faqat `_post` / `_shut` orqali yuboriladi (5 soniya chegara): interneti uzilgan telefon boshqalarni kuttirmaydi.
- Og'ir bot hisobi `_think` orqali (bir vaqtda 2 ta). `?v=` li fayllar telefonda doim saqlanadi: fayl almashsa, `v` albatta oshirilsin.
- Ovozlar o'yinga kirganda yuklanadi (`SND_GAME`); yangi ovoz qo'shilsa, shu ro'yxatga yoziladi.
