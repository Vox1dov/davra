/* Davra Mini App */
(() => {
  "use strict";

  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg) { tg.ready(); tg.expand(); }

  // ---------------- tarjimalar ----------------
  const I18N = {
    uz: {
      tab_rooms: "Xonalar", tab_home: "Bosh sahifa", tab_rating: "Reyting", tab_account: "Profil",
      hello: "Xush kelibsiz", quick_lbl: "Tezkor o'yin", quick_title: "Raqib topib beramiz", play: "O'ynash",
      quick_wait: "O'rtacha kutish: {s} soniya", quick_online: "Hozir onlayn: {n}", quick_first: "Birinchi bo'lib navbatga turing",
      continue: "Davom ettirish", games_h: "O'yinlar", st_your_turn: "SIZNING NAVBATINGIZ", st_opp_turn: "RAQIB NAVBATI", st_waiting: "RAQIB KUTILMOQDA",
      gs_durak: "2–6 kishi", gs_chess: "1 ga 1 · vaqt bilan", gs_shashka: "Rus shashkasi", gs_bura: "4 karta · 2–6 kishi", gs_k108: "2–6 kishi",
      q_chess: "Shaxmat · 10 daq", searching: "Raqib qidirilmoqda…", search_note: "Raqib topilishi bilan o'yin o'zi boshlanadi",
      search_long: "Hozir bu o'yinda navbat bo'sh. Bot bilan o'ynab turishingiz mumkin — qidiruv to'xtaydi.",
      cancel: "Bekor qilish", play_bot: "🤖 Bot bilan o'ynash", opp_found: "RAQIB TOPILDI", starting: "O'yin boshlanmoqda",
      with_you: "Siz", vs_friends: "Do'st bilan yoki bot bilan",
      s_effects: "Ovoz effektlari", s_music: "Fon musiqasi", s_music_d: "Menyuda yengil musiqa, o'yin paytida o'chadi", s_vibe: "Vibratsiya",
      s_board: "Taxta rangi", s_lang: "Til", wins: "G'alaba", draws: "Durang", losses: "Mag'lubiyat", history: "O'yinlar tarixi",
      net_lost: "Internet uzildi. Qayta ulanmoqda…", net_retry: "Qayta ulanish", net_back: "Aloqa tiklandi", net_offline: "Internet yo'q. Ulanishni tekshiring",
      load_err: "Ulanib bo'lmadi. Internetni tekshirib, ilovani qayta oching.",
      tagline: "Online telegram o'yinlari", hero_sub: "Do'stlar bilan qiziqarli o'yinlar. Pul yo'q, faqat o'yin va kulgi.",
      hero_title: "Do'stlar yig'ildi, stol tayyor", join_by_code: "Kod bilan kirish", room_code: "Xona kodi", enter: "Kirish",
      choose_game: "O'yin turini tanlang", soon: "Tez kunda", ready: "Tayyor",
      g_shashka: "Shashka", g_shashka_d: "Rus shashkasi: 8×8 taxta, urish majburiy, damka uzoqdan uradi.",
      g_cards: "Karta o'yinlari", g_cards_d: "Bura (4 karta) va 108 tayyor. Durak tez kunda.",
      g_domino: "Domino", g_domino_d: "Kozyol, Bozorli domino, Telefon.",
      g_chess: "Shaxmat", g_chess_d: "Klassik shaxmat: soat, 3 darajali bot, durang taklifi va yurishlar tarixi.",
      g_narda: "Narda", g_narda_d: "Uzun narda, ikkita zar.",
      g_words: "So'z o'yinlari", g_words_d: "Begona: so'zni ta'riflang, begonani toping.",
      g_party: "Davra o'yinlari", g_party_d: "Mafia: katta davra uchun.",
      g_eco: "Iqtisodiy o'yinlar", g_eco_d: "Boyvachcha: shaharlarni sotib oling, boyib boring.",
      format: "Format", one_v_one: "1 ga 1", with_bot: "🤖 Bot bilan", level: "Bot darajasi",
      easy: "Oson", medium: "O'rta", hard: "Qiyin", room_type: "Xona turi", private: "Xususiy", open: "Ochiq",
      private_hint: "Faqat xona kodi yoki taklif havolasi bilan kiriladi: tanishlar bilan o'ynash uchun.",
      open_hint: "Xona \"Ochiq xonalar\" ro'yxatida ko'rinadi, istalgan o'yinchi qo'shila oladi.",
      create: "Yaratish", rooms: "Xonalar", my_rooms: "Davom etayotgan xonalar", open_rooms: "Ochiq xonalar",
      no_rooms: "Hozircha xona yo'q", no_open: "Ochiq xona yo'q. O'zingiz oching!",
      your_turn: "Navbatingiz", waiting: "Kutilmoqda", playing: "O'yinda", finished: "Tugagan", vs_bot_short: "bot bilan",
      rating: "Reyting", today: "Bugun", overall: "Umumiy", best: "Eng yaxshilar",
      rating_note: "Reyting odamlar bilan o'yinlardan hisoblanadi. Birinchi o'yindan keyin o'rin chiqadi.",
      record: "Yutuq {w} · Durang {d} · Mag'lubiyat {l}", place: "{n}-o'rin", no_leaders: "Bugun hali hech kim o'ynamadi",
      played: "O'ynalgan", won: "Yutilgan", winrate: "Yutish foizi", by_game: "O'yinlar bo'yicha", bot_games: "Bot bilan o'yinlar",
      games_wins: "{p} ta o'yin, {w} ta yutuq · {r}%", recent: "So'nggi o'yinlar", no_games: "Hali o'yin o'ynamadingiz",
      win: "Yutdi", loss: "Yutqazdi", draw: "Durang", you: "Siz", moves: "{n} yurish", since: "{d} dan beri o'ynaydi",
      settings: "Sozlamalar", language: "Til", theme: "Mavzu", light: "Yorug'", dark: "Qorong'i", board: "Taxta rangi",
      b_green: "Yashil", b_wood: "Yog'och", b_blue: "Ko'k", sound: "Ovoz effektlari", on: "Yoqilgan", off: "O'chirilgan",
      notify: "Navbatim kelganda bot xabar bersin", write_admin: "✉️ Adminga yozish (muammo yoki taklif)",
      wait_opponent: "Raqib kutilmoqda", share_code: "Do'stingizga kodni yuboring yoki havolani ulashing:",
      invite: "📨 Do'stni taklif qilish", copy: "Nusxalash", copied: "Nusxalandi",
      turn_you: "Sizning navbatingiz", turn_opp: "Raqib o'ylayapti…", must_capture: "Urish majburiy!",
      resign: "Taslim bo'lish", resign_q: "Rostdan taslim bo'lasizmi?", you_won: "Siz yutdingiz!", you_lost: "Siz yutqazdingiz",
      draw_res: "Durang", opp_resigned: "Raqib taslim bo'ldi", you_resigned: "Siz taslim bo'ldingiz",
      again: "Yana o'ynash", home: "Bosh sahifa", back: "Orqaga", rating_delta: "Reyting: {d}",
      open_in_tg: "Ilovani Telegram orqali oching", net_error: "Aloqa uzildi, qayta ulanmoqda…",
      share_text: "Davra'da {g} o'ynaymiz! Xona kodi: {c}", hide: "Yashirish",
      captured: "Urgan: {n}", del_room: "Xonani yopish",
      g_bura: "Bura (4 karta)", g_bura_d: "Ball yig'ish o'yini: 36 karta, kozer, urish yoki pastlash. 12 jarimaga birinchi yetgan yutqazadi.",
      g_domino: "Domino", g_domino_d: "Klassik domino: 28 tosh, 0 dan 6 gacha. 1 ga 1 yoki 2 ga 2 jamoa bo'lib.", gs_domino: "1 ga 1 · 2 ga 2",
      dm_variant: "Yurish bo'lmasa", dm_v_draw: "Bozordan olinadi", dm_v_block: "Navbat o'tadi", dm_variant_d: "2 ga 2 da hamma tosh tarqatiladi, bozor bo'lmaydi.",
      dm_target: "Hisob", dm_t0: "Bitta raund", dm_t51: "51 gacha", dm_t101: "101 gacha", dm_target_d: "Raund g'olibi raqiblar qo'lida qolgan nuqtalar yig'indisini oladi.",
      dm_round: "{n}-raund", dm_one_round: "Bitta raund", dm_bone: "Bozor: {n}", dm_us: "Bizning jamoa", dm_them: "Raqiblar", dm_partner: "sherik",
      dm_empty: "Taxta bo'sh", dm_opening_hint: "{t} dubl bilan boshlanadi", dm_you_open: "Siz boshlaysiz: {t} toshini qo'ying",
      dm_your_turn: "Navbatingiz: mos toshni tanlang yoki sudrang", dm_pick_end: "Qaysi uchga qo'yasiz?", dm_must_draw: "Mos tosh yo'q: bozordan oling",
      dm_wait: "{name} yurmoqda…", dm_left: "Chapga", dm_right: "O'ngga", dm_draw_btn: "Bozordan olish ({n})", dm_cant: "Bu tosh uchlarga mos kelmaydi",
      dm_b_pass: "Yurish yo'q", dm_b_draw: "Bozordan oldi", dm_you_pass: "Mos tosh yo'q: navbat o'tdi", dm_turn_tag: "navbat", dm_pips: "{n} ochko",
      dm_round_end: "{n}-raund yakunlandi", dm_round_won: "Raund sizniki! 🎉", dm_round_lost: "Raundni raqib oldi", dm_round_draw: "Raund durang",
      dm_fish: "Baliq: yo'l yopildi, kam ochko yutdi", dm_domino_by: "{name} toshlarini tugatdi", dm_win: "G'alaba! 🎉", dm_lose: "Mag'lubiyat", dm_draw_res: "Durang",
      dm_share: "Natijani ulashish", dm_look: "Taxtani ko'rish", dm_exit_q: "O'yindan chiqasizmi? Siz (va jamoangiz) mag'lub hisoblanasiz.",
      dm_share_win: "DAVRA'da {g} o'yinida {a}:{b} hisobida yutdim! 🏆 Sen ham kuchingni sinab ko'r:", dm_share_lose: "DAVRA'da {g} o'ynadim, hisob {a}:{b}. Qasos olishga yordam ber:", dm_share_draw: "DAVRA'da {g}: {a}:{b} durang! Sen ham qo'shil:",
      g_durak: "Durak", g_durak_d: "Oddiy durak: 2–6 kishi, har kim o'zi uchun. Oxirida kartasi qolgan durak bo'ladi.",
      d_perevod: "Perevod (o'tkazish)", d_perevod_d: "Himoyachi bir xil qiymatli karta qo'yib hujumni keyingi o'yinchiga o'tkaza oladi",
      d_bot_hint: "1 ga 1, kompyuterga qarshi. Natijalar do'stlar bilan o'yinlar statistikasiga qo'shilmaydi.",
      d_level: "Bot darajasi: {l}", d_attack: "hujum", d_defend: "himoya", d_out: "chiqdi", d_durak_tag: "durak",
      d_trump: "Kozir", d_bito: "Bito: {n}", d_take: "Ko'taraman", d_beat: "Yopish", d_transfer: "O'tkazish", d_bito_btn: "Bito",
      d_pass: "Pas", d_throw: "Tashlash", d_go: "Yurish",
      d_st_lead: "Sizning yurishingiz: kartani tanlang",
      d_st_defend: "Yoping: kartani tanlang, keyin stoldagi kartani bosing",
      d_st_defend_tr: "Yoping yoki shu qiymatli karta bilan o'tkazing",
      d_st_throw: "Qo'shib tashlang yoki \"Bito\" bosing",
      d_st_throw_take: "{name} ko'taryapti: yana qo'shasizmi?",
      d_st_waiting_take: "Ko'tarasiz. Boshqalar qo'shib tashlashi mumkin…",
      d_st_wait: "{name} yuryapti…", d_st_wait_def: "{name} yopyapti…",
      d_first: "{name} eng kichik kozir {c} bilan boshlaydi", d_you_out: "Siz chiqdingiz! O'yin davom etmoqda…",
      d_b_take: "Olaman", d_b_pass: "Pas", d_b_bito: "Bito!", d_b_transfer: "O'tkazdi",
      d_win: "Siz durak emassiz! 🎉", d_lose: "Siz durak bo'ldingiz", d_draw: "Durang: hamma qutuldi",
      d_durak_is: "Durak: {name}", d_place: "{n}-o'rin", d_cards_left: "Qolgan kartalar",
      t_yours: "Sizning navbatingiz", t_theirs: "Raqib navbati", t_timeout: "Vaqt tugadi", t_timeout_opp: "Raqib vaqtida yurmadi", t_timeout_you: "Siz vaqtida yurmadingiz",
      d_cant_beat: "Bu karta bilan yopib bo'lmaydi", d_look: "Stolni ko'rish", d_pick_card: "Avval qo'lingizdan karta tanlang",
      exit_q: "Xonadan chiqasizmi? O'yin to'xtaydi va siz durak hisoblanasiz.", sound_on: "Ovoz yoqildi", sound_off: "Ovoz o'chirildi", g_108: "108", g_108_d: "Kartalardan birinchi bo'lib quting.",
      cards_title: "Karta o'yinlari",
      f_1v1: "1 ga 1", f_3p: "3 kishilik", f_2v2: "2 ga 2", f_222: "2:2:2 (jamoalar)", rules: "Qoidalar",
      r_five: "Qo'lda 5 ta karta", r_five_d: "Har kimga 5 tadan karta. 5 ta bir mast navbatsiz yuradi, Moskva va 4 konca bu variantda yo'q",
      r_must: "Urish majburiy", r_must_d: "Urish mumkin bo'lsa, pastlab bo'lmaydi",
      r_decline: "Pishgan qo'ldan voz kechish mumkin", r_decline_d: "4 ta bir xil mastli o'yinchi navbatsiz yurmasligini tanlashi mumkin",
      r_trumps: "Navbatsiz faqat 4 ta kozer bilan", r_trumps_d: "Belgilansa, faqat 4 ta kozeri bor o'yinchi navbatsiz yuradi. Aks holda istalgan 4 ta bir xil mast",
      r_moskva: "Moskva navbatsiz yuradi", r_moskva_d: "3 ta tuz, biri kozer tuzi: shunday qo'l navbatsiz birinchi yuradi",
      r_moskva_all: "Moskvada nima tashlanadi", mk_aces: "3 ta tuz (biri kozer)", mk_all: "Qo'ldagi 4 karta",
      r_konca: "4 konca navbatsiz yuradi", r_konca_d: "4 ta karta, hammasi tuz yoki 10 (aralash ham bo'ladi): shunday qo'l navbatsiz birinchi yuradi",
      r_limit: "Yutqazish chegarasi", r_limit_d: "Shuncha jarima to'plagan tomon yutqazadi",
      r_low: "Necha balldan kam olsa +4 jarima", r_low_d: "Faqat ikki tomonli o'yinda (1 ga 1 va 2 ga 2). Shu chegaradan 59 ballgacha +2, karta olmagan tomonga +6. 3 tomonli o'yinda: 31 dan kam +2, karta olmagan +6",
      low_n: "{n} dan kam", r_over: "Bir nechta tomon chegaradan oshsa", over_most: "Jarimasi ko'progi yutqazadi", over_all: "Hammasi yutqazadi",
      r_next: "Keyingi raundni kim boshlaydi", nx_taker: "Oxirgi kartalarni olgan", nx_rotate: "Navbat bilan", nx_random: "Tasodifiy",
      players_n: "O'yinchilar: {n}/{c}", team: "Jamoa {n}", trump: "Kozer", deck: "Kolodada: {n}",
      pen: "Jarima", pts: "Ochko", my_pts: "Olgan ochkoyingiz: {n}", cards_n: "{n} karta", took_n: "olgan: {n}",
      act_lead: "Yurish", act_beat: "Urish", act_down: "Pastlash", act_special: "Navbatsiz yurish", act_skip: "Voz kechish",
      st_lead: "Sizning navbatingiz: bir xil mastli kartalarni tanlang", st_respond: "{n} ta karta tanlang: urasiz yoki pastlaysiz",
      st_offer: "Sizda maxsus qo'l bor! Navbatsiz yurasizmi?", st_wait: "{name} o'ylayapti…",
      round_res: "{n}-raund natijasi", last_trick: "Oxirgi qo'l: {name} oldi ({p} ochko)", choose_n: "{n} ta karta tanlang",
      your_team_won: "Jamoangiz yutdi!", your_team_lost: "Jamoangiz yutqazdi", table_empty: "Stol bo'sh",
      soon_toast: "Bu o'yin tez kunda qo'shiladi", leave: "Xonadan chiqish", round_n: "{n}-raund",
      g_k108: "108", g_k108_d: "Kartalardan birinchi bo'lib quting va ochkoni 108 dan oshirmang. 6, 7, 8, Dama va Tuzning o'z kuchi bor.",
      f_4p: "4 kishilik", f_5p: "5 kishilik", f_6p: "6 kishilik",
      k_hand: "Qo'lda nechta karta", k_hand_n: "{n} ta",
      k_six: "6 tashlansa", k_six_1: "Keyingisi 1 ta oladi", k_six_2: "Keyingisi 2 ta oladi", k_six_cover: "O'zi yopishi kerak",
      k_seven: "7 tashlansa", k_seven_1: "Keyingisi 1 ta oladi", k_seven_2: "Keyingisi 2 ta oladi",
      k_eight: "8 ni kim yopadi", k_eight_next: "Keyingi o'yinchi", k_eight_self: "Tashlaganning o'zi",
      k_king: "♠ Qirol: keyingisi 4 ta oladi", k_king_d: "♠ Qirol tashlansa, keyingi o'yinchi 4 ta karta oladi va navbatini o'tkazadi",
      k_exact: "Aynan 108 to'plagan yutadi", k_exact_d: "Belgilanmasa, aynan 108 ochko nolga tushadi",
      k_last7: "Oxirgi 7 bilan chiqish raundni tugatadi", k_last7_d: "Keyingi o'yinchi jarimani oladi, 7 bilan qaytarib bo'lmaydi",
      k_six_ret: "6 ga 6 bilan qaytarish", k_six_ret_d: "6 tashlansa, keyingisi o'z 6 si bilan keyingiga o'tkazadi; jarima 1, 2, 3 ta bo'lib o'sadi",
      k_till_one: "Bitta o'yinchi qolguncha o'ynash", k_till_one_d: "Kartasini tugatgan chiqadi, qolganlar davom etadi. Ochko faqat oxirida qolganga yoziladi",
      k_high: "Faqat 10, Valet, Dama, Karol, Tuz sanaladi", k_high_d: "Belgilanmasa, 6–9 kartalari ham o'z qiymati bilan sanaladi",
      k_eight_until: "8 ni yopguncha karta olinadi", k_eight_until_d: "8 ni yopolmagan o'yinchi mos karta chiqquncha zaxiradan oladi. Belgilanmasa, bitta oladi va navbat o'tadi",
      k_ten: "10 yo'nalishni aylantiradi", k_ten_d: "10 tashlansa, navbat teskari tomonga yuradi. 2 kishida 10 Tuz kabi: tashlagan yana yuradi",
      k_nine: "9 ochko bermaydi", k_nine_d: "Raund oxirida qo'ldagi 9 lar sanalmaydi",
      k_107: "107 ham nolga tushadi", k_107_d: "Raund oxirida hisob aynan 107 bo'lsa ham 0 ga tushadi (108 kabi)",
      k_elim: "108 dan oshgan chiqadi, qolganlar davom etadi", k_elim_d: "Oshgan o'yinchi o'yindan butunlay chiqadi, oxirgi qolgan bitta o'yinchi yutadi. Belgilanmasa, kimdir oshsa o'yin tugaydi",
      act_draw: "Karta olish", act_pass: "O'tkazish", act_take: "Jarimani olish ({n})", choose_suit: "Mast tanlang",
      k_st_play: "Sizning navbatingiz: mos kartani bosing", k_st_draw: "Mos karta yo'q: karta oling",
      k_st_drawn: "Olingan kartani tashlang yoki o'tkazing", k_st_pen: "Sizga {n} ta karta jarima! Qaytaring yoki oling",
      k_st_cover: "Ochiq kartani yoping", k_out: "chiqdi", k_zero: "0 ga tushdi!", k_exact_ev: "Aynan 108!",
      k_suit_now: "Hozirgi mast", k_pen_info: "Jarima: {n} ta karta", k_pts: "{n} ochko",
      c_color: "Siz qaysi rangda o'ynaysiz", c_w: "Oq", c_b: "Qora", c_random: "Tasodifiy",
      c_time: "Vaqt nazorati", tc_none: "Vaqtsiz", "tc_1+0": "1 daq", "tc_3+2": "3 + 2", "tc_5+0": "5 daq", "tc_10+0": "10 daq", "tc_15+10": "15 + 10",
      c_time_hint: "Har bir o'yinchiga shuncha daqiqa beriladi. \"3 + 2\" bo'lsa, 3 daqiqa va har yurishdan keyin +2 soniya qo'shiladi. Vaqti tugagan yutqazadi.",
      c_you_check: "Shoh! Shohingizni himoya qiling", c_opp_think: "{name} o'ylayapti…", c_clock_hint: "Soat ikkala tomon birinchi yurishidan keyin ishga tushadi",
      c_draw: "½ Durang", c_draw_q: "Raqibga durang taklif qilasizmi?", c_draw_sent: "Durang taklifi yuborildi. Raqib javobini kuting.",
      c_draw_got: "Raqib durang taklif qilmoqda", c_accept: "Qabul qilish", c_decline: "Rad etish", c_draw_declined: "Durang taklifi rad etildi",
      c_promo: "Piyoda nimaga aylansin?", c_q: "Farzin", c_r: "Ruh", c_b2: "Fil", c_n: "Ot",
      c_view: "Taxtani ko'rish", c_live: "Hozirgi holat ▶", c_hist: "{n}-yurishni ko'ryapsiz",
      c_mate_win: "Mot! Raqib shohi qochib qutula olmadi", c_mate_loss: "Mot: shohingiz qochib qutula olmadi",
      c_timeout_win: "Raqibning vaqti tugadi", c_timeout_loss: "Vaqtingiz tugadi",
      c_r_stalemate: "Pat: yurishga joy yo'q, lekin shoh ham berilmagan", c_r_timeout_draw: "Vaqt tugadi, lekin raqibda mot qo'yishga kuch yo'q",
      c_r_repetition: "Bir xil pozitsiya 3 marta takrorlandi", c_r_fifty: "50 yurish davomida urish ham, piyoda yurishi ham bo'lmadi",
      c_r_material: "Ikkala tomonda ham mot qo'yishga kuch yetarli emas", c_r_agreement: "O'yinchilar durangga kelishdi",
      c_moves_n: "{n} yurish", c_start: "Boshlang'ich holat",
    
    },
    ru: {
      tab_rooms: "Комнаты", tab_home: "Главная", tab_rating: "Рейтинг", tab_account: "Профиль",
      hello: "Добро пожаловать", quick_lbl: "Быстрая игра", quick_title: "Найдём соперника", play: "Играть",
      quick_wait: "Среднее ожидание: {s} сек", quick_online: "Сейчас онлайн: {n}", quick_first: "Встаньте в очередь первым",
      continue: "Продолжить", games_h: "Игры", st_your_turn: "ВАШ ХОД", st_opp_turn: "ХОД СОПЕРНИКА", st_waiting: "ЖДЁМ СОПЕРНИКА",
      gs_durak: "2–6 игроков", gs_chess: "1 на 1 · с часами", gs_shashka: "Русские шашки", gs_bura: "4 карты · 2–6 игроков", gs_k108: "2–6 игроков",
      q_chess: "Шахматы · 10 мин", searching: "Ищем соперника…", search_note: "Игра начнётся, как только найдётся соперник",
      search_long: "Сейчас в этой игре никого нет. Можно сыграть с ботом — поиск остановится.",
      cancel: "Отмена", play_bot: "🤖 Играть с ботом", opp_found: "СОПЕРНИК НАЙДЕН", starting: "Игра начинается",
      with_you: "Вы", vs_friends: "С другом или с ботом",
      s_effects: "Звуковые эффекты", s_music: "Фоновая музыка", s_music_d: "Лёгкая музыка в меню, в игре выключается", s_vibe: "Вибрация",
      s_board: "Цвет доски", s_lang: "Язык", wins: "Победы", draws: "Ничьи", losses: "Поражения", history: "История игр",
      net_lost: "Нет связи. Переподключаемся…", net_retry: "Повторить", net_back: "Связь восстановлена", net_offline: "Нет интернета. Проверьте подключение",
      load_err: "Не удалось подключиться. Проверьте интернет и откройте приложение заново.",
      tagline: "Онлайн-игры в Telegram", hero_sub: "Интересные игры с друзьями. Без денег, только игра и веселье.",
      hero_title: "Друзья собрались, стол готов", join_by_code: "Вход по коду", room_code: "Код комнаты", enter: "Войти",
      choose_game: "Выберите игру", soon: "Скоро", ready: "Готово",
      g_shashka: "Шашки", g_shashka_d: "Русские шашки: доска 8×8, бить обязательно, дамка бьёт издалека.",
      g_cards: "Карточные игры", g_cards_d: "Бура (4 карты) и 108 готовы. Дурак скоро.",
      g_domino: "Домино", g_domino_d: "Козёл, Базарное домино, Телефон.",
      g_chess: "Шахматы", g_chess_d: "Классические шахматы с часами.",
      g_narda: "Нарды", g_narda_d: "Длинные нарды, два кубика.",
      g_words: "Игры в слова", g_words_d: "Чужой: опишите слово и найдите чужого.",
      g_party: "Игры для компании", g_party_d: "Мафия: для большой компании.",
      g_eco: "Экономические игры", g_eco_d: "Богач: покупайте города и богатейте.",
      format: "Формат", one_v_one: "1 на 1", with_bot: "🤖 С ботом", level: "Уровень бота",
      easy: "Лёгкий", medium: "Средний", hard: "Сложный", room_type: "Тип комнаты", private: "Закрытая", open: "Открытая",
      private_hint: "Вход только по коду или ссылке: для игры со знакомыми.",
      open_hint: "Комната видна в списке «Открытые комнаты», войти может любой.",
      create: "Создать", rooms: "Комнаты", my_rooms: "Текущие комнаты", open_rooms: "Открытые комнаты",
      no_rooms: "Пока нет комнат", no_open: "Открытых комнат нет. Откройте свою!",
      your_turn: "Ваш ход", waiting: "Ожидание", playing: "Идёт игра", finished: "Завершена", vs_bot_short: "с ботом",
      rating: "Рейтинг", today: "Сегодня", overall: "Общий", best: "Лучшие",
      rating_note: "Рейтинг считается по играм с людьми. Место появится после первой игры.",
      record: "Победы {w} · Ничьи {d} · Поражения {l}", place: "{n} место", no_leaders: "Сегодня ещё никто не играл",
      played: "Сыграно", won: "Побед", winrate: "Процент побед", by_game: "По играм", bot_games: "Игры с ботом",
      games_wins: "{p} игр, {w} побед · {r}%", recent: "Последние игры", no_games: "Вы ещё не играли",
      win: "Победа", loss: "Поражение", draw: "Ничья", you: "Вы", moves: "{n} ходов", since: "играет с {d}",
      settings: "Настройки", language: "Язык", theme: "Тема", light: "Светлая", dark: "Тёмная", board: "Цвет доски",
      b_green: "Зелёная", b_wood: "Дерево", b_blue: "Синяя", sound: "Звуки", on: "Вкл", off: "Выкл",
      notify: "Сообщать, когда мой ход", write_admin: "✉️ Написать админу (проблема или идея)",
      wait_opponent: "Ждём соперника", share_code: "Отправьте другу код или поделитесь ссылкой:",
      invite: "📨 Пригласить друга", copy: "Копировать", copied: "Скопировано",
      turn_you: "Ваш ход", turn_opp: "Соперник думает…", must_capture: "Бить обязательно!",
      resign: "Сдаться", resign_q: "Точно сдаться?", you_won: "Вы победили!", you_lost: "Вы проиграли",
      draw_res: "Ничья", opp_resigned: "Соперник сдался", you_resigned: "Вы сдались",
      again: "Играть ещё", home: "Главная", back: "Назад", rating_delta: "Рейтинг: {d}",
      open_in_tg: "Откройте приложение через Telegram", net_error: "Связь прервана, переподключаемся…",
      share_text: "Сыграем в Davra: {g}! Код комнаты: {c}", hide: "Скрыть",
      captured: "Сбито: {n}", del_room: "Закрыть комнату",
      g_bura: "Бура (4 карты)", g_bura_d: "Игра на очки: 36 карт, козырь, бить или сбрасывать. Кто первым наберёт 12 штрафов, проигрывает.",
      g_domino: "Домино", g_domino_d: "Классическое домино: 28 костей от 0 до 6. 1 на 1 или 2 на 2 командами.", gs_domino: "1 на 1 · 2 на 2",
      dm_variant: "Если нечем ходить", dm_v_draw: "Брать из базара", dm_v_block: "Пропуск хода", dm_variant_d: "В 2 на 2 раздаются все кости, базара нет.",
      dm_target: "Счёт", dm_t0: "Один раунд", dm_t51: "До 51", dm_t101: "До 101", dm_target_d: "Победитель раунда получает сумму очков в руках соперников.",
      dm_round: "Раунд {n}", dm_one_round: "Один раунд", dm_bone: "Базар: {n}", dm_us: "Наша команда", dm_them: "Соперники", dm_partner: "партнёр",
      dm_empty: "Стол пуст", dm_opening_hint: "Начинается с дубля {t}", dm_you_open: "Вы начинаете: положите {t}",
      dm_your_turn: "Ваш ход: выберите или перетащите кость", dm_pick_end: "К какому концу положить?", dm_must_draw: "Нечем ходить: возьмите из базара",
      dm_wait: "Ходит {name}…", dm_left: "Влево", dm_right: "Вправо", dm_draw_btn: "Взять из базара ({n})", dm_cant: "Эта кость не подходит к концам",
      dm_b_pass: "Нет хода", dm_b_draw: "Взял из базара", dm_you_pass: "Нечем ходить: ход пропущен", dm_turn_tag: "ход", dm_pips: "{n} очков",
      dm_round_end: "Раунд {n} окончен", dm_round_won: "Раунд ваш! 🎉", dm_round_lost: "Раунд за соперником", dm_round_draw: "Ничья в раунде",
      dm_fish: "Рыба: ходов нет, победили меньшие очки", dm_domino_by: "{name} выложил все кости", dm_win: "Победа! 🎉", dm_lose: "Поражение", dm_draw_res: "Ничья",
      dm_share: "Поделиться результатом", dm_look: "Посмотреть стол", dm_exit_q: "Выйти из игры? Вам (и команде) засчитается поражение.",
      dm_share_win: "Выиграл в {g} в DAVRA со счётом {a}:{b}! 🏆 Попробуй и ты:", dm_share_lose: "Сыграл в {g} в DAVRA, счёт {a}:{b}. Помоги отыграться:", dm_share_draw: "{g} в DAVRA: ничья {a}:{b}! Присоединяйся:",
      g_durak: "Дурак", g_durak_d: "Обычный дурак: 2–6 игроков, каждый сам за себя. Кто остался с картами — дурак.",
      d_perevod: "Переводной", d_perevod_d: "Защитник может перевести атаку на следующего, положив карту того же достоинства",
      d_bot_hint: "1 на 1 против компьютера. Результаты не идут в статистику игр с друзьями.",
      d_level: "Уровень бота: {l}", d_attack: "атака", d_defend: "защита", d_out: "вышел", d_durak_tag: "дурак",
      d_trump: "Козырь", d_bito: "Бито: {n}", d_take: "Беру", d_beat: "Побить", d_transfer: "Перевести", d_bito_btn: "Бито",
      d_pass: "Пас", d_throw: "Подкинуть", d_go: "Ходить",
      d_st_lead: "Ваш ход: выберите карту",
      d_st_defend: "Отбивайтесь: выберите карту, затем нажмите карту на столе",
      d_st_defend_tr: "Отбейтесь или переведите картой того же достоинства",
      d_st_throw: "Подкиньте или нажмите «Бито»",
      d_st_throw_take: "{name} берёт: подкинете ещё?",
      d_st_waiting_take: "Вы берёте. Остальные могут подкинуть…",
      d_st_wait: "{name} ходит…", d_st_wait_def: "{name} отбивается…",
      d_first: "{name} начинает с младшего козыря {c}", d_you_out: "Вы вышли! Игра продолжается…",
      d_b_take: "Беру", d_b_pass: "Пас", d_b_bito: "Бито!", d_b_transfer: "Перевёл",
      d_win: "Вы не дурак! 🎉", d_lose: "Вы остались дураком", d_draw: "Ничья: все вышли",
      d_durak_is: "Дурак: {name}", d_place: "{n}-е место", d_cards_left: "Оставшиеся карты",
      t_yours: "Ваш ход", t_theirs: "Ход соперника", t_timeout: "Время вышло", t_timeout_opp: "Соперник не сходил вовремя", t_timeout_you: "Вы не сходили вовремя",
      d_cant_beat: "Этой картой не побить", d_look: "Посмотреть стол", d_pick_card: "Сначала выберите карту из руки",
      exit_q: "Выйти из комнаты? Игра остановится, и вы будете считаться дураком.", sound_on: "Звук включён", sound_off: "Звук выключен", g_108: "108", g_108_d: "Избавьтесь от карт первым.",
      cards_title: "Карточные игры",
      f_1v1: "1 на 1", f_3p: "На троих", f_2v2: "2 на 2", f_222: "2:2:2 (команды)", rules: "Правила",
      r_five: "5 карт в руке", r_five_d: "Каждому по 5 карт. 5 одной масти ходят вне очереди, Москвы и 4 концов нет",
      r_must: "Бить обязательно", r_must_d: "Если можно побить, сбрасывать нельзя",
      r_decline: "Можно отказаться от «спелой» руки", r_decline_d: "Игрок с 4 картами одной масти может не ходить вне очереди",
      r_trumps: "Вне очереди только с 4 козырями", r_trumps_d: "Если включено, вне очереди ходят только 4 козыря. Иначе любые 4 одной масти",
      r_moskva: "Москва ходит вне очереди", r_moskva_d: "3 туза, один из них козырный: такая рука ходит первой",
      r_moskva_all: "Что сбрасывается при Москве", mk_aces: "3 туза (один козырный)", mk_all: "Все 4 карты",
      r_konca: "4 конца ходят вне очереди", r_konca_d: "4 карты, все тузы или десятки (можно вперемешку): ходят первыми",
      r_limit: "Порог проигрыша", r_limit_d: "Сторона, набравшая столько штрафов, проигрывает",
      r_low: "Меньше скольких очков — +4 штрафа", r_low_d: "Только в игре двух сторон (1 на 1 и 2 на 2). От порога до 59 очков +2, не взявшим карт +6. В игре трёх сторон: меньше 31 +2, без взяток +6",
      low_n: "меньше {n}", r_over: "Если порог превысили несколько", over_most: "Проигрывает тот, у кого больше", over_all: "Проигрывают все",
      r_next: "Кто начинает следующий раунд", nx_taker: "Взявший последнюю взятку", nx_rotate: "По очереди", nx_random: "Случайно",
      players_n: "Игроки: {n}/{c}", team: "Команда {n}", trump: "Козырь", deck: "В колоде: {n}",
      pen: "Штраф", pts: "Очки", my_pts: "Ваши очки: {n}", cards_n: "{n} карт", took_n: "взял: {n}",
      act_lead: "Ходить", act_beat: "Бить", act_down: "Сбросить", act_special: "Ход вне очереди", act_skip: "Отказаться",
      st_lead: "Ваш ход: выберите карты одной масти", st_respond: "Выберите {n} карт: бейте или сбрасывайте",
      st_offer: "У вас особая рука! Ходить вне очереди?", st_wait: "{name} думает…",
      round_res: "Итоги {n}-го раунда", last_trick: "Последняя взятка: {name} ({p} очков)", choose_n: "Выберите {n} карт",
      your_team_won: "Ваша команда победила!", your_team_lost: "Ваша команда проиграла", table_empty: "Стол пуст",
      soon_toast: "Эта игра скоро появится", leave: "Выйти из комнаты", round_n: "Раунд {n}",
      g_k108: "108", g_k108_d: "Избавьтесь от карт первым и не набирайте больше 108 очков. У 6, 7, 8, дамы и туза своя сила.",
      f_4p: "На четверых", f_5p: "На пятерых", f_6p: "На шестерых",
      k_hand: "Сколько карт в руке", k_hand_n: "{n}",
      k_six: "Если сыграна 6", k_six_1: "Следующий берёт 1", k_six_2: "Следующий берёт 2", k_six_cover: "Нужно покрыть самому",
      k_seven: "Если сыграна 7", k_seven_1: "Следующий берёт 1", k_seven_2: "Следующий берёт 2",
      k_eight: "Кто кроет 8", k_eight_next: "Следующий игрок", k_eight_self: "Сам сыгравший",
      k_king: "♠ Король: следующий берёт 4", k_king_d: "Если сыгран король пик, следующий берёт 4 карты и пропускает ход",
      k_exact: "Ровно 108 — победа", k_exact_d: "Иначе ровно 108 очков обнуляются",
      k_last7: "Выход последней 7 завершает раунд", k_last7_d: "Следующий берёт штраф, вернуть 7 нельзя",
      k_six_ret: "Возврат 6 на 6", k_six_ret_d: "Следующий может передать штраф своей 6; штраф растёт 1, 2, 3",
      k_till_one: "Играть, пока не останется один", k_till_one_d: "Избавившийся выходит, остальные продолжают. Очки пишутся только последнему",
      k_high: "Считаются только 10, валет, дама, король, туз", k_high_d: "Иначе 6–9 тоже считаются по номиналу",
      k_eight_until: "Брать, пока не покроешь 8", k_eight_until_d: "Не покрывший 8 берёт из колоды до подходящей карты. Иначе берёт одну и ход переходит",
      k_ten: "10 меняет направление", k_ten_d: "После 10 ход идёт в обратную сторону. Вдвоём 10 как туз: сыгравший ходит снова",
      k_nine: "9 не даёт очков", k_nine_d: "В конце раунда девятки в руке не считаются",
      k_107: "107 тоже обнуляется", k_107_d: "Если в конце раунда ровно 107, счёт тоже обнуляется",
      k_elim: "Перебравший 108 выбывает, остальные играют", k_elim_d: "Выбывший уходит из игры, побеждает последний оставшийся. Иначе игра заканчивается",
      act_draw: "Взять карту", act_pass: "Пропустить", act_take: "Взять штраф ({n})", choose_suit: "Выберите масть",
      k_st_play: "Ваш ход: нажмите подходящую карту", k_st_draw: "Нет подходящей карты: возьмите карту",
      k_st_drawn: "Сыграйте взятую карту или пропустите", k_st_pen: "Вам штраф {n} карт! Верните или возьмите",
      k_st_cover: "Покройте открытую карту", k_out: "выбыл", k_zero: "обнулился!", k_exact_ev: "Ровно 108!",
      k_suit_now: "Текущая масть", k_pen_info: "Штраф: {n} карт", k_pts: "{n} очков",
      g_chess_d: "Классические шахматы: часы, бот трёх уровней, предложение ничьей и история ходов.",
      c_color: "Каким цветом играете", c_w: "Белые", c_b: "Чёрные", c_random: "Случайно",
      c_time: "Контроль времени", tc_none: "Без часов", "tc_1+0": "1 мин", "tc_3+2": "3 + 2", "tc_5+0": "5 мин", "tc_10+0": "10 мин", "tc_15+10": "15 + 10",
      c_time_hint: "Каждому игроку даётся столько минут. «3 + 2» — 3 минуты и +2 секунды после каждого хода. У кого время кончилось — проиграл.",
      c_you_check: "Шах! Защитите короля", c_opp_think: "{name} думает…", c_clock_hint: "Часы пойдут после первого хода обеих сторон",
      c_draw: "½ Ничья", c_draw_q: "Предложить сопернику ничью?", c_draw_sent: "Предложение ничьей отправлено. Ждём ответа.",
      c_draw_got: "Соперник предлагает ничью", c_accept: "Принять", c_decline: "Отклонить", c_draw_declined: "Предложение ничьей отклонено",
      c_promo: "Во что превратить пешку?", c_q: "Ферзь", c_r: "Ладья", c_b2: "Слон", c_n: "Конь",
      c_view: "Посмотреть доску", c_live: "Текущая позиция ▶", c_hist: "Вы смотрите ход {n}",
      c_mate_win: "Мат! Королю соперника некуда уйти", c_mate_loss: "Мат: вашему королю некуда уйти",
      c_timeout_win: "У соперника кончилось время", c_timeout_loss: "Ваше время кончилось",
      c_r_stalemate: "Пат: ходить некуда, но шаха нет", c_r_timeout_draw: "Время кончилось, но у соперника не хватает сил для мата",
      c_r_repetition: "Позиция повторилась 3 раза", c_r_fifty: "50 ходов без взятий и ходов пешкой",
      c_r_material: "Ни у кого не хватает сил для мата", c_r_agreement: "Игроки согласились на ничью",
      c_moves_n: "{n} ходов", c_start: "Начальная позиция",
    
    },
  };

  // ---------------- holat ----------------
  const S = {
    lang: localStorage.getItem("lang") || "uz",
    theme: "dark",
    vibe: localStorage.getItem("vibe") !== "0",
    music: localStorage.getItem("music") === "1",
    vol: Math.max(0, Math.min(1, parseFloat(localStorage.getItem("vol") || "0.8"))),
    quick: { game: localStorage.getItem("quickGame") || "durak" },
    boardStyle: localStorage.getItem("board") || "green",
    sound: localStorage.getItem("sound") !== "0",
    tab: "home",
    me: null, record: null, botUsername: "",
    room: null, ws: null, wsCode: null, selected: [], reconnectTimer: null,
    create: { game: "shashka", vs_bot: false, level: "medium", visibility: "private", fmt: "1v1" },
    rulesBy: {
      bura: { five_cards: false, must_beat: false, can_decline: true, only_trumps: false, moskva: false, moskva_all: false,
        konca: false, limit: 12, low: 30, over: "most", next: "taker" },
      k108: { hand: 4, six: "1", seven: "2", eight: "next", king_spades: false, exact_win: false, last_seven: false,
        six_return: false, till_one: false, only_high: false, eight_until: false, ten_reverse: false, nine_zero: false,
        zero_107: false, eliminate: false },
      chess: { time: "10+0", color: "random" },
      durak: { perevod: false },
      domino: { variant: "draw", target: 0 },
    },
    seenRound: null,
    lbPeriod: "today",
  };

  const T = (key, vars) => {
    let s = (I18N[S.lang] && I18N[S.lang][key]) || I18N.uz[key] || key;
    if (vars) for (const k in vars) s = s.replace("{" + k + "}", vars[k]);
    return s;
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const view = $("#view");

  function initData() {
    if (tg && tg.initData) return tg.initData;
    const dev = new URLSearchParams(location.search).get("dev"); // faqat DEV_MODE serverda
    return dev ? "dev:" + dev : "";
  }

  async function api(path, opts = {}) {
    const res = await fetch("/api" + path, {
      method: opts.method || "GET",
      headers: { "Content-Type": "application/json", "X-Init-Data": initData() },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Xato");
    return data;
  }

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (el.hidden = true), 2200);
  }

  function haptic(kind = "light") {
    if (!S.vibe) return;
    try { tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred(kind); } catch (e) {}
  }

  // ---------------- tovushlar (WebAudio bilan sintez) ----------------
  let audioCtx = null, master = null, noiseBuf = null;
  function actx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      master = audioCtx.createGain(); master.gain.value = S.vol;
      const comp = audioCtx.createDynamicsCompressor();
      master.connect(comp); comp.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    loadSamples(audioCtx);
    return audioCtx;
  }
  // yozib olingan tovushlar (Kenney, CC0)
  const SAMPLE_NAMES = ["move1", "move2", "move3", "capture", "bell", "notify", "card", "slide", "take",
    "cplace1", "cplace2", "cplace3", "cslide1", "cslide2", "cshove", "cfan", "shuffle"];
  const samples = {};
  let samplesLoading = false;
  function loadSamples(a) {
    if (samplesLoading) return;
    samplesLoading = true;
    SAMPLE_NAMES.forEach((n) => {
      fetch(`/static/sounds/${n}.wav?v=1`).then((r) => r.arrayBuffer()).then((buf) => new Promise((res, rej) => {
        const p = a.decodeAudioData(buf, res, rej);
        if (p && p.then) p.then(res, rej);
      })).then((b) => { samples[n] = b; }).catch(() => {});
    });
  }
  function play(a, name, t, gain = 1) {
    const b = samples[name];
    if (!b) return false;
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = b; g.gain.value = gain;
    src.connect(g); g.connect(master); src.start(t);
    return true;
  }
  let moveN = 0;
  // iPhone'da ovoz faqat birinchi teginishdan keyin ochiladi
  ["touchstart", "pointerdown"].forEach((ev) => window.addEventListener(ev, () => { if (S.sound) { try { actx(); } catch (e) {} } }, { once: true, passive: true }));
  function noise(a) {
    if (!noiseBuf) {
      noiseBuf = a.createBuffer(1, Math.floor(a.sampleRate * 0.4), a.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return noiseBuf;
  }
  // yog'och taqillashi: filtrlangan shovqin + past zarb
  function knock(a, t, { freq = 1900, q = 1.3, gain = 0.5, dur = 0.05, thump = 180 } = {}) {
    const src = a.createBufferSource(); src.buffer = noise(a);
    const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = q;
    const g = a.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(master); src.start(t); src.stop(t + dur + 0.02);
    if (thump) {
      const o = a.createOscillator(), g2 = a.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(thump, t); o.frequency.exponentialRampToValueAtTime(thump * 0.55, t + 0.09);
      g2.gain.setValueAtTime(gain * 0.9, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o.connect(g2); g2.connect(master); o.start(t); o.stop(t + 0.12);
    }
  }
  // qo'ng'iroqsimon ohang
  function bell(a, t, freq, dur = 0.4, vol = 0.16, type = "sine") {
    [[1, vol], [2, vol * 0.35], [3, vol * 0.12]].forEach(([k, v]) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = k === 1 ? type : "sine"; o.frequency.value = freq * k;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur / k);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    });
  }
  function sfx(kind) {
    if (!S.sound) return;
    try {
      const a = actx(), t = a.currentTime + 0.01;
      const mv = () => "move" + (1 + (moveN++ % 3));
      if (kind === "move" && play(a, mv(), t)) return;
      if (kind === "capture" && play(a, "capture", t)) return;
      if (kind === "check" && samples.bell && play(a, mv(), t)) { play(a, "bell", t + 0.04, 0.45); return; }
      if (kind === "card" && play(a, moveN++ % 2 ? "card" : "slide", t)) return;
      if (kind === "take" && play(a, "take", t)) return;
      if (kind === "tap" && play(a, "move3", t, 0.4)) return;
      if (kind === "click") { knock(a, t, { freq: 3400, q: 2, gain: 0.12, dur: 0.018, thump: 0 }); return; }
      if (kind === "win") confetti();
      if (kind === "notify" && play(a, "notify", t, 0.7)) return;
      if (kind === "cplace" && play(a, "cplace" + (1 + (moveN++ % 3)), t)) return;
      if (kind === "cdeal" && play(a, "cslide" + (1 + (moveN++ % 2)), t, 0.7)) return;
      if (kind === "ctake" && play(a, "cshove", t)) return;
      if (kind === "bito" && play(a, "cfan", t, 0.9)) return;
      if (kind === "shuffle" && play(a, "shuffle", t, 0.8)) return;
      if (kind === "cplace" || kind === "cdeal") kind = "card";
      if (kind === "ctake" || kind === "bito" || kind === "shuffle") kind = "take";
      switch (kind) {
        case "move": knock(a, t, { freq: 2100, gain: 0.55, dur: 0.045, thump: 190 }); break;
        case "capture": knock(a, t, { freq: 1300, gain: 0.85, dur: 0.07, thump: 140 }); knock(a, t + 0.03, { freq: 2600, gain: 0.35, dur: 0.03, thump: 0 }); break;
        case "check": knock(a, t, { freq: 1700, gain: 0.6, dur: 0.05, thump: 170 }); bell(a, t + 0.03, 1318.5, 0.45, 0.12); bell(a, t + 0.03, 1975.5, 0.35, 0.05); break;
        case "card": knock(a, t, { freq: 4200, q: 0.7, gain: 0.4, dur: 0.09, thump: 0 }); break;
        case "take": knock(a, t, { freq: 2800, q: 0.6, gain: 0.35, dur: 0.16, thump: 0 }); knock(a, t + 0.08, { freq: 2600, q: 0.6, gain: 0.3, dur: 0.12, thump: 0 }); break;
        case "tap": knock(a, t, { freq: 3200, gain: 0.25, dur: 0.02, thump: 0 }); break;
        case "notify": bell(a, t, 1318.5, 0.35, 0.11); bell(a, t + 0.11, 1760, 0.5, 0.11); break;
        case "win": [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(a, t + i * 0.11, f, i === 3 ? 0.9 : 0.45, 0.14, "triangle")); break;
        case "lose": [392, 311.13, 261.63].forEach((f, i) => bell(a, t + i * 0.17, f, i === 2 ? 0.8 : 0.4, 0.12)); break;
        case "draw": [440, 554.37, 440].forEach((f, i) => bell(a, t + i * 0.14, f, 0.4, 0.11)); break;
        default: knock(a, t);
      }
    } catch (e) {}
  }

  function sfxAt(kind, ms) { setTimeout(() => sfx(kind), ms); }

  // xona sarlavhasidagi ovoz tugmasi
  const ICON_SND_ON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>`;
  const ICON_SND_OFF = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>`;
  function soundBtn() {
    return `<button class="icon-btn snd ${S.sound ? "" : "off"}" data-snd aria-label="sound">${S.sound ? ICON_SND_ON : ICON_SND_OFF}</button>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-snd]");
    if (!b) return;
    S.sound = !S.sound;
    localStorage.setItem("sound", S.sound ? "1" : "0");
    document.querySelectorAll("[data-snd]").forEach((x) => { x.classList.toggle("off", !S.sound); x.innerHTML = S.sound ? ICON_SND_ON : ICON_SND_OFF; });
    toast(T(S.sound ? "sound_on" : "sound_off"));
    haptic("light");
    if (S.sound) sfx("cplace");
  });

  // ---------------- fon musiqasi (o'zimiz sintez qilamiz, mualliflik huquqisiz) ----------------
  // Yumshoq ambient akkordlar: faqat menyuda, o'yin paytida o'chadi.
  const Music = (() => {
    let bus = null, timer = null, step = 0;
    const CH = [[220, 277.18, 329.63, 415.3], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 369.99], [164.81, 207.65, 246.94, 329.63]];
    function want() { return S.music && S.sound && !S.room && !document.hidden; }
    function chord() {
      const a = actx(), t = a.currentTime + 0.05, notes = CH[step++ % CH.length];
      notes.forEach((f, i) => {
        const o = a.createOscillator(), g = a.createGain();
        o.type = i === 0 ? "triangle" : "sine"; o.frequency.value = i === 0 ? f / 2 : f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(i === 0 ? 0.05 : 0.022, t + 1.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 6.2);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + 6.4);
      });
      // yengil "qo'ng'iroqcha" ohang
      const o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.value = notes[1 + (step % 3)] * 2;
      g.gain.setValueAtTime(0.0001, t + 2); g.gain.exponentialRampToValueAtTime(0.018, t + 2.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
      o.connect(g); g.connect(bus); o.start(t + 2); o.stop(t + 4.1);
    }
    function start() {
      if (timer) return;
      const a = actx();
      if (a.state === "suspended") return; // foydalanuvchi bosmaguncha brauzer ruxsat bermaydi
      if (!bus) { bus = a.createGain(); bus.connect(master); }
      bus.gain.cancelScheduledValues(a.currentTime); bus.gain.setTargetAtTime(1, a.currentTime, 0.4);
      chord(); timer = setInterval(chord, 5000);
    }
    function stop() {
      if (!timer) return;
      clearInterval(timer); timer = null;
      if (bus && audioCtx) bus.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.3);
    }
    function update() { try { want() ? start() : stop(); } catch (e) {} }
    document.addEventListener("visibilitychange", update);
    return { update };
  })();

  function confetti() {
    const box = document.createElement("div");
    box.className = "confetti";
    const cols = ["#f3d58c", "#d6a84e", "#ffffff", "#5b8cff", "#3ccf8e"];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("i");
      c.style.left = Math.random() * 100 + "%";
      c.style.background = cols[i % cols.length];
      c.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
      c.style.animationDelay = Math.random() * 0.5 + "s";
      c.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
      c.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      box.appendChild(c);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 4200);
  }

  // har bir tugma bosilganda yengil "tik" (o'yin ichidagi kartalar/katakchalar bundan mustasno)
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest && e.target.closest(".btn, .game, .seg button, .qsel button, .resume, .li[data-act], #tabbar button, .link");
    if (!b || b.disabled) return;
    try { const a = actx(); if (a.state === "suspended") a.resume().then(() => Music.update()); } catch (er) {}
    sfx("click");
  }, { passive: true });

  function applyTheme() {
    const root = document.documentElement;
    root.classList.add("dark");
    root.classList.toggle("board-wood", S.boardStyle === "wood");
    root.classList.toggle("board-blue", S.boardStyle === "blue");
    if (tg && tg.setHeaderColor) {
      try { tg.setHeaderColor("#0a0b0d"); tg.setBackgroundColor("#0a0b0d"); tg.setBottomBarColor && tg.setBottomBarColor("#0a0b0d"); } catch (e) {}
    }
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = T(el.dataset.i18n)));
  }

  function avatarHtml(name, photo, cls = "", isBot = false) {
    if (isBot) return `<span class="avatar bot ${cls}">🤖</span>`;
    if (photo) return `<span class="avatar ${cls}"><img src="${esc(photo)}" alt=""></span>`;
    const initials = String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    return `<span class="avatar ${cls}">${esc(initials || "?")}</span>`;
  }

  // ---------------- navigatsiya ----------------
  function setTab(tab) {
    S.tab = tab;
    closeRoom();
    document.querySelectorAll("#tabbar button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    render();
  }

  function render() {
    applyTheme();
    if (tg && tg.BackButton) {
      if (S.room || S.tab === "create" || S.tab === "cards" || S.tab === "search") { tg.BackButton.show(); } else { tg.BackButton.hide(); }
    }
    $("#app").classList.toggle("in-room", !!S.room);
    const viewKey = S.room ? "room:" + S.room.code : S.tab;
    if (viewKey !== S._viewKey) {
      S._viewKey = viewKey;
      view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter");
      window.scrollTo(0, 0);
    }
    const inGame = !!(S.room && S.room.status === "playing");
    try {
      if (tg) {
        if (inGame) { tg.enableClosingConfirmation && tg.enableClosingConfirmation(); tg.disableVerticalSwipes && tg.disableVerticalSwipes(); }
        else { tg.disableClosingConfirmation && tg.disableClosingConfirmation(); if (!S.room) tg.enableVerticalSwipes && tg.enableVerticalSwipes(); }
      }
    } catch (e) {}
    Music.update();
    if (S.room) return renderRoom();
    ({ home: renderHome, rooms: renderRooms, rating: renderRating, account: renderAccount, create: renderCreate, cards: renderCards, search: renderSearch }[S.tab] || renderHome)();
  }

  function goBack() {
    if (S.room) { closeRoom(); S.tab = S.tab === "create" ? "home" : S.tab; render(); refreshBadge(); return; }
    if (S.tab === "search") { cancelSearch(); return; }
    if (S.tab === "create" || S.tab === "cards") { setTab("home"); }
  }
  if (tg && tg.BackButton) tg.BackButton.onClick(goBack);

  // ---------------- bosh sahifa ----------------
  const ICON = {
    durak: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c3 4 7 6.5 7 10a4 4 0 0 1-6.2 3.3L14 21h-4l1.2-5.7A4 4 0 0 1 5 12c0-3.5 4-6 7-10z"/></svg>`,
    domino: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M7 12h10"/><circle cx="12" cy="7.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="10" cy="15.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="14" cy="18" r="1.2" fill="currentColor" stroke="none"/></svg>`,
    chess: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 3h6l-1 3 3 2-1 4h2v3H6v-3h2L7 8l3-2z"/><rect x="5" y="17" width="14" height="4" rx="1"/></svg>`,
    shashka: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>`,
    bura: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="5" width="11" height="15" rx="2"/><path d="M9 3.5l9 2.4a2 2 0 0 1 1.4 2.4L16.6 19"/></svg>`,
    k108: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 9v6M11.5 9h3v6h-3zM11.5 12h3" stroke-linecap="round"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/></svg>`,
    play: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>`,
    chev: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>`,
  };
  const GAMES = ["durak", "domino", "chess", "shashka", "bura", "k108"];
  const QUICK = [{ game: "durak" }, { game: "domino" }, { game: "chess", time: "10+0" }, { game: "shashka" }, { game: "bura" }, { game: "k108" }];
  const CARD_SET = new Set(["bura", "k108", "durak", "domino"]);
  // eski nom: karta sahifasidagi ro'yxat
  const GAMES_OLD = GAMES;

  function codeJoinHtml() {
    return `<div class="row"><input class="input" id="code-input" maxlength="6" placeholder="${T("room_code")}" autocomplete="off">
      <button class="btn small" id="code-btn">${T("enter")}</button></div>`;
  }
  function bindCodeJoin() {
    const inp = $("#code-input"), btn = $("#code-btn");
    if (!inp) return;
    const go = () => { const c = inp.value.trim().toUpperCase(); if (c.length >= 4) joinRoom(c); };
    btn.onclick = go;
    inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
  }

  function userName(u) { return u ? [u.first_name, u.last_name].filter(Boolean).join(" ") : ""; }

  const MARK = `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="mkg" gradientUnits="userSpaceOnUse" x1="30" y1="14" x2="108" y2="106"><stop offset="0" stop-color="#f6dc98"/><stop offset=".5" stop-color="#d6a84e"/><stop offset="1" stop-color="#9c7027"/></linearGradient></defs><path fill="#f3f4f6" d="M18 14h31L19 106h-1z"/><path fill="url(#mkg)" fill-rule="evenodd" d="M60 14a46 46 0 0 1 0 92H30z M65 40L52 80H62A20 20 0 0 0 65 40z"/></svg>`;
  // bosh sahifadagi rasm tanlangan o'yinga qarab almashadi
  const CARDS_ART = (a, b, suit, red) => `<g opacity=".92"><rect x="58" y="22" width="54" height="76" rx="7" fill="#e9e5dc" transform="rotate(14 85 60)"/><rect x="34" y="30" width="54" height="76" rx="7" fill="#fff" transform="rotate(-6 61 68)"/><g transform="rotate(-6 61 68)"><text x="43" y="55" font-family="Georgia,serif" font-size="19" font-weight="700" fill="${red ? "#c8323a" : "#16181c"}">${a}</text><path transform="translate(60 66) scale(1.25)" fill="${red ? "#c8323a" : "#16181c"}" d="${suit}"/></g></g>`;
  const HEART = "M12 21s-8.5-5.4-8.5-11.2A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 8.5 3.2C20.5 15.6 12 21 12 21z";
  const SPADE = "M12 2C9 6.5 3.5 9.5 3.5 13.6A4.3 4.3 0 0 0 11 16.4L9.8 21h4.4L13 16.4a4.3 4.3 0 0 0 7.5-2.8C20.5 9.5 15 6.5 12 2z";
  const HERO_ART = {
    durak: CARDS_ART("A", "", HEART, true),
    domino: `<g transform="rotate(14 80 64)"><rect x="54" y="14" width="50" height="98" rx="10" fill="#f4f1e8"/><rect x="54" y="14" width="50" height="98" rx="10" fill="none" stroke="#d6a84e" stroke-width="1.5"/><path d="M60 63h38" stroke="#bdb39c" stroke-width="2"/><g fill="#16181c"><circle cx="66" cy="26" r="4.5"/><circle cx="79" cy="38.5" r="4.5"/><circle cx="92" cy="51" r="4.5"/><circle cx="66" cy="76" r="4.5"/><circle cx="92" cy="76" r="4.5"/><circle cx="66" cy="99" r="4.5"/><circle cx="92" cy="99" r="4.5"/></g></g><g transform="rotate(-10 40 90)" opacity=".85"><rect x="14" y="62" width="40" height="78" rx="8" fill="#2a2d33" stroke="#d6a84e" stroke-width="1.5"/><path d="M18 101h32" stroke="#d6a84e" stroke-width="1.5" opacity=".6"/><g fill="#f0cd7d"><circle cx="34" cy="81" r="4"/><circle cx="24" cy="112" r="3.6"/><circle cx="44" cy="130" r="3.6"/></g></g>`,
    bura: CARDS_ART("10", "", SPADE, false),
    k108: CARDS_ART("Q", "", SPADE, false),
    chess: `<g transform="translate(38 10) scale(.82)" stroke="#d6a84e" stroke-width="1.8"><defs><linearGradient id="hk" x1="0" x2="1"><stop offset="0" stop-color="#40444c"/><stop offset=".5" stop-color="#1d2026"/><stop offset="1" stop-color="#0d0e11"/></linearGradient></defs><g fill="url(#hk)"><path d="M46 6h8v8h8v8h-8v8h-8v-8h-8v-8h8z"/><path d="M28 52c0-14 10-22 22-22s22 8 22 22c0 7-4 12-8 15H36c-4-3-8-8-8-15z"/><path d="M36 70h28l6 48H30z"/><rect x="24" y="118" width="52" height="10" rx="3"/><rect x="16" y="128" width="68" height="14" rx="5"/></g></g>`,
    shashka: `<g transform="translate(-8 14) scale(.92)"><ellipse cx="78" cy="104" rx="40" ry="12" fill="#000" opacity=".35"/><g transform="translate(0 0)"><ellipse cx="74" cy="92" rx="38" ry="13" fill="#b5ad98"/><rect x="36" y="78" width="76" height="14" fill="#cfc8b6"/><ellipse cx="74" cy="78" rx="38" ry="13" fill="#f4f1e8"/><ellipse cx="74" cy="78" rx="24" ry="8" fill="none" stroke="#c9c1ad" stroke-width="2"/></g><g transform="translate(18 -34)"><ellipse cx="74" cy="92" rx="38" ry="13" fill="#000"/><rect x="36" y="78" width="76" height="14" fill="#151618"/><ellipse cx="74" cy="78" rx="38" ry="13" fill="#2f3136"/><ellipse cx="74" cy="78" rx="24" ry="8" fill="none" stroke="#d6a84e" stroke-width="2"/></g></g>`,
  };

  function renderHome() {
    const u = S.me || {};
    const name = userName(u) || "…";
    const q = S.quick.game;
    const lobby = S.lobby || {};
    const wait = (lobby.avg_wait || {})[q];
    const sub = wait != null ? T("quick_wait", { s: Math.max(1, wait) }) : lobby.online ? T("quick_online", { n: lobby.online }) : "";
    view.innerHTML = `
      <div class="home-top">
        <span class="brandmark grow">${MARK}<span>DAVRA</span></span>
        <span class="chip gold">${ICON.star}<span class="num">${u.rating ?? "—"}</span></span>
        <button class="me-btn" id="home-me" aria-label="profile">${avatarHtml(name, u.photo_url, "gold")}</button>
      </div>
      <div class="hero">
        <svg class="deco" viewBox="0 0 140 140" aria-hidden="true">${HERO_ART[q] || ""}</svg>
        <div class="lbl">${T("quick_lbl")}</div>
        <h1>${T("quick_title")}</h1>
        <div class="sub">${sub}</div>
        <div class="qsel">${QUICK.map((x) => `<button data-q="${x.game}" class="${x.game === q ? "on" : ""}">${x.game === "chess" ? T("q_chess") : T("g_" + x.game)}</button>`).join("")}</div>
        <button class="btn" id="quick-play">${ICON.play}${T("play")}</button>
      </div>
      <div id="resume"></div>
      <div class="sec"><h3>${T("games_h")}</h3><button class="link" id="code-toggle">${T("join_by_code")}</button></div>
      <div class="codebox" id="codebox" hidden>${codeJoinHtml()}<div style="height:12px"></div></div>
      <div class="games">${GAMES.map((g) => {
        const n = (lobby.playing || {})[g] || 0;
        return `<button class="game" data-game="${g}"><div class="gi">${ICON[g]}</div><div class="gt">${T("g_" + g)}</div><div class="gs">${T("gs_" + g)}</div>${n ? `<div class="pl"><i></i>${n}</div>` : ""}</button>`;
      }).join("")}</div>`;
    bindCodeJoin();
    $("#home-me").onclick = () => setTab("account");
    $("#code-toggle").onclick = () => { const b = $("#codebox"); b.hidden = !b.hidden; if (!b.hidden) $("#code-input").focus(); };
    view.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { S.quick.game = b.dataset.q; localStorage.setItem("quickGame", S.quick.game); haptic(); renderHome(); }));
    $("#quick-play").onclick = () => startSearch();
    view.querySelectorAll("[data-game]").forEach((b) => (b.onclick = () => {
      const g = b.dataset.game;
      S.create.game = g;
      if (!FORMATS[g].includes(S.create.fmt)) S.create.fmt = "1v1";
      S.tab = "create"; render();
    }));
    loadHomeData();
  }

  async function loadHomeData() {
    try {
      const [lobby, mine] = await Promise.all([api("/lobby"), api("/rooms/mine")]);
      if (S.tab !== "home" || S.room) return;
      const changed = JSON.stringify(lobby) !== JSON.stringify(S.lobby);
      S.lobby = lobby;
      const active = mine.filter((r) => r.status === "playing" || (r.status === "waiting" && !r.vs_bot)).slice(0, 3);
      const box = $("#resume");
      if (changed) { renderHome(); return; }
      if (!box) return;
      box.innerHTML = active.length ? `<div class="sec"><h3>${T("continue")}</h3></div>` + active.map((r) => {
        const tag = r.status === "waiting" ? T("st_waiting") : r.your_turn ? T("st_your_turn") : T("st_opp_turn");
        return `<button class="resume ${r.your_turn ? "turn" : ""}" data-open="${r.code}"><div class="gi" style="width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:var(--card3);color:var(--accent)">${ICON[r.game] || ""}</div>
          <div class="grow"><div style="font-weight:700">${T("g_" + r.game)}${r.vs_bot ? ` <span class="muted small">· ${T("vs_bot_short")}</span>` : ""}</div><div class="tag">${tag} · ${r.code}</div></div>${ICON.chev}</button>`;
      }).join("") : "";
      box.querySelectorAll("[data-open]").forEach((el) => (el.onclick = () => joinRoom(el.dataset.open)));
    } catch (e) { /* bosh sahifa ma'lumotisiz ham ishlaydi */ }
  }

  // ---------------- tezkor o'yin: raqib qidirish ----------------
  async function startSearch() {
    const q = QUICK.find((x) => x.game === S.quick.game) || QUICK[0];
    await Ads.show("before_game");
    S.search = { game: q.game, time: q.time, since: Date.now(), active: true };
    S.tab = "search"; render();
    sfx("click");
    try {
      const res = await api("/quick", { method: "POST", body: { game: q.game, time: q.time || null } });
      if (!S.search || !S.search.active) return;
      if (res.status === "matched") return matched(res.room);
      if (res.since) S.search.since = Math.min(Date.now(), res.since + ((S.lobby && S.lobby._skew) || 0));
      pollSearch();
    } catch (e) { toast(e.message); S.search = null; setTab("home"); }
  }

  function pollSearch() {
    clearTimeout(S.searchTimer);
    S.searchTimer = setTimeout(async () => {
      if (!S.search || !S.search.active || S.tab !== "search") return;
      try {
        const res = await api("/quick");
        if (!S.search || !S.search.active) return;
        if (res.status === "matched") return matched(res.room);
        if (res.status === "none") {  // navbatdan tushib qolgan (masalan, tarmoq uzilgan) - qaytadan
          const q = await api("/quick", { method: "POST", body: { game: S.search.game, time: S.search.time || null } });
          if (q.status === "matched") return matched(q.room);
        }
      } catch (e) { /* tarmoq: keyingi urinish */ }
      pollSearch();
    }, 1500);
  }

  async function cancelSearch(toBot) {
    const g = S.search && S.search.game;
    if (S.search) S.search.active = false;
    clearTimeout(S.searchTimer); clearInterval(S.searchTick);
    try {
      const res = await api("/quick", { method: "DELETE" });
      if (res.status === "matched") { S.search = null; return matched(res.room); }
    } catch (e) {}
    S.search = null;
    if (toBot && g) {
      try { const room = await api("/rooms", { method: "POST", body: { game: g, vs_bot: true, level: "medium", rules: S.rulesBy[g] || null } }); openRoom(room); return; }
      catch (e) { toast(e.message); }
    }
    setTab("home");
  }

  function renderSearch() {
    const sr = S.search;
    if (!sr) { S.tab = "home"; return renderHome(); }
    const u = S.me || {};
    const tl = sr.game === "chess" ? T("q_chess") : T("g_" + sr.game);
    view.innerHTML = `<div class="search">
      <div class="radar"><div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div><div class="sweep"></div><div class="pulse"></div>
        ${avatarHtml(userName(u), u.photo_url, "lg gold")}</div>
      <h2>${T("searching")}</h2>
      <div class="timer num" id="s-timer">0:00</div>
      <div class="pills"><span class="chip">${ICON[sr.game] ? `<span style="width:14px;height:14px;display:inline-flex;color:var(--accent)">${ICON[sr.game]}</span>` : ""}${tl}</span><span class="chip">${T("one_v_one")}</span></div>
      <div class="note" id="s-note">${T("search_note")}</div>
      <div class="acts"><button class="btn secondary" id="s-bot" hidden>${T("play_bot")}</button><button class="btn secondary" id="s-cancel" style="background:transparent">${T("cancel")}</button></div>
    </div>`;
    $("#s-cancel").onclick = () => cancelSearch();
    $("#s-bot").onclick = () => cancelSearch(true);
    clearInterval(S.searchTick);
    const tick = () => {
      if (!S.search || S.tab !== "search") { clearInterval(S.searchTick); return; }
      const sec = Math.max(0, Math.floor((Date.now() - S.search.since) / 1000));
      const el = $("#s-timer"); if (el) el.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
      if (sec >= 20) { const b = $("#s-bot"); if (b && b.hidden) { b.hidden = false; $("#s-note").textContent = T("search_long"); } }
    };
    tick(); S.searchTick = setInterval(tick, 500);
  }

  function matched(room) {
    if (S.search) S.search.active = false;
    clearTimeout(S.searchTimer); clearInterval(S.searchTick);
    S.search = null;
    const me = room.players.find((p) => S.me && p.user_id === S.me.id) || {};
    const opp = room.players.find((p) => p !== me) || {};
    const el = document.createElement("div");
    el.id = "vs";
    el.innerHTML = `<div class="lbl">${T("opp_found")}</div>
      <div class="pair"><div class="pp">${avatarHtml(me.name, me.photo_url, "lg gold")}<div class="nm">${T("with_you")}</div></div>
      <div class="x">VS</div><div class="pp">${avatarHtml(opp.name, opp.photo_url, "lg", opp.is_bot)}<div class="nm ell">${esc(opp.name || "?")}</div></div></div>
      <div class="count num" id="vs-n">3</div><div class="muted small" style="margin-top:10px">${T("starting")}</div>`;
    document.body.appendChild(el);
    haptic("heavy"); sfx("notify");
    S.tab = "home";
    openRoom(room);
    let n = 3;
    const step = setInterval(() => {
      n -= 1;
      const c = $("#vs-n");
      if (n <= 0 || !c) { clearInterval(step); el.remove(); sfx("shuffle"); return; }
      c.textContent = n; c.style.animation = "none"; void c.offsetWidth; c.style.animation = ""; sfx("click"); haptic("light");
    }, 550);
  }

  const FORMATS = { shashka: ["1v1"], chess: ["1v1"], bura: ["1v1", "3p", "2v2", "222"], k108: ["1v1", "3p", "4p", "5p", "6p"], durak: ["1v1", "3p", "4p", "5p", "6p"], domino: ["1v1", "2v2"] };
  const CARD_GAMES = [{ id: "bura", ready: true, sample: ["KD", "7S"] }, { id: "k108", ready: true, sample: ["QS", "AH"] }, { id: "durak", ready: true, sample: ["AS", "KH"] }];
  function renderCards() {
    view.innerHTML = `
      <div class="row"><button class="icon-btn" id="back">‹</button><h1 class="grow" style="margin:0">${T("cards_title")}</h1></div>
      <div class="stack" style="margin-top:14px">
        ${CARD_GAMES.map((g) => `
          <button class="card game-card ${g.ready ? "" : "soon"}" data-cg="${g.id}">
            <span class="mini-cards">${g.sample.map((c) => cardHtml(c, "xs")).join("")}</span>
            <span class="grow"><div class="gtitle">${T("g_" + g.id)}</div><div class="gdesc">${T("g_" + g.id + "_d")}</div></span>
            <span class="pill ${g.ready ? "ok" : ""}">${g.ready ? T("ready") : T("soon")}</span>
          </button>`).join("")}
      </div>`;
    $("#back").onclick = goBack;
    view.querySelectorAll("[data-cg]").forEach((b) => (b.onclick = () => {
      const cg = CARD_GAMES.find((g) => g.id === b.dataset.cg);
      if (cg && cg.ready) { S.create.game = cg.id; if (!FORMATS[cg.id].includes(S.create.fmt)) S.create.fmt = "1v1"; S.tab = "create"; render(); }
      else toast(T("soon_toast"));
    }));
  }

  // ---------------- xona yaratish ----------------
  function renderCreate() {
    const c = S.create;
    const isBura = c.game === "bura";
    const isK = c.game === "k108";
    const isD = c.game === "durak";
    const isDm = c.game === "domino";
    const isCard = isBura || isK || isD || isDm;
    const fmts = FORMATS[c.game].concat(["bot"]);
    const curFmt = c.vs_bot ? "bot" : c.fmt;
    const rl = S.rulesBy[c.game] || {};
    const sw = (key, title, desc, disabled) => `<div class="rule-row ${disabled ? "off" : ""}"><div class="grow"><div class="rt">${T(title)}</div>${desc ? `<div class="hint" style="margin-top:2px">${T(desc)}</div>` : ""}</div>
      <button class="switch ${rl[key] ? "on" : ""}" data-rule="${key}" ${disabled ? "disabled" : ""}></button></div>`;
    const sel = (key, title, desc, opts) => `<div class="field"><div class="label">${T(title)}</div>${desc ? `<div class="hint" style="margin:-4px 0 8px">${T(desc)}</div>` : ""}
      <div class="seg" data-sel="${key}">${opts.map(([v, label]) => `<button data-v="${v}" class="${String(rl[key]) === String(v) ? "on" : ""}">${label}</button>`).join("")}</div></div>`;
    view.innerHTML = `
      <div class="row"><button class="icon-btn" id="back">‹</button><h1 class="grow" style="margin:0">${T("g_" + c.game)}</h1></div>
      <p class="muted">${T("g_" + c.game + "_d")}</p>
      <div class="field"><div class="label">${T("format")}</div>
        <div class="seg" id="seg-format">
          ${fmts.map((f) => `<button data-v="${f}" class="${curFmt === f ? "on" : ""}">${f === "bot" ? T("with_bot") : T(isCard ? "f_" + f : "one_v_one")}</button>`).join("")}
        </div></div>
      ${c.vs_bot ? `
        <div class="field"><div class="label">${T("level")}</div>
          <div class="seg" id="seg-level">
            ${["easy", "medium", "hard"].map((l) => `<button data-v="${l}" class="${c.level === l ? "on" : ""}">${T(l)}</button>`).join("")}
          </div>${isD ? `<div class="hint">${T("d_bot_hint")}</div>` : ""}</div>` : `
        <div class="field"><div class="label">${T("room_type")}</div>
          <div class="seg" id="seg-vis">
            <button data-v="private" class="${c.visibility === "private" ? "on" : ""}">${T("private")}</button>
            <button data-v="open" class="${c.visibility === "open" ? "on" : ""}">${T("open")}</button>
          </div>
          <div class="hint">${T(c.visibility === "open" ? "open_hint" : "private_hint")}</div></div>`}
      ${c.game === "chess" ? `
        <div class="field"><div class="label">${T("c_color")}</div>
          <div class="seg c-colors" data-sel="color">${["w", "random", "b"].map((v) => `<button data-v="${v}" class="${rl.color === v ? "on" : ""}">
            <span class="c-pick">${v === "random" ? `<img src="/static/pieces/wK.svg" class="half-l"><img src="/static/pieces/bK.svg" class="half-r">` : `<img src="/static/pieces/${v}K.svg">`}</span>${T(v === "random" ? "c_random" : "c_" + v)}</button>`).join("")}</div></div>
        <div class="field"><div class="label">${T("c_time")}</div>
          <div class="seg" data-sel="time">${TCS.map((v) => `<button data-v="${v}" class="${rl.time === v ? "on" : ""}">${v === "none" ? "∞ " : "⏱ "}${T("tc_" + v)}</button>`).join("")}</div>
          <div class="hint">${T("c_time_hint")}</div></div>` : ""}
      ${isBura ? `
        <h2>${T("rules")}</h2>
        <div class="card rules-card">
          ${sw("five_cards", "r_five", "r_five_d")}
          ${sw("must_beat", "r_must", "r_must_d")}
          ${sw("can_decline", "r_decline", "r_decline_d")}
          ${sw("only_trumps", "r_trumps", "r_trumps_d")}
          ${sw("moskva", "r_moskva", "r_moskva_d", rl.five_cards)}
          ${rl.moskva && !rl.five_cards ? sel("moskva_all", "r_moskva_all", "", [[false, T("mk_aces")], [true, T("mk_all")]]) : ""}
          ${sw("konca", "r_konca", "r_konca_d", rl.five_cards)}
          <div class="field row"><div class="grow"><div class="label" style="margin:0">${T("r_limit")}</div><div class="hint" style="margin-top:2px">${T("r_limit_d")}</div></div>
            <input class="input num-input" id="limit" type="number" inputmode="numeric" min="1" max="99" value="${rl.limit}"></div>
          ${sel("low", "r_low", "r_low_d", [30, 40, 50].map((n) => [n, T("low_n", { n })]))}
          ${sel("over", "r_over", "", [["most", T("over_most")], ["all", T("over_all")]])}
          ${sel("next", "r_next", "", [["taker", T("nx_taker")], ["rotate", T("nx_rotate")], ["random", T("nx_random")]])}
        </div>` : ""}
      ${isDm ? `
        <h2>${T("rules")}</h2>
        <div class="card rules-card">
          ${!c.vs_bot && c.fmt === "2v2" ? `<div class="hint" style="margin-top:0">${T("dm_variant_d")}</div>` : sel("variant", "dm_variant", "", [["draw", T("dm_v_draw")], ["block", T("dm_v_block")]])}
          ${sel("target", "dm_target", "dm_target_d", [[0, T("dm_t0")], [51, T("dm_t51")], [101, T("dm_t101")]])}
        </div>` : ""}
      ${isD ? `
        <h2>${T("rules")}</h2>
        <div class="card rules-card">${sw("perevod", "d_perevod", "d_perevod_d")}</div>` : ""}
      ${isK ? `
        <h2>${T("rules")}</h2>
        <div class="card rules-card">
          ${sel("hand", "k_hand", "", [[4, T("k_hand_n", { n: 4 })], [5, T("k_hand_n", { n: 5 })]])}
          ${sel("six", "k_six", "", [["1", T("k_six_1")], ["2", T("k_six_2")], ["cover", T("k_six_cover")]])}
          ${sel("seven", "k_seven", "", [["1", T("k_seven_1")], ["2", T("k_seven_2")]])}
          ${sel("eight", "k_eight", "", [["next", T("k_eight_next")], ["self", T("k_eight_self")]])}
          <div style="height:8px"></div>
          ${sw("king_spades", "k_king", "k_king_d")}
          ${sw("exact_win", "k_exact", "k_exact_d")}
          ${sw("last_seven", "k_last7", "k_last7_d")}
          ${sw("six_return", "k_six_ret", "k_six_ret_d", rl.six === "cover")}
          ${sw("till_one", "k_till_one", "k_till_one_d")}
          ${sw("only_high", "k_high", "k_high_d")}
          ${sw("eight_until", "k_eight_until", "k_eight_until_d")}
          ${sw("ten_reverse", "k_ten", "k_ten_d")}
          ${sw("nine_zero", "k_nine", "k_nine_d")}
          ${sw("zero_107", "k_107", "k_107_d")}
          ${sw("eliminate", "k_elim", "k_elim_d")}
        </div>` : ""}
      <div style="height:22px"></div>
      <button class="btn" id="create-btn">${T("create")}</button>`;
    $("#back").onclick = goBack;
    view.querySelectorAll("#seg-format button").forEach((b) => (b.onclick = () => {
      c.vs_bot = b.dataset.v === "bot"; if (!c.vs_bot) c.fmt = b.dataset.v; else c.fmt = "1v1"; render();
    }));
    view.querySelectorAll("#seg-level button").forEach((b) => (b.onclick = () => { c.level = b.dataset.v; render(); }));
    view.querySelectorAll("#seg-vis button").forEach((b) => (b.onclick = () => { c.visibility = b.dataset.v; render(); }));
    view.querySelectorAll("[data-rule]").forEach((b) => (b.onclick = () => { rl[b.dataset.rule] = !rl[b.dataset.rule]; render(); }));
    view.querySelectorAll("[data-sel]").forEach((g) => g.querySelectorAll("button").forEach((b) => (b.onclick = () => {
      const v = b.dataset.v; rl[g.dataset.sel] = v === "true" ? true : v === "false" ? false : (isNaN(+v) || c.game === "chess") ? v : +v; render();
    })));
    const lim = $("#limit");
    if (lim) lim.onchange = () => { rl.limit = Math.max(1, Math.min(99, parseInt(lim.value, 10) || 12)); lim.value = rl.limit; };
    $("#create-btn").onclick = async (e) => {
      e.target.disabled = true;
      try {
        const body = { game: c.game, vs_bot: c.vs_bot, level: c.level, visibility: c.visibility, fmt: c.vs_bot ? "1v1" : c.fmt };
        if (isCard || c.game === "chess") body.rules = rl;
        await Ads.show("before_game");
        const room = await api("/rooms", { method: "POST", body });
        openRoom(room);
      } catch (err) { toast(err.message); e.target.disabled = false; }
    };
  }

  // ---------------- xonalar ----------------
  function statusPill(r) {
    if (r.status === "playing") return r.your_turn ? `<span class="pill warn">${T("your_turn")}</span>` : `<span class="pill ok">${T("playing")}</span>`;
    if (r.status === "waiting") return `<span class="pill">${T("waiting")} ${r.players_count}/${r.capacity}</span>`;
    return `<span class="pill">${T("finished")}</span>`;
  }

  async function renderRooms() {
    view.innerHTML = `<h1>${T("rooms")}</h1><h2 style="margin-top:0">${T("join_by_code")}</h2>${codeJoinHtml()}
      <h2>${T("my_rooms")}</h2><div id="mine" class="card" style="padding:0"><div class="empty">…</div></div>
      <div class="row" style="margin-top:22px"><h2 class="grow" style="margin:0">${T("open_rooms")}</h2><button class="icon-btn" id="refresh">↻</button></div>
      <div id="open" class="stack" style="margin-top:10px"></div>`;
    bindCodeJoin();
    $("#refresh").onclick = renderRooms;
    try {
      const [mine, open] = await Promise.all([api("/rooms/mine"), api("/rooms/open")]);
      if (S.tab !== "rooms" || S.room) return;
      $("#mine").innerHTML = mine.length ? mine.map((r) => `
        <div class="room-item" style="border-bottom:1px solid var(--line)">
          <div class="grow" data-open="${r.code}" style="cursor:pointer">
            <div><b>${T("g_" + r.game)}</b> ${r.vs_bot ? `<span class="muted small">· ${T("vs_bot_short")}</span>` : ""}</div>
            <div class="code muted small">${r.code}</div>
          </div>
          ${statusPill(r)}
          ${r.status === "finished" || (r.status === "waiting" && r.players_count === 1) ? `<button class="icon-btn" data-hide="${r.code}" title="${T("hide")}">✕</button>` : `<span data-open="${r.code}" style="cursor:pointer;font-size:20px">▶</span>`}
        </div>`).join("") : `<div class="empty">${T("no_rooms")}</div>`;
      $("#open").innerHTML = open.length ? open.map((r) => `
        <button class="card room-item" data-join="${r.code}" style="width:100%;border:0;text-align:left">
          <div class="grow"><b>${T("g_" + r.game)}</b> <span class="muted small">· ${r.game === "bura" || r.game === "k108" || r.game === "durak" || r.game === "domino" ? T("f_" + r.fmt) : T("one_v_one")}${r.game === "chess" && r.time ? " · " + T("tc_" + r.time) : ""}</span></div>
          <span class="muted small">${esc(r.owner_name)}</span>
          <span class="pill ok">${r.players_count}/${r.capacity}</span>
        </button>`).join("") : `<div class="card empty">${T("no_open")}</div>`;
      view.querySelectorAll("[data-open]").forEach((el) => (el.onclick = () => joinRoom(el.dataset.open)));
      view.querySelectorAll("[data-join]").forEach((el) => (el.onclick = () => joinRoom(el.dataset.join)));
      view.querySelectorAll("[data-hide]").forEach((el) => (el.onclick = async () => {
        try { await api("/rooms/" + el.dataset.hide, { method: "DELETE" }); renderRooms(); refreshBadge(); } catch (e) { toast(e.message); }
      }));
    } catch (e) { toast(e.message); }
  }

  async function refreshBadge() {
    try {
      const mine = await api("/rooms/mine");
      const n = mine.filter((r) => r.status !== "finished").length;
      const b = $("#rooms-badge");
      b.hidden = !n; b.textContent = n;
    } catch (e) {}
  }

  // ---------------- reyting ----------------
  async function renderRating() {
    view.innerHTML = `<h1>${T("rating")}</h1>
      <div class="seg" id="lb-seg" style="display:grid;grid-template-columns:1fr 1fr">
        <button data-v="today" class="${S.lbPeriod === "today" ? "on" : ""}">${T("today")}</button>
        <button data-v="all" class="${S.lbPeriod === "all" ? "on" : ""}">${T("overall")}</button>
      </div><div id="lb"><div class="empty">…</div></div>`;
    view.querySelectorAll("#lb-seg button").forEach((b) => (b.onclick = () => { S.lbPeriod = b.dataset.v; renderRating(); }));
    try {
      const [lb, me] = await Promise.all([api("/leaderboard?period=" + S.lbPeriod), api("/me")]);
      if (S.tab !== "rating" || S.room) return;
      S.me = me.user; S.record = me.record;
      const rows = lb.rows;
      const pts = (r) => (S.lbPeriod === "today" ? "+" + r.points : r.points);
      const name = (r) => [r.first_name, r.last_name].filter(Boolean).join(" ");
      const podium = [rows[1], rows[0], rows[2]].map((r, i) => {
        const place = [2, 1, 3][i];
        if (!r) return `<div class="p p${place}"></div>`;
        return `<div class="p p${place}">${place === 1 ? "🏆<br>" : ""}${avatarHtml(name(r), r.photo_url)}<div class="nm">${esc(name(r))}</div><div class="stand">${pts(r)}</div></div>`;
      }).join("");
      const rec = S.record;
      const total = rec.win + rec.draw + rec.loss;
      $("#lb").innerHTML = `
        ${rows.length ? `<div class="card" style="padding-bottom:0;margin-top:14px"><div class="podium">${podium}</div></div>` : `<div class="card empty" style="margin-top:14px">${T("no_leaders")}</div>`}
        <div class="card row" style="margin-top:12px">
          ${avatarHtml(name(S.me), S.me.photo_url, "lg")}
          <div class="grow"><div style="font-size:30px;font-weight:800;color:var(--primary)">${S.me.rating}</div>
            <div class="small muted">${lb.my_place ? T("place", { n: lb.my_place }) : total ? "" : T("rating_note")}</div>
            <div class="small muted">${T("record", { w: rec.win, d: rec.draw, l: rec.loss })}</div></div>
        </div>
        ${rows.length > 3 ? `<h2>${T("best")}</h2><div class="card" style="padding:4px 14px">${rows.slice(3).map((r, i) => `
          <div class="lb-row"><span class="place">${i + 4}</span>${avatarHtml(name(r), r.photo_url)}
            <span class="grow" style="${r.id === S.me.id ? "font-weight:800" : ""}">${esc(name(r))}</span><span class="pts">${pts(r)}</span></div>`).join("")}</div>` : ""}`;
    } catch (e) { toast(e.message); }
  }

  // ---------------- akkaunt ----------------
  function fmtDate(ts) {
    const d = new Date(ts * 1000);
    const p = (n) => String(n).padStart(2, "0");
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
  }
  function fmtDateTime(ts) {
    const d = new Date(ts * 1000);
    const p = (n) => String(n).padStart(2, "0");
    return `${fmtDate(ts)}, ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  const SET_ICO = {
    snd: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/></svg>`,
    music: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 17V5l11-2v12" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/></svg>`,
    vibe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8v8M20 8v8"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/></svg>`,
    lang: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`,
    board: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h8v8H4zM12 12h8v8h-8z"/><path d="M4 4h16v16H4z" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
    msg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h16v11H8l-4 4z"/></svg>`,
  };

  async function renderAccount() {
    if (!S.accData) view.innerHTML = `<div class="empty">…</div>`;
    else drawAccount();
    try {
      const [me, stats] = await Promise.all([api("/me"), api("/stats")]);
      S.me = me.user; S.botUsername = me.bot_username; S.accData = stats;
    } catch (e) { if (!S.accData) view.innerHTML = `<div class="card empty">${esc(e.message)}</div>`; return; }
    if (S.tab !== "account" || S.room) return;
    drawAccount();
  }

  function drawAccount() {
    const stats = S.accData, u = S.me || {};
    const name = userName(u);
    const rate = stats.played ? Math.round((stats.won / stats.played) * 100) : 0;
    const bars = (list) => list.map((st) => {
      const r = st.played ? Math.round((st.won / st.played) * 100) : 0;
      return `<div style="margin-top:12px"><b>${st.vs_bot ? "🤖 " : ""}${T("g_" + st.game)}</b>
        <div class="small muted">${T("games_wins", { p: st.played, w: st.won, r })}</div><div class="bar"><i style="width:${r}%"></i></div></div>`;
    }).join("");
    const sw = (id, on) => `<button class="switch ${on ? "on" : ""}" id="${id}" aria-pressed="${on}"></button>`;
    view.innerHTML = `
      <div class="card row" style="gap:14px">
        ${avatarHtml(name, u.photo_url, "lg gold")}
        <div class="grow"><div style="font-size:21px;font-weight:800" class="ell">${esc(name)}</div>
          ${u.username ? `<div class="muted small">@${esc(u.username)}</div>` : ""}
          <div class="row" style="gap:6px;margin-top:8px"><span class="chip gold">${ICON.star}<span class="num">${u.rating ?? "—"}</span></span>
          <span class="small muted">${T("since", { d: fmtDate(u.created_at) })}</span></div></div>
      </div>
      <div class="card row" style="margin-top:10px;gap:16px">
        <div class="wr" style="background:conic-gradient(var(--primary) ${rate * 3.6}deg, var(--card3) 0)"><div class="num">${rate}%</div></div>
        <div class="stats3 grow">
          <div><div class="num">${stats.played}</div><div class="tiny muted">${T("played")}</div></div>
          <div><div class="num win-t">${stats.won}</div><div class="tiny muted">${T("wins")}</div></div>
          <div><div class="num">${stats.lost != null ? stats.lost : "—"}</div><div class="tiny muted">${T("losses")}</div></div>
        </div>
      </div>
      ${stats.people.length ? `<h2>${T("by_game")}</h2><div class="card">${bars(stats.people)}</div>` : ""}
      ${stats.bots.length ? `<h2>${T("bot_games")}</h2><div class="card">${bars(stats.bots)}</div>` : ""}
      <h2>${T("history")}</h2>
      <div class="card" style="padding:4px 16px">
        ${stats.recent.length ? stats.recent.map((g) => `
          <div class="hist">
            <div class="row"><span class="res-${g.result}">${T(g.result)}</span><b class="grow">${T("g_" + g.game)}</b>
              <span class="small muted">${T("moves", { n: g.moves })} · ${fmtDateTime(g.finished_at)}</span></div>
            ${g.players.map((p) => `<div class="row small" style="margin-top:6px">${p.is_bot ? "🤖" : ""}
              <span class="grow">${p.user_id === u.id ? `<b>${T("you")}</b>` : esc(p.name)}</span><b>${p.score}</b></div>`).join("")}
          </div>`).join("") : `<div class="empty">${T("no_games")}</div>`}
      </div>
      <h2>${T("settings")}</h2>
      <div class="list">
        <div class="li" style="flex-wrap:wrap"><span class="ico">${SET_ICO.snd}</span><span class="t grow">${T("s_effects")}</span>${sw("set-sound", S.sound)}
          <input type="range" class="vol" id="set-vol" min="0" max="100" value="${Math.round(S.vol * 100)}" ${S.sound ? "" : "disabled"}></div>
        <div class="li"><span class="ico">${SET_ICO.music}</span><div class="grow"><div class="t">${T("s_music")}</div><div class="tiny muted">${T("s_music_d")}</div></div>${sw("set-music", S.music)}</div>
        <div class="li"><span class="ico">${SET_ICO.vibe}</span><span class="t grow">${T("s_vibe")}</span>${sw("set-vibe", S.vibe)}</div>
        <div class="li"><span class="ico">${SET_ICO.bell}</span><span class="t grow">${T("notify")}</span>${sw("set-notify", !!u.notify)}</div>
        <div class="li" style="flex-wrap:wrap"><span class="ico">${SET_ICO.lang}</span><span class="t grow">${T("s_lang")}</span>
          <div class="seg" id="set-lang"><button data-v="uz" class="${S.lang === "uz" ? "on" : ""}">O'zbekcha</button><button data-v="ru" class="${S.lang === "ru" ? "on" : ""}">Русский</button></div></div>
        <div class="li" style="flex-wrap:wrap"><span class="ico">${SET_ICO.board}</span><span class="t grow">${T("s_board")}</span>
          <div class="seg" id="set-board">${["green", "wood", "blue"].map((b) => `<button data-v="${b}" class="${S.boardStyle === b ? "on" : ""}">${T("b_" + b)}</button>`).join("")}</div></div>
        ${S.botUsername ? `<div class="li" data-act id="write-admin" style="cursor:pointer"><span class="ico">${SET_ICO.msg}</span><span class="t grow">${T("write_admin")}</span>${ICON.chev}</div>` : ""}
      </div>`;

    view.querySelectorAll("#set-lang button").forEach((b) => (b.onclick = () => {
      S.lang = b.dataset.v; localStorage.setItem("lang", S.lang);
      api("/me/settings", { method: "POST", body: { lang: S.lang } }).catch(() => {});
      applyTheme(); drawAccount();
    }));
    view.querySelectorAll("#set-board button").forEach((b) => (b.onclick = () => { S.boardStyle = b.dataset.v; localStorage.setItem("board", S.boardStyle); applyTheme(); drawAccount(); }));
    $("#set-sound").onclick = () => { S.sound = !S.sound; localStorage.setItem("sound", S.sound ? "1" : "0"); drawAccount(); Music.update(); if (S.sound) sfx("notify"); };
    $("#set-vol").oninput = (e) => { S.vol = e.target.value / 100; localStorage.setItem("vol", S.vol); if (master) master.gain.value = S.vol; };
    $("#set-vol").onchange = () => sfx("cplace");
    $("#set-music").onclick = () => { S.music = !S.music; localStorage.setItem("music", S.music ? "1" : "0"); if (S.music && !S.sound) { S.sound = true; localStorage.setItem("sound", "1"); } drawAccount(); try { actx().resume().then(() => Music.update()); } catch (e) {} };
    $("#set-vibe").onclick = () => { S.vibe = !S.vibe; localStorage.setItem("vibe", S.vibe ? "1" : "0"); drawAccount(); haptic("medium"); };
    $("#set-notify").onclick = async (e) => {
      const on = !e.currentTarget.classList.contains("on");
      e.currentTarget.classList.toggle("on", on);
      try { const nu = await api("/me/settings", { method: "POST", body: { notify: on } }); S.me = nu; } catch (err) { toast(err.message); }
    };
    const wa = $("#write-admin");
    if (wa) wa.onclick = () => openTgLink(`https://t.me/${S.botUsername}?start=izoh`);
  }

  function openTgLink(url) {
    if (tg && tg.openTelegramLink) { tg.openTelegramLink(url); if (tg.close && url.includes("start=izoh")) tg.close(); }
    else window.open(url, "_blank");
  }

  // ---------------- o'yin xonasi ----------------
  async function joinRoom(code) {
    try {
      const room = await api(`/rooms/${encodeURIComponent(code)}/join`, { method: "POST" });
      openRoom(room);
    } catch (e) { toast(e.message); }
  }

  function openRoom(room) {
    S.room = room; S.selected = []; S.roundModal = null;
    connectWs(room.code);
    render();
  }

  function closeRoom() {
    if (S.ws) { S.wsCode = null; try { S.ws.close(); } catch (e) {} }
    S.ws = null; S.room = null; S.selected = [];
    clearTimeout(S.reconnectTimer); S.wsFails = 0; netbar(false);
    clearInterval(S.clockTimer); S.clockTimer = null;
    S.cSel = null; S.cView = null; S.cPending = null; S.promo = null; S.cHideResult = false;
    S.dBubbles = {}; S.dGhost = null; S.dNew = null; S.dHandNew = null; S.dHideResult = false;
    try { tg && tg.enableVerticalSwipes && tg.enableVerticalSwipes(); } catch (e) {}
  }

  function connectWs(code) {
    if (S.ws) { try { S.ws.close(); } catch (e) {} }
    S.wsCode = code;
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${proto}//${location.host}/ws/${code}`);
    S.ws = ws;
    ws.onopen = () => ws.send(JSON.stringify({ init_data: initData() }));
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (S.wsFails) { S.wsFails = 0; netbar(false); toast(T("net_back")); }
      if (msg.type === "room") onRoomUpdate(msg.room);
      else if (msg.type === "react") onReact(msg);
      else if (msg.type === "error") { toast(msg.message === "auth" ? T("open_in_tg") : msg.message); S.selected = []; }
    };
    ws.onclose = () => {
      if (S.ws !== ws) return;
      if (S.wsCode === code && S.room && S.room.code === code) {
        S.wsFails = (S.wsFails || 0) + 1;
        netbar(true);
        const wait = Math.min(8000, 1000 * 2 ** (S.wsFails - 1));
        clearTimeout(S.reconnectTimer);
        S.reconnectTimer = setTimeout(() => { if (S.wsCode === code) connectWs(code); }, wait);
      }
    };
  }

  function netbar(show) {
    const el = $("#netbar");
    if (!show) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<span class="spin"></span><span class="grow">${navigator.onLine === false ? T("net_offline") : T("net_lost")}</span><button id="net-retry">${T("net_retry")}</button>`;
    $("#net-retry").onclick = () => { if (S.wsCode) { clearTimeout(S.reconnectTimer); S.wsFails = 1; connectWs(S.wsCode); } };
  }
  window.addEventListener("online", () => { if (S.wsCode && S.wsFails) { clearTimeout(S.reconnectTimer); connectWs(S.wsCode); } });
  window.addEventListener("offline", () => { if (S.wsCode) netbar(true); });

  // ---------------- navbat taymeri (barcha o'yinlar) ----------------
  function timerTick() {
    const el = $("#turn-timer");
    const r = S.room;
    if (!el) return;
    if (!r || r.status !== "playing" || !r.turn_deadline) { el.hidden = true; return; }
    const skew = (r._recv || Date.now()) - (r.server_now || Date.now());
    const left = Math.max(0, Math.ceil((r.turn_deadline + skew - Date.now()) / 1000));
    const mine = !!r.your_turn;
    el.hidden = false;
    el.className = `${mine ? "mine" : ""} ${left <= 10 ? "low" : ""}`;
    const pct = Math.max(0, Math.min(100, (left / (r.turn_limit || 30)) * 100));
    el.innerHTML = `<span>${mine ? T("t_yours") : T("t_theirs")}</span><b class="num">${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}</b><i style="width:${pct}%"></i>`;
    if (mine && left <= 5 && left > 0 && S._lastBeep !== left) { S._lastBeep = left; haptic("light"); }
  }
  setInterval(timerTick, 250);

  function onRoomUpdate(room) {
    room._recv = Date.now();
    if (room.game === "bura") return onBuraUpdate(room);
    if (room.game === "k108") return onK108Update(room);
    if (room.game === "durak") return onDurakUpdate(room);
    if (room.game === "domino") return onDominoUpdate(room);
    if (room.game === "chess") return onChessUpdate(room);
    const prev = S.room;
    const prevMoves = prev && prev.state ? prev.state.last_move : null;
    S.room = room;
    const lm = room.state && room.state.last_move;
    if (lm && JSON.stringify(lm) !== JSON.stringify(prevMoves)) {
      S.selected = [];
      sfx(lm.captured.length ? "capture" : "move"); haptic(lm.captured.length ? "medium" : "light");
    }
    if (prev && prev.status !== "finished" && room.status === "finished") {
      const won = room.state && room.state.winner === room.you;
      sfx(won ? "win" : "lose");
      try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred(won ? "success" : "error"); } catch (e) {}
    }
    render();
  }

  function myMoves() {
    const r = S.room;
    if (!r || r.status !== "playing" || !r.state || r.state.turn !== r.you) return [];
    return r.state.moves;
  }
  const sqKey = (p) => p[0] + "," + p[1];
  const samePrefix = (path, prefix) => prefix.every((p, i) => path[i] && path[i][0] === p[0] && path[i][1] === p[1]);

  function onSquareTap(r, c) {
    const moves = myMoves();
    if (!moves.length) return;
    const sel = S.selected;
    const tapped = [r, c];
    if (sel.length) {
      const cands = moves.filter((m) => samePrefix(m.path, sel));
      const next = cands.filter((m) => m.path[sel.length] && sqKey(m.path[sel.length]) === sqKey(tapped));
      if (next.length) {
        const newSel = sel.concat([tapped]);
        const complete = next.find((m) => m.path.length === newSel.length);
        if (complete && next.length === 1) {
          S.ws && S.ws.send(JSON.stringify({ type: "move", path: complete.path }));
          S.selected = complete.path; // javob kelguncha ko'rsatib turamiz
        } else {
          S.selected = newSel;
        }
        haptic(); renderRoom(); return;
      }
    }
    if (moves.some((m) => sqKey(m.path[0]) === sqKey(tapped))) { S.selected = [tapped]; haptic(); }
    else S.selected = [];
    renderRoom();
  }

  function renderRoom() {
    if (S.room.game === "bura") return renderBura();
    if (S.room.game === "k108") return renderK108();
    if (S.room.game === "durak") return renderDurak();
    if (S.room.game === "domino") return renderDomino();
    if (S.room.game === "chess") return renderChess();
    const r = S.room;
    const me = r.players.find((p) => p.color === r.you);
    const opp = r.players.find((p) => p.color !== r.you);
    const online = new Set(r.online || []);
    const st = r.state;
    const flip = r.you === "b";

    const bar = (p, color) => {
      if (!p) return `<div class="player-bar"><span class="avatar" style="background:var(--line)">?</span><span class="grow muted">${T("wait_opponent")}…</span></div>`;
      const turn = st && r.status === "playing" && st.turn === p.color;
      const isMe = p.color === r.you;
      return `<div class="player-bar ${turn ? "turn" : ""}">${avatarHtml(p.name, p.photo_url, "", p.is_bot)}
        <div class="grow"><div class="pname">${isMe ? T("you") : esc(p.name)}${!p.is_bot && !isMe && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
          <div class="small muted">${st ? T("captured", { n: st.captured[p.color] }) : ""}</div></div>
        <span class="chip ${color}"></span></div>`;
    };

    let status = "";
    if (r.status === "playing" && st) {
      const mine = st.turn === r.you;
      const mustCapture = mine && st.moves.some((m) => m.captured.length);
      status = mine ? T("turn_you") + (mustCapture ? " · " + T("must_capture") : "") : T("turn_opp");
    }

    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">${T("g_shashka")}${r.vs_bot ? ` <span class="muted small">· ${T("vs_bot_short")}</span>` : ""}</div>
        <div class="small muted">${r.code}</div></div>
      ${!r.vs_bot && r.status !== "finished" ? `<button class="icon-btn" id="share">📨</button>` : ""}${soundBtn()}</div>`;

    if (r.status === "waiting") {
      view.innerHTML = head + `<div class="card waiting-box">
        <div style="font-size:42px">⏳</div><h2 style="margin:6px 0">${T("wait_opponent")}</h2>
        <div class="muted">${T("share_code")}</div>
        <div class="big-code">${r.code}</div>
        <div class="stack"><button class="btn" id="invite">${T("invite")}</button>
          <button class="btn secondary" id="copy">${T("copy")}</button></div></div>
        <div style="height:14px"></div><button class="btn danger" id="close-room">${T("del_room")}</button>`;
      $("#back").onclick = goBack;
      $("#invite").onclick = shareRoom;
      $("#share") && ($("#share").onclick = shareRoom);
      $("#copy").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(r.code); toast(T("copied")); };
      $("#close-room").onclick = async () => { try { await api("/rooms/" + r.code, { method: "DELETE" }); goBack(); } catch (e) { toast(e.message); } };
      return;
    }

    // taxta
    const moves = myMoves();
    const sel = S.selected;
    const movable = new Set(moves.map((m) => sqKey(m.path[0])));
    const targets = new Set();
    if (sel.length && moves.length) moves.filter((m) => samePrefix(m.path, sel)).forEach((m) => m.path[sel.length] && targets.add(sqKey(m.path[sel.length])));
    const last = new Set(st && st.last_move ? st.last_move.path.map(sqKey) : []);
    let cells = "";
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const rr = flip ? 7 - i : i, cc = flip ? 7 - j : j;
        const dark = (rr + cc) % 2 === 1;
        const pc = st.board[rr][cc];
        const k = rr + "," + cc;
        let piece = "";
        if (pc !== ".") {
          const color = pc.toLowerCase();
          const king = pc === pc.toUpperCase();
          const isSel = sel.length && sqKey(sel[0]) === k;
          piece = `<span class="piece ${color} ${king ? "king" : ""} ${isSel ? "sel" : ""} ${!sel.length && movable.has(k) && moves.some((m) => m.captured.length) ? "can" : ""}"></span>`;
        }
        cells += `<div class="sq ${dark ? "d" : "l"} ${last.has(k) ? "last" : ""} ${targets.has(k) ? "target" : ""}" data-r="${rr}" data-c="${cc}">${piece}</div>`;
      }
    }

    view.innerHTML = head + bar(opp, opp ? opp.color : (r.you === "w" ? "b" : "w")) +
      `<div class="status-line">${status}</div><div class="board" id="board">${cells}</div>` +
      bar(me, r.you) +
      (r.status === "playing" ? `<button class="btn danger" id="resign" style="margin-top:6px">${T("resign")}</button>` : "") +
      (r.status === "finished" ? resultOverlay(r) : "");

    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    $("#board").onclick = (e) => {
      const sq = e.target.closest(".sq");
      if (sq) onSquareTap(+sq.dataset.r, +sq.dataset.c);
    };
    const rs = $("#resign");
    if (rs) rs.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("resign_q"), doIt); else doIt(confirm(T("resign_q")));
    };
    const again = $("#again");
    if (again) again.onclick = async () => {
      if (r.vs_bot) {
        try { const room = await api("/rooms", { method: "POST", body: { game: "shashka", vs_bot: true, level: r.level } }); openRoom(room); }
        catch (e) { toast(e.message); }
      } else { closeRoom(); S.create.game = "shashka"; S.create.vs_bot = false; S.tab = "create"; render(); }
    };
    const home = $("#to-home");
    if (home) home.onclick = () => setTab("home");
  }

  function resultOverlay(r) {
    const res = r.result || {};
    const w = res.winner;
    let emoji = "🤝", title = T("draw_res");
    if (w && w !== "draw") { const won = w === r.you; emoji = won ? "🏆" : "😔"; title = won ? T("you_won") : T("you_lost"); }
    let sub = "";
    if (res.resigned) sub = res.resigned === r.you ? ((r.result || {}).timeout ? T("t_timeout_you") : T("you_resigned")) : ((r.result || {}).timeout ? T("t_timeout_opp") : T("opp_resigned"));
    const mine = (res.players || []).find((p) => p.user_id && S.me && p.user_id === S.me.id) || (res.players || []).find((p) => !p.is_bot && r.players.find((x) => x.user_id === p.user_id && x.color === r.you));
    const delta = mine && !r.vs_bot && mine.rating_delta ? T("rating_delta", { d: (mine.rating_delta > 0 ? "+" : "") + mine.rating_delta }) : "";
    return `<div class="overlay"><div class="card"><div class="emoji">${emoji}</div><h2>${title}</h2>
      <div class="muted">${sub}</div>${delta ? `<div style="font-weight:800;margin-top:6px">${delta}</div>` : ""}
      <div class="stack" style="margin-top:18px"><button class="btn" id="again">${T("again")}</button>
      <button class="btn secondary" id="to-home">${T("home")}</button></div></div></div>`;
  }

  // ---------------- Bura (karta) ----------------
  const SUIT = { S: "♠\uFE0E", H: "♥\uFE0E", D: "♦\uFE0E", C: "♣\uFE0E" };
  const RANKL = { T: "10", J: "J", Q: "Q", K: "K", A: "A" };
  function cardHtml(c, cls = "", extra = "") {
    if (!c || c === "XX") return `<span class="pc back ${cls}" ${extra}></span>`;
    const red = c[1] === "H" || c[1] === "D";
    const rk = RANKL[c[0]] || c[0];
    return `<span class="pc ${red ? "red" : ""} ${cls}" ${extra}><b>${rk}</b><i>${SUIT[c[1]]}</i><em>${SUIT[c[1]]}</em></span>`;
  }

  function seatPlayer(r, seat) { return r.players.find((p) => p.seat === seat); }
  function seatName(r, seat) {
    const p = seatPlayer(r, seat);
    if (!p) return "—";
    return p.seat === r.seat ? T("you") : p.name;
  }
  function sideLabel(r, side) {
    const st = r.state;
    const seats = st.teams.map((t, i) => (t === side ? i : -1)).filter((i) => i >= 0);
    const names = seats.map((i) => seatName(r, i)).join(", ");
    return seats.length > 1 ? `${T("team", { n: side + 1 })}: ${esc(names)}` : esc(names);
  }

  function onBuraUpdate(room) {
    const prev = S.room;
    const ps = prev && prev.state;
    const st = room.state;
    S.room = room;
    if (st) {
      const hand = new Set(st.hand);
      S.selected = (S.selected || []).filter((c) => typeof c === "string" && hand.has(c));
      if (ps && (ps.move_count !== st.move_count)) {
        sfx("card"); haptic("light");
      }
      if (ps && st.round > ps.round && st.last_round) S.roundModal = st.last_round;
      if (st.turn !== room.seat || st.phase !== (ps && ps.phase)) {
        if (!ps || ps.turn !== st.turn) S.selected = [];
      }
    }
    if (prev && prev.status !== "finished" && room.status === "finished") {
      const lost = st && st.losers.includes(st.teams[room.seat]);
      sfx(lost ? "lose" : "win");
      try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred(lost ? "error" : "success"); } catch (e) {}
    }
    render();
  }

  const ORDER = "6789JQKTA";
  function beatsCard(att, def, trump) {
    if (def[1] === att[1]) return ORDER.indexOf(def[0]) > ORDER.indexOf(att[0]);
    return def[1] === trump && att[1] !== trump;
  }
  function canBeatAll(attack, defend, trump) {
    if (attack.length !== defend.length) return false;
    const used = defend.map(() => false);
    const go = (i) => {
      if (i === attack.length) return true;
      for (let j = 0; j < defend.length; j++) {
        if (!used[j] && beatsCard(attack[i], defend[j], trump)) { used[j] = true; if (go(i + 1)) return true; used[j] = false; }
      }
      return false;
    };
    return go(0);
  }

  function buraCanAct(st, sel) {
    const out = { lead: false, beat: false, down: false };
    if (st.phase === "lead") {
      const suits = new Set(sel.map((c) => c[1]));
      const sp = st.special ? [...st.special].sort().join() : null;
      out.lead = sel.length > 0 && ((suits.size === 1 && sel.length <= st.max_lead) || (sp && [...sel].sort().join() === sp));
    } else if (st.phase === "respond") {
      const ok = sel.length === st.need;
      out.beat = ok && st.can_beat && canBeatAll(st.target, sel, st.trump);
      out.down = ok && !(st.rules.must_beat && st.can_beat);
    }
    return out;
  }

  function sendCard(kind, cards) {
    if (!S.ws) return;
    S.ws.send(JSON.stringify({ type: "card", kind, cards: cards || [] }));
    S.selected = [];
    haptic("medium");
  }

  function renderBura() {
    const r = S.room;
    const st = r.state;
    const online = new Set(r.online || []);
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">${T("g_" + r.game)} <span class="muted small">· ${r.vs_bot ? T("vs_bot_short") : T("f_" + r.fmt)}</span></div>
        <div class="small muted">${r.code}</div></div>
      ${!r.vs_bot && r.status !== "finished" ? `<button class="icon-btn" id="share">📨</button>` : ""}${soundBtn()}</div>`;

    if (r.status === "waiting") {
      const cap = r.capacity;
      const teams = { "1v1": [0, 1], "3p": [0, 1, 2], "2v2": [0, 1, 0, 1], "222": [0, 1, 2, 0, 1, 2] }[r.fmt] || [];
      const seats = Array.from({ length: cap }, (_, i) => {
        const p = seatPlayer(r, i);
        const tm = r.fmt === "2v2" || r.fmt === "222" ? `<span class="pill">${T("team", { n: teams[i] + 1 })}</span>` : "";
        return `<div class="row seat-row">${p ? avatarHtml(p.name, p.photo_url, "", p.is_bot) : `<span class="avatar" style="background:var(--line)">?</span>`}
          <span class="grow">${p ? esc(p.seat === r.seat ? T("you") : p.name) : `<span class="muted">${T("wait_opponent")}…</span>`}</span>${tm}</div>`;
      }).join("");
      const isOwner = S.me && r.players.length && r.players[0].user_id === S.me.id && r.seat === 0;
      view.innerHTML = head + `<div class="card waiting-box">
        <div style="font-size:42px">${r.game === "domino" ? `<span style="display:inline-block;width:44px;height:44px;color:var(--accent)">${ICON.domino}</span>` : "🃏"}</div><h2 style="margin:6px 0">${T("players_n", { n: r.players_count, c: cap })}</h2>
        <div class="muted">${T("share_code")}</div>
        <div class="big-code">${r.code}</div>
        <div class="stack"><button class="btn" id="invite">${T("invite")}</button>
          <button class="btn secondary" id="copy">${T("copy")}</button></div></div>
        <div class="card" style="margin-top:12px">${seats}</div>
        <div style="height:14px"></div><button class="btn danger" id="close-room">${isOwner ? T("del_room") : T("leave")}</button>`;
      $("#back").onclick = goBack;
      $("#invite").onclick = shareRoom;
      $("#share") && ($("#share").onclick = shareRoom);
      $("#copy").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(r.code); toast(T("copied")); };
      $("#close-room").onclick = async () => {
        try { await api("/rooms/" + r.code, { method: "DELETE" }); goBack(); } catch (e) { toast(e.message); }
      };
      return;
    }

    const n = st.teams.length;
    const me = r.seat;
    const myTurn = r.status === "playing" && st.turn === me;
    const teamMode = r.fmt === "2v2" || r.fmt === "222";
    const nSides = Math.max(...st.teams) + 1;

    // jarimalar jadvali
    const score = `<div class="score-board">${Array.from({ length: nSides }, (_, side) => {
      const mine = st.teams[me] === side;
      const pen = st.penalties[side];
      const pct = Math.min(100, Math.round((pen / st.rules.limit) * 100));
      return `<div class="sb ${mine ? "mine" : ""}"><div class="sb-name">${sideLabel(r, side)}</div>
        <div class="sb-num">${pen}<span class="muted small">/${st.rules.limit}</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>`;
    }).join("")}</div>`;

    // raqiblar
    const others = Array.from({ length: n - 1 }, (_, i) => (me + 1 + i) % n);
    const opp = `<div class="opp-row">${others.map((seat) => {
      const p = seatPlayer(r, seat) || {};
      const turn = r.status === "playing" && st.turn === seat;
      const partner = teamMode && st.teams[seat] === st.teams[me];
      return `<div class="opp ${turn ? "turn" : ""} ${partner ? "partner" : ""}">
        ${avatarHtml(p.name, p.photo_url, "", p.is_bot)}
        <div class="opp-name">${esc(p.name || "?")}${!p.is_bot && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
        <div class="opp-cards">${Array.from({ length: st.hand_counts[seat] }, () => cardHtml("XX", "xs")).join("")}</div>
        <div class="small muted">${T("took_n", { n: st.taken_counts[seat] })}${teamMode ? ` · ${T("team", { n: st.teams[seat] + 1 })}` : ""}</div></div>`;
    }).join("")}</div>`;

    // stol
    let tableHtml;
    if (st.table.length) {
      tableHtml = st.table.map((pl) => `<div class="play ${pl.beat ? "" : "down"}"><div class="play-who small">${esc(seatName(r, pl.seat))}${pl.beat ? "" : " · " + T("act_down").toLowerCase()}</div>
        <div class="play-cards">${pl.cards.map((c) => cardHtml(c, "sm")).join("")}</div></div>`).join("");
    } else if (st.last_trick) {
      const lt = st.last_trick;
      tableHtml = `<div class="muted small" style="text-align:center;width:100%">${T("last_trick", { name: esc(seatName(r, lt.winner)), p: lt.points })}
        <div class="play-cards dim" style="justify-content:center;margin-top:6px">${lt.plays.map((pl) => pl.cards.map((c) => cardHtml(c, "xs")).join("")).join('<span class="sep"></span>')}</div></div>`;
    } else {
      tableHtml = `<div class="muted small" style="text-align:center;width:100%">${T("table_empty")}</div>`;
    }
    const deck = `<div class="deck-box">
      ${st.deck_left ? `<div class="deck">${cardHtml(st.trump_card, "sm trump-card")}${cardHtml("XX", "sm deck-back")}</div>` : `<div class="trump-only">${SUIT[st.trump]}</div>`}
      <div class="small muted">${T("trump")}: <b class="${st.trump === "H" || st.trump === "D" ? "red-t" : ""}">${SUIT[st.trump]}</b></div>
      <div class="small muted">${T("deck", { n: st.deck_left })}</div></div>`;

    // holat
    let status = "";
    if (r.status === "playing") {
      if (myTurn) {
        status = st.phase === "offer" ? T("st_offer") : st.phase === "lead" ? T("st_lead") : T("st_respond", { n: st.need });
        if (st.phase === "respond" && st.rules.must_beat && st.can_beat) status += " · " + T("must_capture").replace("!", "");
      } else {
        status = T("st_wait", { name: esc(seatName(r, st.turn)) });
      }
    }

    // qo'l
    const sel = S.selected || [];
    const special = new Set(st.special || []);
    const hand = `<div class="hand ${myTurn ? "active" : ""}">${st.hand.map((c) =>
      cardHtml(c, `${sel.includes(c) ? "sel" : ""} ${special.has(c) && myTurn ? "glow" : ""}`, `data-card="${c}"`)).join("")}</div>`;

    let actions = "";
    if (myTurn) {
      const can = buraCanAct(st, sel);
      if (st.phase === "offer") {
        actions = `<button class="btn" data-act="special">${T("act_special")}</button>
          ${st.rules.can_decline ? `<button class="btn secondary" data-act="skip">${T("act_skip")}</button>` : ""}`;
      } else if (st.phase === "lead") {
        actions = `<button class="btn" data-act="lead" ${can.lead ? "" : "disabled"}>${T("act_lead")}${sel.length ? ` (${sel.length})` : ""}</button>
          ${st.special ? `<button class="btn secondary" data-act="pick-special">✨ ${T("act_special")}</button>` : ""}`;
      } else if (st.phase === "respond") {
        actions = `<button class="btn" data-act="beat" ${can.beat ? "" : "disabled"}>${T("act_beat")}</button>
          <button class="btn secondary" data-act="down" ${can.down ? "" : "disabled"}>${T("act_down")}</button>`;
      }
    }

    view.innerHTML = head + score + opp +
      `<div class="felt">${deck}<div class="table-area">${tableHtml}</div></div>` +
      `<div class="status-line">${status}</div>` +
      `<div class="row small muted" style="justify-content:space-between;margin:2px 4px 6px"><span>${T("my_pts", { n: st.my_points ?? 0 })}</span><span>${T("round_n", { n: st.round })}</span></div>` +
      hand + `<div class="actions">${actions}</div>` +
      (r.status === "playing" ? `<button class="btn danger" id="resign" style="margin-top:12px">${T("resign")}</button>` : "") +
      (S.roundModal && r.status === "playing" ? roundModal(r, S.roundModal) : "") +
      (r.status === "finished" ? buraResult(r) : "");

    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    view.querySelectorAll("[data-card]").forEach((el) => (el.onclick = () => {
      if (!myTurn || st.phase === "offer") return;
      const c = el.dataset.card;
      const i = sel.indexOf(c);
      if (i >= 0) sel.splice(i, 1);
      else {
        if (st.phase === "respond" && sel.length >= st.need) sel.shift();
        sel.push(c);
      }
      S.selected = sel; haptic(); renderBura();
    }));
    view.querySelectorAll("[data-act]").forEach((b) => (b.onclick = () => {
      const a = b.dataset.act;
      if (a === "pick-special") { S.selected = [...st.special]; renderBura(); return; }
      if (a === "special" || a === "skip") return sendCard(a, []);
      sendCard(a, [...sel]);
    }));
    const rs = $("#resign");
    if (rs) rs.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("resign_q"), doIt); else doIt(confirm(T("resign_q")));
    };
    const rok = $("#round-ok");
    if (rok) rok.onclick = () => { S.roundModal = null; renderBura(); };
    const again = $("#again");
    if (again) again.onclick = async () => {
      if (r.vs_bot) {
        try { const room = await api("/rooms", { method: "POST", body: { game: "bura", vs_bot: true, level: r.level, rules: st.rules } }); openRoom(room); }
        catch (e) { toast(e.message); }
      } else { closeRoom(); S.create.game = "bura"; S.create.vs_bot = false; S.create.fmt = r.fmt; S.tab = "create"; render(); }
    };
    const home = $("#to-home");
    if (home) home.onclick = () => setTab("home");
  }

  function roundModal(r, lr) {
    const st = r.state;
    const nSides = lr.points.length;
    const rows = Array.from({ length: nSides }, (_, side) => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">
      <span class="grow" style="text-align:left">${sideLabel(r, side)}</span><span>${lr.points[side]} ${T("pts").toLowerCase()}</span>
      <b style="min-width:52px;text-align:right;color:${lr.penalties[side] ? "var(--danger)" : "var(--win)"}">+${lr.penalties[side]}</b></div>`).join("");
    return `<div class="overlay"><div class="card"><div class="emoji">🃏</div><h2>${T("round_res", { n: lr.round })}</h2>
      <div style="margin-top:10px">${rows}</div>
      <div class="small muted" style="margin-top:10px">${T("pen")}: ${st.penalties.join(" · ")} / ${st.rules.limit}</div>
      <button class="btn" id="round-ok" style="margin-top:16px">OK</button></div></div>`;
  }

  function buraResult(r) {
    const st = r.state;
    const res = r.result || {};
    const mySide = st.teams[r.seat];
    const lost = (res.losers || st.losers || []).includes(mySide);
    const teamMode = r.fmt === "2v2" || r.fmt === "222";
    const title = lost ? (teamMode ? T("your_team_lost") : T("you_lost")) : (teamMode ? T("your_team_won") : T("you_won"));
    let sub = "";
    if (res.resigned != null) sub = String(res.resigned) === String(r.seat) ? ((r.result || {}).timeout ? T("t_timeout_you") : T("you_resigned")) : ((r.result || {}).timeout ? T("t_timeout_opp") : T("opp_resigned"));
    const mine = (res.players || []).find((p) => p.user_id && S.me && p.user_id === S.me.id);
    const delta = mine && !r.vs_bot && mine.rating_delta ? T("rating_delta", { d: (mine.rating_delta > 0 ? "+" : "") + mine.rating_delta }) : "";
    const nSides = st.penalties.length;
    const table = Array.from({ length: nSides }, (_, side) => `<div class="row small" style="padding:4px 0"><span class="grow" style="text-align:left">${sideLabel(r, side)}</span>
      <b style="color:${(res.losers || []).includes(side) ? "var(--danger)" : "var(--win)"}">${st.penalties[side]}</b></div>`).join("");
    return `<div class="overlay"><div class="card"><div class="emoji">${lost ? "😔" : "🏆"}</div><h2>${title}</h2>
      <div class="muted">${sub}</div>${delta ? `<div style="font-weight:800;margin-top:6px">${delta}</div>` : ""}
      <div style="margin-top:12px">${table}</div>
      <div class="stack" style="margin-top:18px"><button class="btn" id="again">${T("again")}</button>
      <button class="btn secondary" id="to-home">${T("home")}</button></div></div></div>`;
  }

  const REACT_SET = ["👍", "😂", "😮", "😡", "🔥", "👏", "🤝", "😢"];
  // reklama moduli (ads.js) yuklanmagan bo'lsa ham o'yin ishlayveradi
  const Ads = window.DavraAds || { show: () => Promise.resolve(false) };

  // ---------------- Durak ----------------
  const D_ORDER = "6789TJQKA";
  function dBeats(att, def, trump) {
    if (def[1] === att[1]) return D_ORDER.indexOf(def[0]) > D_ORDER.indexOf(att[0]);
    return def[1] === trump && att[1] !== trump;
  }
  const ICON_EXIT = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9 8l-4 4 4 4"/><path d="M5 12h10"/></svg>`;

  function dBubble(seat, key) {
    S.dBubbles = S.dBubbles || {};
    S.dBubbles[seat] = { text: T(key), t: Date.now() };
    setTimeout(() => { if (S.room && S.room.game === "durak") renderDurak(); }, 2300);
  }

  function onDurakUpdate(room) {
    const prev = S.room;
    const ps = prev && prev.code === room.code ? prev.state : null;
    const st = room.state;
    S.room = room;
    if (st) {
      const mine = room.seat;
      // birinchi ko'rinish: aralashtirish va tarqatish tovushi
      if (!ps && st.move_count === 0 && S.dShuffled !== room.code) {
        S.dShuffled = room.code;
        sfx("shuffle");
        for (let i = 0; i < 4; i++) sfxAt("cdeal", 650 + i * 110);
        S.dHandNew = new Set(st.hand);
      }
      if (ps && ps.move_count !== st.move_count) {
        const last = st.last || {};
        const prevTable = new Set(ps.table.flat().filter(Boolean));
        const fromMe = last.seat === mine;
        if (last.type === "attack" || last.type === "transfer" || last.type === "beat") {
          const fresh = st.table.flat().filter((c) => c && !prevTable.has(c));
          S.dNew = { cards: new Set(fresh), up: fromMe };
          fresh.forEach((_, i) => sfxAt("cplace", i * 110));
          if (last.type === "transfer") dBubble(last.seat, "d_b_transfer");
          haptic("light");
        } else if (last.type === "taking") {
          dBubble(last.seat, "d_b_take");
          sfx("tap");
        } else if (last.type === "pass") {
          dBubble(last.seat, "d_b_pass");
        } else if (last.type === "bito" || last.type === "take") {
          // stol yig'iladi: oxirgi yopilgan karta ham ko'rinib o'tsin
          const pairs = ps.table.map((p) => [p[0], p[1]]);
          const extra = (last.cards || []).filter((c) => !prevTable.has(c));
          extra.forEach((c) => { const pr = pairs.find((p) => !p[1]); if (pr) pr[1] = c; });
          let delay = 0;
          if (extra.length) { sfx("cplace"); delay = 260; }
          S.dGhost = { pairs, kind: last.type, toMe: last.seat === mine, t: Date.now() + delay };
          setTimeout(() => { S.dGhost = null; if (S.room && S.room.game === "durak") renderDurak(); }, delay + 750);
          if (last.type === "bito") { sfxAt("bito", delay); if (last.seat !== mine) dBubble(last.seat, "d_b_bito"); }
          else sfxAt("ctake", delay);
          const had = new Set(ps.hand);
          const got = st.hand.filter((c) => !had.has(c) && !(last.type === "take" && last.seat === mine && (last.cards || []).includes(c)));
          S.dHandNew = new Set(got);
          const dealt = Math.min(4, ps.deck_left - st.deck_left);
          for (let i = 0; i < dealt; i++) sfxAt("cdeal", delay + 520 + i * 100);
        }
        if (st.turn === mine && ps.turn !== mine) haptic("medium");
      }
      // tanlangan kartalar qo'lda qolganini tekshiramiz
      const hand = new Set(st.hand);
      S.selected = (S.selected || []).filter((c) => typeof c === "string" && hand.has(c));
      if (!ps || ps.turn !== st.turn || ps.phase !== st.phase) S.selected = [];
    }
    if (prev && prev.status !== "finished" && room.status === "finished" && st) {
      const won = st.durak !== room.seat;
      const draw = st.durak == null;
      setTimeout(() => sfx(draw ? "draw" : won ? "win" : "lose"), 500);
      try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred(won ? "success" : "error"); } catch (e) {}
    }
    render();
  }

  function dSend(kind, cards, target) {
    if (!S.ws) return;
    S.ws.send(JSON.stringify({ type: "card", kind, cards: cards || [], target: target ?? null }));
    S.selected = [];
    haptic("medium");
  }

  function dRole(st, seat) {
    if (st.out.includes(seat)) return ["out", T("d_out")];
    if (seat === st.defender) return ["def", T("d_defend")];
    if (seat === st.attacker) return ["att", T("d_attack")];
    return ["", ""];
  }

  function dHandHtml(st, sel, playable, active) {
    const n = st.hand.length;
    const W = Math.min(window.innerWidth - 36, 520);
    const w = n > 12 ? 58 : n > 8 ? 64 : 74;
    const ang = n > 1 ? Math.min(4, 24 / n) : 0;
    const spread = (W - w * 1.15) / Math.max(n - 1, 1);
    const step = n > 1 ? Math.min(w * 0.72, spread) : 0;
    const mid = (n - 1) / 2;
    const fresh = S.dHandNew || new Set();
    return `<div class="dhand ${active ? "active" : ""}" style="--w:${w}px;height:${Math.round(w * 1.42 + 30)}px">${st.hand.map((c, i) => {
      const off = i - mid;
      const x = Math.round(off * step);
      const y = Math.round(off * off * (n > 8 ? 0.5 : 1.3));
      const cls = `${sel.includes(c) ? "sel" : ""} ${active && playable && !playable.has(c) ? "dim" : ""} ${active && playable && playable.has(c) ? "can" : ""} ${fresh.has(c) ? "deal" : ""}`;
      return cardHtml(c, cls, `data-card="${c}" style="--x:${x}px;--y:${y}px;--r:${(off * ang).toFixed(1)}deg;z-index:${i + 1};animation-delay:${fresh.has(c) ? 400 + i * 60 : 0}ms"`);
    }).join("")}</div>`;
  }

  function renderDurak() {
    const r = S.room;
    if (r.status === "waiting") return renderBura();
    const st = r.state;
    const online = new Set(r.online || []);
    const me = r.seat;
    const n = st.n;
    const playing = r.status === "playing";
    const myTurn = playing && st.turn === me;
    const iAmOut = st.out.includes(me);
    const sel = S.selected || [];
    const red = (su) => (su === "H" || su === "D" ? "red-t" : "");

    const sub = r.vs_bot ? T("d_level", { l: T(r.level) }) : `${T("f_" + r.fmt)} · ${r.code}`;
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow" style="min-width:0"><div class="title">${T("g_durak")}</div><div class="small muted ell">${sub}</div></div>
      ${!r.vs_bot && playing ? `<button class="icon-btn" id="share">📨</button>` : ""}${soundBtn()}
      ${playing && !iAmOut ? `<button class="icon-btn" id="exit" aria-label="exit">${ICON_EXIT}</button>` : ""}</div>`;

    // raqiblar
    const bub = S.dBubbles || {};
    const others = [];
    for (let i = 1; i < n; i++) others.push((me + i) % n);
    const opp = `<div class="dopps n${others.length}">${others.map((seat) => {
      const p = seatPlayer(r, seat) || {};
      const turn = playing && st.turn === seat;
      const [rc, rl] = dRole(st, seat);
      const cnt = st.hand_counts[seat];
      const isDurak = r.status === "finished" && st.durak === seat;
      const b = bub[seat] && Date.now() - bub[seat].t < 2200 ? bub[seat].text : "";
      return `<div class="dopp ${turn ? "turn" : ""} ${rc === "out" ? "out" : ""}">
        ${b ? `<div class="dbub">${esc(b)}</div>` : ""}
        <div class="row" style="gap:6px;justify-content:center">${avatarHtml(p.name, p.photo_url, "sm", p.is_bot)}
          <div style="min-width:0;text-align:left"><div class="opp-name">${esc(p.name || "?")}${!p.is_bot && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
          ${isDurak ? `<span class="dtag durak">${T("d_durak_tag")}</span>` : rl ? `<span class="dtag ${rc}">${rl}</span>` : ""}</div></div>
        <div class="dbacks">${Array.from({ length: Math.min(cnt, 7) }, (_, i) => cardHtml("XX", "xs", `style="--r:${((i - (Math.min(cnt, 7) - 1) / 2) * 7).toFixed(0)}deg"`)).join("")}
          ${cnt ? `<span class="dcnt">${cnt}</span>` : ""}</div></div>`;
    }).join("")}</div>`;

    // stol
    const defending = myTurn && st.phase === "defend";
    const selCard = sel.length === 1 ? sel[0] : null;
    const und = st.table.map((p, i) => (p[1] ? -1 : i)).filter((i) => i >= 0);
    const targets = new Set(defending && selCard ? und.filter((i) => dBeats(st.table[i][0], selCard, st.trump)) : []);
    const nw = S.dNew;
    const flyCls = (c) => (nw && nw.cards.has(c) ? (nw.up ? "fly-up" : "fly-down") : "");
    const pairsHtml = st.table.map(([a, d], i) => `<div class="dpair ${targets.has(i) ? "target" : ""}" data-pair="${i}">
        ${cardHtml(a, "att " + flyCls(a))}${d ? cardHtml(d, "def " + flyCls(d)) : ""}</div>`).join("");
    let ghost = "";
    if (S.dGhost) {
      const g = S.dGhost;
      const dir = g.kind === "bito" ? "g-bito" : g.toMe ? "g-down" : "g-up";
      ghost = `<div class="dghost ${dir}" style="animation-delay:${Math.max(0, g.t - Date.now())}ms">${g.pairs.map(([a, d]) => `<div class="dpair">${cardHtml(a, "att")}${d ? cardHtml(d, "def") : ""}</div>`).join("")}</div>`;
    }
    const deckHtml = `<div class="ddeck">
        ${st.deck_left ? `<div class="ddeck-stack">${cardHtml(st.trump_card, "trump")}${st.deck_left > 1 ? cardHtml("XX", "back1") + (st.deck_left > 6 ? cardHtml("XX", "back2") : "") : ""}</div>
          <div class="dleft">${st.deck_left}</div>` : `<div class="dtrump-big ${red(st.trump)}">${SUIT[st.trump]}</div>`}
      </div>`;
    const felt = `<div class="dfelt">
      <div class="dfelt-top"><span class="dchip">${T("d_trump")} <b class="${red(st.trump)}">${SUIT[st.trump]}</b></span>
        ${st.rules.perevod ? `<span class="dchip soft">⇄ ${T("d_perevod").split(" ")[0]}</span>` : ""}
        <span class="dchip">${T("d_bito", { n: st.discard })}</span></div>
      <div class="dfelt-main">${deckHtml}<div class="dtable n${st.table.length}">${pairsHtml}${ghost}</div></div></div>`;

    // holat matni
    let status = "";
    const name = (seat) => esc(seatName(r, seat));
    if (playing) {
      if (iAmOut) status = T("d_you_out");
      else if (myTurn) {
        if (st.phase === "lead") status = st.first_trump && st.first_trump[0] === me ? T("d_first", { name: T("you"), c: `${RANKL[st.first_trump[1][0]] || st.first_trump[1][0]}${SUIT[st.first_trump[1][1]]}` }) : T("d_st_lead");
        else if (st.phase === "defend") status = (st.can_transfer || []).length ? T("d_st_defend_tr") : T("d_st_defend");
        else status = st.taking ? T("d_st_throw_take", { name: name(st.defender) }) : T("d_st_throw");
      } else if (st.taking && st.defender === me) status = T("d_st_waiting_take");
      else if (st.phase === "defend") status = T("d_st_wait_def", { name: name(st.turn) });
      else if (st.phase === "lead" && st.first_trump) status = T("d_first", { name: name(st.first_trump[0]), c: `${RANKL[st.first_trump[1][0]] || st.first_trump[1][0]}${SUIT[st.first_trump[1][1]]}` });
      else status = T("d_st_wait", { name: name(st.turn) });
    }

    // qaysi kartalarni bosish mumkin
    let playable = null;
    if (myTurn) {
      if (st.phase === "lead") playable = new Set(st.hand);
      else if (st.phase === "throw") playable = new Set(st.can_throw || []);
      else if (st.phase === "defend") {
        const canTr = new Set(st.can_transfer || []);
        playable = new Set(st.hand.filter((c) => canTr.has(c) || und.some((i) => dBeats(st.table[i][0], c, st.trump))));
      }
    }
    const [myRc, myRl] = dRole(st, me);
    const myBar = `<div class="dme"><span class="dme-name">${T("you")}</span>${myRl ? `<span class="dtag ${myRc}">${myRl}</span>` : ""}
      <span class="grow"></span><span class="small muted">${st.hand.length ? T("cards_n", { n: st.hand.length }) : ""}</span></div>`;

    // tugmalar
    let actions = "";
    if (myTurn) {
      const maxLead = Math.min(6, st.hand_counts[st.defender]);
      if (st.phase === "lead") {
        const ok = sel.length > 0 && new Set(sel.map((c) => c[0])).size === 1 && sel.length <= maxLead;
        actions = `<button class="btn" data-d="attack" ${ok ? "" : "disabled"}>${T("d_go")}${sel.length > 1 ? ` (${sel.length})` : ""}</button>`;
      } else if (st.phase === "throw") {
        const can = new Set(st.can_throw || []);
        const ok = sel.length > 0 && sel.every((c) => can.has(c)) && sel.length <= st.slots;
        actions = `${sel.length ? `<button class="btn secondary" data-d="attack" ${ok ? "" : "disabled"}>${T("d_throw")}${sel.length > 1 ? ` (${sel.length})` : ""}</button>` : ""}
          <button class="btn green" data-d="pass">${st.taking ? T("d_pass") : T("d_bito_btn")}</button>`;
      } else if (st.phase === "defend") {
        const canTr = new Set(st.can_transfer || []);
        const beatOk = selCard && targets.size > 0;
        actions = `<button class="btn red" data-d="take">${T("d_take")}</button>
          ${canTr.size ? `<button class="btn secondary" data-d="transfer" ${selCard && canTr.has(selCard) ? "" : "disabled"}>${T("d_transfer")}</button>` : ""}
          <button class="btn" data-d="beat" ${beatOk ? "" : "disabled"}>${T("d_beat")}</button>`;
      }
    }

    view.innerHTML = `<div class="durak">` + head + opp + felt +
      `<div class="dhint ${myTurn ? "mine" : ""}">${status || "&nbsp;"}</div>` +
      myBar + dHandHtml(st, sel, playable, myTurn) + `<div class="actions dacts">${actions}</div></div>` +
      (r.status === "finished" && !S.dHideResult ? durakResult(r) : "");
    S.dNew = null; S.dHandNew = null;

    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    const ex = $("#exit");
    if (ex) ex.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("exit_q"), doIt); else doIt(confirm(T("exit_q")));
    };

    const beatTarget = (card) => und.filter((i) => dBeats(st.table[i][0], card, st.trump));
    view.querySelectorAll(".dhand [data-card]").forEach((el) => (el.onclick = () => {
      if (!myTurn) return;
      const c = el.dataset.card;
      if (playable && !playable.has(c)) { haptic("rigid"); if (st.phase === "defend") toast(T("d_cant_beat")); return; }
      const i = sel.indexOf(c);
      if (st.phase === "defend") {
        if (i >= 0) {
          // ikkinchi bosish: bitta nishon bo'lsa darhol yopadi
          const tg2 = beatTarget(c);
          if (tg2.length === 1) return dSend("beat", [c], tg2[0]);
          if (!tg2.length && (st.can_transfer || []).includes(c)) return dSend("transfer", [c]);
          S.selected = [];
        } else S.selected = [c];
      } else if (i >= 0) {
        // tanlangan kartani yana bossangiz - yuradi
        const okLead = st.phase === "lead" && new Set(sel.map((x) => x[0])).size === 1;
        if (okLead || st.phase === "throw") return dSend("attack", [...sel]);
        sel.splice(i, 1); S.selected = sel;
      } else if (st.phase === "lead") {
        S.selected = sel.length && sel[0][0] === c[0] ? sel.concat([c]) : [c];
      } else {
        S.selected = sel.length < st.slots ? sel.concat([c]) : [c];
      }
      haptic(); sfx("tap"); renderDurak();
    }));
    view.querySelectorAll("[data-pair]").forEach((el) => (el.onclick = () => {
      if (!defending) return;
      const i = +el.dataset.pair;
      if (!selCard) { if (st.table[i][1] == null) toast(T("d_pick_card")); return; }
      if (targets.has(i)) dSend("beat", [selCard], i);
      else if (st.table[i][1] == null) { haptic("rigid"); toast(T("d_cant_beat")); }
    }));
    view.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => {
      const a = b.dataset.d;
      if (a === "take" || a === "pass") return dSend(a, []);
      if (a === "beat") { const t = beatTarget(selCard); return t.length ? dSend("beat", [selCard], t[0]) : null; }
      if (a === "transfer") return dSend("transfer", [selCard]);
      dSend("attack", [...sel]);
    }));
    const again = $("#again");
    if (again) again.onclick = async () => {
      if (r.vs_bot) {
        try { const room = await api("/rooms", { method: "POST", body: { game: "durak", vs_bot: true, level: r.level, rules: st.rules } }); openRoom(room); }
        catch (e) { toast(e.message); }
      } else { closeRoom(); S.create.game = "durak"; S.create.vs_bot = false; S.create.fmt = r.fmt; S.rulesBy.durak = { ...st.rules }; S.tab = "create"; render(); }
    };
    const home = $("#to-home");
    if (home) home.onclick = () => setTab("home");
    const look = $("#look");
    if (look) look.onclick = () => { S.dHideResult = true; renderDurak(); };
  }

  function durakResult(r) {
    const st = r.state;
    const res = r.result || {};
    const draw = st.durak == null;
    const lost = st.durak === r.seat;
    const title = draw ? T("d_draw") : lost ? T("d_lose") : T("d_win");
    let sub = "";
    if (res.resigned != null) sub = String(res.resigned) === String(r.seat) ? ((r.result || {}).timeout ? T("t_timeout_you") : T("you_resigned")) : ((r.result || {}).timeout ? T("t_timeout_opp") : T("opp_resigned"));
    else if (!draw && !lost) sub = T("d_durak_is", { name: esc(seatName(r, st.durak)) });
    const mine = (res.players || []).find((p) => p.user_id && S.me && p.user_id === S.me.id);
    const delta = mine && !r.vs_bot && mine.rating_delta ? T("rating_delta", { d: (mine.rating_delta > 0 ? "+" : "") + mine.rating_delta }) : "";
    const order = st.out.concat(Array.from({ length: st.n }, (_, i) => i).filter((i) => !st.out.includes(i)));
    const left = st.hands_left || {};
    const rows = order.map((seat) => {
      const isD = seat === st.durak;
      const place = st.out.indexOf(seat);
      const h = left[seat] || left[String(seat)] || [];
      return `<div style="padding:6px 0;border-bottom:1px solid var(--line)"><div class="row">
        <span class="grow" style="text-align:left">${esc(seatName(r, seat))}</span>
        ${isD ? `<span class="dtag durak">${T("d_durak_tag")}</span>` : place >= 0 ? `<span class="pill ok">${T("d_place", { n: place + 1 })}</span>` : ""}</div>
        ${h.length ? `<div class="play-cards" style="margin-top:4px">${h.map((c) => cardHtml(c, "xs")).join("")}</div>` : ""}</div>`;
    }).join("");
    return `<div class="overlay"><div class="card"><div class="emoji">${draw ? "🤝" : lost ? "🃏" : "🏆"}</div><h2>${title}</h2>
      <div class="muted">${sub}</div>${delta ? `<div style="font-weight:800;margin-top:6px">${delta}</div>` : ""}
      <div style="margin-top:10px">${rows}</div>
      <div class="stack" style="margin-top:18px"><button class="btn" id="again">${T("again")}</button>
      <button class="btn secondary" id="look">${T("d_look")}</button>
      <button class="btn secondary" id="to-home">${T("home")}</button></div></div></div>`;
  }

  // ---------------- Domino ----------------
  // nuqtalar 3x3 to'rda: 0..8 (chapdan o'ngga, yuqoridan pastga)
  const PIPS = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function halfHtml(v, rot) {
    return `<span class="dh${rot ? " rot" : ""}">${PIPS[v].map((i) => `<i style="grid-area:${1 + Math.floor(i / 3)}/${1 + (i % 3)}"></i>`).join("")}</span>`;
  }
  // a = chap/yuqori yarim, b = o'ng/pastki yarim
  function tileHtml(a, b, vertical, cls = "", attrs = "") {
    return `<div class="dt ${vertical ? "v" : "h"} ${a === b ? "dbl" : ""} ${cls}" ${attrs}>${halfHtml(a, !vertical)}<span class="dl"></span>${halfHtml(b, !vertical)}</div>`;
  }
  const tParse = (k) => k.split("-").map(Number);

  function dmBubble(seat, text) {
    S.dmBub = S.dmBub || {};
    S.dmBub[seat] = { text, t: Date.now() };
    setTimeout(() => { if (S.room && S.room.game === "domino") renderDomino(); }, 2600);
  }

  function onReact(msg) {
    if (!S.room || msg.seat == null) return;
    S.reacts = S.reacts || {};
    S.reacts[msg.seat] = { e: msg.emoji, t: Date.now() };
    if (msg.seat !== S.room.seat) { sfx("tap"); haptic("light"); }
    if (S.room.game === "domino") renderDomino();
    setTimeout(() => { if (S.room && S.room.game === "domino") renderDomino(); }, 2700);
  }

  function onDominoUpdate(room) {
    const prev = S.room;
    const ps = prev && prev.code === room.code ? prev.state : null;
    const st = room.state;
    S.room = room;
    if (st) {
      if (!ps && st.move_count === 0 && S.dmDealt !== room.code) {
        S.dmDealt = room.code; sfx("shuffle"); S.dmHandNew = new Set(st.hand);
      }
      if (ps && ps.move_count !== st.move_count) {
        const last = st.last || {};
        if (st.round !== ps.round || last.type === "round") {
          // raund tugadi: oxirgi qo'yilgan tosh tovushi va qisqa natija
          if (ps.chain.length) sfx("move");
          const lr = st.last_round;
          if (lr && room.status !== "finished") { S.dmRoundShow = { ...lr, t: Date.now() }; sfxAt("notify", 350); S.dmHandNew = new Set(st.hand); }
          S.dmSel = null;
        } else if (last.type === "play") {
          S.dmNew = { tile: last.tile, mine: last.seat === room.seat };
          sfx("move"); haptic(last.seat === room.seat ? "medium" : "light");
          if (S.dmSel === last.tile) S.dmSel = null;
        } else if (last.type === "draw") {
          sfx("cdeal");
          if (last.seat === room.seat) { const had = new Set(ps.hand); S.dmHandNew = new Set(st.hand.filter((k) => !had.has(k))); }
          else dmBubble(last.seat, T("dm_b_draw"));
        }
        if (last.type === "pass" && last.seat !== room.seat) dmBubble(last.seat, T("dm_b_pass"));
        if (last.type === "pass" && last.seat === room.seat) toast(T("dm_you_pass"));
        if (st.turn === room.seat && ps.turn !== room.seat && room.status === "playing") haptic("medium");
      }
      if (S.dmSel && !st.hand.includes(S.dmSel)) S.dmSel = null;
      if (st.turn !== room.seat) S.dmSel = null;
    }
    if (prev && prev.status !== "finished" && room.status === "finished" && st) {
      const mySide = st.teams[room.seat];
      const res = st.match_winner == null ? "draw" : st.match_winner === mySide ? "win" : "lose";
      setTimeout(() => sfx(res), 450);
      try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred(res === "win" ? "success" : res === "lose" ? "error" : "warning"); } catch (e) {}
    }
    render();
  }

  function dmSend(kind, tile, end) {
    if (!S.ws) return;
    S.ws.send(JSON.stringify({ type: "card", kind, cards: tile ? [tile] : [], target: end ?? null }));
    S.dmSel = null;
    haptic("medium");
  }

  // Zanjirni "ilon" shaklida joylash: birinchi qo'yilgan tosh markazda, o'ng tomon pastga, chap tomon yuqoriga o'raladi.
  function dmLayout(st, W, H, ghosts) {
    const chain = st.chain;
    const anchor = Math.min(st.anchor || 0, Math.max(0, chain.length - 1));
    for (let s = 30; s >= 11; s--) {
      const gap = Math.max(2, Math.round(s / 8));
      const rowH = 2 * s + gap * 3;
      const half = W / 2 - 4;
      const items = [];
      const size = (t) => (t[0] === t[1] ? [s, 2 * s] : [2 * s, s]);
      let ok = true, minRow = 0, maxRow = 0;
      if (!chain.length) {
        if (ghosts.length) items.push({ ghost: 1, end: 1, x: -s, w: 2 * s, h: s, row: 0 });
        return { s, items, rowH, minRow: 0, maxRow: 0 };
      }
      const a = chain[anchor];
      const [aw, ah] = size(a);
      items.push({ t: a, i: anchor, x: -aw / 2, w: aw, h: ah, row: 0, flip: false });
      // o'ng tomon
      const walk = (start, step, dirSign) => {
        let row = 0, dir = dirSign, edge = dirSign > 0 ? aw / 2 : -aw / 2;
        const out = [];
        const seq = [];
        for (let i = start; i >= 0 && i < chain.length; i += step) seq.push({ t: chain[i], i });
        if (ghosts.includes(step > 0 ? 1 : 0)) seq.push({ ghost: 1, end: step > 0 ? 1 : 0, t: [7, 8] });
        for (const it of seq) {
          const [w, h] = it.ghost ? [2 * s, s] : size(it.t);
          let x = dir > 0 ? edge + gap : edge - gap - w;
          if ((dir > 0 && x + w > half) || (dir < 0 && x < -half)) {
            row += step > 0 ? 1 : -1;
            dir = -dir;
            x = dir > 0 ? -half : half - w;
          }
          edge = dir > 0 ? x + w : x;
          // o'ngga ketayotgan qatorda mantiqiy tartib, chapga ketayotganda teskari
          out.push({ ...it, x, w, h, row, flip: step > 0 ? dir < 0 : dir > 0 });
        }
        return out;
      };
      const right = walk(anchor + 1, 1, 1);
      const left = walk(anchor - 1, -1, -1);
      for (const it of right.concat(left)) { items.push(it); minRow = Math.min(minRow, it.row); maxRow = Math.max(maxRow, it.row); }
      if ((maxRow - minRow + 1) * rowH > H) ok = false;
      if (ok) return { s, items, rowH, minRow, maxRow };
    }
    return null;
  }

  function dmBoardHtml(st, ghosts, W, H) {
    const L = dmLayout(st, W, H, ghosts);
    if (!L) return "";
    const { s, items, rowH, minRow, maxRow } = L;
    const totalH = (maxRow - minRow + 1) * rowH;
    const top0 = (H - totalH) / 2 - minRow * rowH;
    const nw = S.dmNew;
    return items.map((it) => {
      const cx = W / 2 + it.x;
      const cy = top0 + it.row * rowH + (rowH - it.h) / 2;
      const style = `left:${Math.round(cx)}px;top:${Math.round(cy)}px;--s:${s}px`;
      if (it.ghost) return `<div class="dt ghost h" data-end="${it.end}" style="${style}"><span>${it.end === 0 && st.chain.length ? "◀" : "▶"}</span></div>`;
      const [l, r] = it.t;
      const dbl = l === r;
      const [a, b] = it.flip ? [r, l] : [l, r];
      const fresh = nw && nw.tile === `${Math.min(l, r)}-${Math.max(l, r)}` ? (nw.mine ? "new up" : "new down") : "";
      return tileHtml(a, b, dbl, fresh, `style="${style}"`);
    }).join("");
  }

  function dmSideName(r, side) {
    const st = r.state;
    if (st.n === 2) {
      const seat = side;
      return seat === r.seat ? T("you") : esc(seatName(r, seat));
    }
    return side === st.teams[r.seat] ? T("dm_us") : T("dm_them");
  }

  function renderDomino() {
    const r = S.room;
    if (r.status === "waiting") return renderBura();
    const st = r.state;
    const me = r.seat;
    const n = st.n;
    const playing = r.status === "playing";
    const myTurn = playing && st.turn === me;
    const online = new Set(r.online || []);
    const legal = st.legal || [];
    const playable = new Set(legal.map((m) => m[0]));
    const sel = S.dmSel && playable.has(S.dmSel) ? S.dmSel : null;
    const selEnds = sel ? [...new Set(legal.filter((m) => m[0] === sel).map((m) => m[1]))] : [];
    const now = Date.now();

    const sub = r.vs_bot ? `${T("vs_bot_short")} · ${T(r.level)}` : `${T("f_" + r.fmt)} · ${r.code}`;
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow" style="min-width:0"><div class="title">${T("g_domino")}</div><div class="small muted ell">${sub}</div></div>
      ${playing ? `<button class="icon-btn" id="react-btn" aria-label="emoji">😊</button>` : ""}
      ${!r.vs_bot ? `<button class="icon-btn" id="share">📨</button>` : ""}${soundBtn()}
      ${playing ? `<button class="icon-btn" id="exit" aria-label="exit">${ICON_EXIT}</button>` : ""}</div>`;

    // hisob paneli
    const mySide = st.teams[me];
    const el = Math.max(0, Math.floor((now - (st.started || now)) / 1000));
    const score = `<div class="dmscore">
      ${[mySide, 1 - mySide].map((side) => `<div class="sb ${side === mySide ? "mine" : ""}"><div class="sb-name ell">${dmSideName(r, side)}</div><div class="sb-num num">${st.scores[side]}${st.target ? `<span class="muted small">/${st.target}</span>` : ""}</div></div>`).join('<div class="dmvs">:</div>')}
      <div class="dminfo"><div>${st.target ? T("dm_round", { n: st.round }) : T("dm_one_round")}</div><div class="num" id="dm-clock">${Math.floor(el / 60)}:${String(el % 60).padStart(2, "0")}</div></div></div>`;

    // raqiblar
    const bub = S.dmBub || {}, rx = S.reacts || {};
    const others = Array.from({ length: n - 1 }, (_, i) => (me + 1 + i) % n);
    const opp = `<div class="dmopps n${others.length}">${others.map((seat) => {
      const p = seatPlayer(r, seat) || {};
      const turn = playing && st.turn === seat;
      const partner = n === 4 && st.teams[seat] === mySide;
      const cnt = st.hand_counts[seat];
      const b = bub[seat] && now - bub[seat].t < 2500 ? bub[seat].text : "";
      const e = rx[seat] && now - rx[seat].t < 2600 ? rx[seat].e : "";
      return `<div class="dmopp ${turn ? "turn" : ""} ${partner ? "partner" : ""}">
        ${e ? `<div class="rxb">${e}</div>` : b ? `<div class="dbub">${esc(b)}</div>` : ""}
        ${avatarHtml(p.name, p.photo_url, "sm", p.is_bot)}
        <div class="opp-name ell">${esc(p.name || "?")}${!p.is_bot && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
        ${partner ? `<span class="dtag att">${T("dm_partner")}</span>` : ""}
        <div class="dmbacks">${Array.from({ length: Math.min(cnt, 8) }, () => '<span class="dtb"></span>').join("")}<span class="dcnt">${cnt}</span></div></div>`;
    }).join("")}</div>`;

    // taxta
    const W = Math.min(window.innerWidth - 32, 528) - 16;
    const H = Math.max(200, Math.min(330, window.innerHeight - 470));
    const ghosts = myTurn && sel ? selEnds : [];
    const board = `<div class="dmboard" id="dm-board" style="height:${H + 16}px">
      <div class="dmboard-in" style="width:${W}px;height:${H}px">${st.chain.length || ghosts.length ? dmBoardHtml(st, ghosts, W, H) : `<div class="dmempty">${st.opening ? T("dm_opening_hint", { t: st.opening.replace("-", "|") }) : T("dm_empty")}</div>`}</div>
      ${st.rules.variant === "draw" ? `<div class="dmbone">${T("dm_bone", { n: st.boneyard })}</div>` : ""}
      ${st.ends ? `<div class="dmends"><b>${st.ends[0]}</b> · <b>${st.ends[1]}</b></div>` : ""}</div>`;

    // holat
    let status = "";
    if (playing) {
      if (myTurn) {
        if (st.can_draw) status = T("dm_must_draw");
        else if (st.opening && !st.chain.length) status = T("dm_you_open", { t: st.opening.replace("-", "|") });
        else if (sel && selEnds.length > 1) status = T("dm_pick_end");
        else status = T("dm_your_turn");
      } else status = T("dm_wait", { name: esc(seatName(r, st.turn)) });
    }

    // qo'l
    const hand = st.hand;
    const HW = Math.min(window.innerWidth - 32, 528);
    const perRow = Math.min(hand.length, hand.length > 10 ? Math.ceil(hand.length / 2) : 10);
    const tw = Math.max(26, Math.min(52, Math.floor((HW - (perRow - 1) * 6) / Math.max(perRow, 1))));
    const fresh = S.dmHandNew || new Set();
    const myRx = rx[me] && now - rx[me].t < 2600 ? rx[me].e : "";
    const handHtml = `<div class="dmhand ${myTurn ? "active" : ""}" style="--s:${Math.round(tw / 2)}px">${hand.map((k, i) => {
      const [a, b] = tParse(k);
      const cls = `${k === sel ? "sel" : ""} ${myTurn ? (playable.has(k) ? "can" : "dim") : ""} ${fresh.has(k) ? "deal" : ""}`;
      return tileHtml(a, b, true, cls, `data-tile="${k}" style="animation-delay:${fresh.has(k) ? 120 + i * 50 : 0}ms"`);
    }).join("")}</div>`;
    const myBar = `<div class="dme">${myRx ? `<span class="rxb me">${myRx}</span>` : ""}<span class="dme-name">${T("you")}</span>
      ${myTurn ? `<span class="dtag att">${T("dm_turn_tag")}</span>` : ""}<span class="grow"></span>
      <span class="small muted">${T("dm_pips", { n: hand.reduce((s, k) => s + tParse(k)[0] + tParse(k)[1], 0) })}</span></div>`;

    let actions = "";
    if (myTurn && st.can_draw) actions = `<button class="btn" id="dm-draw">${T("dm_draw_btn", { n: st.boneyard })}</button>`;
    else if (myTurn && sel && selEnds.length > 1) actions = `<button class="btn secondary" data-end="0">◀ ${T("dm_left")}</button><button class="btn secondary" data-end="1">${T("dm_right")} ▶</button>`;

    const tray = S.dmTray && playing ? `<div class="rxtray">${REACT_SET.map((e) => `<button data-rx="${e}">${e}</button>`).join("")}</div>` : "";
    const roundPop = S.dmRoundShow && now - S.dmRoundShow.t < 4200 && r.status === "playing" ? dmRoundPop(r, S.dmRoundShow) : "";

    view.innerHTML = `<div class="domino">` + head + score + opp + board +
      `<div class="dhint ${myTurn ? "mine" : ""}">${status || "&nbsp;"}</div>` + myBar + handHtml +
      `<div class="actions dacts">${actions}</div>${tray}</div>` + roundPop +
      (r.status === "finished" && !S.dmHideResult ? dominoResult(r) : "");
    S.dmNew = null; S.dmHandNew = null;

    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    const ex = $("#exit");
    if (ex) ex.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("dm_exit_q"), doIt); else doIt(confirm(T("dm_exit_q")));
    };
    const rb = $("#react-btn");
    if (rb) rb.onclick = () => { S.dmTray = !S.dmTray; renderDomino(); };
    view.querySelectorAll("[data-rx]").forEach((b) => (b.onclick = () => {
      S.dmTray = false;
      S.ws && S.ws.send(JSON.stringify({ type: "react", emoji: b.dataset.rx }));
      haptic("light"); renderDomino();
    }));
    const dr = $("#dm-draw");
    if (dr) dr.onclick = () => dmSend("draw");
    view.querySelectorAll("[data-end]").forEach((b) => (b.onclick = () => { if (sel) dmSend("play", sel, +b.dataset.end); }));
    const rp = $("#round-pop");
    if (rp) rp.onclick = () => { S.dmRoundShow = null; renderDomino(); };
    if (roundPop) setTimeout(() => { if (S.dmRoundShow && Date.now() - S.dmRoundShow.t >= 4200 && S.room && S.room.game === "domino") { S.dmRoundShow = null; renderDomino(); } }, 4300);

    const tapTile = (k) => {
      if (!myTurn) { haptic("rigid"); return; }
      if (st.can_draw) { toast(T("dm_must_draw")); return; }
      if (!playable.has(k)) { haptic("rigid"); toast(T("dm_cant")); return; }
      const ends = [...new Set(legal.filter((m) => m[0] === k).map((m) => m[1]))];
      if (S.dmSel === k && ends.length === 1) return dmSend("play", k, ends[0]); // ikkinchi bosish: qo'yadi
      S.dmSel = S.dmSel === k && ends.length > 1 ? null : k;
      haptic(); sfx("tap"); renderDomino();
    };
    dmBindDrag(tapTile, legal, myTurn);
    const again = $("#again");
    if (again) again.onclick = async () => {
      await Ads.show("before_game");
      if (r.vs_bot) {
        try { const room = await api("/rooms", { method: "POST", body: { game: "domino", vs_bot: true, level: r.level, rules: st.rules } }); openRoom(room); }
        catch (e) { toast(e.message); }
      } else { closeRoom(); S.create.game = "domino"; S.create.vs_bot = false; S.create.fmt = r.fmt; S.rulesBy.domino = { ...st.rules }; S.tab = "create"; render(); }
    };
    const shr = $("#share-res");
    if (shr) shr.onclick = () => shareResult(r);
    const home = $("#to-home");
    if (home) home.onclick = () => { Ads.show("after_game"); setTab("home"); };
    const look = $("#look");
    if (look) look.onclick = () => { S.dmHideResult = true; renderDomino(); };
  }

  // bosish va sudrab qo'yish
  function dmBindDrag(tapTile, legal, myTurn) {
    view.querySelectorAll(".dmhand [data-tile]").forEach((el) => {
      el.onpointerdown = (e) => {
        const k = el.dataset.tile;
        const sx = e.clientX, sy = e.clientY;
        let ghost = null;
        const ends = [...new Set(legal.filter((m) => m[0] === k).map((m) => m[1]))];
        const move = (ev) => {
          if (!myTurn || !ends.length) return;
          const dx = ev.clientX - sx, dy = ev.clientY - sy;
          if (!ghost && Math.hypot(dx, dy) > 10) {
            if (S.dmSel !== k) { S.dmSel = k; renderDomino(); }
            ghost = el.cloneNode(true);
            ghost.classList.add("dragging");
            document.body.appendChild(ghost);
          }
          if (ghost) {
            ghost.style.left = ev.clientX - 22 + "px"; ghost.style.top = ev.clientY - 44 + "px";
            const over = document.elementFromPoint(ev.clientX, ev.clientY);
            view.querySelectorAll(".dt.ghost").forEach((g) => g.classList.toggle("hot", !!(over && over.closest && over.closest(".dt.ghost") === g)));
          }
        };
        const up = (ev) => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
          if (!ghost) return tapTile(k);
          ghost.remove();
          const over = document.elementFromPoint(ev.clientX, ev.clientY);
          const slot = over && over.closest && over.closest("[data-end]");
          const onBoard = over && over.closest && over.closest("#dm-board");
          if (slot) return dmSend("play", k, +slot.dataset.end);
          if (onBoard && ends.length === 1) return dmSend("play", k, ends[0]);
          renderDomino();
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      };
    });
    view.querySelectorAll("#dm-board .dt.ghost").forEach((g) => (g.onclick = () => { if (S.dmSel) dmSend("play", S.dmSel, +g.dataset.end); }));
  }

  function dmRoundPop(r, lr) {
    const st = r.state;
    const mySide = st.teams[r.seat];
    const title = lr.winner == null ? T("dm_round_draw") : lr.winner === mySide ? T("dm_round_won") : T("dm_round_lost");
    const why = lr.reason === "blocked" ? T("dm_fish") : T("dm_domino_by", { name: esc(lr.seat === r.seat ? T("you") : seatName(r, lr.seat)) });
    return `<div class="dmround" id="round-pop"><div class="k">${T("dm_round_end", { n: lr.no })}</div><b>${title}</b>
      <div class="small muted">${why}${lr.points ? ` · +${lr.points}` : ""}</div>
      <div class="num" style="font-size:20px;font-weight:800;margin-top:4px">${lr.scores[mySide]} : ${lr.scores[1 - mySide]}</div></div>`;
  }

  function dominoResult(r) {
    const st = r.state;
    const res = r.result || {};
    const mySide = st.teams[r.seat];
    const draw = st.match_winner == null;
    const won = !draw && st.match_winner === mySide;
    const title = draw ? T("dm_draw_res") : won ? T("dm_win") : T("dm_lose");
    let sub = "";
    if (res.resigned != null) sub = String(res.resigned) === String(r.seat) ? (res.timeout ? T("t_timeout_you") : T("you_resigned")) : (res.timeout ? T("t_timeout_opp") : T("opp_resigned"));
    else if (st.last_round) sub = st.last_round.reason === "blocked" ? T("dm_fish") : T("dm_domino_by", { name: esc(st.last_round.seat === r.seat ? T("you") : seatName(r, st.last_round.seat)) });
    const mine = (res.players || []).find((p) => p.user_id && S.me && p.user_id === S.me.id);
    const delta = mine && !r.vs_bot && mine.rating_delta ? T("rating_delta", { d: (mine.rating_delta > 0 ? "+" : "") + mine.rating_delta }) : "";
    const left = st.hands_left || {};
    const rows = Array.from({ length: st.n }, (_, seat) => {
      const h = left[seat] || left[String(seat)] || [];
      const pip = h.reduce((s, k) => s + tParse(k)[0] + tParse(k)[1], 0);
      return `<div style="padding:7px 0;border-bottom:1px solid var(--line)"><div class="row">
        <span class="grow ell" style="text-align:left">${seat === r.seat ? `<b>${T("you")}</b>` : esc(seatName(r, seat))}${st.n === 4 ? ` <span class="muted small">· ${st.teams[seat] === mySide ? T("dm_us") : T("dm_them")}</span>` : ""}</span>
        <span class="small muted">${h.length ? T("dm_pips", { n: pip }) : "✓"}</span></div>
        ${h.length ? `<div class="dmmini" style="--s:9px">${h.map((k) => { const [a, b] = tParse(k); return tileHtml(a, b, false); }).join("")}</div>` : ""}</div>`;
    }).join("");
    return `<div class="overlay"><div class="card"><div class="emoji">${draw ? "🤝" : won ? "🏆" : "😔"}</div><h2>${title}</h2>
      <div class="muted">${sub}</div>
      <div class="num" style="font-size:28px;font-weight:800;margin-top:8px">${st.scores[mySide]} : ${st.scores[1 - mySide]}</div>
      ${delta ? `<div style="font-weight:800;margin-top:4px">${delta}</div>` : ""}
      <div style="margin-top:10px">${rows}</div>
      <div class="stack" style="margin-top:18px"><button class="btn" id="again">${T("again")}</button>
      <button class="btn secondary" id="share-res">${T("dm_share")}</button>
      <button class="btn secondary" id="look">${T("dm_look")}</button>
      <button class="btn secondary" id="to-home">${T("home")}</button></div></div></div>`;
  }

  function shareResult(r) {
    const st = r.state;
    const mySide = st.teams[r.seat];
    const draw = st.match_winner == null;
    const won = !draw && st.match_winner === mySide;
    const link = S.botUsername ? `https://t.me/${S.botUsername}` : location.origin;
    const text = T(draw ? "dm_share_draw" : won ? "dm_share_win" : "dm_share_lose", { a: st.scores[mySide], b: st.scores[1 - mySide], g: T("g_" + r.game) });
    const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`;
    if (tg && tg.openTelegramLink) tg.openTelegramLink(url); else window.open(url, "_blank");
  }
  setInterval(() => {
    const c = document.getElementById("dm-clock");
    const r = S.room;
    if (!c || !r || !r.state || r.status !== "playing") return;
    const el = Math.max(0, Math.floor((Date.now() - r.state.started) / 1000));
    c.textContent = `${Math.floor(el / 60)}:${String(el % 60).padStart(2, "0")}`;
  }, 1000);

  // ---------------- 108 ----------------
  function onK108Update(room) {
    const prev = S.room;
    const ps = prev && prev.state;
    const st = room.state;
    S.room = room;
    if (st && ps) {
      if (ps.move_count !== st.move_count) {
        const ev = st.last_event || {};
        sfx(ev.type === "take" ? "take" : "card"); haptic("light");
      }
      if (st.round > ps.round && st.last_round) S.roundModal = st.last_round;
      if (ps.turn !== st.turn) S.suitPick = null;
    }
    if (prev && prev.status !== "finished" && room.status === "finished") {
      const won = st && st.winners.includes(room.seat);
      sfx(won ? "win" : "lose");
      try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred(won ? "success" : "error"); } catch (e) {}
    }
    render();
  }

  function renderK108() {
    const r = S.room;
    if (r.status === "waiting") return renderBura();
    const st = r.state;
    const online = new Set(r.online || []);
    const me = r.seat;
    const n = st.hand_counts.length;
    const myTurn = r.status === "playing" && st.turn === me;
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">108 <span class="muted small">· ${r.vs_bot ? T("vs_bot_short") : T("f_" + r.fmt)}</span></div>
        <div class="small muted">${r.code}</div></div>
      ${!r.vs_bot && r.status !== "finished" ? `<button class="icon-btn" id="share">📨</button>` : ""}${soundBtn()}</div>`;

    const score = `<div class="score-board wrap">${Array.from({ length: n }, (_, seat) => {
      const sc = st.scores[seat];
      const pct = Math.min(100, Math.round((sc / 108) * 100));
      const out = !st.alive[seat];
      return `<div class="sb ${seat === me ? "mine" : ""} ${out ? "out" : ""}"><div class="sb-name">${esc(seatName(r, seat))}</div>
        <div class="sb-num">${sc}<span class="muted small">/108</span></div><div class="bar ${pct > 80 ? "hot" : ""}"><i style="width:${pct}%"></i></div></div>`;
    }).join("")}</div>`;

    const others = [];
    for (let i = 1; i < n; i++) others.push((me + i) % n);
    const opp = `<div class="opp-row">${others.map((seat) => {
      const p = seatPlayer(r, seat) || {};
      const turn = r.status === "playing" && st.turn === seat;
      const out = !st.alive[seat] || !st.in_round[seat];
      return `<div class="opp ${turn ? "turn" : ""} ${out ? "out" : ""}">
        ${avatarHtml(p.name, p.photo_url, "", p.is_bot)}
        <div class="opp-name">${esc(p.name || "?")}${!p.is_bot && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
        <div class="opp-cards">${Array.from({ length: Math.min(st.hand_counts[seat], 8) }, () => cardHtml("XX", "xs")).join("")}</div>
        <div class="small muted">${!st.alive[seat] ? T("k_out") : T("cards_n", { n: st.hand_counts[seat] })}</div></div>`;
    }).join("")}</div>`;

    const ev = st.last_event;
    let evText = "";
    if (ev) {
      const who = esc(seatName(r, ev.seat));
      if (ev.type === "take") evText = `${who}: +${ev.n} 🂠`;
      else if (ev.type === "draw") evText = `${who}: ${T("act_draw").toLowerCase()}`;
    }
    const red = (su) => (su === "H" || su === "D" ? "red-t" : "");
    const center = `<div class="felt k108">
      <div class="deck-box"><div class="deck">${cardHtml("XX", "sm deck-back")}</div><div class="small muted">${T("deck", { n: st.deck_left })}</div></div>
      <div class="pile">${cardHtml(st.top, "")}</div>
      <div class="k-info">
        <div class="small muted">${T("k_suit_now")}</div><div class="suit-big ${red(st.suit)}">${SUIT[st.suit]}</div>
        <div class="dir">${st.direction === 1 ? "↻" : "↺"}</div>
        ${st.pending ? `<div class="pen-badge">${T("k_pen_info", { n: st.pending.count })}</div>` : ""}
        <div class="small muted">${evText}</div>
      </div></div>`;

    let status = "";
    if (r.status === "playing") {
      if (myTurn) {
        if (st.phase === "penalty") status = T("k_st_pen", { n: st.pending.count });
        else if (st.drawn) status = T("k_st_drawn");
        else if (st.can_draw) status = T("k_st_draw");
        else if (st.phase === "cover") status = T("k_st_cover");
        else status = T("k_st_play");
      } else if (!st.alive[me]) {
        status = T("k_out");
      } else {
        status = T("st_wait", { name: esc(seatName(r, st.turn)) });
      }
    }

    const playable = new Set(myTurn ? st.playable || [] : []);
    const hand = `<div class="hand k ${myTurn ? "active" : ""}">${st.hand.map((c) =>
      cardHtml(c, `${playable.has(c) ? "can" : myTurn ? "dim" : ""} ${S.suitPick === c ? "sel" : ""} ${st.drawn === c ? "glow" : ""}`, `data-card="${c}"`)).join("")}</div>`;

    let actions = "";
    if (myTurn) {
      if (S.suitPick) {
        actions = `<div class="suit-pick"><div class="small muted" style="width:100%;text-align:center">${T("choose_suit")}</div>
          ${["S", "H", "D", "C"].map((su) => `<button class="btn secondary suit-btn ${red(su)}" data-suit="${su}">${SUIT[su]}</button>`).join("")}</div>`;
      } else if (st.phase === "penalty") {
        actions = `<button class="btn" data-k="take">${T("act_take", { n: st.pending.count })}</button>`;
      } else if (st.drawn) {
        actions = `<button class="btn secondary" data-k="pass">${T("act_pass")}</button>`;
      } else if (st.can_draw) {
        actions = `<button class="btn" data-k="draw">${T("act_draw")}</button>`;
      }
    }

    view.innerHTML = head + score + opp + center +
      `<div class="status-line">${status}</div>` +
      `<div class="row small muted" style="justify-content:space-between;margin:2px 4px 6px"><span>${T("k_pts", { n: st.hand.reduce((a, c) => a + kPts(c, st.rules), 0) })}</span><span>${T("round_n", { n: st.round })}</span></div>` +
      hand + `<div class="actions">${actions}</div>` +
      (r.status === "playing" && st.alive[me] ? `<button class="btn danger" id="resign" style="margin-top:12px">${T("resign")}</button>` : "") +
      (S.roundModal && r.status === "playing" ? k108RoundModal(r, S.roundModal) : "") +
      (r.status === "finished" ? k108Result(r) : "");

    const send = (kind, card, suit) => {
      if (!S.ws) return;
      S.ws.send(JSON.stringify({ type: "card", kind, cards: card ? [card] : [], suit: suit || null }));
      S.suitPick = null; haptic("medium");
    };
    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    view.querySelectorAll("[data-card]").forEach((el) => (el.onclick = () => {
      const c = el.dataset.card;
      if (!playable.has(c)) { if (myTurn) haptic("rigid"); return; }
      if (c[0] === "Q" && !st.pending) { S.suitPick = S.suitPick === c ? null : c; renderK108(); return; }
      send("play", c);
    }));
    view.querySelectorAll("[data-suit]").forEach((b) => (b.onclick = () => send("play", S.suitPick, b.dataset.suit)));
    view.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => send(b.dataset.k)));
    const rs = $("#resign");
    if (rs) rs.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("resign_q"), doIt); else doIt(confirm(T("resign_q")));
    };
    const rok = $("#round-ok");
    if (rok) rok.onclick = () => { S.roundModal = null; renderK108(); };
    const again = $("#again");
    if (again) again.onclick = async () => {
      if (r.vs_bot) {
        try { const room = await api("/rooms", { method: "POST", body: { game: "k108", vs_bot: true, level: r.level, rules: st.rules } }); openRoom(room); }
        catch (e) { toast(e.message); }
      } else { closeRoom(); S.create.game = "k108"; S.create.vs_bot = false; S.create.fmt = r.fmt; S.tab = "create"; render(); }
    };
    const home = $("#to-home");
    if (home) home.onclick = () => setTab("home");
  }

  function kPts(c, rules) {
    const v = { 6: 6, 7: 7, 8: 8, 9: 9, T: 10, J: 2, Q: 3, K: 4, A: 11 }[c[0]];
    if (c[0] === "9" && rules.nine_zero) return 0;
    if (rules.only_high && "6789".includes(c[0])) return 0;
    return v;
  }

  function k108RoundModal(r, lr) {
    const n = lr.scores.length;
    const evs = lr.events || {};
    const rows = Array.from({ length: n }, (_, seat) => {
      const ev = evs[seat] || evs[String(seat)];
      const evTxt = ev === "zero" ? ` <span class="pill ok">${T("k_zero")}</span>` : ev === "out" ? ` <span class="pill warn">${T("k_out")}</span>` : ev === "exact" ? ` <span class="pill ok">${T("k_exact_ev")}</span>` : "";
      const hand = (lr.hands && (lr.hands[seat] || lr.hands[String(seat)])) || [];
      return `<div style="padding:6px 0;border-bottom:1px solid var(--line)"><div class="row">
        <span class="grow" style="text-align:left">${esc(seatName(r, seat))}${seat === lr.first_out ? " 🏁" : ""}${evTxt}</span>
        <span class="muted">+${lr.added[seat]}</span><b style="min-width:44px;text-align:right">${lr.scores[seat]}</b></div>
        ${hand.length ? `<div class="play-cards" style="margin-top:4px">${hand.map((c) => cardHtml(c, "xs")).join("")}</div>` : ""}</div>`;
    }).join("");
    return `<div class="overlay"><div class="card"><div class="emoji">🃏</div><h2>${T("round_res", { n: lr.round })}</h2>
      <div style="margin-top:10px">${rows}</div>
      <button class="btn" id="round-ok" style="margin-top:16px">OK</button></div></div>`;
  }

  function k108Result(r) {
    const st = r.state;
    const res = r.result || {};
    const won = (res.winners || st.winners || []).includes(r.seat);
    let sub = "";
    if (res.resigned != null && String(res.resigned) === String(r.seat)) sub = ((r.result || {}).timeout ? T("t_timeout_you") : T("you_resigned"));
    const mine = (res.players || []).find((p) => p.user_id && S.me && p.user_id === S.me.id);
    const delta = mine && !r.vs_bot && mine.rating_delta ? T("rating_delta", { d: (mine.rating_delta > 0 ? "+" : "") + mine.rating_delta }) : "";
    const table = st.scores.map((sc, seat) => `<div class="row small" style="padding:4px 0"><span class="grow" style="text-align:left">${(res.winners || []).includes(seat) ? "🏆 " : ""}${esc(seatName(r, seat))}</span>
      <b>${sc}</b></div>`).join("");
    return `<div class="overlay"><div class="card"><div class="emoji">${won ? "🏆" : "😔"}</div><h2>${won ? T("you_won") : T("you_lost")}</h2>
      <div class="muted">${sub}</div>${delta ? `<div style="font-weight:800;margin-top:6px">${delta}</div>` : ""}
      <div style="margin-top:12px">${table}</div>
      <div class="stack" style="margin-top:18px"><button class="btn" id="again">${T("again")}</button>
      <button class="btn secondary" id="to-home">${T("home")}</button></div></div></div>`;
  }

  // ---------------- Shaxmat ----------------
  const TCS = ["none", "1+0", "3+2", "5+0", "10+0", "15+10"];
  const CFILES = "abcdefgh";
  const csq = (i) => CFILES[i % 8] + (8 - Math.floor(i / 8));
  const cidx = (n) => (8 - +n[1]) * 8 + CFILES.indexOf(n[0]);
  const isWhite = (p) => p !== "." && p === p.toUpperCase();
  const pieceImg = (p) => `/static/pieces/${isWhite(p) ? "w" : "b"}${p.toUpperCase()}.svg`;
  const PVAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  function chessApply(board, uci) {
    const b = board.split("");
    const f = cidx(uci.slice(0, 2)), t = cidx(uci.slice(2, 4)), pr = uci[4];
    const p = b[f], white = isWhite(p);
    if (p.toLowerCase() === "p" && f % 8 !== t % 8 && b[t] === ".") b[white ? t + 8 : t - 8] = "."; // o'tib urish
    if (p.toLowerCase() === "k" && Math.abs(t - f) === 2) {
      const rf = t > f ? f + 3 : f - 4, rt = t > f ? f + 1 : f - 1;
      b[rt] = b[rf]; b[rf] = ".";
    }
    b[t] = pr ? (white ? pr.toUpperCase() : pr) : p; b[f] = ".";
    return b.join("");
  }

  function fmtClock(ms) {
    ms = Math.max(0, ms);
    if (ms < 10000) return "0:0" + (ms / 1000).toFixed(1);
    const s = Math.ceil(ms / 1000), m = Math.floor(s / 60);
    return m + ":" + String(s % 60).padStart(2, "0");
  }
  function clockLeft(st, color) {
    const c = st.clock;
    if (!c) return null;
    let v = c[color];
    if (c.running === color && !S.cPending) v -= performance.now() - (S.clockAt || performance.now());
    return v;
  }
  function tickClocks() {
    const r = S.room;
    if (!r || r.game !== "chess" || !r.state || !r.state.clock) return;
    document.querySelectorAll("[data-clock]").forEach((el) => {
      const col = el.dataset.clock, left = clockLeft(r.state, col);
      el.textContent = fmtClock(left);
      el.classList.toggle("low", left < 20000);
    });
  }

  function sanHtml(san, color) {
    const m = san.match(/^([KQRBN])(.*)$/);
    let out = m ? `<img class="fig" src="/static/pieces/${color}${m[1]}.svg" alt="${m[1]}">${esc(m[2])}` : esc(san);
    out = out.replace(/=([QRBN])/, (_, q) => `=<img class="fig" src="/static/pieces/${color}${q}.svg" alt="${q}">`);
    return out;
  }

  function onChessUpdate(room) {
    const prev = S.room && S.room.code === room.code ? S.room : null;
    const pst = prev && prev.state;
    const st = room.state;
    const firstOpen = !prev;
    S.room = room;
    S.cPending = null;
    if (st && (!pst || pst.move_count !== st.move_count)) {
      S.cSel = null; S.cView = null; S.promo = null;
      if (pst && st.move_count > pst.move_count) {
        const last = st.ucis[st.ucis.length - 1];
        const san = st.sans[st.sans.length - 1] || "";
        const pieces = (b) => b.replace(/\./g, "").length;
        const capture = pieces(st.boards[st.boards.length - 1]) < pieces(st.boards[st.boards.length - 2]);
        if (S.cDragged !== last && S.cMine !== last) S.cAnim = last; // o'z yurishim allaqachon ko'rsatilgan
        if (S.cMine === last && /[+#]/.test(san)) sfx("check");
        if (S.cMine !== last) {
          if (/[+#]/.test(san)) { sfx("check"); haptic("heavy"); }
          else if (capture) { sfx("capture"); haptic("medium"); }
          else { sfx("move"); haptic(); }
        }
      }
      S.cDragged = null; S.cMine = null;
    }
    if (st && pst && st.draw_note && JSON.stringify(pst.draw_note) !== JSON.stringify(st.draw_note) && st.draw_note.declined_by !== room.you) toast(T("c_draw_declined"));
    if (st && pst && st.draw_offer && st.draw_offer !== room.you && pst.draw_offer !== st.draw_offer) { sfx("notify"); haptic("medium"); }
    if (prev && prev.status !== "finished" && room.status === "finished") {
      S.cHideResult = false;
      const won = st && st.winner === room.you;
      setTimeout(() => sfx(st.winner === "draw" ? "draw" : won ? "win" : "lose"), 250);
      try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred(won ? "success" : st.winner === "draw" ? "warning" : "error"); } catch (e) {}
    }
    if (firstOpen) S.cHideResult = false;
    S.clockAt = performance.now();
    render();
  }

  function chessSend(uci) {
    const st = S.room.state;
    S.ws && S.ws.send(JSON.stringify({ type: "chess", move: uci }));
    const capture = st.board[cidx(uci.slice(2, 4))] !== "." || (st.board[cidx(uci.slice(0, 2))].toLowerCase() === "p" && uci[0] !== uci[2]);
    S.cPending = { uci, board: chessApply(st.board, uci) };
    S.cMine = uci;
    if (S.cDragged !== uci) S.cAnim = uci; // bosib yurilganda bir marta silliq siljiydi
    S.cSel = null; S.promo = null;
    sfx(capture ? "capture" : "move"); haptic();
    renderChess();
  }

  function chessTry(from, to, dragged) {
    const st = S.room.state;
    const cands = st.moves.filter((m) => m.slice(0, 2) === csq(from) && m.slice(2, 4) === csq(to));
    if (!cands.length) return false;
    if (cands.length > 1) { S.promo = { from, to }; S.cSel = from; renderChess(); return true; }
    if (dragged) S.cDragged = cands[0];
    chessSend(cands[0]);
    return true;
  }

  function chessBar(r, p, color, st) {
    const online = new Set(r.online || []);
    if (!p) return `<div class="player-bar c-bar"><span class="avatar" style="background:var(--line)">?</span><span class="grow muted">${T("wait_opponent")}…</span></div>`;
    const isMe = p.color === r.you;
    const turn = r.status === "playing" && st.turn === color && !S.cPending;
    const caps = (st.captured[color] || []).slice().sort((a, b) => PVAL[b.toLowerCase()] - PVAL[a.toLowerCase()]);
    const adv = color === "w" ? st.material : -st.material;
    const left = clockLeft(st, color);
    return `<div class="player-bar c-bar ${turn ? "turn" : ""}">${avatarHtml(p.name, p.photo_url, "", p.is_bot)}
      <div class="grow"><div class="pname">${isMe ? T("you") : esc(p.name)}${!p.is_bot && !isMe && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
        <div class="capt">${caps.map((c) => `<img src="${pieceImg(c)}" alt="">`).join("")}${adv > 0 ? `<b>+${adv}</b>` : ""}</div></div>
      ${st.clock ? `<div class="clock ${st.clock.running === color && !S.cPending ? "run" : ""} ${left < 20000 ? "low" : ""}" data-clock="${color}">${fmtClock(left)}</div>` : ""}</div>`;
  }

  function chessWaiting(r, head) {
    view.innerHTML = head + `<div class="card waiting-box">
      <div class="c-wait-kings"><img src="/static/pieces/wK.svg"><img src="/static/pieces/bK.svg"></div>
      <h2 style="margin:6px 0">${T("wait_opponent")}</h2>
      <div class="muted">${T("share_code")}</div>
      <div class="big-code">${r.code}</div>
      <div class="muted small" style="margin:-6px 0 14px">${T("tc_" + (r.rules.time || "none"))} · ${T("c_" + (r.you || "w"))}</div>
      <div class="stack"><button class="btn" id="invite">${T("invite")}</button>
        <button class="btn secondary" id="copy">${T("copy")}</button></div></div>
      <div style="height:14px"></div><button class="btn danger" id="close-room">${T("del_room")}</button>`;
    $("#back").onclick = goBack;
    $("#invite").onclick = shareRoom;
    $("#share") && ($("#share").onclick = shareRoom);
    $("#copy").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(r.code); toast(T("copied")); };
    $("#close-room").onclick = async () => { try { await api("/rooms/" + r.code, { method: "DELETE" }); goBack(); } catch (e) { toast(e.message); } };
  }

  function chessReason(r) {
    const st = r.state, res = r.result || {};
    const w = st.winner, won = w === r.you;
    if (st.reason === "resign") return res.resigned === r.you || (w !== r.you && w !== "draw") ? ((r.result || {}).timeout ? T("t_timeout_you") : T("you_resigned")) : ((r.result || {}).timeout ? T("t_timeout_opp") : T("opp_resigned"));
    if (st.reason === "mate") return T(won ? "c_mate_win" : "c_mate_loss");
    if (st.reason === "timeout") return T(won ? "c_timeout_win" : "c_timeout_loss");
    return T("c_r_" + st.reason);
  }
  function chessTitle(r) {
    const w = r.state.winner;
    if (w === "draw") return ["🤝", T("draw_res")];
    return w === r.you ? ["🏆", T("you_won")] : ["😔", T("you_lost")];
  }
  function chessDelta(r) {
    const mine = ((r.result || {}).players || []).find((p) => S.me && p.user_id === S.me.id);
    return mine && !r.vs_bot && mine.rating_delta ? T("rating_delta", { d: (mine.rating_delta > 0 ? "+" : "") + mine.rating_delta }) : "";
  }

  function renderChess() {
    const r = S.room, st = r.state;
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">${T("g_chess")} <span class="muted small">· ${r.vs_bot ? T("vs_bot_short") + " · " + T(r.level) : T("tc_" + (r.rules.time || "none"))}</span></div>
        <div class="small muted">${r.code}${r.vs_bot && r.rules.time !== "none" ? " · " + T("tc_" + r.rules.time) : ""}</div></div>
      ${!r.vs_bot && r.status !== "finished" ? `<button class="icon-btn" id="share">📨</button>` : ""}${soundBtn()}</div>`;
    if (r.status === "waiting" || !st) return chessWaiting(r, head);
    try { tg && tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } catch (e) {}

    const you = r.you || "w";
    const flip = you === "b";
    const me = r.players.find((p) => p.color === you);
    const opp = r.players.find((p) => p.color !== you);
    const oppColor = you === "w" ? "b" : "w";
    const total = st.boards.length - 1;
    const live = S.cView === null || S.cView >= total;
    const ply = live ? total : S.cView;
    let board = st.boards[ply], last = ply > 0 ? st.ucis[ply - 1] : null;
    if (live && S.cPending) { board = S.cPending.board; last = S.cPending.uci; }
    const myTurn = live && !S.cPending && r.status === "playing" && st.turn === you;
    const moves = myTurn ? st.moves : [];
    const sel = myTurn ? S.cSel : null;
    const targets = new Set(sel !== null && sel !== undefined ? moves.filter((m) => m.slice(0, 2) === csq(sel)).map((m) => cidx(m.slice(2, 4))) : []);
    const lastSq = new Set(last ? [cidx(last.slice(0, 2)), cidx(last.slice(2, 4))] : []);
    let checkSq = -1;
    if (live && !S.cPending) { if (st.check) checkSq = cidx(st.check); }
    else if (ply > 0 && /[+#]/.test(st.sans[ply - 1] || "")) checkSq = board.indexOf(ply % 2 === 0 ? "K" : "k");

    let cells = "";
    for (let i = 0; i < 64; i++) {
      const idx = flip ? 63 - i : i;
      const row = Math.floor(idx / 8), col = idx % 8;
      const light = (row + col) % 2 === 0;
      const p = board[idx];
      const cls = ["sq", light ? "l" : "d"];
      if (lastSq.has(idx)) cls.push("last");
      if (idx === sel) cls.push("sel");
      if (idx === checkSq) cls.push("check");
      if (targets.has(idx)) cls.push(p !== "." || (board[sel] || "").toLowerCase() === "p" && col !== sel % 8 ? "cap" : "dot");
      const coordR = i % 8 === 0 ? `<i class="co r">${8 - row}</i>` : "";
      const coordF = i >= 56 ? `<i class="co f">${CFILES[col]}</i>` : "";
      cells += `<div class="${cls.join(" ")}" data-i="${idx}">${coordR}${coordF}${p !== "." ? `<img class="pz" src="${pieceImg(p)}" alt="" draggable="false">` : ""}</div>`;
    }

    // holat qatori
    let status = "";
    if (r.status === "playing") {
      if (!live) status = `${T("c_hist", { n: ply })} <button class="link-btn" id="to-live">${T("c_live")}</button>`;
      else if (S.cPending) status = T("c_opp_think", { name: esc(opp ? opp.name : "") });
      else if (st.turn === you) status = `<span class="${st.check ? "warn-t" : ""}">${T(st.check ? "c_you_check" : "turn_you")}</span>`;
      else status = T("c_opp_think", { name: esc(opp ? opp.name : "") });
    } else if (r.status === "finished") {
      status = live ? `<b>${chessTitle(r)[1]}</b>` : `${T("c_hist", { n: ply })} <button class="link-btn" id="to-live">${T("c_live")}</button>`;
    }
    const hint = r.status === "playing" && st.clock && !st.clock.running && st.move_count < 2 ? `<div class="hint c-hint">⏱ ${T("c_clock_hint")}</div>` : "";

    // yurishlar ro'yxati
    let mv = `<button class="mv ${ply === 0 ? "on" : ""}" data-ply="0">⌂</button>`;
    for (let i = 0; i < st.sans.length; i++) {
      if (i % 2 === 0) mv += `<span class="mn">${i / 2 + 1}.</span>`;
      mv += `<button class="mv ${ply === i + 1 ? "on" : ""}" data-ply="${i + 1}">${sanHtml(st.sans[i], i % 2 === 0 ? "w" : "b")}</button>`;
    }

    const offer = r.status === "playing" && st.draw_offer && st.draw_offer !== you ? `<div class="card c-offer"><div class="grow"><b>½ ${T("c_draw_got")}</b></div>
      <button class="btn small" id="draw-yes">${T("c_accept")}</button><button class="btn small secondary" id="draw-no">${T("c_decline")}</button></div>` : "";
    const sent = r.status === "playing" && st.draw_offer === you ? `<div class="hint c-hint">${T("c_draw_sent")}</div>` : "";

    let promo = "";
    if (S.promo) {
      const col = you;
      promo = `<div class="overlay" id="promo-ov"><div class="card"><h2 style="margin:0 0 14px">${T("c_promo")}</h2><div class="c-promo">
        ${["q", "r", "b", "n"].map((q) => `<button data-q="${q}"><img src="/static/pieces/${col}${q.toUpperCase()}.svg"><span>${T(q === "b" ? "c_b2" : "c_" + q)}</span></button>`).join("")}
        </div><button class="btn secondary" id="promo-x" style="margin-top:14px">${T("back")}</button></div></div>`;
    }

    let result = "";
    if (r.status === "finished") {
      const [emoji, title] = chessTitle(r), delta = chessDelta(r);
      const body = `<div class="muted">${chessReason(r)}</div>${delta ? `<div style="font-weight:800;margin-top:6px">${delta}</div>` : ""}`;
      if (!S.cHideResult) {
        result = `<div class="overlay"><div class="card"><div class="emoji">${emoji}</div><h2>${title}</h2>${body}
          <div class="muted small" style="margin-top:6px">${T("c_moves_n", { n: Math.ceil(st.move_count / 2) })}</div>
          <div class="stack" style="margin-top:18px"><button class="btn" id="again">${T("again")}</button>
          <button class="btn secondary" id="c-view">${T("c_view")}</button>
          <button class="btn secondary" id="to-home">${T("home")}</button></div></div></div>`;
      } else {
        result = `<div class="card c-final"><div class="row"><span style="font-size:30px">${emoji}</span><div class="grow"><b>${title}</b>${body}</div></div>
          <div class="row" style="margin-top:12px"><button class="btn" id="again">${T("again")}</button><button class="btn secondary" id="to-home">${T("home")}</button></div></div>`;
      }
    }

    view.innerHTML = head + chessBar(r, opp, oppColor, st) +
      `<div class="status-line">${status}</div>${offer}
      <div class="cboard-wrap"><div class="cboard" id="cboard">${cells}</div></div>` +
      chessBar(r, me, you, st) + hint + sent +
      `<div class="c-nav"><button class="icon-btn" data-nav="first">⏮</button><button class="icon-btn" data-nav="prev">◀</button>
        <div class="c-moves" id="cmoves">${mv}</div>
        <button class="icon-btn" data-nav="next">▶</button><button class="icon-btn" data-nav="last">⏭</button></div>` +
      (r.status === "playing" ? `<div class="row c-actions"><button class="btn secondary" id="draw" ${st.draw_offer ? "disabled" : ""}>${T("c_draw")}</button>
        <button class="btn danger" id="resign">🏳 ${T("resign")}</button></div>` : "") +
      result + promo;

    // yurishlar ro'yxatini faol yurishgacha aylantirish
    const ml = $("#cmoves"), on = ml && ml.querySelector(".mv.on");
    if (on) ml.scrollLeft = on.offsetLeft - ml.clientWidth / 2 + on.clientWidth / 2;

    // yurish animatsiyasi
    if (S.cAnim && live) {
      const a = S.cAnim; S.cAnim = null;
      const from = view.querySelector(`.sq[data-i="${cidx(a.slice(0, 2))}"]`), to = view.querySelector(`.sq[data-i="${cidx(a.slice(2, 4))}"]`);
      const img = to && to.querySelector(".pz");
      if (from && img) {
        const fr = from.getBoundingClientRect(), tr = to.getBoundingClientRect();
        img.style.transition = "none";
        img.style.transform = `translate(${fr.left - tr.left}px, ${fr.top - tr.top}px)`;
        img.getBoundingClientRect();
        img.style.transition = "transform .22s ease";
        img.style.transform = "";
      }
    }

    // soat
    clearInterval(S.clockTimer); S.clockTimer = null;
    if (st.clock && st.clock.running) S.clockTimer = setInterval(tickClocks, 200);

    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    const toLive = $("#to-live"); if (toLive) toLive.onclick = () => { S.cView = null; renderChess(); };
    view.querySelectorAll("[data-ply]").forEach((b) => (b.onclick = () => { S.cView = +b.dataset.ply; S.cSel = null; renderChess(); }));
    view.querySelectorAll("[data-nav]").forEach((b) => (b.onclick = () => {
      const n = b.dataset.nav;
      let v = live ? total : S.cView;
      v = n === "first" ? 0 : n === "prev" ? v - 1 : n === "next" ? v + 1 : total;
      v = Math.max(0, Math.min(total, v));
      S.cView = v >= total ? null : v; S.cSel = null; haptic(); renderChess();
    }));
    const dr = $("#draw");
    if (dr) dr.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "draw", action: "offer" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("c_draw_q"), doIt); else doIt(confirm(T("c_draw_q")));
    };
    const dy = $("#draw-yes"); if (dy) dy.onclick = () => S.ws && S.ws.send(JSON.stringify({ type: "draw", action: "accept" }));
    const dn = $("#draw-no"); if (dn) dn.onclick = () => S.ws && S.ws.send(JSON.stringify({ type: "draw", action: "decline" }));
    const rs = $("#resign");
    if (rs) rs.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("resign_q"), doIt); else doIt(confirm(T("resign_q")));
    };
    view.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => {
      const pr = S.promo; if (!pr) return;
      chessSend(csq(pr.from) + csq(pr.to) + b.dataset.q);
    }));
    const px = $("#promo-x"); if (px) px.onclick = () => { S.promo = null; renderChess(); };
    const cv = $("#c-view"); if (cv) cv.onclick = () => { S.cHideResult = true; renderChess(); };
    const again = $("#again");
    if (again) again.onclick = async () => {
      if (r.vs_bot) {
        try { const room = await api("/rooms", { method: "POST", body: { game: "chess", vs_bot: true, level: r.level, rules: r.rules } }); openRoom(room); }
        catch (e) { toast(e.message); }
      } else { closeRoom(); S.create.game = "chess"; S.create.vs_bot = false; S.tab = "create"; render(); }
    };
    const home = $("#to-home"); if (home) home.onclick = () => setTab("home");

    bindChessBoard(board, moves, you);
  }

  // bosish va sudrab yurish
  function bindChessBoard(board, moves, you) {
    const el = $("#cboard");
    if (!el || !moves.length) return;
    const own = (i) => board[i] !== "." && (isWhite(board[i]) ? "w" : "b") === you && moves.some((m) => m.slice(0, 2) === csq(i));
    el.onpointerdown = (e) => {
      const sqEl = e.target.closest(".sq");
      if (!sqEl) return;
      const i = +sqEl.dataset.i;
      if (S.cSel !== null && S.cSel !== undefined && S.cSel !== i && chessTry(S.cSel, i, false)) return;
      if (!own(i)) { if (S.cSel !== null) { S.cSel = null; renderChess(); } return; }
      e.preventDefault();
      const wasSel = S.cSel === i;
      if (!wasSel) { S.cSel = i; haptic(); renderChess(); }
      const img = $(`#cboard .sq[data-i="${i}"] .pz`);
      if (!img) return;
      const rect = img.getBoundingClientRect();
      const ghost = img.cloneNode();
      ghost.className = "pz ghost";
      ghost.style.width = rect.width * 1.15 + "px"; ghost.style.height = rect.height * 1.15 + "px";
      const sx = e.clientX, sy = e.clientY;
      let moved = false;
      const place = (x, y) => { ghost.style.left = x - rect.width * 0.575 + "px"; ghost.style.top = y - rect.height * 0.9 + "px"; };
      const onMove = (ev) => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        if (!moved) { moved = true; document.body.appendChild(ghost); const cur = $(`#cboard .sq[data-i="${i}"] .pz`); cur && cur.classList.add("lifted"); }
        place(ev.clientX, ev.clientY);
        document.querySelectorAll("#cboard .sq.hover").forEach((x) => x.classList.remove("hover"));
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        const usq = under && under.closest && under.closest("#cboard .sq");
        if (usq) usq.classList.add("hover");
      };
      const onUp = (ev) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        ghost.remove();
        if (!moved) { if (wasSel) { S.cSel = null; renderChess(); } return; }
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        const usq = under && under.closest && under.closest("#cboard .sq");
        if (usq && chessTry(i, +usq.dataset.i, true)) return;
        renderChess();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    };
  }

  function shareRoom() {
    const r = S.room;
    if (!r) return;
    const link = S.botUsername ? `https://t.me/${S.botUsername}?start=room_${r.code}` : location.origin + "/?room=" + r.code;
    const text = T("share_text", { c: r.code, g: T("g_" + r.game) });
    const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`;
    if (tg && tg.openTelegramLink) tg.openTelegramLink(url); else window.open(url, "_blank");
  }

  // ---------------- ishga tushirish ----------------
  document.querySelectorAll("#tabbar button").forEach((b) => (b.onclick = () => setTab(b.dataset.tab)));

  function splashDone() {
    const sp = $("#splash");
    const wait = Math.max(0, 550 - (Date.now() - BOOT_T));
    setTimeout(() => { sp.classList.add("hide"); setTimeout(() => sp.remove(), 400); }, wait);
  }
  function splashErr(text) {
    const er = $("#splash-err");
    $("#splash .load").style.display = "none";
    er.hidden = false; er.innerHTML = `${esc(text)}<div style="margin-top:14px"><button class="btn small" onclick="location.reload()">${T("net_retry")}</button></div>`;
  }
  const BOOT_T = Date.now();

  async function boot() {
    applyTheme();
    try { tg && tg.expand && tg.expand(); } catch (e) {}
    if (!initData()) {
      view.innerHTML = `<div class="card empty" style="margin-top:40px">📱 ${T("open_in_tg")}</div>`;
      $("#tabbar").style.display = "none";
      splashDone();
      return;
    }
    let me = null;
    for (let i = 0; i < 3 && !me; i++) {
      try { me = await api("/me"); }
      catch (e) { if (/auth|Telegram/i.test(e.message)) { splashErr(e.message); return; } await new Promise((r) => setTimeout(r, 800 * (i + 1))); }
    }
    if (!me) { splashErr(T("load_err")); return; }
    try {
      S.me = me.user; S.record = me.record; S.botUsername = me.bot_username;
      if (!localStorage.getItem("lang") && me.user.lang) S.lang = me.user.lang;
      const av = $("#tab-avatar");
      if (S.me.photo_url) av.innerHTML = `<img src="${esc(S.me.photo_url)}" alt="">`;
      else av.textContent = (S.me.first_name || "?")[0].toUpperCase();
      api("/lobby").then((l) => { S.lobby = l; }).catch(() => {});
    } catch (e) { toast(e.message); }
    splashDone();
    const params = new URLSearchParams(location.search);
    const start = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || params.get("room") || "";
    const code = start.replace(/^room_/, "").toUpperCase();
    setTab("home");
    refreshBadge();
    if (code) joinRoom(code);
  }
  setInterval(() => { if (S.tab === "home" && !S.room && !document.hidden) loadHomeData(); }, 15000);
  boot();
})();
