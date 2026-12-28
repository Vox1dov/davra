/* Davra Mini App */
(() => {
  "use strict";

  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg) { tg.ready(); tg.expand(); }

  // ---------------- to'liq ekran (Telegram 8.0+, faqat telefonda) ----------------
  const MOBILE_TG = !!(tg && /^(ios|android|android_x)$/.test(tg.platform || ""));
  function applyInsets() {
    const r = document.documentElement.style;
    let t = 0, b = 0, l = 0, rt = 0;
    if (tg && tg.isFullscreen) {
      const a = tg.safeAreaInset || {}, c = tg.contentSafeAreaInset || {};
      t = (a.top || 0) + (c.top || 0); b = (a.bottom || 0) + (c.bottom || 0);
      l = (a.left || 0) + (c.left || 0); rt = (a.right || 0) + (c.right || 0);
    }
    r.setProperty("--st", t + "px"); r.setProperty("--sb", b + "px");
    r.setProperty("--sl", l + "px"); r.setProperty("--sr", rt + "px");
    document.documentElement.classList.toggle("fs", !!(tg && tg.isFullscreen));
  }
  if (tg) {
    try {
      ["fullscreenChanged", "safeAreaChanged", "contentSafeAreaChanged", "viewportChanged"].forEach((e) => tg.onEvent(e, () => {
        applyInsets(); window.dispatchEvent(new Event("resize"));
      }));
      if (MOBILE_TG && tg.requestFullscreen && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0") && !tg.isFullscreen) tg.requestFullscreen();
    } catch (e) {}
  }
  applyInsets();

  // ---------------- tarjimalar ----------------
  const I18N = {
    uz: {
      gf_t: "Kunlik sovg'alar", gf_sub: "Bonus, vazifalar va g'ildirak kutyapti", gf_none: "Vazifalarni bajaring, tangacha yig'ing", gf_open: "Ochish", gf_got: "+{n} tangacha", gf_take: "+{n} olish", gf_more: "Yana qanday yig'iladi",
      gf_online: "Online raqibni yutish", gf_online_n: "Bugun {n}/{m}", gf_jq: "Jumboq yechish", gf_ref: "Do'st taklif qilish", gf_ref_n: "Do'stingiz birinchi o'yinini tugatganda", gf_share: "DAVRA'da birga o'ynaymiz! 11 ta o'yin, bepul 👇",
      wh_t: "Omad g'ildiragi", wh_free: "{n} ta bepul", wh_go: "Aylantirish", wh_later: "Keyinroq", wh_sub: "Har kuni 1 marta bepul. 3 ta vazifani bajarsangiz, yana 1 marta!", wh_tom: "Bugungi aylantirish tugadi. Ertaga yana keling!", wh_odds: "Har doim yutuq bor. Katta yutuqlar kamroq tushadi", wh_run: "Omad!", wh_won: "+{n} tangacha!", wh_again: "Yana 1 marta aylantirishingiz mumkin!", wh_ok: "Zo'r!",
      rt_all: "Yig'ilgan tangachalar bo'yicha", rt_game: "{g}: shu o'yinning o'z reytingi", rt_none: "Birinchi bo'lib tangacha yig'ing!",
      tab_online: "Raqiblar", on_title: "O'yinlarni belgilang", on_tip: "Ko'p o'yin tanlasangiz, raqib topish oson bo'ladi", on_none: "Hali belgilanmagan", on_marked: "Belgilandi: {n} ta", on_all: "Hammasini belgilash", on_clear: "Tozalash", on_find: "Raqib qidirish", on_stop: "Qidiryapmiz... · To'xtatish",
      on_rivals: "Online raqiblar", on_pts: "{b} bal", on_play: "O'ynash", on_wait: "Kutyapmiz", on_which: "{n} bilan qaysi o'yin?", on_empty: "Hozircha raqib yo'q", on_more: "Yana o'yin belgilang, imkoniyat oshadi", on_allm: "Raqib chiqishi bilan shu yerda ko'rinadi", on_bot_q: "Qaysi o'yinni o'ynaysiz?", on_bot: "Kutguncha bot bilan o'ynash", on_bot_h: "Raqib chiqsa, o'yin ichida taklif keladi", on_busy: "O'yiningiz tugagach, raqiblar yana ko'rinadi",
      on_calls: "{n} sizni chaqiryapti", on_stake: "Yutsangiz <b class='up'>+7</b>, yutqazsangiz <b class='dn'>−7</b> bal", on_yes: "Qabul qilaman", on_no: "Hozir emas", on_ask: "{g} o'ynaymizmi?", on_y: "Qabul", on_n: "Yo'q", on_said_no: "{n} hozir o'ynay olmaydi", on_silent: "{n} javob bermadi", on_go: "O'yin boshlandi!", on_off: "Qidiruv to'xtadi",
      hs_online: "Online raqiblar bilan: {n} o'yin", unfinished: "Tugamagan o'yin", rs_go: "Davom etish", rs_you: "Sizning navbatingiz", rs_opp: "Raqib navbati", rs_wait: "Do'stingiz kutilmoqda", have_code: "Do'stimda kod bor",
      tab_home: "Bosh sahifa", tab_rating: "Reyting", tab_account: "Profil",
      hello: "Xush kelibsiz", quick_lbl: "Tezkor o'yin", quick_title: "Raqib topib beramiz", play: "O'ynash",
      quick_wait: "O'rtacha kutish: {s} soniya", quick_online: "Hozir onlayn: {n}", quick_first: "Birinchi bo'lib navbatga turing",
      continue: "Davom ettirish", ny_soon: "{y}-yil ostonada!", ny_now: "{y}-yil muborak!", ny_wish: "Davra ahliga omad va shodlik", ny_left: "{n} kun qoldi",
      jq_t: "Jumboqlar", mn_t: "Minora", qd_t: "Quvlashmachoq", qd_load: "O'yin yuklanmoqda…", mn_err: "O'yin yuklanmadi, internetni tekshiring",
      end_exit: "Chiqish", bal_line: "{g}: {b} bal · {p}-o'rin", bal_chip: "{d} bal", sb_how: "🏆 Reyting ballari", sb_r1: "Hamma 100 bal bilan boshlaydi, bal 0 dan pastga tushmaydi", sb_r2: "Bu bal faqat shu o'yin uchun: har o'yinning o'z reytingi bor", sb_r3: "3-4 tomon o'ynasa: birinchi +7, oxirgi −7, o'rtadagilar 0", sb_r4: "Bot bilan o'yindan chiqib, 10 daqiqada qaytmasangiz, yutqazgan hisoblanasiz", sb_r5: "Bot bilan boshlangan o'yindan chiqsangiz, yutqazgan hisoblanasiz", sb_botlv: "Bot, {l}", sb_t: "{g} reytingi", hs_t: "Mening tarixim", hs_games: "o'yin", hs_win: "yutuq", hs_loss: "mag'lubiyat", hs_draw: "durang", hs_bot: "Bot bilan: {n} o'yin", hs_friend: "Do'st bilan: {n} o'yin", hs_before: "Avvalgi o'yinlar", sb_bot: "Bot", hs_old: "Eski botlar", hs_friends: "Do'stlar", hs_none: "Hali o'ynamagansiz", hs_w: "{n} yutuq", hs_l: "{n} mag'lubiyat", hs_d: "{n} durang", hs_jq: "{n} ta yechildi", hs_jq_all: "Jami {n} ta jumboqdan", hs_last: "Oxirgi o'yinlar", hs_rw: "Yutdingiz", hs_rl: "Yutqazdingiz", hs_rd: "Durang", hs_left: "Tashlab ketdingiz", hs_yest: "Kecha", sb_bal: "{n} bal", sb_all: "Hammasi", sb_info: "Qoidalar", sb_close: "Yopish", sb_none: "Birinchi bo'lib bal to'plang!", sb_who: "Kim bilan", sb_win: "Yutsa", sb_loss: "Yutqazsa", sb_draw: "Durang", sb_friend: "Do'st yoki online raqib", sb_anon: "O'yinchi", home_games: "O'yinlar", bura_short: "Bura", dl_back: "Bugungi bonus olindi. Ertaga qaytib keling!", dl_day: "{n}-kun", dl_claim: "Bugungi bonus: +{n}", dl_quests: "Bugungi vazifalar", q_play: "{n} ta o'yin o'ynang", q_win: "1 marta yuting", q_human: "Do'st yoki online raqib bilan o'ynang", q_game: "{g} o'ynang", dl_note: "Kimning tangachasi ko'p bo'lsa, umumiy reytingda yuqorida turadi. Bir kun kirmasangiz, bonus 1-kundan boshlanadi, tangachalar esa saqlanadi.", rules_std: "Qoidalar: standart", rules_std_d: "Ko'pchilik o'ynaydigan qoidalar. O'zgartirish shart emas.", rules_changed: "Qoidalar: {n} ta o'zgartirilgan", rules_changed_d: "Siz tanlagan qoidalar bilan o'ynaladi.", rules_setup: "Sozlash", rules_hide: "Yopish", rules_reset: "Standart qoidalarga qaytarish", ws_other: "Bu o'yin boshqa oynada ochildi", st_your_turn: "SIZNING NAVBATINGIZ", st_opp_turn: "RAQIB NAVBATI", st_waiting: "RAQIB KUTILMOQDA",
      fst_t: "Birinchi o'yiningizni boshlang", fst_s: "Oson bot bilan, vaqt cheklovisiz", fst_b: "Shashka o'ynash", fst_o: "Yoki pastdan boshqa o'yinni tanlang",
      
      q_chess: "Shaxmat · 10 daq", searching: "Raqib qidirilmoqda…", search_note: "Raqib topilishi bilan o'yin o'zi boshlanadi",
      search_long: "Hozir bu o'yinda navbat bo'sh. Bot bilan o'ynab turishingiz mumkin — qidiruv to'xtaydi.",
      cancel: "Bekor qilish", play_bot: "<img class=\"boti\" src=\"/static/brand/bot.jpg?v=1\" alt=\"\"> Bot bilan o'ynash", opp_found: "RAQIB TOPILDI", starting: "O'yin boshlanmoqda",
      with_you: "Siz", vs_friends: "Do'st bilan yoki bot bilan",
      ch_t: "Yozishuv", ch_more: "Yana", ch_ph: "Xabar yozing...", ch_send: "Yuborish", ch_quick: "Salom!|Omad!|Zo'r yurish!|Tezroq 🙂|Rahmat!|Yana o'ynaymizmi?",
      ch_empty: "Salom deb yozing yoki tayyor so'zni bosing", ch_off: "Xabarlarni o'chirish", ch_on: "Xabarlarni yoqish", ch_is_off: "Xabarlar o'chirilgan",
      ch_rep: "Shikoyat qilish: {name}", ch_rep_q: "Oxirgi xabarlar DAVRA adminiga yuboriladi. Shikoyat qilasizmi?", ch_rep_ok: "Shikoyat yuborildi. Rahmat",
      ch_e_link: "Havola va raqam yuborib bo'lmaydi", ch_e_fast: "Juda tez. Biroz kuting", ch_e_off: "Raqib xabarlarni o'chirib qo'ygan", ch_e_ban: "Sizga yozish vaqtincha yopilgan", ch_e_empty: "Xabar bo'sh",
      ch_set: "O'yinda yozishuv", ch_set_d: "Raqib bilan xabar yozishish",
      s_effects: "Ovoz effektlari", s_music: "Fon musiqasi", s_music_d: "Menyuda yengil musiqa, o'yin paytida o'chadi", s_vibe: "Vibratsiya",
      s_board: "Taxta rangi", s_pcs: "Shashka toshlari", sh_style: "Doska va toshlar", pl_style: "Stol va kiy", pl_table: "Stol", pl_cue: "Kiy", pl_table_owner: "Stolni xona egasi tanlaydi", pl_table_locked: "Stol o'yin tugagach almashtiriladi", t_green: "Yashil", t_blue: "Ko'k", t_bordo: "Bordo", t_black: "Qora-oltin", t_grey: "Kulrang", t_uz: "O'zbekona", cue_classic: "Klassik", cue_blackgold: "Qora-oltin", cue_silver: "Oq-kumush", cue_maple: "Zarang", cue_carbon: "Karbon", cue_uz: "O'zbekona", bot_closed: "O'yin faolsizlik sababli yopildi", sh_turn: "Navbat", sh_st_you: "Siz urgan", sh_st_opp: "Raqib urgan", sh_st_moves: "Yurishlar", s_gmusic: "O'yin musiqasi", s_gmusic_d: "Shashka o'yini paytidagi sokin musiqa", rm_btn: "Davom etish", rm_new: "Yangi o'yin", rm_wait: "Raqib javobini kutyapmiz…", rm_got: "{n} davom etmoqchi!", rm_declined: "Raqib davom etmadi", rm_start: "Davom etamiz!", sh_victory: "G'ALABA", sh_quiet: "durangga {n} yurish", sh_draw_agree: "Kelishuv bo'yicha durang", sh_draw_quiet: "Ko'p yurishdan beri urish bo'lmadi — durang", sh_draw_lone: "Yolg'iz damkani yuta olmadi — durang", sh_draw_kings1: "Bittadan damka qoldi — durang", sh_draw_repeat: "Bir xil holat 5 marta takrorlandi — durang", sh_time: "Vaqt", lk_cards: "Stol va kartalar", lk_domino: "Taxta va toshlar", lk_sea: "Dengiz va kemalar", lk_water: "Dengiz", lk_ships: "Kemalar", lk_bright: "Yorqin", lk_deep: "Okean", lk_lagoon: "Laguna", lk_sunset: "Shafaq", lk_ice: "Muzli", lk_night: "Tungi", lk_color: "Rangli", lk_steel: "Harbiy", lk_gold: "Qora-oltin", lk_white: "Oq yaxta", lk_neon: "Neon", lk_deck: "Kartalar", lk_board: "Taxta", lk_tiles: "Toshlar", lk_classic: "Klassik", lk_wood: "Yog'och", lk_emerald: "Zumrad", lk_navy: "To'q ko'k", lk_burgundy: "Bordo", lk_graphite: "Qora marmar", lk_marble: "Marmar", lk_black: "Qora-oltin", lk_ruby: "Yoqut", lk_rishton: "Rishton",
      sh_notime: "Vaqtsiz: shoshmasdan o'ylang", sh_time_hint: "Har bir o'yinchiga shuncha daqiqa beriladi. Vaqti tugagan yutqazadi. O'yin paytida o'yindan chiqib, 1 daqiqada qaytmagan o'yinchi ham yutqazadi.", sh_min: "{n} daq", sh_leave_q: "O'yindan chiqasizmi? 1 daqiqa ichida qaytmasangiz, mag'lub hisoblanasiz.", sh_opp_left: "Raqib chiqib ketdi: {s} soniya", sh_left_you: "Siz o'yindan chiqib ketdingiz", sh_left_opp: "Raqib o'yindan chiqib ketdi", sh_to_you: "Vaqtingiz tugadi", sh_to_opp: "Raqibning vaqti tugadi", sh_settings: "Sozlamalar", rejoin: "Qaytish mumkin", with_friend: "Do'st bilan", sh_abandon: "Ikkala o'yinchi ham o'yindan chiqib ketdi — durang", sh_settings_d: "Keyingi o'yin uchun", save: "Saqlash", sh_owner_style: "Doska va toshlarni xona egasi tanlaydi", change: "O'zgartirish", pc_std: "Oddiy", pc_p1: "Klassik", pc_uz: "O'zbek", pc_wood: "Yog'och", pc_p2: "Marmar", pc_p3: "Oltin", s_lang: "Til", wins: "G'alaba", draws: "Durang", losses: "Mag'lubiyat",
      net_wait: "Ulanmoqda, biroz kuting…", net_slow: "Server javob bermadi. Yana bir marta bosing.",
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
      format: "Format", one_v_one: "1 ga 1", with_bot: "<img class=\"boti\" src=\"/static/brand/bot.jpg?v=1\" alt=\"\"> Bot bilan", level: "Bot darajasi",
      rv_bobo: "Bobo", rv_nevara: "Nevara", rv_burgut: "Qora Burgut", rv_pick: "Kim bilan o'ynaysiz?",
      easy: "Oson", medium: "O'rta", hard: "Qiyin", room_type: "Xona turi", private: "Xususiy", open: "Ochiq",
      private_hint: "Faqat xona kodi yoki taklif havolasi bilan kiriladi: tanishlar bilan o'ynash uchun.",
      open_hint: "Xona \"Ochiq xonalar\" ro'yxatida ko'rinadi, istalgan o'yinchi qo'shila oladi.",
      create: "Yaratish", rooms: "Xonalar", my_rooms: "Davom etayotgan xonalar", open_rooms: "Ochiq xonalar",
      no_rooms: "Hozircha xona yo'q", no_open: "Ochiq xona yo'q. O'zingiz oching!",
      your_turn: "Navbatingiz", waiting: "Kutilmoqda", playing: "O'yinda", finished: "Tugagan", vs_bot_short: "bot bilan",
      rating: "Reyting", today: "Bugun", overall: "Umumiy", best: "Eng yaxshilar",
     
      record: "Yutuq {w} · Durang {d} · Mag'lubiyat {l}", place: "{n}-o'rin",
      played: "O'ynalgan", won: "Yutilgan", winrate: "Yutish foizi",
      recent: "So'nggi o'yinlar",
      win: "Yutdi", loss: "Yutqazdi", draw: "Durang", you: "Siz", moves: "{n} yurish", since: "{d} dan beri o'ynaydi",
      settings: "Sozlamalar", language: "Til", theme: "Mavzu", light: "Yorug'", dark: "Qorong'i", board: "Taxta rangi",
      b_green: "Yashil", b_wood: "Yog'och", b_blue: "Ko'k", b_marble: "Marmar", b_rishton: "Rishton", b_ruby: "Yoqut", c_pieces: "Shaxmat donalari", cp_cburnett: "Klassik", cp_fantasy: "Fantaziya", cp_celtic: "Kelt", cp_spatial: "Fazoviy", cp_chessnut: "Yumshoq", cp_rhosgfx: "Mis", sound: "Ovoz effektlari", on: "Yoqilgan", off: "O'chirilgan",
      notify: "Navbatim kelganda bot xabar bersin", write_admin: "✉️ Adminga yozish (muammo yoki taklif)",
      wait_opponent: "Raqib kutilmoqda", share_code: "Do'stingizga kodni yuboring yoki havolani ulashing:",
      invite: "📨 Do'stni taklif qilish", copy: "Nusxalash", copied: "Nusxalandi",
      turn_you: "Sizning navbatingiz", turn_opp: "Raqib o'ylayapti…", must_capture: "Urish majburiy!",
      resign: "Taslim bo'lish", resign_q: "Rostdan taslim bo'lasizmi?", you_won: "Siz yutdingiz!", you_lost: "Siz yutqazdingiz",
      draw_res: "Durang", opp_resigned: "Raqib taslim bo'ldi", you_resigned: "Siz taslim bo'ldingiz",
      again: "Yana o'ynash", home: "Bosh sahifa", back: "Orqaga",
      open_in_tg: "Ilovani Telegram orqali oching", net_error: "Aloqa uzildi, qayta ulanmoqda…",
      share_text: "Davra'da {g} o'ynaymiz! Xona kodi: {c}", hide: "Yashirish",
      captured: "Urgan: {n}", del_room: "Xonani yopish",
      g_bura: "Bura (4 karta)", g_bura_d: "Ball yig'ish o'yini: 36 karta, kozer, urish yoki pastlash. 12 jarimaga birinchi yetgan yutqazadi.",
      g_domino: "Domino", g_domino_d: "Klassik domino: 28 tosh, 0 dan 6 gacha. 2–4 kishi, 4 kishi 2 ga 2 o'ynaydi.", 
      dm_variant: "Yurish bo'lmasa", dm_v_draw: "Bozordan olinadi", dm_v_block: "Navbat o'tadi", dm_variant_d: "4 kishi bo'lsa, hamma tosh tarqatiladi va bozor bo'lmaydi.",
      dm_target: "Hisob", dm_t0: "Bitta raund", dm_t51: "51 gacha", dm_t101: "101 gacha", dm_target_d: "Raund g'olibi raqiblar qo'lida qolgan nuqtalar yig'indisini oladi.",
      dm_round: "{n}-raund", dm_one_round: "Bitta raund", dm_bone: "Bozor: {n}", dm_us: "Bizning jamoa", dm_them: "Raqiblar", dm_partner: "sherik",
      dm_empty: "Taxta bo'sh", dm_opening_hint: "{t} dubl bilan boshlanadi", dm_you_open: "Siz boshlaysiz: {t} toshini qo'ying",
      dm_your_turn: "Navbatingiz: mos toshni tanlang yoki sudrang", dm_pick_end: "Qaysi uchga qo'yasiz?", dm_must_draw: "Mos tosh yo'q: bozordan oling",
      dm_wait: "{name} yurmoqda…", dm_left: "Chapga", dm_right: "O'ngga", dm_draw_btn: "Bozordan olish ({n})", dm_cant: "Bu tosh uchlarga mos kelmaydi",
      dm_b_pass: "Yurish yo'q", dm_b_draw: "Bozordan oldi", dm_you_pass: "Mos tosh yo'q: navbat o'tdi", dm_turn_tag: "navbat", dm_pips: "{n} ochko",
      dm_round_end: "{n}-raund yakunlandi", dm_round_won: "Raund sizniki! 🎉", dm_round_by: "Raund g'olibi: {name}", dm_round_lost: "Raundni raqib oldi", dm_round_draw: "Raund durang",
      dm_fish: "Baliq: yo'l yopildi, kam ochko yutdi", dm_domino_by: "{name} toshlarini tugatdi", dm_win: "G'alaba! 🎉", dm_lose: "Mag'lubiyat", dm_draw_res: "Durang",
      dm_share: "Natijani ulashish", dm_look: "Taxtani ko'rish", dm_exit_q: "O'yindan chiqasizmi? Siz (va jamoangiz) mag'lub hisoblanasiz.",
      dm_share_win: "DAVRA'da {g} o'yinida {a}:{b} hisobida yutdim! 🏆 Sen ham kuchingni sinab ko'r:", dm_share_lose: "DAVRA'da {g} o'ynadim, hisob {a}:{b}. Qasos olishga yordam ber:", dm_share_draw: "DAVRA'da {g}: {a}:{b} durang! Sen ham qo'shil:",
      g_narda: "Narda", g_narda_d: "Uzun narda. 15 ta toshni aylantirib, birinchi bo'lib chiqaring.", lk_narda: "Taxta va toshlar", lk_walnut: "Yong'oq", lk_ivory: "Fil suyagi", lk_plain: "Oddiy", lk_metal: "Oltin",
      nd_rules: "Uzun narda: toshlar bir tomonga aylanadi, urish yo'q. Boshdan bir navbatda bitta tosh olinadi. Raqib toshi turgan xonaga yurib bo'lmaydi. 15 toshni uyga yig'ib, birinchi chiqargan yutadi.",
      nd_yours: "Navbat sizda: toshni tanlang", nd_pick_to: "Qayerga? Belgilangan joyni bosing", nd_ready: "Yurdingiz. Tayyormi?", nd_bear: "Toshlarni chiqaring", nd_theirs: "{name} yuryapti…", nd_undo: "Qaytarish", nd_done: "Tayyor",
      nd_skip_you: "Yurish yo'q, navbat raqibga o'tdi", nd_skip_opp: "Raqibda yurish yo'q, navbat sizga o'tdi", nd_open_you: "Zar: siz {a}, raqib {b}. Siz boshlaysiz", nd_open_opp: "Zar: siz {a}, raqib {b}. Raqib boshlaydi",
      nd_head: "Boshdan bir navbatda bitta tosh olinadi", nd_pips: "Qolgan yo'l: {n}", nd_win: "Hamma toshni birinchi chiqardingiz. Raqibda {n} ta qoldi", nd_lose: "Raqib hamma toshini chiqardi. Sizda {n} ta qoldi",
      nd_mars_win: "Mars! Raqib birorta tosh ham chiqara olmadi", nd_mars_lose: "Mars: birorta tosh chiqarishga ulgurmadingiz", nd_stuck: "Ikkala tomonda ham yurish qolmadi", nd_st_me: "Siz chiqardingiz", nd_st_opp: "Raqib chiqardi", nd_st_turns: "Navbat",
      g_sea: "Dengiz jangi", g_sea_d: "8×8 dengiz, 7 ta kema. Raqib kemalarini topib cho'ktiring.", 
      se_rules: "Raqibning 7 ta kemasini birinchi bo'lib cho'ktirgan yutadi. Tegsa — yana otasiz.", se_place: "Kemalarni joylang", se_place_hint: "Kemani suring — joyi o'zgaradi. Bosing — buriladi.",
      se_mix: "Aralashtirish", se_ready: "Tayyor", se_wait_place: "Raqib kemalarini joylayapti…", se_ready_hint: "Kemalaringiz tayyor. Raqib tayyor bo'lsa, jang boshlanadi.", se_opp_ready: "Tayyor", se_opp_placing: "Kemalarini joylayapti…",
      se_fire: "Navbat sizda — oting!", se_again: "Tegdi! Yana oting", se_theirs: "{name} otyapti…", se_result: "Natija", se_view: "Dengizni ko'rish",
      se_all_win: "Raqibning hamma kemasi cho'kdi", se_all_lose: "Hamma kemangiz cho'kdi", se_st_sunk: "Cho'ktirdingiz", se_st_acc: "Aniqlik", se_st_shots: "O'q uzdingiz",
      g_pool: "Bilyard", g_pool_d: "Rus bilyardi (Amerikanka): 15 ta shar, istalgan sharni istalgan cho'ntakka tushiring. 8 ta shar tushirgan yutadi.", 
      pl_rus_rules: "Amerikanka: istalgan shar istalgan cho'ntakka. 8 ta shar tushirgan yutadi. Foul bo'lsa, raqib oq sharni xohlagan joyga qo'yadi.", pl_r_rus8_you: "8 ta shar tushirdingiz", pl_r_rus8_opp: "Raqib 8 ta shar tushirdi",
      pl_call8: "8-shar uchun cho'ntak e'lon qilinsin", pl_call8_d: "8-shar e'lon qilinmagan cho'ntakka tushsa — mag'lubiyat.",
      pl_rerack: "8-shar break'da tushdi — sharlar qayta teriladi", pl_foul_scratch: "Foul: oq shar tushdi", pl_foul_no_hit: "Foul: hech bir sharga tegilmadi",
      pl_foul_wrong_first: "Foul: avval o'z sharingizga tegish kerak", pl_foul_no_rail: "Foul: zarbadan keyin hech bir shar bortga tegmadi", pl_foul_timeout: "Foul: vaqt tugadi",
      pl_bih: "{name} — erkin shar", pl_assigned: "{name}: {g}", pl_solids: "Solid (1–7)", pl_stripes: "Striped (9–15)", pl_cont: "{name} davom etadi", pl_cont_you: "Siz davom etasiz",
      pl_bad_place: "Oq sharni bu yerga qo'yib bo'lmaydi", pl_open: "Ochiq stol", pl_shot: "{n}-zarba",
      pl_h_break: "Break: oq sharni chiziq ortida suring, nishon oling va kuchni torting", pl_h_bih: "Erkin shar: oq sharni istalgan joyga suring",
      pl_h_eight: "8-shar: cho'ntakni tanlang (cho'ntakni bosing)", pl_h_aim: "Stolni bosing yoki suring — nishon; pastda kuchni o'ngga torting", pl_h_wait: "{name} zarba bermoqda…",
      pl_fine: "Aniq nishon", pl_spin_lbl: "Aylanish", pl_pull: "Kuch: o'ngga torting →", pl_spin_hint: "Oq sharning qayeriga urish: yuqori — oldinga, past — orqaga",
      pl_exit_q: "O'yindan chiqasizmi? Sizga mag'lubiyat yoziladi.",
      pl_r_eight_you: "8-sharni to'g'ri tushirdingiz", pl_r_eight_opp: "Raqib 8-sharni tushirdi",
      pl_r_eight_early_you: "8-shar vaqtidan oldin tushdi", pl_r_eight_early_opp: "Raqib 8-sharni vaqtidan oldin tushirdi",
      pl_r_eight_foul_you: "8-shar foul bilan tushdi", pl_r_eight_foul_opp: "Raqib 8-sharni foul bilan tushirdi",
      pl_r_eight_pocket_you: "8-shar e'lon qilinmagan cho'ntakka tushdi", pl_r_eight_pocket_opp: "Raqibning 8-shari boshqa cho'ntakka tushdi",
      pl_potted_lbl: "tushirilgan sharlar", pl_shots: "{n} zarba", pl_look: "Stolni ko'rish",
      pl_share_win: "DAVRA'da Rus bilyardi o'ynab yutdim! 🎱🏆 Sen ham kuchingni sinab ko'r:", pl_share_lose: "DAVRA'da Rus bilyardi o'ynadim 🎱 Qasos olishga yordam ber:",
      leave_q: "O'yindan chiqib, xonani yopasizmi? Sizga mag'lubiyat yoziladi.", leave_q_bot: "Bot bilan o'yinni yopasizmi? O'yin mag'lubiyat bilan tugaydi.",
     
      g_durak: "Durak", g_durak_d: "Oddiy durak: 2–4 kishi, har kim o'zi uchun. Oxirida kartasi qolgan durak bo'ladi.",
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
      exit_q: "Xonadan chiqasizmi? O'yin to'xtaydi va siz durak hisoblanasiz.", gmus_on: "Musiqa yoqildi", gmus_off: "Musiqa o'chirildi", sound_on: "Ovoz yoqildi", sound_off: "Ovoz o'chirildi", g_108: "108", g_108_d: "Kartalardan birinchi bo'lib quting.",
      cards_title: "Karta o'yinlari",
      fx_hint: "Xona ochiladi va havolani yuborasiz. 2 tadan 4 tagacha kishi o'ynaydi, hammani kutish shart emas.", fx_hint2: "Xona ochiladi va havolani do'stingizga yuborasiz.",
      fx_invite: "Do'stni chaqirish", fx_begin: "Boshlash", fx_need2: "Yana 1 kishi qo'shilsa, boshlay olasiz", fx_wait_owner: "O'yinni {name} boshlaydi", fx_empty: "Bo'sh joy", fx_owner: "Xona egasi", fx_teams4: "4 kishi bo'lsa, 2 ga 2 o'ynaladi",
      fx_watch: "Siz tomosha qilyapsiz", fx_watch_dm: "Shu raund tugagach, sizga ham tosh beriladi", fx_watch_round: "Shu raund tugagach, sizga ham karta beriladi", fx_watch_game: "Keyingi o'yinga qo'shilasiz", fx_watch_bot: "Kutmasdan bot bilan o'ynash", fx_watchers: "Kutyapti: {n}",
      fx_sub: "Bot o'ynayapti", fx_sub_me: "O'rningizda bot o'ynayapti", fx_back: "O'yinga qaytish", fx_kick: "Chiqarish", fx_kick_q: "Botni chiqarsangiz, o'yin qolganlar bilan noldan boshlanadi. Chiqarasizmi?", fx_kicked: "Xona egasi o'yinni sizsiz qayta boshladi",
      fx_leave: "O'yindan chiqish", fx_leave_q: "O'rningizda bot o'ynab turadi. O'yin tugamaguncha qaytishingiz mumkin. Chiqasizmi?", fx_leave2_q: "1 daqiqada qaytmasangiz, yutqazasiz. Chiqasizmi?", fx_leave_note: "20 soniyadan keyin o'rningizda bot o'ynaydi",
      fx_owner_now: "Endi xona egasi sizsiz", fx_came: "{name} xonaga kirdi", fx_seated: "Siz o'yinga qo'shildingiz", fx_away: "{name} o'rnida bot o'ynayapti", fx_returned: "{name} qaytdi", fx_reset: "Yangi o'yinchi qo'shildi: hisob hammada 0 dan boshlanadi",
      fx_over: "O'yin tugadi", fx_here: "Xonada: {n}", fx_left_opp: "Raqib chiqib ketdi va qaytmadi", fx_left_you: "Siz vaqtida qaytmadingiz", f_friends: "Do'stlar",
      f_1v1: "1 ga 1", f_3p: "3 kishilik", f_2v2: "2 ga 2", f_222: "2:2:2 (jamoalar)", rules: "Qoidalar",
      r_five: "Qo'lda 5 ta karta", r_five_d: "Har kimga 5 tadan karta. 5 ta bir mast navbatsiz yuradi, Moskva va 4 konca bu variantda yo'q",
      r_must: "Urish majburiy", r_must_d: "Urish mumkin bo'lsa, pastlab bo'lmaydi",
      r_decline: "Pishgan qo'ldan voz kechish mumkin", r_decline_d: "Navbatsiz yurishga haqli o'yinchi bundan voz kechishi mumkin",
      r_ltrump: "Oxirgi karta kozerni o'zgartiradi", r_ltrump_d: "Dasta tugaganda eng oxirgi olingan yopiq kartaning turi yangi kozer bo'ladi",
      r_trumps: "Navbatsiz faqat 4 ta kozer bilan", r_trumps_d: "Belgilansa, faqat 4 ta kozeri bor o'yinchi navbatsiz yuradi. Aks holda istalgan 4 ta bir xil mast",
      r_moskva: "Moskva navbatsiz yuradi", r_moskva_d: "3 ta tuz, biri kozer tuzi: shunday qo'l navbatsiz birinchi yuradi",
      r_moskva_all: "Moskvada nima tashlanadi", mk_aces: "3 ta tuz (biri kozer)", mk_all: "Qo'ldagi 4 karta",
      r_konca: "4 konca navbatsiz yuradi", r_konca_d: "4 ta karta, hammasi tuz yoki 10 (aralash ham bo'ladi): shunday qo'l navbatsiz birinchi yuradi",
      r_limit: "Yutqazish chegarasi", r_limit_d: "Shuncha jarima to'plagan tomon yutqazadi",
      r_low: "Necha balldan kam olsa +4 jarima", r_low_d: "Faqat ikki tomonli o'yinda (1 ga 1 va 2 ga 2). Shu chegaradan 59 ballgacha +2, karta olmagan tomonga +6. 3 tomonli o'yinda: 31 dan kam +2, karta olmagan +6",
      low_n: "{n} dan kam", r_over: "Bir nechta tomon chegaradan oshsa", over_most: "Jarimasi ko'progi yutqazadi", over_all: "Hammasi yutqazadi",
      r_next: "Keyingi raundni kim boshlaydi", nx_taker: "Oxirgi kartalarni olgan", nx_rotate: "Navbat bilan", nx_random: "Tasodifiy",
      players_n: "O'yinchilar: {n}/{c}", team: "Jamoa {n}", trump: "Kozer", deck: "Karta dastasi: {n}", deck_s: "Dasta: {n}",
      pen: "Jarima", pts: "Ochko", my_pts: "Olgan ochkoyingiz: {n}", cards_n: "{n} karta", took_n: "olgan: {n}",
      act_lead: "Yurish", act_beat: "Urish", act_down: "Pastlash", act_special: "Navbatsiz yurish", act_skip: "O'tkazish", b_need: "{n} ta karta tanlang", b_cant: "Bu kartalar ura olmaydi", st_offer4: "Sizda {n} ta kozer! Navbatsiz yurasizmi?", st_offer4me: "Sizda {n} ta kozer! Birdan yurasizmi?", act_all: "{n} ta kozer yurish",
      st_lead: "Sizning navbatingiz", st_respond: "{n} ta karta tanlang: urasiz yoki pastlaysiz",
      st_offer: "Sizda maxsus qo'l bor! Navbatsiz yurasizmi?", st_wait: "{name} o'ylayapti…",
      round_res: "{n}-raund natijasi", choose_n: "{n} ta karta tanlang",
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
      k_play: "Tashlash", k_lift: "Ko'tarish", k_pick_first: "Avval kartani tanlang", k_cant_play: "Bu kartani hozir tashlab bo'lmaydi", act_draw: "Karta olish", act_pass: "O'tkazish", act_take: "Jarimani olish ({n})", choose_suit: "Mast tanlang",
      k_st_play: "Sizning navbatingiz: kartani tanlang yoki ko'taring", k_st_draw: "Sizning navbatingiz: kartani tanlang yoki ko'taring",
      k_st_drawn: "Karta tanlab tashlang yoki o'tkazing", k_st_pen: "Sizga {n} ta karta jarima! Qaytaring yoki oling",
      k_st_cover: "Ochiq kartani yoping", k_out: "chiqdi", k_zero: "0 ga tushdi!", k_exact_ev: "Aynan 108!",
      k_suit_now: "Kerakli tur", k_pen_info: "Jarima: {n} ta karta", k_pts: "{n} ochko",
      
      tc_none: "Vaqtsiz", "tc_1+0": "1 daq", "tc_3+2": "3 + 2", "tc_5+0": "5 daq", "tc_10+0": "10 daq", "tc_15+10": "15 + 10", "tc_30+0": "30 daq", c_style: "Taxta va donalar",
      c_you_check: "Shoh! Shohingizni himoya qiling", c_opp_think: "{name} o'ylayapti…", c_clock_hint: "Soat ikkala tomon birinchi yurishidan keyin ishga tushadi",
      c_draw: "½ Durang", c_draw_q: "Raqibga durang taklif qilasizmi?", c_draw_sent: "Durang taklifi yuborildi. Raqib javobini kuting.",
      c_draw_got: "Raqib durang taklif qilmoqda", c_accept: "Qabul qilish", c_decline: "Rad etish", c_draw_declined: "Durang taklifi rad etildi",
      c_promo: "Piyoda nimaga aylansin?", c_q: "Farzin", c_r: "Ruh", c_b2: "Fil", c_n: "Ot",
      c_view: "Taxtani ko'rish", c_live: "Hozirgi holat ▶", c_hist: "{n}-yurishni ko'ryapsiz",
      c_p: "Piyoda", c_mate_word: "Mot!", c_mate_by: "{p} shohingizga hujum qildi, qochishga joy yo'q", c_mate_by_win: "{p} raqib shohini qamadi, qochishga joy yo'q", c_how: "Qanday mot bo'ldi? Qayta ko'rish",
      sh_how_none_you: "Hamma toshlaringiz urildi", sh_how_none_opp: "Raqibning hamma toshlari urildi", sh_how_stuck_you: "Toshlaringiz qamalib qoldi, yurish yo'q", sh_how_stuck_opp: "Raqib toshlari qamalib qoldi, yurishi yo'q",
      c_mate_win: "Mot! Raqib shohi qochib qutula olmadi", c_mate_loss: "Mot: shohingiz qochib qutula olmadi",
      c_timeout_win: "Raqibning vaqti tugadi", c_timeout_loss: "Vaqtingiz tugadi",
      c_r_stalemate: "Pat: yurishga joy yo'q, lekin shoh ham berilmagan", c_r_timeout_draw: "Vaqt tugadi, lekin raqibda mot qo'yishga kuch yo'q",
      c_r_repetition: "Bir xil pozitsiya 3 marta takrorlandi", c_r_fifty: "50 yurish davomida urish ham, piyoda yurishi ham bo'lmadi",
      c_r_material: "Ikkala tomonda ham mot qo'yishga kuch yetarli emas", c_r_agreement: "O'yinchilar durangga kelishdi",
      c_moves_n: "{n} yurish", c_start: "Boshlang'ich holat",
    
    },
    ru: {
      gf_t: "Подарки дня", gf_sub: "Бонус, задания и колесо ждут вас", gf_none: "Выполняйте задания, собирайте монеты", gf_open: "Открыть", gf_got: "Монеты: +{n}", gf_take: "Взять +{n}", gf_more: "Как ещё собрать монеты",
      gf_online: "Победа над соперником онлайн", gf_online_n: "Сегодня {n}/{m}", gf_jq: "Решённая задача", gf_ref: "Пригласить друга", gf_ref_n: "Когда друг закончит первую игру", gf_share: "Сыграем вместе в DAVRA! 11 игр, бесплатно 👇",
      wh_t: "Колесо удачи", wh_free: "Бесплатно: {n}", wh_go: "Крутить", wh_later: "Позже", wh_sub: "1 раз в день бесплатно. Выполните 3 задания и крутите ещё раз!", wh_tom: "На сегодня всё. Возвращайтесь завтра!", wh_odds: "Выигрыш есть всегда. Крупные выпадают реже", wh_run: "Удачи!", wh_won: "Монеты: +{n}!", wh_again: "Можно крутить ещё 1 раз!", wh_ok: "Отлично!",
      rt_all: "По собранным монетам", rt_game: "{g}: отдельный рейтинг этой игры", rt_none: "Соберите монеты первым!",
      tab_online: "Соперники", on_title: "Отметьте игры", on_tip: "Чем больше игр отметите, тем легче найти соперника", on_none: "Пока не отмечено", on_marked: "Отмечено: {n}", on_all: "Отметить все", on_clear: "Очистить", on_find: "Найти соперника", on_stop: "Ищем... · Остановить",
      on_rivals: "Соперники онлайн", on_pts: "{b} б.", on_play: "Играть", on_wait: "Ждём", on_which: "В какую игру? Соперник: {n}", on_empty: "Пока соперников нет", on_more: "Отметьте ещё игры, шансов станет больше", on_allm: "Соперник появится здесь, как только выйдет в сеть", on_bot_q: "Во что сыграем?", on_bot: "Пока поиграть с ботом", on_bot_h: "Когда соперник найдётся, приглашение придёт прямо в игру", on_busy: "Соперники снова появятся, когда ваша игра закончится",
      on_calls: "{n} вызывает вас", on_stake: "Победа <b class='up'>+7</b>, поражение <b class='dn'>−7</b> баллов", on_yes: "Принимаю", on_no: "Не сейчас", on_ask: "{g}: сыграем?", on_y: "Да", on_n: "Нет", on_said_no: "{n} сейчас не может играть", on_silent: "{n} не отвечает", on_go: "Игра началась!", on_off: "Поиск остановлен",
      hs_online: "С соперниками онлайн: {n} игр", unfinished: "Незаконченная игра", rs_go: "Продолжить", rs_you: "Ваш ход", rs_opp: "Ход соперника", rs_wait: "Ждём друга", have_code: "У друга есть код",
      tab_home: "Главная", tab_rating: "Рейтинг", tab_account: "Профиль",
      hello: "Добро пожаловать", quick_lbl: "Быстрая игра", quick_title: "Найдём соперника", play: "Играть",
      quick_wait: "Среднее ожидание: {s} сек", quick_online: "Сейчас онлайн: {n}", quick_first: "Встаньте в очередь первым",
      continue: "Продолжить", ny_soon: "Скоро {y} год!", ny_now: "С Новым {y} годом!", ny_wish: "Удачи и радости всем в DAVRA", ny_left: "{n} дней",
      jq_t: "Задачи", mn_t: "Башня", qd_t: "Догонялки", qd_load: "Игра загружается…", mn_err: "Игра не загрузилась, проверьте интернет",
      end_exit: "Выйти", bal_line: "{g}: {b} б. · {p}-е место", bal_chip: "{d} б.", sb_how: "🏆 Баллы рейтинга", sb_r1: "Все начинают со 100 баллов, ниже 0 баллы не падают", sb_r2: "Эти баллы только для этой игры: у каждой игры свой рейтинг", sb_r3: "Если сторон 3-4: первый +7, последний −7, остальные 0", sb_r4: "Если выйти из игры с ботом и не вернуться за 10 минут, это поражение", sb_r5: "Если выйти из начатой игры с ботом, это поражение", sb_botlv: "Бот, {l}", sb_t: "Рейтинг: {g}", hs_t: "Моя история", hs_games: "игр", hs_win: "побед", hs_loss: "поражений", hs_draw: "ничьих", hs_bot: "С ботом: {n} игр", hs_friend: "С другом: {n} игр", hs_before: "Прежние игры", sb_bot: "Бот", hs_old: "Прежние боты", hs_friends: "Друзья", hs_none: "Вы ещё не играли", hs_w: "{n} побед", hs_l: "{n} поражений", hs_d: "{n} ничьих", hs_jq: "Решено: {n}", hs_jq_all: "Всего задач: {n}", hs_last: "Последние игры", hs_rw: "Победа", hs_rl: "Поражение", hs_rd: "Ничья", hs_left: "Вы вышли из игры", hs_yest: "Вчера", sb_bal: "{n} б.", sb_all: "Все", sb_info: "Правила", sb_close: "Закрыть", sb_none: "Наберите баллы первым!", sb_who: "С кем", sb_win: "Победа", sb_loss: "Проигрыш", sb_draw: "Ничья", sb_friend: "Друг или соперник онлайн", sb_anon: "Игрок", home_games: "Игры", bura_short: "Бура", dl_back: "Бонус получен. Возвращайтесь завтра!", dl_day: "{n} день", dl_claim: "Бонус за сегодня: +{n}", dl_quests: "Задания на сегодня", q_play: "Сыграйте {n} игры", q_win: "Победите 1 раз", q_human: "Сыграйте с другом или онлайн", q_game: "Сыграйте в {g}", dl_note: "Чем больше монет, тем выше место в общем рейтинге. Если пропустить день, бонус начнётся с 1-го дня, но монеты сохранятся.", rules_std: "Правила: стандартные", rules_std_d: "Самые популярные правила. Менять не обязательно.", rules_changed: "Правила: изменено {n}", rules_changed_d: "Игра пойдёт по выбранным вами правилам.", rules_setup: "Настроить", rules_hide: "Скрыть", rules_reset: "Вернуть стандартные правила", ws_other: "Эта игра открыта в другом окне", st_your_turn: "ВАШ ХОД", st_opp_turn: "ХОД СОПЕРНИКА", st_waiting: "ЖДЁМ СОПЕРНИКА",
      fst_t: "Начните первую игру", fst_s: "С лёгким ботом, без ограничения времени", fst_b: "Играть в шашки", fst_o: "Или выберите другую игру ниже",
      
      q_chess: "Шахматы · 10 мин", searching: "Ищем соперника…", search_note: "Игра начнётся, как только найдётся соперник",
      search_long: "Сейчас в этой игре никого нет. Можно сыграть с ботом — поиск остановится.",
      cancel: "Отмена", play_bot: "<img class=\"boti\" src=\"/static/brand/bot.jpg?v=1\" alt=\"\"> Играть с ботом", opp_found: "СОПЕРНИК НАЙДЕН", starting: "Игра начинается",
      with_you: "Вы", vs_friends: "С другом или с ботом",
      ch_t: "Чат", ch_more: "Ещё", ch_ph: "Напишите сообщение...", ch_send: "Отправить", ch_quick: "Привет!|Удачи!|Отличный ход!|Побыстрее 🙂|Спасибо!|Сыграем ещё?",
      ch_empty: "Напишите привет или нажмите готовую фразу", ch_off: "Выключить сообщения", ch_on: "Включить сообщения", ch_is_off: "Сообщения выключены",
      ch_rep: "Пожаловаться: {name}", ch_rep_q: "Последние сообщения будут отправлены админу DAVRA. Пожаловаться?", ch_rep_ok: "Жалоба отправлена. Спасибо",
      ch_e_link: "Ссылки и номера отправлять нельзя", ch_e_fast: "Слишком быстро. Подождите немного", ch_e_off: "Соперник выключил сообщения", ch_e_ban: "Вам временно закрыли чат", ch_e_empty: "Пустое сообщение",
      ch_set: "Чат в игре", ch_set_d: "Переписка с соперником",
      s_effects: "Звуковые эффекты", s_music: "Фоновая музыка", s_music_d: "Лёгкая музыка в меню, в игре выключается", s_vibe: "Вибрация",
      s_board: "Цвет доски", s_pcs: "Шашки", sh_style: "Доска и шашки", pl_style: "Стол и кий", pl_table: "Стол", pl_cue: "Кий", pl_table_owner: "Стол выбирает владелец комнаты", pl_table_locked: "Стол меняется после партии", t_green: "Зелёный", t_blue: "Синий", t_bordo: "Бордо", t_black: "Чёрно-золотой", t_grey: "Серый", t_uz: "Узбекский", cue_classic: "Классика", cue_blackgold: "Чёрно-золотой", cue_silver: "Бело-серебряный", cue_maple: "Клён", cue_carbon: "Карбон", cue_uz: "Узбекский", bot_closed: "Игра закрыта из-за неактивности", sh_turn: "Ход", sh_st_you: "Вы взяли", sh_st_opp: "Взял соперник", sh_st_moves: "Ходы", s_gmusic: "Музыка в игре", s_gmusic_d: "Спокойная музыка во время партии в шашки", sh_victory: "ПОБЕДА", rm_btn: "Продолжить", rm_new: "Новая игра", rm_wait: "Ждём ответа соперника…", rm_got: "{n} хочет продолжить!", rm_declined: "Соперник не стал продолжать", rm_start: "Продолжаем!", sh_quiet: "до ничьей {n} ходов", sh_draw_agree: "Ничья по соглашению", sh_draw_quiet: "Долго не было взятий — ничья", sh_draw_lone: "Одинокую дамку не поймали — ничья", sh_draw_kings1: "Осталось по одной дамке — ничья", sh_draw_repeat: "Позиция повторилась 5 раз — ничья", sh_time: "Время", lk_cards: "Стол и карты", lk_domino: "Доска и кости", lk_sea: "Море и корабли", lk_water: "Море", lk_ships: "Корабли", lk_bright: "Яркое", lk_deep: "Океан", lk_lagoon: "Лагуна", lk_sunset: "Закат", lk_ice: "Ледяное", lk_night: "Ночное", lk_color: "Цветные", lk_steel: "Военные", lk_gold: "Чёрное золото", lk_white: "Белая яхта", lk_neon: "Неон", lk_deck: "Карты", lk_board: "Доска", lk_tiles: "Кости", lk_classic: "Классика", lk_wood: "Дерево", lk_emerald: "Изумруд", lk_navy: "Тёмно-синий", lk_burgundy: "Бордо", lk_graphite: "Чёрный мрамор", lk_marble: "Мрамор", lk_black: "Чёрное золото", lk_ruby: "Рубин", lk_rishton: "Риштан",
      sh_notime: "Без времени: думайте спокойно", sh_time_hint: "Каждому игроку даётся столько минут. У кого время кончилось — проиграл. Кто вышел из партии и не вернулся за 1 минуту — тоже проиграл.", sh_min: "{n} мин", sh_leave_q: "Выйти из партии? Если не вернётесь за 1 минуту, вам засчитают поражение.", sh_opp_left: "Соперник вышел: {s} сек", sh_left_you: "Вы вышли из партии", sh_left_opp: "Соперник вышел из партии", sh_to_you: "Ваше время вышло", sh_to_opp: "У соперника кончилось время", sh_settings: "Настройки", rejoin: "Можно вернуться", with_friend: "С другом", sh_abandon: "Оба игрока вышли из партии — ничья", sh_settings_d: "Для следующей партии", save: "Сохранить", sh_owner_style: "Доску и шашки выбирает владелец комнаты", change: "Изменить", pc_std: "Обычные", pc_p1: "Классика", pc_uz: "Узбек.", pc_wood: "Дерево", pc_p2: "Мрамор", pc_p3: "Золото", s_lang: "Язык", wins: "Победы", draws: "Ничьи", losses: "Поражения",
      net_wait: "Подключаемся, подождите…", net_slow: "Сервер не ответил. Нажмите ещё раз.",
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
      format: "Формат", one_v_one: "1 на 1", with_bot: "<img class=\"boti\" src=\"/static/brand/bot.jpg?v=1\" alt=\"\"> С ботом", level: "Уровень бота",
      rv_bobo: "Дедушка", rv_nevara: "Внук", rv_burgut: "Чёрный Орёл", rv_pick: "С кем сыграем?",
      easy: "Лёгкий", medium: "Средний", hard: "Сложный", room_type: "Тип комнаты", private: "Закрытая", open: "Открытая",
      private_hint: "Вход только по коду или ссылке: для игры со знакомыми.",
      open_hint: "Комната видна в списке «Открытые комнаты», войти может любой.",
      create: "Создать", rooms: "Комнаты", my_rooms: "Текущие комнаты", open_rooms: "Открытые комнаты",
      no_rooms: "Пока нет комнат", no_open: "Открытых комнат нет. Откройте свою!",
      your_turn: "Ваш ход", waiting: "Ожидание", playing: "Идёт игра", finished: "Завершена", vs_bot_short: "с ботом",
      rating: "Рейтинг", today: "Сегодня", overall: "Общий", best: "Лучшие",
     
      record: "Победы {w} · Ничьи {d} · Поражения {l}", place: "{n} место",
      played: "Сыграно", won: "Побед", winrate: "Процент побед",
      recent: "Последние игры",
      win: "Победа", loss: "Поражение", draw: "Ничья", you: "Вы", moves: "{n} ходов", since: "играет с {d}",
      settings: "Настройки", language: "Язык", theme: "Тема", light: "Светлая", dark: "Тёмная", board: "Цвет доски",
      b_green: "Зелёная", b_wood: "Дерево", b_blue: "Синяя", b_marble: "Мрамор", b_rishton: "Риштан", b_ruby: "Рубин", c_pieces: "Шахматные фигуры", cp_cburnett: "Классика", cp_fantasy: "Фэнтези", cp_celtic: "Кельтские", cp_spatial: "Объёмные", cp_chessnut: "Мягкие", cp_rhosgfx: "Медные", sound: "Звуки", on: "Вкл", off: "Выкл",
      notify: "Сообщать, когда мой ход", write_admin: "✉️ Написать админу (проблема или идея)",
      wait_opponent: "Ждём соперника", share_code: "Отправьте другу код или поделитесь ссылкой:",
      invite: "📨 Пригласить друга", copy: "Копировать", copied: "Скопировано",
      turn_you: "Ваш ход", turn_opp: "Соперник думает…", must_capture: "Бить обязательно!",
      resign: "Сдаться", resign_q: "Точно сдаться?", you_won: "Вы победили!", you_lost: "Вы проиграли",
      draw_res: "Ничья", opp_resigned: "Соперник сдался", you_resigned: "Вы сдались",
      again: "Играть ещё", home: "Главная", back: "Назад",
      open_in_tg: "Откройте приложение через Telegram", net_error: "Связь прервана, переподключаемся…",
      share_text: "Сыграем в Davra: {g}! Код комнаты: {c}", hide: "Скрыть",
      captured: "Сбито: {n}", del_room: "Закрыть комнату",
      g_bura: "Бура (4 карты)", g_bura_d: "Игра на очки: 36 карт, козырь, бить или сбрасывать. Кто первым наберёт 12 штрафов, проигрывает.",
      g_domino: "Домино", g_domino_d: "Классическое домино: 28 костей от 0 до 6. 2–4 игрока, вчетвером 2 на 2.", 
      dm_variant: "Если нечем ходить", dm_v_draw: "Брать из базара", dm_v_block: "Пропуск хода", dm_variant_d: "Вчетвером раздаются все кости, базара нет.",
      dm_target: "Счёт", dm_t0: "Один раунд", dm_t51: "До 51", dm_t101: "До 101", dm_target_d: "Победитель раунда получает сумму очков в руках соперников.",
      dm_round: "Раунд {n}", dm_one_round: "Один раунд", dm_bone: "Базар: {n}", dm_us: "Наша команда", dm_them: "Соперники", dm_partner: "партнёр",
      dm_empty: "Стол пуст", dm_opening_hint: "Начинается с дубля {t}", dm_you_open: "Вы начинаете: положите {t}",
      dm_your_turn: "Ваш ход: выберите или перетащите кость", dm_pick_end: "К какому концу положить?", dm_must_draw: "Нечем ходить: возьмите из базара",
      dm_wait: "Ходит {name}…", dm_left: "Влево", dm_right: "Вправо", dm_draw_btn: "Взять из базара ({n})", dm_cant: "Эта кость не подходит к концам",
      dm_b_pass: "Нет хода", dm_b_draw: "Взял из базара", dm_you_pass: "Нечем ходить: ход пропущен", dm_turn_tag: "ход", dm_pips: "{n} очков",
      dm_round_end: "Раунд {n} окончен", dm_round_won: "Раунд ваш! 🎉", dm_round_by: "Раунд выиграл: {name}", dm_round_lost: "Раунд за соперником", dm_round_draw: "Ничья в раунде",
      dm_fish: "Рыба: ходов нет, победили меньшие очки", dm_domino_by: "{name} выложил все кости", dm_win: "Победа! 🎉", dm_lose: "Поражение", dm_draw_res: "Ничья",
      dm_share: "Поделиться результатом", dm_look: "Посмотреть стол", dm_exit_q: "Выйти из игры? Вам (и команде) засчитается поражение.",
      dm_share_win: "Выиграл в {g} в DAVRA со счётом {a}:{b}! 🏆 Попробуй и ты:", dm_share_lose: "Сыграл в {g} в DAVRA, счёт {a}:{b}. Помоги отыграться:", dm_share_draw: "{g} в DAVRA: ничья {a}:{b}! Присоединяйся:",
      g_narda: "Нарды", g_narda_d: "Длинные нарды. Проведите 15 шашек по кругу и выбросьте их первым.", lk_narda: "Доска и шашки", lk_walnut: "Орех", lk_ivory: "Слоновая кость", lk_plain: "Простые", lk_metal: "Золото",
      nd_rules: "Длинные нарды: шашки идут по кругу в одну сторону, бить нельзя. С головы за ход снимают одну шашку. На пункт с шашкой соперника ходить нельзя. Побеждает тот, кто первым соберёт 15 шашек в доме и выбросит их.",
      nd_yours: "Ваш ход: выберите шашку", nd_pick_to: "Куда? Нажмите на отмеченное место", nd_ready: "Ход сделан. Готово?", nd_bear: "Выбрасывайте шашки", nd_theirs: "{name} ходит…", nd_undo: "Вернуть", nd_done: "Готово",
      nd_skip_you: "Ходов нет, ход переходит сопернику", nd_skip_opp: "У соперника нет ходов, ваш ход", nd_open_you: "Кубики: вы {a}, соперник {b}. Начинаете вы", nd_open_opp: "Кубики: вы {a}, соперник {b}. Начинает соперник",
      nd_head: "С головы за ход снимают одну шашку", nd_pips: "Осталось пути: {n}", nd_win: "Вы первым выбросили все шашки. У соперника осталось {n}", nd_lose: "Соперник выбросил все шашки. У вас осталось {n}",
      nd_mars_win: "Марс! Соперник не выбросил ни одной шашки", nd_mars_lose: "Марс: вы не успели выбросить ни одной шашки", nd_stuck: "Ни у кого не осталось ходов", nd_st_me: "Вы выбросили", nd_st_opp: "Соперник выбросил", nd_st_turns: "Ходов",
      g_sea: "Морской бой", g_sea_d: "Море 8×8, 7 кораблей. Найдите и потопите корабли соперника.", 
      se_rules: "Побеждает тот, кто первым потопит все 7 кораблей. Попали — стреляете ещё раз.", se_place: "Расставьте корабли", se_place_hint: "Перетащите корабль, чтобы переставить. Нажмите, чтобы повернуть.",
      se_mix: "Перемешать", se_ready: "Готово", se_wait_place: "Соперник расставляет корабли…", se_ready_hint: "Ваши корабли готовы. Бой начнётся, когда соперник будет готов.", se_opp_ready: "Готов", se_opp_placing: "Расставляет корабли…",
      se_fire: "Ваш ход — стреляйте!", se_again: "Попадание! Ещё выстрел", se_theirs: "{name} стреляет…", se_result: "Результат", se_view: "Посмотреть море",
      se_all_win: "Все корабли соперника потоплены", se_all_lose: "Все ваши корабли потоплены", se_st_sunk: "Потоплено", se_st_acc: "Точность", se_st_shots: "Выстрелов",
      g_pool: "Бильярд", g_pool_d: "Русский бильярд (Американка): 15 шаров, любой шар в любую лузу. Кто забил 8 шаров — выиграл.", 
      pl_rus_rules: "Американка: любой шар в любую лузу. Кто забил 8 шаров — выиграл. После фола соперник ставит биток куда угодно.", pl_r_rus8_you: "Вы забили 8 шаров", pl_r_rus8_opp: "Соперник забил 8 шаров",
      pl_call8: "Заказывать лузу для шара 8", pl_call8_d: "Если 8 упадёт не в заказанную лузу — поражение.",
      pl_rerack: "Шар 8 упал на разбое — расстановка заново", pl_foul_scratch: "Фол: биток в лузе", pl_foul_no_hit: "Фол: ни один шар не задет",
      pl_foul_wrong_first: "Фол: сначала нужно задеть свой шар", pl_foul_no_rail: "Фол: после удара ни один шар не коснулся борта", pl_foul_timeout: "Фол: время вышло",
      pl_bih: "{name} — шар с руки", pl_assigned: "{name}: {g}", pl_solids: "Сплошные (1–7)", pl_stripes: "Полосатые (9–15)", pl_cont: "{name} продолжает", pl_cont_you: "Вы продолжаете",
      pl_bad_place: "Сюда нельзя поставить биток", pl_open: "Стол открыт", pl_shot: "Удар {n}",
      pl_h_break: "Разбой: двигайте биток за линией, цельтесь и тяните силу", pl_h_bih: "Шар с руки: передвиньте биток куда угодно",
      pl_h_eight: "Шар 8: выберите лузу (нажмите на лузу)", pl_h_aim: "Нажмите или ведите по столу — прицел; внизу тяните силу вправо", pl_h_wait: "{name} бьёт…",
      pl_fine: "Точный прицел", pl_spin_lbl: "Вращение", pl_pull: "Сила: тяните вправо →", pl_spin_hint: "Куда бить по битку: верх — накат, низ — оттяжка",
      pl_exit_q: "Выйти из игры? Вам засчитается поражение.",
      pl_r_eight_you: "Вы правильно забили шар 8", pl_r_eight_opp: "Соперник забил шар 8",
      pl_r_eight_early_you: "Шар 8 забит раньше времени", pl_r_eight_early_opp: "Соперник забил шар 8 раньше времени",
      pl_r_eight_foul_you: "Шар 8 забит с фолом", pl_r_eight_foul_opp: "Соперник забил шар 8 с фолом",
      pl_r_eight_pocket_you: "Шар 8 упал не в заказанную лузу", pl_r_eight_pocket_opp: "Шар 8 соперника упал не в ту лузу",
      pl_potted_lbl: "забитые шары", pl_shots: "{n} ударов", pl_look: "Посмотреть стол",
      pl_share_win: "Выиграл в бильярд в DAVRA! 🎱🏆 Попробуй и ты:", pl_share_lose: "Сыграл в бильярд (8 Ball Pool) в DAVRA 🎱 Помоги отыграться:",
      leave_q: "Выйти из игры и закрыть комнату? Вам засчитается поражение.", leave_q_bot: "Закрыть игру с ботом? Игра закончится поражением.",
     
      g_durak: "Дурак", g_durak_d: "Обычный дурак: 2–4 игрока, каждый сам за себя. Кто остался с картами — дурак.",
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
      exit_q: "Выйти из комнаты? Игра остановится, и вы будете считаться дураком.", sound_on: "Звук включён", sound_off: "Звук выключен", gmus_on: "Музыка включена", gmus_off: "Музыка выключена", g_108: "108", g_108_d: "Избавьтесь от карт первым.",
      cards_title: "Карточные игры",
      fx_hint: "Откроется комната, и вы отправите ссылку. Играют от 2 до 4 человек, ждать всех не нужно.", fx_hint2: "Откроется комната, и вы отправите ссылку другу.",
      fx_invite: "Позвать друга", fx_begin: "Начать", fx_need2: "Нужен ещё 1 игрок, и можно начинать", fx_wait_owner: "Игру начнёт {name}", fx_empty: "Свободно", fx_owner: "Хозяин комнаты", fx_teams4: "Вчетвером играют 2 на 2",
      fx_watch: "Вы смотрите игру", fx_watch_dm: "После этого раунда кости раздадут и вам", fx_watch_round: "После этого раунда карты раздадут и вам", fx_watch_game: "Вы вступите в следующую игру", fx_watch_bot: "Не ждать, играть с ботом", fx_watchers: "Ждут: {n}",
      fx_sub: "Играет бот", fx_sub_me: "Вместо вас играет бот", fx_back: "Вернуться в игру", fx_kick: "Убрать", fx_kick_q: "Если убрать бота, игра начнётся заново с остальными. Убрать?", fx_kicked: "Хозяин комнаты начал игру заново без вас",
      fx_leave: "Выйти из игры", fx_leave_q: "Вместо вас будет играть бот. До конца игры можно вернуться. Выйти?", fx_leave2_q: "Если не вернётесь за 1 минуту, вы проиграете. Выйти?", fx_leave_note: "Через 20 секунд вместо вас сыграет бот",
      fx_owner_now: "Теперь вы хозяин комнаты", fx_came: "{name} в комнате", fx_seated: "Вы вступили в игру", fx_away: "Вместо {name} играет бот", fx_returned: "{name} снова в игре", fx_reset: "Новый игрок: счёт у всех с нуля",
      fx_over: "Игра окончена", fx_here: "В комнате: {n}", fx_left_opp: "Соперник вышел и не вернулся", fx_left_you: "Вы не вернулись вовремя", f_friends: "Друзья",
      f_1v1: "1 на 1", f_3p: "На троих", f_2v2: "2 на 2", f_222: "2:2:2 (команды)", rules: "Правила",
      r_five: "5 карт в руке", r_five_d: "Каждому по 5 карт. 5 одной масти ходят вне очереди, Москвы и 4 концов нет",
      r_must: "Бить обязательно", r_must_d: "Если можно побить, сбрасывать нельзя",
      r_decline: "Можно отказаться от «спелой» руки", r_decline_d: "Игрок с правом хода вне очереди может от него отказаться",
      r_ltrump: "Последняя карта меняет козырь", r_ltrump_d: "Когда колода кончается, масть последней взятой закрытой карты становится козырем",
      r_trumps: "Вне очереди только с 4 козырями", r_trumps_d: "Если включено, вне очереди ходят только 4 козыря. Иначе любые 4 одной масти",
      r_moskva: "Москва ходит вне очереди", r_moskva_d: "3 туза, один из них козырный: такая рука ходит первой",
      r_moskva_all: "Что сбрасывается при Москве", mk_aces: "3 туза (один козырный)", mk_all: "Все 4 карты",
      r_konca: "4 конца ходят вне очереди", r_konca_d: "4 карты, все тузы или десятки (можно вперемешку): ходят первыми",
      r_limit: "Порог проигрыша", r_limit_d: "Сторона, набравшая столько штрафов, проигрывает",
      r_low: "Меньше скольких очков — +4 штрафа", r_low_d: "Только в игре двух сторон (1 на 1 и 2 на 2). От порога до 59 очков +2, не взявшим карт +6. В игре трёх сторон: меньше 31 +2, без взяток +6",
      low_n: "меньше {n}", r_over: "Если порог превысили несколько", over_most: "Проигрывает тот, у кого больше", over_all: "Проигрывают все",
      r_next: "Кто начинает следующий раунд", nx_taker: "Взявший последнюю взятку", nx_rotate: "По очереди", nx_random: "Случайно",
      players_n: "Игроки: {n}/{c}", team: "Команда {n}", trump: "Козырь", deck: "В колоде: {n}", deck_s: "Колода: {n}",
      pen: "Штраф", pts: "Очки", my_pts: "Ваши очки: {n}", cards_n: "{n} карт", took_n: "взял: {n}",
      act_lead: "Ходить", act_beat: "Бить", act_down: "Сбросить", act_special: "Ход вне очереди", act_skip: "Отказаться",
      st_lead: "Ваш ход", st_respond: "Нужно карт: {n}. Бейте или сбрасывайте",
      st_offer: "У вас особая рука! Ходить вне очереди?", b_need: "Выберите карт: {n}", b_cant: "Эти карты не бьют", st_offer4: "У вас {n} козыря! Пойдёте вне очереди?", st_offer4me: "У вас {n} козыря! Пойдёте всеми сразу?", act_all: "Все {n} козыря", st_wait: "{name} думает…",
      round_res: "Итоги {n}-го раунда", choose_n: "Нужно выбрать карт: {n}",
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
      k_play: "Сбросить", k_lift: "Взять", k_pick_first: "Сначала выберите карту", k_cant_play: "Эту карту сейчас нельзя сбросить", act_draw: "Взять карту", act_pass: "Пропустить", act_take: "Взять штраф ({n})", choose_suit: "Выберите масть",
      k_st_play: "Ваш ход: выберите карту или возьмите", k_st_draw: "Ваш ход: выберите карту или возьмите",
      k_st_drawn: "Выберите карту и сбросьте или пропустите", k_st_pen: "Вам штраф {n} карт! Верните или возьмите",
      k_st_cover: "Покройте открытую карту", k_out: "выбыл", k_zero: "обнулился!", k_exact_ev: "Ровно 108!",
      k_suit_now: "Текущая масть", k_pen_info: "Штраф: {n} карт", k_pts: "{n} очков",
      g_chess_d: "Классические шахматы: часы, бот трёх уровней, предложение ничьей и история ходов.",
      
      tc_none: "Без часов", "tc_1+0": "1 мин", "tc_3+2": "3 + 2", "tc_5+0": "5 мин", "tc_10+0": "10 мин", "tc_15+10": "15 + 10", "tc_30+0": "30 мин", c_style: "Доска и фигуры",
      c_you_check: "Шах! Защитите короля", c_opp_think: "{name} думает…", c_clock_hint: "Часы пойдут после первого хода обеих сторон",
      c_draw: "½ Ничья", c_draw_q: "Предложить сопернику ничью?", c_draw_sent: "Предложение ничьей отправлено. Ждём ответа.",
      c_draw_got: "Соперник предлагает ничью", c_accept: "Принять", c_decline: "Отклонить", c_draw_declined: "Предложение ничьей отклонено",
      c_promo: "Во что превратить пешку?", c_q: "Ферзь", c_r: "Ладья", c_b2: "Слон", c_n: "Конь",
      c_view: "Посмотреть доску", c_live: "Текущая позиция ▶", c_hist: "Вы смотрите ход {n}",
      c_p: "Пешка", c_mate_word: "Мат!", c_mate_by: "{p} атакует вашего короля, отступать некуда", c_mate_by_win: "{p} атакует короля соперника, отступать некуда", c_how: "Как получился мат? Повторить",
      sh_how_none_you: "Все ваши шашки побиты", sh_how_none_opp: "Все шашки соперника побиты", sh_how_stuck_you: "Ваши шашки заперты, ходов нет", sh_how_stuck_opp: "Шашки соперника заперты, ходов нет",
      c_mate_win: "Мат! Королю соперника некуда уйти", c_mate_loss: "Мат: вашему королю некуда уйти",
      c_timeout_win: "У соперника кончилось время", c_timeout_loss: "Ваше время кончилось",
      c_r_stalemate: "Пат: ходить некуда, но шаха нет", c_r_timeout_draw: "Время кончилось, но у соперника не хватает сил для мата",
      c_r_repetition: "Позиция повторилась 3 раза", c_r_fifty: "50 ходов без взятий и ходов пешкой",
      c_r_material: "Ни у кого не хватает сил для мата", c_r_agreement: "Игроки согласились на ничью",
      c_moves_n: "{n} ходов", c_start: "Начальная позиция",
    
    },
  };

  // ---------------- holat ----------------
  const PCS = ["std", "p1", "p2", "p3", "uz", "wood"]; // shashka tosh to'plamlari (rasmlar: /static/checkers/<nom>_{w,b,kw,kb}.webp)
  // ko'rinishlar: kalit -> [CSS sinfi boshi, variantlar]; birinchisi standart
  const LOOK_SETS = {
    tbl: ["tbl-", ["wood", "emerald", "navy", "burgundy", "graphite", "marble"]],
    deck: ["cards-", ["classic", "black", "emerald", "ruby", "rishton", "marble"]],
    dtbl: ["dtbl-", ["classic", "navy", "burgundy", "graphite", "wood", "marble"]],
    dom: ["dom-", ["classic", "black", "marble", "wood", "navy", "ruby"]],
    wtr: ["wtr-", ["bright", "deep", "lagoon", "sunset", "ice", "night"]], // dengiz jangi: suv va kemalar
    shp: ["shp-", ["color", "steel", "wood", "gold", "white", "neon"]],
    nbd: ["nbd-", ["walnut", "emerald", "marble", "ivory", "ruby", "navy"]], // narda: taxta va toshlar
    npc: ["npc-", ["classic", "wood", "marble", "metal", "rishton", "plain"]],
  };
  const lkGet = (k) => { const v = localStorage.getItem("lk_" + k), L = LOOK_SETS[k][1]; return L.includes(v) ? v : L[0]; };
  const S = {
    lang: localStorage.getItem("lang") || "uz",
    theme: "dark",
    vibe: localStorage.getItem("vibe") !== "0",
    music: localStorage.getItem("music") === "1",
    vol: Math.max(0, Math.min(1, parseFloat(localStorage.getItem("vol") || "0.8"))),
    mvol: Math.max(0, Math.min(1, parseFloat(localStorage.getItem("mvol") || "0.7"))), // musiqa ovozi (effektlardan alohida)
    appActive: true, // Telegram mini ilova yig'ilganda false
    quick: { game: localStorage.getItem("quickGame") || "durak" },
    boardStyle: localStorage.getItem("board") || "marble",
    pcStyle: localStorage.getItem("pcs") || "p3",
    tbl: lkGet("tbl"), deck: lkGet("deck"), dtbl: lkGet("dtbl"), dom: lkGet("dom"), wtr: lkGet("wtr"), shp: lkGet("shp"), nbd: lkGet("nbd"), npc: lkGet("npc"), // stol, karta, domino ko'rinishi (har kim o'zi)
    cPcs: (["cburnett", "fantasy", "celtic", "spatial", "chessnut", "rhosgfx"].includes(localStorage.getItem("cpcs")) ? localStorage.getItem("cpcs") : "cburnett"),
    plTablePref: localStorage.getItem("plTable") || "green",
    plCue: localStorage.getItem("plCue") || "classic",
    gMusic: localStorage.getItem("gmus") !== "0",
    nyMusic: localStorage.getItem("nymus") !== "0", // yangi yil kuyi (menyuda, bosh sahifadagi ♪)
    sound: localStorage.getItem("sound") !== "0",
    tab: "home",
    me: null, record: null, botUsername: "",
    room: null, ws: null, wsCode: null, selected: [], reconnectTimer: null,
    create: { game: "shashka", vs_bot: true, level: "medium", visibility: "private", fmt: "1v1" },
    rulesBy: {
      bura: { five_cards: false, must_beat: false, can_decline: true, only_trumps: true, last_trump: true, moskva: false, moskva_all: false,
        konca: false, limit: 12, low: 30, over: "most", next: "taker" },
      k108: { hand: 4, six: "1", seven: "2", eight: "self", king_spades: false, exact_win: false, last_seven: false,
        six_return: true, till_one: false, only_high: false, eight_until: false, ten_reverse: false, nine_zero: false,
        zero_107: false, eliminate: false },
      chess: { time: "10+0" },
      shashka: { time: "10" },
      durak: { perevod: false },
      domino: { variant: "draw", target: 0 },
      pool: { kind: "rus", call8: false },
      sea: { time: "10" },
      narda: { time: "10" },
    },
    seenRound: null,
    rulesOpen: {},
  };
  const RULE_DEFAULTS = JSON.parse(JSON.stringify(S.rulesBy)); // "standart qoidalar"

  // ruscha son bilan so'z moslashuvi: 1 очко, 2 очка, 5 очков
  const RU_FORMS = [["карта", "карты", "карт"], ["очко", "очка", "очков"], ["ход", "хода", "ходов"], ["удар", "удара", "ударов"],
    ["игра", "игры", "игр"], ["победа", "победы", "побед"], ["поражение", "поражения", "поражений"], ["ничья", "ничьи", "ничьих"], ["козырь", "козыря", "козырей"], ["день", "дня", "дней"]];
  function ruNum(s) {
    return s.replace(/(\d+) ([а-яё]+)/g, (m, n, w) => {
      const f = RU_FORMS.find((x) => x[1] === w || x[2] === w);
      if (!f) return m;
      const d = n % 10, h = n % 100;
      return `${n} ${d === 1 && h !== 11 ? f[0] : d >= 2 && d <= 4 && (h < 12 || h > 14) ? f[1] : f[2]}`;
    });
  }
  const T = (key, vars) => {
    let s = (I18N[S.lang] && I18N[S.lang][key]) || I18N.uz[key] || key;
    if (vars) for (const k in vars) s = s.replace("{" + k + "}", vars[k]);
    if (vars && S.lang === "ru") s = ruNum(s);
    return s;
  };
  // Serverdan keladigan ogohlantirishlar o'zbekcha: rus tilida shu yerda tarjima qilinadi (tests/test_i18n.py to'liqligini tekshiradi)
  const ERR_RU = {
    "Bugungi aylantirish tugadi": "На сегодня вращения закончились",
    "Qidiruv to'xtagan. Qayta boshlang": "Поиск остановлен. Начните заново",
    "Kamida bitta o'yin belgilang": "Отметьте хотя бы одну игру",
    "Avval boshlangan o'yinni tugating": "Сначала закончите начатую игру",
    "Raqib hozir band yoki chiqib ketdi": "Соперник занят или вышел",
    "Raqib bu o'yinni tanlamagan": "Соперник не отметил эту игру",
    "Bu raqib hozir o'ynamoqchi emas": "Этот соперник сейчас не хочет играть",
    "Raqibni hozir boshqa odam chaqiryapti": "Соперника сейчас вызывает другой игрок",
    "Taklif eskirdi": "Приглашение устарело",
    "Qaytaradigan yurish yo'q": "Нет хода для возврата",
    "Hali yurishingiz kerak": "Вы ещё должны походить",
    "Noma'lum amal": "Неизвестное действие",
    "Kemalar noto'g'ri joylashgan": "Корабли расставлены неправильно",
    "Kemalar allaqachon joylangan": "Корабли уже расставлены",
    "Hozir otib bo'lmaydi": "Сейчас нельзя стрелять",
    "Bunday katak yo'q": "Такой клетки нет",
    "Bu katakka otib bo'lingan": "В эту клетку уже стреляли",
    "Avval jarimani oling yoki qaytaring": "Сначала возьмите штраф или ответьте на него",
    "Avval karta oling": "Сначала возьмите карту",
    "Avval o'yinni tugating": "Сначала завершите игру",
    "Bir xil mastli kartalarni tanlang": "Выберите карты одной масти",
    "Birinchi yurishda faqat bir xil qiymatli kartalar": "Первым ходом можно класть только карты одного достоинства",
    "Botni faqat xona egasi chiqara oladi": "Убрать бота может только владелец комнаты",
    "Bozordan olib bo'lmaydi": "Нельзя брать с базара",
    "Bu karta allaqachon yopilgan": "Эта карта уже побита",
    "Bu karta bilan yopib bo'lmaydi": "Этой картой нельзя побить",
    "Bu karta sizda yo'q": "У вас нет этой карты",
    "Bu kartalar ura olmaydi": "Эти карты не бьют",
    "Bu kartani tashlab bo'lmaydi": "Этой картой нельзя ходить",
    "Bu o'yin hali tayyor emas": "Эта игра ещё не готова",
    "Bu o'yin uchun tezkor o'yin yo'q": "Для этой игры нет быстрого поиска",
    "Bu o'yinchi qaytib keldi": "Этот игрок вернулся",
    "Bu tosh sizda yo'q": "У вас нет этой кости",
    "Bu toshni qo'yib bo'lmaydi": "Эту кость нельзя поставить",
    "Bu uchga qo'yib bo'lmaydi": "С этой стороны поставить нельзя",
    "Bu zarba allaqachon qabul qilingan": "Этот удар уже принят",
    "Bugungi bonus olingan": "Сегодняшний бонус уже получен",
    "Bundan ko'p tashlab bo'lmaydi": "Больше подкинуть нельзя",
    "Bunday kartalar qo'lingizda yo'q": "У вас нет таких карт",
    "Bunday jumboq yo'q": "Такой задачи нет",
    "Bunday vazifa yo'q": "Такого задания нет",
    "Bunday yurish mumkin emas": "Так ходить нельзя",
    "Bunday yurish yo'q": "Такого хода нет",
    "Durang taklifi yo'q": "Ничью никто не предлагал",
    "Durangni har bir o'yinchi 5 yurish qilgandan keyin taklif qilish mumkin": "Ничью можно предложить после 5 ходов каждого игрока",
    "Durangni har yurishda taklif qilib bo'lmaydi": "Нельзя предлагать ничью каждый ход",
    "Faqat stolda bor qiymatdagi kartani tashlash mumkin": "Подкидывать можно только карты того же достоинства, что на столе",
    "G'olib bu uchrashuvda o'ynamagan": "Победитель не играл в этом матче",
    "Hozir boshlab bo'lmaydi": "Сейчас начать нельзя",
    "Hozir ko'tarib bo'lmaydi": "Сейчас нельзя взять карты",
    "Hozir mumkin emas": "Сейчас нельзя",
    "Hozir sizning navbatingiz emas": "Сейчас не ваш ход",
    "Hozir tashlab bo'lmaydi": "Сейчас подкинуть нельзя",
    "Hozir taslim bo'lib bo'lmaydi": "Сейчас сдаться нельзя",
    "Hozir yopib bo'lmaydi": "Сейчас отбиваться нельзя",
    "Hozir yurish mumkin emas": "Сейчас ходить нельзя",
    "Hozir zarba berib bo'lmaydi": "Сейчас бить нельзя",
    "Juda ko'p karta": "Слишком много карт",
    "Juda ko'p so'rov. Biroz kuting": "Слишком много запросов. Подождите немного",
    "Juda ko'p xona yaratildi. Bir daqiqa kuting": "Создано слишком много комнат. Подождите минуту",
    "Juda tez. Biroz kuting": "Слишком быстро. Подождите немного",
    "Kamida 2 o'yinchi kerak": "Нужно минимум 2 игрока",
    "Karta olindi: tashlang yoki o'tkazing": "Карта взята: сходите или пропустите ход",
    "Keyingi o'yinchida karta yetarli emas": "У следующего игрока недостаточно карт",
    "Mast tanlang": "Выберите масть",
    "Mukofot olingan": "Награда уже получена",
    "Navbat sizda emas": "Сейчас не ваш ход",
    "Navbatsiz yurasizmi yoki yo'qmi, tanlang": "Выберите: ходить вне очереди или нет",
    "Noma'lum amal": "Неизвестное действие",
    "Noma'lum harakat": "Неизвестное действие",
    "Noma'lum yurish": "Неизвестный ход",
    "Noto'g'ri format": "Неверный формат",
    "Noto'g'ri katak": "Неверная клетка",
    "Noto'g'ri tosh": "Неверная кость",
    "Noto'g'ri yurish": "Неверный ход",
    "Noto'g'ri zarba": "Неверный удар",
    "O'tkazib bo'lmaydi": "Перевести нельзя",
    "O'yin paytida sozlamalarni o'zgartirib bo'lmaydi": "Во время игры настройки менять нельзя",
    "O'yin tugagan": "Игра окончена",
    "O'yinni xona egasi boshlaydi": "Игру начинает владелец комнаты",
    "Olinadigan jarima yo'q": "Штрафа нет",
    "Oq shar joyi noto'g'ri": "Неверное место для белого шара",
    "Oq sharni bu yerga qo'yib bo'lmaydi": "Белый шар сюда поставить нельзя",
    "Oq sharni stolga qo'ying": "Поставьте белый шар на стол",
    "Raqib revanchni rad etdi": "Соперник отказался от реванша",
    "Revanch mumkin emas": "Реванш невозможен",
    "Revansh so'ralgan: sozlamalar o'zgarmaydi": "Реванш уже предложен: настройки не меняются",
    "Sharlar hali harakatda": "Шары ещё катятся",
    "Siz allaqachon o'yindan chiqqansiz": "Вы уже вышли из игры",
    "Siz bu xonada emassiz": "Вы не в этой комнате",
    "Bu o'yin tugagan yoki topilmadi": "Эта игра закончилась или не найдена",
    "Bu o'yinda joy yo'q": "В этой игре нет места",
    "Bunday o'yin yo'q": "Такой игры нет",
    "Sozlamalarni faqat xona egasi o'zgartiradi": "Настройки меняет только владелец комнаты",
    "Taklif allaqachon yuborilgan": "Предложение уже отправлено",
    "Telegram orqali oching": "Откройте через Telegram",
    "Uchrashuv topilmadi": "Матч не найден",
    "Urish majburiy": "Бить обязательно",
    "Vaqt tugadi": "Время вышло",
    "Vazifa hali bajarilmagan": "Задание ещё не выполнено",
    "Xona to'la": "Комната заполнена",
    "Xona to'lgan yoki o'yin boshlangan": "Комната заполнена или игра уже началась",
    "Xona topilmadi": "Комната не найдена",
    "Yana 1 kishi qo'shilsa, boshlay olasiz": "Нужен ещё 1 игрок, чтобы начать",
    "Yo'nalish noto'g'ri": "Неверное направление",
    "Yurishingiz bor": "У вас есть ход",
    "Zarba juda kuchsiz": "Удар слишком слабый",
  };
  const errText = (m) => {
    if (S.lang !== "ru" || !m) return m;
    if (ERR_RU[m]) return ERR_RU[m];
    const n = (/\d+/.exec(m) || [""])[0];
    if (/^\d+ ta karta tanlang$/.test(m)) return `Выберите карты: ${n}`;
    if (/ marta durang taklif qilish mumkin$/.test(m)) return `За игру можно предложить ничью не больше ${n} раз`;
    return m;
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const view = $("#view");

  function initData() {
    if (tg && tg.initData) return tg.initData;
    const dev = new URLSearchParams(location.search).get("dev"); // faqat DEV_MODE serverda
    return dev ? "dev:" + dev : "";
  }

  const API_WAIT = 15000; // javob kelmasa cheksiz kutilmaydi (telefonda uzilgan ulanish "osilib" qolishi mumkin)
  async function api(path, opts = {}) {
    const ab = new AbortController(), tm = setTimeout(() => ab.abort(), opts.wait || API_WAIT);
    let res, data;
    try {
      res = await fetch("/api" + path, {
        method: opts.method || "GET", keepalive: !!opts.keep, signal: ab.signal,
        headers: { "Content-Type": "application/json", "X-Init-Data": initData() },
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
      data = await res.json().catch((e) => { if (ab.signal.aborted) throw e; return {}; });
    } catch (e) { const err = new Error(T("net_slow")); err.net = true; throw err; }
    finally { clearTimeout(tm); }
    if (res.status >= 502 && res.status <= 504) { const err = new Error(T("net_slow")); err.net = true; throw err; } // server yangilanayotganda
    if (!res.ok) throw new Error(typeof data.detail === "string" ? errText(data.detail) : T("load_err"));
    return data;
  }

  // Xona ochish: javob kelmasa o'zi qayta so'raydi. rid bir xil bo'lgani uchun server ikkinchi xona ochmaydi
  async function mkRoom(body) {
    const rid = Date.now().toString(36) + Math.random().toString(36).slice(2, 10), at = S.room ? S.room.code : S.tab;
    for (let i = 0; ; i++) {
      const slow = setTimeout(() => toast(T("net_wait")), 1500);
      try {
        const room = await api("/rooms", { method: "POST", body: { ...body, rid }, wait: [4000, 6000, 8000, 8000][i] });
        if ((S.room ? S.room.code : S.tab) !== at) throw new Error(""); // kutib turmay boshqa sahifaga o'tib ketgan
        return room;
      } catch (e) {
        if (!e.net || i >= 3 || (S.room ? S.room.code : S.tab) !== at) throw e;
        toast(T("net_wait"));
        await new Promise((ok) => setTimeout(ok, 700 * (i + 1)));
      } finally { clearTimeout(slow); }
    }
  }

  function toast(msg) {
    if (!msg) return;
    const el = $("#toast");
    el.textContent = msg; el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (el.hidden = true), 2200);
  }

  // ishlab chiqish rejimida (?dev=) ovoz/tebranish xatolari konsolga yoziladi
  const DEV = /[?&]dev=/.test(location.search);
  const dwarn = (...a) => { if (DEV) console.warn("[davra]", ...a); };

  // tebranish: Telegram HapticFeedback (6.1+). iOS'da navigator.vibrate ishlamaydi — ishlatilmaydi.
  const Hap = (() => {
    function hf() {
      if (!S.vibe || !tg || !tg.HapticFeedback) return null;
      try { if (tg.isVersionAtLeast && !tg.isVersionAtLeast("6.1")) return null; } catch (e) {}
      return tg.HapticFeedback;
    }
    const call = (fn) => { const h = hf(); if (h) { try { fn(h); } catch (e) { dwarn("haptic", e); } } };
    return {
      sel: () => call((h) => h.selectionChanged()),
      impact: (k = "light") => call((h) => h.impactOccurred(k)), // light | medium | heavy | rigid | soft
      note: (k) => call((h) => h.notificationOccurred(k)), // success | error | warning
    };
  })();
  function haptic(kind = "light") { Hap.impact(kind); }

  // ---------------- tovushlar (WebAudio bilan sintez) ----------------
  // Shinalar: master (boshqa o'yinlar effektlari) · shBus (shashka effektlari, yumshoq limiter) · musicBus (musiqa, alohida ovoz)
  let audioCtx = null, master = null, noiseBuf = null, shBus = null, shSynth = null, musicBus = null;
  function actx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      master = audioCtx.createGain(); master.gain.value = S.vol;
      const comp = audioCtx.createDynamicsCompressor();
      master.connect(comp); comp.connect(audioCtx.destination);
      // limiter faqat cho'qqilarni ushlaydi (oddiy kompressor kabi hamma ovozni "siqmaydi")
      shBus = audioCtx.createGain(); shBus.gain.value = S.vol;
      const lim = audioCtx.createDynamicsCompressor();
      lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
      shBus.connect(lim); lim.connect(audioCtx.destination);
      // sintez zaxira ovozlari: limiter oldidan pasaytiriladi (umumiy kompressorsiz ular balandroq chiqadi)
      shSynth = audioCtx.createGain(); shSynth.gain.value = 0.6; shSynth.connect(shBus);
      musicBus = audioCtx.createGain(); musicBus.gain.value = S.mvol; musicBus.connect(audioCtx.destination);
      audioCtx.onstatechange = () => { dwarn("audio state", audioCtx.state); if (audioCtx.state === "running") { try { Music.update(); } catch (e) {} } };
    }
    if (audioCtx.state !== "running") resumeAudio(); // iOS: "suspended" yoki "interrupted"
    loadSamples(audioCtx);
    return audioCtx;
  }
  function resumeAudio() {
    try { const p = audioCtx.resume(); if (p && p.catch) p.catch((e) => dwarn("resume", e)); } catch (e) { dwarn("resume", e); }
  }
  // ovoz balandligini silliq o'zgartirish (chirsillamasin)
  function rampGain(node, v) {
    if (!node || !audioCtx) return;
    try { node.gain.cancelScheduledValues(audioCtx.currentTime); node.gain.setTargetAtTime(v, audioCtx.currentTime, 0.06); } catch (e) { node.gain.value = v; }
  }
  // yozib olingan tovushlar (Kenney, CC0)
  // Hammasi ~3,5 MB: ilova ochilganda faqat umumiylari, o'yinnikilar o'yinga kirganda yuklanadi. Ro'yxatdan tushib qolgani birinchi chalinganda so'raladi.
  const SND_BASE = ["move1", "move2", "move3", "notify", "capture", "card", "slide", "take", "bell", "win"];
  const SND_CARD = ["ktake", "kbito", "kturn", "kwin", "klose", "cplace1", "cplace2", "cplace3", "cslide1", "cslide2", "cshove", "cfan", "shuffle"];
  const SND_GAME = {
    shashka: ["smove1", "smove2", "scap1", "scap2", "ssel", "sstart", "sking", "swin", "slose", "lose"], chess: ["cmove", "ccap", "ccheck", "cmate", "lose"],
    durak: SND_CARD, bura: SND_CARD, k108: SND_CARD, domino: [...SND_CARD, "lose"], sea: ["lose"], narda: ["lose"],
    pool: ["pball1", "pball2", "pball3", "pball4", "pcue1", "pcue2", "pcue3", "prail1", "prail2", "prail3", "ppocket1", "ppocket2", "ppocket3", "pwin", "plose"],
  };
  // har fayl holati: "loading" | "ok" | "fail". Yuklangan fayl qayta so'ralmaydi; 3 urinishdan keyin ham
  // yuklanmagani 30 soniyadan so'ng (keyingi ovoz chaqirilganda) yana sinab ko'riladi.
  const samples = {}, sampleSt = {};
  const SND_VER = { ssel: 2, smove1: 3, scap1: 2, scap2: 2 }; // almashtirilgan ovozlar keshdan yangilanishi uchun
  function fetchSample(a, n, attempt = 1) {
    sampleSt[n] = { s: "loading" };
    fetch(`/static/sounds/${n}.wav?v=${SND_VER[n] || 1}`).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
      .then((buf) => new Promise((res, rej) => { const p = a.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); }))
      .then((b) => { samples[n] = b; sampleSt[n] = { s: "ok" }; })
      .catch((e) => {
        dwarn("sample", n, "urinish " + attempt, e);
        if (attempt < 3) setTimeout(() => fetchSample(a, n, attempt + 1), 1500 * attempt);
        else sampleSt[n] = { s: "fail", at: Date.now() };
      });
  }
  function loadSamples(a) {
    const now = Date.now(), g = S.room ? S.room.game : S.tab === "create" ? S.create.game : "";
    for (const n of [...(SND_GAME[g] || []), ...SND_BASE]) {
      const st = sampleSt[n];
      if (!st || (st.s === "fail" && now - st.at > 30000)) fetchSample(a, n);
    }
  }
  // shashka namunalari balandligi o'lchab tenglashtirilgan (eng baland 100 ms RMS bo'yicha)
  const SH_GAIN = { smove2: 1, scap2: 1, sking: 1, swin: 1, slose: 1, smove1: 1, scap1: 1, sstart: 0.68, ssel: 1, bell: 0.72, win: 0.77, lose: 0.82 };
  let voices = 0; const lastAt = {};
  let synthOut = null; // shashka zaxira ovozlari uchun vaqtincha chiqish (shSynth), aks holda master
  function play(a, name, t, gain = 1, rate = 1, bus = null) {
    const b = samples[name];
    if (!b) { if (!sampleSt[name]) fetchSample(a, name); return false; }
    if (bus) { // shashka: bir xil tovush 35 ms ichida takrorlanmaydi, bir vaqtda ko'pi bilan 8 ta ovoz
      if (lastAt[name] != null && Math.abs(t - lastAt[name]) < 0.035) return true;
      if (voices >= 8) return true;
      lastAt[name] = t;
      gain *= SH_GAIN[name] || 1;
    }
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = b; g.gain.value = gain; src.playbackRate.value = rate;
    src.connect(g); g.connect(bus || synthOut || master); src.start(t);
    voices++;
    src.onended = () => { voices--; try { src.disconnect(); g.disconnect(); } catch (e) {} };
    return true;
  }
  let moveN = 0;
  // iPhone (Telegram WebView): ovoz faqat foydalanuvchi teginganda ochiladi. Har teginishda tekshiriladi
  // (ilova fonga o'tib qaytganda iOS kontekstni "interrupted" qilib qo'yadi), birinchi marta jim bufer chalinadi.
  let audioUnlocked = false, audioDirty = false;
  // Ilova fonga o'tib qaytganda iOS ba'zan kontekstni "running" deb ko'rsatib, aslida ovoz chiqarmaydi.
  // Shuning uchun qaytgandan keyingi birinchi teginishda kontekst yangidan quriladi (namunalar saqlanadi).
  function rebuildAudio() {
    const old = audioCtx;
    audioCtx = null; master = null; shBus = null; shSynth = null; musicBus = null; synthOut = null; audioUnlocked = false;
    try { Amb.reset(); } catch (e) {}
    try { if (old && old.close) old.close().catch(() => {}); } catch (e) {}
    dwarn("audio rebuilt");
  }
  function markAudioDirty() { audioDirty = true; }
  document.addEventListener("visibilitychange", () => { if (document.hidden) markAudioDirty(); });
  window.addEventListener("pagehide", markAudioDirty);
  function unlockAudio() {
    if (!S.sound && !S.gMusic) return;
    try {
      if (audioDirty && audioCtx) { audioDirty = false; rebuildAudio(); }
      const a = actx();
      if (!audioUnlocked) {
        const src = a.createBufferSource(); src.buffer = a.createBuffer(1, 1, 22050);
        src.connect(a.destination); src.start(0); audioUnlocked = true;
      }
    } catch (e) { dwarn("unlock", e); }
  }
  ["touchend", "pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, unlockAudio, { passive: true, capture: true }));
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
    src.connect(bp); bp.connect(g); g.connect(synthOut || master); src.start(t); src.stop(t + dur + 0.02);
    if (thump) {
      const o = a.createOscillator(), g2 = a.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(thump, t); o.frequency.exponentialRampToValueAtTime(thump * 0.55, t + 0.09);
      g2.gain.setValueAtTime(gain * 0.9, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o.connect(g2); g2.connect(synthOut || master); o.start(t); o.stop(t + 0.12);
    }
  }
  // qo'ng'iroqsimon ohang
  function bell(a, t, freq, dur = 0.4, vol = 0.16, type = "sine") {
    [[1, vol], [2, vol * 0.35], [3, vol * 0.12]].forEach(([k, v]) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = k === 1 ? type : "sine"; o.frequency.value = freq * k;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur / k);
      o.connect(g); g.connect(synthOut || master); o.start(t); o.stop(t + dur + 0.05);
    });
  }
  function sfx(kind) {
    if (kind === "win" || kind === "kwin") NYFx.win(); // ovoz o'chiq bo'lsa ham
    if (!S.sound) return;
    try {
      const a = actx(), t = a.currentTime + 0.01;
      const mv = () => "move" + (1 + (moveN++ % 3));
      if (kind.startsWith("c_")) { // shaxmat tovushlari (ElevenLabs); yuklanmagan bo'lsa eski tovushlarga qaytadi
        const nm = { c_move: "cmove", c_cap: "ccap", c_check: "ccheck", c_mate: "cmate" }[kind];
        if (nm && play(a, nm, t)) return;
        kind = { c_move: "move", c_cap: "capture", c_check: "check", c_mate: "check" }[kind] || "move";
      }
      if (kind === "move" && play(a, mv(), t)) return;
      if (kind === "capture" && play(a, "capture", t)) return;
      // shashka tovushlari alohida: shSfx() (pastda)
      if (kind === "check" && samples.bell && play(a, mv(), t)) { play(a, "bell", t + 0.04, 0.45); return; }
      if (kind === "card" && play(a, moveN++ % 2 ? "card" : "slide", t)) return;
      if (kind === "take" && play(a, "take", t)) return;
      if (kind === "tap" && play(a, "move3", t, 0.4)) return;
      if (kind === "click") { knock(a, t, { freq: 3400, q: 2, gain: 0.12, dur: 0.018, thump: 0 }); return; }
      if (kind === "win" && !NY.info()) confetti(); // bayramda o'rniga mushak
      // mukofot tovushi (Pixabay): g'alaba va kunlik bonus/vazifa
      if ((kind === "win" || kind === "reward") && play(a, "win", t, 0.8)) return;
      if (kind === "lose" && play(a, "lose", t)) return; // yutqazish (Pixabay: floraphonic "Violin lose 4")
      if (kind === "reward") kind = "notify";
      if (kind === "notify" && play(a, "notify", t, 0.7)) return;
      if (kind === "cplace" && play(a, "cplace" + (1 + (moveN++ % 3)), t)) return;
      if (kind === "cdeal" && play(a, "cslide" + (1 + (moveN++ % 2)), t, 0.7)) return;
      if (kind === "ctake" && (play(a, "ktake", t) || play(a, "cshove", t))) return;
      if (kind === "bito" && (play(a, "kbito", t, 1.3) || play(a, "cfan", t, 0.9))) return;
      if (kind === "kturn" && play(a, "kturn", t, 0.9)) return;
      if ((kind === "kwin" || kind === "klose") && play(a, kind, t, 0.95)) return;
      if (kind === "kwin") kind = "win";
      if (kind === "klose") kind = "lose";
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
    } catch (e) { dwarn("sfx", kind, e); }
  }

  function sfxAt(kind, ms) { setTimeout(() => sfx(kind), ms); }

  // ---------------- shashka tovush profillari ----------------
  // Hammasi alohida shina (shBus) va limiter orqali; namuna yuklanmagan bo'lsa sintez tovush.
  const REDUCED = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  const SH_FALLBACK = { select: "tap", move: "move", opp: "move", cap: "capture", capx: "capture", king: "check", win: "win", lose: "lose", draw: "draw" };
  function shSfx(kind) {
    if (kind === "win") NYFx.win();
    if (!S.sound || document.hidden) return; // yashirin sahifada to'planib qolib keyin birdan chalinmasin
    try {
      const a = actx(), t = a.currentTime + 0.005;
      const P = (n, g, r = 1, dt = 0) => play(a, n, t + dt, g, r, shBus);
      let ok = true;
      switch (kind) {
        case "select": ok = P("ssel", 0.5); break;                 // mayin "tiq"
        case "move": ok = P("smove2", 1.0); break;                 // o'z yurishi: doim bitta bir xil ovoz (ElevenLabs)
        case "opp": ok = P("smove2", 0.8); break;                  // raqib yurishi: xuddi shu ovoz, biroz pastroq balandlikda
        case "cap": ok = P("scap2", 1.0); break;                   // urish: doim bitta ovoz (ElevenLabs)
        case "capx": ok = P("scap2", 1.0); break;                  // ketma-ket urishda ham xuddi shu ovoz
        case "king": ok = P("sking", 0.9); break; // damka (ElevenLabs)
        case "start": ok = P("sstart", 0.8); break;               // yuklanmagan bo'lsa: uchta yumshoq "tosh terish" zarbasi
        case "win": ok = P("swin", 0.9); break; // (ElevenLabs) vizual bezak g'alaba ekranining o'zida
        case "lose": ok = P("slose", 0.85); break; // (ElevenLabs)
        case "draw": ok = P("bell", 0.38, 0.75); P("bell", 0.3, 0.89, 0.24); break; // ikki yumshoq past qo'ng'iroq
      }
      if (!ok) {
        synthOut = shSynth; // zaxira ovoz ham shashka shinasi va limiteridan o'tadi
        try {
          if (kind === "start") [0, 0.09, 0.17].forEach((d, i) => knock(a, t + d, { freq: 1500 + i * 120, gain: 0.32, dur: 0.05, thump: 150 }));
          else sfx(SH_FALLBACK[kind]);
        } finally { synthOut = null; }
      }
    } catch (e) { synthOut = null; dwarn("shSfx", kind, e); }
  }
  // shashka xonasidagi kechiktirilgan tovush/tebranishlar: xonadan chiqilganda bekor qilinadi
  let shTimers = [];
  function shLater(fn, ms) { const id = setTimeout(() => { shTimers = shTimers.filter((x) => x !== id); fn(); }, Math.max(0, ms)); shTimers.push(id); }
  function shClearTimers() { shTimers.forEach(clearTimeout); shTimers = []; }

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
    Music.update();
  });

  // ---------------- fon musiqasi (o'zimiz sintez qilamiz, mualliflik huquqisiz) ----------------
  // Yumshoq ambient akkordlar: faqat menyuda, o'yin paytida o'chadi.
  const Music = (() => {
    let bus = null, timer = null, step = 0;
    const CH = [[220, 277.18, 329.63, 415.3], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 369.99], [164.81, 207.65, 246.94, 329.63]];
    function want() { return false; } // menyu (asosiy sahifa) musiqasi butunlay o'chirilgan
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
    // yozib olingan musiqa (Pixabay): ikki trek navbatma-navbat, silliq o'tish bilan.
    // Fayllar faqat musiqa kerak bo'lganda yuklanadi; yuklanguncha sintez akkordlar.
    let tracks = null, loading = false, tIdx = 0, nextAt = 0, lastChord = 0;
    const live = new Set();
    function loadTracks(a) {
      if (loading) return;
      loading = true;
      Promise.all(["m1", "m2"].map((n) => fetch(`/static/music/${n}.mp3?v=1`).then((r) => r.arrayBuffer())
        .then((buf) => new Promise((res, rej) => { const p = a.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); }))))
        .then((bs) => { tracks = bs; }).catch(() => { loading = false; });
    }
    function playTrack(a) {
      const b = tracks[tIdx++ % tracks.length];
      const src = a.createBufferSource(), g = a.createGain();
      src.buffer = b; g.gain.value = 0.55;
      src.connect(g); g.connect(bus);
      const t = Math.max(a.currentTime + 0.05, nextAt);
      src.start(t); live.add(src); src.onended = () => live.delete(src);
      nextAt = t + b.duration - 1.0; // 1 soniya ustma-ust: treklar so'nish/kirish bilan tutashadi
    }
    function loop() {
      const a = actx();
      if (tracks) { if (a.currentTime > nextAt - 1.5) playTrack(a); }
      else if (performance.now() - lastChord > 5000) { lastChord = performance.now(); chord(); }
    }
    function start() {
      if (timer) return;
      const a = actx();
      if (a.state === "suspended") return; // foydalanuvchi bosmaguncha brauzer ruxsat bermaydi
      if (!bus) { bus = a.createGain(); bus.connect(master); }
      loadTracks(a);
      bus.gain.cancelScheduledValues(a.currentTime); bus.gain.setTargetAtTime(1, a.currentTime, 0.4);
      nextAt = 0; lastChord = 0;
      loop(); timer = setInterval(loop, 400);
    }
    function stop() {
      if (!timer) return;
      clearInterval(timer); timer = null;
      if (bus && audioCtx) {
        bus.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.3);
        const old = [...live]; live.clear();
        setTimeout(() => old.forEach((s) => { try { s.stop(); } catch (e) {} }), 1500);
      }
    }
    function update() { try { want() ? start() : stop(); } catch (e) {} try { Amb.update(); } catch (e) {} }
    document.addEventListener("visibilitychange", update);
    return { update };
  })();

  // bilyard zali muhiti: faqat bilyard xonasida, juda past ovozda, "Musiqa" sozlamasi yoqilganda
  // o'yin xonasi fon ovozi: bilyardda zal muhiti ("Musiqa" sozlamasi bilan),
  // shashkada sokin pianino (xona tepasidagi ♪ tugmasi bilan o'chadi, boshida yoqiq)
  // Foydalanuvchi qarori: hozircha o'chiq. Qayta yoqish uchun GAME_MUSIC = true (musiqa, xonadagi ♪ va Profil sozlamasi birga qaytadi).
  const GAME_MUSIC = false;
  // yangi yil kuyi: foydalanuvchi tanlagan "Kino uslubi" (pianino, violonchel); false qilinsa, kuy va ♪ yo'qoladi
  const NY_MUSIC = true;
  const AMB_TRACKS = {
    shashka: { url: "/static/music/shashka.mp3?v=1", gain: 0.1, on: () => GAME_MUSIC && S.gMusic && S.room.status === "playing" }, // faqat o'yin ketayotganda
    // yangi yil kuyi: faqat bayram kunlari va faqat menyuda (xonaga kirilsa to'xtaydi).
    newyear: { url: "/static/music/newyear.mp3?v=1", gain: 0.09, fade: 2.6, loop: [0.2, 48.2], on: () => NY_MUSIC && S.nyMusic && !S.room && !isSolo() && !!NY.info() },
  };
  const Amb = (() => {
    const bufs = {}, loading = {};
    let src = null, g = null, cur = null;
    function wantKey() {
      const k = S.room ? S.room.game : "newyear";
      const t = AMB_TRACKS[k];
      return t && S.appActive && !document.hidden && t.on() ? k : null; // effektlar (🔊) tugmasiga bog'liq emas
    }
    function start(k) {
      if (src && cur === k) return;
      if (src) stop();
      const a = actx();
      if (a.state !== "running") return; // teginishdan keyin onstatechange qayta chaqiradi
      const t = AMB_TRACKS[k];
      if (!bufs[k]) {
        if (!loading[k]) {
          loading[k] = true;
          fetch(t.url).then((r) => r.arrayBuffer())
            .then((b) => new Promise((res, rej) => { const p = a.decodeAudioData(b, res, rej); if (p && p.then) p.then(res, rej); }))
            .then((b) => { bufs[k] = b; update(); }).catch(() => { loading[k] = false; });
        }
        return;
      }
      const buf = bufs[k];
      g = a.createGain(); g.gain.value = 0.0001; g.connect(musicBus);
      src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      src.loopStart = 0.03; src.loopEnd = buf.duration - 0.03; // mp3 chetidagi bo'shliqni chetlab o'tish
      if (t.loop) { [src.loopStart, src.loopEnd] = t.loop; } // aniq takt bo'yicha tayyorlangan halqa
      src.connect(g); src.start(); cur = k;
      g.gain.setTargetAtTime(t.gain, a.currentTime, t.fade || 0.8);
    }
    function stop() {
      if (!src) return;
      const s0 = src, g0 = g; src = null; g = null; cur = null;
      try {
        g0.gain.cancelScheduledValues(audioCtx.currentTime); g0.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.35);
        setTimeout(() => { try { s0.stop(); s0.disconnect(); g0.disconnect(); } catch (e) {} }, 1800);
      } catch (e) { dwarn("amb stop", e); }
    }
    function update() { try { const k = wantKey(); k ? start(k) : stop(); } catch (e) {} }
    // ovoz kontekstini qayta qurganda eski tugunlarni tashlab yuboramiz
    function reset() { try { if (src) src.stop(); } catch (e) {} src = null; g = null; cur = null; }
    return { update, reset };
  })();

  // xona tepasidagi musiqa tugmasi (hozircha shashkada)
  const ICON_MUS_ON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/></svg>`;
  const ICON_MUS_OFF = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/><path d="M3 3l18 18"/></svg>`;
  function musBtn() {
    if (!GAME_MUSIC) return "";
    return `<button class="icon-btn snd ${S.gMusic ? "" : "off"}" data-gmus aria-label="music">${S.gMusic ? ICON_MUS_ON : ICON_MUS_OFF}</button>`;
  }
  function nyMusBtn() {
    if (!NY_MUSIC || !NY.info()) return "";
    return `<button class="icon-btn snd ny-mus ${S.nyMusic ? "" : "off"}" data-nymus aria-label="music">${S.nyMusic ? ICON_MUS_ON : ICON_MUS_OFF}</button>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-nymus]");
    if (!b) return;
    S.nyMusic = !S.nyMusic;
    localStorage.setItem("nymus", S.nyMusic ? "1" : "0");
    b.classList.toggle("off", !S.nyMusic); b.innerHTML = S.nyMusic ? ICON_MUS_ON : ICON_MUS_OFF;
    toast(T(S.nyMusic ? "gmus_on" : "gmus_off"));
    haptic("light");
    Amb.update();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-gmus]");
    if (!b) return;
    S.gMusic = !S.gMusic;
    localStorage.setItem("gmus", S.gMusic ? "1" : "0");
    document.querySelectorAll("[data-gmus]").forEach((x) => { x.classList.toggle("off", !S.gMusic); x.innerHTML = S.gMusic ? ICON_MUS_ON : ICON_MUS_OFF; });
    toast(T(S.gMusic ? "gmus_on" : "gmus_off"));
    haptic("light");
    Amb.update();
  });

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

  // ilovaga qaytganda ovozni tiklash; Telegram mini ilova yig'ilganda/ochilganda musiqa to'xtaydi/davom etadi
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && audioCtx && audioCtx.state !== "running") resumeAudio();
  });
  try {
    if (tg && tg.onEvent) {
      tg.onEvent("deactivated", () => { S.appActive = false; markAudioDirty(); Music.update(); });
      tg.onEvent("activated", () => { S.appActive = true; if (audioCtx && audioCtx.state !== "running") resumeAudio(); Music.update(); });
    }
  } catch (e) { dwarn("tg events", e); }

  // har bir tugma bosilganda yengil "tik" (o'yin ichidagi kartalar/katakchalar bundan mustasno)
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest && e.target.closest(".btn, .game, .seg button, .qsel button, .resume, .li[data-act], #tabbar button, .link");
    if (!b || b.disabled) return;
    sfx("click");
  }, { passive: true });

  // shashka xonasida doska va toshlar xona egasi tanlagani bo'yicha (ikkala o'yinchiga bir xil)
  function shEff() {
    const rl = S.room && S.room.game === "shashka" && S.room.rules ? S.room.rules : {};
    return { b: rl.board || S.boardStyle, p: rl.pcs || S.pcStyle };
  }
  function applyTheme() {
    const root = document.documentElement;
    const ef = shEff();
    root.classList.add("dark");
    root.classList.toggle("board-wood", ef.b === "wood");
    root.classList.toggle("board-blue", ef.b === "blue");
    root.classList.toggle("board-marble", ef.b === "marble");
    root.classList.toggle("board-rishton", ef.b === "rishton");
    root.classList.toggle("board-green", ef.b === "green");
    root.classList.toggle("board-ruby", ef.b === "ruby");
    PCS.forEach((x) => root.classList.toggle("pcs-" + x, ef.p === x));
    for (const k in LOOK_SETS) LOOK_SETS[k][1].forEach((x) => root.classList.toggle(LOOK_SETS[k][0] + x, S[k] === x));
    if (tg && tg.setHeaderColor && !applyTheme.done) { // rang o'zgarmaydi: Telegramga bir marta yuboriladi
      applyTheme.done = true;
      try { tg.setHeaderColor("#0a0b0d"); tg.setBackgroundColor("#0a0b0d"); tg.setBottomBarColor && tg.setBottomBarColor("#0a0b0d"); } catch (e) {}
    }
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = T(el.dataset.i18n)));
  }

  function avatarHtml(name, photo, cls = "", isBot = false) {
    if (isBot) { const bk = RIVALS[name] ? "bots/" + RIVALS[name] : ["botir", "jasur", "sardor", "malika"].includes(String(name || "").toLowerCase()) ? "bots/" + String(name).toLowerCase() : "bot"; return `<span class="avatar bot ${cls}"><img src="/static/brand/${bk}.jpg?v=1" alt="🤖"></span>`; }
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

  // qayerdan kirgan bo'lsa, o'sha joyga qaytadi: bosh sahifa doim, qolgan sahifalar o'yindan (xona, jumboq) chiqqanda
  const scrollAt = {};
  function render() {
    const y0 = window.scrollY;
    let goTo = null;
    applyTheme();
    view.classList.remove("cr-compact", "watching", "subbed");
    if (tg && tg.BackButton) {
      if (S.room || S.tab === "create" || S.tab === "cards" || S.tab === "gifts" || S.tab === "search" || isSolo()) { tg.BackButton.show(); } else { tg.BackButton.hide(); }
    }
    $("#app").classList.toggle("in-room", !!S.room);
    document.documentElement.classList.toggle("ny-room", !!S.room);
    document.documentElement.classList.toggle("ny-tab", !S.room && ["home", "online", "gifts", "rating", "account"].includes(S.tab));
    NY.apply();
    const viewKey = S.room ? "room:" + S.room.code : S.tab;
    if (viewKey !== S._viewKey && audioCtx && S.sound) loadSamples(audioCtx);
    if (viewKey !== S._viewKey) {
      // o'yinga kirish/chiqishda ekran xiralashib paydo bo'lmaydi: orqadagi qora fon bir lahza ko'rinib qolardi
      const room = !!S.room || String(S._viewKey).startsWith("room:");
      if (S._viewKey) scrollAt[S._viewKey] = y0;
      goTo = !S.room && (S.tab === "home" || room || S._viewKey === "jumboq") ? scrollAt[viewKey] || 0 : 0;
      S._viewKey = viewKey;
      view.classList.remove("enter");
      if (!room) { void view.offsetWidth; view.classList.add("enter"); }
    }
    const inGame = isSolo() || !!(S.room && S.room.status === "playing");
    try {
      if (tg) {
        if (inGame) { tg.enableClosingConfirmation && tg.enableClosingConfirmation(); tg.disableVerticalSwipes && tg.disableVerticalSwipes(); }
        else { tg.disableClosingConfirmation && tg.disableClosingConfirmation(); if (!S.room) tg.enableVerticalSwipes && tg.enableVerticalSwipes(); }
      }
    } catch (e) {}
    Music.update();
    drawInvite();
    if (goTo !== null) window.scrollTo(0, 0);
    if (S.room) return renderRoom();
    ({ home: renderHome, online: renderOnline, gifts: renderGifts, rating: renderRating, account: renderAccount, create: renderCreate, cards: renderCards, search: renderSearch }[S.tab] || renderHome)();
    if (goTo) window.scrollTo(0, goTo);
  }

  // ---------------- pastdan chiqadigan oyna: "i" (webapp/info.js) va shashka reytingi ----------------
  function closeSheet() { const el = $("#sheet"); if (el) el.remove(); return !!el; }
  function openSheet(title, body) {
    closeSheet();
    const el = document.createElement("div");
    el.id = "sheet";
    el.innerHTML = `<div class="sh-box" role="dialog"><div class="sh-h"><h2>${title}</h2><button class="sh-x" aria-label="${T("sb_close")}">✕</button></div><div class="sh-b">${body}</div></div>`;
    el.onclick = (e) => { if (e.target === el || e.target.closest(".sh-x")) { haptic(); closeSheet(); } };
    document.body.appendChild(el);
    haptic();
    return el.querySelector(".sh-b");
  }
  function openInfo(g) {
    const bal = () => `<table><tr><th>${T("sb_who")}</th><th>${T("sb_win")}</th><th>${T("sb_loss")}</th><th>${T("sb_draw")}</th></tr>${[
      ...["easy", "medium", "hard"].map((l, i) => [g === "shashka" ? `${T("rv_" + RV_LEVELS[l])} <small>${T(l)}</small>` : T("sb_botlv", { l: T(l) }), i + 1]), [T("sb_friend"), 7]]
      .map(([n, p]) => `<tr><td>${n}</td><td class="up">+${p}</td><td class="dn">−${p}</td><td>0</td></tr>`).join("")}</table>`;
    const lang = window.GAME_INFO[S.lang] || window.GAME_INFO.uz, solo = !!HOME_SOLO[g];
    // ballar hamma o'yinda bir xil (app/bal.py): shashkaning o'z bo'limi info.js da, qolganlariniki shu yerda qo'shiladi
    const score = g === "shashka" || !HOME_ROWS.flat().includes(g) ? [] : [[T("sb_how"), "BAL", [T("sb_r1"), ...(FLEX.includes(g) ? [T("sb_r3")] : []), T(solo ? "sb_r5" : "sb_r4"), T("sb_r2")]]];
    openSheet(HOME_SOLO[g] ? T(HOME_SOLO[g][0]) : T("g_" + g), [...lang[g], ...score].map(([h, ...parts]) => `<h3>${h}</h3>` + parts.map((p) =>
      p === "BAL" ? bal() : `<ul>${p.map((x) => `<li>${x}</li>`).join("")}</ul>`).join("")).join(""));
  }
  const infoBtn = () => `<button class="info-btn" id="info-btn" aria-label="${T("sb_info")}">i</button>`;

  // o'yin bali (app/bal.py): har o'yinning o'z menyusida ko'rinadi, umumiy ⭐ reytingga aloqasi yo'q
  const gName = (g) => T(HOME_SOLO[g] ? HOME_SOLO[g][0] : g === "bura" ? "bura_short" : "g_" + g);
  function balHtml(g, b) { // natija oynasida: "+2 bal" va yangi o'rin
    if (!b) return "";
    delete S.balTop[g];
    return `<div class="bal-res">${b.d ? `<b class="${b.d > 0 ? "up" : "dn"}">${T("bal_chip", { d: (b.d > 0 ? "+" : "−") + Math.abs(b.d) })}</b>` : ""}<span>${T("bal_line", { g: gName(g), b: b.bal, p: b.place })}</span></div>`;
  }
  const balRes = (r) => { const p = ((r.result || {}).players || []).find((x) => x.user_id && S.me && x.user_id === S.me.id); return p ? balHtml(r.game, p.bal) : ""; };
  function shRows(d, full) {
    const nm = (r) => esc(r.name || T("sb_anon")), pts = (r) => `<span class="sb-p num">${T("sb_bal", { n: r.bal })}</span>`;
    const me = { ...d.me, name: userName(S.me || {}), photo_url: (S.me || {}).photo_url };
    return `<div class="sb-r me" role="button" data-hist><span class="sb-n num">${me.place || "–"}</span>${avatarHtml(me.name, me.photo_url)}<span class="grow">${T("you")}</span>${pts(me)}${full === "hist" ? "" : `<span class="sb-go">›</span>`}</div>
      ${d.rows.map((r, i) => `<div class="sb-r${full && r.me ? " mine" : ""}"${r.me ? ' role="button" data-hist' : ""}><span class="sb-n num">${["🥇", "🥈", "🥉"][i] || i + 1}</span>${avatarHtml(r.name || T("sb_anon"), r.photo_url)}<span class="grow">${nm(r)}</span>${pts(r)}</div>`).join("") || `${full === "hist" ? "" : `<p class="muted small" style="text-align:center">${T("sb_none")}</p>`}`}`;
  }
  const bindHist = (el, g) => el.querySelectorAll("[data-hist]").forEach((b) => (b.onclick = () => openHist(g, b)));
  let histBusy = false;
  async function openHist(g, from) { // faqat o'zining tarixi
    if (histBusy) return;
    histBusy = true;
    try {
      const h = await api(`/bal/${g}/history`), sh = g === "shashka";
      if (!from.isConnected || S.room) return;
      const G = h.groups, n = (g) => g.win + g.loss + g.draw, all = Object.values(G), bots = all.reduce((s, g) => s + n(g), 0) - n(G.friend) - n(G.online);
      const sum = (k) => all.reduce((s, g) => s + g[k], 0);
      const pts = (p) => `<span class="sb-p num ${p > 0 ? "up" : p < 0 ? "dn" : "zero"}">${p > 0 ? "+" : p < 0 ? "−" : ""}${Math.abs(p)}</span>`;
      const ico = (k) => (RIVALS[k] ? `<img src="/static/brand/bots/${RIVALS[k]}.jpg?v=1" alt="">` : `<i>${k}</i>`);
      const row = (i, name, sub, p) => `<div class="hs-r">${ico(i)}<span class="grow"><b>${name}</b><small>${sub}</small></span>${pts(p)}</div>`;
      const wl = (g) => [["win", "hs_w"], ["loss", "hs_l"], ["draw", "hs_d"]].filter(([k]) => g[k]).map(([k, t]) => T(t, { n: g[k] })).join(" · ") || T("hs_none");
      const nm = (b) => (RIVALS[b] ? T("rv_" + RIVALS[b]) : esc(b));
      const when = (ts) => {
        const d = new Date(ts * 1000), day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()), ago = Math.round((day(new Date()) - day(d)) / 864e5);
        return `${ago === 0 ? T("today") : ago === 1 ? T("hs_yest") : fmtDate(ts)}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      };
      const res = { win: "hs_rw", loss: "hs_rl", draw: "hs_rd" };
      openSheet("📊 " + T("hs_t"), shRows({ me: h, rows: [] }, "hist") + `
        <div class="hs-st">${[["", bots + n(G.friend) + n(G.online), "hs_games"], ["up", sum("win"), "hs_win"], ["dn", sum("loss"), "hs_loss"], ["", sum("draw"), "hs_draw"]]
          .map(([c, v, t]) => `<div><b class="num ${c}">${v}</b>${T(t)}</div>`).join("")}</div>
        <h3>🤖 ${T("hs_bot", { n: bots })}</h3>${!sh ? ["easy", "medium", "hard"].map((l) => row("🤖", T(l), wl(G[l]), G[l].bal)).join("") : ["Nevara", "Bobo", "Qora Burgut"].map((b) => row(b, nm(b), wl(G[b]), G[b].bal)).join("")}${n(G.old) ? row("🤖", T(sh ? "hs_old" : "hs_before"), wl(G.old), G.old.bal) : ""}
        <h3>👥 ${T("hs_friend", { n: n(G.friend) })}</h3>${row("👥", T("hs_friends"), wl(G.friend), G.friend.bal)}
        <h3>⚔️ ${T("hs_online", { n: n(G.online) })}</h3>${row("⚔️", T("on_rivals"), wl(G.online), G.online.bal)}
        ${sh ? `<h3>🧩 ${T("jq_t")}</h3>${row("🧩", T("hs_jq", { n: h.puzzles.solved }), T("hs_jq_all", { n: h.puzzles.all }), h.puzzles.bal)}` : ""}
        ${h.last.length ? `<h3>🕘 ${T("hs_last")}</h3>` + h.last.map((g) => row(g.bot ? (sh && RIVALS[g.name] ? g.name : "🤖") : g.online ? "⚔️" : "👥", (g.bot && !sh ? g.level === "old" ? T("sb_bot") : T("sb_botlv", { l: T(g.level) }) : nm(g.name)) || T("sb_anon"),
          `${T(g.left ? "hs_left" : res[g.result])} · ${when(g.at)}`, g.bal)).join("") : ""}`);
    } catch (e) { toast(e.message); } finally { histBusy = false; }
  }
  S.balTop = {}; // o'yin -> { d, at }
  function drawBalTop(el, g) {
    const c = S.balTop[g];
    if (!el || !c || !c.d) return;
    const d = c.d, title = "🏆 " + T("sb_t", { g: gName(g) });
    el.hidden = false;
    el.innerHTML = `<div class="sb-h"><b>${title}</b>${d.rows.length ? `<button class="sb-all">${T("sb_all")} ›</button>` : ""}</div>${shRows(d)}`;
    bindHist(el, g);
    const all = el.querySelector(".sb-all");
    if (all) all.onclick = async () => {
      all.disabled = true;
      try { const f = await api(`/bal/${g}/top?full=1`); if (all.isConnected) bindHist(openSheet(title, shRows(f, true)), g); } catch (e) { toast(e.message); }
      all.disabled = false;
    };
  }
  function balTop(el, g) { // menyu har tanlovda qayta chiziladi: ro'yxat qayta-qayta so'ralmaydi
    drawBalTop(el, g);
    const c = S.balTop[g];
    if (c && Date.now() - c.at < 4000) return;
    const mine = (S.balTop[g] = { d: c && c.d, at: Date.now() });
    api(`/bal/${g}/top`).then((d) => { mine.d = d; if (el.isConnected) drawBalTop(el, g); else if ($("#bal-top") && $("#bal-top").dataset.g === g) drawBalTop($("#bal-top"), g); }, () => { mine.at = 0; });
  }

  function goBack() {
    if (Chat.close() || closeWheel() || closeSheet()) return;
    const lr = S.room;
    if (lr && (lr.game === "shashka" || lr.game === "chess" || lr.game === "sea" || lr.game === "narda") && lr.status === "playing" && lr.leave_limit && !goBack._ok) {
      const go = (ok) => { if (ok) { goBack._ok = true; try { goBack(); } finally { goBack._ok = false; } } };
      if (tg && tg.showConfirm) tg.showConfirm(T("sh_leave_q"), go); else go(confirm(T("sh_leave_q")));
      return;
    }
    if (lr && lr.flex && !goBack._ok) {
      const go = (ok) => { if (ok) { goBack._ok = true; try { goBack(); } finally { goBack._ok = false; } } };
      if (lr.status === "finished" || lr.watching) flexQuit(lr);
      else if (lr.status === "playing" && lr.leave_limit) return flexAsk("fx_leave2_q", go);
      else if (lr.autosub && !lr.sub) toast(T("fx_leave_note"));
    }
    // bir qadam orqaga: tanlov ekranidan ochilgan o'yin o'sha ekranga, ro'yxatdan ochilgani ro'yxatga qaytadi
    if (S.room) { if (S.tab === "create") S.create.game = S.room.game; closeRoom(); render(); return; }
    if (S.tab === "search") { cancelSearch(); return; }
    if (S.tab === "jumboq" && window.Jumboq) { window.Jumboq.back(); return; } // jumboqdan ro'yxatga, ro'yxatdan shashka menyusiga
    if ((S.tab === "qochdi" || S.tab === "minora") && SOLO[S.tab].game()) { SOLO[S.tab].game().back(); return; } // o'yindan sozlamaga, sozlamadan bosh sahifaga
    if (isSolo()) { closeSolo(); return; }
    if (S.tab === "create" || S.tab === "cards" || S.tab === "gifts") { setTab("home"); }
  }
  if (tg && tg.BackButton) tg.BackButton.onClick(goBack);
  // Telegramning o'z "Orqaga" tugmasi bor joyda ilovaning "‹" tugmasi yashiriladi (eski Telegram va brauzerda qoladi)
  if (tg && tg.BackButton && tg.isVersionAtLeast && tg.isVersionAtLeast("6.1") && tg.platform && tg.platform !== "unknown") document.documentElement.classList.add("tg-back");

  // ---------------- bosh sahifa ----------------
  const ICON = {
    durak: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c3 4 7 6.5 7 10a4 4 0 0 1-6.2 3.3L14 21h-4l1.2-5.7A4 4 0 0 1 5 12c0-3.5 4-6 7-10z"/></svg>`,
    narda: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.500" y="3.500" width="19" height="17" rx="2.500"/><path d="M12 3.500v17M5 4l1.800 6L8.600 4M15.400 4l1.800 6L19 4"/><circle cx="6.800" cy="16.300" r="1.900"/><circle cx="17.200" cy="16.300" r="1.900"/></svg>`,
    sea: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.4"/><path d="M12 7.400V21M8 11h8M4 13.500c.4 4.400 3.700 7.200 8 7.500 4.300-.3 7.600-3.100 8-7.500M2.600 15.600 4 13.400l2.200 1.300M21.400 15.600 20 13.400l-2.200 1.300"/></svg>`,
    domino: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M7 12h10"/><circle cx="12" cy="7.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="10" cy="15.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="14" cy="18" r="1.2" fill="currentColor" stroke="none"/></svg>`,
    chess: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 3h6l-1 3 3 2-1 4h2v3H6v-3h2L7 8l3-2z"/><rect x="5" y="17" width="14" height="4" rx="1"/></svg>`,
    shashka: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>`,
    bura: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="5" width="11" height="15" rx="2"/><path d="M9 3.5l9 2.4a2 2 0 0 1 1.4 2.4L16.6 19"/></svg>`,
    pool: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10.5" r="3.6" fill="currentColor" stroke="none" opacity=".25"/><circle cx="12" cy="10.5" r="3.6"/><path d="M12 8.6v3.8" stroke-linecap="round"/></svg>`,
    k108: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 9v6M11.5 9h3v6h-3zM11.5 12h3" stroke-linecap="round"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/></svg>`,
    play: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>`,
    chev: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>`,
  };
  // bosh sahifa qatorlari (foydalanuvchi belgilagan tartib): har tugmada o'yinning o'z rasmi va faqat nomi
  const HOME_ROWS = [["shashka", "chess"], ["pool", "sea"], ["minora", "qochdi"], ["k108", "bura", "durak"], ["narda", "domino"]];
  const HOME_SOLO = { minora: ["mn_t", "/static/brand/tiles/minora.webp?v=2"], qochdi: ["qd_t", "/static/brand/qochdi/tile.jpg?v=1"] };
  const GAMES = HOME_ROWS.flat().filter((g) => !HOME_SOLO[g]);
  const QUICK = [{ game: "shashka" }, { game: "chess", time: "10+0" }, { game: "k108" }, { game: "bura" }, { game: "pool" }, { game: "domino" }, { game: "narda" }, { game: "durak" }];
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

  // ---------------- Yangi yil bezagi: har yili 22-dekabrdan 10-yanvargacha (Toshkent vaqti), keyin o'zi yo'qoladi ----------------
  const NY = (() => {
    const cols = ["#ffd27a", "#e8574a", "#ffe9b8", "#58c08a", "#ffd27a"];
    function info() {
      const dev = DEV && new URLSearchParams(location.search).get("ny"); // sinov: ?ny=2027-01-05 yoki ?ny=off
      const d = dev ? new Date(dev + "T00:00:00Z") : new Date(Date.now() + 5 * 3600e3);
      const m = d.getUTCMonth(), day = d.getUTCDate(), y = d.getUTCFullYear();
      if (m === 11 && day >= 22) return { year: y + 1, left: 32 - day };
      if (m === 0 && day <= 10) return { year: y, left: 0 };
      return null;
    }
    const flakes = (n) => Array.from({ length: n }, (_, i) => {
      const r = Math.random, s = (2 + r() * 3.5).toFixed(1), t = (9 + r() * 9).toFixed(1);
      return `<i class="${i % 3 ? "" : "g"}" style="left:${(r() * 100).toFixed(1)}%;width:${s}px;height:${s}px;opacity:${(.3 + r() * .55).toFixed(2)};animation-duration:${t}s;animation-delay:-${(r() * 18).toFixed(1)}s;--dx:${Math.round(r() * 60 - 30)}px"></i>`;
    }).join("");
    function garland() {
      let wire = "M-5 4", out = "";
      for (let k = 0; k < 4; k++) {
        const x0 = k * 100 - 5;
        wire += `Q${x0 + 50} 30 ${x0 + 100} 4`;
        [.14, .32, .5, .68, .86].forEach((t, j) => {
          const x = x0 + t * 100, y = (1 - t) * (1 - t) * 4 + 2 * t * (1 - t) * 30 + t * t * 4 + 4, c = cols[(k * 5 + j) % 5];
          out += `<g class="b${(k + j) % 3}"><circle cx="${x}" cy="${y}" r="8" fill="${c}" opacity=".22"/><ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.6" fill="${c}"/></g>`;
        });
      }
      return `<svg class="ny-garl" viewBox="0 0 393 30" preserveAspectRatio="none"><path d="${wire}" fill="none" stroke="#6b5a38" stroke-width="1.1"/>${out}</svg>`;
    }
    function apply() {
      const on = info(), root = document.documentElement;
      root.classList.toggle("ny", !!on);
      let el = $("#ny");
      if (!on) { if (el) el.remove(); return; }
      if (el) return;
      el = document.createElement("div"); el.id = "ny"; el.setAttribute("aria-hidden", "true");
      el.innerHTML = `<div class="ny-lights"></div>` + garland() + `<div class="ny-snow">${flakes(26)}</div><div class="ny-drift"></div>`;
      document.body.prepend(el);
      const sp = $("#splash"); // ochilish ekrani: chiroqlar va qor
      if (sp && !sp.querySelector(".ny-snow")) sp.insertAdjacentHTML("afterbegin", garland() + `<div class="ny-snow">${flakes(22)}</div>`);
    }
    function banner() {
      const d = info();
      if (!d) return "";
      return `<div class="ny-ban"><img src="/static/newyear/ball.svg?v=1" alt=""><div class="grow"><b>${T(d.left ? "ny_soon" : "ny_now", { y: d.year })}</b><span>${T("ny_wish")}</span></div>
        ${d.left ? `<div class="ny-n"><b class="num">${d.left}</b><span>${T("ny_left", { n: d.left }).replace(/^\d+ /, "")}</span></div>` : ""}</div>`;
    }
    return { apply, banner, info };
  })();
  // O'yin ichidagi bayram effektlari (faqat bayram kunlari): har o'yinning o'z uchquni, butun o'yin yutilganda mushak.
  // Alohida qatlamda chiziladi, bosishga xalaqit bermaydi, bir soniyadan kam turadi.
  const NYFx = (() => {
    const KIND = { // ranglar, shakl (s - yulduz, f - qor parchasi, "" - uchqun), soni, sochilish (px)
      shashka: { c: ["#ffd56b", "#ff7a59", "#fff1c9"], k: ["s", "", ""], n: 14, d: 62 },
      king: { c: ["#ffd56b", "#fff1c9"], k: ["s", "s", ""], n: 20, d: 84 },
      chess: { c: ["#cfe4ff", "#8fb8ff", "#ffffff"], k: ["f", "", ""], n: 15, d: 66 },
      check: { c: ["#ff6a5a", "#ffd56b"], k: ["s", "", ""], n: 16, d: 74 },
      domino: { c: ["#5fe0a4", "#ffd56b", "#ffffff"], k: ["s", "", ""], n: 12, d: 52 },
      sea: { c: ["#7fe3ff", "#ffd56b", "#ffffff"], k: ["s", "", "f"], n: 14, d: 60 },
      narda: { c: ["#ffd56b", "#ff9a5a", "#ffffff"], k: ["s", "", ""], n: 12, d: 54 },
      pool: { c: ["#ffd56b", "#ff6a5a", "#7aa8ff", "#5fe0a4"], k: ["s", "", ""], n: 16, d: 58 },
      k108: { c: ["#c98bff", "#ffd56b", "#ff8fc0"], k: ["s", "", ""], n: 14, d: 84 },
      bura: { c: ["#ffffff", "#bfeaf2", "#7fd6e2"], k: ["f", "", "f"], n: 14, d: 84 },
      durak: { c: ["#ff5f7e", "#ffd56b", "#ffffff"], k: ["s", "", ""], n: 13, d: 76 },
      bito: { c: ["#ffffff", "#d6ecff"], k: ["f", "f", ""], n: 18, d: 120 },
    };
    let live = 0;
    const ok = () => !document.hidden && !REDUCED.matches && live < 6 && !!NY.info();
    function layer() {
      let l = $("#nyfx");
      if (!l) { l = document.createElement("div"); l.id = "nyfx"; l.setAttribute("aria-hidden", "true"); document.body.appendChild(l); }
      return l;
    }
    function burst(x, y, o) {
      const box = document.createElement("div"); box.className = "nyfx-b"; box.style.left = x + "px"; box.style.top = y + "px";
      const T0 = 780;
      const glow = document.createElement("b"); glow.className = "glow"; glow.style.background = `radial-gradient(circle, ${o.c[0]}, transparent 68%)`;
      box.appendChild(glow);
      glow.animate([{ transform: "scale(.2)", opacity: .75 }, { transform: `scale(1.2)`, opacity: 0 }], { duration: T0 * .6, easing: "ease-out", fill: "both" });
      for (let i = 0; i < o.n; i++) {
        const e = document.createElement("i"), k = o.k[i % o.k.length], sz = k ? 11 + Math.random() * 7 : 4 + Math.random() * 3.5;
        const a = (i / o.n) * Math.PI * 2 + Math.random() * .5, d = o.d * (.55 + Math.random() * .6), g = 20 + Math.random() * 14;
        const X = Math.cos(a) * d, Y = Math.sin(a) * d, rot = Math.round(Math.random() * 180 - 90);
        e.className = k; e.style.cssText = `width:${sz}px;height:${sz}px;margin:${-sz / 2}px;${k ? "" : `background:${o.c[i % o.c.length]};`}`;
        e.animate([{ transform: "translate(0,0) scale(.3)", opacity: 1, easing: "cubic-bezier(.1,.7,.3,1)" },
          { transform: `translate(${X}px,${Y}px) scale(1) rotate(${rot / 2}deg)`, opacity: 1, offset: .5, easing: "ease-in" },
          { transform: `translate(${X * 1.12}px,${Y + g}px) scale(.35) rotate(${rot}deg)`, opacity: 0 }], { duration: T0 * (.8 + Math.random() * .2), fill: "both" });
        box.appendChild(e);
      }
      layer().appendChild(box); live++;
      setTimeout(() => { live--; box.remove(); }, T0 + 40);
    }
    // el: element yoki uni topib beradigan funksiya (kechikish vaqtida ekran qayta chizilishi mumkin)
    function at(kind, el, delay = 0) {
      if (!ok()) return;
      const code = S.room && S.room.code;
      setTimeout(() => {
        try {
          if (!ok() || !S.room || S.room.code !== code) return;
          const e = typeof el === "function" ? el() : el;
          if (!e || !e.isConnected) return;
          const b = e.getBoundingClientRect();
          if (b.width) burst(b.left + b.width / 2, b.top + b.height / 2, KIND[kind]);
        } catch (x) { dwarn("nyfx", x); }
      }, delay);
    }
    function xy(kind, x, y) { if (ok()) burst(x, y, KIND[kind]); }
    // g'alaba mushagi: raketalar ko'tarilib, shar / halqa / oltin tol va o'yinning o'z belgisi shaklida ochiladi (~5 s, bitta canvas)
    // har o'yinning o'z belgisi (chiziqlar -1..1 oralig'ida) va ranglari
    const circ = (x, y, q, n = 14) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * q, y + Math.sin(i / n * Math.PI * 2) * q]);
    const SIGN = {
      narda: { pal: [0, 1, 5], n: 100, lines: [[[-.85, -.85], [.85, -.85], [.85, .85], [-.85, .85], [-.85, -.85]], circ(-.42, -.42, .15, 8), circ(.42, -.42, .15, 8), circ(0, 0, .15, 8), circ(-.42, .42, .15, 8), circ(.42, .42, .15, 8)] }, // zar
      sea: { pal: [3, 6, 0], n: 104, lines: [circ(0, -.74, .2, 10), [[0, -.54], [0, .9]], [[-.4, -.24], [.4, -.24]], Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return [Math.cos(a) * .85, .1 + Math.sin(a) * .8]; }), [[-1, .36], [-.85, .08], [-.6, .28]], [[1, .36], [.85, .08], [.6, .28]]] }, // langar
      shashka: { pal: [0, 5, 1], n: 84, lines: [[[-.9, .6], [-1, -.5], [-.45, .05], [0, -.8], [.45, .05], [1, -.5], [.9, .6], [-.9, .6]]] }, // toj
      chess: { pal: [3, 4, 0], n: 80, lines: [Array.from({ length: 11 }, (_, i) => { const q = i % 2 ? .42 : 1, a = i / 10 * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * q, Math.sin(a) * q]; })] }, // yulduz
      domino: { pal: [2, 0, 3], n: 104, lines: [[[-1, -.52], [1, -.52], [1, .52], [-1, .52], [-1, -.52]], [[0, -.52], [0, .52]], circ(-.5, 0, .1, 6), circ(.28, -.25, .1, 6), circ(.72, .25, .1, 6)] }, // tosh 1|2
      pool: { pal: [0, 1, 3], n: 110, lines: [[0, -.72], [-.31, -.2], [.31, -.2], [-.62, .32], [0, .32], [.62, .32]].map(([x, y]) => circ(x, y, .27)) }, // terilgan sharlar
      k108: { pal: [4, 0, 1], n: 96, lines: [[[-.95, -.3], [-.75, -.55], [-.75, .55]], circ(-.1, 0, 1, 18).map(([x, y]) => [-.12 + (x + .1) * .32, y * .55]), circ(.65, -.28, .26), circ(.65, .27, .3)] }, // 108
      bura: { pal: [6, 3, 2], n: 96, lines: [0, 1, 2, 3, 4, 5].flatMap((i) => { const a = i / 6 * Math.PI * 2 - Math.PI / 2, P = (q, d) => [Math.cos(a + d) * q, Math.sin(a + d) * q]; return [[[0, 0], P(1, 0)], [P(.86, .34), P(.58, 0), P(.86, -.34)]]; }) }, // qor parchasi
      durak: { pal: [1, 5, 0], n: 84, lines: [Array.from({ length: 41 }, (_, i) => { const t = i / 40 * Math.PI * 2; return [Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 - .1]; })] }, // yurak
    };
    // chiziqlar bo'ylab n ta teng nuqta
    function dots(lines, n) {
      const seg = lines.flatMap((l) => l.slice(1).map((b, i) => [l[i], b, Math.hypot(b[0] - l[i][0], b[1] - l[i][1])]));
      const all = seg.reduce((a, x) => a + x[2], 0), out = [];
      let k = 0, at0 = 0;
      for (let i = 0; i < n; i++) {
        const d = (i + .5) / n * all;
        while (k < seg.length - 1 && at0 + seg[k][2] < d) at0 += seg[k++][2];
        const [a, b, len] = seg[k], u = Math.max(0, Math.min(1, (d - at0) / (len || 1)));
        out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
      }
      return out;
    }
    let fw = null;
    function win() {
      if (fw || document.hidden || REDUCED.matches || !NY.info() || !S.room || S.room.status !== "finished") return;
      const code = S.room.code, cv = document.createElement("canvas"), c = cv.getContext("2d");
      const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
      cv.className = "ny-fw"; cv.width = W * dpr; cv.height = H * dpr; c.scale(dpr, dpr); c.lineCap = "round";
      layer().appendChild(cv);
      const R = Math.random, PAL = [["#ffd56b", "#fff3cf"], ["#ff5f6d", "#ffd56b"], ["#4fe3a1", "#eafff4"], ["#6fa8ff", "#ffffff"], ["#d08bff", "#ffc4ec"], ["#ff9d4d", "#fff1c9"], ["#a9ecff", "#ffffff"]];
      const G = SIGN[S.room.game] || SIGN.chess, [p0, p1, p2] = G.pal;
      // [boshlanish (s), x, balandlik, shakl, rang]
      const plan = [[0, .5, .4, "sign", p0], [.35, .17, .2, "ball", p1], [.6, .84, .17, "ring", p2], [1.05, .2, .72, "ring", p2], [1.25, .82, .7, "ball", p1], [2.35, .5, .13, "willow", 0], [2.6, .18, .2, "ball", p1], [2.8, .82, .2, "ball", p2], [3.3, .34, .13, "ring", p2], [3.45, .68, .15, "ball", p0]];
      // avval tungi osmon: belgi aniq ko'rinadi, 2.6 s dan keyin (yoki bosilganda) natija oynasi ochiladi
      const sky = document.createElement("div"); sky.className = "ny-sky"; layer().insertBefore(sky, cv);
      const reveal = () => { sky.classList.add("off"); };
      sky.addEventListener("click", reveal);
      const rockets = [], ps = [], flashes = [];
      const size = Math.min(W, 520) / 393;
      function boom(x, y, shape, pal) {
        const [a, b] = PAL[pal], n = shape === "willow" ? 70 : shape === "ball" ? 58 : 44;
        flashes.push({ x, y, t: 0, col: a });
        haptic("light");
        if (shape === "sign") { // o'yin belgisi: tez ochilib, shaklida to'xtaydi va yaltiraydi
          const v = 138 * size * 4.6;
          dots(G.lines, G.n).forEach(([dx, dy], i) => ps.push({ x, y, vx: dx * v, vy: dy * v, t: 0, life: 1.75 + R() * .3, w: 4.2, col: i % 4 ? a : b, g: 0, dr: .01, tw: false }));
          for (let i = 0; i < 26; i++) { const g = R() * 6.28, q = (190 + R() * 80) * size; ps.push({ x, y, vx: Math.cos(g) * q, vy: Math.sin(g) * q, t: 0, life: .7 + R() * .4, w: 1.4, col: b, g: 46, tw: true }); }
          return;
        }
        for (let i = 0; i < n; i++) {
          const g = (i / n) * Math.PI * 2;
          let v = 165, an = g + R() * .08;
          if (shape === "ball") v = 60 + 135 * Math.sqrt(R());
          else if (shape === "willow") v = 40 + 150 * Math.sqrt(R());
          else v = i % 3 ? 165 : 78;
          v *= size;
          ps.push({ x, y, vx: Math.cos(an - Math.PI / 2) * v, vy: Math.sin(an - Math.PI / 2) * v, t: 0, life: shape === "willow" ? 1.9 + R() * .5 : 1.05 + R() * .45, w: shape === "willow" ? 1.5 : 2.1, col: i % 4 ? a : b, g: shape === "willow" ? 62 : 46, tw: i % 3 === 0 });
        }
      }
      let t0 = 0, prev = 0, pi = 0;
      const stop = () => { if (!fw) return; cancelAnimationFrame(fw); fw = null; cv.remove(); sky.remove(); };
      const step = (now) => {
        if (document.hidden || !S.room || S.room.code !== code || S.room.status !== "finished") return stop();
        if (!t0) t0 = prev = now;
        const T = (now - t0) / 1000, dt = Math.min(.04, (now - prev) / 1000); prev = now;
        while (pi < plan.length && plan[pi][0] <= T) { const [, x, y, sh, pal] = plan[pi++]; rockets.push({ x0: W * x + (R() - .5) * 40, x1: W * x, y1: H * y, t: 0, sh, pal }); }
        if (T > 2.6) reveal();
        // eski izlar asta so'nadi
        c.globalAlpha = 1; c.globalCompositeOperation = "destination-out"; c.fillStyle = `rgba(0,0,0,${1 - Math.pow(.004, dt)})`; c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = "lighter";
        for (let i = rockets.length - 1; i >= 0; i--) {
          const q = rockets[i], a0 = Math.min(1, q.t / .62), e0 = 1 - Math.pow(1 - a0, 2.2);
          q.t += dt;
          const a1 = Math.min(1, q.t / .62), e1 = 1 - Math.pow(1 - a1, 2.2), X = (e) => q.x0 + (q.x1 - q.x0) * e, Y = (e) => H + (q.y1 - H) * e;
          c.globalAlpha = .9; c.strokeStyle = "#ffe2a0"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X(e0), Y(e0)); c.lineTo(X(e1), Y(e1)); c.stroke();
          if (a1 >= 1) { rockets.splice(i, 1); boom(q.x1, q.y1, q.sh, q.pal); }
        }
        for (let i = flashes.length - 1; i >= 0; i--) {
          const f = flashes[i]; f.t += dt; const k = f.t / .22;
          if (k >= 1) { flashes.splice(i, 1); continue; }
          const rad = 70 * size * (.4 + k * .6), gr = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
          gr.addColorStop(0, "#fff"); gr.addColorStop(.3, f.col); gr.addColorStop(1, "rgba(0,0,0,0)");
          c.globalAlpha = (1 - k) * .35; c.fillStyle = gr; c.fillRect(f.x - rad, f.y - rad, rad * 2, rad * 2);
        }
        const drag0 = Math.pow(.2, dt), dragS = Math.pow(.01, dt), hold = Math.min(1, (1 - Math.pow(.004, dt)) * 1.9);
        for (let i = ps.length - 1; i >= 0; i--) {
          const q = ps[i]; q.t += dt;
          if (q.t >= q.life) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
          const ox = q.x, oy = q.y, k = 1 - q.t / q.life, drag = q.dr ? dragS : drag0;
          q.vx *= drag; q.vy = q.vy * drag + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
          c.globalAlpha = Math.min(1, k * 1.6) * (q.tw && k < .55 ? (R() < .5 ? .15 : 1) : 1);
          c.strokeStyle = q.col; c.lineWidth = q.w * (.5 + k * .7);
          if (q.dr) { // to'xtab turgan nuqtalar ustma-ust qo'shilib oqarmasin; atrofida shu rangdagi shu'la
            c.globalAlpha *= Math.hypot(q.vx, q.vy) > 40 ? .5 : hold; c.lineWidth = q.w;
            c.beginPath(); c.moveTo(ox, oy); c.lineTo(q.x + .1, q.y); c.stroke();
            c.globalAlpha *= .2; c.lineWidth = q.w * 3.4;
          }
          c.beginPath(); c.moveTo(ox, oy); c.lineTo(q.x + .1, q.y); c.stroke();
        }
        if (pi >= plan.length && !rockets.length && !ps.length && !flashes.length) { cv.style.opacity = 0; if (T > 7) return stop(); }
        if (T > 9) return stop();
        fw = requestAnimationFrame(step);
      };
      fw = requestAnimationFrame(step);
    }
    return { at, xy, win };
  })();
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
    pool: `<defs><radialGradient id="h8" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#5a5a5a"/><stop offset=".35" stop-color="#151515"/><stop offset="1" stop-color="#000"/></radialGradient><radialGradient id="hY" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".4" stop-color="#e8b52a"/><stop offset="1" stop-color="#8a6510"/></radialGradient><radialGradient id="hW" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ece8dc"/><stop offset="1" stop-color="#a9a496"/></radialGradient></defs>
      <circle cx="30" cy="104" r="19" fill="url(#hW)"/><circle cx="104" cy="96" r="22" fill="url(#hY)"/><circle cx="104" cy="96" r="9.5" fill="#fbfaf4"/><text x="104" y="100.5" font-size="12" font-weight="800" text-anchor="middle" fill="#111" font-family="Inter,sans-serif">1</text>
      <circle cx="70" cy="52" r="34" fill="url(#h8)"/><circle cx="68" cy="47" r="14" fill="#fbfaf4"/><text x="68" y="54" font-size="19" font-weight="800" text-anchor="middle" fill="#111" font-family="Inter,sans-serif">8</text>
      <path d="M2 140 L44 112" stroke="#d6a84e" stroke-width="4" stroke-linecap="round"/>`,
    chess: `<g transform="translate(38 10) scale(.82)" stroke="#d6a84e" stroke-width="1.8"><defs><linearGradient id="hk" x1="0" x2="1"><stop offset="0" stop-color="#40444c"/><stop offset=".5" stop-color="#1d2026"/><stop offset="1" stop-color="#0d0e11"/></linearGradient></defs><g fill="url(#hk)"><path d="M46 6h8v8h8v8h-8v8h-8v-8h-8v-8h8z"/><path d="M28 52c0-14 10-22 22-22s22 8 22 22c0 7-4 12-8 15H36c-4-3-8-8-8-15z"/><path d="M36 70h28l6 48H30z"/><rect x="24" y="118" width="52" height="10" rx="3"/><rect x="16" y="128" width="68" height="14" rx="5"/></g></g>`,
    shashka: `<g transform="translate(-8 14) scale(.92)"><ellipse cx="78" cy="104" rx="40" ry="12" fill="#000" opacity=".35"/><g transform="translate(0 0)"><ellipse cx="74" cy="92" rx="38" ry="13" fill="#b5ad98"/><rect x="36" y="78" width="76" height="14" fill="#cfc8b6"/><ellipse cx="74" cy="78" rx="38" ry="13" fill="#f4f1e8"/><ellipse cx="74" cy="78" rx="24" ry="8" fill="none" stroke="#c9c1ad" stroke-width="2"/></g><g transform="translate(18 -34)"><ellipse cx="74" cy="92" rx="38" ry="13" fill="#000"/><rect x="36" y="78" width="76" height="14" fill="#151618"/><ellipse cx="74" cy="78" rx="38" ry="13" fill="#2f3136"/><ellipse cx="74" cy="78" rx="24" ry="8" fill="none" stroke="#d6a84e" stroke-width="2"/></g></g>`,
  };

  // ---------------- shashka: videodagi qahramonlar bilan o'yin (app/rooms.py: SH_RIVALS) ----------------
  // hit - bot urdi, got - o'yinchi urdi, win - bot yutdi, lose - bot yutqazdi
  const RIVALS = { "Bobo": "bobo", "Nevara": "nevara", "Qora Burgut": "burgut" };
  const RV_LEVELS = { easy: "nevara", medium: "bobo", hard: "burgut" };
  const RV_SAY = {
    uz: {
      bobo: {
        start: ["Qirq yildan beri meni hech kim yutolmagan! 😎", "Kel, bolam, shashkani o'rgataman 😏"],
        hit: ["Mana senga! 😄", "Ko'rdingmi? Tajriba!", "Bu bolalar o'yini-ku! 😏"],
        got: ["Iya… ko'rmay qolibman 🤨", "To'xta, ko'zoynagim qani?", "Hech qisi yo'q, ataylab berdim 😅"],
        king: ["Damka! Yoshligim esimga tushdi 💪"], kinged: ["Voy, damkasi bor-ku! 😱"],
        idle: ["Choy sovib qolmasin…", "O'yla, o'yla, shoshma 🍵"],
        win: ["Aytdim-ku, meni hech kim yutolmaydi! 😎"], lose: ["Voy! Yutqazdimmi?! 😱", "Yana bitta! Oxirgisi! 😤"], draw: ["Durang… choy ichamizmi? 🍵"] },
      nevara: {
        start: ["Bobomni har kuni yutaman, endi sizni! 😁", "Tayyormisiz? Boshladik!"],
        hit: ["Ha-ha, oldim! 😆", "Bobom ham shu yerda adashadi 😁"],
        got: ["E, bunisini o'ylamabman 😅", "Zo'r yurish-ku!"],
        king: ["Damka! Bobo, qarang! 🤩"], kinged: ["Uf, damka chiqardingiz…"],
        idle: ["Men kutyapman 😄", "Shoshilmang, o'ylab oling"],
        win: ["Yutdim! Bobomga aytib beraman 😁"], lose: ["Zo'r o'ynadingiz! Bobomni ham yuting 👏"], draw: ["Durang! Yana o'ynaymizmi? 😄"] },
      burgut: {
        start: ["Yutqazsangiz, idish yuvasiz 😏", "Bobo sizni ogohlantirmadimi? 🦅"],
        hit: ["Shoshildingiz 😏", "Buni kutmagandingiz-a?", "Yana bitta 🦅"],
        got: ["Qiziq… 🤨", "Bittasini berdim, xolos 😏"],
        king: ["Endi qochib ko'ring 🦅"], kinged: ["Yomon emassiz…"],
        idle: ["Choyingiz sovib qoldi 😏", "Men sizni ko'ryapman 👀"],
        win: ["Idishlar sizni kutyapti 😏"], lose: ["Kimligimni baribir bilolmaysiz 🦅", "Bu safar sizniki. Yana uchrashamiz 😈"], draw: ["Durang. Hozircha 😏"] },
    },
    ru: {
      bobo: {
        start: ["Сорок лет меня никто не обыгрывал! 😎", "Садись, научу играть в шашки 😏"],
        hit: ["Вот тебе! 😄", "Видел? Это опыт!", "Да это детская игра! 😏"],
        got: ["Ой… не заметил 🤨", "Постой, где мои очки?", "Ничего, я нарочно отдал 😅"],
        king: ["Дамка! Молодость вспомнил 💪"], kinged: ["Ой, у него дамка! 😱"],
        idle: ["Чай остынет…", "Думай, думай, не спеши 🍵"],
        win: ["Я же говорил: сорок лет без поражений! 😎"], lose: ["Ой! Я проиграл?! 😱", "Ещё одну! Последнюю! 😤"], draw: ["Ничья… чаю? 🍵"] },
      nevara: {
        start: ["Дедушку я каждый день обыгрываю, теперь вас! 😁", "Готовы? Начали!"],
        hit: ["Ха-ха, забрал! 😆", "Дедушка тут тоже ошибается 😁"],
        got: ["Эх, об этом я не подумал 😅", "Классный ход!"],
        king: ["Дамка! Деда, смотри! 🤩"], kinged: ["Уф, у вас дамка…"],
        idle: ["Я жду 😄", "Не спешите, подумайте"],
        win: ["Я выиграл! Расскажу дедушке 😁"], lose: ["Здорово играете! Обыграйте и дедушку 👏"], draw: ["Ничья! Сыграем ещё? 😄"] },
      burgut: {
        start: ["Проиграете — будете мыть посуду 😏", "Дедушка вас не предупреждал? 🦅"],
        hit: ["Поспешили 😏", "Не ожидали, да?", "Ещё одна 🦅"],
        got: ["Интересно… 🤨", "Одну я просто отдал 😏"],
        king: ["А теперь попробуйте убежать 🦅"], kinged: ["Неплохо…"],
        idle: ["Ваш чай остыл 😏", "Я вас вижу 👀"],
        win: ["Посуда вас ждёт 😏"], lose: ["Всё равно не узнаете, кто я 🦅", "В этот раз ваша взяла. Ещё встретимся 😈"], draw: ["Ничья. Пока что 😏"] },
    },
  };
  const rvOf = (r) => { const b = r && r.game === "shashka" && r.vs_bot && r.players.find((p) => p.is_bot); return (b && RIVALS[b.name]) || null; };
  const rvLine = (rv, ev, n) => { const L = (RV_SAY[S.lang] || RV_SAY.uz)[rv][ev]; return L[Math.abs(n) % L.length]; };
  const rvNum = (r) => [...r.code].reduce((a, c) => a + c.charCodeAt(0), 0); // xona bo'yicha doimiy son: qayta chizilganda gap almashmaydi
  function rvHide() { clearTimeout(S.rvT); const el = $("#sh-say"); if (el) el.classList.remove("on"); const im = $("#sh-opp .avatar.bot img"); if (im && im.dataset.rv) im.src = im.dataset.rv; }
  // qahramon gapi: raqib paneli ustida 3 soniya ko'rinadi, doska siljimaydi
  function rvSay(ev, delay = 0) {
    const r = S.room, rv = rvOf(r);
    if (!rv) return;
    const code = r.code, n = (S.rvN = (S.rvN || 0) + 1);
    clearTimeout(S.rvW);
    S.rvW = setTimeout(() => {
      const el = $("#sh-say");
      if (!el || !S.room || S.room.code !== code || (S.room.status !== "playing")) return;
      el.textContent = rvLine(rv, ev, n + rvNum(r)); el.classList.add("on");
      const im = $("#sh-opp .avatar.bot img");
      if (im && rv === "bobo" && (ev === "got" || ev === "kinged")) { if (!im.dataset.rv) im.dataset.rv = im.src; im.src = "/static/brand/bots/bobo_voy.jpg?v=1"; }
      clearTimeout(S.rvT); S.rvT = setTimeout(rvHide, 3200);
      clearTimeout(S.rvI); S.rvI = setTimeout(() => S.room && S.room.code === code && S.room.status === "playing" && S.room.state.turn === S.room.you && rvSay("idle"), 25000);
    }, delay);
  }
  // yangi yurishdan keyin: qahramon nima deydi (har yurishda emas)
  function rvReact(room, pst, lm, own) {
    if (!rvOf(room) || room.status !== "playing") return;
    const kings = (b, c) => b.reduce((n, row) => n + [...row].filter((x) => x === c.toUpperCase()).length, 0);
    const bot = room.you === "w" ? "b" : "w", ply = room.state.ply || 0, wait = shAnimDur({ path: lm.path, captured: lm.captured }) + 150;
    const say = (ev, must) => { if (must || ply - (S.rvPly || 0) >= 4 || ply < (S.rvPly || 0)) { S.rvPly = ply; rvSay(ev, wait); } };
    if (own && kings(room.state.board, room.you) > kings(pst.board, room.you)) say("kinged", true);
    else if (!own && kings(room.state.board, bot) > kings(pst.board, bot)) say("king", true);
    else if (lm.captured.length) say(own ? "got" : "hit", lm.captured.length > 1);
  }
  const rvCards = (lv) => `<div class="rv-row" id="seg-level">${["easy", "medium", "hard"].map((l) => `<button data-v="${l}" class="rv ${lv === l ? "on" : ""}">
      <img src="/static/brand/bots/${RV_LEVELS[l]}.jpg?v=1" alt=""><b>${T("rv_" + RV_LEVELS[l])}</b><span>${T(l)}</span></button>`).join("")}</div>`;

  // Hali birorta o'yinni tugatmagan odamga: bitta katta tugma bilan darrov o'yin
  const firstHtml = () => `<div class="hero first"><div class="fst-p" aria-hidden="true">${["wood_kw", "wood_b", "wood_w"].map((f) => `<img src="/static/checkers/${f}.webp" alt="">`).join("")}</div>
      <h1>${T("fst_t")}</h1><div class="sub">${T("fst_s")}</div>
      <button class="btn" id="first-play">${ICON.play}${T("fst_b")}</button><div class="fst-o">${T("fst_o")}</div></div>`;
  const mkFirst = (level) => mkRoom({ game: "shashka", vs_bot: true, level, visibility: "private", fmt: "1v1",
    rules: { time: "10", board: localStorage.getItem("board") || "wood", pcs: localStorage.getItem("pcs") || "uz" } }); // o'zi tanlamagan bo'lsa: yog'och doska, o'zbek toshlar
  // Jumboq yechilgach "Bobo bilan o'ynash": darrov yangi o'yin
  async function playBobo() {
    try { openRoom(await mkFirst("medium")); }
    catch (err) { toast(err.message); }
  }
  function openShashka() { // shashka menyusi: bot bilan, do'st bilan, jumboqlar
    S.create.game = "shashka";
    if (!FORMATS.shashka.includes(S.create.fmt)) S.create.fmt = "1v1";
    S.tab = "create"; render();
  }
  async function firstPlay(e) {
    const b = e.currentTarget;
    b.disabled = true; haptic();
    try { openRoom(await mkFirst("easy")); }
    catch (err) { toast(err.message); b.disabled = false; }
  }

  // ---------------- Yakka o'yinlar: Minora (webapp/minora.js) va Quvlashmachoq (webapp/qochdi.js) ----------------
  const soloJs = {};
  const loadJs = (src) => soloJs[src] = soloJs[src] || new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => { delete soloJs[src]; s.remove(); no(); };
    document.head.appendChild(s);
  });
  const SOLO = {
    minora: { files: ["/static/duel.js?v=3", "/static/minora.js?v=6"], game: () => window.Minora },
    jumboq: { files: ["/static/jumboq.js?v=2"], game: () => window.Jumboq },
    qochdi: { files: ["/static/lib/three.min.js?v=128", "/static/duel.js?v=3", "/static/qochdi.js?v=9"], game: () => window.Qochdi },
  };
  const isSolo = () => !!SOLO[S.tab];
  function openSolo(k, n, duel) { // duel - bahs kodi (do'stning havolasi yoki online raqib)
    if (S.room || isSolo()) return;
    const from = S.tab;
    if (k === "qochdi" && !SOLO[k].game()) toast(T("qd_load"));
    SOLO[k].files.reduce((p, f) => p.then(() => loadJs(f)), Promise.resolve()).then(() => {
      if (S.room || S.tab !== from) return; // yuklanguncha boshqa sahifaga o'tib ketgan
      S.tab = k; render(); Amb.update(); // bosh sahifa kuyi o'yin ichida chalinmaydi
      try {
        SOLO[k].game().open({
          n, duel, initData, chat: { msg: Chat.msg, duel: (d, send) => Chat.duel(k, d, send), leave: Chat.leave }, err: (m, c) => (c === 4409 ? T("ws_other") : errText(m) || T("mn_err")), avatar: avatarHtml, me: () => ({ name: (S.me && S.me.first_name) || "", photo: S.me && S.me.photo_url }), shown: () => !document.hidden && S.appActive !== false,
          play: () => { closeSolo(); playBobo(); },
          lang: S.lang, api, toast, close: closeSolo, top: (el) => balTop(el, k), bal: (b) => balHtml(k, b), info: () => openInfo(k), sound: () => S.sound,
          toggleSound: () => { S.sound = !S.sound; localStorage.setItem("sound", S.sound ? "1" : "0"); },
          buzz: (b) => (b === "error" ? Hap.note("error") : Hap.impact(b)),
          share: (text, start) => {
            const link = S.botUsername ? `https://t.me/${S.botUsername}?start=${start || "src_" + k}` : location.origin + (start ? "/?duel=" + start.slice(5) : "");
            const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`;
            if (tg && tg.openTelegramLink) tg.openTelegramLink(url); else window.open(url, "_blank");
          },
        });
      } catch (e) { closeSolo(); toast(T("mn_err")); } // masalan, telefon 3D ni qo'llamaydi
    }, () => toast(T("mn_err")));
  }
  function closeSolo() { const k = S.tab; if (!SOLO[k]) return; Chat.leave(); if (SOLO[k].game()) SOLO[k].game().close(); if (k === "jumboq") openShashka(); else setTab("home"); Amb.update(); }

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
        ${nyMusBtn()}
        <button class="chip gold cchip" id="home-coins">${COIN}<span class="num" data-coins>${S.coins ?? "—"}</span></button>
        <button class="me-btn" id="home-me" aria-label="profile">${avatarHtml(name, u.photo_url, "gold")}</button>
      </div>
      ${QUICK_ON ? `      <div class="hero">
        <svg class="deco" viewBox="0 0 140 140" aria-hidden="true">${HERO_ART[q] || ""}</svg>
        <div class="lbl">${T("quick_lbl")}</div>
        <h1>${T("quick_title")}</h1>
        <div class="sub">${sub}</div>
        <div class="qsel">${QUICK.map((x) => `<button data-q="${x.game}" class="${x.game === q ? "on" : ""}">${x.game === "chess" ? T("q_chess") : T("g_" + x.game)}</button>`).join("")}</div>
        <button class="btn" id="quick-play">${ICON.play}${T("play")}</button>
      </div>`: ""}
      ${S.fresh ? firstHtml() : ""}
      ${NY.banner()}
      <div id="daily">${dailyHtml()}</div>
      <div id="resume"></div>
      <div class="sec"><h3>${T("home_games")}</h3></div>
      ${HOME_ROWS.map((row) => `<div class="tiles${row.length > 2 ? " three" : ""}">${row.map((g) => {
        const [name, img] = HOME_SOLO[g] || [g === "bura" ? "bura_short" : "g_" + g, `/static/brand/tiles/${g}.webp?v=2`];
        return `<button class="tile t-${g}" ${HOME_SOLO[g] ? "data-solo" : "data-game"}="${g}"><i><img src="${img}" alt=""></i><b>${T(name)}</b></button>`;
      }).join("")}</div>`).join("")}
      <div class="hcode"><button id="code-toggle">🔑 ${T("have_code")}</button><div id="codebox" hidden>${codeJoinHtml()}</div></div>`;
    bindCodeJoin();
    view.querySelectorAll("[data-solo]").forEach((b) => (b.onclick = () => { haptic(); openSolo(b.dataset.solo); }));
    $("#home-me").onclick = () => setTab("account");
    $("#home-coins").onclick = () => { haptic(); openGifts(); };
    const ct = $("#code-toggle"); if (ct) ct.onclick = () => { const b = $("#codebox"); b.hidden = !b.hidden; if (!b.hidden) { $("#code-input").focus({ preventScroll: true }); b.scrollIntoView({ block: "center" }); } };
    view.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { S.quick.game = b.dataset.q; localStorage.setItem("quickGame", S.quick.game); haptic(); renderHome(); }));
    const fp = $("#first-play"); if (fp) fp.onclick = firstPlay;
    const qp = $("#quick-play"); if (qp) qp.onclick = () => startSearch();
    view.querySelectorAll("[data-game]").forEach((b) => (b.onclick = () => {
      const g = b.dataset.game;
      S.create.game = g;
      if (!FORMATS[g].includes(S.create.fmt)) S.create.fmt = "1v1";
      S.tab = "create"; render();
    }));
    bindDaily();
    seaThumbs();
    loadHomeData();
    loadDaily();
  }

  // ---------------- tangachalar: kunlik sovg'alar sahifasi (server: app/daily.py) ----------------
  const QUICK_ON = false; // "Tezkor o'yin" paneli bosh sahifada vaqtincha o'chirilgan
  const COIN = '<i class="cn"></i>';
  function setCoins(n) {
    S.coins = n;
    document.querySelectorAll("[data-coins]").forEach((e) => (e.textContent = n));
  }
  const giftsReady = (d) => (d.claimed_today ? 0 : 1) + d.quests.filter((q) => q.done && !q.claimed).length + d.spins;
  function dailyHtml() { // bosh sahifadagi ixcham qator
    const d = S.daily;
    if (!d) return "";
    const n = giftsReady(d);
    return `<button class="gf${n ? " on" : ""}" id="gifts-open"><span class="e">🎁</span><span class="t"><b>${T("gf_t")}</b><small>${T(n ? "gf_sub" : "gf_none")}</small></span><span class="go">${T("gf_open")}</span></button>`;
  }
  function bindDaily() { const b = $("#gifts-open"); if (b) b.onclick = () => { haptic(); openGifts(); }; }
  function openGifts() { S.tab = "gifts"; render(); }
  function newDaily(d) {
    S.daily = d; S.dailyAt = Date.now(); setCoins(d.coins);
    if (d.got) { toast(T("gf_got", { n: d.got })); sfx("reward"); }
  }
  async function loadDaily(force) {
    if (!force && S.dailyAt && Date.now() - S.dailyAt < 20000) return;
    try {
      newDaily(await api("/daily"));
      const box = $("#daily");
      if (box && S.tab === "home" && !S.room) { box.innerHTML = dailyHtml(); bindDaily(); }
      if (S.tab === "gifts" && !S.room) drawGifts();
    } catch (e) { /* sovg'alarsiz ham ishlaydi */ }
  }
  // g'ildirak: 8 ta teng bo'lak, qiymatlari serverdan, birinchisi tepada
  const WH_COL = ["#b23a48", "#1f6f8b", "#d08c2e", "#2d7d5a", "#7a4fa3", "#b23a48", "#1f6f8b", "#e0b040"];
  function wheelSvg(vals) {
    const pt = (a, r) => [150 + r * Math.sin(a), 150 - r * Math.cos(a)].map((x) => x.toFixed(1)).join(" "), q = Math.PI / 4;
    const parts = vals.map((v, i) => `<path d="M150 150L${pt((i - 0.5) * q, 128)}A128 128 0 0 1 ${pt((i + 0.5) * q, 128)}Z" fill="${WH_COL[i]}" stroke="#ffe3a0" stroke-width="2"/>
      <g transform="rotate(${i * 45} 150 150)"><text x="150" y="62" text-anchor="middle" font-weight="900" font-size="24" fill="#fff">${v}</text><circle cx="150" cy="80" r="9" fill="#f3bf4d" stroke="#ffe9ae" stroke-width="2"/></g>`).join("");
    const dots = Array.from({ length: 24 }, (_, i) => { const [x, y] = pt((i * Math.PI) / 12, 138).split(" "); return `<circle cx="${x}" cy="${y}" r="3.4" fill="${i % 2 ? "#fff3c9" : "#ff9f5a"}"/>`; }).join("");
    return `<svg class="wh" viewBox="0 0 300 306" aria-hidden="true"><circle cx="150" cy="150" r="146" fill="#6b3f14" stroke="#f0c15c" stroke-width="5"/>${dots}<g class="wh-r">${parts}</g>
      <circle cx="150" cy="150" r="27" fill="#f0c15c" stroke="#7a4a12" stroke-width="4"/><text x="150" y="159" text-anchor="middle" font-size="25" font-weight="900" fill="#4a2c08">D</text>
      <path d="M134 1h32l-16 34z" fill="#ff5a4d" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
  }
  function closeWheel() { const el = $("#wheel"); if (el) el.remove(); return !!el; }
  function openWheel() {
    if ($("#wheel")) return;
    const el = document.createElement("div"); el.id = "wheel";
    el.innerHTML = `<div class="wh-c">${wheelSvg(S.daily.wheel)}<h2 id="wh-t">${T("wh_t")}</h2><p id="wh-s">${T("wh_odds")}</p><button class="btn" id="wh-go">🎡 ${T("wh_go")}</button><button class="btn secondary" id="wh-x">${T("wh_later")}</button></div>`;
    document.body.append(el);
    const go = $("#wh-go"), x = $("#wh-x"), t = $("#wh-t"), s = $("#wh-s"), rot = el.querySelector(".wh-r");
    x.onclick = closeWheel;
    go.onclick = async () => {
      if (el.dataset.done) return closeWheel();
      go.disabled = true; x.hidden = true; haptic("medium");
      let r;
      try { r = await api("/daily/spin", { method: "POST" }); }
      catch (e) { toast(e.message); closeWheel(); loadDaily(true); return; }
      t.textContent = T("wh_run"); s.textContent = "\u00a0";
      const ms = REDUCED.matches ? 300 : 4600;
      rot.style.transition = `transform ${ms}ms cubic-bezier(.12,.72,.12,1)`;
      rot.style.transform = `rotate(${360 * 6 - r.i * 45 + (Math.random() * 28 - 14)}deg)`; // bo'lak ichida, chetiga tegmaydi
      setTimeout(() => {
        S.dailyAt = 0; newDaily(r.state); // yopib yuborsa ham yutug'i yozilgan
        if (S.tab === "gifts" && !S.room) drawGifts();
        if (!el.isConnected) return;
        el.dataset.done = "1"; sfx("reward"); Hap.note("success");
        t.innerHTML = `🎉 ${T("wh_won", { n: r.amount })}`; s.textContent = T(r.state.spins ? "wh_again" : "wh_tom");
        go.disabled = false; go.textContent = T("wh_ok");
      }, ms + 150);
    };
  }
  function shareRef() {
    const d = S.daily; if (!d) return;
    const link = S.botUsername ? `https://t.me/${S.botUsername}?start=ref_${d.ref}` : location.origin;
    const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(T("gf_share"))}`;
    if (tg && tg.openTelegramLink) tg.openTelegramLink(url); else window.open(url, "_blank");
  }
  function drawGifts() {
    const d = S.daily, box = $("#gifts");
    if (!d || !box) return;
    const td = Math.max(1, d.today_day), start = Math.max(1, td - 6), x = d.extra;
    const days = Array.from({ length: 7 }, (_, i) => {
      const day = start + i, ok = day < td || (day === td && d.claimed_today);
      return `<div class="${ok ? "ok" : day === td ? "now" : ""}">${T("dl_day", { n: day })}<b>${ok ? "✓" : "+" + d.rewards[Math.min(day, d.rewards.length) - 1]}</b></div>`;
    }).join("");
    const qt = (q) => (q.kind === "play" ? T("q_play", { n: q.goal }) : q.kind === "win" ? T("q_win") : q.kind === "human" ? T("q_human") : T("q_game", { g: gName(q.game) }));
    const done = d.quests.filter((q) => q.done).length;
    box.innerHTML = `
      <div class="gk"><div class="gd">${days}</div>${d.claimed_today ? `<p class="gn">${T("dl_back")}</p>` : `<button class="btn" id="g-claim">🎁 ${T("dl_claim", { n: d.today_reward })}</button>`}</div>
      <h3>🎯 ${T("dl_quests")} <small>${done}/${d.quests.length}</small></h3>
      <div class="gk">${d.quests.map((q) => `<div class="gv${q.claimed ? " off" : ""}"><div class="t">${qt(q)}<div class="br"><i style="width:${Math.round((100 * q.progress) / q.goal)}%"></i></div></div>
        ${q.claimed ? `<span class="p">✓</span>` : q.done ? `<button class="gb" data-quest="${q.id}">${T("gf_take", { n: q.reward })}</button>` : `<span class="p">${q.progress}/${q.goal} · +${q.reward}</span>`}</div>`).join("")}</div>
      <h3>🎡 ${T("wh_t")} ${d.spins ? `<small>${T("wh_free", { n: d.spins })}</small>` : ""}</h3>
      <div class="gk gw">${wheelSvg(d.wheel)}<div>${T(d.spins || done < d.quests.length ? "wh_sub" : "wh_tom")}<button class="btn" id="g-spin" ${d.spins ? "" : "disabled"}>${T("wh_go")}</button></div></div>
      <h3>✨ ${T("gf_more")}</h3>
      <div class="gk gm"><button id="g-online"><span>⚔️ ${T("gf_online")}<small>${T("gf_online_n", { n: x.online_n, m: x.online_max })}</small></span><b>+${x.online} ›</b></button>
        <button id="g-jq"><span>🧩 ${T("gf_jq")}</span><b>+${x.puzzle} ›</b></button>
        <button id="g-ref"><span>👥 ${T("gf_ref")}<small>${T("gf_ref_n")}</small></span><b>+${x.friend} ›</b></button></div>
      <p class="gn">${T("dl_note")}</p>`;
    const act = (b, path) => b && (b.onclick = async () => {
      b.disabled = true;
      try { const r = await api(path, { method: "POST" }); newDaily(r.state); toast(T("gf_got", { n: r.amount })); sfx("reward"); haptic("medium"); drawGifts(); }
      catch (e) { toast(e.message); b.disabled = false; loadDaily(true); }
    });
    act($("#g-claim"), "/daily/claim");
    box.querySelectorAll("[data-quest]").forEach((b) => act(b, `/daily/quest/${encodeURIComponent(b.dataset.quest)}`));
    $("#g-spin").onclick = () => { haptic(); openWheel(); };
    $("#g-online").onclick = () => setTab("online");
    $("#g-jq").onclick = () => openSolo("jumboq");
    $("#g-ref").onclick = shareRef;
  }
  function renderGifts() {
    view.innerHTML = `<div class="gifts"><div class="row gh"><button class="icon-btn" id="back">‹</button><h1 class="grow">${T("gf_t")}</h1><span class="gc">${COIN}<span data-coins>${S.coins ?? "…"}</span></span></div><div id="gifts"><div class="empty">…</div></div></div>`;
    $("#back").onclick = goBack;
    drawGifts();
    loadDaily(true);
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
      drawResume(box, active);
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
      try { const room = await mkRoom({ game: g, vs_bot: true, level: "medium", rules: S.rulesBy[g] || null }); openRoom(room); return; }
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

  const FORMATS = { shashka: ["1v1"], chess: ["1v1"], pool: ["1v1"], bura: ["1v1"], k108: ["1v1"], durak: ["1v1"], domino: ["1v1", "2v2"], sea: ["1v1"], narda: ["1v1"] };
  const FLEX = ["bura", "k108", "durak", "domino"]; // do'st bilan: bitta havola, 2-4 kishi, soni oldindan tanlanmaydi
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
    const isPl = c.game === "pool";
    const isCard = isBura || isK || isD || isDm || isPl;
    const isSh = c.game === "shashka"; // shashka: ixcham ekran, tushuntirish matnlarisiz
    const isSea = c.game === "sea", isNd = c.game === "narda";
    const compact = isSh || isPl || isSea || isNd || c.game === "chess"; // bilyard va shaxmat ham shashka kabi ixcham
    const isFlex = FLEX.includes(c.game);
    // stol rasmi oldindan yuklanadi: o'yin ochilganda fon rangi sakramasin
    if (isFlex && !isDm && S.tblPre !== S.tbl) { // stol rasmi oldindan yuklanadi: o'yin ochilganda fon kech chiqmasin
      S.tblPre = S.tbl; S.tblImg = new Image();
      S.tblImg.src = "/static/" + { wood: "board/table_wood.jpg?v=1", emerald: "pool/felt.jpg?v=4", navy: "pool/felt_blue.jpg?v=4", burgundy: "pool/felt_bordo.jpg?v=4", graphite: "board/marble_d.jpg?v=1", marble: "board/marble_l.jpg?v=1" }[S.tbl];
      S.tblImg.decode && S.tblImg.decode().catch(() => {});
    }
    const rl = S.rulesBy[c.game] || {};
    const sw = (key, title, desc, disabled) => `<div class="rule-row ${disabled ? "off" : ""}"><div class="grow"><div class="rt">${T(title)}</div>${desc ? `<div class="hint" style="margin-top:2px">${T(desc)}</div>` : ""}</div>
      <button class="switch ${rl[key] ? "on" : ""}" data-rule="${key}" ${disabled ? "disabled" : ""}></button></div>`;
    const sel = (key, title, desc, opts) => `<div class="field"><div class="label">${T(title)}</div>${desc ? `<div class="hint" style="margin:-4px 0 8px">${T(desc)}</div>` : ""}
      <div class="seg" data-sel="${key}">${opts.map(([v, label]) => `<button data-v="${v}" class="${String(rl[key]) === String(v) ? "on" : ""}">${label}</button>`).join("")}</div></div>`;
    // Qoidalar sozlamalari standart holatda yashirin: ko'pchilik o'zgartirmaydi, yangi odam adashmasin
    const def = RULE_DEFAULTS[c.game] || {};
    const changed = Object.keys(def).filter((k) => String(rl[k]) !== String(def[k])).length;
    const open = !!S.rulesOpen[c.game];
    const advanced = `
      ${isBura ? `
        <h2>${T("rules")}</h2>
        <div class="card rules-card">
          ${sw("five_cards", "r_five", "r_five_d")}
          ${sw("must_beat", "r_must", "r_must_d")}
          ${sw("can_decline", "r_decline", "r_decline_d")}
          ${sw("only_trumps", "r_trumps", "r_trumps_d")}
          ${sw("last_trump", "r_ltrump", "r_ltrump_d")}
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
          ${sel("variant", "dm_variant", c.vs_bot ? "" : "dm_variant_d", [["draw", T("dm_v_draw")], ["block", T("dm_v_block")]])}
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
`;
    // bilyardda tanlanadigan qoida yo'q: "Sozlash" o'rniga qoidaning o'zi yoziladi
    const rulesBlock = isPl ? `<div class="hint" id="pl-rules" style="margin:12px 2px 0">${T("pl_rus_rules")}</div>` : isSea || isNd ? `<div class="hint" style="margin:12px 2px 0">${T(isNd ? "nd_rules" : "se_rules")}</div>` : !isCard ? "" : `
      <div class="card rules-sum">
        <div class="grow"><div class="rt">${T(changed ? "rules_changed" : "rules_std", { n: changed })}</div>
          ${compact ? "" : `<div class="hint" style="margin-top:2px">${T(changed ? "rules_changed_d" : "rules_std_d")}</div>`}</div>
        <button class="btn secondary small" id="rules-toggle">${open ? T("rules_hide") : "⚙️ " + T("rules_setup")}</button>
      </div>
      ${open ? advanced + (changed ? `<button class="btn secondary small" id="rules-reset" style="margin-top:10px">↺ ${T("rules_reset")}</button>` : "") : ""}`;
    view.classList.toggle("cr-compact", compact);
    view.innerHTML = `
      <div class="row"><button class="icon-btn" id="back">‹</button><h1 class="grow" style="margin:0">${T("g_" + c.game)}</h1>${infoBtn()}</div>
      ${compact ? "" : `<p class="muted">${T("g_" + c.game + "_d")}</p>`}
      <div class="field"><div class="seg seg-who${isSh ? " three" : ""}" id="seg-format">
          <button data-v="bot" class="${c.vs_bot ? "on" : ""}">${T("with_bot")}</button><button data-v="friend" class="${c.vs_bot ? "" : "on"}">👥 ${T("with_friend")}</button>${isSh ? `<button data-jq>🧩 ${T("jq_t")}</button>` : ""}
        </div></div>
      <div class="who-slot">
        <div class="field ${c.vs_bot ? "" : "off"}"><div class="label">${T(c.game === "shashka" ? "rv_pick" : "level")}</div>
          ${c.game === "shashka" ? rvCards(c.level) : `<div class="seg" id="seg-level">
            ${["easy", "medium", "hard"].map((l) => `<button data-v="${l}" class="${c.level === l ? "on" : ""}">${T(l)}</button>`).join("")}
          </div>`}${isD ? `<div class="hint">${T("d_bot_hint")}</div>` : ""}</div>
        <div class="field fr ${c.vs_bot ? "off" : ""}"><div class="hint">${T(isFlex ? "fx_hint" : "fx_hint2")}</div></div>
      </div>
      ${c.game === "chess" ? `
        <div class="who-slot">
        <div class="field fr ${c.vs_bot ? "" : "off"}"><div class="label">${T("sh_time")}</div><div class="hint">${T("sh_notime")}</div></div>
        <div class="field ${c.vs_bot ? "off" : ""}"><div class="label">${T("sh_time")}</div>
          <div class="seg sh-times" data-sel="time">${TCS.map((v) => `<button data-v="${v}" class="${rl.time === v ? "on" : ""}">${T("tc_" + v)}</button>`).join("")}</div></div>
        </div>
        <div class="field"><div class="label">${T("c_style")}</div>
          <button class="shs-pick" id="ch-style-c"><i class="bmini bm-${S.boardStyle}"><b class="l"></b><b class="d"></b><b class="d"></b><b class="l"></b></i>
            ${cpMini(S.cPcs)}
            <span class="grow">${T("b_" + S.boardStyle)} · ${T("cp_" + S.cPcs)}</span><span class="shs-ch">${T("change")}</span></button></div>` : ""}
      ${c.game === "shashka" ? `
        <div class="who-slot">
        <div class="field fr ${c.vs_bot ? "" : "off"}"><div class="label">${T("sh_time")}</div><div class="hint">${T("sh_notime")}</div></div>
        <div class="field ${c.vs_bot ? "off" : ""}"><div class="label">${T("sh_time")}</div>
          <div class="seg sh-times" data-sel="time">${SH_TIMES.map((v) => `<button data-v="${v}" class="${String(rl.time) === v ? "on" : ""}">${T("sh_min", { n: v })}</button>`).join("")}</div></div>
        </div>
        <div class="field"><div class="label">${T("sh_style")}</div>
          <button class="shs-pick" id="sh-style-c"><i class="bmini bm-${S.boardStyle}"><b class="l"></b><b class="d"></b><b class="d"></b><b class="l"></b></i>
            ${pcMini(S.pcStyle)}
            <span class="grow">${T("b_" + S.boardStyle)} · ${T("pc_" + S.pcStyle)}</span><span class="shs-ch">${T("change")}</span></button></div>` : ""}
      ${isSea || isNd ? `
        <div class="who-slot">
        <div class="field fr ${c.vs_bot ? "" : "off"}"><div class="label">${T("sh_time")}</div><div class="hint">${T("sh_notime")}</div></div>
        <div class="field ${c.vs_bot ? "off" : ""}"><div class="label">${T("sh_time")}</div>
          <div class="seg sh-times" data-sel="time">${SH_TIMES.map((v) => `<button data-v="${v}" class="${String(rl.time) === v ? "on" : ""}">${T("sh_min", { n: v })}</button>`).join("")}</div></div>
        </div>
        ${isNd ? `<div class="field"><div class="label">${T("lk_narda")}</div><div class="nd-prev" data-look="narda">${ndPrev()}</div>${lkRow("narda")}</div>` : `<div class="field"><div class="label">${T("lk_sea")}</div>
          <div class="s-prev" data-look="sea">${[4, 3, 2, 2, 1, 1, 1].map((n) => `<img style="--n:${n}" data-n="${n}" src="${seaImg(n)}" alt="">`).join("")}</div>
          ${lkRow("sea")}</div>`}` : ""}
      ${c.game === "pool" ? `
        <div class="field"><div class="label">${T("pl_style")}</div>
          <canvas id="pl-prev" class="pl-prev" aria-hidden="true"></canvas>
          <button class="shs-pick" id="pl-style-c">${plTableMini(S.plTablePref)}${plCueMini(S.plCue)}
            <span class="grow">${T("t_" + S.plTablePref)} · ${T("cue_" + S.plCue)}</span><span class="shs-ch">${T("change")}</span></button></div>` : ""}
      ${isDm || isBura || isK || isD ? `
        <div class="field"><div class="label">${T(isDm ? "lk_domino" : "lk_cards")}</div>${lkRow(isDm ? "domino" : "cards")}</div>` : ""}
      ${rulesBlock}
      <div style="height:22px"></div>
      <button class="btn" id="create-btn">${T(c.vs_bot ? "fx_begin" : "fx_invite")}</button><div class="sb-box" id="bal-top" data-g="${c.game}" hidden></div>`;
    $("#info-btn").onclick = () => openInfo(c.game);
    balTop($("#bal-top"), c.game);
    bindLooks(view, () => renderCreate());
    if (c.game === "chess") { chPreload(S.cPcs); $("#ch-style-c").onclick = () => openChStyle(() => renderCreate()); }
    if (c.game === "pool") {
      $("#pl-style-c").onclick = $("#pl-prev").onclick = () => openPlStyle(null, () => renderCreate());
      plPreview();
    }
    $("#sh-style-c") && ($("#sh-style-c").onclick = () => openShStyle(() => renderCreate()));
    if (c.game === "shashka") setTimeout(shPreload, 600);
    if (isSea) { seaThumbs(); seaPreload(); }
    if (isNd) ndPreload();
    $("#back").onclick = goBack;
    const rt = $("#rules-toggle");
    if (rt) rt.onclick = () => { S.rulesOpen[c.game] = !open; render(); };
    const rr = $("#rules-reset");
    if (rr) rr.onclick = () => { S.rulesBy[c.game] = JSON.parse(JSON.stringify(def)); render(); };
    const jq = view.querySelector("[data-jq]"); if (jq) jq.onclick = () => { haptic(); openSolo("jumboq"); };
    view.querySelectorAll("#seg-format [data-v]").forEach((b) => (b.onclick = () => {
      c.vs_bot = b.dataset.v === "bot"; haptic("light"); render();
    }));
    view.querySelectorAll("#seg-level button").forEach((b) => (b.onclick = () => { c.level = b.dataset.v; if (c.game === "shashka") localStorage.setItem("shLevel", c.level); render(); }));
    view.querySelectorAll("[data-rule]").forEach((b) => (b.onclick = () => { rl[b.dataset.rule] = !rl[b.dataset.rule]; render(); }));
    view.querySelectorAll("[data-sel]").forEach((g) => g.querySelectorAll("button").forEach((b) => (b.onclick = () => {
      const v = b.dataset.v; rl[g.dataset.sel] = v === "true" ? true : v === "false" ? false : (isNaN(+v) || c.game === "chess" || c.game === "shashka" || isSea || isNd) ? v : +v; render();
    })));
    const lim = $("#limit");
    if (lim) lim.onchange = () => { rl.limit = Math.max(1, Math.min(99, parseInt(lim.value, 10) || 12)); lim.value = rl.limit; };
    $("#create-btn").onclick = async (e) => {
      e.target.disabled = true;
      try {
        const body = { game: c.game, vs_bot: c.vs_bot, level: c.level, visibility: "private", fmt: c.vs_bot ? "1v1" : isFlex ? "friends" : "1v1" };
        if (isCard || isSea || isNd || c.game === "chess") body.rules = rl;
        if (c.game === "shashka") body.rules = { time: String(rl.time || "10"), board: S.boardStyle, pcs: S.pcStyle };
        if (c.game === "pool") body.rules = { ...rl, table: S.plTablePref };
        await Ads.show("before_game");
        const room = await mkRoom(body);
        openRoom(room);
        if (!c.vs_bot) setTimeout(() => { if (S.room && S.room.code === room.code) shareRoom(); }, 400); // do'st tanlash oynasi darrov chiqadi
      } catch (err) { toast(err.message); if (err.message && !err.net) showErr("create: " + err.message); e.target.disabled = false; }
    };
  }

  // ---------------- tugamagan o'yin (bosh sahifa tepasida) ----------------
  function drawResume(box, rooms) {
    box.innerHTML = rooms.length ? `<div class="sec"><h3>${T("unfinished")}</h3></div>` + rooms.map((r) => `
      <div class="rs"><button class="rs-m" data-open="${r.code}"><img src="/static/brand/tiles/${r.game}.webp?v=2" alt=""><span><b>${gName(r.game)}</b>
        <small class="${r.your_turn ? "you" : ""}">${T(r.status === "waiting" ? "rs_wait" : r.your_turn ? "rs_you" : "rs_opp")}</small></span></button>
        <button class="rs-go" data-open="${r.code}">▶ ${T("rs_go")}</button><button class="rs-x" data-x="${r.code}" aria-label="${T("hide")}">✕</button></div>`).join("") : "";
    box.querySelectorAll("[data-open]").forEach((el) => (el.onclick = () => joinRoom(el.dataset.open)));
    box.querySelectorAll("[data-x]").forEach((el) => (el.onclick = () => {
      const r = rooms.find((x) => x.code === el.dataset.x);
      const go = async (ok) => {
        if (!ok) return;
        try { await api(`/rooms/${r.code}?leave=1`, { method: "DELETE" }); haptic("medium"); } catch (e) { toast(e.message); }
        if (S.tab === "home" && !S.room) loadHomeData();
      };
      if (r.status !== "playing" || r.watching) return go(true);
      // davom etayotgan o'yinni yopish: tasdiqdan keyin taslim bo'linadi
      flexAsk(r.vs_bot ? "leave_q_bot" : r.flex && !["1v1", "friends"].includes(r.fmt) ? "fx_leave_q" : "leave_q", go);
    }));
  }

  // ---------------- "Raqiblar": online raqiblar (server: app/online.py) ----------------
  // Qidiruv ilova ochiq turganda ishlaydi: ro'yxat shu sahifada, taklif istalgan joyda (boshqa odam bilan o'yindan tashqari).
  const On = { run: false, games: [], d: null, inv: null, timer: 0, turn: 0, last: "", hid: 0 };
  try { On.games = (JSON.parse(localStorage.getItem("onGames")) || []).filter((g) => HOME_ROWS.flat().includes(g)); } catch (e) {}
  const onHuman = () => !!(S.room && S.room.status === "playing" && !S.room.vs_bot);
  function onMark(games) {
    On.games = games; localStorage.setItem("onGames", JSON.stringify(games)); haptic();
    if (On.run && !games.length) onStop(); else if (On.run) onPoll();
    drawOnline();
  }
  function onStop() {
    On.run = false; On.turn++; On.d = null; clearTimeout(On.timer); setInvite(null);
    api("/online", { method: "DELETE" }).catch(() => {});
    drawOnline(); onBadge();
  }
  function onBadge() {
    const b = $("#on-badge"), n = On.run && On.d ? On.d.count : 0;
    if (b) { b.hidden = !n; b.textContent = n; }
  }
  async function onPoll() {
    clearTimeout(On.timer);
    if (!On.run || document.hidden || S.appActive === false) return; // yashirilgan ilova so'ramaydi: server 30 soniyada ro'yxatdan oladi
    const turn = ++On.turn;
    let d = null;
    try { d = await api("/online", { method: "POST", body: { games: On.games } }); } catch (e) { /* keyingi so'rovda */ }
    if (turn !== On.turn || !On.run) return;
    On.timer = setTimeout(onPoll, d && d.busy ? 8000 : d && d.sent ? 1500 : 2500);
    if (!d) return;
    const same = On.d && JSON.stringify([On.d.rows, On.d.sent, On.d.busy]) === JSON.stringify([d.rows, d.sent, d.busy]);
    On.d = d;
    if (d.go && onGo(d.go)) return;
    if (d.news) toast(T(d.news.status === "no" ? "on_said_no" : "on_silent", { n: d.news.name }));
    setInvite(d.invite);
    onBadge();
    if (!same) drawOnline();
  }
  // o'yin boshlandi: bot o'yini yoki menyu yopiladi (server bot o'yinini balsiz yopgan)
  function onGo(go) {
    const id = go.duel || go.room.code;
    if (On.last === id) return false;
    On.last = id;
    setInvite(null); closeSheet(); closeWheel(); sfx("notify"); Hap.note("success"); toast(T("on_go"));
    if (On.d) { On.d.sent = null; On.d.rows = []; On.d.count = 0; } // ro'yxat o'yindan keyin yangilanadi
    onBadge();
    if (S.room && S.room.flex && S.room.status !== "playing") flexQuit(S.room);
    closeRoom();
    if (isSolo() && SOLO[S.tab].game()) SOLO[S.tab].game().close(); // giveUp chaqirilmaydi: bal ketmaydi
    S.tab = "online";
    document.querySelectorAll("#tabbar button").forEach((b) => b.classList.toggle("active", b.dataset.tab === "online"));
    if (go.duel) { render(); openSolo(go.game, 0, go.duel); } else openRoom(go.room);
    return true;
  }
  async function onInvite(row, game) {
    try {
      const d = await api("/online/invite", { method: "POST", body: { key: row.key, game } });
      haptic("medium");
      if (d.go) { onGo(d.go); return; }
      if (On.d) On.d.sent = d.sent;
      drawOnline(); onPoll();
    } catch (e) { toast(e.message); onPoll(); }
  }
  async function onAnswer(ok) {
    const v = On.inv;
    if (!v || v.busy) return;
    v.busy = true;
    document.querySelectorAll("#on-inv button").forEach((b) => (b.disabled = true));
    try {
      const d = await api("/online/answer", { method: "POST", body: { id: v.id, ok } });
      if (!d.go || !onGo(d.go)) setInvite(null, v.id);
    } catch (e) { toast(e.message); setInvite(null, v.id); }
  }
  function setInvite(v, done) {
    if (done) On.done = done; // javob berilgan taklif kechikkan so'rovda qayta chiqmasin
    if (v && v.id === On.done) v = null;
    if ((v && v.id) === (On.inv && On.inv.id)) return;
    clearTimeout(On.invT);
    On.inv = v ? { ...v, till: Date.now() + v.left * 1000 } : null;
    if (v) { On.invT = setTimeout(() => setInvite(null, v.id), v.left * 1000); sfx("notify"); Hap.note("warning"); }
    drawInvite();
  }
  // "Raqiblar" sahifasida katta oyna, qolgan joyda (menyu, bot bilan o'yin) tepada kichik qator: o'yinni to'smaydi
  function drawInvite() {
    const v = On.inv, big = S.tab === "online" && !S.room, id = v && !onHuman() ? v.id + (big ? "b" : "s") + S.lang : "";
    let el = $("#on-inv");
    if (el && el.dataset.id === id) return;
    if (el) el.remove();
    if (!id) return;
    const left = Math.max(0, v.till - Date.now()), bar = `<div class="oi-bar"><i style="animation-duration:${v.ttl}s;animation-delay:${(left / 1000 - v.ttl).toFixed(2)}s"></i></div>`;
    el = document.createElement("div"); el.id = "on-inv"; el.className = big ? "big" : "row"; el.dataset.id = id;
    el.innerHTML = big ? `<div class="oi-c">${avatarHtml(v.name, v.photo_url, "gold")}<h2>${T("on_calls", { n: esc(v.name) })}</h2><p>${gName(v.game)} · ${T("on_pts", { b: v.bal })}<br>${T("on_stake")}</p>${bar}
        <button class="btn" data-ok="1">${T("on_yes")}</button><button class="btn secondary" data-ok="">${T("on_no")}</button></div>`
      : `<div class="oi-r"><span class="oi-t">⚔️ <b>${esc(v.name)}</b><small>${T("on_ask", { g: gName(v.game) })}</small></span><button data-ok="1">${T("on_y")}</button><button class="no" data-ok="">${T("on_n")}</button></div>${bar}`;
    document.body.append(el);
    el.querySelectorAll("button").forEach((b) => (b.onclick = () => onAnswer(!!b.dataset.ok)));
  }
  function onPick(row) {
    if (row.games.length === 1) return onInvite(row, row.games[0].g);
    openSheet("⚔️ " + T("on_which", { n: esc(row.name) }), `<div class="on-pick">${row.games.map((x) => `<button class="btn secondary" data-g="${x.g}">${gName(x.g)} <small>${T("on_pts", { b: x.bal })}</small></button>`).join("")}</div>`);
    document.querySelectorAll("#sheet [data-g]").forEach((b) => (b.onclick = () => { closeSheet(); onInvite(row, b.dataset.g); }));
  }
  function onBot() { // kutguncha bot bilan: istagan o'yinini tanlaydi, qidiruv davom etadi
    openSheet("🤖 " + T("on_bot_q"), `<div class="on-pick two">${HOME_ROWS.flat().map((g) => `<button class="btn secondary" data-g="${g}">${gName(g)}</button>`).join("")}</div>`);
    document.querySelectorAll("#sheet [data-g]").forEach((b) => (b.onclick = () => {
      const g = b.dataset.g;
      closeSheet(); haptic();
      if (HOME_SOLO[g]) return openSolo(g);
      S.create.game = g; S.create.vs_bot = true;
      if (!FORMATS[g].includes(S.create.fmt)) S.create.fmt = "1v1";
      S.tab = "create"; render();
    }));
  }
  const onListHtml = () => {
    const d = On.d;
    if (!On.run) return "";
    if (!d) return `<h2 class="on-h">${T("on_rivals")}</h2><div class="empty">…</div>`;
    if (d.busy) return `<h2 class="on-h">${T("on_rivals")}</h2><div class="on-e"><p>${T("on_busy")}</p></div>`;
    if (!d.rows.length) return `<h2 class="on-h">${T("on_rivals")}</h2><div class="on-e"><b>${T("on_empty")}</b><p>${T(On.games.length < HOME_ROWS.flat().length ? "on_more" : "on_allm")}</p>
      <button class="btn" id="on-bot">🤖 ${T("on_bot")}</button><small>${T("on_bot_h")}</small></div>`;
    return `<h2 class="on-h">${T("on_rivals")} <span>● ${d.count}</span></h2>` + d.rows.map((r) => {
      const w = d.sent && d.sent.key === r.key;
      return `<div class="on-r">${avatarHtml(r.name, r.photo_url, "on-a")}<div class="grow"><b>${esc(r.name)}</b><small>${r.games.length === 1 ? `${gName(r.games[0].g)} · ${T("on_pts", { b: r.games[0].bal })}` : r.games.map((x) => `${gName(x.g)} ${x.bal}`).join(" · ")}</small></div>
        <button data-k="${r.key}" ${w ? "disabled" : ""}>${w ? `⏳ ${T("on_wait")}` : T("on_play")}</button></div>`;
    }).join("");
  };
  function drawOnline() {
    if (S.tab !== "online" || S.room || !$("#on-list")) return;
    const all = HOME_ROWS.flat(), n = On.games.length;
    $("#on-n").innerHTML = n ? T("on_marked", { n: `<b>${n}</b>` }) : T("on_none");
    $("#on-all").textContent = T(n === all.length ? "on_clear" : "on_all");
    view.querySelectorAll("[data-m]").forEach((b) => { const y = On.games.includes(b.dataset.m); b.classList.toggle("y", y); b.setAttribute("aria-checked", y); b.firstChild.textContent = y ? "✓" : ""; });
    const go = $("#on-go");
    go.textContent = On.run ? "⏳ " + T("on_stop") : T("on_find");
    go.className = "btn" + (On.run ? " secondary" : ""); go.disabled = !On.run && !n;
    $("#on-list").innerHTML = onListHtml();
    const bot = $("#on-bot"); if (bot) bot.onclick = onBot;
    view.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { const r = On.d.rows.find((x) => x.key === b.dataset.k); if (r) onPick(r); }));
  }
  function renderOnline() {
    const all = HOME_ROWS.flat();
    view.innerHTML = `<div class="onl"><h1>${T("on_title")}</h1><div class="on-tip">💡 ${T("on_tip")}</div>
      <div class="on-rw"><span id="on-n"></span><button id="on-all"></button></div>
      <div class="on-ck">${all.map((g) => `<button data-m="${g}" role="checkbox"><i></i>${gName(g)}</button>`).join("")}</div>
      <button class="btn" id="on-go"></button><div id="on-list"></div></div>`;
    view.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { const g = b.dataset.m; onMark(all.filter((x) => (x === g ? !On.games.includes(g) : On.games.includes(x)))); }));
    $("#on-all").onclick = () => onMark(On.games.length === all.length ? [] : all);
    $("#on-go").onclick = () => { if (On.run) return onStop(); haptic("medium"); On.run = true; On.d = null; drawOnline(); onPoll(); };
    drawOnline();
    if (On.run) onPoll();
  }
  // ilovadan chiqqanda qidiruv to'xtaydi; ekran o'chib-yonsa yoki 30 soniyada qaytsa davom etadi
  function onShown() {
    if (document.hidden || S.appActive === false) { On.hid = On.hid || Date.now(); clearTimeout(On.timer); return; }
    const away = On.hid ? Date.now() - On.hid : 0;
    On.hid = 0;
    if (!On.run) return;
    if (away > 30000 && !onHuman()) { onStop(); toast(T("on_off")); } else onPoll();
  }
  document.addEventListener("visibilitychange", onShown);
  if (tg && tg.onEvent) { tg.onEvent("activated", () => setTimeout(onShown, 0)); tg.onEvent("deactivated", () => setTimeout(onShown, 0)); }

  // ---------------- reyting: umumiy (tangachalar) va har o'yinning o'z bali ----------------
  async function renderRating() {
    const all = HOME_ROWS.flat(), g = all.includes(S.lbGame) ? S.lbGame : "", old = $("#lb-games"), sx = old ? old.scrollLeft : 0;
    view.innerHTML = `<h1>${T("rating")}</h1>
      <div class="qsel lb-games" id="lb-games">${["", ...all].map((x) => `<button data-g="${x}" class="${g === x ? "on" : ""}">${x ? gName(x) : "🏆 " + T("overall")}</button>`).join("")}</div>
      <p class="rt-n">${g ? T("rt_game", { g: gName(g) }) : T("rt_all")}</p><div id="lb"><div class="empty">…</div></div>`;
    $("#lb-games").scrollLeft = sx;
    view.querySelectorAll("#lb-games button").forEach((b) => (b.onclick = () => { S.lbGame = b.dataset.g; haptic(); renderRating(); }));
    try {
      const d = await api(g ? `/bal/${g}/top?full=1` : "/coins/top"), box = $("#lb");
      if (S.tab !== "rating" || S.room || !box || (S.lbGame || "") !== g) return;
      if (!g) setCoins(d.me.bal);
      const nm = (r) => esc(r.name || T("sb_anon")), pts = (r) => `<span class="rt-p num">${g ? T("sb_bal", { n: r.bal }) : COIN + r.bal}</span>`, u = S.me || {};
      const pod = d.rows.length ? `<div class="rt-pod">${[1, 0, 2].map((i) => { const r = d.rows[i]; return r ? `<div class="p${i + 1}${r.me ? " mine" : ""}"><em>${["🥇", "🥈", "🥉"][i]}</em>${avatarHtml(r.name || T("sb_anon"), r.photo_url)}<b>${nm(r)}</b>${pts(r)}</div>` : `<div class="no"></div>`; }).join("")}</div>` : `<div class="card empty">${T(g ? "sb_none" : "rt_none")}</div>`;
      box.innerHTML = `<button class="rt-r me" id="rt-me"><span class="rt-i num">${d.me.place || "–"}</span>${avatarHtml(userName(u), u.photo_url)}<b>${T("you")}</b>${pts(d.me)}<span class="sb-go">›</span></button>${pod}
        ${d.rows.slice(3).map((r, i) => `<div class="rt-r${r.me ? " mine" : ""}"><span class="rt-i num">${i + 4}</span>${avatarHtml(r.name || T("sb_anon"), r.photo_url)}<b>${nm(r)}</b>${pts(r)}</div>`).join("")}`;
      $("#rt-me").onclick = (e) => (g ? openHist(g, e.currentTarget) : openGifts());
    } catch (e) { toast(e.message); }
  }

  // ---------------- akkaunt ----------------
  function fmtDate(ts) {
    const d = new Date(ts * 1000);
    const p = (n) => String(n).padStart(2, "0");
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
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
    const sw = (id, on) => `<button class="switch ${on ? "on" : ""}" id="${id}" aria-pressed="${on}"></button>`;
    view.innerHTML = `
      <div class="card row" style="gap:14px">
        ${avatarHtml(name, u.photo_url, "lg gold")}
        <div class="grow"><div style="font-size:21px;font-weight:800" class="ell">${esc(name)}</div>
          ${u.username ? `<div class="muted small">@${esc(u.username)}</div>` : ""}
          <div class="row" style="gap:6px;margin-top:8px"><span class="chip gold">${COIN}<span class="num" data-coins>${S.coins ?? "—"}</span></span>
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
      <h2>${T("settings")}</h2>
      <div class="list">
        <div class="li" style="flex-wrap:wrap"><span class="ico">${SET_ICO.snd}</span><span class="t grow">${T("s_effects")}</span>${sw("set-sound", S.sound)}
          <input type="range" class="vol" id="set-vol" min="0" max="100" value="${Math.round(S.vol * 100)}" ${S.sound ? "" : "disabled"}></div>
        ${GAME_MUSIC ? `<div class="li" style="flex-wrap:wrap"><span class="ico">${SET_ICO.music}</span><div class="grow"><div class="t">${T("s_gmusic")}</div><div class="tiny muted">${T("s_gmusic_d")}</div></div>${sw("set-gmus", S.gMusic)}
          <input type="range" class="vol" id="set-mvol" min="0" max="100" value="${Math.round(S.mvol * 100)}" ${S.gMusic ? "" : "disabled"}></div>` : ""}
        <div class="li"><span class="ico">${SET_ICO.vibe}</span><span class="t grow">${T("s_vibe")}</span>${sw("set-vibe", S.vibe)}</div>
        <div class="li"><span class="ico">${SET_ICO.msg}</span><div class="grow"><div class="t">${T("ch_set")}</div><div class="tiny muted">${T("ch_set_d")}</div></div>${sw("set-chat", !Chat.off())}</div>
        <div class="li"><span class="ico">${SET_ICO.bell}</span><span class="t grow">${T("notify")}</span>${sw("set-notify", !!u.notify)}</div>
        <div class="li" style="flex-wrap:wrap"><span class="ico">${SET_ICO.lang}</span><span class="t grow">${T("s_lang")}</span>
          <div class="seg" id="set-lang"><button data-v="uz" class="${S.lang === "uz" ? "on" : ""}">O'zbekcha</button><button data-v="ru" class="${S.lang === "ru" ? "on" : ""}">Русский</button></div></div>
        ${S.botUsername ? `<div class="li" data-act id="write-admin" style="cursor:pointer"><span class="ico">${SET_ICO.msg}</span><span class="t grow">${T("write_admin")}</span>${ICON.chev}</div>` : ""}
      </div>`;

    view.querySelectorAll("#set-lang button").forEach((b) => (b.onclick = () => {
      S.lang = b.dataset.v; localStorage.setItem("lang", S.lang);
      sendLang();
      applyTheme(); drawAccount();
    }));
    $("#set-sound").onclick = () => { S.sound = !S.sound; localStorage.setItem("sound", S.sound ? "1" : "0"); drawAccount(); Music.update(); if (S.sound) sfx("notify"); };
    $("#set-vol").oninput = (e) => { S.vol = e.target.value / 100; localStorage.setItem("vol", S.vol); rampGain(master, S.vol); rampGain(shBus, S.vol); };
    if (GAME_MUSIC) $("#set-gmus").onclick = () => { S.gMusic = !S.gMusic; localStorage.setItem("gmus", S.gMusic ? "1" : "0"); drawAccount(); Music.update(); };
    if (GAME_MUSIC) $("#set-mvol").oninput = (e) => { S.mvol = e.target.value / 100; localStorage.setItem("mvol", S.mvol); rampGain(musicBus, S.mvol); };
    $("#set-vol").onchange = () => sfx("cplace");
    $("#set-vibe").onclick = () => { S.vibe = !S.vibe; localStorage.setItem("vibe", S.vibe ? "1" : "0"); drawAccount(); haptic("medium"); };
    $("#set-chat").onclick = () => { Chat.setOff(!Chat.off()); drawAccount(); haptic("light"); };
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

  // diagnostika: kutilmagan xato bo'lsa ekranda qizil yozuv chiqadi (bosilsa yopiladi), skrinshot yuborish uchun
  function showErr(msg) {
    try {
      let el = document.getElementById("errbar");
      if (!el) {
        el = document.createElement("div"); el.id = "errbar";
        el.style.cssText = "position:fixed;left:8px;right:8px;top:70px;z-index:9999;background:#7a1010;color:#fff;font:12px/1.35 monospace;padding:8px 10px;border-radius:10px;word-break:break-all;box-shadow:0 4px 16px rgba(0,0,0,.5)";
        el.onclick = () => el.remove(); document.body.appendChild(el);
      }
      el.textContent = String(msg).slice(0, 400); clearTimeout(el._t); el._t = setTimeout(() => el.remove(), 30000);
    } catch (e) {}
  }
  window.addEventListener("error", (e) => showErr("JS: " + e.message + " (" + String(e.filename || "").split("/").pop() + ":" + e.lineno + ")"));
  window.addEventListener("unhandledrejection", (e) => showErr("JS: " + (e.reason && e.reason.message || e.reason)));
  function openRoom(room) {
    if (isSolo()) { const g = SOLO[S.tab].game(); g && g.close(); S.tab = "home"; }
    S.fresh = false; // taklif faqat birinchi o'yingacha
    S.dmHideResult = false; S.dmRoundShow = null; S.dmSel = null; S.room = S.flexPrev = room; S.selected = []; S.roundModal = null; S.buraQ = null; S.buraSyn = null; S.buraSent = null;
    try { if (room.game === "chess") chPreload(S.cPcs); connectWs(room.code); render(); }
    catch (e) { showErr("openRoom: " + (e && e.message) + " | " + String((e && e.stack) || "").split("\n").slice(0, 2).join(" ; ")); throw e; }
  }

  // ---------------- o'yin ichidagi yozishuv (app/chat.py) ----------------
  // Xonali o'yinlarda tugma tepada (topShare), Minora va Quvlashmachoqda alohida (#ch-fab). Oyna va pufakchalar body da: o'yin qayta chizilsa ham turadi.
  const CH_EMO = ["😂", "👏", "🔥", "👍", "😮", "😢", "😡", "🤝"];
  const chatOn = (r) => !!r && !r.vs_bot && !r.watching && (r.players || []).filter((p) => !p.is_bot && p.user_id).length > 1;
  const topShare = (r, share) => (r.vs_bot ? "" : `${chatOn(r) ? Chat.btn() : ""}${share && (!chatOn(r) || r.players.length < r.capacity) ? `<button class="icon-btn" id="share">📨</button>` : ""}`);
  const Chat = (() => {
    let log = [], cur = null, unread = false, mute = false, menu = false, tick = 0, bubs = [];
    const el = () => $("#chat");
    const off = () => localStorage.getItem("chat") === "0";
    const btn = () => `<button class="icon-btn ch-btn ${unread ? "new" : ""}" id="chat-btn" aria-label="${T("ch_t")}">💬</button>`;
    const mark = (on) => { unread = on; document.querySelectorAll("#chat-btn, #ch-fab").forEach((b) => b.classList.toggle("new", on)); };
    const send = (o) => (cur && cur.send({ type: "chat", ...o })) || false;

    // cur: { id, names, send } - hozirgi o'yin; boshqa o'yinga o'tilsa hammasi yangilanadi
    function use(c) {
      if (!cur || cur.id !== c.id) {
        if (!cur || cur.names !== c.names) mute = false; // revanshda o'chirilgan holat qoladi
        log = []; mark(false); drop(); close(); cur = c; send({ off: off() || mute }); return;
      }
      const names = cur.names; cur = c;
      if (el() && names !== c.names) el().querySelector(".ch-n").textContent = c.names;
    }
    function room(r) {
      if (!chatOn(r)) { if (cur) leave(); return; }
      // revanshda xona kodi almashadi, lekin suhbat davom etadi: serverdan ro'yxat yana keladi
      use({ id: r.code, names: r.players.filter((p) => !p.is_bot && p.user_id !== myId(r)).map((p) => p.name).join(", "),
        send: (o) => { if (!S.ws || S.ws.readyState !== 1) return false; S.ws.send(JSON.stringify(o)); return true; } });
    }
    const myId = (r) => { const m = r.players.find((p) => (r.game === "shashka" || r.game === "chess" ? p.color === r.you : p.seat === r.seat)); return m && m.user_id; };
    function duel(k, d, sendFn) {
      if (!d || !d.opp) return leave();
      use({ id: "duel_" + d.code, names: d.opp.name, solo: k, send: sendFn });
      let f = $("#ch-fab");
      if (!f) { f = document.createElement("button"); f.id = "ch-fab"; f.textContent = "💬"; f.setAttribute("aria-label", T("ch_t")); document.body.appendChild(f); }
      f.className = k + (unread ? " new" : "");
    }
    function leave() { cur = null; log = []; mute = false; unread = false; drop(); close(); const f = $("#ch-fab"); if (f) f.remove(); }

    function msg(m) {
      if (!cur) return;
      if (m.err) { toast(T("ch_e_" + m.err)); return; }
      if (off() || mute) return;
      if (m.all) { log = m.all; list(); return; }
      if (!m.m) return;
      if (log.some((x) => x.i === m.m.i)) return;
      log.push(m.m); if (log.length > 60) log.shift();
      list();
      if (!m.m.me) { sfx("tap"); haptic("light"); }
      if (el()) return;
      if (!m.m.me) mark(true);
      bubble(m.m);
    }

    // ---- pufakcha: yozgan odamning qatori yonida bir necha soniya turadi ----
    function bubble(m) {
      const key = m.me ? "me" : String(m.seat);
      bubs = bubs.filter((b) => b.key !== key || (b.e.remove(), false));
      const e = document.createElement("div");
      e.className = `chb ${m.me ? "m" : "o"} ${/^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u.test(m.text) ? "emo" : ""}`;
      e.innerHTML = `<span>${esc(m.text)}</span>`;
      document.body.appendChild(e);
      bubs.push({ e, key, seat: m.seat, me: m.me, till: Date.now() + Math.min(7500, 3600 + m.text.length * 45) });
      place();
      if (!tick) tick = setInterval(place, 250); // o'yin qayta chizilganda ham joyida tursin
    }
    function place() {
      bubs = bubs.filter((b) => b.till > Date.now() || (b.e.remove(), false));
      if (!bubs.length) { clearInterval(tick); tick = 0; return; }
      const W = innerWidth, st = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--st")) || 0;
      bubs.forEach((b) => {
        const w = b.e.offsetWidth, h = b.e.offsetHeight, solo = cur && cur.solo;
        const bar = solo ? null : view.querySelector(`[data-ch="${b.seat}"], .opp[data-seat="${b.seat}"], .dopp[data-seat="${b.seat}"], .dmopp[data-seat="${b.seat}"]`);
        const hand = !bar && b.me && !solo ? view.querySelector(".hand, .dhand, .dmhand") : null;
        let x = b.me ? W - w - 14 : 64, y = b.me ? innerHeight * 0.62 : st + 142;
        if (bar) {
          const r = bar.getBoundingClientRect();
          if (b.me && r.width > W * 0.6) { x = r.left + 48; y = r.top + (r.height - h) / 2; } else { x = r.width > W * 0.6 ? r.left + 44 : r.left + (r.width - w) / 2; y = r.bottom - 10; }
        } else if (hand) { const r = hand.getBoundingClientRect(); y = r.top - h - 6; }
        b.e.style.left = Math.max(8, Math.min(W - w - 8, x)) + "px";
        b.e.style.top = Math.max(st + 6, Math.min(innerHeight - h - 8, y)) + "px";
      });
    }
    function drop() { bubs.forEach((b) => b.e.remove()); bubs = []; }

    // ---- oyna ----
    function open() {
      if (!cur || el()) return;
      drop(); mark(false); menu = false;
      const e = document.createElement("div");
      e.id = "chat";
      e.innerHTML = `<div class="ch-h"><span>💬 <span class="ch-n">${esc(cur.names)}</span></span><button data-c="menu" aria-label="${T("ch_more")}">⋯</button><button data-c="x" aria-label="${T("sb_close")}">✕</button></div>
        <div class="ch-menu" hidden></div><div class="ch-l"></div><div class="ch-q">${CH_EMO.map((x) => `<button data-q="${x}" class="e">${x}</button>`).join("")}</div><div class="ch-q">${T("ch_quick").split("|").map((x) => `<button data-q="${esc(x)}">${esc(x)}</button>`).join("")}</div>
        <form class="ch-f"><input class="input" maxlength="120" placeholder="${T("ch_ph")}" autocomplete="off" enterkeyhint="send"><button aria-label="${T("ch_send")}">➤</button></form>`;
      e.onclick = (ev) => {
        const b = ev.target.closest("button"); if (!b) return;
        if (b.dataset.c === "x") close();
        else if (b.dataset.c === "menu") { menu = !menu; draw(); }
        else if (b.dataset.q) { if (say(b.dataset.q)) close(); }
        else if (b.dataset.m === "off") { mute = true; send({ off: true }); menu = false; draw(); }
        else if (b.dataset.m === "on") { mute = false; if (off()) setOff(false); send({ off: false }); menu = false; draw(); }
        else if (b.dataset.r) report(+b.dataset.r);
        haptic("light");
      };
      const inp = e.querySelector("input");
      ["keydown", "keyup"].forEach((k) => inp.addEventListener(k, (ev) => ev.stopPropagation())); // bo'sh joy va strelkalar o'yinga o'tmasin
      e.querySelector("form").onsubmit = (ev) => { ev.preventDefault(); if (inp.value.trim() && say(inp.value)) inp.value = ""; };
      document.body.appendChild(e);
      if (window.visualViewport) { visualViewport.addEventListener("resize", fit); visualViewport.addEventListener("scroll", fit); }
      draw(); fit();
    }
    function fit() { // klaviatura ochilganda yozish joyi uning ustida turadi
      const e = el(), v = window.visualViewport; if (!e || !v) return;
      const up = Math.max(0, innerHeight - v.height - v.offsetTop);
      e.style.bottom = up + "px"; e.classList.toggle("kb", up > 80 || document.activeElement === e.querySelector("input"));
      list();
    }
    function close() {
      const e = el(); if (!e) return false;
      if (window.visualViewport) { visualViewport.removeEventListener("resize", fit); visualViewport.removeEventListener("scroll", fit); }
      e.querySelector("input").blur(); e.remove(); return true;
    }
    function say(text) { if (send({ text })) return true; toast(T("net_lost")); return false; }
    function draw() {
      const e = el(); if (!e) return;
      const no = off() || mute, who = [...new Map(log.filter((m) => !m.me).map((m) => [m.name + m.seat, m])).values()], box = e.querySelector(".ch-menu");
      e.classList.toggle("no", no);
      box.hidden = !menu;
      box.innerHTML = `<button data-m="${no ? "on" : "off"}">${no ? "🔔 " + T("ch_on") : "🔕 " + T("ch_off")}</button>` +
        (who.length ? who.map((m) => `<button data-r="${m.i}">🚩 ${T("ch_rep", { name: esc(m.name) })}</button>`).join("") : "");
      list();
    }
    function list() {
      const e = el(), box = e && e.querySelector(".ch-l"); if (!box) return;
      const many = new Set(log.filter((m) => !m.me).map((m) => m.name)).size > 1;
      box.innerHTML = off() || mute ? `<p>${T("ch_is_off")}</p><button class="btn small" data-m="on">${T("ch_on")}</button>`
        : log.length ? log.map((m) => `<div class="${m.me ? "m" : ""}">${many && !m.me ? `<small>${esc(m.name)}</small>` : ""}${esc(m.text)}</div>`).join("") : `<p>${T("ch_empty")}</p>`;
      box.scrollTop = box.scrollHeight;
    }
    function report(i) {
      const go = (ok) => { if (!ok || !send({ report: i })) return; toast(T("ch_rep_ok")); mute = true; send({ off: true }); menu = false; draw(); };
      if (tg && tg.showConfirm) tg.showConfirm(T("ch_rep_q"), go); else go(confirm(T("ch_rep_q")));
    }
    function setOff(v) { localStorage.setItem("chat", v ? "0" : "1"); }

    document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("#chat-btn, #ch-fab")) { haptic("light"); if (!close()) open(); } });
    return { btn, room, duel, leave, msg, close, off, setOff };
  })();

  function closeRoom() {
    Chat.leave();
    shClearTimers(); if (shRun) { try { shRun.finish(); } catch (e) {} shRun = null; }
    if (S.ws) { S.wsCode = null; try { S.ws.close(); } catch (e) {} }
    S.ws = null; S.room = null; S.selected = []; S.buraQ = null; S.buraSyn = null;
    clearTimeout(S.reconnectTimer); S.wsFails = 0; netbar(false);
    clearTimeout(S.rvW); clearTimeout(S.rvT); clearTimeout(S.rvI);
    clearInterval(S.clockTimer); S.clockTimer = null;
    S.cSel = null; S.cView = null; S.cPending = null; S.promo = null; S.cHideResult = false; S.cEnd = null; S.cMateAt = 0;
    S.dBubbles = {}; S.dGhost = null; S.dNew = null; S.dHandNew = null; S.dHideResult = false;
    try { tg && tg.enableVerticalSwipes && tg.enableVerticalSwipes(); } catch (e) {}
  }

  function connectWs(code) {
    if (S.ws) { try { S.ws.close(); } catch (e) {} }
    S.wsCode = code; S.wsAt = Date.now(); S.wsReady = false; S.wsPing = 0; S.buraSent = null;
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${proto}//${location.host}/ws/${code}`);
    S.ws = ws;
    ws.onopen = () => ws.send(JSON.stringify({ init_data: initData() }));
    ws.onmessage = (ev) => {
      if (S.ws !== ws) return; // yopilgan eski xonaning kechikkan xabari yangi ekranni bosib ketmasin
      const msg = JSON.parse(ev.data);
      S.wsReady = true; S.wsSeen = Date.now(); S.wsPing = 0;
      if (S.wsFails) { S.wsFails = 0; netbar(false); toast(T("net_back")); }
      if (msg.type === "room") { Chat.room(msg.room); onRoomUpdate(msg.room); }
      else if (msg.type === "chat") Chat.msg(msg);
      else if (msg.type === "aim") plOnAim(msg);
      else if (msg.type === "error") {
        toast(msg.message === "auth" ? T("open_in_tg") : errText(msg.message)); S.selected = [];
        if (S.room && S.room.game === "bura" && S.buraSent) { S.buraSent = null; renderBura(); }
        if (S.pl && S.pl.waiting) { S.pl.waiting = false; S.pl.cs = null; S.pl.dirty = true; if (S.room && S.room.game === "pool") { plLoop(); plCtlState(S.room); } }
      }
      else if (msg.type === "closed") { toast(T(msg.reason === "kicked" ? "fx_kicked" : "bot_closed")); closeRoom(); S.tab = "home"; render(); } // xona faolsizlikdan yopildi
    };
    ws.onclose = (ev) => {
      if (S.ws !== ws) return;
      // 4403: xona a'zosi emas, 4404: xona yo'q, 4409: o'yin boshqa oynada ochildi -> qayta ulanmaymiz
      if (ev && (ev.code === 4403 || ev.code === 4404 || ev.code === 4409)) {
        if (ev.code === 4409) toast(T("ws_other"));
        if (ev.code === 4404 && S.room && S.room.status !== "finished") toast(T("bot_closed")); // ilovaga qaytganda: xona allaqachon yopilgan
        closeRoom(); render();
        return;
      }
      if (S.wsCode === code && S.room && S.room.code === code) {
        S.wsFails = (S.wsFails || 0) + 1;
        netbar(true);
        const wait = Math.min(8000, 1000 * 2 ** (S.wsFails - 1));
        clearTimeout(S.reconnectTimer);
        S.reconnectTimer = setTimeout(() => { if (S.wsCode === code) connectWs(code); }, wait);
      }
    };
  }

  // Internet "jimgina" uzilsa brauzer buni aytmaydi: server jim qolsa ping yuboramiz, javob kelmasa qayta ulanamiz
  const WS_IDLE = 10000, WS_WAIT = 5000, WS_OPEN = 8000;
  let wsTick = Date.now();
  function wsWatch(resumed) {
    const now = Date.now(), slept = resumed === true || now - wsTick > 6000, ws = S.ws;
    wsTick = now;
    if (!S.wsCode || !ws || ws.readyState > 1 || document.hidden || S.appActive === false) return;
    if (slept) { S.wsPing = 0; S.wsSeen = 0; S.wsAt = now; } // fondan qaytdi: ulanish tirikligini darrov tekshiramiz
    if (S.wsReady ? S.wsPing && now - S.wsPing > WS_WAIT : now - S.wsAt > WS_OPEN) {
      S.wsFails = (S.wsFails || 0) + 1; netbar(true); clearTimeout(S.reconnectTimer); connectWs(S.wsCode);
    } else if (S.wsReady && !S.wsPing && now - (S.wsSeen || 0) > WS_IDLE) {
      S.wsPing = now;
      try { ws.send(JSON.stringify({ type: "ping" })); } catch (e) { dwarn("ping", e); }
    }
  }
  setInterval(wsWatch, 2000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wsWatch(true); });
  if (tg && tg.onEvent) tg.onEvent("activated", () => wsWatch(true));

  function netbar(show) {
    const el = $("#netbar");
    if (!show) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<span class="spin"></span><span class="grow">${navigator.onLine === false ? T("net_offline") : T("net_lost")}</span><button id="net-retry">${T("net_retry")}</button>`;
    $("#net-retry").onclick = () => { if (S.wsCode) { clearTimeout(S.reconnectTimer); S.wsFails = 1; connectWs(S.wsCode); } };
  }
  // internet qisqa uzilib, ulanish tirik qolsa ham "Aloqa uzildi" yozuvi ekranda qolib ketmasin
  window.addEventListener("online", () => { if (S.wsCode) { S.wsFails = S.wsFails || 1; clearTimeout(S.reconnectTimer); connectWs(S.wsCode); } });
  window.addEventListener("offline", () => { if (S.wsCode) { S.wsFails = S.wsFails || 1; netbar(true); } });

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
    if (room.flex) { flexNews(S.flexPrev && S.flexPrev.code === room.code ? S.flexPrev : S.room, room); S.flexPrev = room; }
    if (room.game === "bura") return onBuraUpdate(room);
    if (room.game === "k108") return onK108Update(room);
    if (room.game === "durak") return onDurakUpdate(room);
    if (room.game === "domino") return onDominoUpdate(room);
    if (room.game === "pool") return onPoolUpdate(room);
    if (room.game === "chess") return onChessUpdate(room);
    if (room.game === "sea") return onSeaUpdate(room);
    if (room.game === "narda") return onNardaUpdate(room);
    const prev = S.room;
    const prevMoves = prev && prev.state ? prev.state.last_move : null;
    S.room = room;
    S.clockAt = performance.now();
    clearInterval(S.clockTimer); S.clockTimer = null;
    if (room.status === "playing" && room.state && (room.state.clock || room.leave_limit)) S.clockTimer = setInterval(tickClocks, 250);
    // o'yin boshlanishi: doskaga toshlar terilgan ovoz (xona uchun bir marta)
    if (room.status === "playing" && room.state && !room.state.last_move && S.shStart !== room.code) { S.shStart = room.code; shLater(() => shSfx("start"), 150); S.rvPly = 0; setTimeout(() => rvSay("start"), 700); }
    const st0 = room.state, pst0 = prev && prev.code === room.code ? prev.state : null;
    if (st0 && pst0 && st0.draw_note && JSON.stringify(pst0.draw_note) !== JSON.stringify(st0.draw_note) && st0.draw_note.declined_by !== room.you) toast(T("c_draw_declined"));
    if (st0 && pst0 && st0.draw_offer && st0.draw_offer !== room.you && pst0.draw_offer !== st0.draw_offer) { sfx("notify"); Hap.note("warning"); }
    rematchNews(prev, room);
    const lm = room.state && room.state.last_move;
    // Yangi yurishni aniqlash: server yurish raqami (ply) bo'yicha. Takroriy xabar yoki qayta ulanish
    // eski yurishni qayta ovozlamaydi; xonaga endi kirilganda yoki bir necha yurish o'tkazib yuborilganda jim yangilanadi.
    const ply = room.state ? room.state.ply : null;
    const seen = S.shPly && S.shPly.code === room.code ? S.shPly.n : null;
    S.shPly = { code: room.code, n: ply };
    const lmChanged = lm && JSON.stringify(lm) !== JSON.stringify(prevMoves);
    const isNew = ply != null ? seen != null && ply === seen + 1 : lmChanged && !!pst0; // eski server: ply yo'q
    if (lmChanged || (ply != null && seen != null && ply !== seen)) S.selected = [];
    if (lm && isNew && pst0 && pst0.board) {
      // yurish animatsiyasi; tovush va tebranish animatsiyadagi har bir qo'nish bilan bir vaqtda (shAnimate)
      const [fr, fc] = lm.path[0];
      const mover = (pst0.board[fr][fc] || ".").toLowerCase();
      S.shAnim = { path: lm.path, captured: lm.captured, prev: pst0.board, own: mover === room.you };
      rvReact(room, pst0, lm, mover === room.you);
    }
    if (prev && prev.code === room.code && prev.status !== "finished" && room.status === "finished") {
      const won = room.state && room.state.winner === room.you;
      const drawn = room.state && room.state.winner === "draw";
      // natija ovozi va oynasi oxirgi yurish animatsiyasi tugagach
      // oddiy tugashda (tosh qolmadi / qamaldi) taxta 2 soniya ochiq turadi, sababi holat qatorida yoziladi
      const res = room.result || {}, plain = !drawn && res.resigned == null && res.reason !== "timeout";
      const wait = (S.shAnim ? shAnimDur(S.shAnim) + 450 : 0) + (plain ? 1700 : 0);
      S.shResAt = Date.now() + wait;
      shLater(() => { shSfx(drawn ? "draw" : won ? "win" : "lose"); Hap.note(won ? "success" : drawn ? "warning" : "error"); }, wait);
    }
    render();
  }

  // doska va tosh tanlash (Sozlamalarda va shashka xonasidagi 🎨 oynasida bir xil)
  const BOARDS = ["marble", "wood", "rishton", "green", "blue", "ruby"];
  function boardPicks() {
    return `<div class="bpicks c6" id="set-board">${BOARDS.map((b) => `<button data-v="${b}" class="bpick ${S.boardStyle === b ? "on" : ""}"><i class="bmini bm-${b}"><b class="l"></b><b class="d"></b><b class="d"></b><b class="l"></b></i><span>${T("b_" + b)}</span></button>`).join("")}</div>`;
  }
  // tosh namunasi: rasm to'plamlarida <img> (darhol yuklanadi, bo'sh qolmaydi)
  const PC_VER = { p1: 3, p2: 2 }; // rasm yangilanganda versiya oshadi (eski kesh ishlatilmasin)
  const pcUrl = (x, k) => `/static/checkers/${x}_${k}.webp?v=${PC_VER[x] || 1}`;
  function pcMini(x) {
    return `<i class="pmini img"><img class="w" src="${pcUrl(x, "w")}" alt=""><img class="b" src="${pcUrl(x, "b")}" alt=""></i>`;
  }
  function pcsPicks() {
    return `<div class="bpicks c6" id="set-pcs">${PCS.map((x) => `<button data-v="${x}" class="bpick ${S.pcStyle === x ? "on" : ""}">${pcMini(x)}<span>${T("pc_" + x)}</span></button>`).join("")}</div>`;
  }
  function bindPicks(root, after) {
    const mark = () => {
      root.querySelectorAll("#set-board button").forEach((x) => x.classList.toggle("on", x.dataset.v === S.boardStyle));
      root.querySelectorAll("#set-pcs button").forEach((x) => x.classList.toggle("on", x.dataset.v === S.pcStyle));
    };
    root.querySelectorAll("#set-board button").forEach((b) => (b.onclick = () => { S.boardStyle = b.dataset.v; localStorage.setItem("board", S.boardStyle); applyTheme(); mark(); haptic(); after && after(); }));
    root.querySelectorAll("#set-pcs button").forEach((b) => (b.onclick = () => { S.pcStyle = b.dataset.v; localStorage.setItem("pcs", S.pcStyle); applyTheme(); mark(); haptic(); after && after(); }));
  }
  // namunalar bo'sh ko'rinmasin: doska/tosh rasmlarini oldindan yuklab qo'yamiz
  let shPre = false; const shPreImgs = []; // havolani saqlaymiz (iOS yuklashni bekor qilmasin)
  function shPreload() {
    if (shPre) return; shPre = true;
    const L = ["board/green_l.jpg", "board/green_d.jpg", "board/blue_l.jpg", "board/blue_d.jpg", "board/wood_l.jpg", "board/wood_d.jpg", "board/marble_l.jpg", "board/marble_d.jpg", "board/rish_l.jpg", "board/rish_d.jpg", "checkers/stdm_b.webp", "checkers/stdm_kb.webp"];
    PCS.forEach((x) => ["w", "b", "kw", "kb"].forEach((k) => L.push(`checkers/${x}_${k}.webp`)));
    L.forEach((u) => { const m = u.match(/checkers\/(\w+?)_/); const im = new Image(); im.src = "/static/" + u + "?v=" + ((m && PC_VER[m[1]]) || 1); shPreImgs.push(im); });
  }
  // premium ko'rinishlar: karta o'yinlarida stol + karta, dominoda taxta + tosh (har o'yinchi o'zi uchun)
  const LOOKS = {
    cards: { title: "lk_cards", a: "tbl", b: "deck", la: "pl_table", lb: "lk_deck" },
    domino: { title: "lk_domino", a: "dtbl", b: "dom", la: "lk_board", lb: "lk_tiles" },
    sea: { title: "lk_sea", a: "wtr", b: "shp", la: "lk_water", lb: "lk_ships", live: () => {
      if (S.room) { if (S.room.game === "sea") renderSea(); return; }
      view.querySelectorAll(".s-prev [data-n]").forEach((e) => { e.src = seaImg(e.dataset.n); });
    } },
    narda: { title: "lk_narda", a: "nbd", b: "npc", la: "lk_board", lb: "lk_tiles", live: () => { ndPreload(); if (S.room && S.room.game === "narda") renderNarda(); } },
  };
  const lkMini = (k, x) => (k === "nbd" ? `<i class="tbmini nd nbd-${x}">${ND_TRI}</i>` : k === "npc" ? `<span class="ndmini"><img src="${ndImg(0, x)}" alt=""><img src="${ndImg(1, x)}" alt=""></span>` : k === "wtr" ? `<i class="tbmini s" style="--i:${LOOK_SETS.wtr[1].indexOf(x)}"></i>` : k === "shp" ? `<span class="shmini"><i style="--i:${LOOK_SETS.shp[1].indexOf(x)}"></i></span>` : k === "tbl" ? `<i class="tbmini tbl-${x}"></i>` : k === "dtbl" ? `<i class="tbmini b dtbl-${x}"></i>`
    : k === "deck" ? `<span class="dkmini cards-${x}">${cardHtml("XX")}${cardHtml("AH")}</span>` : `<span class="dkmini tile dom-${x}">${tileHtml(6, 3, false)}</span>`);
  const lkRow = (g) => { const L = LOOKS[g]; return `<button class="shs-pick" data-look="${g}">${lkMini(L.a, S[L.a])}${lkMini(L.b, S[L.b])}<span class="grow">${T("lk_" + S[L.a])} · ${T("lk_" + S[L.b])}</span><span class="shs-ch">${T("change")}</span></button>`; };
  const bindLooks = (root, after) => root.querySelectorAll("[data-look]").forEach((b) => (b.onclick = () => openLooks(b.dataset.look, after)));
  // yaratish sahifasidagi namuna: haqiqiy taxta, boshlang'ich holat yaqinidagi toshlar
  function ndPrev() {
    const put = [[0, 5, 1], [2, 1, 1], [5, 2, 1], [8, 1, 1], [12, 5, 0], [15, 2, 0], [17, 1, 0], [20, 1, 0]];
    return `<span class="nd-field l"></span><span class="nd-field r"></span>${ND_TRI}${put.map(([p, n, s]) => Array.from({ length: n }, (_, i) => { const c = p < 12 ? 11 - p : p - 12, x = c * 10 + (c > 5 ? 5 : 0); return `<span class="nd-pc s${1 - s}" style="left:${x / 1.25}%;${p < 12 ? "top" : "bottom"}:${.6 + i * 13.4}%"><i></i></span>`; }).join("")).join("")}`;
  }
  function openLooks(g, onClose) {
    const old = document.getElementById("sh-style-sheet"); if (old) old.remove();
    const L = LOOKS[g];
    const el = document.createElement("div");
    el.className = "overlay shstyle"; el.id = "sh-style-sheet";
    const picks = (k) => `<div class="bpicks c3 looks">${LOOK_SETS[k][1].map((x) => `<button data-k="${k}" data-v="${x}" class="bpick ${S[k] === x ? "on" : ""}">${lkMini(k, x)}<span>${T("lk_" + x)}</span></button>`).join("")}</div>`;
    el.innerHTML = `<div class="card"><h2>${T(L.title)}</h2>
      <div class="shs-t">${T(L.la)}</div>${picks(L.a)}
      <div class="shs-t">${T(L.lb)}</div>${picks(L.b)}
      <button class="btn" id="shs-done" style="margin-top:16px">${T("ready")}</button></div>`;
    document.body.appendChild(el);
    const close = () => { el.remove(); onClose && onClose(); };
    el.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.k;
      S[k] = b.dataset.v; localStorage.setItem("lk_" + k, S[k]); applyTheme(); haptic(); if (g === "sea") seaPreload(); L.live && L.live();
      el.querySelectorAll(`[data-k="${k}"]`).forEach((y) => y.classList.toggle("on", y === b));
    }));
    el.querySelector("#shs-done").onclick = close;
    el.onclick = (e) => { if (e.target === el) close(); };
    haptic();
  }
  function openShStyle(onClose) {
    const old = document.getElementById("sh-style-sheet"); if (old) old.remove();
    shPreload();
    const el = document.createElement("div");
    el.className = "overlay shstyle"; el.id = "sh-style-sheet";
    el.innerHTML = `<div class="card"><h2>${T("sh_style")}</h2>
      <div class="shs-t">${T("s_board")}</div>${boardPicks()}
      <div class="shs-t">${T("s_pcs")}</div>${pcsPicks()}
      <button class="btn" id="shs-done" style="margin-top:18px">${T("ready")}</button></div>`;
    document.body.appendChild(el);
    bindPicks(el);
    const close = () => { el.remove(); onClose && onClose(); };
    el.querySelector("#shs-done").onclick = close;
    el.onclick = (e) => { if (e.target === el) close(); };
    haptic();
  }

  // ---- bilyard: stol (xona egasi) va kiy (har kim o'zi) ----
  // tanlash oynasi uchun kichik namuna rasmlar (tez yuklanadi)
  const plTableMini = (t) => { const tb = PL_TBL[t] ? t : "green"; return `<i class="tmini" style="background-color:${PL_TBL[tb].c[1]};background-image:url(/static/pool/thumbs/t_${tb}.png?v=1)"></i>`; };
  const plCueMini = (c) => `<i class="cmini"><img src="/static/pool/thumbs/c_${PL_CUES.includes(c) ? c : "classic"}.png?v=1" alt=""></i>`;
  // r — xona (o'yin ichida) yoki null (yaratish ekrani: shaxsiy tanlov)
  function openPlStyle(r, onClose) {
    const old = document.getElementById("sh-style-sheet"); if (old) old.remove();
    const canTable = !r || (r.is_owner && r.status !== "playing" && !r.next_code);
    const d = { table: r ? plTid(r) : S.plTablePref, cue: S.plCue };
    const note = r && !canTable ? `<div class="hint">${T(r.is_owner ? "pl_table_locked" : "pl_table_owner")}</div>` : "";
    const el = document.createElement("div");
    el.className = "overlay shstyle"; el.id = "sh-style-sheet";
    const draw = () => {
      el.innerHTML = `<div class="card"><h2>${T("pl_style")}</h2>
        <div class="shs-t">${T("pl_table")}</div>${note}
        <div class="bpicks c3 ${canTable ? "" : "locked"}">${PL_TABLES.map((t) => `<button data-t="${t}" class="bpick ${d.table === t ? "on" : ""}" ${canTable ? "" : "disabled"}>${plTableMini(t)}<span>${T("t_" + t)}</span></button>`).join("")}</div>
        <div class="shs-t">${T("pl_cue")}</div>
        <div class="bpicks c3 cues">${PL_CUES.map((c) => `<button data-c="${c}" class="bpick ${d.cue === c ? "on" : ""}">${plCueMini(c)}<span>${T("cue_" + c)}</span></button>`).join("")}</div>
        <button class="btn" id="pls-save" style="margin-top:18px">${T(r ? "save" : "ready")}</button></div>`;
    };
    draw();
    document.body.appendChild(el);
    const close = () => { el.remove(); onClose && onClose(); };
    el.onclick = (e) => {
      if (e.target === el) { close(); return; }
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.t) d.table = b.dataset.t;
      else if (b.dataset.c) d.cue = b.dataset.c;
      else if (b.id === "pls-save") {
        S.plCue = d.cue; localStorage.setItem("plCue", d.cue);
        if (canTable) { S.plTablePref = d.table; localStorage.setItem("plTable", d.table); }
        if (r && canTable && d.table !== plTid(r) && S.ws) S.ws.send(JSON.stringify({ type: "settings", rules: { table: d.table } }));
        if (r && S.pl) { S.pl.dirty = true; plLoop(); }
        haptic("light"); close(); return;
      } else return;
      // butun oynani qayta chizmaymiz (ochilish animatsiyasi qayta o'ynab, oyna tebranardi) - faqat belgini almashtiramiz
      el.querySelectorAll(b.dataset.t ? "[data-t]" : "[data-c]").forEach((x) => x.classList.toggle("on", x === b));
      haptic();
    };
    haptic();
  }

  // natija ekrani: xona egasi keyingi o'yin uchun vaqt, doska va toshlarni tanlaydi
  function openShRoomSettings(r) {
    const old = document.getElementById("sh-style-sheet"); if (old) old.remove();
    shPreload();
    const rl = r.rules || {};
    const d = { time: SH_TIMES.includes(String(rl.time)) ? String(rl.time) : "10", board: rl.board || S.boardStyle, pcs: rl.pcs || S.pcStyle };
    const el = document.createElement("div");
    el.className = "overlay shstyle"; el.id = "sh-style-sheet";
    const draw = () => {
      el.innerHTML = `<div class="card"><h2>${T("sh_settings")}</h2><div class="hint" style="margin-top:-6px">${T("sh_settings_d")}</div>
        ${r.vs_bot ? "" : `<div class="shs-t">${T("sh_time")}</div>`}
        <div class="seg sh-times" ${r.vs_bot ? "hidden" : ""}>${SH_TIMES.map((v) => `<button data-t="${v}" class="${d.time === v ? "on" : ""}">${T("sh_min", { n: v })}</button>`).join("")}</div>
        <div class="shs-t">${T("s_board")}</div>
        <div class="bpicks c6">${BOARDS.map((b) => `<button data-b="${b}" class="bpick ${d.board === b ? "on" : ""}"><i class="bmini bm-${b}"><b class="l"></b><b class="d"></b><b class="d"></b><b class="l"></b></i><span>${T("b_" + b)}</span></button>`).join("")}</div>
        <div class="shs-t">${T("s_pcs")}</div>
        <div class="bpicks c6">${PCS.map((x) => `<button data-p="${x}" class="bpick ${d.pcs === x ? "on" : ""}">${pcMini(x)}<span>${T("pc_" + x)}</span></button>`).join("")}</div>
        <button class="btn" id="shs-save" style="margin-top:18px">${T("save")}</button></div>`;
    };
    draw();
    document.body.appendChild(el);
    el.onclick = (e) => {
      if (e.target === el) { el.remove(); return; }
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.t) d.time = b.dataset.t;
      else if (b.dataset.b) d.board = b.dataset.b;
      else if (b.dataset.p) d.pcs = b.dataset.p;
      else if (b.id === "shs-save") { S.ws && S.ws.send(JSON.stringify({ type: "settings", rules: d })); el.remove(); haptic("light"); return; }
      haptic(); draw();
    };
    haptic();
  }

  // urilgan toshlar: kichik toshlar qatori
  function shCaps(n, color) {
    if (!n) return T("captured", { n: 0 });
    return `<span class="shcaps">${`<i class="${color}"></i>`.repeat(Math.min(n, 12))}<b>${n}</b></span>`;
  }

  // shashka yurish animatsiyasi (Web Animations): tosh har bir katakdan o'tadi
  // animatsiya vaqtlari: sakrash (urish) biroz sekinroq, "kamroq harakat" sozlamasida qisqa
  const shStep = (jump) => (REDUCED.matches ? 120 : jump ? 240 : 220);
  const shAnimDur = (a) => shStep(a.captured.length > 0) * (a.path.length - 1);
  let shRun = null; // hozir ketayotgan yurish animatsiyasi

  function shAnimate(a, board) {
    const bd = $("#board"); if (!bd) return;
    if (shRun) { try { shRun.finish(); } catch (e) {} shRun = null; } // oldingisi darhol yakunlanadi (ustma-ust tushmasin)
    const cell = (p) => bd.querySelector(`.sq[data-r="${p[0]}"][data-c="${p[1]}"]`);
    const end = a.path[a.path.length - 1], from = a.path[0];
    const endSq = cell(end), pc = endSq && endSq.querySelector(".piece:not(.ghost)");
    if (!pc) return;
    const RM = REDUCED.matches;
    const jump = a.captured.length > 0, STEP = shStep(jump);
    const er = endSq.getBoundingClientRect();
    const off = (p) => { const r = cell(p).getBoundingClientRect(); return [r.left - er.left, r.top - er.top]; };
    const wasKing = a.prev[from[0]][from[1]] === a.prev[from[0]][from[1]].toUpperCase();
    const nowKing = board[end[0]][end[1]] === board[end[0]][end[1]].toUpperCase();
    const n = a.path.length - 1;
    // urilgan toshlar: tosh ustidan o'tgan paytda so'nadi
    const ghosts = a.captured.map((c, i) => {
      const ch = a.prev[c[0]][c[1]], sq = cell(c);
      if (!sq || ch === ".") return null;
      const g = document.createElement("span");
      g.className = `piece ghost ${ch.toLowerCase()} ${ch === ch.toUpperCase() ? "king" : ""}`;
      sq.appendChild(g);
      NYFx.at("shashka", sq, STEP * (i + 0.5) + 60);
      g.animate(RM ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: "scale(1)" }, { opacity: 0.9, transform: "scale(1.06)", offset: 0.25 }, { opacity: 0, transform: "scale(.5)" }],
        { duration: RM ? 120 : 260, delay: STEP * (i + 0.5), easing: "cubic-bezier(.4,0,.8,.4)", fill: "forwards" }).onfinish = () => g.remove();
      return g;
    });
    if (wasKing !== nowKing) pc.classList.remove("king");
    endSq.style.overflow = "visible"; endSq.style.zIndex = 5;
    pc.classList.add("moving"); // ko'tarilgan soya
    // har bir bo'lak: tezlanib-sekinlashib siljish; sakrashda o'rtada ko'tariladi
    const EASE = "cubic-bezier(.33,0,.2,1)", frames = [];
    a.path.forEach((p, i) => {
      const [x, y] = off(p);
      if (i > 0 && jump && !RM) { const [px, py] = off(a.path[i - 1]); frames.push({ transform: `translate(${(x + px) / 2}px, ${(y + py) / 2}px) scale(1.16)`, offset: (i - 0.5) / n, easing: "cubic-bezier(.4,0,.9,.6)" }); }
      frames.push({ transform: `translate(${x}px, ${y}px) scale(1)`, offset: i / n, easing: jump && !RM ? "cubic-bezier(.1,.4,.3,1)" : EASE });
    });
    const anim = pc.animate(frames, { duration: STEP * n });
    shRun = anim;
    // tovush va tebranish har bir qo'nish paytida (animatsiya bilan bir vaqtda)
    for (let i = 1; i <= n; i++) {
      const last = i === n;
      const k = !jump ? (a.own ? "move" : "opp") : n > 1 && last ? "capx" : "cap";
      shLater(() => { shSfx(k); Hap.impact(!jump ? "light" : n > 1 && last ? "heavy" : "medium"); }, STEP * i - 15);
    }
    anim.onfinish = anim.oncancel = () => {
      if (shRun === anim) shRun = null;
      pc.classList.remove("moving");
      endSq.style.overflow = ""; endSq.style.zIndex = "";
      ghosts.forEach((g) => g && g.remove());
      // yumshoq qo'nish: tosh taxtaga "o'tiradi"
      if (!RM && pc.isConnected) pc.animate([{ transform: "scale(1)" }, { transform: "scale(.95)", offset: 0.45 }, { transform: "scale(1)" }], { duration: 160, easing: "ease-out" });
      if (nowKing && !wasKing) {
        pc.classList.add("king");
        if (!RM) pc.animate([{ transform: "scale(1)", filter: "brightness(1)" }, { transform: "scale(1.22)", filter: "brightness(1.35)", offset: 0.4 }, { transform: "scale(1)", filter: "brightness(1)" }], { duration: 460, easing: "ease-out" });
        shSfx("king"); Hap.impact("heavy");
        NYFx.at("king", pc);
      }
    };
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
          Hap.sel();
        }
        renderRoom(); return;
      }
    }
    if (moves.some((m) => sqKey(m.path[0]) === sqKey(tapped))) {
      const same = sel.length && sqKey(sel[0]) === sqKey(tapped);
      S.selected = [tapped];
      if (!same) { Hap.sel(); shSfx("select"); } // bir toshni qayta bosish ovoz bermaydi
    }
    else {
      S.selected = [];
      // o'z toshi, lekin yura olmaydi: tosh silkinadi (urish majburiy bo'lsa uradiganlari yaltiraydi)
      const pc = S.room.state.board[r][c];
      if (pc !== "." && pc.toLowerCase() === S.room.you) {
        const el = document.querySelector(`#board .sq[data-r="${r}"][data-c="${c}"] .piece`);
        if (el && !REDUCED.matches) el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(-2px)" }, { transform: "translateX(0)" }], { duration: 260 });
        Hap.impact("rigid");
      }
    }
    renderRoom();
  }

  function renderRoom() {
    if (S.room.game === "bura") return renderBura();
    if (S.room.game === "k108") return renderK108();
    if (S.room.game === "durak") return renderDurak();
    if (S.room.game === "domino") return renderDomino();
    if (S.room.game === "pool") return renderPool();
    if (S.room.game === "chess") return renderChess();
    if (S.room.game === "sea") return renderSea();
    if (S.room.game === "narda") return renderNarda();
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
      const left = st ? st.board.reduce((n, row) => n + [...row].filter((ch) => ch.toLowerCase() === p.color).length, 0) : 12;
      return `<div class="player-bar sh-pbar ${turn ? "turn" : r.status === "playing" ? "idle" : ""}" data-ch="${p.color}">${avatarHtml(p.name, p.photo_url, "", p.is_bot)}
        <div class="grow"><div class="pname"><span class="pn">${isMe ? T("you") : p.is_bot && RIVALS[p.name] ? T("rv_" + RIVALS[p.name]) : esc(p.name)}</span>${!p.is_bot && !isMe && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}${turn ? `<span class="sh-turn">${T("sh_turn")}</span>` : ""}</div>
          <div class="small muted">${st ? shCaps(st.captured[p.color], p.color === "w" ? "b" : "w") : ""}</div></div>
        ${st && st.clock ? `<span class="sh-clock ${st.clock.running === p.color ? "run" : ""}" data-clock="${p.color}">${fmtClock(st.clock[p.color])}</span>` : ""}
        <span class="sh-left"><span class="chip pc ${color}"></span><b>${left}</b></span></div>`;
    };

    let status = "";
    if (r.status === "playing" && st) {
      const mine = st.turn === r.you;
      const mustCapture = mine && st.moves.some((m) => m.captured.length);
      status = `<span class="sh-pill ${mine ? "me" : "opp"}"><i></i>${mine ? T("turn_you") : T("turn_opp")}</span>` +
        (mustCapture ? `<span class="sh-pill must">${T("must_capture")}</span>` : "");
      // faqat damkalar yurayotgan bo'lsa: avtomatik durangga qancha yurish qolgani
      // (server yarim yurishlarni sanaydi; o'yinchiga har birining yurishlari ko'rsatiladi)
      const left = st.draw_left !== undefined ? st.draw_left : (st.quiet >= 6 ? (st.draw_plies || 30) - (st.quiet || 0) : null);
      if (left > 0) status += `<span class="sh-pill quiet">${T("sh_quiet", { n: Math.ceil(left / 2) })}</span>`;
      // raqib o'yindan chiqdi: qaytmasa shuncha soniyadan keyin siz yutasiz
      status += awayPill(r, opp);
    } else if (r.status === "finished" && r.result && r.result.winner && r.result.winner !== "draw" && r.result.resigned == null && r.result.reason !== "timeout") {
      status = `<span class="sh-pill must">${shHow(r)}</span>`;
    }

    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">${T("g_shashka")}${r.vs_bot ? ` <span class="muted small">· ${T("vs_bot_short")}</span>` : ""}</div>
        <div class="small muted">${r.code}</div></div>
      ${topShare(r, r.status !== "finished")}${r.status !== "playing" && !(r.rules && r.rules.board) ? `<button class="icon-btn shs-btn" id="sh-style" aria-label="style">${SET_ICO.board}</button>` : ""}${musBtn()}${soundBtn()}</div>`;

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

    // taxta: har katak alohida ma'lumot (keyin faqat o'zgarganlari yangilanadi — jimirlamasin)
    const moves = myMoves();
    const sel = S.selected;
    const movable = new Set(moves.map((m) => sqKey(m.path[0])));
    const mustCap = moves.some((m) => m.captured.length);
    const targets = new Set();
    if (sel.length && moves.length) moves.filter((m) => samePrefix(m.path, sel)).forEach((m) => m.path[sel.length] && targets.add(sqKey(m.path[sel.length])));
    const last = new Set(st && st.last_move ? st.last_move.path.map(sqKey) : []);
    const cells = [];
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
          piece = `piece ${color}${king ? " king" : ""}${isSel ? " sel" : ""}${!sel.length && mustCap && movable.has(k) ? " can" : ""}`;
        }
        // tekstura doskada har katak rasmning boshqa joyidan olinadi (kataklar bir xil ko'rinmasin)
        const h = (rr * 37 + cc * 61 + rr * cc * 13) % 97;
        cells.push({ cls: `sq ${dark ? "d" : "l"}${last.has(k) ? " last" : ""}${targets.has(k) ? " target" : ""}`, style: `--tx:${(h * 7) % 100}%;--ty:${(h * 13) % 100}%`, rr, cc, piece });
      }
    }

    // natija oynasi oxirgi yurish animatsiyasi tugagach chiqadi
    const showRes = r.status === "finished" && (!S.shResAt || Date.now() >= S.shResAt);
    if (r.status === "finished" && !showRes) setTimeout(() => { if (S.room === r) renderRoom(); }, Math.max(50, S.shResAt - Date.now()));
    const parts = {
      head,
      opp: bar(opp, opp ? opp.color : (r.you === "w" ? "b" : "w")),
      st: status,
      me: bar(me, r.you),
      act: r.status === "playing" ? (st.draw_offer && st.draw_offer !== r.you ? `<div class="card c-offer"><div class="grow"><b>½ ${T("c_draw_got")}</b></div>
          <button class="btn small" id="draw-yes">${T("c_accept")}</button><button class="btn small secondary" id="draw-no">${T("c_decline")}</button></div>` : "") +
        (st.draw_offer === r.you ? `<div class="hint c-hint">${T("c_draw_sent")}</div>` : "") +
        `<div class="row c-actions sh-actions"><button class="btn secondary" id="draw" ${st.draw_offer || shDrawLocked(r, st) ? "disabled" : ""}>${T("c_draw")}</button>
          <button class="btn danger" id="resign">🏳 ${T("resign")}</button></div>` : "",
      res: showRes ? resultOverlay(r) : "",
      resb: showRes ? resultBtns(r) : "", // natija tugmalari alohida: revansh holati o'zgarsa faqat shu qism yangilanadi
    };
    const key = "sh:" + r.code;
    const bd = $("#board");
    if (S._shKey === key && bd && bd.children.length === 64 && S._shFlip === flip) {
      // yamash: faqat o'zgargan qismlar
      const P = S._shParts;
      for (const id of ["head", "opp", "st", "me", "act", "res"]) {
        if (P[id] !== parts[id]) { const el = $("#sh-" + id); if (el) el.innerHTML = parts[id]; }
      }
      const rb = $("#sh-resb");
      if (rb && (P.res !== parts.res || P.resb !== parts.resb)) rb.innerHTML = parts.resb;
      cells.forEach((c, i) => {
        const el = bd.children[i], o = S._shCells[i];
        if (o.cls !== c.cls) el.className = c.cls;
        if (o.piece !== c.piece) {
          let pe = el.querySelector(".piece:not(.ghost)");
          if (!c.piece) { pe && pe.remove(); }
          else if (!pe) { pe = document.createElement("span"); pe.className = c.piece; el.appendChild(pe); }
          else pe.className = c.piece;
        }
      });
    } else {
      const cellsHtml = cells.map((c) => `<div class="${c.cls}" style="${c.style}" data-r="${c.rr}" data-c="${c.cc}">${c.piece ? `<span class="${c.piece}"></span>` : ""}</div>`).join("");
      view.innerHTML = `<div class="shroom"><div id="sh-head">${parts.head}</div><div class="sh-oppw"><div id="sh-opp">${parts.opp}</div><div class="sh-say" id="sh-say"></div></div><div class="status-line sh-status" id="sh-st">${parts.st}</div>
        <div class="board" id="board">${cellsHtml}</div><div id="sh-me">${parts.me}</div><div id="sh-act">${parts.act}</div><div id="sh-res">${parts.res}</div></div>`;
      const rb = $("#sh-resb"); if (rb) rb.innerHTML = parts.resb;
    }
    S._shKey = key; S._shFlip = flip; S._shParts = parts; S._shCells = cells;

    if (S.shAnim) { const a = S.shAnim; S.shAnim = null; shAnimate(a, st.board); }

    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    $("#sh-style") && ($("#sh-style").onclick = () => openShStyle());
    setTimeout(shPreload, 1500);
    $("#board").onclick = (e) => {
      const sq = e.target.closest(".sq");
      if (sq) onSquareTap(+sq.dataset.r, +sq.dataset.c);
    };
    // tugmalar yamash paytida qayta chiziladi, shuning uchun bosish konteynerda ushlanadi
    $("#sh-act").onclick = (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      const send = (o) => S.ws && S.ws.send(JSON.stringify(o));
      if (b.id === "resign") {
        const doIt = (ok) => ok && send({ type: "resign" });
        if (tg && tg.showConfirm) tg.showConfirm(T("resign_q"), doIt); else doIt(confirm(T("resign_q")));
      } else if (b.id === "draw") {
        const doIt = (ok) => ok && send({ type: "draw", action: "offer" });
        if (tg && tg.showConfirm) tg.showConfirm(T("c_draw_q"), doIt); else doIt(confirm(T("c_draw_q")));
      } else if (b.id === "draw-yes") send({ type: "draw", action: "accept" });
      else if (b.id === "draw-no") send({ type: "draw", action: "decline" });
    };
    // natija oynasi: revanch / yangi o'yin / bosh sahifa
    $("#sh-res").onclick = async (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.id === "sh-set") openShRoomSettings(r); else endClick(b, r);
    };
  }

  const ICO_RM = `<svg class="bi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/></svg>`;
  // O'yin tugaganda hamma o'yinda bir xil: Davom etish (o'sha raqib) / Yangi o'yin (menyu) / Chiqish (bosh sahifa)
  function contHtml(r) {
    const go = `▶&nbsp; ${T("rm_btn")}`;
    if (r.vs_bot || r.flex) return `<button class="btn" id="again">${go}</button>`; // do'stlar xonasida flexUi moslaydi
    const meP = r.players.find((p) => S.me && p.user_id === S.me.id), opp = r.players.find((p) => p !== meP);
    if (!meP || !opp || r.tournament) return "";
    const asked = r.rematch || [];
    if (r.rematch_declined && r.rematch_declined !== meP.user_id) return `<div class="hint">${T("rm_declined")}</div>`;
    if (asked.includes(opp.user_id)) return `<div class="rm-ask"><b>${T("rm_got", { n: esc(opp.name) })}</b></div><button class="btn" id="rm-offer">${go}</button>`;
    if (asked.includes(meP.user_id)) return `<button class="btn" disabled>⏳ ${T("rm_wait")}</button>`;
    return `<button class="btn" id="rm-offer">${go}</button>`;
  }
  function endInner(r, links = "") {
    return `${contHtml(r)}<button class="btn secondary" id="new-game">🎲&nbsp; ${T("rm_new")}</button>
      <button class="btn secondary" id="to-home">✕&nbsp; ${T("end_exit")}</button>${links ? `<div class="end-links">${links}</div>` : ""}`;
  }
  const endBtns = (r, links) => `<div class="stack vic-btns">${endInner(r, links)}</div>`;
  const endLink = (id, text) => `<button id="${id}">${text}</button>`;
  async function endClick(b, r) {
    const st = r.state || {}, card = ["bura", "k108", "durak", "domino", "pool"].includes(r.game);
    // raqib davom etishni kutib turgan bo'lsa, ketayotganimizni biladi
    const bye = () => { if (r.flex) flexQuit(r); else if ((r.rematch || []).length && !r.next_code && S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify({ type: "rematch", action: "decline" })); };
    if (b.id === "again") {
      b.disabled = true;
      await Ads.show("before_game");
      try { openRoom(await mkRoom({ game: r.game, vs_bot: true, level: r.level, rules: card ? { ...st.rules, ...(r.game === "pool" ? r.rules : {}) } : r.rules || {} })); }
      catch (e) { b.disabled = false; toast(e.message); }
    } else if (b.id === "rm-offer") { if (S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify({ type: "rematch", action: "offer" })); haptic("light"); }
    else if (b.id === "new-game") {
      bye(); closeRoom();
      if (r.stranger) { setTab("online"); return; } // yangi raqib tanlaydi
      S.create.game = r.game; S.create.vs_bot = !!r.vs_bot; if (r.vs_bot) S.create.level = r.level;
      if (r.game === "durak" || r.game === "domino") S.rulesBy[r.game] = { ...st.rules };
      S.tab = "create"; render();
    } else if (b.id === "to-home") { bye(); Ads.show("after_game"); setTab("home"); }
  }
  const bindEnd = (r) => view.querySelectorAll("#again, #rm-offer, #new-game, #to-home").forEach((b) => (b.onclick = () => endClick(b, r)));
  // raqib davom etmoqchi: ovoz; ikkalasi rozi: yangi xonaga o'tamiz
  function rematchNews(prev, room) {
    const meId = S.me && S.me.id;
    if (prev && prev.code === room.code && (room.rematch || []).some((u) => !(prev.rematch || []).includes(u) && u !== meId)) { sfx("notify"); Hap.note("warning"); }
    if (room.next_code && S.rmGo !== room.next_code) {
      S.rmGo = room.next_code;
      api("/rooms/" + room.next_code + "/join", { method: "POST" }).then((nr) => { if (S.room && S.room.code === room.code) { closeRoom(); toast(T("rm_start")); openRoom(nr); } }).catch((e) => toast(e.message));
    }
  }

  // natija oynasi (shashka): medal, natija, reyting, partiya ko'rsatkichlari, revanch
  const SH_ICO = {
    win: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 8l4.5 3.5L12 4l4.5 7.5L21 8l-2 10H5z"/><rect fill="currentColor" x="5" y="19" width="14" height="2" rx="1"/></svg>`,
    lose: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5" fill="currentColor" fill-opacity=".18"/></svg>`,
    draw: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4v16" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" fill-opacity=".35" stroke="none"/></svg>`,
  };
  // natijadagi tosh belgisi: foydalanuvchi tanlagan to'plamdagi haqiqiy tosh rasmi
  function shPieceIco(color) {
    const p = shEff().p;
    return p ? `<img class="vs-pc" src="${pcUrl(p, color)}" alt="">` : `<span class="vs-pc piece ${color}"></span>`;
  }
  const ICO_SWORDS = `<svg class="vs-sw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/><path d="M9.5 6.5 14 2h3v3l-4.5 4.5"/><path d="m5 13 6 6"/><path d="m3 19 2 2"/><path d="m5 21-2-2"/><path d="m8 16-4 4"/></svg>`;
  // toj va dafna gulchambari (SVG, barglar yoy bo'ylab)
  function shLaurel() {
    // ikki shox tojni pastdan quchoqlaydi: markaz (110,64), radius 62; chap shox 100°→205°, o'ng shox ko'zgu
    let leaves = "", stems = "";
    const P = (deg, R) => [110 + R * Math.cos(deg * Math.PI / 180), 64 + R * Math.sin(deg * Math.PI / 180)];
    for (const side of [1, -1]) {
      const mx = (x) => (side > 0 ? x : 220 - x);
      const [sx, sy] = P(100, 62), [ex, ey] = P(205, 62);
      stems += `<path d="M${mx(sx).toFixed(1)} ${sy.toFixed(1)} A62 62 0 0 ${side > 0 ? 1 : 0} ${mx(ex).toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#b5832f" stroke-width="2.2" stroke-linecap="round"/>`;
      for (let i = 0; i < 7; i++) {
        const deg = 108 + i * 15;
        for (const k of [-1, 1]) { // har bo'g'inda ikki barg: tashqi va ichki, shox uchiga qarab
          const [x, y] = P(deg + 4, 62 + k * 8);
          const rot = deg + 90 - k * 32;
          const X = mx(x), R = side > 0 ? rot : 180 - rot;
          leaves += `<ellipse cx="${X.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(11 - i * 0.5).toFixed(1)}" ry="${(4.8 - i * 0.2).toFixed(1)}" transform="rotate(${R.toFixed(1)} ${X.toFixed(1)} ${y.toFixed(1)})" fill="url(#vgold)" stroke="#8a6020" stroke-width=".5"/>`;
        }
      }
      const [tx, ty] = P(210, 62); // shox uchidagi barg
      leaves += `<ellipse cx="${mx(tx).toFixed(1)}" cy="${ty.toFixed(1)}" rx="8" ry="3.8" transform="rotate(${side > 0 ? 300 : -120} ${mx(tx).toFixed(1)} ${ty.toFixed(1)})" fill="url(#vgold)" stroke="#8a6020" stroke-width=".5"/>`;
    }
    leaves = stems + leaves;
    return `<svg class="vic-crest" viewBox="0 0 220 130" aria-hidden="true"><defs>
      <linearGradient id="vgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1bf"/><stop offset=".45" stop-color="#f0c768"/><stop offset=".55" stop-color="#c8923a"/><stop offset="1" stop-color="#f6d98a"/></linearGradient></defs>
      <g class="vic-leaves">${leaves}</g>
      <g class="vic-crown"><path d="M78 74 90 40l20 24 20-24 12 34z" fill="url(#vgold)" stroke="#7a5418" stroke-width="1.2" stroke-linejoin="round"/>
        <rect x="76" y="76" width="68" height="10" rx="3" fill="url(#vgold)" stroke="#7a5418" stroke-width="1.2"/>
        <circle cx="90" cy="38" r="4.2" fill="#fff1bf"/><circle cx="110" cy="60" r="3.4" fill="#fff6d6"/><circle cx="130" cy="38" r="4.2" fill="#fff1bf"/><circle cx="110" cy="81" r="2.6" fill="#8b1d1d"/></g></svg>`;
  }
  function shStatCards(r) {
    // "Siz urgan" — raqib toshlari, "Raqib urgan" — o'zimizniki (rang haqiqiy o'yindagi rangdan olinadi)
    const st = r.state || {}, cap = st.captured || {};
    const me = r.you, opp = me === "w" ? "b" : "w";
    return `<div class="vic-stats">
      <div class="vs green"><div class="vs-ico">${shPieceIco(opp)}</div><b>${cap[me] || 0}</b><span>${T("sh_st_you")}</span></div>
      <div class="vs red"><div class="vs-ico">${shPieceIco(me)}</div><b>${cap[opp] || 0}</b><span>${T("sh_st_opp")}</span></div>
      <div class="vs blue"><div class="vs-ico">${ICO_SWORDS}</div><b>${st.ply || 0}</b><span>${T("sh_st_moves")}</span></div></div>`;
  }
  function resultBtns(r) {
    const canSet = r.is_owner && !r.tournament && !r.next_code && !(r.rematch || []).length;
    return endInner(r, canSet ? endLink("sh-set", `⚙️ ${T("sh_settings")}`) : "");
  }
  // shashka: durang 5 yurishdan keyin; do'st bilan o'yinda har o'yinchiga ko'pi bilan 3 ta taklif
  function shDrawLocked(r, st) {
    if ((st.ply || 0) < (st.draw_min_ply || 0)) return true;
    return !r.vs_bot && ((st.offers || {})[r.you] || 0) >= 3;
  }

  // shashka va shaxmat: raqib chiqib ketdi, qaytishiga necha soniya qoldi
  function awayPill(r, opp) {
    if (r.leave_limit && opp && !opp.is_bot && !(r.online || []).includes(opp.user_id)) {
      if (!S.shAway || S.shAway.code !== r.code) S.shAway = { code: r.code, at: Date.now() };
      const till = S.shAway.at + r.leave_limit * 1000;
      return `<span class="sh-pill must" data-away="${till}">${T("sh_opp_left", { s: Math.max(0, Math.ceil((till - Date.now()) / 1000)) })}</span>`;
    }
    if (S.shAway && S.shAway.code === r.code) S.shAway = null;
    return "";
  }

  // shashka: nega yutqazdi - toshlari tugadimi yoki qamalib qoldimi
  function shHow(r) {
    const w = r.result.winner, l = w === "w" ? "b" : "w", left = r.state.board.some((row) => [...row].some((c) => c.toLowerCase() === l));
    return T((left ? "sh_how_stuck" : "sh_how_none") + (w === r.you ? "_opp" : "_you"));
  }
  function resultOverlay(r) {
    const res = r.result || {};
    const w = res.winner;
    // g'olib server natijasidan olinadi (urilgan toshlar soni bilan solishtirilmaydi)
    const kind = !w || w === "draw" ? "draw" : w === r.you ? "win" : "lose";
    const title = kind === "draw" ? T("draw_res") : kind === "win" ? T("you_won") : T("you_lost");
    let sub = "";
    if (res.resigned && res.left) sub = T(res.resigned === r.you ? "sh_left_you" : "sh_left_opp");
    else if (res.resigned) sub = res.resigned === r.you ? (res.timeout ? T("t_timeout_you") : T("you_resigned")) : (res.timeout ? T("t_timeout_opp") : T("opp_resigned"));
    else if (res.reason === "timeout") sub = T(w === r.you ? "sh_to_opp" : "sh_to_you");
    else if (w && w !== "draw") sub = shHow(r);
    else if (w === "draw") sub = T({ agreement: "sh_draw_agree", lone: "sh_draw_lone", kings1: "sh_draw_kings1", repeat: "sh_draw_repeat", abandon: "sh_abandon" }[res.reason] || "sh_draw_quiet");
    const delta = balRes(r);
    const rv = rvOf(r);
    if (rv) sub += `${sub ? "<br>" : ""}<span class="rv-end"><img src="/static/brand/bots/${rv === "bobo" && kind === "win" ? "bobo_voy" : rv}.jpg?v=1" alt=""><i>«${rvLine(rv, kind === "win" ? "lose" : kind === "lose" ? "win" : "draw", rvNum(r))}»</i></span>`;
    const btns = `<div class="stack vic-btns" id="sh-resb"></div>`; // ichi resultBtns() bilan alohida to'ldiriladi
    if (kind === "win") {
      return `<div class="overlay vic"><div class="vic-bg"></div><div class="vic-in">
        <div class="vic-brand">DAVRA <span>SHASHKA</span></div>
        ${shLaurel()}
        <div class="vic-banner"><span>${T("sh_victory")}</span></div>
        <div class="vic-title">${title}</div>${sub ? `<div class="vic-sub">${sub}</div>` : ""}${delta}
        ${shStatCards(r)}${btns}</div></div>`;
    }
    return `<div class="overlay sh-res ${kind}"><div class="card"><div class="sh-medal">${SH_ICO[kind]}</div><h2>${title}</h2>
      <div class="muted">${sub}</div>${delta}${shStatCards(r)}${btns}</div></div>`;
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

  // Bura: qo'l tugaganda avval oxirgi karta stolga tushadi, so'ng hamma karta olgan o'yinchiga uchadi,
  // shundan keyingina yangi holat chiziladi. Shu paytda kelgan yangilanishlar navbatda turadi.
  function onBuraUpdate(room) {
    if (S.buraSent && !(room.status === "playing" && room.state && room.state.move_count === S.buraSent.move)) S.buraSent = null;
    if (S.buraQ) { S.buraQ.push(room); return; }
    if (!buraStage(room)) buraApply(room);
  }

  // animatsiya davomiyligi (ms); o'zgarsa app/rooms.py dagi bot kutishi ham moslansin
  const BT = { lead: 420, beat: 600, down: 400, show: 550, sweep: 700, deal: 520, dealGap: 80 };

  function buraStage(room) {
    const prev = S.room, ps = prev && prev.state, st = room.state;
    if (!ps || !st || !ps.trick || !st.trick || prev.code !== room.code || prev.status !== "playing") return false;
    if (st.trick.no !== ps.trick.no + 1 || !st.trick.plays.length || document.hidden) return false;
    const plays = st.trick.plays, last = plays[plays.length - 1], q = [room];
    buraFrom();
    S.buraQ = q; S.selected = [];
    S.room = { ...prev, turn_deadline: null, your_turn: false };
    S.buraSyn = { ...S.room, state: { ...ps, table: plays, turn: -1, special: null,
      hand: last.seat === prev.seat ? ps.hand.filter((c) => !last.cards.includes(c)) : ps.hand,
      hand_counts: ps.hand_counts.map((n, i) => (i === last.seat ? n - last.cards.length : n)) } };
    const live = () => S.buraQ === q;
    const done = () => {
      if (!live()) return;
      S.buraQ = null; S.buraSyn = null;
      buraApply(q.shift());
      buraBump(st.trick.winner);
      while (q.length) { onBuraUpdate(q.shift()); if (S.buraQ) { S.buraQ.push(...q); break; } }
    };
    try {
      render();
      const land = BT[last.beat ? "beat" : "down"] + (last.cards.length - 1) * 130;
      setTimeout(() => { if (live()) buraWinner(st.trick.winner); }, land);
      setTimeout(() => { if (!live()) return; let ms = 0; try { ms = buraSweep(st.trick.winner); } catch (e) {} setTimeout(done, ms); }, land + BT.show);
    } catch (e) { done(); }
    return true;
  }

  const buraStill = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  // o'z kartamiz aynan qo'lda turgan joyidan uchsin
  function buraFrom() {
    const m = {};
    view.querySelectorAll(".hand [data-card]").forEach((e) => { const b = e.getBoundingClientRect(); m[e.dataset.card] = { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    S.buraPos = m;
  }
  function buraSeatEl(seat) {
    return S.room && seat === S.room.seat ? view.querySelector(".hand") : view.querySelector(`.opp[data-seat="${seat}"]`);
  }
  // qo'lni olgan o'yinchi: uning kartalari va paneli tilla rangda yorishadi
  function buraWinner(seat) {
    view.querySelectorAll(".bt-row .bt").forEach((c) => c.classList.add(+c.dataset.seat === seat ? "won" : "lost"));
    const el = buraSeatEl(seat);
    if (el) el.classList.add("takes");
  }
  function buraBump(seat) {
    const el = buraSeatEl(seat);
    if (!el || !el.animate || buraStill()) return;
    if (S.room && seat !== S.room.seat) el.animate([{ scale: "1" }, { scale: "1.05", offset: .35 }, { scale: "1" }], { duration: 380, easing: "ease-out" });
    haptic(S.room && seat === S.room.seat ? "medium" : "light");
  }
  // kartalar yig'iladi, yopiladi va olgan o'yinchiga uchadi; davomiyligini (ms) qaytaradi
  function buraSweep(seat) {
    const cs = [...view.querySelectorAll(".felt.bura .bt")], to = buraSeatEl(seat);
    if (!cs.length || !to || !cs[0].animate || buraStill()) return 0;
    const row = fxCenter(view.querySelector(".bt-row"), fxCenter(cs[0])), tp = fxCenter(to);
    const mine = seat === S.room.seat, D = BT.sweep, step = Math.min(38, 200 / cs.length);
    cs.forEach((c, i) => {
      const b = fxCenter(c), gx = row.x - b.x + (i - cs.length / 2) * 2, gy = row.y - b.y - i * 1.5;
      const ex = tp.x - b.x, ey = tp.y - b.y, side = i % 2 ? 1 : -1, end = (mine ? 40 : 26) / c.offsetWidth;
      c.style.zIndex = 30 + i;
      c.animate([
        { transform: "translate(0,0) rotateY(0deg) scale(1)", offset: 0, easing: "cubic-bezier(.4,0,.6,1)" },
        { transform: `translate(${gx * .6}px, ${gy * .6 - 10}px) rotateY(90deg) scale(1.06)`, offset: .2, easing: "cubic-bezier(.3,0,.4,1)" },
        { transform: `translate(${gx}px, ${gy}px) rotate(${side * 3}deg) rotateY(0deg) scale(1)`, offset: .42, easing: "cubic-bezier(.5,0,.3,1)" },
        { transform: `translate(${(gx + ex) / 2 + 26 * side}px, ${(gy + ey) / 2 - 12}px) rotate(${side * 14}deg) scale(${(1 + end) / 2 + .08})`, offset: .74, opacity: 1, easing: "cubic-bezier(.4,0,.8,.6)" },
        { transform: `translate(${ex}px, ${ey}px) rotate(${side * 4}deg) scale(${end})`, opacity: .15 },
      ], { duration: D, delay: i * step, fill: "both" });
      setTimeout(() => c.classList.add("back"), i * step + D * .2);
    });
    sfxAt("ctake", 330);
    return D + (cs.length - 1) * step;
  }
  // zarba: halqa, uchqunlar va stol silkinishi
  function buraImpact(card) {
    if (!card.isConnected) return;
    const p = fxCenter(card), box = document.createElement("i");
    box.className = "bt-hit"; box.style.left = p.x + "px"; box.style.top = p.y + "px";
    box.innerHTML = "<b></b>";
    for (let i = 0; i < 10; i++) {
      const s = document.createElement("s"), a = (i / 10) * Math.PI * 2 + Math.random() * .4, d = 46 + Math.random() * 34;
      box.appendChild(s);
      s.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 420 + Math.random() * 160, easing: "cubic-bezier(.1,.7,.3,1)", fill: "both" });
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 640);
    const t = view.querySelector(".felt.bura .table-area");
    if (t) t.animate([{ translate: "0 0" }, { translate: "-3px 5px" }, { translate: "3px -2px" }, { translate: "-1px 1px" }, { translate: "0 0" }], { duration: 240 });
    sfx("capture"); haptic("heavy");
  }
  // kind: lead — oddiy tashlash, beat — zarb bilan ustiga urish, down — yopiq pastlash
  function buraThrow(el, from, kind, o) {
    const b = fxCenter(el), dx = from.x - b.x, dy = from.y - b.y, delay = o.delay || 0;
    const beat = kind === "beat", D = BT[kind], flip = o.flip;
    const f = (deg) => (flip ? ` rotateY(${deg}deg)` : "");
    if (flip) { el.classList.add("back"); setTimeout(() => el.classList.remove("back"), delay + D * .4); }
    el.animate(beat ? [
      { transform: `translate(${dx}px, ${dy}px) rotate(-18deg) scale(.6)${f(0)}`, opacity: 0, offset: 0, easing: "cubic-bezier(.3,.6,.4,1)" },
      { opacity: 1, offset: .1 },
      { transform: `translate(${dx * .42}px, ${dy * .42 - 18}px) rotate(-6deg) scale(1.25)${f(90)}`, offset: .4, easing: "cubic-bezier(.2,.6,.4,1)" },
      { transform: `translate(${dx * .05}px, ${dy * .05 - 34}px) rotate(7deg) scale(1.55)${f(0)}`, offset: .7, easing: "cubic-bezier(.7,0,1,.6)" },
      { transform: `translate(0,0) rotate(0deg) scale(.93)${f(0)}`, offset: .86, easing: "ease-out" },
      { transform: "none", opacity: 1 },
    ] : [
      { transform: `translate(${dx}px, ${dy}px) rotate(-14deg) scale(.6)${f(0)}`, opacity: 0, offset: 0, easing: "cubic-bezier(.3,.6,.4,1)" },
      { opacity: 1, offset: .12 },
      { transform: `translate(${dx * .38}px, ${dy * .38 - 12}px) rotate(-5deg) scale(1.12)${f(90)}`, offset: .4, easing: "cubic-bezier(.2,.7,.3,1)" },
      { transform: `translate(0,-3px) rotate(2deg) scale(1.05)${f(0)}`, offset: .82 },
      { transform: "none", opacity: 1 },
    ], { duration: D, delay, fill: "backwards" });
    NYFx.at("bura", el, delay + D * .85);
    if (beat) setTimeout(() => buraImpact(el), delay + D * .85);
    else sfxAt(kind === "down" ? "card" : "cplace", delay + D * .7);
  }

  // har bir himoya kartasi o'zi urgan kartaning ustiga qo'yiladi
  function buraPair(att, def, trump) {
    const used = def.map(() => false), out = [];
    const go = (i) => {
      if (i === att.length) return true;
      for (let j = 0; j < def.length; j++) {
        if (used[j] || !beatsCard(att[i], def[j], trump)) continue;
        used[j] = true; out[i] = def[j];
        if (go(i + 1)) return true;
        used[j] = false;
      }
      return false;
    };
    return go(0) ? out : def;
  }
  function buraTable(r, st) {
    if (!st.table.length) return "";
    const up = [], down = [];
    st.table.forEach((pl, pi) => (pl.beat ? up : down).push({ ...pl, pi }));
    const attr = (pl, i, kind, css, c) => `data-k="${pl.pi}:${i}" data-c="${c}" data-seat="${pl.seat}" data-kind="${kind}" style="${css}"`;
    const layers = up, slots = up[0].cards.map((c) => [c]);
    layers.slice(1).forEach((pl) => buraPair(slots.map((s) => s[s.length - 1]), pl.cards, st.trump).forEach((c, i) => slots[i].push(c)));
    const n = slots.length, w = n <= 2 ? 62 : n === 3 ? 52 : n === 4 ? 40 : 32;
    const L = Math.max(2, layers.length), dy = Math.min(w * .36, 50 / (L - 1)), dx = Math.min(8, 20 / (L - 1));
    const row = `<div class="bt-row" style="--w:${w}px">${slots.map((s, si) => `<div class="bt-slot" style="width:${w + dx * (L - 1)}px;height:${w * 1.42 + dy * (L - 1)}px">${s.map((c, i) =>
      cardHtml(c, "bt", attr(layers[i], si, i ? "beat" : "lead", `left:${dx * i}px;top:${dy * i}px;rotate:${i ? (i % 2 ? 5 : -3) : -2}deg;z-index:${i + 1}`, c))).join("")}</div>`).join("")}
      ${st.teams.length > 2 ? (() => { const p = seatPlayer(r, layers[layers.length - 1].seat) || {}; return avatarHtml(p.name, p.photo_url, "bt-av", p.is_bot); })() : ""}</div>`;
    const dn = down.length ? `<div class="bt-down">${down.map((pl) => `<div class="bt-dg">${pl.cards.map((c, i) => cardHtml(c, "bt", attr(pl, i, "down", `rotate:${(i - (pl.cards.length - 1) / 2) * 8}deg`, c))).join("")}</div>`).join("")}</div>` : "";
    return row + dn;
  }

  function buraApply(room) {
    buraFrom();
    const prev = S.room;
    const ps = prev && prev.state;
    const st = room.state;
    S.room = room;
    if (st) {
      const hand = new Set(st.hand);
      S.selected = (S.selected || []).filter((c) => typeof c === "string" && hand.has(c));
      if (ps && (ps.move_count !== st.move_count)) {
        if (buraStill()) sfx("card");
        haptic("light");
      }
      if (ps && st.round > ps.round && st.last_round) {
        const lr = S.roundModal = st.last_round;
        // do'st bilan o'yinda navbat vaqti ketadi: oyna o'zi yopiladi
        if (!room.vs_bot) setTimeout(() => { if (S.roundModal === lr && S.room && S.room.code === room.code) { S.roundModal = null; renderBura(); } }, 5000);
      }
      if (st.turn !== room.seat || st.phase !== (ps && ps.phase)) {
        if (!ps || ps.turn !== st.turn) S.selected = [];
      }
    }
    if (prev && prev.status !== "finished" && room.status === "finished" && !room.watching) {
      const lost = st && st.losers.includes(st.teams[room.seat]);
      sfx(lost ? "klose" : "kwin");
      try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred(lost ? "error" : "success"); } catch (e) {}
    }
    render();
    if (ps && st && prev.code === room.code && ps.round === st.round && st.new_trump && !ps.new_trump && room.status === "playing") {
      try { buraNewTrump(st); } catch (e) { dwarn("trump", e); }
    }
  }

  // dasta tugadi: oxirgi karta dastadan kozer joyiga uchadi, ochiladi va o'z belgisiga aylanadi
  function buraNewTrump(st) {
    const box = view.querySelector(".felt.bura .k-info .suit-big"), deck = view.querySelector(".felt.bura .deck-box");
    if (!box || !deck || !box.animate || buraStill()) return;
    const to = fxCenter(box), from = fxCenter(deck), w = 58, tmp = document.createElement("div");
    tmp.innerHTML = cardHtml(st.new_trump, "back bt-nt");
    const c = tmp.firstElementChild;
    c.style.cssText = `--w:${w}px;left:${to.x - w / 2}px;top:${to.y - w * .71}px`;
    document.body.appendChild(c);
    const dx = from.x - to.x, dy = from.y - to.y, D = 1900;
    c.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(-12deg) scale(.7)`, opacity: 0, offset: 0, easing: "cubic-bezier(.3,.6,.4,1)" },
      { opacity: 1, offset: .05 },
      { transform: `translate(${dx * .5}px, ${dy * .5 - 24}px) rotateY(90deg) scale(1.2)`, offset: .16, easing: "cubic-bezier(.2,.7,.3,1)" },
      { transform: "translate(0,0) rotateY(0deg) scale(1.25)", offset: .32 },
      { transform: "translate(0,0) rotateY(0deg) scale(1.25)", opacity: 1, offset: .8, easing: "ease-in" },
      { transform: "translate(0,0) scale(.4)", opacity: 0 },
    ], { duration: D, fill: "both" });
    setTimeout(() => c.classList.remove("back"), D * .16);
    setTimeout(() => c.remove(), D);
    box.animate([{ scale: "0", opacity: 0 }, { scale: "0", opacity: 0, offset: .8 }, { scale: "1.35", opacity: 1, offset: .92 }, { scale: "1", opacity: 1 }], { duration: D + 250, easing: "ease-out" });
    sfxAt("cplace", D * .3); setTimeout(() => haptic("medium"), D * .3);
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

  // javob kelguncha tugmalar qulflanadi; ulanish yo'q bo'lsa tanlov saqlanib qoladi
  function sendCard(kind, cards) {
    if (S.buraSent) return false;
    if (!S.ws || S.ws.readyState !== 1 || !S.wsReady) { toast(T("net_lost")); haptic("rigid"); return false; }
    S.ws.send(JSON.stringify({ type: "card", kind, cards: cards || [] }));
    S.buraSent = { move: S.room.state.move_count };
    S.wsPing = Date.now(); // javob kelmasa wsWatch qayta ulaydi
    haptic("medium");
    return true;
  }

  // ---------------- karta animatsiyalari (bura, 108) ----------------
  function fxFly(el, from, o = {}) {
    if (!el || !from || !el.animate) return;
    const r = el.getBoundingClientRect();
    const dx = from.x - (r.left + r.width / 2), dy = from.y - (r.top + r.height / 2);
    el.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(${o.rot ?? -14}deg) scale(${o.s ?? 0.55})`, opacity: 0, offset: 0 },
      { opacity: 1, offset: 0.18 },
      { transform: `translate(${-dx * 0.04}px, ${-dy * 0.04 - 4}px) rotate(1.5deg) scale(1.04)`, offset: 0.82 },
      { transform: "none", opacity: 1 },
    ], { duration: o.d ?? 480, delay: o.delay ?? 0, easing: "cubic-bezier(.22,.8,.25,1)", fill: "backwards" });
  }
  // 3D: orqa tomoni bilan uchib kelib, aylanib yuzini ochadi
  function fxFlip(el, from, o = {}) {
    if (!el || !from || !el.animate) return;
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    const dx = from.x - (r.left + r.width / 2), dy = from.y - (r.top + r.height / 2);
    const d = o.d ?? 640, delay = o.delay ?? 0, half = d * 0.55;
    const P = "perspective(700px)";
    const back = document.createElement("span");
    back.className = "pc back fxclone";
    back.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--w:${r.width}px;margin:0;z-index:60;pointer-events:none;`;
    document.body.appendChild(back);
    const a = back.animate([
      { transform: `${P} translate(${dx}px, ${dy}px) rotate(-14deg) scale(.55) rotateY(0deg)`, opacity: 0, offset: 0 },
      { opacity: 1, offset: 0.14 },
      { transform: `${P} translate(${dx * 0.25}px, ${dy * 0.25 - 14}px) rotate(3deg) scale(1.12) rotateY(0deg)`, offset: 0.62 },
      { transform: `${P} translate(0px, 0px) rotate(0deg) scale(1.04) rotateY(90deg)`, opacity: 1 },
    ], { duration: half, delay, easing: "cubic-bezier(.22,.8,.25,1)", fill: "both" });
    a.onfinish = a.oncancel = () => back.remove();
    el.style.visibility = "hidden";
    const card = el.dataset.card, fly = S.fx && S.fx.fly;
    if (card && fly) fly[card] = performance.now() + delay + half - 8;
    setTimeout(() => {
      // shu orada ekran qayta chizilgan bo'lsa, yangi elementni ochamiz
      if (!el.isConnected && card) el = view.querySelector(`.hand [data-card="${card}"]`) || el;
      el.style.visibility = "";
      el.animate([{ rotate: "y -90deg", scale: "1.04" }, { rotate: "y 0deg", scale: "1" }], { duration: d - half, easing: "cubic-bezier(.2,.9,.3,1.25)" });
    }, delay + half - 8);
  }
  // 3D: qo'ldagi kartalar yelpig'ich shaklida
  function fxFan(hand) {
    if (!hand) return;
    const cs = [...hand.querySelectorAll(".pc")], n = cs.length;
    if (n < 2 || n > 9) { hand.classList.remove("fan"); cs.forEach((c) => { c.style.removeProperty("--r"); c.style.removeProperty("--y"); }); return; }
    hand.classList.add("fan");
    const w = cs[0].offsetWidth || 62, h = w * 1.42;
    const spread = Math.min(6, 36 / (n - 1));
    // chekkadagi buralgan kartalar ekrandan chiqib ketmasligi uchun joy ajratiladi
    const edge = 1.3 * h * Math.sin((((n - 1) / 2) * spread * Math.PI) / 180);
    const avail = Math.max(180, Math.min(hand.clientWidth, innerWidth) - 8 - 2 * edge);
    hand.style.setProperty("--ov", Math.max(8, (w * n - avail) / (n - 1)) + "px");
    cs.forEach((c, i) => {
      const t = i - (n - 1) / 2;
      c.style.setProperty("--r", (t * spread).toFixed(1) + "deg");
      c.style.setProperty("--y", (Math.abs(t) * Math.abs(t) * 1.6).toFixed(1) + "px");
    });
  }
  function fxCenter(el, fb) {
    if (!el) return fb;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function fxCards(r, game) {
    try {
      if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const st = r.state; if (!st) return;
      let F = S.fx;
      if (!F || F.code !== r.code) F = S.fx = { code: r.code, hand: null, table: null, pile: null, fly: {} };
      const deckEl = view.querySelector(".felt .deck, .felt .deck-box, .felt .pc.back");
      const deckP = fxCenter(deckEl, { x: 60, y: 300 });
      const handEl = view.querySelector(".hand");
      const mineP = fxCenter(handEl, { x: innerWidth / 2, y: innerHeight - 100 });
      const seatP = (seat) => (seat === r.seat ? mineP : fxCenter(view.querySelector(`.opp[data-seat="${seat}"]`), { x: innerWidth / 2, y: 160 }));
      // qo'lga tushgan yangi kartalar kolodadan uchib keladi
      const hs = [...view.querySelectorAll(".hand [data-card]")];
      const names = new Set(hs.map((e) => e.dataset.card));
      const wait = game === "bura" && !!S.roundModal; // raund natijasi ochiq: kartalar "OK"dan keyin tarqatiladi
      const fresh = wait ? [] : hs.filter((e) => !F.hand || !F.hand.has(e.dataset.card));
      const bt = game === "bura", now0 = performance.now();
      fxFan(handEl);
      if (wait) hs.forEach((e) => { e.style.visibility = "hidden"; });
      else hs.forEach((e) => { if (F.fly[e.dataset.card] > now0 && !fresh.includes(e)) e.style.visibility = "hidden"; }); // hali uchib kelyapti
      fresh.forEach((e, i) => fxFlip(e, deckP, { delay: i * (bt ? BT.dealGap : 100), d: bt ? BT.deal : 680 }));
      if (fresh.length >= 2 && S.sound) for (let i = 0; i < Math.min(fresh.length, 6); i++) sfxAt("cdeal", i * 90);
      F.hand = wait ? null : names;
      if (game === "bura") {
        const key = `${st.trick ? st.trick.no : 0}`, same = F.table && F.table.key === key;
        const now = {}, cs = [...view.querySelectorAll(".felt.bura .bt")];
        cs.forEach((c) => { now[c.dataset.k] = fxCenter(c); });
        const nth = {};
        cs.forEach((c) => {
          const k = c.dataset.k, was = same && F.table.pos[k];
          if (was) { // joyi siljigan kartalar silliq suriladi
            const dx = was.x - now[k].x, dy = was.y - now[k].y;
            if (Math.abs(dx) + Math.abs(dy) > 2) c.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], { duration: 260, easing: "ease-out" });
            return;
          }
          if (!F.table) return;
          const seat = +c.dataset.seat, kind = c.dataset.kind, i = (nth[seat + kind] = (nth[seat + kind] ?? -1) + 1);
          const card = c.dataset.c, own = seat === r.seat;
          buraThrow(c, (own && S.buraPos && S.buraPos[card]) || seatP(seat), kind, { delay: i * 130, flip: !own && !c.classList.contains("back") });
        });
        F.table = { key, pos: now };
      } else if (game === "k108") {
        const top = st.top, pc = view.querySelector(".pile .pc");
        if (F.pile != null && F.pile !== top && pc) {
          const ev = st.last_event;
          if (ev && ev.type === "play" && ev.seat !== r.seat) fxFlip(pc, seatP(ev.seat), { d: 620 });
          else fxFly(pc, ev && ev.type === "play" ? seatP(ev.seat) : deckP, { rot: 8, d: 460 });
        }
        if (F.pile != null && F.pile !== top && pc && st.last_event && st.last_event.type === "play") NYFx.at("k108", () => view.querySelector(".pile .pc"), 430);
        F.pile = top;
      }
    } catch (e) { /* animatsiya xato bersa o'yin to'xtamasin */ }
  }

  function renderBura() {
    const r = S.buraSyn && S.room && S.buraSyn.code === S.room.code ? S.buraSyn : S.room;
    const st = r.state;
    const online = new Set(r.online || []);
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">${T("g_" + r.game)} <span class="muted small">· ${r.vs_bot ? T("vs_bot_short") : T("f_" + r.fmt)}</span></div>
        <div class="small muted">${r.code}</div></div>
      ${topShare(r, r.status !== "finished")}${soundBtn()}</div>`;

    if (r.status === "waiting" && r.flex) return renderFlexWait(r, head);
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
        <div style="font-size:42px">${r.game === "pool" ? "🎱" : r.game === "domino" ? `<span style="display:inline-block;width:44px;height:44px;color:var(--accent)">${ICON.domino}</span>` : "🃏"}</div><h2 style="margin:6px 0">${T("players_n", { n: r.players_count, c: cap })}</h2>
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
    const me = r.seat ?? -1; // tomoshabin: -1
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
    const others = Array.from({ length: me < 0 ? n : n - 1 }, (_, i) => (me + 1 + i) % n);
    const opp = `<div class="opp-row">${others.map((seat) => {
      const p = seatPlayer(r, seat) || {};
      const turn = r.status === "playing" && st.turn === seat;
      const partner = teamMode && st.teams[seat] === st.teams[me];
      return `<div class="opp ${turn ? "turn" : ""} ${partner ? "partner" : ""}" data-seat="${seat}">
        ${avatarHtml(p.name, p.photo_url, "", p.is_bot)}
        <div class="opp-name">${esc(p.name || "?")}${!p.is_bot && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
        <div class="opp-cards">${Array.from({ length: st.hand_counts[seat] }, () => cardHtml("XX", "xs")).join("")}</div>
        <div class="small muted">${T("took_n", { n: st.taken_counts[seat] })}${teamMode ? ` · ${T("team", { n: st.teams[seat] + 1 })}` : ""}</div></div>`;
    }).join("")}</div>`;

    // stol: urgan karta urilganning ustida turadi; kim olgani animatsiyada ko'rinadi, yozuv yo'q
    const tableHtml = buraTable(r, st);
    const deck = `<div class="deck-box">
      ${st.deck_left ? `<div class="deck">${cardHtml(st.trump_card, "sm trump-card")}${cardHtml("XX", "sm deck-back")}</div>` : ""}
      <div class="small muted">${T("deck_s", { n: st.deck_left })}</div></div>`;
    // kozer belgisi: 108 dagidek o'ng tomonda, katta
    const trumpBox = `<div class="k-info"><div class="suit-big ${st.trump === "H" || st.trump === "D" ? "red-t" : ""}">${SUIT[st.trump]}</div><div class="small muted">${T("trump")}</div></div>`;

    // qo'lda hammasi kozer: navbatsiz yurish yoki o'tkazish (o'z navbatida ham so'raladi, o'tkazsa — oddiy yurish)
    const spN = (st.special || []).length;
    const allTr = spN > 0 && st.special.every((c) => c[1] === st.trump);
    const spKey = `${r.code}:${st.round}:${st.move_count}`;
    const sel = S.selected = S.selected || [];

    // holat va tugmalar: tanlov o'zgarganda faqat shu qism yangilanadi, kartalar qayta chizilmaydi
    const parts = () => {
      const askMe = myTurn && st.phase === "lead" && allTr && S.buraPass !== spKey && !sel.length;
      let status = "";
      if (r.status === "playing") {
        if (myTurn) {
          status = askMe ? T("st_offer4me", { n: spN }) : st.phase === "offer" ? (allTr ? T("st_offer4", { n: spN }) : T("st_offer")) : st.phase === "lead" ? T("st_lead") : T("st_respond", { n: st.need });
          if (st.phase === "respond" && st.rules.must_beat && st.can_beat) status += " · " + T("must_capture").replace("!", "");
        } else {
          status = st.turn < 0 ? "&nbsp;" : T("st_wait", { name: esc(seatName(r, st.turn)) });
        }
      }

      let actions = "";
      if (myTurn) {
        const can = buraCanAct(st, sel);
        if (st.phase === "offer") {
          actions = `<button class="kbtn play" data-act="special">${T("act_special")}</button>
            ${st.rules.can_decline ? `<button class="kbtn lift" data-act="skip">${T("act_skip")}</button>` : ""}`;
        } else if (askMe) {
          actions = `<button class="kbtn play" data-act="lead-all">${T("act_all", { n: spN })}</button>
            <button class="kbtn lift" data-act="pass-all">${T("act_skip")}</button>`;
        } else if (st.phase === "lead") {
          actions = `<button class="kbtn play ${can.lead ? "" : "off"}" data-act="lead">${T("act_lead")}${sel.length ? ` (${sel.length})` : ""}</button>
            ${st.special && !allTr ? `<button class="kbtn lift" data-act="pick-special">${T("act_special")}</button>` : ""}`;
        } else if (st.phase === "respond") {
          actions = `<button class="kbtn play ${can.beat ? "" : "off"}" data-act="beat">${T("act_beat")}</button>
            <button class="kbtn lift ${can.down ? "" : "off"}" data-act="down">${T("act_down")}</button>`;
        }
        actions = `<div class="kact ${S.buraSent ? "sent" : ""}">${actions}</div>`;
      }
      return { status, actions };
    };
    const { status, actions } = parts();

    // qo'l
    const special = new Set(st.special || []);
    // tanlash 108 dagidek: karta ko'tariladi, tugmalar doim bosiladi, xato tanlov ogohlantiriladi
    const hand = `<div class="hand k ${myTurn ? "active" : ""}">${st.hand.map((c) =>
      cardHtml(c, `${sel.includes(c) ? "sel" : ""} ${special.has(c) && myTurn ? "glow" : ""}`, `data-card="${c}"`)).join("")}</div>`;

    view.innerHTML = head + score + opp +
      `<div class="felt bura">${deck}<div class="table-area">${tableHtml}</div>${trumpBox}</div>` +
      `<div class="status-line ${st.turn < 0 && r.status === "playing" ? "quiet" : ""}">${status}</div>` +
      `<div class="row small muted" style="justify-content:flex-end;margin:2px 4px 6px"><span>${T("round_n", { n: st.round })}</span></div>` +
      hand + `<div class="actions">${actions}</div>` +
      (r.status === "playing" ? `<button class="btn danger" id="resign" style="margin-top:12px">${T("resign")}</button>` : "") +
      (S.roundModal && r.status === "playing" ? roundModal(r, S.roundModal) : "") +
      (r.status === "finished" ? buraResult(r) : "");

    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    fxCards(r, "bura");
    const refresh = () => {
      const p = parts();
      view.querySelectorAll(".hand [data-card]").forEach((el) => el.classList.toggle("sel", sel.includes(el.dataset.card)));
      view.querySelector(".status-line").innerHTML = p.status;
      view.querySelector(".actions").innerHTML = p.actions;
      bindActs();
    };
    const send = (kind, cards) => { if (sendCard(kind, cards)) refresh(); };
    view.querySelectorAll("[data-card]").forEach((el) => (el.onclick = () => {
      if (!myTurn || st.phase === "offer" || S.buraSent) return;
      const c = el.dataset.card;
      const i = sel.indexOf(c);
      if (i >= 0) sel.splice(i, 1);
      else {
        if (st.phase === "respond" && sel.length >= st.need) sel.shift();
        if (st.phase === "lead") {
          // yurishda faqat bir xil mast: boshqa mastli karta tanlansa, tanlov shu kartadan boshlanadi
          // (maxsus kombinatsiya — masalan, 3 ta tuz — bundan mustasno)
          const special = st.special || [];
          const inSpecial = special.includes(c) && sel.every((x) => special.includes(x));
          if (sel.length && sel[0][1] !== c[1] && !inSpecial) sel.length = 0;
          if (sel.length >= st.max_lead && !inSpecial) sel.shift();
        }
        sel.push(c);
      }
      haptic(); refresh();
    }));
    const bindActs = () => view.querySelectorAll("[data-act]").forEach((b) => (b.onclick = () => {
      if (S.buraSent) return;
      const a = b.dataset.act;
      if (a === "pick-special") { sel.splice(0, sel.length, ...st.special); haptic(); refresh(); return; }
      if (a === "special" || a === "skip") return send(a, []);
      if (a === "lead-all") return send("lead", [...st.special]);
      if (a === "pass-all") { S.buraPass = spKey; haptic("light"); refresh(); return; }
      const can = buraCanAct(st, sel);
      if (!can[a]) {
        toast(!sel.length ? T("k_pick_first") : st.phase === "respond" && sel.length !== st.need ? T("b_need", { n: st.need })
          : a === "down" ? T("must_capture") : T("b_cant"));
        haptic("rigid"); return;
      }
      send(a, [...sel]);
    }));
    bindActs();
    const rs = $("#resign");
    if (rs) rs.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("resign_q"), doIt); else doIt(confirm(T("resign_q")));
    };
    const rok = $("#round-ok");
    if (rok) rok.onclick = () => { S.roundModal = null; renderBura(); };
    const rstop = $("#round-stop");
    if (rstop) rstop.onclick = () => { if (rs) rs.onclick(); };
    bindEnd(r);
    flexUi(r);
  }

  function roundModal(r, lr) {
    const st = r.state;
    const nSides = lr.points.length;
    const rows = Array.from({ length: nSides }, (_, side) => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">
      <span class="grow" style="text-align:left">${lr.reset ? esc(seatName(r, side)) : sideLabel(r, side)}</span><span>${lr.points[side]} ${T("pts").toLowerCase()}</span>
      <b style="min-width:52px;text-align:right;color:${lr.penalties[side] ? "var(--danger)" : "var(--win)"}">+${lr.penalties[side]}</b></div>`).join("");
    return `<div class="overlay${kModalStill("b" + r.code + lr.round)}"><div class="card"><div class="emoji">🃏</div><h2>${T("round_res", { n: lr.round })}</h2>
      <div style="margin-top:10px">${rows}</div>
      <div class="small muted" style="margin-top:10px">${lr.reset ? T("fx_reset") : `${T("pen")}: ${st.penalties.join(" · ")} / ${st.rules.limit}`}</div>
      <div class="stack" style="margin-top:16px"><button class="btn" id="round-ok">▶&nbsp; ${T("rm_btn")}</button><button class="btn secondary" id="round-stop">✕&nbsp; ${T("end_exit")}</button></div></div></div>`;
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
    const delta = balRes(r);
    const nSides = st.penalties.length;
    const table = Array.from({ length: nSides }, (_, side) => `<div class="row small" style="padding:4px 0"><span class="grow" style="text-align:left">${sideLabel(r, side)}</span>
      <b style="color:${(res.losers || []).includes(side) ? "var(--danger)" : "var(--win)"}">${st.penalties[side]}</b></div>`).join("");
    return `<div class="overlay"><div class="card"><div class="emoji">${lost ? "😔" : "🏆"}</div><h2>${title}</h2>
      <div class="muted">${sub}</div>${delta}
      <div style="margin-top:12px">${table}</div>
      ${endBtns(r)}</div></div>`;
  }

  // ---------------- do'st bilan xona (bura, 108, durak): 2-4 kishi, tomoshabinlar, o'rinbosar bot ----------------
  const flexSend = (o) => { if (S.ws && S.ws.readyState === 1) { S.ws.send(JSON.stringify(o)); haptic("medium"); } else toast(T("net_lost")); };
  function flexAsk(key, go) { if (tg && tg.showConfirm) tg.showConfirm(T(key), go); else go(confirm(T(key))); }
  // xonadan butunlay chiqish (tomoshabin yoki o'yin tugagach): joy bo'shaydi, egalik keyingi odamga o'tadi
  function flexQuit(r) { api(`/rooms/${r.code}?leave=1`, { method: "DELETE" }).catch(() => {}); }

  // xonadagi o'zgarishlar: qisqa xabar; yangi o'yin boshlansa eski o'yin qoldiqlari tozalanadi
  function flexNews(prev, room) {
    if (!prev || prev.code !== room.code) return;
    const meId = S.me && S.me.id;
    if (prev.game_no !== room.game_no || (prev.state && !room.state)) {
      S.buraQ = null; S.buraSyn = null; S.buraSent = null; S.roundModal = null; S.selected = []; S.fx = null; S.kSel = null; S.suitPick = null;
      S.dGhost = null; S.dNew = null; S.dHandNew = null; S.dBubbles = {}; S.dHideResult = false; S.dShuffled = null; S._kModal = null; S.dmDealt = null; S.dmSel = null; S.dmRoundShow = null; S.dmHideResult = false; S.dmBub = {};
      S.room = { ...S.room, state: null, status: "waiting" };
    }
    const ids = (r) => new Set([...r.players, ...(r.watchers || [])].map((p) => p.user_id));
    const was = ids(prev), subs = (r) => new Set(r.players.filter((p) => p.sub).map((p) => p.user_id)), s0 = subs(prev), s1 = subs(room);
    let msg = "";
    [...room.players, ...(room.watchers || [])].forEach((p) => { if (!was.has(p.user_id) && p.user_id !== meId) msg = T("fx_came", { name: p.name }); });
    room.players.forEach((p) => {
      if (p.user_id === meId) return;
      if (s1.has(p.user_id) && !s0.has(p.user_id)) msg = T("fx_away", { name: p.name });
      if (s0.has(p.user_id) && !s1.has(p.user_id) && prev.game_no === room.game_no) msg = T("fx_returned", { name: p.name });
    });
    if (prev.watching && room.seat != null) msg = T("fx_seated");
    if (!prev.is_owner && room.is_owner) msg = T("fx_owner_now");
    if (msg) { toast(msg); sfx("notify"); }
  }

  function renderFlexWait(r, head) {
    const online = new Set(r.online || []), owner = r.players.find((p) => p.user_id === r.owner_id) || {};
    const rows = Array.from({ length: r.capacity }, (_, i) => {
      const p = r.players[i];
      return `<div class="row seat-row">${p ? avatarHtml(p.name, p.photo_url) : `<span class="avatar" style="background:var(--line)">+</span>`}
        <span class="grow ell">${p ? esc(p.seat === r.seat ? T("you") : p.name) + (online.has(p.user_id) ? '<span class="dot-online"></span>' : "") : `<span class="muted">${T("fx_empty")}</span>`}</span>
        ${p && p === owner ? `<span class="pill">${T("fx_owner")}</span>` : ""}</div>`;
    }).join("");
    const ok = r.players.length >= 2;
    const go = r.is_owner ? `<button class="btn" id="fx-start" ${ok ? "" : "disabled"}>${T("fx_begin")}</button>${ok ? "" : `<div class="fx-need">${T("fx_need2")}</div>`}`
      : `<div class="card fx-note">${T("fx_wait_owner", { name: esc(owner.name || "") })}</div>`;
    view.innerHTML = head + `<div class="card waiting-box">
        <h2 style="margin:2px 0 6px">${T("players_n", { n: r.players.length, c: r.capacity })}</h2>
        <div class="muted small">${T("share_code")}</div>
        <div class="big-code">${r.code}</div>
        <div class="row" style="gap:8px"><button class="btn ${ok ? "secondary" : ""} grow" id="invite">${T("fx_invite")}</button><button class="btn secondary" id="copy" style="width:auto">${T("copy")}</button></div></div>
      <div class="card" style="margin-top:12px">${rows}${r.game === "bura" || r.game === "domino" ? `<div class="hint">${T("fx_teams4")}</div>` : ""}</div>
      <div style="height:14px"></div>${go}
      <button class="btn danger" id="close-room" style="margin-top:12px">${T(r.players.length === 1 ? "del_room" : "leave")}</button>`;
    $("#back").onclick = goBack;
    $("#share") && $("#share").remove();
    $("#invite").onclick = shareRoom;
    $("#copy").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(r.code); toast(T("copied")); };
    $("#fx-start") && ($("#fx-start").onclick = () => flexSend({ type: "start" }));
    $("#close-room").onclick = async () => {
      try { await api("/rooms/" + r.code, { method: "DELETE" }); goBack(); } catch (e) { toast(e.message); }
    };
  }

  // o'yin ekrani chizilgandan keyin do'st xonasiga xos qismlarni qo'shadi (uchala o'yin uchun bitta joy)
  function flexUi(r) {
    if (!r || !r.flex || !r.state) return;
    const playing = r.status === "playing", rounds = r.game === "domino" ? !!r.state.target : r.game !== "durak", watchers = r.watchers || [];
    view.classList.toggle("watching", !!r.watching);
    view.classList.toggle("subbed", !!r.sub && playing);
    if (r.players_count >= r.capacity && $("#share")) $("#share").remove();
    const top = view.querySelector(".room-top");
    if (playing && watchers.length && !r.watching && top) top.insertAdjacentHTML("afterend", `<div class="fx-line ell">👁 ${T("fx_watchers", { n: watchers.map((p) => esc(p.name)).join(", ") })}</div>`);
    if (playing) r.players.filter((p) => p.sub && p.seat !== r.seat).forEach((p) => {
      const el = view.querySelector(`.opp[data-seat="${p.seat}"], .dopp[data-seat="${p.seat}"], .dmopp[data-seat="${p.seat}"]`);
      if (el) el.insertAdjacentHTML("beforeend", `<div class="fx-sub">🤖 ${T("fx_sub")}</div>${r.is_owner ? `<button class="fx-kick" data-kick="${p.user_id}">${T("fx_kick")}</button>` : ""}`);
    });
    view.querySelectorAll("[data-kick]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); flexAsk("fx_kick_q", (ok) => ok && flexSend({ type: "kick", user_id: +b.dataset.kick })); }));
    const hand = view.querySelector(".hand, .dhand, .dmhand"), quit = $("#resign") || $("#exit"), stop = $("#round-stop");
    if (r.watching) {
      quit && quit.remove(); stop && stop.remove();
      if (playing && hand) {
        hand.insertAdjacentHTML("afterend", `<div class="card fx-note"><b>${T("fx_watch")}</b><div class="small muted">${T(!rounds ? "fx_watch_game" : r.game === "domino" ? "fx_watch_dm" : "fx_watch_round")}</div><button class="btn secondary" id="fx-bot">${T("fx_watch_bot")}</button></div>`);
        $("#fx-bot").onclick = () => { flexQuit(r); closeRoom(); S.create.game = r.game; S.create.vs_bot = true; S.tab = "create"; render(); };
      }
    } else if (playing && r.sub && hand) {
      hand.insertAdjacentHTML("afterend", `<div class="card fx-note"><b>${T("fx_sub_me")}</b><button class="btn" id="fx-back">${T("fx_back")}</button></div>`);
      $("#fx-back").onclick = () => flexSend({ type: "back" });
    }
    if (quit && playing && r.autosub && !r.watching) {
      if (quit.id === "resign") quit.textContent = T("fx_leave");
      quit.onclick = () => flexAsk("fx_leave_q", (ok) => { if (!ok) return; flexSend({ type: "resign" }); setTab("home"); });
    }
    if (r.status !== "finished") return;
    const box = view.querySelector(".overlay .card"), again = $("#again");
    if (!box || !again) return;
    const online = new Set(r.online || []), here = [...r.players, ...watchers].filter((p) => online.has(p.user_id));
    if (r.watching) { box.querySelector("h2").textContent = T("fx_over"); const em = box.querySelector(".emoji"); if (em) em.textContent = "🏁"; }
    const sub = box.querySelector(".muted");
    if (r.result && r.result.left && sub && !r.watching) sub.textContent = T(String(r.result.resigned) === String(r.seat) ? "fx_left_you" : "fx_left_opp");
    const owner = [...r.players, ...watchers].find((p) => p.user_id === r.owner_id) || {};
    again.closest(".stack").insertAdjacentHTML("beforebegin", `<div class="small muted" style="margin-top:12px">${T("fx_here", { n: here.map((p) => esc(p.user_id === (S.me && S.me.id) ? T("you") : p.name)).join(", ") })}</div>`);
    if (r.is_owner) { again.innerHTML = here.length >= 2 ? `▶&nbsp; ${T("rm_btn")}` : T("fx_invite"); again.onclick = () => flexSend({ type: "start" }); }
    else { again.disabled = true; again.textContent = T("fx_wait_owner", { name: owner.name || "" }); }
  }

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
          if (last.type === "bito") { sfxAt("bito", delay); NYFx.at("bito", () => view.querySelector(".dtable"), delay + 120); if (last.seat !== mine) dBubble(last.seat, "d_b_bito"); }
          else sfxAt("ctake", delay);
          const had = new Set(ps.hand);
          const got = st.hand.filter((c) => !had.has(c) && !(last.type === "take" && last.seat === mine && (last.cards || []).includes(c)));
          S.dHandNew = new Set(got);
          const dealt = Math.min(4, ps.deck_left - st.deck_left);
          for (let i = 0; i < dealt; i++) sfxAt("cdeal", delay + 520 + i * 100);
        }
        if (st.turn === mine && ps.turn !== mine) { haptic("medium"); sfxAt("kturn", 450); }
      }
      // tanlangan kartalar qo'lda qolganini tekshiramiz
      const hand = new Set(st.hand);
      S.selected = (S.selected || []).filter((c) => typeof c === "string" && hand.has(c));
      if (!ps || ps.turn !== st.turn || ps.phase !== st.phase) S.selected = [];
    }
    if (prev && prev.status !== "finished" && room.status === "finished" && st && !room.watching) {
      const won = st.durak !== room.seat;
      const draw = st.durak == null;
      setTimeout(() => sfx(draw ? "draw" : won ? "kwin" : "klose"), 500);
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
    const me = r.seat ?? -1;
    const n = st.n;
    const playing = r.status === "playing";
    const myTurn = playing && st.turn === me;
    const iAmOut = st.out.includes(me);
    const sel = S.selected || [];
    const red = (su) => (su === "H" || su === "D" ? "red-t" : "");

    const sub = r.vs_bot ? T("d_level", { l: T(r.level) }) : `${T("f_" + r.fmt)} · ${r.code}`;
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow" style="min-width:0"><div class="title">${T("g_durak")}</div><div class="small muted ell">${sub}</div></div>
      ${topShare(r, playing)}${soundBtn()}
      ${playing && !iAmOut ? `<button class="icon-btn" id="exit" aria-label="exit">${ICON_EXIT}</button>` : ""}</div>`;

    // raqiblar
    const bub = S.dBubbles || {};
    const others = [];
    for (let i = 1; i < (me < 0 ? n + 1 : n); i++) others.push((me + i) % n);
    const opp = `<div class="dopps n${others.length}">${others.map((seat) => {
      const p = seatPlayer(r, seat) || {};
      const turn = playing && st.turn === seat;
      const [rc, rl] = dRole(st, seat);
      const cnt = st.hand_counts[seat];
      const isDurak = r.status === "finished" && st.durak === seat;
      const b = bub[seat] && Date.now() - bub[seat].t < 2200 ? bub[seat].text : "";
      return `<div class="dopp ${turn ? "turn" : ""} ${rc === "out" ? "out" : ""}" data-seat="${seat}">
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
    if (nw) st.table.flatMap(([a, d], i) => [[a, i, "att"], [d, i, "def"]]).filter(([c]) => c && nw.cards.has(c)).slice(0, 2)
      .forEach(([, i, cl], n) => NYFx.at("durak", () => view.querySelector(`.dtable > [data-pair="${i}"] .${cl}`), 260 + n * 110));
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
    bindEnd(r);
    flexUi(r);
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
    const delta = balRes(r);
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
      <div class="muted">${sub}</div>${delta}
      <div style="margin-top:10px">${rows}</div>
      ${endBtns(r, endLink("look", T("d_look")))}</div></div>`;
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
          S.dmBub = {};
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
    if (prev && prev.status !== "finished" && room.status === "finished" && st && !room.watching) {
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
      return tileHtml(a, b, dbl, fresh, `style="${style}"${fresh ? " data-new" : ""}`);
    }).join("");
  }

  function dmSideName(r, side) {
    const st = r.state;
    if (st.n !== 4) {
      const seat = side; // 2 yoki 3 kishi: har kim o'zi uchun
      return seat === r.seat ? T("you") : esc(seatName(r, seat));
    }
    if (r.seat == null) return T("team", { n: side + 1 }); // tomoshabin
    return side === st.teams[r.seat] ? T("dm_us") : T("dm_them");
  }
  // tomonlar tartibi: avval o'zimiz, keyin qolganlar (2 yoki 3 ta tomon)
  function dmSides(r, scores) {
    const my = r.seat == null ? undefined : r.state.teams[r.seat], all = scores.map((_, i) => i);
    return my === undefined || my >= all.length ? all : [my, ...all.filter((i) => i !== my)];
  }
  const dmScoreText = (r, scores) => dmSides(r, scores).map((i) => scores[i]).join(" : ");

  function renderDomino() {
    const r = S.room;
    if (r.status === "waiting") return renderBura();
    const st = r.state;
    const me = r.seat ?? -1;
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
      ${topShare(r, true)}${soundBtn()}
      ${playing ? `<button class="icon-btn" id="exit" aria-label="exit">${ICON_EXIT}</button>` : ""}</div>`;

    // hisob paneli
    const mySide = st.teams[me];
    const el = Math.max(0, Math.floor((now - (st.started || now)) / 1000));
    const score = `<div class="dmscore">
      ${dmSides(r, st.scores).map((side) => `<div class="sb ${side === mySide ? "mine" : ""}"><div class="sb-name ell">${dmSideName(r, side)}</div><div class="sb-num num">${st.scores[side]}${st.target ? `<span class="muted small">/${st.target}</span>` : ""}</div></div>`).join('<div class="dmvs">:</div>')}
      <div class="dminfo"><div>${st.target ? T("dm_round", { n: st.round }) : T("dm_one_round")}</div><div class="num" id="dm-clock">${Math.floor(el / 60)}:${String(el % 60).padStart(2, "0")}</div></div></div>`;

    // raqiblar
    const bub = S.dmBub || {};
    const others = Array.from({ length: me < 0 ? n : n - 1 }, (_, i) => (me + 1 + i) % n);
    const opp = `<div class="dmopps n${others.length}">${others.map((seat) => {
      const p = seatPlayer(r, seat) || {};
      const turn = playing && st.turn === seat;
      const partner = n === 4 && st.teams[seat] === mySide;
      const cnt = st.hand_counts[seat];
      const b = bub[seat] && now - bub[seat].t < 2500 ? bub[seat].text : "";
      return `<div class="dmopp ${turn ? "turn" : ""} ${partner ? "partner" : ""}" data-seat="${seat}">
        ${b ? `<div class="dbub">${esc(b)}</div>` : ""}
        ${avatarHtml(p.name, p.photo_url, "sm", p.is_bot)}
        <div class="opp-name ell">${esc(p.name || "?")}${!p.is_bot && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
        ${partner ? `<span class="dtag att">${T("dm_partner")}</span>` : ""}
        <div class="dmbacks">${Array.from({ length: Math.min(cnt, 8) }, () => '<span class="dtb"></span>').join("")}<span class="dcnt">${cnt}</span></div></div>`;
    }).join("")}</div>`;

    // taxta
    const W = Math.min(window.innerWidth - 32, 528) - 16;
    // do'stlar xonasidagi qo'shimcha qatorlar (kutayotganlar, "Chiqarish" tugmasi) uchun taxta kichrayadi
    const extra = !r.flex ? 0 : (n === 4 ? 20 : 0) + ((r.watchers || []).length ? 26 : 0) + (r.players.some((p) => p.sub) ? 62 : 0) + (r.watching || (seatPlayer(r, me) || {}).sub ? 60 : 0);
    const H = Math.max(extra ? 140 : 200, Math.min(330, window.innerHeight - 530 - extra));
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
    const handHtml = `<div class="dmhand ${myTurn ? "active" : ""}" style="--s:${Math.round(tw / 2)}px">${hand.map((k, i) => {
      const [a, b] = tParse(k);
      const cls = `${k === sel ? "sel" : ""} ${myTurn ? (playable.has(k) ? "can" : "dim") : ""} ${fresh.has(k) ? "deal" : ""}`;
      return tileHtml(a, b, true, cls, `data-tile="${k}" style="animation-delay:${fresh.has(k) ? 120 + i * 50 : 0}ms"`);
    }).join("")}</div>`;
    const myBar = `<div class="dme"><span class="dme-name">${T("you")}</span>
      ${myTurn ? `<span class="dtag att">${T("dm_turn_tag")}</span>` : ""}<span class="grow"></span>
      <span class="small muted">${T("dm_pips", { n: hand.reduce((s, k) => s + tParse(k)[0] + tParse(k)[1], 0) })}</span></div>`;

    let actions = "";
    if (myTurn && st.can_draw) actions = `<button class="btn" id="dm-draw">${T("dm_draw_btn", { n: st.boneyard })}</button>`;
    else if (myTurn && sel && selEnds.length > 1) actions = `<button class="btn secondary" data-end="0">◀ ${T("dm_left")}</button><button class="btn secondary" data-end="1">${T("dm_right")} ▶</button>`;

    const roundPop = S.dmRoundShow && (r.vs_bot || now - S.dmRoundShow.t < 7000) && r.status === "playing" ? dmRoundPop(r, S.dmRoundShow) : "";

    view.innerHTML = `<div class="domino">` + head + score + opp + board +
      `<div class="dhint ${myTurn ? "mine" : ""}">${status || "&nbsp;"}</div>` + myBar + handHtml +
      `<div class="actions dacts">${actions}</div></div>` + roundPop +
      (r.status === "finished" && !S.dmHideResult ? dominoResult(r) : "");
    if (S.dmNew) NYFx.at("domino", () => view.querySelector(".dt[data-new]"), 220);
    S.dmNew = null; S.dmHandNew = null;

    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    const ex = $("#exit");
    if (ex) ex.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("dm_exit_q"), doIt); else doIt(confirm(T("dm_exit_q")));
    };
    const dr = $("#dm-draw");
    if (dr) dr.onclick = () => dmSend("draw");
    view.querySelectorAll("[data-end]").forEach((b) => (b.onclick = () => { if (sel) dmSend("play", sel, +b.dataset.end); }));
    const rp = $("#round-pop");
    if (rp) $("#round-ok").onclick = () => { S.dmRoundShow = null; renderDomino(); };
    if (rp) $("#round-stop").onclick = () => { const rs = $("#exit"); if (rs) rs.onclick(); };
    if (roundPop && !r.vs_bot) setTimeout(() => { if (S.dmRoundShow && Date.now() - S.dmRoundShow.t >= 7000 && S.room && S.room.game === "domino") { S.dmRoundShow = null; renderDomino(); } }, 7100);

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
    bindEnd(r);
    const shr = $("#share-res");
    if (shr) shr.onclick = () => shareResult(r);
    const look = $("#look");
    if (look) look.onclick = () => { S.dmHideResult = true; renderDomino(); };
    flexUi(r);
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
    const names = dmSides(r, lr.scores).map((i) => esc(seatName(r, i))).join(" · ");
    const title = lr.winner == null ? T("dm_round_draw") : r.seat == null || lr.reset ? T("dm_round_by", { name: names && (lr.reset || lr.scores.length > 2 || st.n < 4 ? esc(seatName(r, lr.winner)) : T("team", { n: lr.winner + 1 })) }) : lr.winner === mySide ? T("dm_round_won") : T("dm_round_lost");
    const why = lr.reason === "blocked" ? T("dm_fish") : T("dm_domino_by", { name: esc(lr.seat === r.seat ? T("you") : seatName(r, lr.seat)) });
    return `<div class="dmround" id="round-pop"><div class="k">${T("dm_round_end", { n: lr.no })}</div><b>${title}</b>
      <div class="small muted">${why}${lr.points ? ` · +${lr.points}` : ""}</div>
      <div class="num" style="font-size:20px;font-weight:800;margin-top:4px">${dmScoreText(r, lr.scores)}</div>${lr.scores.length > 2 || lr.reset ? `<div class="small muted">${names}</div>` : ""}${lr.reset ? `<div class="small muted" style="margin-top:4px">${T("fx_reset")}</div>` : ""}
      <div class="row" style="margin-top:12px"><button class="btn small" id="round-ok">${T("rm_btn")}</button><button class="btn small secondary" id="round-stop">${T("end_exit")}</button></div></div>`;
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
    const delta = balRes(r);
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
      <div class="num" style="font-size:28px;font-weight:800;margin-top:8px">${dmScoreText(r, st.scores)}</div>${st.scores.length > 2 ? `<div class="small muted">${dmSides(r, st.scores).map((i) => esc(seatName(r, i))).join(" · ")}</div>` : ""}
      ${delta}
      <div style="margin-top:10px">${rows}</div>
      ${endBtns(r, endLink("share-res", T("dm_share")) + endLink("look", T("dm_look")))}</div></div>`;
  }

  function shareResult(r) {
    const st = r.state;
    const mySide = st.teams[r.seat];
    const draw = st.match_winner == null;
    const won = !draw && st.match_winner === mySide;
    const link = S.botUsername ? `https://t.me/${S.botUsername}` : location.origin;
    const text = T(draw ? "dm_share_draw" : won ? "dm_share_win" : "dm_share_lose", { a: st.scores[mySide], b: Math.max(...st.scores.filter((_, i) => i !== mySide)), g: T("g_" + r.game) });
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

  // ---------------- 8 Ball Pool ----------------
  // Fizika serverda: bu yerda faqat chizish, nishon olish va server yozuvini qayta ko'rsatish.
  const PB_COL = { 1: "#f2c12e", 2: "#1d4fd8", 3: "#d6262d", 4: "#6b2fb3", 5: "#f2741b", 6: "#138a44", 7: "#7b1d1d", 8: "#121212" };
  const pbCol = (n) => PB_COL[n > 8 ? n - 8 : n];
  const PL_RAIL = 0.115;  // yog'och bort qalinligi (metr; faqat ko'rinish, fizikaga ta'sir qilmaydi)
  // eski iOS: roundRect yo'q bo'lsa oddiy zaxira
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
    };
  }
  const PL_FPS = 30;

  function plS(r) {
    if (!S.pl || S.pl.code !== r.code) {
      S.pl = { code: r.code, ax: 1, ay: 0, power: 0, spin: 0, cue: null, pocket: null, pocketManual: false,
        seen: null, anim: null, phase: {}, opp: null, msg: null, waiting: false, aimFor: null, dirty: true, lastAimSent: 0 };
    }
    S.pl.rus = !!(r.state && r.state.rules && r.state.rules.kind === "rus"); // Rus bilyardi: hamma shar oq, raqamli
    return S.pl;
  }
  const plTable = (st) => st.table;
  const plMine = (r) => r.status === "playing" && r.state && r.state.turn === r.seat;

  // ---- koordinatalar: dunyo (metr) <-> ekran (px) ----
  function plGeom(cv, st) {
    const t = plTable(st);
    const land = cv.width > cv.height;
    const dpr = cv._dpr || 1;
    const Lo = t.L + 2 * PL_RAIL, Wo = t.W + 2 * PL_RAIL;
    const s = land ? cv.width / dpr / Lo : cv.width / dpr / Wo;
    return { land, s, t, dpr,
      // portretda stol tik: "uy" (break joyi) pastda
      w2s: (x, y) => (land ? [(x + PL_RAIL) * s, (y + PL_RAIL) * s] : [(y + PL_RAIL) * s, (t.L - x + PL_RAIL) * s]),
      s2w: (px, py) => (land ? [px / s - PL_RAIL, py / s - PL_RAIL] : [t.L - (py / s - PL_RAIL), px / s - PL_RAIL]),
      v2s: (vx, vy) => (land ? [vx, vy] : [vy, -vx]),
    };
  }

  // ---- stol teksturalari (mato va yog'och rasmlari). Yuklanmaguncha stol kod bilan chiziladi ----
  const PL_TEX = { capS: null, capC: null, req: false };
  // stol ko'rinishlari: mato, bort yog'ochi va yoritish ranglari [markaz, o'rta, chet, to'q]
  const PL_TABLES = ["green", "blue", "bordo", "black", "grey", "uz"];
  const PL_TBL = {
    green: { felt: "felt", rail: "rail", c: ["#2a9566", "#1f7d53", "#17643f", "#0f4a2e"] },
    blue: { felt: "felt_blue", rail: "rail_black", c: ["#2f78cc", "#2063b0", "#184f8e", "#0f3563"] },
    bordo: { felt: "felt_bordo", rail: "rail_mahog", c: ["#9a2f3c", "#80222f", "#661a25", "#45111a"] },
    black: { felt: "felt_black", rail: "rail_ebony", c: ["#3a3c42", "#2c2e33", "#222327", "#141518"] },
    grey: { felt: "felt_grey", rail: "rail_oak", c: ["#868c94", "#71777f", "#5d6269", "#3f4348"] },
    uz: { felt: "felt_uz", rail: "rail", c: ["#1d8c88", "#14736f", "#0f5c59", "#093f3d"] },
  };
  const PL_CUES = ["classic", "blackgold", "silver", "maple", "carbon", "uz"];
  const plCueFile = (c) => (c && c !== "classic" && PL_CUES.includes(c) ? `cue_${c}.png` : "cue.png");
  const plTid = (r) => (r && r.rules && PL_TBL[r.rules.table] ? r.rules.table : "green");
  // rasmlar kerak bo'lganda yuklanadi (har stol/kiy uchun alohida)
  const PL_IMG = {};
  function plImg(f) {
    let e = PL_IMG[f];
    if (!e) {
      e = PL_IMG[f] = { im: null };
      const im = new Image();
      im.onload = () => { e.im = im; S.plTableKey = null; if (S.pl) S.pl.dirty = true; plLoop(); };
      im.src = `/static/pool/${f}?v=4`;
    }
    return e.im;
  }
  // cho'ntak qopqoqlari: rasmdagi teshik markazi (px) va radiusi 64 px; "tashqi" yo'nalish (rasmda)
  const PL_CAP = { capS: { hx: 188.2, hy: 88.8, out: [0, -1] }, capC: { hx: 96.5, hy: 90.4, out: [-1, -1] } };
  function plTexLoad() {
    if (PL_TEX.req) return;
    PL_TEX.req = true;
    [["capS", "cap_side.png"], ["capC", "cap_corner.png"]].forEach(([k, f]) => {
      const im = new Image();
      im.onload = () => { PL_TEX[k] = im; S.plTableKey = null; if (S.pl) S.pl.dirty = true; plLoop(); };
      im.src = `/static/pool/${f}?v=4`;
    });
  }

  // ---- yaratish ekrani: tanlangan stol, terilgan sharlar va kiyning haqiqiy ko'rinishi ----
  // Bo'sh joyga moslashadi: ekran sig'masa kichrayadi, juda tor bo'lsa ko'rinmaydi (sahifa surilmasin).
  function plPreview() {
    const cv = $("#pl-prev"), btn = $("#create-btn"), bar = $("#tabbar");
    if (!cv || !btn) return;
    const t = PL_PREV_TABLE, ratio = (t.W + 2 * PL_RAIL) / (t.L + 2 * PL_RAIL), dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.style.display = "none";
    const full = cv.parentElement.clientWidth;
    const free = (bar && bar.offsetHeight ? bar.getBoundingClientRect().top : window.innerHeight) - (btn.getBoundingClientRect().bottom - view.getBoundingClientRect().top + view.offsetTop) - 50; // ochilish animatsiyasi o'lchovga ta'sir qilmaydi
    const H = Math.floor(Math.min(full * ratio, free)), W = Math.floor(H / ratio);
    if (H < 80) return;
    cv.style.cssText = `width:${W}px;height:${H}px`;
    cv.width = W * dpr; cv.height = H * dpr; cv._dpr = dpr;
    const tid = PL_TBL[S.plTablePref] ? S.plTablePref : "green", TB = PL_TBL[tid], cue = S.plCue;
    const paint = () => {
      if (!cv.isConnected) return true;
      plTexLoad();
      const ok = [TB.felt + ".jpg", TB.rail + ".jpg", plCueFile(cue)].map(plImg).every(Boolean) && PL_TEX.capS && PL_TEX.capC;
      if (!ok) return false; // hammasi yuklangach bir marta chiziladi (yarim rasm ko'rinib qolmasin)
      const g = plGeom(cv, { table: t }), x = cv.getContext("2d"), rs = t.R * g.s;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const key = `${cv.width}:${tid}`;
      if (S.plPrevKey !== key) { S.plPrevImg = plDrawTable(g, W, H, tid); S.plPrevKey = key; }
      x.drawImage(S.plPrevImg, 0, 0, W, H);
      const P = S.plPrevP || (S.plPrevP = { rus: true }), step = 2 * t.R + 0.0004, cb = { x: t.head_x * 1.5, y: t.W / 2 + 0.17 };
      const nums = [1, 9, 2, 10, 8, 3, 11, 7, 14, 4, 5, 13, 15, 6, 12];
      for (let row = 0, k = 0; row < 5; row++) for (let j = 0; j <= row; j++, k++) {
        const [px, py] = g.w2s(t.L * 0.75 + row * step * 0.866, t.W / 2 + (j - row / 2) * step);
        plBall3d(x, P, nums[k], px, py, rs, dpr, W, H, false);
      }
      const [cx, cy] = g.w2s(cb.x, cb.y);
      plBall3d(x, P, 0, cx, cy, rs, dpr, W, H, false);
      plCueAt(x, g, cb, 0.84, -0.17, rs * 1.8, rs, cue);
      cv.classList.add("on");
      return true;
    };
    if (paint()) cv.classList.add("now"); // rasmlar tayyor: qayta chizilganda miltillamasin
    else { let n = 0; const id = setInterval(() => { if (paint() || ++n > 150) clearInterval(id); }, 80); }
  }

  const PL_PREV_TABLE = { L: 2.24, W: 1.12, R: 0.0286, head_x: 0.56, corner: 0.074, side: 0.054,
    pockets: [[0.012, 0.012], [1.12, -0.004], [2.228, 0.012], [0.012, 1.108], [1.12, 1.124], [2.228, 1.108]] };
  // ---- stol (bir marta chiziladi va keshlanadi) ----
  function plDrawTable(g, W, H, tid) {
    const TB = PL_TBL[tid] || PL_TBL.green, FELT = plImg(TB.felt + ".jpg"), RAIL = plImg(TB.rail + ".jpg"), TC = TB.c;
    plTexLoad();
    const cnv = document.createElement("canvas");
    cnv.width = W * g.dpr; cnv.height = H * g.dpr;
    const x = cnv.getContext("2d");
    x.scale(g.dpr, g.dpr);
    const { t, s } = g;
    const P = (wx, wy) => g.w2s(wx, wy);
    // ---------- yog'och ramka: har bort alohida, tolalar o'z uzunligi bo'ylab, bo'rtma (bevel) bilan ----------
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const RL = PL_RAIL, IN = 0.035; // ramka tashqi cheti va matoga tutashgan ichki cheti (metr)
    x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 0.05 * s); x.clip();
    x.fillStyle = "#3a1a08"; x.fillRect(0, 0, W, H);
    // [tashqi boshi, tashqi oxiri, ichki oxiri, ichki boshi] — burchaklarda qiya (mitre) tutashadi
    const rails = [
      [[-RL, -RL], [t.L + RL, -RL], [t.L + IN, -IN], [-IN, -IN]],
      [[t.L + RL, t.W + RL], [-RL, t.W + RL], [-IN, t.W + IN], [t.L + IN, t.W + IN]],
      [[-RL, t.W + RL], [-RL, -RL], [-IN, -IN], [-IN, t.W + IN]],
      [[t.L + RL, -RL], [t.L + RL, t.W + RL], [t.L + IN, t.W + IN], [t.L + IN, -IN]],
    ];
    rails.forEach((rl) => {
      const q = rl.map(([a, b]) => P(a, b));
      x.save();
      x.beginPath(); q.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip();
      // asosiy rang: qizg'ish yong'oq
      const ax = q[0][0], ay = q[0][1], bx = q[1][0], by = q[1][1];
      const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
      const mx = (q[2][0] + q[3][0]) / 2, my = (q[2][1] + q[3][1]) / 2;
      // ichkariga normal
      let nx = -uy, ny = ux; if ((mx - ax) * nx + (my - ay) * ny < 0) { nx = -nx; ny = -ny; }
      const wpx = (RL - IN) * s;
      const base = x.createLinearGradient(ax, ay, ax + nx * wpx, ay + ny * wpx);
      base.addColorStop(0, "#5a2a10"); base.addColorStop(0.35, "#7a3c17"); base.addColorStop(1, "#4a210c");
      x.fillStyle = base; x.fillRect(0, 0, W, H);
      // yog'och: rasm bo'lagi bort bo'ylab (bo'lmasa kod bilan tolalar)
      if (RAIL) {
        const ri = rails.indexOf(rl), im = RAIL;
        x.save(); x.translate(ax, ay); x.transform(ux, uy, nx, ny, 0, 0);
        if (ri % 2) { x.translate(len, 0); x.scale(-1, 1); } // qo'shni bortlar bir xil ko'rinmasin
        x.drawImage(im, -4, 0, len + 8, wpx);
        x.restore();
      } else for (let k = 0; k < wpx * 2.2; k++) {
        const o = rnd() * wpx, amp = 0.4 + rnd() * 1.6, f = 0.006 + rnd() * 0.02, ph = rnd() * 6.3;
        x.strokeStyle = rnd() < 0.75 ? `rgba(30,10,0,${0.10 + rnd() * 0.22})` : `rgba(255,180,110,${0.04 + rnd() * 0.07})`;
        x.lineWidth = 0.3 + rnd() * 0.9;
        x.beginPath();
        for (let d = -20; d <= len + 20; d += 5) {
          const w = o + Math.sin(d * f + ph) * amp + Math.sin(d * f * 3.1 + ph * 2) * amp * 0.3;
          const px = ax + ux * d + nx * w, py = ay + uy * d + ny * w;
          d > -20 ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
      // bo'rtma: tashqi chet yorug', o'rta yaltiroq lak, ichki chet soyali
      const bev = x.createLinearGradient(ax, ay, ax + nx * wpx, ay + ny * wpx);
      const lt = RAIL ? 0.4 : 1; // rasmning o'z yorug'ligi bor
      bev.addColorStop(0, `rgba(0,0,0,${0.35 * lt})`); bev.addColorStop(0.08, `rgba(255,210,150,${0.22 * lt})`);
      bev.addColorStop(0.3, `rgba(255,220,170,${0.10 * lt})`); bev.addColorStop(0.55, "rgba(255,255,255,0)");
      bev.addColorStop(0.85, "rgba(0,0,0,.18)"); bev.addColorStop(1, "rgba(0,0,0,.45)");
      x.fillStyle = bev; x.fillRect(0, 0, W, H);
      x.restore();
    });
    // burchak tutashuv chiziqlari
    x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1;
    [[-RL, -RL, -IN, -IN], [t.L + RL, -RL, t.L + IN, -IN], [-RL, t.W + RL, -IN, t.W + IN], [t.L + RL, t.W + RL, t.L + IN, t.W + IN]].forEach(([a, b, c2, d2]) => {
      const [p0x, p0y] = P(a, b), [p1x, p1y] = P(c2, d2); x.beginPath(); x.moveTo(p0x, p0y); x.lineTo(p1x, p1y); x.stroke();
    });
    x.restore();
    // tashqi oltin hoshiya
    x.strokeStyle = "rgba(240,205,125,.5)"; x.lineWidth = 1;
    x.beginPath(); x.roundRect(0.5, 0.5, W - 1, H - 1, 0.05 * s); x.stroke();
    // marvarid nuqtalar
    const pearl = (px, py) => {
      const r = 0.009 * s, gp = x.createRadialGradient(px - r * 0.3, py - r * 0.4, 0, px, py, r);
      gp.addColorStop(0, "#fffdf6"); gp.addColorStop(0.6, "#e6d6b4"); gp.addColorStop(1, "#9c8763");
      x.fillStyle = "rgba(0,0,0,.4)"; x.beginPath(); x.arc(px, py + 0.6, r * 1.1, 0, 7); x.fill();
      x.fillStyle = gp; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
    };
    const mid = (RL + IN) / 2;
    for (let k = 1; k < 8; k++) { if (k === 4) continue; const wx = (t.L * k) / 8; pearl(...P(wx, -mid)); pearl(...P(wx, t.W + mid)); }
    for (let k = 1; k < 4; k++) { const wy = (t.W * k) / 4; pearl(...P(-mid, wy)); pearl(...P(t.L + mid, wy)); }

    // ---------- movut ----------
    const [c0x, c0y] = P(-IN, -IN), [c1x, c1y] = P(t.L + IN, t.W + IN);
    const cx0 = Math.min(c0x, c1x), cy0 = Math.min(c0y, c1y), cw = Math.abs(c1x - c0x), ch = Math.abs(c1y - c0y);
    const cloth = x.createRadialGradient(W / 2, H * 0.47, 10, W / 2, H / 2, Math.max(cw, ch) * 0.62);
    cloth.addColorStop(0, TC[0]); cloth.addColorStop(0.45, TC[1]); cloth.addColorStop(0.8, TC[2]); cloth.addColorStop(1, TC[3]);
    x.fillStyle = cloth; x.fillRect(cx0, cy0, cw, ch);
    if (FELT) { // mato: choksiz mayda bo'lak takrorlanadi, ustidan yoritish gradienti yarim shaffof
      const pat = x.createPattern(FELT, "repeat");
      if (pat.setTransform && window.DOMMatrix) pat.setTransform(new DOMMatrix().scale(0.25));
      x.fillStyle = pat; x.fillRect(cx0, cy0, cw, ch);
      x.save(); x.globalAlpha = 0.32; x.fillStyle = cloth; x.fillRect(cx0, cy0, cw, ch); x.restore(); // yoritish: o'rtasi yorug', chetlari biroz to'q
    }
    // to'qima: mayda qiya naqsh + tolalar
    const wv = document.createElement("canvas"); wv.width = wv.height = 4;
    const wx2 = wv.getContext("2d");
    wx2.fillStyle = "rgba(0,0,0,.6)"; [[0, 0], [1, 1], [2, 2], [3, 3]].forEach(([a, b]) => wx2.fillRect(a, b, 1, 1));
    wx2.fillStyle = "rgba(255,255,255,.4)"; [[2, 0], [3, 1], [0, 2], [1, 3]].forEach(([a, b]) => wx2.fillRect(a, b, 1, 1));
    if (!FELT) { x.save(); x.globalAlpha = 0.045; x.fillStyle = x.createPattern(wv, "repeat"); x.fillRect(cx0, cy0, cw, ch); x.restore(); }
    x.globalAlpha = 0.05;
    if (!FELT) for (let k = 0; k < 3000; k++) { x.fillStyle = rnd() < 0.6 ? "#000" : "#b5f0cf"; x.fillRect(cx0 + rnd() * cw, cy0 + rnd() * ch, 1, 1); }
    x.globalAlpha = 1;
    // DAVRA belgisi (xira)
    x.save(); x.translate(W / 2, H / 2); if (!g.land) x.rotate(-Math.PI / 2);
    x.fillStyle = "rgba(255,255,255,.05)"; x.font = `800 ${0.13 * s}px Inter, system-ui, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText("DAVRA", 0, 0); x.restore();
    // "uy" chizig'i va nuqtalar
    x.strokeStyle = "rgba(255,255,255,.13)"; x.lineWidth = 1;
    const [h0x, h0y] = P(t.head_x, 0), [h1x, h1y] = P(t.head_x, t.W);
    x.beginPath(); x.moveTo(h0x, h0y); x.lineTo(h1x, h1y); x.stroke();
    x.fillStyle = "rgba(255,255,255,.25)";
    [[t.L * 0.75, t.W / 2], [t.head_x, t.W / 2]].forEach(([a, b]) => { const [px, py] = P(a, b); x.beginPath(); x.arc(px, py, 0.006 * s, 0, 7); x.fill(); });

    // ---------- yostiqlar (cushion): hajmli, matoga soya tashlaydi ----------
    const cwid = 0.034, c = t.corner, sd = t.side;
    const cush = [];
    for (const [y, o] of [[0, -1], [t.W, 1]]) {
      cush.push([[c, y], [t.L / 2 - sd, y], [t.L / 2 - sd + 0.012, y + o * cwid], [c - cwid * 0.8, y + o * cwid]]);
      cush.push([[t.L / 2 + sd, y], [t.L - c, y], [t.L - c + cwid * 0.8, y + o * cwid], [t.L / 2 + sd - 0.012, y + o * cwid]]);
    }
    for (const [xx, o] of [[0, -1], [t.L, 1]]) cush.push([[xx, c], [xx, t.W - c], [xx + o * cwid, t.W - c + cwid * 0.8], [xx + o * cwid, c - cwid * 0.8]]);
    cush.forEach((poly) => {
      const q = poly.map(([a, b]) => P(a, b));
      const n0 = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], b0 = [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2];
      // ichkari yo'nalish: burun chizig'iga perpendikulyar (qiya jag'lar gradientni buzmasin)
      const ex = q[1][0] - q[0][0], ey = q[1][1] - q[0][1], el = Math.hypot(ex, ey) || 1;
      let ix = -ey / el, iy = ex / el;
      if ((n0[0] - b0[0]) * ix + (n0[1] - b0[1]) * iy < 0) { ix = -ix; iy = -iy; }
      const cpx = cwid * s;
      // matoga tushgan soya (burun chizig'idan ichkariga)
      const sh = 0.022 * s;
      const gs = x.createLinearGradient(n0[0], n0[1], n0[0] + ix * sh, n0[1] + iy * sh);
      gs.addColorStop(0, "rgba(0,0,0,.38)"); gs.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = gs; x.beginPath();
      x.moveTo(q[0][0], q[0][1]); x.lineTo(q[1][0], q[1][1]); x.lineTo(q[1][0] + ix * sh, q[1][1] + iy * sh); x.lineTo(q[0][0] + ix * sh, q[0][1] + iy * sh); x.closePath(); x.fill();
      // yostiqning o'zi
      x.beginPath(); q.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath();
      const gc = x.createLinearGradient(n0[0] - ix * cpx, n0[1] - iy * cpx, n0[0], n0[1]);
      gc.addColorStop(0, TC[3]); gc.addColorStop(0.55, TC[1]); gc.addColorStop(0.9, TC[0]); gc.addColorStop(1, TC[2]);
      x.fillStyle = gc; x.fill();
      // burun ustidagi yorug' chiziq
      x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 1;
      x.beginPath(); x.moveTo(q[0][0] - ix * 1.2, q[0][1] - iy * 1.2); x.lineTo(q[1][0] - ix * 1.2, q[1][1] - iy * 1.2); x.stroke();
    });

    // ---------- cho'ntaklar: oltin qoplama, chuqur teshik ----------
    const pk = [[-0.02, -0.02, 0.062], [t.L / 2, -0.036, 0.056], [t.L + 0.02, -0.02, 0.062], [-0.02, t.W + 0.02, 0.062], [t.L / 2, t.W + 0.036, 0.056], [t.L + 0.02, t.W + 0.02, 0.062]];
    pk.forEach(([a, b, r]) => {
      const sideP = Math.abs(a - t.L / 2) < 0.01;
      // cho'ntak kengligi stolga qarab (Rus bilyardida tor): 8 Ball stoli = 1
      const [px, py] = P(a, b), R = r * s * (sideP ? t.side / 0.066 : t.corner / 0.088), Rc = R * 1.3;
      const side = sideP, cap = PL_TEX[side ? "capS" : "capC"];
      if (cap) { // oltin qopqoq rasmi: faqat yog'och ustida, teshigi cho'ntakka mos
        const cf = PL_CAP[side ? "capS" : "capC"];
        let ox = Math.abs(px - W / 2) < 2 ? 0 : Math.sign(px - W / 2), oy = Math.abs(py - H / 2) < 2 ? 0 : Math.sign(py - H / 2);
        if (side) { if (Math.abs(px - W / 2) > Math.abs(py - H / 2)) oy = 0; else ox = 0; }
        const ang = Math.atan2(oy, ox) - Math.atan2(cf.out[1], cf.out[0]), k = R / 64;
        x.save();
        x.beginPath(); x.rect(0, 0, W, H); x.rect(cx0, cy0, cw, ch); x.clip("evenodd");
        x.translate(px, py); x.rotate(ang);
        x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 4; x.shadowOffsetY = 2;
        x.drawImage(cap, -cf.hx * k, -cf.hy * k, cap.width * k, cap.height * k);
        x.restore();
      } else {
      // qoplama (faqat ramka ustida ko'rinadi, matoga chiqmaydi)
      x.save();
      x.beginPath(); x.rect(0, 0, W, H); x.rect(cx0 + 0.02 * s, cy0 + 0.02 * s, cw - 0.04 * s, ch - 0.04 * s); x.clip("evenodd");
      const gm = x.createLinearGradient(px - Rc, py - Rc, px + Rc, py + Rc);
      gm.addColorStop(0, "#f6dc95"); gm.addColorStop(0.35, "#c79a45"); gm.addColorStop(0.65, "#7d5a22"); gm.addColorStop(1, "#d6b06a");
      x.fillStyle = "rgba(0,0,0,.45)"; x.beginPath(); x.arc(px + 1, py + 1.5, Rc, 0, 7); x.fill();
      x.fillStyle = gm; x.beginPath(); x.arc(px, py, Rc, 0, 7); x.fill();
      x.strokeStyle = "rgba(255,240,200,.55)"; x.lineWidth = 0.8; x.stroke();
      x.restore();
      }
      // teshik
      const gr = x.createRadialGradient(px, py, 0, px, py, R);
      gr.addColorStop(0, "#000"); gr.addColorStop(0.7, "#050505"); gr.addColorStop(0.92, "#1a1a1a"); gr.addColorStop(1, "#2b2b2b");
      x.fillStyle = gr; x.beginPath(); x.arc(px, py, R, 0, 7); x.fill();
      const gi = x.createRadialGradient(px, py - R * 0.5, R * 0.2, px, py, R);
      gi.addColorStop(0, "rgba(0,0,0,0)"); gi.addColorStop(1, "rgba(0,0,0,.6)");
      x.fillStyle = gi; x.beginPath(); x.arc(px, py, R, 0, 7); x.fill();
    });

    // ---------- chiroq nuri va chetlar soyasi ----------
    const lamp = x.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.05, W / 2, H * 0.45, Math.max(W, H) * 0.55);
    lamp.addColorStop(0, "rgba(255,240,200,.14)"); lamp.addColorStop(0.5, "rgba(255,225,170,.04)"); lamp.addColorStop(1, "rgba(255,220,160,0)");
    x.fillStyle = lamp; x.fillRect(0, 0, W, H);
    const vig = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(0.75, "rgba(0,0,0,.06)"); vig.addColorStop(1, "rgba(0,0,0,.28)");
    x.fillStyle = vig; x.beginPath(); x.roundRect(0, 0, W, H, 0.05 * s); x.fill();
    return cnv;
  }

  // ---- 3D shar: har piksel sfera sifatida yoritiladi, raqam va chiziq haqiqiy aylanadi ----
  // Shar yo'nalishi 3x3 matritsa (lokal -> ko'rinish). Faqat harakatlangan shar qayta chiziladi, qolganlari keshdan.
  const PB_RGB = {};
  const pbRgb = (n) => {
    if (!PB_RGB[n]) { const h = n === 0 ? "#f4f1e8" : pbCol(n); PB_RGB[n] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }
    return PB_RGB[n];
  };
  const PB_NUM = {};
  function pbNumTex(n) { // raqam teksturasi (alfa), 48x48
    if (PB_NUM[n]) return PB_NUM[n];
    const c = document.createElement("canvas"); c.width = c.height = 48;
    const g = c.getContext("2d");
    g.fillStyle = "#000"; g.font = `900 ${n > 9 ? 28 : 34}px Inter, system-ui, sans-serif`;
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 24, 26);
    const d = g.getImageData(0, 0, 48, 48).data, a = new Uint8Array(48 * 48);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
    return (PB_NUM[n] = a);
  }
  function pbRotInit(n) { // boshlanishda raqam yuqoriga qaragan, ozgina tasodifiy qiyalik
    const m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const a = Math.sin(n * 12.9898) * 0.5, b = Math.cos(n * 78.233) * 0.5;
    pbRotate(m, 1, 0, a); pbRotate(m, 0, 1, b);
    return m;
  }
  function pbRotate(m, kx, ky, ang) { // m <- R(k, ang) * m, o'q stol tekisligida
    const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
    const r = [t * kx * kx + c, t * kx * ky, s * ky, t * kx * ky, t * ky * ky + c, -s * kx, -s * ky, s * kx, c];
    const o = m.slice();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 3 + j] = r[i * 3] * o[j] + r[i * 3 + 1] * o[3 + j] + r[i * 3 + 2] * o[6 + j];
  }
  const PB_SH = {};
  function pbShadow(size) { // yumshoq soya (keshlanadi)
    if (PB_SH[size]) return PB_SH[size];
    const c = document.createElement("canvas"); c.width = c.height = size;
    const g = c.getContext("2d"), h = size / 2;
    const gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, "rgba(0,0,0,.5)"); gr.addColorStop(0.55, "rgba(0,0,0,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
    return (PB_SH[size] = c);
  }
  // Shar sprayti: geometriya va yoritish keshlanadi, har kadrda faqat rang (aylanish) hisoblanadi - tez va silliq
  const PB_GEO = {}, PB_LIGHT = {};
  function pbGeo(S) {
    if (PB_GEO[S]) return PB_GEO[S];
    const R = S / 2, idx = [], u = new Float32Array(S * S), v = new Float32Array(S * S), nz = new Float32Array(S * S), al = new Uint8Array(S * S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const p = j * S + i, uu = (i + 0.5 - R) / R, vv = (j + 0.5 - R) / R, d2 = uu * uu + vv * vv;
      if (d2 >= 1) continue;
      u[p] = uu; v[p] = vv; nz[p] = Math.sqrt(1 - d2);
      const edge = (1 - Math.sqrt(d2)) * R;   // chetni silliqlash
      al[p] = edge >= 1 ? 255 : Math.max(0, edge) * 255;
      idx.push(p);
    }
    return (PB_GEO[S] = { u, v, nz, al, idx: Int32Array.from(idx) });
  }
  function pbLight(S, lx, ly, lz) {
    const key = `${S}:${lx.toFixed(2)}:${ly.toFixed(2)}`;
    if (PB_LIGHT[key]) return PB_LIGHT[key];
    if (Object.keys(PB_LIGHT).length > 90) for (const k in PB_LIGHT) delete PB_LIGHT[k];
    const G = pbGeo(S), sh = new Float32Array(S * S), sp = new Float32Array(S * S), rm = new Float32Array(S * S);
    let hx = lx, hy = ly, hz = lz + 1; const hl = Math.hypot(hx, hy, hz); hx /= hl; hy /= hl; hz /= hl;
    for (const p of G.idx) {
      const u = G.u[p], v = G.v[p], nz = G.nz[p];
      const diff = Math.max(0, u * lx + v * ly + nz * lz);
      const nh = Math.max(0, u * hx + v * hy + nz * hz);
      const n2 = nh * nh, n4 = n2 * n2, n8 = n4 * n4, n16 = n8 * n8, n64 = n16 * n16 * n16 * n16 / 1; // nh^64
      const n80 = n64 * n16;                                  // nh^80
      const n12 = n8 * n4;                                    // nh^12
      sp[p] = n80 * 0.95 + n12 * 0.12;
      const ao = 0.72 + 0.28 * nz;          // chetlar biroz qorong'iroq (juda xira bo'lmasin)
      sh[p] = (0.42 + 0.74 * diff) * ao;
      const o = 1 - nz; rm[p] = o * o * o * 0.10; // mato aksi chetda
    }
    return (PB_LIGHT[key] = { sh, sp, rm });
  }
  function pbRender(spr, n, m, lx, ly, lz, rus) {
    const S = spr.width, g = spr.getContext("2d");
    const img = spr._img || (spr._img = g.createImageData(S, S)), d = img.data;
    const base = rus && n > 0 ? [238, 233, 218] : pbRgb(n), stripe = !rus && n > 8, tex = n > 0 ? pbNumTex(n) : null;
    const G = pbGeo(S), Lt = pbLight(S, lx, ly, lz), idx = G.idx;
    const wr = 246, wg = 243, wb = 234, dr = rus ? 250 : 246, dg = rus ? 247 : 243, db = rus ? 238 : 234;
    const m0 = m[0], m1 = m[1], m2 = m[2], m3 = m[3], m4 = m[4], m5 = m[5], m6 = m[6], m7 = m[7], m8 = m[8];
    const thr = rus ? 0.7 : 0.83, dk = rus ? 0.72 : 0.56;
    for (let t = 0; t < idx.length; t++) {
      const p = idx[t], u = G.u[p], v = G.v[p], nz = G.nz[p], k = p * 4;
      // lokal koordinata: Q = m^T * N
      const qx = m0 * u + m3 * v + m6 * nz, qy = m1 * u + m4 * v + m7 * nz, qz = m2 * u + m5 * v + m8 * nz;
      let cr = base[0], cg = base[1], cb = base[2];
      if (stripe && Math.abs(qy) >= 0.56) { cr = wr; cg = wg; cb = wb; }
      if (tex && (qz > thr || qz < -thr)) { // raqam doirasi (ikki tomonda)
        cr = dr; cg = dg; cb = db;
        const tx = ((qz > 0 ? qx : -qx) / dk + 1) * 24, ty = (qy / dk + 1) * 24;
        if (tx >= 0 && ty >= 0 && tx < 48 && ty < 48) {
          const tv = tex[(ty | 0) * 48 + (tx | 0)];
          if (tv > 0) { const a = tv / 255, b = 1 - a; cr = wr * b + 8 * a; cg = wg * b + 8 * a; cb = wb * b + 8 * a; }
        }
      }
      const sh = Lt.sh[p], sp = 255 * Lt.sp[p], rm = Lt.rm[p];
      const r = cr * sh + sp + 40 * rm, gg = cg * sh + sp + 120 * rm, b = cb * sh + sp + 70 * rm;
      d[k] = r > 255 ? 255 : r; d[k + 1] = gg > 255 ? 255 : gg; d[k + 2] = b > 255 ? 255 : b;
      d[k + 3] = G.al[p];
    }
    g.putImageData(img, 0, 0);
  }
  // shar chizish: P — xona holati (yo'nalish va kesh shu yerda), W,H — stol o'lchami (yorug'lik manbai uchun)
  function plBall3d(x, P, n, px, py, r, dpr, W, H, moved) {
    P.rot = P.rot || {}; P.spr = P.spr || {};
    const m = P.rot[n] || (P.rot[n] = pbRotInit(n));
    const S = Math.max(24, Math.min(96, Math.round(3.2 * r * dpr))); // ~1.6x o'lchamda chiziladi va kichraytiriladi: tiniq chetlar, tez chizish
    // yorug'lik stol ustidagi chiroqdan: shar qaerda bo'lsa, yaltirash chiroq tomonga qaraydi (kesh uchun 0.12 qadamda)
    const q = (v) => Math.round(v / 0.12) * 0.12;
    let lx = q((W / 2 - px) / W * 0.9), ly = q((H * 0.45 - py) / H * 0.9 - 0.25), lz = 1;
    const ll = Math.hypot(lx, ly, lz); lx /= ll; ly /= ll; lz /= ll;
    const lk = lx.toFixed(2) + ":" + ly.toFixed(2);
    let sp = P.spr[n];
    if (!sp || sp.width !== S) { sp = P.spr[n] = document.createElement("canvas"); sp.width = sp.height = S; moved = true; }
    if (sp._rus !== !!P.rus) { sp._rus = !!P.rus; sp._ok = false; }
    if (sp._lk !== lk) { sp._lk = lk; moved = true; }
    if (moved || !sp._ok) { pbRender(sp, n, m, lx, ly, lz, !!P.rus); sp._ok = true; }
    // soya: chiroqdan teskari tomonga
    const shs = pbShadow(64);
    x.drawImage(shs, px - lx * r * 0.45 - r * 1.15, py - ly * r * 0.45 - r * 1.0 + r * 0.25, r * 2.3, r * 2.3);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
    x.drawImage(sp, px - r, py - r, 2 * r, 2 * r);
  }



  // ---- nishon: birinchi tegish nuqtasini topish ----
  function plRay(st, balls, cx, cy, ax, ay) {
    const t = plTable(st), R = t.R, D = 2 * R;
    let best = 1e9, hit = null;
    for (const k in balls) {
      if (k === "0") continue;
      const [bx, by] = balls[k];
      const dx = bx - cx, dy = by - cy;
      const b = dx * ax + dy * ay;
      if (b <= 0) continue;
      const c = dx * dx + dy * dy - D * D;
      const disc = b * b - c;
      if (disc < 0) continue;
      const tt = b - Math.sqrt(disc);
      if (tt > 0 && tt < best) { best = tt; hit = +k; }
    }
    let wall = null;
    const tw = [ax > 0 ? (t.L - R - cx) / ax : ax < 0 ? (R - cx) / ax : 1e9, ay > 0 ? (t.W - R - cy) / ay : ay < 0 ? (R - cy) / ay : 1e9];
    const tmin = Math.min(...tw);
    if (tmin < best) { best = Math.max(0, tmin); hit = null; wall = tw[0] <= tw[1] ? "x" : "y"; }
    return { t: best, ball: hit, wall, gx: cx + ax * best, gy: cy + ay * best };
  }

  function plPlaceOk(st, balls, x, y) {
    const t = plTable(st), R = t.R;
    if (x < R || x > t.L - R || y < R || y > t.W - R) return false;
    if (st.kitchen && x > t.head_x) return false;
    for (const k in balls) {
      if (k === "0") continue;
      const [bx, by] = balls[k];
      if ((bx - x) ** 2 + (by - y) ** 2 < (2 * R + 0.0006) ** 2) return false;
    }
    return true;
  }

  // nishonni qulay boshlang'ich holatga qo'yish: break da uchburchakka, aks holda eng yaqin o'z shariga
  function plAutoAim(r) {
    const st = r.state, P = plS(r);
    const cue = P.cue || st.balls["0"];
    if (!cue) return;
    let tx, ty;
    if (st.is_break) { tx = st.table.L * 0.75; ty = st.table.W / 2; }
    else {
      // eng yaqin, yo'li ochiq o'z shari (yo'li ochig'i bo'lmasa — eng yaqini)
      let bd = 1e9;
      const balls = { ...st.balls, 0: cue };
      for (const n of st.targets) {
        const b = st.balls[String(n)]; if (!b) continue;
        const d = Math.hypot(b[0] - cue[0], b[1] - cue[1]);
        const hit = plRay(st, balls, cue[0], cue[1], (b[0] - cue[0]) / d, (b[1] - cue[1]) / d);
        const score = d + (hit.ball === n ? 0 : 10);
        if (score < bd) { bd = score; tx = b[0]; ty = b[1]; }
      }
    }
    if (tx == null) return;
    const l = Math.hypot(tx - cue[0], ty - cue[1]) || 1;
    P.ax = (tx - cue[0]) / l; P.ay = (ty - cue[1]) / l;
  }

  // ---- ovozlar (sintez) ----
  let plSndAt = 0;
  function plSfx(kind, v = 0.5) {
    if (!S.sound) return;
    const now = performance.now();
    if (kind !== "pocket" && now - plSndAt < 22) return;
    plSndAt = now;
    try {
      const a = actx(), t = a.currentTime + 0.005;
      v = Math.max(0.08, Math.min(1, v));
      // yozib olingan tovushlar (Pixabay): kuchga qarab balandlik, har safar sal boshqa ohang
      const rate = 0.95 + Math.random() * 0.1;
      const pick = (base, n) => base + (1 + Math.floor(Math.random() * n));
      if (kind === "ball" && play(a, "pball4", t, 0.15 + v * 0.85, rate)) return;
      if (kind === "cue" && play(a, "pcue3", t, (0.3 + v * 0.7) * 1.2, rate)) return;
      if (kind === "rail" && play(a, "prail3", t, 0.12 + v * 0.6, rate)) return;
      if (kind === "pocket" && play(a, "ppocket3", t, 1.15, rate)) return;
      // fayllar hali yuklanmagan bo'lsa: kod bilan sintez
      if (kind === "ball") {
        // fil suyagi "chiq": qisqa yuqori chastota
        knock(a, t, { freq: 3600 + v * 900, q: 3.5, gain: 0.25 + v * 0.55, dur: 0.035, thump: 0 });
        const o = a.createOscillator(), g2 = a.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(2300 + v * 600, t);
        g2.gain.setValueAtTime(0.12 + v * 0.25, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        o.connect(g2); g2.connect(master); o.start(t); o.stop(t + 0.06);
      } else if (kind === "rail") {
        knock(a, t, { freq: 520, q: 0.8, gain: 0.18 + v * 0.4, dur: 0.07, thump: 95 });
      } else if (kind === "cue") {
        knock(a, t, { freq: 1500, q: 1.2, gain: 0.25 + v * 0.45, dur: 0.05, thump: 140 });
      } else if (kind === "pocket") {
        knock(a, t, { freq: 700, q: 1, gain: 0.45, dur: 0.08, thump: 120 });
        knock(a, t + 0.09, { freq: 900, q: 1.5, gain: 0.25, dur: 0.06, thump: 90 });
        knock(a, t + 0.17, { freq: 600, q: 1.5, gain: 0.16, dur: 0.12, thump: 70 });
      }
    } catch (e) {}
  }

  // ---- server yozuvini qayta o'ynash ----
  function plStartAnim(r) {
    const st = r.state, last = st.last, P = plS(r);
    const left = st.anim_left || 0;
    const played = Math.max(0, last.dur - left - 120);
    P.anim = { last, t0: performance.now() - played, ev: 0, done: false, pot: {} };
    const oppAim = P.opp; P.opp = null; P.ovis = null;   // eski nishon zarbadan keyin qayta paydo bo'lmasin
    // kiy zarbasi: sharlar kiy tekkan paytda harakatlana boshlaydi
    if (last.seat !== r.seat && last.aim && played < 60 && last.start && last.start["0"]) {
      // raqib: kiy tortilgan holda biroz turadi, so'ng uradi
      const pw = Math.max(0.15, last.power || 0.5), hold = oppAim ? 120 : 220, dur = plStrikeDur(pw);
      const t0 = performance.now() + hold;
      P.cs = { t0, dur, power: pw, ax: last.aim[0], ay: last.aim[1], cue: { x: last.start["0"][0], y: last.start["0"][1] }, cs: last.cs, release: t0 + dur, from: null, born: performance.now(), fadeIn: oppAim ? 0 : 180 };
      P.anim.t0 += hold + dur;
    } else if (last.seat === r.seat && P.cs && P.cs.release == null) {
      // o'zimiz: zarba hali tugamagan bo'lsa, sharlar kiy tekkandan keyin yuradi
      const wait = Math.max(0, P.cs.t0 + P.cs.dur - performance.now());
      P.anim.t0 += wait;
      P.cs.release = performance.now() + wait;
    }
    // allaqachon o'tib ketgan hodisalar tovushsiz o'tkaziladi
    while (P.anim.ev < last.events.length && last.events[P.anim.ev][0] < played) P.anim.ev++;
    P.phase = P.phase || {};
    P.waiting = false;
    plLoop();
  }

  // shar tushdi: cho'ntakdan bayram uchqunlari (oq shar tushsa - yo'q)
  function plPotFx(st, k) {
    const cv = $("#pl-cv"), pk = st.table.pockets[k];
    if (!cv || !pk) return;
    const b = cv.getBoundingClientRect(), [x, y] = plGeom(cv, st).w2s(pk[0], pk[1]);
    NYFx.xy("pool", Math.max(24, Math.min(innerWidth - 24, b.left + x)), b.top + y);
  }

  function plAnimPos(P, st, now) {
    const A = P.anim, last = A.last;
    const e = Math.max(0, now - A.t0);
    const fr = last.frames, ids = last.ids;
    const fpos = e / (1000 / (last.fps || PL_FPS));
    const k = Math.min(fr.length - 1, Math.floor(fpos));
    const k2 = Math.min(fr.length - 1, k + 1);
    const u = Math.min(1, fpos - k);
    const out = {}, vel = {};
    // hodisalar: tovush
    while (A.ev < last.events.length && last.events[A.ev][0] <= e) {
      const ev = last.events[A.ev++];
      if (ev[1] === "b") plSfx("ball", ev[2]);
      else if (ev[1] === "c") plSfx("rail", ev[2]);
      else if (ev[1] === "h") plSfx("cue", ev[2]);
      else if (ev[1] === "p") { plSfx("pocket"); A.pot[ev[2]] = { t: ev[0], k: ev[3] }; if (ev[2] !== 0) plPotFx(st, ev[3]); haptic(ev[2] === 0 || ev[2] === 8 ? "heavy" : "light"); }
    }
    ids.forEach((id, i) => {
      const x0 = fr[k][2 * i], y0 = fr[k][2 * i + 1];
      const x1 = fr[k2][2 * i], y1 = fr[k2][2 * i + 1];
      const pot = A.pot[id];
      if (x0 < 0) {
        if (pot && e - pot.t < 220) {
          const pk = st.table.pockets[pot.k];
          out[id] = { x: pk[0], y: pk[1], fade: 1 - (e - pot.t) / 220 };
        }
        return;
      }
      if (x1 < 0) { out[id] = { x: x0 / 1000, y: y0 / 1000 }; return; }
      out[id] = { x: (x0 + (x1 - x0) * u) / 1000, y: (y0 + (y1 - y0) * u) / 1000 };
      vel[id] = [(x1 - x0) / 1000, (y1 - y0) / 1000];
    });
    if (e >= last.dur + 60) A.done = true;
    return { pos: out, vel };
  }

  // ---- asosiy chizish sikli ----
  function plLoop() {
    if (S.plRaf) return;
    const step = () => {
      S.plRaf = 0;
      const r = S.room;
      const cv = document.getElementById("pl-cv");
      if (!r || r.game !== "pool" || !cv || !r.state) return;
      const P = plS(r);
      const now = performance.now();
      const animating = P.anim && !P.anim.done;
      if (animating || P.dirty || P.cs || (P.opp && now - P.opp.t < 4000)) {
        plDraw(cv, r, now);
        P.dirty = false;
      }
      if (P.anim && P.anim.done) {
        P.anim = null;
        plShowMsg(r);
        P.dirty = true;
        plCtlState(r);
      }
      if (P.anim || P.dirty || P.cs || (r.state.ball_in_hand && plMine(r))) S.plRaf = requestAnimationFrame(step);
      else if (P.opp && now - P.opp.t < 4000) S.plRaf = requestAnimationFrame(step);
    };
    S.plRaf = requestAnimationFrame(step);
  }

  function plDraw(cv, r, now) {
    const st = r.state, P = plS(r);
    const g = plGeom(cv, st);
    const W = cv.width / g.dpr, H = cv.height / g.dpr;
    const x = cv.getContext("2d");
    x.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    const tid = plTid(r), key = `${cv.width}x${cv.height}:${tid}`;
    if (!S.plTableImg || S.plTableKey !== key) { S.plTableImg = plDrawTable(g, W, H, tid); S.plTableKey = key; }
    x.clearRect(0, 0, W, H);
    x.drawImage(S.plTableImg, 0, 0, W, H);
    const R = st.table.R, rs = R * g.s;
    const mine = plMine(r);
    const animating = !!P.anim;

    // sharlar joyi
    let pos = {}, vel = {};
    if (animating) ({ pos, vel } = plAnimPos(P, st, now));
    else for (const k in st.balls) pos[k] = { x: st.balls[k][0], y: st.balls[k][1] };
    if (!animating && mine && st.ball_in_hand && P.cue) pos["0"] = { x: P.cue[0], y: P.cue[1] };
    if (!animating && !mine && P.opp && P.opp.cue && st.ball_in_hand) pos["0"] = { x: P.opp.cue[0], y: P.opp.cue[1] };

    // erkin shar: "uy" maydoni yoritiladi
    if (!animating && mine && st.ball_in_hand && st.kitchen) {
      const [a0, b0] = g.w2s(0, 0), [a1, b1] = g.w2s(st.table.head_x, st.table.W);
      x.fillStyle = "rgba(240,205,125,.07)";
      x.fillRect(Math.min(a0, a1), Math.min(b0, b1), Math.abs(a1 - a0), Math.abs(b1 - b0));
    }
    // 8-shar uchun e'lon qilingan cho'ntak
    const onEight = mine && !st.is_break && st.targets.length === 1 && st.targets[0] === 8 && st.rules.call8;
    if (!animating && onEight) {
      st.table.pockets.forEach((pk, i) => {
        const [px, py] = g.w2s(pk[0], pk[1]);
        x.strokeStyle = i === P.pocket ? "#f0cd7d" : "rgba(240,205,125,.35)";
        x.lineWidth = i === P.pocket ? 3 : 1.5;
        x.setLineDash(i === P.pocket ? [] : [3, 3]);
        x.beginPath(); x.arc(px, py, rs * 2.1, 0, 7); x.stroke();
        x.setLineDash([]);
        if (i === P.pocket) { x.fillStyle = "#f0cd7d"; x.font = `800 ${Math.round(rs * 1.5)}px Inter, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("8", px, py); }
      });
    }

    // sharlar (oq shar oxirida)
    const order = Object.keys(pos).map(Number).sort((a, b) => (a === 0) - (b === 0) || a - b);
    for (const n of order) {
      const p = pos[n];
      const [px, py] = g.w2s(p.x, p.y);
      // dumalash: ekrandagi siljishdan aylanish (sirpanishsiz: burchak = masofa / radius)
      P.prev = P.prev || {};
      let moved = false;
      const pv = P.prev[n];
      if (animating && pv) {
        const dx = px - pv[0], dy = py - pv[1], dl = Math.hypot(dx, dy);
        if (dl > 0.05 && dl < rs * 6) { P.rot = P.rot || {}; if (!P.rot[n]) P.rot[n] = pbRotInit(n); pbRotate(P.rot[n], -dy / dl, dx / dl, dl / rs);
          P.racc = P.racc || {}; P.racc[n] = (P.racc[n] || 0) + dl / rs;
          if (P.racc[n] > 0.035) { P.racc[n] = 0; moved = true; } // sprayt har ~2 gradus aylanishda qayta chiziladi
        }
      }
      P.prev[n] = [px, py];
      if (p.fade != null) { x.globalAlpha = Math.max(0, p.fade); plBall3d(x, P, n, px, py, rs * (0.6 + 0.4 * p.fade), g.dpr, W, H, moved); x.globalAlpha = 1; }
      else plBall3d(x, P, n, px, py, rs, g.dpr, W, H, moved);
    }

    // nishon va kiy
    const cue = pos["0"];
    const dt = Math.min(100, now - (P.lastT || now)); P.lastT = now;
    if (!animating && !P.cs && cue && r.status === "playing") {
      if (mine) {
        if (st.ball_in_hand) {
          const [px, py] = g.w2s(cue.x, cue.y);
          const ok = !P.cue || plPlaceOk(st, st.balls, P.cue[0], P.cue[1]);
          const pulse = 0.5 + 0.5 * Math.sin(now / 260);
          x.strokeStyle = ok ? `rgba(240,205,125,${0.45 + pulse * 0.4})` : "rgba(255,93,93,.9)";
          x.lineWidth = 2; x.beginPath(); x.arc(px, py, rs * 2.2, 0, 7); x.stroke();
        }
        plGuide(x, g, st, P, cue, true);
        const v = plSmooth(P, "vis", P.ax, P.ay, P.power, dt, 26, 55);
        plCue(x, g, cue, v.ax, v.ay, v.power, rs, null, S.plCue);
        if (v.moving) P.dirty = true;
      } else if (P.opp && now - P.opp.t < 4000) {
        // raqib nishoni: 110 ms oralig'idagi yangilanishlar silliq ko'rsatiladi
        const v = plSmooth(P, "ovis", P.opp.ax, P.opp.ay, P.opp.power || 0, dt, 70, 90);
        plGuide(x, g, st, { ax: v.ax, ay: v.ay }, cue, false);
        plCue(x, g, cue, v.ax, v.ay, v.power, rs, null, P.opp.cs);
        if (v.moving) P.dirty = true;
      }
    }
    // zarba: kiy tez oldinga uriladi, sharga tegadi, biroz davom etadi va asta so'nadi
    if (P.cs && r.status !== "finished") {
      const pose = plStrikePose(P.cs, now, rs, P);
      if (!pose) { P.cs = null; P.dirty = true; }
      else {
        x.globalAlpha = pose.alpha;
        plCueAt(x, g, P.cs.cue, P.cs.ax, P.cs.ay, pose.pull, rs, P.cs.cs);
        x.globalAlpha = 1;
      }
    } else if (P.cs) P.cs = null;
  }

  // ---- kiy harakati ----
  const plPull = (power, rs) => rs * 1.4 + power * rs * 9;                  // kiy uchi sharga qadar masofa (tortilganda)
  const plStrikeDur = (power) => Math.round(200 - 110 * Math.max(0, Math.min(1, power))); // kuchli zarba tezroq
  // yo'nalish va tortilishni silliqlash (eksponensial); tau - ms
  function plSmooth(P, key, ax, ay, power, dt, tauA, tauP) {
    let v = P[key];
    if (!v) { v = P[key] = { ax, ay, power }; return Object.assign({ moving: false }, v); }
    const ka = 1 - Math.exp(-dt / tauA), kp = 1 - Math.exp(-dt / tauP);
    let nx = v.ax + (ax - v.ax) * ka, ny = v.ay + (ay - v.ay) * ka;
    const l = Math.hypot(nx, ny) || 1; v.ax = nx / l; v.ay = ny / l;
    v.power += (power - v.power) * kp;
    const moving = Math.abs(ax - v.ax) + Math.abs(ay - v.ay) > 0.002 || Math.abs(power - v.power) > 0.004;
    if (!moving) { v.ax = ax; v.ay = ay; v.power = power; }
    return { ax: v.ax, ay: v.ay, power: v.power, moving };
  }
  // zarba holati: pull (uch-shar masofasi), alpha. null - tugadi
  function plStrikePose(C, now, rs, P) {
    if (C.from == null) {
      const base = C.power != null ? C.power : 0.5;
      C.from = plPull(P.vis && C.own ? P.vis.power : base, rs);
    }
    const contact = rs * 1.02, follow = rs * 0.35;
    const e = now - C.t0;
    if (e < 0) return { pull: C.from, alpha: C.fadeIn ? Math.min(1, (now - C.born) / C.fadeIn) : 1 };
    if (e < C.dur) { const u = e / C.dur; return { pull: C.from + (contact - C.from) * Math.pow(u, 2.2), alpha: 1 }; }
    if (C.release == null) return { pull: contact, alpha: 1 };            // server natijasini kutyapti
    const er = now - C.release;
    if (er < 0) return { pull: contact, alpha: 1 };
    if (er < 90) { const u = 1 - Math.pow(1 - er / 90, 2); return { pull: contact + (follow - contact) * u, alpha: 1 }; }
    if (er < 90 + 320) return { pull: follow, alpha: 1 - (er - 90) / 320 };
    return null;
  }

  function plGuide(x, g, st, P, cue, full) {
    const t = st.table, R = t.R;
    const balls = {};
    for (const k in st.balls) balls[k] = st.balls[k];
    const hit = plRay(st, balls, cue.x, cue.y, P.ax, P.ay);
    const [sx, sy] = g.w2s(cue.x, cue.y), [gx, gy] = g.w2s(hit.gx, hit.gy);
    const bad = hit.ball != null && !st.is_break && !st.targets.includes(hit.ball);
    x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 1.6;
    x.setLineDash(full ? [] : [5, 5]);
    x.beginPath(); x.moveTo(sx, sy); x.lineTo(gx, gy); x.stroke(); x.setLineDash([]);
    const rs = R * g.s;
    x.strokeStyle = bad ? "rgba(255,93,93,.95)" : "rgba(255,255,255,.9)"; x.lineWidth = 1.5;
    x.beginPath(); x.arc(gx, gy, rs, 0, 7); x.stroke();
    if (bad) {
      x.beginPath(); x.moveTo(gx - rs * 0.6, gy - rs * 0.6); x.lineTo(gx + rs * 0.6, gy + rs * 0.6);
      x.moveTo(gx + rs * 0.6, gy - rs * 0.6); x.lineTo(gx - rs * 0.6, gy + rs * 0.6); x.stroke();
    }
    if (!full) return;
    if (hit.ball != null) {
      const b = balls[String(hit.ball)];
      let nx = b[0] - hit.gx, ny = b[1] - hit.gy;
      const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const cosc = Math.max(0, P.ax * nx + P.ay * ny);
      // ob'ekt shar yo'li
      const lo = 0.1 + 0.45 * cosc;
      const [b0x, b0y] = g.w2s(b[0], b[1]), [b1x, b1y] = g.w2s(b[0] + nx * lo, b[1] + ny * lo);
      x.strokeStyle = bad ? "rgba(255,93,93,.7)" : "rgba(240,205,125,.95)"; x.lineWidth = 2;
      x.beginPath(); x.moveTo(b0x, b0y); x.lineTo(b1x, b1y); x.stroke();
      // oq shar yo'li (urinma)
      let tx = P.ax - cosc * nx, ty = P.ay - cosc * ny;
      const tl = Math.hypot(tx, ty);
      if (tl > 0.02) {
        tx /= tl; ty /= tl;
        const lc = 0.08 + 0.25 * tl;
        const [t1x, t1y] = g.w2s(hit.gx + tx * lc, hit.gy + ty * lc);
        x.strokeStyle = "rgba(255,255,255,.45)"; x.lineWidth = 1.2;
        x.beginPath(); x.moveTo(gx, gy); x.lineTo(t1x, t1y); x.stroke();
      }
      // 8-shar: cho'ntakni avtomatik tanlash (o'yinchi qo'lda tanlamagan bo'lsa)
      if (hit.ball === 8 && !P.pocketManual && st.targets.length === 1 && st.targets[0] === 8) {
        let bi = null, bd = -2;
        t.pockets.forEach((pk, i) => {
          let px = pk[0] - b[0], py = pk[1] - b[1];
          const l = Math.hypot(px, py) || 1;
          const d = (px * nx + py * ny) / l;
          if (d > bd) { bd = d; bi = i; }
        });
        if (P.pocket !== bi) { P.pocket = bi; }
      }
    } else if (hit.wall) {
      const rx = hit.wall === "x" ? -P.ax : P.ax, ry = hit.wall === "y" ? -P.ay : P.ay;
      const [w1x, w1y] = g.w2s(hit.gx + rx * 0.22, hit.gy + ry * 0.22);
      x.strokeStyle = "rgba(255,255,255,.4)"; x.lineWidth = 1.2; x.setLineDash([4, 4]);
      x.beginPath(); x.moveTo(gx, gy); x.lineTo(w1x, w1y); x.stroke(); x.setLineDash([]);
    }
  }

  function plCue(x, g, cue, ax, ay, power, rs, thrustT, cs) { plCueAt(x, g, cue, ax, ay, plPull(power, rs), rs, cs); }
  function plCueAt(x, g, cue, ax, ay, pull, rs, cs) {
    const [cx, cy] = g.w2s(cue.x, cue.y);
    let [dx, dy] = g.v2s(ax, ay);
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const len = Math.min(1.25 * g.s, 520);
    const x0 = cx - dx * pull, y0 = cy - dy * pull;
    const x1 = x0 - dx * len, y1 = y0 - dy * len;
    const nx = -dy, ny = dx;
    const w0 = Math.max(3, rs * 0.5), w1 = Math.max(6.5, rs * 1.05);
    x.save();
    x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 6; x.shadowOffsetX = 3; x.shadowOffsetY = 4;
    const cim = plImg(plCueFile(cs)) || plImg("cue.png");
    if (cim) { // kiy rasmi: uchi (rasmda o'ngda) nishon tomonga
      const im = cim, w = Math.max(7, len * im.height / im.width * 1.15);
      x.translate(x0, y0); x.rotate(Math.atan2(dy, dx));
      x.drawImage(im, -len, -w / 2, len, w);
      x.restore();
      return;
    }
    const gr = x.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, "#7ab6e0"); gr.addColorStop(0.012, "#7ab6e0"); gr.addColorStop(0.014, "#f4f1e6"); gr.addColorStop(0.035, "#f4f1e6");
    gr.addColorStop(0.037, "#ead7ad"); gr.addColorStop(0.62, "#d9b878"); gr.addColorStop(0.64, "#d6a84e"); gr.addColorStop(0.66, "#2b1a10");
    gr.addColorStop(0.95, "#1a0f08"); gr.addColorStop(1, "#111");
    x.fillStyle = gr;
    x.beginPath();
    x.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); x.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
    x.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2); x.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); x.closePath(); x.fill();
    x.restore();
  }

  // ---- zarba natijasi xabari ----
  function plMsgText(r, m) {
    if (!m) return "";
    const who = (seat) => (seat === r.seat ? T("you") : esc(seatName(r, seat)));
    if (m.rerack) return T("pl_rerack");
    if (m.foul) return `${T("pl_foul_" + m.foul)} · ${T("pl_bih", { name: who(1 - m.seat) })}`;
    const parts = [];
    if (m.assigned) parts.push(T("pl_assigned", { name: who(m.seat), g: T(m.assigned === "solid" ? "pl_solids" : "pl_stripes") }));
    if (m.cont) parts.push(m.seat === r.seat ? T("pl_cont_you") : T("pl_cont", { name: who(m.seat) }));
    return parts.join(" · ");
  }
  function plShowMsg(r) {
    const st = r.state;
    const txt = plMsgText(r, st.message);
    const P = plS(r);
    if (!txt || P.msgFor === st.shot_no) return;
    P.msgFor = st.shot_no;
    P.msg = { text: txt, foul: !!(st.message && st.message.foul), t: Date.now() };
    const el = $("#pl-msg");
    if (el) { el.className = "plmsg show" + (P.msg.foul ? " foul" : ""); el.innerHTML = txt; }
    clearTimeout(S.plMsgTimer);
    S.plMsgTimer = setTimeout(() => { const e = $("#pl-msg"); if (e) e.className = "plmsg"; }, 2800);
    if (st.message && st.message.foul && st.message.seat === r.seat) haptic("rigid");
  }

  // ---- yangilanishlar ----
  function onPoolUpdate(room) {
    const prev = S.room;
    S.room = room;
    const st = room.state;
    const P = plS(room);
    rematchNews(prev, room);
    P.waiting = false;
    if (st) {
      const last = st.last;
      if (last && last.id !== P.seen) {
        const first = P.seen === null;
        P.seen = last.id;
        if (last.frames && last.frames.length > 1 && st.anim_left > 250) plStartAnim(room);
        else if (!first) plShowMsg(room);
        else P.msgFor = st.shot_no;
        P.cue = null; P.pocket = null; P.pocketManual = false; P.power = 0; P.spin = 0;
      }
      if (plMine(room) && P.aimFor !== st.shot_no) { P.aimFor = st.shot_no; P.cue = null; plAutoAim(room); if (!P.anim) haptic("medium"); }
      if (!plMine(room)) P.aimFor = null;
      P.dirty = true;
    }
    if (prev && prev.code === room.code && prev.status !== "finished" && room.status === "finished" && st) {
      const won = st.winner === room.seat;
      const delay = P.anim ? Math.max(0, P.anim.last.dur - (performance.now() - P.anim.t0)) + 300 : 300;
      if (won) setTimeout(() => NYFx.win(), delay);
      setTimeout(() => { // bilyard g'alaba/mag'lubiyat (ElevenLabs); yuklanmagan bo'lsa umumiy tovush
        try { if (S.sound && play(actx(), won ? "pwin" : "plose", actx().currentTime + 0.005, 0.95)) return; } catch (e) {}
        sfx(won ? "win" : "lose");
      }, delay);
      S.plResultAt = Date.now() + delay;
      try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred(won ? "success" : "error"); } catch (e) {}
    }
    render();
  }

  function plOnAim(msg) {
    const r = S.room;
    if (!r || r.game !== "pool" || msg.seat === r.seat) return;
    const P = plS(r);
    P.opp = { ax: msg.ax, ay: msg.ay, power: msg.power, cue: msg.cue, cs: msg.cs, t: performance.now() };
    P.dirty = true; plLoop();
  }

  function plSendAim(force) {
    const r = S.room, P = plS(r);
    const now = Date.now();
    if (!S.ws || (!force && now - P.lastAimSent < 110)) { clearTimeout(S.plAimT); S.plAimT = setTimeout(() => plSendAim(true), 120); return; }
    P.lastAimSent = now;
    try { S.ws.send(JSON.stringify({ type: "aim", ax: +P.ax.toFixed(4), ay: +P.ay.toFixed(4), power: +P.power.toFixed(3), cue: P.cue, cs: S.plCue })); } catch (e) {}
  }

  function plShoot() {
    const r = S.room, P = plS(r), st = r.state;
    if (!plMine(r) || P.anim || P.waiting || !S.ws) return;
    if (P.power < 0.03) { P.power = 0; P.dirty = true; plLoop(); plCtlState(r); return; }
    if (st.ball_in_hand && P.cue && !plPlaceOk(st, st.balls, P.cue[0], P.cue[1])) { toast(T("pl_bad_place")); return; }
    const shot = { ax: P.ax, ay: P.ay, power: P.power, spin: P.spin, no: st.shot_no, cs: S.plCue };
    if (st.ball_in_hand && P.cue) shot.cue = P.cue;
    if (P.pocket != null) shot.pocket = P.pocket;
    S.ws.send(JSON.stringify({ type: "pool", shot }));
    P.waiting = true; P.dirty = true;
    const c0 = st.ball_in_hand && P.cue ? P.cue : st.balls["0"];
    P.cs = { t0: performance.now(), dur: plStrikeDur(P.power), power: P.power, ax: P.ax, ay: P.ay, cue: { x: c0[0], y: c0[1] }, cs: S.plCue, release: null, from: null, own: true };
    haptic("heavy");
    plLoop(); plCtlState(r);
  }

  // ---- ekran ----
  function plGroupHtml(st, seat) {
    if (st.rules && st.rules.kind === "rus") {
      const sc = (st.scores || [0, 0])[seat];
      return `<div class="plgrp">${Array.from({ length: 8 }, (_, i) => `<i class="pbm rus ${i < sc ? "" : "gone"}"></i>`).join("")}<b class="plsc">${sc}/8</b></div>`;
    }
    const g = st.groups[seat];
    if (!g) return `<div class="plgrp open">${T("pl_open")}</div>`;
    const nums = g === "solid" ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15];
    const on = st.on_eight[seat];
    return `<div class="plgrp">${nums.map((n) => {
      const left = !!st.balls[String(n)];
      return `<i class="pbm ${n > 8 ? "st" : ""} ${left ? "" : "gone"}" style="--c:${pbCol(n)}"></i>`;
    }).join("")}<i class="pbm eight ${on ? "hot" : ""}" style="--c:#121212"></i></div>`;
  }

  function renderPool() {
    const r = S.room;
    if (r.status === "waiting") return renderBura();
    const st = r.state, P = plS(r), me = r.seat;
    const playing = r.status === "playing";
    const mine = plMine(r);
    const online = new Set(r.online || []);
    const land = window.innerWidth > window.innerHeight * 1.15;
    const sub = r.vs_bot ? `${T("vs_bot_short")} · ${T(r.level)}` : `${T("f_1v1")} · ${r.code}`;
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow" style="min-width:0"><div class="title">${T("g_pool")}</div><div class="small muted ell">${sub}</div></div>
      ${topShare(r, true)}<button class="icon-btn shs-btn" id="pl-style" aria-label="style">${SET_ICO.board}</button>${soundBtn()}
      ${playing ? `<button class="icon-btn" id="exit" aria-label="exit">${ICON_EXIT}</button>` : ""}</div>`;
    const card = (seat) => {
      const p = seatPlayer(r, seat) || {};
      const turn = playing && st.turn === seat;
      return `<div class="plp ${turn ? "turn" : ""} ${seat === me ? "me" : ""}" data-ch="${seat}">
        ${avatarHtml(p.name, p.photo_url, "sm", p.is_bot)}
        <div class="grow" style="min-width:0"><div class="plname ell">${seat === me ? T("you") : esc(p.name || "?")}${!p.is_bot && seat !== me && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
        ${plGroupHtml(st, seat)}</div></div>`;
    };
    const el = Math.max(0, Math.floor((Date.now() - (st.started || Date.now())) / 1000));
    const bar = `<div class="plbar">${card(me)}<div class="plmid"><div class="num" id="dm-clock">${Math.floor(el / 60)}:${String(el % 60).padStart(2, "0")}</div><div class="small muted">${T("pl_shot", { n: st.shot_no + 1 })}</div></div>${card(1 - me)}</div>`;
    let hint = "&nbsp;";
    if (playing) {
      if (mine) {
        if (st.is_break) hint = T("pl_h_break");
        else if (st.ball_in_hand) hint = T("pl_h_bih");
        else if (st.targets.length === 1 && st.targets[0] === 8 && st.rules.call8) hint = T("pl_h_eight");
        else if (st.shot_no < 4) hint = T("pl_h_aim");
        else hint = "";
      } else hint = T("pl_h_wait", { name: esc(seatName(r, st.turn)) });
    }
    const ctl = `<div class="plctl ${mine && !P.anim && !P.waiting ? "" : "off"}" id="pl-ctl">
      <button class="plspin" id="pl-spin" aria-label="spin"><b><i style="top:${50 - P.spin * 32}%"></i></b><span>${T("pl_spin_lbl")}</span></button>
      <div class="plfine" id="pl-fine"><em>◀</em><span>🎯 ${T("pl_fine")}</span><em>▶</em></div>
      <div class="plpow" id="pl-pow"><div class="plpow-fill" id="pl-pow-fill" style="width:${P.power * 100}%"></div><span><b>💥</b> <span id="pl-pow-txt">${P.power > 0 ? Math.round(P.power * 100) + "%" : T("pl_pull")}</span></span></div></div>`;
    const spinPop = S.plSpinOpen ? `<div class="plspin-pop" id="pl-spin-pop"><div class="plspin-ball" id="pl-spin-ball"><i style="top:${50 - P.spin * 38}%"></i></div><div class="small muted" style="margin-top:10px;text-align:center">${T("pl_spin_hint")}</div></div>` : "";
    const showRes = r.status === "finished" && !S.dmHideResult && (!S.plResultAt || Date.now() >= S.plResultAt);
    view.innerHTML = `<div class="pool ${land ? "land" : ""}">${head}${bar}
      <div class="plwrap" id="pl-wrap"><canvas id="pl-cv"></canvas><div class="plmsg" id="pl-msg"></div>
        ${hint && hint !== "&nbsp;" && P.hintShot !== st.shot_no + ":" + st.turn ? `<div class="plhint ${mine ? "mine" : ""}">${hint}</div>` : ""}</div>
      ${ctl}</div>${spinPop}${showRes ? poolResult(r) : ""}`;
    // izoh nishonni to'smasin: stolga tegilgan zahoti yoki 4 soniyadan keyin yo'qoladi
    const hintEl = view.querySelector(".plhint");
    if (hintEl) {
      const hideHint = () => { P.hintShot = st.shot_no + ":" + st.turn; const h = view.querySelector(".plhint"); if (h) h.remove(); };
      view.querySelector(".pool").addEventListener("pointerdown", hideHint, { once: true });
      clearTimeout(S.plHintT); S.plHintT = setTimeout(hideHint, 4000);
    }
    if (r.status === "finished" && !showRes && !S.dmHideResult) setTimeout(() => { if (S.room === r) renderPool(); }, Math.max(50, S.plResultAt - Date.now()));

    // kanvas o'lchami
    const cv = $("#pl-cv"), wrap = $("#pl-wrap");
    const t = st.table, Lo = t.L + 2 * PL_RAIL, Wo = t.W + 2 * PL_RAIL;
    const poolEl = view.querySelector(".pool");
    const used = land ? 0 : (poolEl.offsetHeight - wrap.offsetHeight) + poolEl.getBoundingClientRect().top + window.scrollY;
    let cw, ch;
    if (land) {
      const ins = getComputedStyle(document.documentElement);
      const it = parseFloat(ins.getPropertyValue("--st")) || 0, ib = parseFloat(ins.getPropertyValue("--sb")) || 0;
      const il = parseFloat(ins.getPropertyValue("--sl")) || 0, ir = parseFloat(ins.getPropertyValue("--sr")) || 0;
      const aw = Math.min(window.innerWidth - 250 - il - ir, 900), ah = window.innerHeight - 90 - it - ib;
      const s = Math.min(aw / Lo, ah / Wo); cw = Lo * s; ch = Wo * s;
    } else {
      const aw = Math.min(window.innerWidth - 24, 540), ah = window.innerHeight - used - 6;
      const s = Math.max(120, Math.min(aw / Wo, ah / Lo)); cw = Wo * s; ch = Lo * s;
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv._dpr = dpr;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    cv.style.width = Math.round(cw) + "px"; cv.style.height = Math.round(ch) + "px";
    P.dirty = true; plLoop();

    if (P.msg && Date.now() - P.msg.t < 2600) { const m = $("#pl-msg"); m.className = "plmsg show" + (P.msg.foul ? " foul" : ""); m.innerHTML = P.msg.text; }

    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    $("#pl-style") && ($("#pl-style").onclick = () => openPlStyle(r));
    const ex = $("#exit");
    if (ex) ex.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("pl_exit_q"), doIt); else doIt(confirm(T("pl_exit_q")));
    };
    plBindTable(cv, r);
    plBindCtl(r);
    const sp = $("#pl-spin-pop");
    if (sp) sp.onclick = (e) => {
      const ball = $("#pl-spin-ball");
      const bb = ball.getBoundingClientRect();
      if (e.target.closest("#pl-spin-ball")) {
        P.spin = Math.max(-1, Math.min(1, -((e.clientY - bb.top) / bb.height - 0.5) * 2 / 0.76));
        if (Math.abs(P.spin) < 0.12) P.spin = 0;
        haptic("light");
      }
      S.plSpinOpen = false; renderPool();
    };
    // natija oynasi
    bindEnd(r);
    const shr = $("#share-res");
    if (shr) shr.onclick = () => plShare(r);
    const look = $("#look");
    if (look) look.onclick = () => { S.dmHideResult = true; renderPool(); };
  }

  function plCtlState(r) {
    const c = $("#pl-ctl");
    if (!c) return;
    const P = plS(r);
    c.classList.toggle("off", !plMine(r) || !!P.anim || P.waiting);
    const f = $("#pl-pow-fill"), tx = $("#pl-pow-txt");
    if (f) f.style.width = P.power * 100 + "%";
    if (tx) tx.textContent = P.power > 0 ? Math.round(P.power * 100) + "%" : T("pl_pull");
  }

  function plBindTable(cv, r) {
    let mode = null, sx = 0, sy = 0, lastA = 0, moved = false;
    const P = plS(r);
    const local = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    cv.onpointerdown = (e) => {
      const st = S.room.state;
      if (!plMine(S.room) || P.anim || P.waiting) return;
      cv.setPointerCapture(e.pointerId);
      const g = plGeom(cv, st);
      const [px, py] = local(e);
      const cue = P.cue || st.balls["0"];
      const [cx, cy] = cue ? g.w2s(cue[0], cue[1]) : [-999, -999];
      sx = px; sy = py; moved = false;
      if (st.ball_in_hand && Math.hypot(px - cx, py - cy) < Math.max(30, st.table.R * g.s * 3)) { mode = "place"; return; }
      if (!st.is_break && st.targets.length === 1 && st.targets[0] === 8 && st.rules.call8) {
        const hitPk = st.table.pockets.findIndex((pk) => { const [a, b] = g.w2s(pk[0], pk[1]); return Math.hypot(px - a, py - b) < 26; });
        if (hitPk >= 0) { P.pocket = hitPk; P.pocketManual = true; P.dirty = true; plLoop(); haptic("light"); mode = null; return; }
      }
      mode = "aim";
      lastA = Math.atan2(py - cy, px - cx);
    };
    cv.onpointermove = (e) => {
      if (!mode) return;
      const st = S.room.state, g = plGeom(cv, st);
      const [px, py] = local(e);
      if (Math.hypot(px - sx, py - sy) > 6) moved = true;
      if (mode === "place") {
        let [wx, wy] = g.s2w(px, py);
        const t = st.table;
        wx = Math.max(t.R, Math.min((st.kitchen ? t.head_x : t.L) - t.R * (st.kitchen ? 0 : 1), wx));
        wy = Math.max(t.R, Math.min(t.W - t.R, wy));
        P.cue = [+wx.toFixed(4), +wy.toFixed(4)];
        P.dirty = true; plLoop(); plSendAim();
        return;
      }
      if (mode === "aim" && moved) {
        const cue = P.cue || st.balls["0"];
        const [cx, cy] = g.w2s(cue[0], cue[1]);
        const a = Math.atan2(py - cy, px - cx);
        let d = a - lastA;
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        lastA = a;
        // ekrandagi burilishni dunyo yo'nalishiga o'tkazamiz (portretda o'q aylangan)
        const [vx, vy] = g.v2s(P.ax, P.ay);
        const ang = Math.atan2(vy, vx) + d * 0.6;
        const sxv = Math.cos(ang), syv = Math.sin(ang);
        if (g.land) { P.ax = sxv; P.ay = syv; } else { P.ax = -syv; P.ay = sxv; }
        P.dirty = true; plLoop(); plSendAim();
      }
    };
    cv.onpointerup = (e) => {
      if (!mode) return;
      const st = S.room.state, g = plGeom(cv, st);
      if (mode === "aim" && !moved) {
        // bosish: shu nuqtaga nishon olish
        const [px, py] = local(e);
        const [wx, wy] = g.s2w(px, py);
        const cue = P.cue || st.balls["0"];
        const l = Math.hypot(wx - cue[0], wy - cue[1]);
        if (l > 0.01) { P.ax = (wx - cue[0]) / l; P.ay = (wy - cue[1]) / l; haptic("light"); }
        P.dirty = true; plLoop(); plSendAim(true);
      }
      if (mode === "place" && P.cue && !plPlaceOk(st, st.balls, P.cue[0], P.cue[1])) { haptic("rigid"); toast(T("pl_bad_place")); }
      if (mode === "place") plAutoAimKeep(S.room);
      mode = null;
    };
    cv.onpointercancel = () => { mode = null; };
  }
  // oq shar ko'chirilgach nishon yo'nalishi saqlanadi, faqat break da uchburchakka qaratiladi
  function plAutoAimKeep(r) { if (r.state.is_break) plAutoAim(r); plS(r).dirty = true; plLoop(); }

  function plBindCtl(r) {
    const P = plS(r);
    const pow = $("#pl-pow"), fine = $("#pl-fine"), spin = $("#pl-spin");
    if (spin) spin.onclick = () => { if (!plMine(S.room)) return; S.plSpinOpen = true; renderPool(); };
    if (fine) {
      let fx = null, off = 0;
      fine.onpointerdown = (e) => { if (!plMine(S.room) || P.anim) return; fine.setPointerCapture(e.pointerId); fx = e.clientX; };
      fine.onpointermove = (e) => {
        if (fx == null) return;
        const d = e.clientX - fx; fx = e.clientX;
        const a = Math.atan2(P.ay, P.ax) + d * 0.0016;
        P.ax = Math.cos(a); P.ay = Math.sin(a);
        off += d; fine.style.backgroundPosition = `${off}px 0`;
        P.dirty = true; plLoop(); plSendAim();
      };
      fine.onpointerup = fine.onpointercancel = () => { fx = null; plSendAim(true); };
    }
    if (pow) {
      let px0 = null;
      pow.onpointerdown = (e) => {
        if (!plMine(S.room) || P.anim || P.waiting) return;
        pow.setPointerCapture(e.pointerId); px0 = e.clientX; P.power = 0;
        pow.classList.add("on");
      };
      pow.onpointermove = (e) => {
        if (px0 == null) return;
        const w = pow.getBoundingClientRect().width;
        const v = Math.max(0, Math.min(1, (e.clientX - px0) / (w * 0.85)));
        if (Math.floor(v * 10) !== Math.floor(P.power * 10)) haptic("light");
        P.power = v; P.dirty = true; plLoop(); plCtlState(S.room); plSendAim();
      };
      pow.onpointerup = () => { if (px0 == null) return; px0 = null; pow.classList.remove("on"); plShoot(); };
      pow.onpointercancel = () => { px0 = null; pow.classList.remove("on"); P.power = 0; plCtlState(S.room); P.dirty = true; plLoop(); };
    }
  }

  function poolResult(r) {
    const st = r.state, res = r.result || {};
    const won = st.winner === r.seat;
    // sabab: "eight" — g'olib 8 ni to'g'ri tushirdi; boshqalari — yutqazgan o'yinchining xatosi
    let why;
    if (st.reason === "resign") {
      const iRes = st.resigned === r.seat;
      why = iRes ? (res.timeout ? T("t_timeout_you") : T("you_resigned")) : (res.timeout ? T("t_timeout_opp") : T("opp_resigned"));
    } else if (st.reason === "rus8") why = T(won ? "pl_r_rus8_you" : "pl_r_rus8_opp");
    else if (st.reason === "eight") why = T(won ? "pl_r_eight_you" : "pl_r_eight_opp");
    else why = T(`pl_r_${st.reason}_${won ? "opp" : "you"}`);
    const delta = balRes(r);
    const pot = (seat) => { if (st.rules && st.rules.kind === "rus") return (st.scores || [0, 0])[seat]; const g = st.groups[seat]; if (!g) return 0; const nums = g === "solid" ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15]; return nums.filter((n) => !st.balls[String(n)]).length; };
    return `<div class="overlay"><div class="card"><div class="emoji">${won ? "🏆" : "😔"}</div><h2>${won ? T("dm_win") : T("dm_lose")}</h2>
      <div class="muted">${why}</div>
      <div class="num" style="font-size:28px;font-weight:800;margin-top:8px">${pot(r.seat)} : ${pot(1 - r.seat)}</div>
      <div class="small muted">${T("pl_potted_lbl")} · ${T("pl_shots", { n: st.shot_no })}</div>
      ${delta}
      ${endBtns(r, endLink("share-res", T("dm_share")) + endLink("look", T("pl_look")))}</div></div>`;
  }

  function plShare(r) {
    const won = r.state.winner === r.seat;
    const link = S.botUsername ? `https://t.me/${S.botUsername}` : location.origin;
    const text = T(won ? "pl_share_win" : "pl_share_lose");
    const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`;
    if (tg && tg.openTelegramLink) tg.openTelegramLink(url); else window.open(url, "_blank");
  }
  if (/[?&]dev=/.test(location.search)) window.__fxFan = fxFan;
  if (/[?&]dev=/.test(location.search)) window.__plDbg = () => ({ anim: !!(S.pl && S.pl.anim), waiting: S.pl && S.pl.waiting, raf: S.plRaf, mine: S.room && plMine(S.room), bih: S.room && S.room.state && S.room.state.ball_in_hand, cue: S.room && S.room.state && S.room.state.balls["0"] });
  window.addEventListener("resize", () => { if (S.room && S.room.game === "pool" && S.tab !== "x") { clearTimeout(S.plRsz); S.plRsz = setTimeout(() => { if (S.room && S.room.game === "pool") renderPool(); }, 150); } });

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
    if (prev && prev.status !== "finished" && room.status === "finished" && !room.watching) {
      const won = st && st.winners.includes(room.seat);
      sfx(won ? "kwin" : "klose");
      try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred(won ? "success" : "error"); } catch (e) {}
    }
    render();
  }

  function renderK108() {
    const r = S.room;
    if (r.status === "waiting") return renderBura();
    const st = r.state;
    const online = new Set(r.online || []);
    const me = r.seat ?? -1; // tomoshabin: -1, hamma o'yinchi yuqorida ko'rinadi
    const n = st.hand_counts.length;
    const myTurn = r.status === "playing" && st.turn === me;
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">108 <span class="muted small">· ${r.vs_bot ? T("vs_bot_short") : T("f_" + r.fmt)}</span></div>
        <div class="small muted">${r.code}</div></div>
      ${topShare(r, r.status !== "finished")}${soundBtn()}</div>`;

    const score = `<div class="score-board wrap">${Array.from({ length: n }, (_, seat) => {
      const sc = st.scores[seat];
      const pct = Math.min(100, Math.round((sc / 108) * 100));
      const out = !st.alive[seat];
      return `<div class="sb ${seat === me ? "mine" : ""} ${out ? "out" : ""}"><div class="sb-name">${esc(seatName(r, seat))}</div>
        <div class="sb-num">${sc}<span class="muted small">/108</span></div><div class="bar ${pct > 80 ? "hot" : ""}"><i style="width:${pct}%"></i></div></div>`;
    }).join("")}</div>`;

    const others = [];
    for (let i = 1; i < (me < 0 ? n + 1 : n); i++) others.push((me + i) % n);
    const opp = `<div class="opp-row">${others.map((seat) => {
      const p = seatPlayer(r, seat) || {};
      const turn = r.status === "playing" && st.turn === seat;
      const out = !st.alive[seat] || !st.in_round[seat];
      return `<div class="opp ${turn ? "turn" : ""} ${out ? "out" : ""}" data-seat="${seat}">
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
    // o'yinchi kartani o'zi tanlaydi: mos/nomos kartalar belgilanmaydi
    if (!myTurn || (S.kSel && !st.hand.includes(S.kSel))) S.kSel = null;
    const hand = `<div class="hand k ${myTurn ? "active" : ""}">${st.hand.map((c) =>
      cardHtml(c, S.kSel === c ? "sel" : "", `data-card="${c}"`)).join("")}</div>`;

    let actions = "";
    if (myTurn) {
      if (S.suitPick) {
        actions = `<div class="suit-pick"><div class="small muted" style="width:100%;text-align:center">${T("choose_suit")}</div>
          ${["S", "H", "D", "C"].map((su) => `<button class="btn secondary suit-btn ${red(su)}" data-suit="${su}">${SUIT[su]}</button>`).join("")}</div>`;
      } else if (st.phase === "penalty") {
        actions = `<div class="kact"><button class="kbtn play ${S.kSel ? "" : "off"}" data-k="kplay">${T("k_play")}</button>
          <button class="kbtn lift" data-k="take">${T("act_take", { n: st.pending.count })}</button></div>`;
      } else if (st.drawn) {
        actions = `<div class="kact"><button class="kbtn play ${S.kSel ? "" : "off"}" data-k="kplay">${T("k_play")}</button>
          <button class="kbtn pass" data-k="pass">${T("act_pass")}</button></div>`;
      } else {
        actions = `<div class="kact"><button class="kbtn play ${S.kSel ? "" : "off"}" data-k="kplay">${T("k_play")}</button>
          ${st.can_draw ? `<button class="kbtn lift" data-k="draw">${T("k_lift")}</button>` : ""}</div>`;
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
      S.suitPick = null; S.kSel = null; haptic("medium");
    };
    $("#back").onclick = goBack;
    $("#share") && ($("#share").onclick = shareRoom);
    fxCards(r, "k108");
    view.querySelectorAll("[data-card]").forEach((el) => (el.onclick = () => {
      if (!myTurn) return;
      const c = el.dataset.card;
      S.kSel = S.kSel === c ? null : c; S.suitPick = null; haptic("light");
      renderK108();
    }));
    view.querySelectorAll("[data-suit]").forEach((b) => (b.onclick = () => send("play", S.suitPick, b.dataset.suit)));
    view.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.k;
      if (k !== "kplay") return send(k);
      const c = S.kSel;
      if (!c) { toast(T("k_pick_first")); haptic("rigid"); return; }
      if (!playable.has(c)) { toast(T("k_cant_play")); haptic("rigid"); return; }
      if (c[0] === "Q" && !st.pending) { S.suitPick = c; renderK108(); return; }
      send("play", c);
    }));
    const rs = $("#resign");
    if (rs) rs.onclick = () => {
      const doIt = (ok) => ok && S.ws && S.ws.send(JSON.stringify({ type: "resign" }));
      if (tg && tg.showConfirm) tg.showConfirm(T("resign_q"), doIt); else doIt(confirm(T("resign_q")));
    };
    const rok = $("#round-ok");
    if (rok) rok.onclick = () => { S.roundModal = null; renderK108(); };
    const rstop = $("#round-stop");
    if (rstop) rstop.onclick = () => { if (rs) rs.onclick(); };
    bindEnd(r);
    flexUi(r);
  }

  function kPts(c, rules) {
    const v = { 6: 6, 7: 7, 8: 8, 9: 9, T: 10, J: 2, Q: 3, K: 4, A: 11 }[c[0]];
    if (c[0] === "9" && rules.nine_zero) return 0;
    if (rules.only_high && "6789".includes(c[0])) return 0;
    return v;
  }

  // oyna qayta chizilganda animatsiya qaytadan ishlamasin (qimirlab ketmasin)
  function kModalStill(key) { const seen = S._kModal === key; S._kModal = key; return seen ? " still" : ""; }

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
    const still = kModalStill("r" + r.code + lr.round);
    return `<div class="overlay${still}"><div class="card"><div class="emoji">🃏</div><h2>${T("round_res", { n: lr.round })}</h2>
      <div style="margin-top:10px">${rows}</div>${lr.reset ? `<div class="small muted" style="margin-top:10px">${T("fx_reset")}</div>` : ""}
      <div class="stack" style="margin-top:16px"><button class="btn" id="round-ok">▶&nbsp; ${T("rm_btn")}</button><button class="btn secondary" id="round-stop">✕&nbsp; ${T("end_exit")}</button></div></div></div>`;
  }

  function k108Result(r) {
    const st = r.state;
    const res = r.result || {};
    const won = (res.winners || st.winners || []).includes(r.seat);
    let sub = "";
    if (res.resigned != null && String(res.resigned) === String(r.seat)) sub = ((r.result || {}).timeout ? T("t_timeout_you") : T("you_resigned"));
    const delta = balRes(r);
    const table = st.scores.map((sc, seat) => `<div class="res-row ${seat === r.seat ? "mine" : ""} ${(res.winners || []).includes(seat) ? "win" : ""}"><span class="grow" style="text-align:left">${(res.winners || []).includes(seat) ? "🏆 " : ""}${esc(seatName(r, seat))}</span>
      <b>${sc}</b></div>`).join("");
    const still = kModalStill("f" + r.code);
    return `<div class="overlay${still}"><div class="card res ${won ? "won" : "lost"}"><div class="emoji">${won ? "🏆" : "😔"}</div><h2>${won ? T("you_won") : T("you_lost")}</h2>
      <div class="muted">${sub}</div>${delta}
      <div class="res-div"><i>✦</i></div>
      <div class="res-table">${table}</div>
      ${endBtns(r)}</div></div>`;
  }

  // ---------------- Shaxmat ----------------
  const TCS = ["5+0", "10+0", "30+0"]; // do'st bilan; bot bilan vaqtsiz
  const SH_TIMES = ["5", "10", "30"]; // shashka do'st bilan: daqiqa (bot bilan vaqtsiz)
  const CFILES = "abcdefgh";
  const csq = (i) => CFILES[i % 8] + (8 - Math.floor(i / 8));
  const cidx = (n) => (8 - +n[1]) * 8 + CFILES.indexOf(n[0]);
  const isWhite = (p) => p !== "." && p === p.toUpperCase();
  const CH_PCS = ["cburnett", "fantasy", "celtic", "spatial", "chessnut", "rhosgfx"];
  const chPcSrc = (set, col, t) => `/static/pieces/${set === "cburnett" ? "" : set + "/"}${col}${t}.svg`;
  const chPc = (col, t) => chPcSrc(S.cPcs, col, t);
  // dona rasmlarini oldindan yuklab qo'yish: o'yin ochilganda yarim-bo'sh taxta ko'rinmasin
  const chPre = {};
  function chPreload(set) {
    if (chPre[set]) return; chPre[set] = [];
    for (const c of ["w", "b"]) for (const t of "KQRBNP") { const im = new Image(); im.src = chPcSrc(set, c, t); chPre[set].push(im); }
  }
  const pieceImg = (p) => chPc(isWhite(p) ? "w" : "b", p.toUpperCase());
  const cpMini = (x) => `<i class="cpmini"><span><img src="${chPcSrc(x, "w", "N")}" alt=""></span><span><img src="${chPcSrc(x, "b", "N")}" alt=""></span></i>`;
  // yaratish ekrani: taxta va donalarni tanlash oynasi
  function openChStyle(onClose) {
    const old = document.getElementById("sh-style-sheet"); if (old) old.remove();
    shPreload();
    const el = document.createElement("div");
    el.className = "overlay shstyle"; el.id = "sh-style-sheet";
    el.innerHTML = `<div class="card"><h2>${T("c_style")}</h2>
      <div class="shs-t">${T("s_board")}</div>${boardPicks()}
      <div class="shs-t">${T("c_pieces")}</div>${chPcsPicks()}
      <button class="btn" id="shs-done" style="margin-top:18px">${T("ready")}</button></div>`;
    document.body.appendChild(el);
    bindPicks(el); bindChessPcs(el);
    const close = () => { el.remove(); onClose && onClose(); };
    el.querySelector("#shs-done").onclick = close;
    el.onclick = (e) => { if (e.target === el) close(); };
    haptic();
  }
  function chPcsPicks() {
    return `<div class="bpicks" id="set-cpcs">${CH_PCS.map((x) => `<button data-v="${x}" class="bpick ${S.cPcs === x ? "on" : ""}">${cpMini(x)}<span>${T("cp_" + x)}</span></button>`).join("")}</div>`;
  }
  function bindChessPcs(root) {
    root.querySelectorAll("#set-cpcs button").forEach((b) => (b.onclick = () => {
      S.cPcs = b.dataset.v; localStorage.setItem("cpcs", S.cPcs); chPreload(S.cPcs);
      root.querySelectorAll("#set-cpcs button").forEach((x) => x.classList.toggle("on", x.dataset.v === S.cPcs));
      haptic();
    }));
  }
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
    if (r) {
      document.querySelectorAll("[data-away]").forEach((el) => { el.textContent = T("sh_opp_left", { s: Math.max(0, Math.ceil((+el.dataset.away - Date.now()) / 1000)) }); });
    }
    if (!r || (r.game !== "chess" && r.game !== "shashka" && r.game !== "sea" && r.game !== "narda") || !r.state || !r.state.clock) return;
    document.querySelectorAll("[data-clock]").forEach((el) => {
      const col = el.dataset.clock, left = clockLeft(r.state, col);
      el.textContent = fmtClock(left);
      el.classList.toggle("low", left < 20000);
    });
  }

  function sanHtml(san, color) {
    const m = san.match(/^([KQRBN])(.*)$/);
    let out = m ? `<img class="fig" src="${chPc(color, m[1])}" alt="${m[1]}">${esc(m[2])}` : esc(san);
    out = out.replace(/=([QRBN])/, (_, q) => `=<img class="fig" src="${chPc(color, q)}" alt="${q}">`);
    return out;
  }

  // natija oynasi darrov chiqmaydi: avval taxtada nima bo'lgani ko'rinadi (mot, pat). Taxtaga bosilsa kutilmaydi.
  function chessEnd(room, ms) {
    const e = S.cEnd = { code: room.code, done: false };
    e.go = () => {
      clearTimeout(e.t);
      if (e.done || S.cEnd !== e) return;
      e.done = true;
      if (!S.room || S.room.code !== e.code) return;
      const w = room.state.winner;
      sfx(w === "draw" ? "draw" : w === room.you ? "win" : "lose");
      renderChess();
    };
    e.t = setTimeout(e.go, ms);
  }
  // sq katagiga shu rangdagi qaysi donalar hujum qilyapti
  function chessAttackers(b, sq, white) {
    const R = sq >> 3, C = sq % 8, out = [];
    const at = (r, c) => (r < 0 || c < 0 || r > 7 || c > 7 ? null : b[r * 8 + c]);
    const is = (p, k) => p && p !== "." && isWhite(p) === white && k.includes(p.toLowerCase());
    const ray = (dr, dc, k) => { for (let i = 1; i < 8; i++) { const p = at(R + dr * i, C + dc * i); if (p === null) return; if (p !== ".") { if (is(p, k) || (i === 1 && is(p, "k"))) out.push((R + dr * i) * 8 + C + dc * i); return; } } };
    [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([a, c]) => ray(a, c, "rq"));
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => ray(a, c, "bq"));
    [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]].forEach(([a, c]) => { if (is(at(R + a, C + c), "n")) out.push((R + a) * 8 + C + c); });
    [-1, 1].forEach((c) => { const y = R + (white ? 1 : -1); if (is(at(y, C + c), "p")) out.push(y * 8 + C + c); });
    return out;
  }
  // mot tafsiloti: shoh, shoh bergan donalar va shoh qocha olmaydigan kataklar
  function chessMateInfo(st) {
    const white = st.winner === "b", b = [...st.board], k = b.indexOf(white ? "K" : "k");
    if (k < 0) return null;
    const by = chessAttackers(b, k, !white), shut = [];
    const guard = []; // shoh yonidagi hujumchini himoya qilayotgan dona: [himoyachi, hujumchi]
    const free = b.slice(); free[k] = "."; // shoh o'z orqasini to'sib turmasin
    for (let r = -1; r < 2; r++) for (let c = -1; c < 2; c++) {
      const y = (k >> 3) + r, x = k % 8 + c, i = y * 8 + x;
      if ((!r && !c) || y < 0 || x < 0 || y > 7 || x > 7 || (b[i] !== "." && isWhite(b[i]) === white)) continue;
      const f = free.slice(); f[i] = ".";
      const g = chessAttackers(f, i, !white);
      if (g.length) { shut.push(i); if (by.includes(i)) guard.push([g[0], i]); }
    }
    return { k, by, shut, guard };
  }
  function chessMateText(st) {
    const m = chessMateInfo(st);
    if (!m || !m.by.length) return "";
    const nm = m.by.map((i) => { const p = st.board[i].toLowerCase(); return T(p === "b" ? "c_b2" : "c_" + p); }).join(" + ");
    return T(st.winner === S.room.you ? "c_mate_by_win" : "c_mate_by", { p: nm });
  }
  // taxta ustiga chizma: hujum o'qi, shoh atrofi, yopiq kataklar (X)
  function chessMateDraw(st) {
    const m = chessMateInfo(st), wrap = view.querySelector(".cboard-wrap");
    if (!m || !wrap) return;
    const W = wrap.getBoundingClientRect(), mid = (i) => { const q = CH_SQ(i).getBoundingClientRect(); return [q.left - W.left + q.width / 2, q.top - W.top + q.height / 2, q.width]; };
    const el = S.cMateAt ? performance.now() - S.cMateAt : 1e5, d = (ms) => `style="animation-delay:${Math.round(ms - el)}ms"`;
    const [kx, ky, q] = mid(m.k);
    let s = `<circle class="cm-k" ${d(350)} cx="${kx}" cy="${ky}" r="${q * .54}"/>`;
    m.by.forEach((i) => {
      const [x, y] = mid(i), L = Math.hypot(kx - x, ky - y), ux = (kx - x) / L, uy = (ky - y) / L;
      const ex = kx - ux * q * .5, ey = ky - uy * q * .5, bx = ex - ux * q * .34, by = ey - uy * q * .34, h = q * .24;
      s += `<g class="cm-a" ${d(700)}><circle cx="${x}" cy="${y}" r="${q * .47}"/><path d="M${x + ux * q * .47} ${y + uy * q * .47}L${bx} ${by}"/><path class="h" d="M${ex} ${ey}L${bx - uy * h} ${by + ux * h}L${bx + uy * h} ${by - ux * h}Z"/></g>`;
    });
    m.guard.forEach(([g, i]) => { const [x, y] = mid(g), [x2, y2] = mid(i), L = Math.hypot(x2 - x, y2 - y), u = q * .47 / L; s += `<g class="cm-g" ${d(1300)}><circle cx="${x}" cy="${y}" r="${q * .47}"/><path d="M${x + (x2 - x) * u} ${y + (y2 - y) * u}L${x2 - (x2 - x) * u} ${y2 - (y2 - y) * u}"/></g>`; });
    m.shut.forEach((i, n) => {
      if (m.by.includes(i)) return;
      const [x, y] = mid(i), z = q * .17;
      s += `<g class="cm-x" ${d(1300 + n * 130)}><circle cx="${x}" cy="${y}" r="${q * .3}"/><path d="M${x - z} ${y - z}L${x + z} ${y + z}M${x + z} ${y - z}L${x - z} ${y + z}"/></g>`;
    });
    wrap.insertAdjacentHTML("beforeend", `<svg class="cm-svg" viewBox="0 0 ${W.width} ${W.height}" aria-hidden="true">${s}</svg>`);
  }
  // oxirgi yurishni qayta ko'rsatish: bir yurish orqaga, keyin mot
  function chessMateReplay() {
    const r = S.room, st = r.state, code = r.code;
    S.cHideResult = true; S.cView = st.boards.length - 2; renderChess();
    setTimeout(() => {
      if (!S.room || S.room.code !== code || S.cView !== st.boards.length - 2) return;
      S.cView = null; S.cAnim = st.ucis[st.ucis.length - 1]; S.cMateFx = null; S.cMateAt = performance.now();
      sfx("c_mate"); Hap.impact("heavy"); renderChess();
    }, 900);
  }

  function onChessUpdate(room) {
    const prev = S.room && S.room.code === room.code ? S.room : null;
    const pst = prev && prev.state;
    const st = room.state;
    const firstOpen = !prev;
    S.room = room;
    rematchNews(prev, room);
    S.cPending = null;
    if (st && (!pst || pst.move_count !== st.move_count)) {
      S.cSel = null; S.cView = null; S.promo = null;
      if (pst && st.move_count > pst.move_count) {
        const last = st.ucis[st.ucis.length - 1];
        const san = st.sans[st.sans.length - 1] || "";
        const pieces = (b) => b.replace(/\./g, "").length;
        const capture = pieces(st.boards[st.boards.length - 1]) < pieces(st.boards[st.boards.length - 2]);
        if (S.cDragged !== last && S.cMine !== last) S.cAnim = last; // o'z yurishim allaqachon ko'rsatilgan
        if (S.cMine === last && /[+#]/.test(san)) sfx(/#/.test(san) ? "c_mate" : "c_check");
        if (S.cMine !== last) {
          if (/[+#]/.test(san)) { sfx(/#/.test(san) ? "c_mate" : "c_check"); haptic("heavy"); }
          else if (capture) { sfx("c_cap"); haptic("medium"); }
          else { sfx("c_move"); haptic(); }
        }
      }
      S.cDragged = null; S.cMine = null;
    }
    if (st && pst && st.draw_note && JSON.stringify(pst.draw_note) !== JSON.stringify(st.draw_note) && st.draw_note.declined_by !== room.you) toast(T("c_draw_declined"));
    if (st && pst && st.draw_offer && st.draw_offer !== room.you && pst.draw_offer !== st.draw_offer) { sfx("notify"); haptic("medium"); }
    if (prev && prev.status !== "finished" && room.status === "finished") {
      S.cHideResult = false;
      const won = st && st.winner === room.you;
      if (st.reason === "mate") S.cMateAt = performance.now();
      chessEnd(room, { mate: 4200, stalemate: 2400 }[st.reason] || 700);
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
    sfx(capture ? "c_cap" : "c_move"); haptic();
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
    return `<div class="player-bar c-bar ${turn ? "turn" : ""}" data-ch="${color}">${avatarHtml(p.name, p.photo_url, "", p.is_bot)}
      <div class="grow"><div class="pname">${isMe ? T("you") : esc(p.name)}${!p.is_bot && !isMe && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div>
        <div class="capt">${caps.map((c) => `<img src="${pieceImg(c)}" alt="">`).join("")}${adv > 0 ? `<b>+${adv}</b>` : ""}</div></div>
      ${st.clock ? `<div class="clock ${st.clock.running === color && !S.cPending ? "run" : ""} ${left < 20000 ? "low" : ""}" data-clock="${color}">${fmtClock(left)}</div>` : ""}</div>`;
  }

  function chessWaiting(r, head) {
    view.innerHTML = head + `<div class="card waiting-box">
      <div class="c-wait-kings"><img src="${chPc("w", "K")}"><img src="${chPc("b", "K")}"></div>
      <h2 style="margin:6px 0">${T("wait_opponent")}</h2>
      <div class="muted">${T("share_code")}</div>
      <div class="big-code">${r.code}</div>
      <div class="muted small" style="margin:-6px 0 14px">${T("tc_" + (r.rules.time || "none"))}</div>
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
    if (st.reason === "abandon") return T("sh_abandon");
    if (st.reason === "resign" && res.left) return T(res.resigned === r.you ? "sh_left_you" : "sh_left_opp");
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
  function renderChess() {
    const r = S.room, st = r.state;
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">${T("g_chess")} <span class="muted small">· ${r.vs_bot ? T("vs_bot_short") + " · " + T(r.level) : T("tc_" + (r.rules.time || "none"))}</span></div>
        <div class="small muted">${r.code}${r.vs_bot && r.rules.time !== "none" ? " · " + T("tc_" + r.rules.time) : ""}</div></div>
      ${topShare(r, r.status !== "finished")}${soundBtn()}</div>`;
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

    const mateSq = r.status === "finished" && st.reason === "mate" && live && (st.winner === "w" || st.winner === "b") ? board.indexOf(st.winner === "w" ? "k" : "K") : -1;
    let cells = "";
    for (let i = 0; i < 64; i++) {
      const idx = flip ? 63 - i : i;
      const row = Math.floor(idx / 8), col = idx % 8;
      const light = (row + col) % 2 === 0;
      const p = board[idx];
      const cls = ["sq", light ? "l" : "d"];
      if (idx === mateSq) cls.push("mate");
      if (lastSq.has(idx)) cls.push("last");
      if (idx === sel) cls.push("sel");
      if (idx === checkSq) cls.push("check");
      if (targets.has(idx)) cls.push(p !== "." || (board[sel] || "").toLowerCase() === "p" && col !== sel % 8 ? "cap" : "dot");
      const coordR = i % 8 === 0 ? `<i class="co r">${8 - row}</i>` : "";
      const coordF = i >= 56 ? `<i class="co f">${CFILES[col]}</i>` : "";
      cells += `<div class="${cls.join(" ")}" data-i="${idx}" style="--tx:${((idx + 1) * 7) % 100}%;--ty:${((idx + 1) * 13) % 100}%">${coordR}${coordF}${p !== "." ? `<img class="pz" src="${pieceImg(p)}" alt="" draggable="false">` : ""}</div>`;
    }

    // holat qatori
    let status = "";
    if (r.status === "playing") {
      if (!live) status = `${T("c_hist", { n: ply })} <button class="link-btn" id="to-live">${T("c_live")}</button>`;
      else if (S.cPending) status = T("c_opp_think", { name: esc(opp ? opp.name : "") });
      else if (st.turn === you) status = `<span class="${st.check ? "warn-t" : ""}">${T(st.check ? "c_you_check" : "turn_you")}</span>`;
      else status = T("c_opp_think", { name: esc(opp ? opp.name : "") });
      const away = awayPill(r, opp);
      if (away) status = live ? away : status + away; // raqib yo'q: "o'ylayapti" o'rniga qaytish vaqti
    } else if (r.status === "finished") {
      status = live && st.reason === "mate" ? `<span class="cm-pill"><b>${T("c_mate_word")}</b>${chessMateText(st)}</span>` : live && st.reason === "stalemate" ? `<span class="sh-pill must">${chessReason(r)}</span>` : live ? `<b>${chessTitle(r)[1]}</b>` : `${T("c_hist", { n: ply })} <button class="link-btn" id="to-live">${T("c_live")}</button>`;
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
        ${["q", "r", "b", "n"].map((q) => `<button data-q="${q}"><img src="${chPc(col, q.toUpperCase())}"><span>${T(q === "b" ? "c_b2" : "c_" + q)}</span></button>`).join("")}
        </div><button class="btn secondary" id="promo-x" style="margin-top:14px">${T("back")}</button></div></div>`;
    }

    let result = "";
    if (r.status === "finished" && (!S.cEnd || S.cEnd.code !== r.code || S.cEnd.done)) {
      const [emoji, title] = chessTitle(r), delta = balRes(r), mate = st.reason === "mate";
      const how = mate ? endLink("c-how", T("c_how")) : "";
      const body = `<div class="muted">${mate && chessMateText(st) ? T("c_mate_word") + " " + chessMateText(st) : chessReason(r)}</div>${delta}`;
      if (!S.cHideResult) {
        result = `<div class="overlay"><div class="card"><div class="emoji">${emoji}</div><h2>${title}</h2>${body}
          <div class="muted small" style="margin-top:6px">${T("c_moves_n", { n: Math.ceil(st.move_count / 2) })}</div>
          ${endBtns(r, how + endLink("c-view", T("c_view")))}</div></div>`;
      } else {
        result = `<div class="card c-final"><div class="row"><span style="font-size:30px">${emoji}</span><div class="grow"><b>${title}</b>${body}</div></div>
          ${endBtns(r, how)}</div>`;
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

    // yurish animatsiyasi va effektlar
    if (S.cAnim && live) {
      const a = S.cAnim; S.cAnim = null;
      try { chessMoveFx(a, S.cPending ? st.boards[total] : ply > 0 ? st.boards[ply - 1] : null); } catch (e) { dwarn("chessFx", e); }
    }
    // yuklanmay qolgan dona rasmlari bo'lsa, bir marta qayta so'raladi
    setTimeout(() => {
      view.querySelectorAll("#cboard .pz").forEach((im) => {
        if (im.complete && im.naturalWidth === 0 && !im.dataset.retry) { im.dataset.retry = "1"; im.src = im.getAttribute("src").split("?")[0] + "?r=" + Date.now(); }
      });
    }, 1800);
    if (mateSq >= 0 && S.cMateFx !== r.code) { S.cMateFx = r.code; try { chessMateFx(mateSq); } catch (e) { dwarn("mateFx", e); } }

    if (mateSq >= 0) { try { chessMateDraw(st); } catch (e) { dwarn("mateDraw", e); } }
    if (S.cEnd && S.cEnd.code === r.code && !S.cEnd.done) $("#cboard").onclick = () => { if (S.cEnd && performance.now() - (S.cMateAt || 0) > 900) S.cEnd.go(); };

    // soat
    clearInterval(S.clockTimer); S.clockTimer = null;
    if ((st.clock && st.clock.running) || (r.status === "playing" && S.shAway && S.shAway.code === r.code)) S.clockTimer = setInterval(tickClocks, 200);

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
    const ch = $("#c-how"); if (ch) ch.onclick = chessMateReplay;
    const cv = $("#c-view"); if (cv) cv.onclick = () => { S.cHideResult = true; renderChess(); };
    bindEnd(r);

    bindChessBoard(board, moves, you);
  }

  // ---------------- Dengiz jangi (8x8) ----------------
  // S.sea: shu xonaning ekran holati. view - ekrandagi holat (o'q uchib borguncha server holatidan bir qadam orqada turadi).
  const SEA_N = 8, SEA_FLY = 460;
  const seaImg = (n, x = S.shp) => `/static/sea/${x === "color" ? "ship" : x}${n}.webp?v=1`;
  const SEA_SND = { fire: "sea_fire", miss: "sea_miss", hit: "sea_hit", sunk: "sea_sunk" };
  let seaPre = {}; // havola saqlanadi (iOS yuklashni bekor qilmasin)
  // yuklanmay qolsa 3 martagacha qayta so'raladi, ekrandagi bo'sh rasm ham yangilanadi
  function seaLoad(u, n = 0) {
    if (seaPre[u] && !n) return;
    const im = seaPre[u] = new Image();
    im.onerror = () => { if (n < 3) setTimeout(() => seaLoad(u, n + 1), 1200 * (n + 1)); };
    if (n) im.onload = () => document.querySelectorAll(`img[src="${u}"]`).forEach((e) => { if (!e.naturalWidth) e.src = u; });
    im.src = u;
  }
  // tanlash oynasidagi namunalar bitta kichik faylda: bosh sahifada yuklanadi, oyna ochilganda tayyor turadi
  const seaThumbs = () => seaLoad("/static/sea/thumbs.webp?v=1");
  function seaPreload() {
    [S.wtr === "bright" ? "water.jpg" : `w_${S.wtr}.jpg`].map((u) => `/static/sea/${u}?v=1`).concat([1, 2, 3, 4].map((n) => seaImg(n))).forEach((u) => seaLoad(u));
    if (S.sound && audioCtx) Object.values(SEA_SND).forEach((n) => { if (!sampleSt[n]) fetchSample(audioCtx, n); });
  }
  function seaSfx(k) {
    if (!S.sound || document.hidden) return;
    try { const a = actx(); seaPreload(); play(a, SEA_SND[k], a.currentTime + 0.005, k === "fire" ? 0.4 : 0.6); } catch (e) { dwarn("seaSfx", e); }
  }
  // kema: {n, r, c, v} - uzunligi, yuqori-chap katagi, tik turganmi
  const seaCells = (s) => Array.from({ length: s.n }, (_, i) => (s.r + (s.v ? i : 0)) * SEA_N + s.c + (s.v ? 0 : i));
  const seaShip = (cells) => ({ n: cells.length, r: Math.floor(cells[0] / SEA_N), c: cells[0] % SEA_N, v: cells.length > 1 && cells[1] - cells[0] === SEA_N });
  function seaFits(fleet, s, skip) {
    if (s.r < 0 || s.c < 0 || s.r + (s.v ? s.n : 1) > SEA_N || s.c + (s.v ? 1 : s.n) > SEA_N) return false;
    return fleet.every((o, i) => i === skip || s.r > o.r + (o.v ? o.n : 1) || o.r > s.r + (s.v ? s.n : 1) || s.c > o.c + (o.v ? 1 : o.n) || o.c > s.c + (s.v ? 1 : s.n));
  }
  function seaRandom(sizes) {
    for (;;) {
      const out = [];
      for (const n of sizes) {
        const free = [];
        for (let r = 0; r < SEA_N; r++) for (let c = 0; c < SEA_N; c++) for (const v of n > 1 ? [false, true] : [false]) { const s = { n, r, c, v }; if (seaFits(out, s, -1)) free.push(s); }
        if (!free.length) break;
        out.push(free[Math.floor(Math.random() * free.length)]);
      }
      if (out.length === sizes.length) return out;
    }
  }
  // eng yaqin bo'sh joy (d katakdan uzoq bo'lmagan)
  function seaNear(fleet, s, skip, d) {
    let best = null, bd = d + 1e-6;
    for (let r = 0; r < SEA_N; r++) for (let c = 0; c < SEA_N; c++) {
      const q = Math.hypot(r - s.r, c - s.c);
      if (q < bd && seaFits(fleet, { ...s, r, c }, skip)) { bd = q; best = { ...s, r, c }; }
    }
    return best;
  }
  const seaShipHtml = (s, i, cls = "") => `<div class="s-ship ${s.v ? "v" : ""} ${cls}" data-s="${i}" style="--n:${s.n};left:${s.c * 12.5}%;top:${s.r * 12.5}%"><img src="${seaImg(s.n)}" alt="" draggable="false"></div>`;
  const SEA_FIRE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff4a2e" d="M12 1.6c1.2 3.2 5.9 5 6.6 10.6.5 5-2.7 9.4-6.8 9.6-4.3.2-7.6-3.600-7.2-8.400.3-3 2-4.600 3-6.800.9 1 1.300 2 1.400 3C10.900 7.600 12 5 12 1.600z"/><path fill="#ffb32e" d="M12.300 8.600c.7 2.200 3.400 3.500 3.500 7 .1 2.700-1.700 4.700-3.900 4.700-2.300 0-4-1.900-3.800-4.300.1-1.700 1.100-2.600 1.700-3.800.5.5.8 1.100.9 1.700.9-1.300 1.500-3 1.600-5.300z"/><path fill="#fff3c4" d="M12.100 14.200c.4 1.200 1.700 1.900 1.700 3.500 0 1.300-.8 2.200-1.800 2.200s-1.900-.9-1.800-2.100c.1-1.300 1.300-1.900 1.900-3.600z"/></svg>`;
  // bitta dengiz ichi: kemalar va belgilar. foe - raqib dengizi
  function seaLayers(st, seat, foe) {
    const sunk = st.sunk[seat], sunkKey = new Set(sunk.map((c) => c[0]));
    const alive = (st.ships[seat] || []).filter((c) => !sunkKey.has(c[0]));
    const ships = sunk.map((c, i) => seaShipHtml(seaShip(c), i, "sunk")).join("") + alive.map((c, i) => seaShipHtml(seaShip(c), i, foe ? "found" : "")).join("");
    const last = st.last && st.last.seat !== seat ? st.last.cell : -1;
    let marks = "";
    [...st.grid[seat]].forEach((ch, i) => {
      if (ch === ".") return;
      const k = { o: "miss", x: "hit", "#": "dead", "~": "auto" }[ch];
      marks += `<i class="s-m ${k}${i === last ? " last" : ""}" style="left:${(i % SEA_N) * 12.5}%;top:${Math.floor(i / SEA_N) * 12.5}%">${ch === "x" || ch === "#" ? SEA_FIRE : ""}</i>`;
    });
    return { ships, marks };
  }
  // qolgan kemalar qatori
  function seaFleetHtml(st, seat) {
    const left = st.fleet.slice();
    st.sunk[seat].forEach((c) => left.splice(left.indexOf(c.length), 1));
    return `<div class="s-fleet">${[...new Set(st.fleet)].map((n) => {
      const all = st.fleet.filter((x) => x === n).length, ok = left.filter((x) => x === n).length;
      return Array.from({ length: all }, (_, i) => `<img class="${i < ok ? "" : "x"}" style="--n:${n}" src="${seaImg(n)}" alt="">`).join("");
    }).join("")}</div>`;
  }

  function seaState(room) {
    if (!S.sea || S.sea.code !== room.code) S.sea = { code: room.code, view: room.state, fleet: null, sent: false, mine: null, fly: null, hideRes: false, resAt: 0 };
    return S.sea;
  }
  function onSeaUpdate(room) {
    const prev = S.room && S.room.code === room.code ? S.room : null;
    const z = seaState(room), st = room.state;
    if (z.fly) seaLand(true); // oldingi o'q hali uchayotgan bo'lsa, darrov yakunlanadi
    S.room = room; S.clockAt = performance.now();
    if (prev) {
      const meP = room.players.find((p) => p.color === room.you);
    }
    rematchNews(prev, room);
    const old = z.view;
    const ended = prev && prev.status === "playing" && room.status === "finished";
    if (ended) z.resAt = Infinity; // natija oynasi oxirgi portlashdan keyin chiqadi
    if (prev && st && old && st.last && st.move_count === old.move_count + 1) {
      const own = st.last.seat === room.seat;
      const wait = own && z.mine && z.mine.cell === st.last.cell ? Math.max(0, z.mine.at + SEA_FLY - Date.now()) : SEA_FLY;
      if (!(own && z.mine)) seaMissile(st.last.cell, own);
      z.fly = { ended, t: setTimeout(() => seaLand(), wait) };
      return render();
    }
    z.mine = null; z.view = st;
    if (old && st && old.phase === "place" && st.phase === "play") { sfx("notify"); Hap.impact("medium"); }
    if (ended) seaEnd(350);
    render();
  }
  function seaLand(quick) {
    const z = S.sea, r = S.room;
    if (!z || !z.fly || !r || r.code !== z.code) return;
    const { ended, t } = z.fly; clearTimeout(t);
    z.fly = null; z.mine = null; z.view = r.state;
    const l = r.state.last;
    if (r.game !== "sea") return;
    if (!quick) { renderSea(); seaFx(l, l.seat === r.seat); }
    seaSfx(l.res);
    Hap.impact(l.res === "miss" ? "light" : l.res === "hit" ? "medium" : "heavy");
    if (ended) seaEnd(l.res === "sunk" ? 1500 : 500);
  }
  function seaEnd(ms) {
    const z = S.sea, code = z.code; z.resAt = Date.now() + ms;
    setTimeout(() => {
      if (!S.room || S.room.code !== code) return;
      const res = S.room.result || {}, k = res.seat == null ? "draw" : res.seat === S.room.seat ? "win" : "lose";
      shSfx(k); Hap.note(k === "win" ? "success" : k === "draw" ? "warning" : "error");
      renderSea();
    }, ms + 20);
  }

  // o'q: mening otishim pastdan katta dengizga, raqibniki tepadan kichik dengizga uchadi
  const seaBoard = (own) => $(own ? "#sea-big" : "#sea-mini");
  function seaPoint(bd, cell) {
    const b = bd.getBoundingClientRect(), q = b.width / SEA_N;
    return [b.left + (cell % SEA_N + 0.5) * q, b.top + (Math.floor(cell / SEA_N) + 0.5) * q, q];
  }
  function seaMissile(cell, own) {
    seaSfx("fire");
    const bd = seaBoard(own);
    if (!bd || REDUCED.matches) return;
    const [x, y, q] = seaPoint(bd, cell);
    const from = own ? $("#sea-mini") : $("#sea-big"), fb = from ? from.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: innerHeight, height: 0 };
    const x0 = fb.left + fb.width / 2, y0 = fb.top + fb.height / 2, up = -Math.max(50, Math.abs(y - y0) * 0.3);
    const sz = Math.max(12, q * 0.42), m = document.createElement("i");
    m.className = "s-shell"; m.style.cssText = `width:${sz}px;height:${sz}px;margin:${-sz / 2}px`;
    document.body.appendChild(m);
    const fr = Array.from({ length: 9 }, (_, i) => { const t = i / 8, h = Math.sin(t * Math.PI); return { transform: `translate(${x0 + (x - x0) * t}px,${y0 + (y - y0) * t + up * h}px) scale(${0.6 + h * 0.9 + t * 0.15})` }; });
    const a = m.animate(fr, { duration: SEA_FLY, easing: "linear", fill: "both" });
    a.onfinish = a.oncancel = () => m.remove();
    setTimeout(() => m.remove(), SEA_FLY + 300);
  }
  function seaFx(l, own) {
    const bd = seaBoard(own);
    if (!bd || REDUCED.matches) return;
    const cells = l.res === "sunk" ? l.ship : [l.cell], q = bd.clientWidth / SEA_N;
    cells.forEach((cell, k) => {
      const box = document.createElement("div"); box.className = "s-fx";
      box.style.left = (cell % SEA_N) * 12.5 + "%"; box.style.top = Math.floor(cell / SEA_N) * 12.5 + "%";
      const delay = l.res === "sunk" ? k * 110 : 0, add = (cls, css, frames, dur, d = 0) => {
        const e = document.createElement("b"); e.className = cls; e.style.cssText = css; box.appendChild(e);
        e.animate(frames, { duration: dur, delay: delay + d, easing: "cubic-bezier(.1,.7,.3,1)", fill: "both" });
      };
      if (l.res === "miss") {
        [0, 130].forEach((d) => add("ring", "", [{ transform: "scale(.2)", opacity: .95 }, { transform: "scale(1.5)", opacity: 0 }], 620, d));
        for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, d = q * (.4 + Math.random() * .35); add("drop", "", [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d * .7}px,${Math.sin(a) * d * .5 - q * .45}px) scale(.9)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.3)`, opacity: 0 }], 520); }
      } else {
        add("boom", "", [{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(1.7)", opacity: 0 }], 520);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + Math.random() * .4, d = q * (.6 + Math.random() * .6); add("spark", `background:${["#ffd34d", "#ff7a2e", "#fff"][i % 3]}`, [{ transform: "translate(0,0) scale(1.2)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], 460 + Math.random() * 220); }
      }
      bd.appendChild(box); setTimeout(() => box.remove(), delay + 1000);
    });
    if (l.res !== "miss") {
      const p = l.res === "sunk" ? 4 : 2;
      bd.animate([{ transform: "none" }, { transform: `translate(${-p}px,1px)` }, { transform: `translate(${p}px,-1px)` }, { transform: `translate(${-p / 2}px,0)` }, { transform: "none" }], { duration: l.res === "sunk" ? 360 : 220 });
      NYFx.at("sea", () => { const b = seaBoard(own); return b && b.querySelector(`.s-m[style^="left:${(l.cell % SEA_N) * 12.5}%;top:${Math.floor(l.cell / SEA_N) * 12.5}%"]`); }, 60);
    }
  }

  function seaTick() {
    tickClocks();
    const r = S.room, z = S.sea;
    if (!r || r.game !== "sea" || !r.state || !z) return;
    if (r.state.phase === "place" && r.state.place_left != null) {
      const left = r.state.place_left - (performance.now() - S.clockAt), el = $("#sea-pt");
      if (el) { el.textContent = fmtClock(Math.ceil(Math.max(0, left) / 1000) * 1000 || 0).replace(/\.\d$/, ""); el.classList.toggle("low", left < 15000); }
      if (left < 1500) seaReady(); // vaqt tugayapti: o'yinchining o'z joylashuvi yuboriladi
    }
  }
  function seaReady() {
    const r = S.room, z = S.sea;
    if (z.sent || !z.fleet || !S.ws || S.ws.readyState !== 1 || r.state.ready[r.seat]) return;
    z.sent = true; setTimeout(() => { if (S.sea === z && z.sent && !S.room?.state?.ready[S.room.seat]) { z.sent = false; renderSea(); } }, 4000);
    S.ws.send(JSON.stringify({ type: "sea", act: "place", ships: z.fleet.map(seaCells) }));
  }
  function seaShoot(cell) {
    const r = S.room, z = S.sea, st = z.view;
    if (r.status !== "playing" || st.phase !== "play" || z.fly || z.mine || st.turn !== r.seat) return;
    if (st.grid[1 - r.seat][cell] !== ".") { Hap.impact("rigid"); return; }
    if (!S.ws || S.ws.readyState !== 1) return;
    S.ws.send(JSON.stringify({ type: "sea", act: "shoot", cell }));
    const m = z.mine = { cell, at: Date.now() };
    setTimeout(() => { if (S.sea === z && z.mine === m && !z.fly) { z.mine = null; if (S.room && S.room.code === z.code) renderSea(); } }, 4000);
    Hap.sel(); seaMissile(cell, true); renderSea();
  }

  // kemani surish (joyi o'zgaradi) yoki bosish (buriladi)
  function seaBindPlace(bd) {
    let d = null;
    const z = S.sea;
    const at = (e) => { const b = bd.getBoundingClientRect(), q = b.width / SEA_N; return [(e.clientX - b.left) / q, (e.clientY - b.top) / q, q]; };
    const shake = (el) => { Hap.impact("rigid"); el && !REDUCED.matches && el.animate([{ marginLeft: 0 }, { marginLeft: "-5px" }, { marginLeft: "5px" }, { marginLeft: "-3px" }, { marginLeft: 0 }], { duration: 260 }); };
    bd.onpointerdown = (e) => {
      if (z.sent || d) return;
      const [x, y] = at(e);
      let i = z.fleet.findIndex((s) => seaCells(s).includes(Math.floor(y) * SEA_N + Math.floor(x)));
      if (i < 0) i = z.fleet.findIndex((s) => x > s.c - .4 && y > s.r - .4 && x < s.c + (s.v ? 1 : s.n) + .4 && y < s.r + (s.v ? s.n : 1) + .4); // barmoq chetiga tushsa ham
      if (i < 0) return;
      e.preventDefault(); try { bd.setPointerCapture(e.pointerId); } catch (x) {}
      d = { i, x, y, id: e.pointerId, el: bd.querySelector(`.s-ship[data-s="${i}"]`), move: false, to: null };
    };
    bd.onpointermove = (e) => {
      if (!d || e.pointerId !== d.id) return;
      const [x, y, q] = at(e), s = z.fleet[d.i];
      if (!d.move && Math.hypot(x - d.x, y - d.y) * q < 7) return;
      if (!d.move) { d.move = true; d.el.classList.add("drag"); Hap.sel(); }
      d.el.style.transform = `translate(${(x - d.x) * q}px,${(y - d.y) * q}px)`;
      const want = { ...s, r: s.r + (y - d.y), c: s.c + (x - d.x) }, to = seaNear(z.fleet, want, d.i, 1.1);
      const key = to ? to.r + "," + to.c : "";
      if (key !== d.key) {
        d.key = key; d.to = to; d.el.classList.toggle("bad", !to);
        let g = bd.querySelector(".s-ghost");
        if (!g) { g = document.createElement("div"); g.className = "s-ghost"; bd.appendChild(g); }
        g.hidden = !to;
        if (to) g.style.cssText = `left:${to.c * 12.5}%;top:${to.r * 12.5}%;width:${(to.v ? 1 : to.n) * 12.5}%;height:${(to.v ? to.n : 1) * 12.5}%`;
      }
    };
    const end = (e, cancel) => {
      if (!d || e.pointerId !== d.id) return;
      const g = bd.querySelector(".s-ghost"); g && g.remove();
      const cur = d, s = z.fleet[d.i]; d = null;
      if (cancel) return renderSea(true);
      if (cur.move) {
        if (cur.to) { z.fleet[cur.i] = cur.to; sfx("tap"); Hap.impact("light"); }
        renderSea(true);
        if (!cur.to) shake(bd.querySelector(`.s-ship[data-s="${cur.i}"]`));
        return;
      }
      if (s.n === 1) return shake(cur.el);
      const k = Math.max(0, Math.min(s.n - 1, Math.floor(s.v ? cur.y - s.r : cur.x - s.c))); // bosilgan katak atrofida buriladi
      const want = s.v ? { n: s.n, v: false, r: s.r + k, c: s.c - k } : { n: s.n, v: true, r: s.r - k, c: s.c + k };
      const to = seaNear(z.fleet, want, cur.i, 3.2);
      if (!to) return shake(cur.el);
      z.fleet[cur.i] = to; sfx("tap"); Hap.impact("light"); renderSea(true);
    };
    bd.onpointerup = (e) => end(e, false);
    bd.onpointercancel = (e) => end(e, true);
  }

  function seaResult(r) {
    const res = r.result || {}, st = r.state;
    const kind = res.seat == null ? "draw" : res.seat === r.seat ? "win" : "lose";
    const title = T({ draw: "draw_res", win: "you_won", lose: "you_lost" }[kind]);
    let sub = T(kind === "win" ? "se_all_win" : "se_all_lose");
    if (res.reason === "abandon") sub = T("sh_abandon");
    else if (res.reason === "timeout") sub = T(kind === "win" ? "sh_to_opp" : "sh_to_you");
    else if (res.reason === "resign") sub = res.left ? T(kind === "win" ? "sh_left_opp" : "sh_left_you") : T(kind === "win" ? "opp_resigned" : "you_resigned");
    const delta = balRes(r);
    const sh = st.shots[r.seat], acc = sh ? Math.round(st.hits[r.seat] / sh * 100) : 0;
    const stats = `<div class="vic-stats">
      <div class="vs green"><div class="vs-ico"><img class="s-vs" src="${seaImg(1)}" alt=""></div><b>${st.sunk[1 - r.seat].length}/${st.fleet.length}</b><span>${T("se_st_sunk")}</span></div>
      <div class="vs red"><div class="vs-ico">${SEA_FIRE}</div><b>${acc}%</b><span>${T("se_st_acc")}</span></div>
      <div class="vs blue"><div class="vs-ico">${ICO_SWORDS}</div><b>${sh}</b><span>${T("se_st_shots")}</span></div></div>`;
    const btns = endBtns(r, endLink("sea-view", T("se_view")));
    if (kind === "win") return `<div class="overlay vic"><div class="vic-bg"></div><div class="vic-in"><div class="vic-brand">DAVRA <span>${T("g_sea").toUpperCase()}</span></div>
      ${shLaurel()}<div class="vic-banner"><span>${T("sh_victory")}</span></div><div class="vic-title">${title}</div><div class="vic-sub">${sub}</div>${delta}${stats}${btns}</div></div>`;
    return `<div class="overlay sh-res ${kind}"><div class="card"><div class="sh-medal">${SH_ICO[kind]}</div><h2>${title}</h2><div class="muted">${sub}</div>${delta}${stats}${btns}</div></div>`;
  }

  function renderSea(force) {
    const r = S.room, z = seaState(r);
    seaPreload();
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">${T("g_sea")}</div><div class="small muted">${r.vs_bot ? T("vs_bot_short") + " · " + T(r.level) : T("sh_min", { n: r.rules.time }) + " · " + r.code}</div></div>
      ${topShare(r, r.status === "waiting")}${!r.state || r.state.phase === "place" ? `<button class="icon-btn shs-btn" id="sea-look" aria-label="${T("lk_sea")}">${SET_ICO.board}</button>` : ""}${soundBtn()}</div>`;
    clearInterval(S.clockTimer); S.clockTimer = null;
    if (r.status === "waiting" || !r.state) {
      view.innerHTML = head + `<div class="card waiting-box"><img class="s-wait" src="${seaImg(4)}" alt=""><h2 style="margin:6px 0">${T("wait_opponent")}</h2>
        <div class="muted">${T("share_code")}</div><div class="big-code">${r.code}</div>
        <div class="muted small" style="margin:-6px 0 14px">${T("sh_min", { n: r.rules.time })}</div>
        <div class="stack"><button class="btn" id="invite">${T("invite")}</button><button class="btn secondary" id="copy">${T("copy")}</button></div></div>
        <div style="height:14px"></div><button class="btn danger" id="close-room">${T("del_room")}</button>`;
      $("#sea-look").onclick = () => openLooks("sea"); $("#back").onclick = goBack; $("#invite").onclick = shareRoom; $("#share") && ($("#share").onclick = shareRoom);
      $("#copy").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(r.code); toast(T("copied")); };
      $("#close-room").onclick = async () => { try { await api("/rooms/" + r.code, { method: "DELETE" }); goBack(); } catch (e) { toast(e.message); } };
      return;
    }
    if (!z.view) z.view = r.state;
    try { tg && tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } catch (e) {}
    const st = z.view, seat = r.seat, foe = 1 - seat;
    const me = seatPlayer(r, seat), opp = seatPlayer(r, foe), online = new Set(r.online || []);
    const clk = r.state.clock, clock = (s) => clk ? `<span class="sh-clock ${clk.running === String(s) ? "run" : ""}" data-clock="${s}">${fmtClock(clockLeft(r.state, String(s)))}</span>` : "";
    const placing = st.phase === "place", ready = st.ready[seat];
    if (placing && !z.fleet) z.fleet = seaRandom(st.fleet);
    if (placing && ready) z.sent = false;
    const myTurn = st.phase === "play" && r.status === "playing" && st.turn === seat;
    const again = myTurn && st.last && st.last.seat === seat;
    const away = r.status === "playing" ? awayPill(r, opp) : "";
    let status = "";
    if (placing) status = `<span class="sh-pill ${ready ? "opp" : "me"}"><i></i>${T(ready ? "se_wait_place" : "se_place")}</span>${st.place_left != null ? `<span class="sh-clock" id="sea-pt"></span>` : ""}`;
    else if (r.status === "playing") status = away || `<span class="sh-pill ${myTurn ? "me" : "opp"}"><i></i>${myTurn ? T(again ? "se_again" : "se_fire") : T("se_theirs", { name: esc(opp.name) })}</span>`;
    else status = `<span class="sh-pill"><b>${T(r.result && r.result.seat == null ? "draw_res" : r.result && r.result.seat === seat ? "you_won" : "you_lost")}</b></span>`;
    if (placing && away) status += away;
    const oppBar = `<div class="player-bar sh-pbar s-opp ${!placing && !myTurn && r.status === "playing" ? "turn" : ""}" data-ch="${foe}">${avatarHtml(opp.name, opp.photo_url, "", opp.is_bot)}
      <div class="grow"><div class="pname"><span class="pn">${esc(opp.name)}</span>${!opp.is_bot && online.has(opp.user_id) ? '<span class="dot-online"></span>' : ""}</div>${placing ? `<div class="small muted">${T(st.ready[foe] ? "se_opp_ready" : "se_opp_placing")}</div>` : seaFleetHtml(st, foe)}</div>${placing ? "" : clock(foe)}</div>`;
    let big, mini = null, foot;
    if (placing) {
      const fl = ready ? st.ships[seat].map(seaShip) : z.fleet;
      big = { ships: fl.map((s, i) => seaShipHtml(s, i)).join(""), marks: "" };
      foot = ready ? `<div class="hint s-hint">${T("se_ready_hint")}</div>` : `<div class="hint s-hint">${T("se_place_hint")}</div>
        <div class="row s-acts"><button class="btn secondary" id="sea-mix">🔀 ${T("se_mix")}</button><button class="btn" id="sea-go" ${z.sent ? "disabled" : ""}>${T("se_ready")}</button></div>`;
    } else {
      big = seaLayers(st, foe, true); mini = seaLayers(st, seat, false);
      if (z.mine) big.marks += `<i class="s-m aim" style="left:${(z.mine.cell % SEA_N) * 12.5}%;top:${Math.floor(z.mine.cell / SEA_N) * 12.5}%"></i>`;
      foot = "";
    }
    const side = placing ? "" : `<div class="row s-mehead"><b class="grow">${T("you")}</b>${clock(seat)}</div>${seaFleetHtml(st, seat)}` +
      (r.status === "playing" ? `<button class="btn danger small" id="resign">🏳 ${T("resign")}</button>` : `<button class="btn small" id="sea-res">${T("se_result")}</button>`);
    const showRes = r.status === "finished" && !z.hideRes && !z.fly && Date.now() >= z.resAt;

    if (!$("#sea-big") || S._seaKey !== r.code) {
      S._seaKey = r.code; S._seaP = {};
      const board = (id) => `<div class="s-board" id="${id}"><div class="s-ships"></div><div class="s-marks"></div></div>`;
      view.innerHTML = `<div class="searoom"><div id="sea-head"></div><div id="sea-opp"></div><div class="status-line s-status" id="sea-st"></div>${board("sea-big")}
        <div class="s-low" id="sea-low">${board("sea-mini")}<div class="s-side" id="sea-side"></div></div><div id="sea-foot"></div><div id="sea-res-w"></div></div>`;
    }
    // faqat o'zgargan qismlar yangilanadi (rasmlar jimirlamasin)
    const P = S._seaP, set = (k, el, html) => { if ((P[k] !== html || force) && el) { P[k] = html; el.innerHTML = html; } };
    set("head", $("#sea-head"), head); set("opp", $("#sea-opp"), oppBar); set("st", $("#sea-st"), status);
    const B = $("#sea-big"), M = $("#sea-mini");
    set("bs", B.children[0], big.ships); set("bm", B.children[1], big.marks);
    B.className = "s-board " + (placing ? "place" + (ready ? " done" : "") : r.status !== "playing" ? "" : myTurn ? "on" : "off");
    $("#sea-low").hidden = placing;
    if (mini) { set("ms", M.children[0], mini.ships); set("mm", M.children[1], mini.marks); M.classList.toggle("on", !myTurn && r.status === "playing"); }
    set("side", $("#sea-side"), side); set("foot", $("#sea-foot"), foot); set("res", $("#sea-res-w"), showRes ? seaResult(r) : "");
    if (r.status === "playing") { S.clockTimer = setInterval(seaTick, 250); seaTick(); }

    B.onpointerdown = B.onpointermove = B.onpointerup = B.onpointercancel = null; B.onclick = null;
    if (placing && !ready) seaBindPlace(B);
    else if (!placing) B.onclick = (e) => {
      const b = B.getBoundingClientRect(), q = b.width / SEA_N, x = Math.floor((e.clientX - b.left) / q), y = Math.floor((e.clientY - b.top) / q);
      if (x >= 0 && y >= 0 && x < SEA_N && y < SEA_N) seaShoot(y * SEA_N + x);
    };
    $("#back").onclick = goBack;
    $("#sea-look") && ($("#sea-look").onclick = (e) => { e.stopPropagation(); openLooks("sea"); });
    const send = (o) => S.ws && S.ws.readyState === 1 && S.ws.send(JSON.stringify(o));
    view.querySelector(".searoom").onclick = async (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.id === "sea-mix") { z.fleet = seaRandom(st.fleet); sfx("tap"); Hap.impact("light"); renderSea(); }
      else if (b.id === "sea-go") { seaReady(); Hap.impact("medium"); renderSea(); }
      else if (b.id === "resign") { const go = (ok) => ok && send({ type: "resign" }); if (tg && tg.showConfirm) tg.showConfirm(T("resign_q"), go); else go(confirm(T("resign_q"))); }
      else if (b.id === "sea-view") { z.hideRes = true; renderSea(); }
      else if (b.id === "sea-res") { z.hideRes = false; renderSea(); }
      else endClick(b, r);
    };
  }

  // ---------------- Uzun narda ----------------
  // S.nd: ekran holati. Server holati (S.room.state) darrov keladi, ekran esa hodisalar navbati orqali (zar, yurish, o'tkazish) unga yetib oladi.
  const ND_FILE = { classic: "p1_#.webp?v=3", wood: "wood_#.webp?v=1", marble: "p2_#.webp?v=2", metal: "p3_#.webp?v=1", rishton: "uz_#.webp?v=1", plain: "std_#.webp?v=1" };
  const ND_BG = { walnut: ["wood_d", "wood_l"], emerald: ["wood_d"], marble: ["marble_d"], ivory: ["wood_l", "marble_l"], ruby: ["ruby_d", "wood_d"], navy: ["blue_d", "wood_d"] };
  const ND_SND = { roll: "nd_dice", put: "nd_put", off: "nd_off" };
  const ndImg = (seat, x = S.npc) => "/static/checkers/" + ND_FILE[x].replace("#", seat ? "b" : "w");
  let ndPre = {};
  function ndPreload() {
    [ndImg(0), ndImg(1), ...ND_BG[S.nbd].map((n) => `/static/board/${n}.jpg?v=1`)].forEach((u) => { if (!ndPre[u]) { const im = ndPre[u] = new Image(); im.onerror = () => { delete ndPre[u]; }; im.src = u; } });
    if (S.sound && audioCtx) Object.values(ND_SND).forEach((n) => { if (!sampleSt[n]) fetchSample(audioCtx, n); });
  }
  function ndSfx(k) {
    if (!S.sound || document.hidden) return;
    try { const a = actx(); ndPreload(); play(a, ND_SND[k], a.currentTime + 0.005, k === "roll" ? 0.7 : 0.8); } catch (e) { dwarn("ndSfx", e); }
  }
  // 24 uchburchak: tekis (yassi) naqsh, ranglari ko'rinish uslubidan olinadi
  const ND_TRI = (() => {
    let s = "";
    for (let i = 0; i < 24; i++) {
      const top = i < 12, c = i % 12, x = c * 10 + (c > 5 ? 5 : 0), k = (c + (top ? 0 : 1)) % 2 ? "b" : "a";
      s += top ? `<path class="t${k}" d="M${x + .5} 0H${x + 9.5}L${x + 5} 51Z"/><path class="tl" d="M${x + 2.6} 1L${x + 5} 43L${x + 7.4} 1"/>` : `<path class="t${k}" d="M${x + .5} 142H${x + 9.5}L${x + 5} 91Z"/><path class="tl" d="M${x + 2.6} 141L${x + 5} 99L${x + 7.4} 141"/>`;
    }
    return `<svg class="nd-tri" viewBox="0 0 125 142" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  })();
  // mening yo'limdagi p xona -> ekrandagi ustun va qator: bosh o'ng tepada, uy o'ng pastda
  const ndCol = (p) => (p < 12 ? 11 - p : p - 12);
  const ndMine = (seat, p) => (seat === S.room.seat ? p : (p + 12) % 24); // istalgan o'yinchi xonasi -> mening xonam
  // o'lchov birligi: taxta eni 125 (12 ta 10 lik ustun + 5 lik o'rta), bo'yi 142
  function ndXY(p, i, n) {
    const c = ndCol(p), x = c * 10 + (c > 5 ? 5 : 0), step = n <= 5 ? 9.7 : Math.min(9.7, 44 / (n - 1));
    return [x, p < 12 ? .4 + i * step : 142 - 10.4 - i * step];
  }
  function ndState(room) {
    if (!S.nd || S.nd.code !== room.code) S.nd = { code: room.code, q: [], busy: false, pcs: null, pos: null, off: [0, 0], tn: -1, sn: 0, dice: [], left: [], who: 0, sel: null, pend: null, skip: "", hideRes: false, resAt: 0, gen: 0 };
    return S.nd;
  }
  const ndClone = (st) => ({ pos: st.pos.map((a) => a.slice()), off: st.off.slice() });
  // ekranni server holatiga birdan tenglash
  function ndSync(st) {
    const z = S.nd, c = ndClone(st);
    z.gen++; z.q = []; z.busy = false; z.pos = c.pos; z.off = c.off; z.tn = st.turn_no; z.sn = st.steps.length;
    z.dice = st.dice; z.left = st.left; z.who = st.turn; z.sel = null; z.skip = "";
  }
  const ndSame = (z, st) => z.tn === st.turn_no && z.sn === st.steps.length && z.off.join() === st.off.join() && z.pos.join() === st.pos.join();
  function onNardaUpdate(room) {
    const prev = S.room && S.room.code === room.code ? S.room : null;
    const z = ndState(room), st = room.state;
    S.room = room; S.clockAt = performance.now();
    if (prev) {
      const meP = room.players.find((p) => p.color === room.you);
    }
    rematchNews(prev, room);
    if (!st) return render();
    if (z.pend !== null && st.move_count !== z.pend) z.pend = null;
    if (prev && prev.status === "playing" && room.status === "finished") { z.resAt = Infinity; z.ended = true; }
    const fresh = prev && !prev.state; // o'yin endi boshlandi
    if (!prev || !z.pos || document.hidden) {
      ndSync(st);
      if (fresh) { z.dice = []; z.left = []; z.q.push({ k: "roll", who: st.turn, dice: st.dice }); sfx("notify"); }
    } else {
      // navbatdagi hodisalar tugagach ko'rinadigan holat (tn, sn) dan keyingi yangiliklar
      let tn = z.qtn ?? z.tn, sn = z.qsn ?? z.sn; const ev = [];
      const old = st.hist.filter((h) => h.n >= tn), cur = st.turn_no === tn;
      if ((!cur && (!old.length || old[0].n !== tn)) || (cur && st.steps.length < sn)) { ndSync(st); }
      else {
        for (const h of old) {
          if (h.n > tn) { ev.push({ k: "roll", who: h.seat, dice: h.dice[0] === h.dice[1] ? [...h.dice, ...h.dice] : h.dice }); sn = 0; }
          h.steps.slice(sn).forEach((s) => ev.push({ k: "step", who: h.seat, s }));
          if (!h.steps.length) ev.push({ k: "skip", who: h.seat });
          tn = h.n; sn = h.steps.length;
        }
        if (st.turn_no > tn) { ev.push({ k: "roll", who: st.turn, dice: st.dice }); sn = 0; }
        st.steps.slice(sn).forEach((s) => ev.push({ k: "step", who: st.turn, s }));
        z.q.push(...ev);
      }
    }
    if (z.q.length) { z.qtn = st.turn_no; z.qsn = st.steps.length; }
    render();
    ndRun();
  }
  function ndRun() {
    const z = S.nd, r = S.room;
    if (!z || !r || r.code !== z.code || z.busy) return;
    const e = z.q.shift();
    if (!e) {
      z.qtn = z.qsn = undefined;
      if (r.state && z.pend === null && !ndSame(z, r.state)) { ndSync(r.state); renderNarda(); }
      if (z.ended) { z.ended = false; ndEnd(r.state.reason === "off" ? 1100 : 350); }
      return;
    }
    const gen = z.gen; z.busy = true;
    const next = (ms) => setTimeout(() => { if (S.nd !== z || z.gen !== gen) return; z.busy = false; ndRun(); if (!z.busy) renderNarda(); }, REDUCED.matches ? Math.min(ms, 350) : ms);
    if (e.k === "roll") {
      if (z.tn >= 0 && z.dice.length) { z.tn++; } else z.tn = r.state.turn_no - z.q.filter((q) => q.k === "roll").length;
      z.sn = 0; z.who = e.who; z.dice = e.dice; z.left = e.dice.slice(); z.sel = null; z.skip = ""; z.rolling = true;
      renderNarda(); ndDiceFx(); ndSfx("roll"); if (e.who === r.seat) Hap.impact("medium");
      setTimeout(() => { if (S.nd === z) z.rolling = false; }, 850);
      next(950);
    } else if (e.k === "skip") {
      z.skip = e.who === r.seat ? "you" : "opp"; renderNarda();
      if (e.who === r.seat) Hap.note("warning");
      next(1500);
    } else {
      ndMove(e.who, e.s); renderNarda(); next(420);
    }
  }
  function ndMove(who, [frm, to, die]) {
    const z = S.nd;
    z.pos[who][frm]--;
    if (to < 24) z.pos[who][to]++; else z.off[who]++;
    const i = z.left.indexOf(die); if (i >= 0) z.left = z.left.filter((_, k) => k !== i);
    z.sn++; z.sel = null; z.moved = { who, to };
    const st = z.pcs && z.pcs[who], el = st && st.at[frm] && st.at[frm].pop();
    if (el) {
      (st.at[to] = st.at[to] || []).push(el);
      if (!REDUCED.matches) {
        el.style.zIndex = 60;
        el.firstChild.animate([{ transform: "scale(1)" }, { transform: "translateY(-5%) scale(1.22)", offset: .45 }, { transform: "scale(1)" }], { duration: 360, easing: "ease-in-out" });
      }
    }
    setTimeout(() => { ndSfx(to < 24 ? "put" : "off"); Hap.impact(to < 24 ? "light" : "medium"); }, 290);
    if (to >= 24) setTimeout(() => NYFx.at("narda", () => $(who === S.room.seat ? "#nd-tray-me" : "#nd-tray-op")), 300);
  }
  function ndEnd(ms) {
    const z = S.nd, code = z.code; z.resAt = Date.now() + ms;
    setTimeout(() => {
      if (!S.room || S.room.code !== code) return;
      const res = S.room.result || {}, k = res.seat == null ? "draw" : res.seat === S.room.seat ? "win" : "lose";
      shSfx(k); Hap.note(k === "win" ? "success" : k === "draw" ? "warning" : "error");
      renderNarda();
    }, ms + 20);
  }
  // hozir men yura oladigan yurishlar (animatsiya tugagan va server javob bergan bo'lsa)
  function ndLegal() {
    const z = S.nd, r = S.room;
    if (!z || r.status !== "playing" || z.busy || z.q.length || z.pend !== null || r.state.turn !== r.seat || !ndSame(z, r.state)) return [];
    return r.state.legal;
  }
  function ndSend(act, step) {
    const r = S.room, z = S.nd;
    if (!S.ws || S.ws.readyState !== 1 || z.pend !== null) return false;
    const mc = z.pend = r.state.move_count;
    S.ws.send(JSON.stringify({ type: "narda", act, step, mc }));
    setTimeout(() => { if (S.nd === z && z.pend === mc) { z.pend = null; if (S.room && S.room.code === z.code && !z.busy) { ndSync(S.room.state); renderNarda(); } } }, 5000);
    return true;
  }
  function ndTap(p) { // p: mening xonam yoki 24 (chiqarish)
    const z = S.nd, legal = ndLegal();
    if (!legal.length) return;
    const mv = z.sel !== null && legal.find((m) => m[0] === z.sel && m[1] === p);
    if (mv) {
      if (!ndSend("step", [mv[0], mv[1]])) return;
      ndMove(S.room.seat, mv); renderNarda();
      return;
    }
    const can = p < 24 && legal.some((m) => m[0] === p);
    if (!can && p < 24 && z.pos[S.room.seat][p]) { Hap.impact("rigid"); if (p === 0 && z.sel === null) toast(T("nd_head")); }
    z.sel = can && z.sel !== p ? p : null;
    if (can) Hap.sel();
    renderNarda();
  }

  const ND_PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const ndFace = (n) => `<b class="f${n}">${Array.from({ length: 9 }, (_, i) => `<i${ND_PIPS[n].includes(i) ? ' class="o"' : ""}></i>`).join("")}</b>`;
  const ND_ROT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
  const ndDie = (n, used, i) => `<span class="nd-die ${used ? "used" : ""}" data-n="${n}" data-i="${i}"><span class="cube" style="transform:rotateX(${ND_ROT[n][0]}deg) rotateY(${ND_ROT[n][1]}deg)">${[1, 2, 3, 4, 5, 6].map(ndFace).join("")}</span></span>`;
  function ndDiceFx() {
    if (REDUCED.matches) return;
    view.querySelectorAll(".nd-dice .nd-die").forEach((d, i) => {
      const [x, y] = ND_ROT[+d.dataset.n], dx = (S.nd.who === S.room.seat ? 1 : -1) * (70 + i * 18), dur = 760 + i * 60;
      d.animate([{ transform: `translate(${dx}px,-34px)`, opacity: 0 }, { transform: `translate(${dx * .55}px,10px)`, opacity: 1, offset: .35 }, { transform: `translate(${dx * .25}px,-9px)`, offset: .6 }, { transform: `translate(${dx * .08}px,3px)`, offset: .82 }, { transform: "none" }], { duration: dur, easing: "ease-out" });
      d.firstChild.animate([{ transform: `rotateX(${x + 720 + i * 90}deg) rotateY(${y - 540}deg) rotateZ(${200 + i * 70}deg)` }, { transform: `rotateX(${x}deg) rotateY(${y}deg) rotateZ(0deg)` }], { duration: dur, easing: "cubic-bezier(.15,.7,.3,1)" });
    });
  }

  // toshlar doimiy elementlar: faqat joyi o'zgaradi, shuning uchun siljish silliq va rasm jimirlamaydi
  function ndPieces() {
    const z = S.nd, box = $("#nd-pcs");
    if (!box) return;
    if (!z.pcs || z.pcs.box !== box) {
      box.innerHTML = "";
      z.pcs = [0, 1].map(() => ({ at: {} })); z.pcs.box = box;
      [0, 1].forEach((s) => { z.pcs[s].at[24] = Array.from({ length: 15 }, () => { const e = document.createElement("span"); e.className = "nd-pc s" + s; e.innerHTML = "<i></i>"; box.appendChild(e); return e; }); });
      box.classList.add("still"); requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove("still")));
    }
    const legal = ndLegal(), movable = new Set(legal.map((m) => m[0]));
    [0, 1].forEach((s) => {
      const at = z.pcs[s].at, want = {}, spare = [];
      z.pos[s].forEach((n, p) => { want[p] = n; }); want[24] = z.off[s];
      for (let p = 0; p <= 24; p++) { at[p] = at[p] || []; while (at[p].length > want[p]) spare.push(at[p].pop()); }
      for (let p = 0; p <= 24; p++) while (at[p].length < want[p]) at[p].push(spare.pop());
      for (let p = 0; p <= 24; p++) at[p].forEach((e, i) => {
        const n = at[p].length;
        let x, y;
        if (p === 24) { x = 115; y = s === S.room.seat ? 142 : -10; } else [x, y] = ndXY(ndMine(s, p), i, n);
        e.style.transform = `translate(${x * 10}%,${y * 10}%)`;
        e.style.zIndex = z.moved && z.moved.who === s && z.moved.to === p && i === n - 1 ? 60 : i + 1;
        const mine = s === S.room.seat && p < 24 && i === n - 1;
        e.className = `nd-pc s${s}${p === 24 ? " gone" : ""}${mine && movable.has(p) ? " can" : ""}${mine && z.sel === p ? " sel" : ""}`;
        const cnt = p < 24 && n > 5 && i === n - 1 ? n : "";
        if (e.dataset.c !== String(cnt)) { e.dataset.c = cnt; e.firstChild.textContent = cnt; }
      });
    });
    // boradigan joylar
    const to = z.sel === null ? [] : legal.filter((m) => m[0] === z.sel);
    $("#nd-hint").innerHTML = to.filter((m) => m[1] < 24).map((m) => { const n = z.pos[S.room.seat][m[1]], [x, y] = ndXY(m[1], n, n + 1); return `<i style="transform:translate(${x * 10}%,${y * 10}%)"></i>`; }).join("");
    $("#nd-tray-me").classList.toggle("go", to.some((m) => m[1] === 24));
  }
  const ndTray = (s) => `${Array.from({ length: 15 }, (_, i) => `<i class="s${s} ${i < S.nd.off[s] ? "on" : ""}"></i>`).join("")}<b>${S.nd.off[s]}/15</b>`;

  function nardaResult(r) {
    const res = r.result || {}, st = r.state, seat = r.seat, foe = 1 - seat;
    const kind = res.seat == null ? "draw" : res.seat === seat ? "win" : "lose";
    const title = T({ draw: "draw_res", win: "you_won", lose: "you_lost" }[kind]);
    let sub = kind === "draw" ? T("nd_stuck") : kind === "win" ? T(st.mars ? "nd_mars_win" : "nd_win", { n: 15 - st.off[foe] }) : T(st.mars ? "nd_mars_lose" : "nd_lose", { n: 15 - st.off[seat] });
    if (res.reason === "abandon") sub = T("sh_abandon");
    else if (res.reason === "timeout") sub = T(kind === "win" ? "sh_to_opp" : "sh_to_you");
    else if (res.reason === "resign") sub = res.left ? T(kind === "win" ? "sh_left_opp" : "sh_left_you") : T(kind === "win" ? "opp_resigned" : "you_resigned");
    const delta = balRes(r);
    const stats = `<div class="vic-stats">
      <div class="vs green"><div class="vs-ico"><img class="nd-vs" src="${ndImg(seat)}" alt=""></div><b>${st.off[seat]}/15</b><span>${T("nd_st_me")}</span></div>
      <div class="vs red"><div class="vs-ico"><img class="nd-vs" src="${ndImg(foe)}" alt=""></div><b>${st.off[foe]}/15</b><span>${T("nd_st_opp")}</span></div>
      <div class="vs blue"><div class="vs-ico">${ICO_SWORDS}</div><b>${Math.ceil(st.turn_no / 2)}</b><span>${T("nd_st_turns")}</span></div></div>`;
    const btns = endBtns(r, endLink("nd-view", T("c_view")));
    if (kind === "win") return `<div class="overlay vic"><div class="vic-bg"></div><div class="vic-in"><div class="vic-brand">DAVRA <span>${T("g_narda").toUpperCase()}</span></div>
      ${shLaurel()}<div class="vic-banner"><span>${T("sh_victory")}</span></div><div class="vic-title">${title}</div><div class="vic-sub">${sub}</div>${delta}${stats}${btns}</div></div>`;
    return `<div class="overlay sh-res ${kind}"><div class="card"><div class="sh-medal">${SH_ICO[kind]}</div><h2>${title}</h2><div class="muted">${sub}</div>${delta}${stats}${btns}</div></div>`;
  }

  function renderNarda() {
    const r = S.room, z = ndState(r);
    ndPreload();
    const head = `<div class="room-top"><button class="icon-btn" id="back">‹</button>
      <div class="grow"><div class="title">${T("g_narda")}</div><div class="small muted">${r.vs_bot ? T("vs_bot_short") + " · " + T(r.level) : T("sh_min", { n: r.rules.time }) + " · " + r.code}</div></div>
      ${topShare(r, r.status === "waiting")}<button class="icon-btn shs-btn" id="nd-look" aria-label="${T("lk_narda")}">${SET_ICO.board}</button>${soundBtn()}</div>`;
    clearInterval(S.clockTimer); S.clockTimer = null;
    if (r.status === "waiting" || !r.state) {
      view.innerHTML = head + `<div class="card waiting-box"><div class="nd-wait"><img src="${ndImg(0)}" alt=""><img src="${ndImg(1)}" alt=""></div><h2 style="margin:6px 0">${T("wait_opponent")}</h2>
        <div class="muted">${T("share_code")}</div><div class="big-code">${r.code}</div>
        <div class="muted small" style="margin:-6px 0 14px">${T("sh_min", { n: r.rules.time })}</div>
        <div class="stack"><button class="btn" id="invite">${T("invite")}</button><button class="btn secondary" id="copy">${T("copy")}</button></div></div>
        <div style="height:14px"></div><button class="btn danger" id="close-room">${T("del_room")}</button>`;
      $("#nd-look").onclick = () => openLooks("narda"); $("#back").onclick = goBack; $("#invite").onclick = shareRoom; $("#share") && ($("#share").onclick = shareRoom);
      $("#copy").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(r.code); toast(T("copied")); };
      $("#close-room").onclick = async () => { try { await api("/rooms/" + r.code, { method: "DELETE" }); goBack(); } catch (e) { toast(e.message); } };
      return;
    }
    if (!z.pos) ndSync(r.state);
    try { tg && tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } catch (e) {}
    const st = r.state, seat = r.seat, foe = 1 - seat, playing = r.status === "playing";
    const me = seatPlayer(r, seat), opp = seatPlayer(r, foe), online = new Set(r.online || []);
    const clk = st.clock, clock = (s) => clk ? `<span class="sh-clock ${clk.running === String(s) ? "run" : ""}" data-clock="${s}">${fmtClock(clockLeft(st, String(s)))}</span>` : "";
    const myTurn = playing && z.who === seat, live = playing && !z.busy && !z.q.length && z.pend === null && ndSame(z, st) && st.turn === seat;
    const pip = (s) => z.pos[s].reduce((a, n, p) => a + n * (24 - p), 0);
    const bar = (p, s, cls) => `<div class="player-bar sh-pbar nd-bar ${cls} ${playing && z.who === s ? "turn" : ""}" data-ch="${s}">${avatarHtml(p.name, p.photo_url, "", p.is_bot)}
      <div class="grow"><div class="pname"><img class="nd-ic" src="${ndImg(s)}" alt=""><span class="pn">${s === seat ? T("you") : esc(p.name)}</span>${s !== seat && !p.is_bot && online.has(p.user_id) ? '<span class="dot-online"></span>' : ""}</div><div class="small muted">${T("nd_pips", { n: pip(s) })}</div></div>${clock(s)}</div>`;
    const away = playing ? awayPill(r, opp) : "";
    let status, cls = myTurn ? "me" : "opp";
    if (!playing) status = `<span class="sh-pill"><b>${T(r.result && r.result.seat == null ? "draw_res" : r.result && r.result.seat === seat ? "you_won" : "you_lost")}</b></span>`;
    else if (z.skip) status = `<span class="sh-pill must">${T(z.skip === "you" ? "nd_skip_you" : "nd_skip_opp")}</span>`;
    else if (away) status = away;
    else {
      const op = st.turn_no === 0 && !z.sn && z.tn <= 0;
      const tx = op ? T(st.turn === seat ? "nd_open_you" : "nd_open_opp", { a: st.opening[seat], b: st.opening[foe] }) : !myTurn ? T("nd_theirs", { name: esc(opp.name) })
        : live && st.ready ? T("nd_ready") : z.sel !== null ? T("nd_pick_to") : live && st.legal.length && st.legal.every((m) => m[1] === 24) ? T("nd_bear") : T("nd_yours");
      status = `<span class="sh-pill ${cls}"><i></i>${tx}</span>`;
    }
    const left = z.left.slice(), dice = z.dice.map((n, i) => { const k = left.indexOf(n); if (k >= 0) left.splice(k, 1); return ndDie(n, k < 0, i); }).join("");
    const acts = live && st.steps.length ? `<button class="btn secondary small" id="nd-undo">↩ ${T("nd_undo")}</button>${st.ready ? `<button class="btn small" id="nd-done">${T("nd_done")}</button>` : ""}` : "";
    const foot = playing ? `<button class="btn danger small" id="resign">🏳 ${T("resign")}</button>` : `<button class="btn small" id="nd-res">${T("se_result")}</button>`;
    const showRes = r.status === "finished" && !z.hideRes && !z.busy && !z.q.length && !z.ended && Date.now() >= z.resAt;

    if (!$("#nd-board") || S._ndKey !== r.code) {
      S._ndKey = r.code; S._ndP = {}; z.pcs = null;
      view.innerHTML = `<div class="ndroom"><div id="nd-head"></div><div id="nd-opp"></div><div class="status-line s-status" id="nd-st"></div>
        <div class="nd-frame"><div class="nd-tray" id="nd-tray-op"></div><div class="nd-board" id="nd-board"><span class="nd-field l"></span><span class="nd-field r"></span>${ND_TRI}<div id="nd-hint"></div><div id="nd-pcs"></div>
        <div class="nd-mid"><div class="nd-acts" id="nd-acts"></div><div class="nd-dice" id="nd-dice"></div></div></div><button class="nd-tray" id="nd-tray-me"></button></div>
        <div id="nd-me"></div><div id="nd-foot"></div><div id="nd-res-w"></div></div>`;
    }
    const P = S._ndP, set = (k, el, html) => { if (P[k] !== html && el) { P[k] = html; el.innerHTML = html; } };
    set("head", $("#nd-head"), head); set("opp", $("#nd-opp"), bar(opp, foe, "")); set("me", $("#nd-me"), bar(me, seat, "me")); set("st", $("#nd-st"), status);
    set("dice", $("#nd-dice"), dice); set("acts", $("#nd-acts"), acts); set("foot", $("#nd-foot"), foot);
    ndPieces();
    set("to", $("#nd-tray-op"), ndTray(foe)); set("tm", $("#nd-tray-me"), ndTray(seat));
    $("#nd-board").classList.toggle("theirs", !myTurn && playing); $("#nd-dice").className = `nd-dice ${z.who === seat ? "my" : "their"} n${z.dice.length}`;
    set("res", $("#nd-res-w"), showRes ? nardaResult(r) : "");
    if (playing) { S.clockTimer = setInterval(tickClocks, 250); tickClocks(); }

    $("#nd-board").onclick = (e) => {
      if (e.target.closest("button")) return;
      const b = $("#nd-board").getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 125, y = (e.clientY - b.top) / b.height;
      const c = Math.max(0, Math.min(11, Math.floor((x > 62.5 ? x - 5 : x) / 10)));
      ndTap(y < .5 ? 11 - c : 12 + c);
    };
    $("#nd-tray-me").onclick = () => ndTap(24);
    $("#back").onclick = goBack;
    $("#nd-look").onclick = (e) => { e.stopPropagation(); openLooks("narda"); };
    const send = (o) => S.ws && S.ws.readyState === 1 && S.ws.send(JSON.stringify(o));
    view.querySelector(".ndroom").onclick = async (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.id === "nd-undo") { if (ndSend("undo")) { sfx("tap"); Hap.impact("light"); } }
      else if (b.id === "nd-done") { if (ndSend("done")) { Hap.impact("medium"); renderNarda(); } }
      else if (b.id === "resign") { const go = (ok) => ok && send({ type: "resign" }); if (tg && tg.showConfirm) tg.showConfirm(T("resign_q"), go); else go(confirm(T("resign_q"))); }
      else if (b.id === "nd-view") { z.hideRes = true; renderNarda(); }
      else if (b.id === "nd-res") { z.hideRes = false; renderNarda(); }
      else endClick(b, r);
    };
  }

  // ---- shaxmat effektlari ----
  const CH_SQ = (i) => view.querySelector(`.sq[data-i="${i}"]`);
  // uchqunlar: katak markazidan sochiladi (Web Animations, DOM keyin o'zi tozalanadi)
  function chessBurst(sq, { n = 10, delay = 0, color = "#ffd56b", power = 1 } = {}) {
    if (!sq || REDUCED.matches) return;
    const w = sq.getBoundingClientRect().width || 40;
    const box = document.createElement("i"); box.className = "fx-burst";
    const ring = document.createElement("b"); ring.className = "fx-ring"; box.appendChild(ring);
    ring.animate([{ transform: "scale(.3)", opacity: 0.9 }, { transform: `scale(${1.5 + power * 0.5})`, opacity: 0 }], { duration: 420, delay, easing: "ease-out", fill: "backwards" });
    for (let k = 0; k < n; k++) {
      const d = document.createElement("b"); d.className = "fx-p";
      const ang = (k / n) * Math.PI * 2 + Math.random() * 0.6, dist = w * (0.45 + Math.random() * 0.5) * power;
      const sz = 3 + Math.random() * 3.5;
      d.style.cssText = `width:${sz}px;height:${sz}px;background:${k % 3 === 0 ? "#fff" : color}`;
      d.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px) scale(.2)`, opacity: 0 }],
        { duration: 380 + Math.random() * 220, delay: delay + Math.random() * 40, easing: "cubic-bezier(.1,.7,.3,1)", fill: "backwards" });
      box.appendChild(d);
    }
    sq.appendChild(box);
    setTimeout(() => box.remove(), delay + 900);
  }
  function chessMoveFx(uci, prev) {
    const f = cidx(uci.slice(0, 2)), t = cidx(uci.slice(2, 4));
    const from = CH_SQ(f), to = CH_SQ(t), img = to && to.querySelector(".pz");
    if (!from || !to || !img) return;
    const fr = from.getBoundingClientRect(), tr = to.getBoundingClientRect();
    const dx = fr.left - tr.left, dy = fr.top - tr.top, dist = Math.hypot(dx, dy) / (tr.width || 40);
    const rm = REDUCED.matches;
    const dur = rm ? 120 : Math.round(150 + Math.min(dist, 7) * 26);
    const slide = (el, ddx, ddy, lift) => {
      el.style.zIndex = 6;
      const an = el.animate(rm ? [{ transform: `translate(${ddx}px,${ddy}px)` }, { transform: "none" }] : [
        { transform: `translate(${ddx}px,${ddy}px) scale(1)` },
        { transform: `translate(${ddx * 0.5}px,${ddy * 0.5}px) scale(${lift})`, offset: 0.5 },
        { transform: "none" }], { duration: dur, easing: "cubic-bezier(.3,.7,.3,1)" });
      const done = () => { el.style.zIndex = ""; };
      an.onfinish = done; an.oncancel = done;
    };
    slide(img, dx, dy, 1.14);
    const mover = prev ? prev[f] : ".";
    // rokirovka: ruh ham yuradi
    if (mover.toLowerCase() === "k" && Math.abs(t - f) === 2) {
      const rf = t > f ? f + 3 : f - 4, rt = t > f ? f + 1 : f - 1;
      const rs = CH_SQ(rf), rto = CH_SQ(rt), rimg = rto && rto.querySelector(".pz");
      if (rs && rimg) { const a = rs.getBoundingClientRect(), b = rto.getBoundingClientRect(); slide(rimg, a.left - b.left, a.top - b.top, 1.06); }
    }
    if (S.room.state.check && !S.cPending) NYFx.at("check", () => CH_SQ(cidx(S.room.state.check)), dur);
    // urib olish
    if (!prev) return;
    let capIdx = -1;
    if (prev[t] !== ".") capIdx = t;
    else if (mover.toLowerCase() === "p" && f % 8 !== t % 8) capIdx = isWhite(mover) ? t + 8 : t - 8;
    if (capIdx < 0) return;
    const capP = prev[capIdx], csqEl = CH_SQ(capIdx);
    if (!csqEl || capP === ".") return;
    if (!rm) {
      const g = document.createElement("img"); g.className = "pz cap-ghost"; g.src = pieceImg(capP); g.alt = ""; g.draggable = false;
      csqEl.appendChild(g);
      const spin = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 10);
      const an = g.animate([{ opacity: 1, transform: "scale(1)", filter: "blur(0)" }, { opacity: 1, transform: "scale(1)", filter: "blur(0)", offset: 0.5 },
        { opacity: 0, transform: `scale(1.45) rotate(${spin}deg)`, filter: "blur(2px)" }], { duration: dur + 300, easing: "ease-out" });
      an.onfinish = () => g.remove(); an.oncancel = () => g.remove();
    }
    const big = "qr".includes(capP.toLowerCase());
    NYFx.at("chess", csqEl, Math.round(dur * 0.62));
    chessBurst(csqEl, { n: big ? 14 : 9, delay: rm ? 0 : Math.round(dur * 0.62), power: big ? 1.25 : 1 });
    const bd = $("#cboard");
    if (bd && !rm && big) bd.animate([{ transform: "translate(0,0)" }, { transform: "translate(-2px,1px)", offset: 0.3 }, { transform: "translate(2px,-1px)", offset: 0.6 }, { transform: "translate(0,0)" }], { duration: 160, delay: Math.round(dur * 0.62) });
  }
  function chessMateFx(sqIdx) {
    const sq = CH_SQ(sqIdx), king = sq && sq.querySelector(".pz");
    if (!sq || !king || REDUCED.matches) return;
    king.animate([{ transform: "none" }, { transform: "rotate(82deg) translate(10%, 8%)" }], { duration: 560, delay: 2300, easing: "cubic-bezier(.5,0,.9,.5)", fill: "backwards" });
    chessBurst(sq, { n: 18, delay: 2680, color: "#ff6b5a", power: 1.6 });
    const bd = $("#cboard");
    if (bd) bd.animate([{ transform: "translate(0,0)" }, { transform: "translate(-3px,2px)", offset: 0.25 }, { transform: "translate(3px,-2px)", offset: 0.5 }, { transform: "translate(-2px,1px)", offset: 0.75 }, { transform: "translate(0,0)" }], { duration: 260, delay: 2680 });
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
    const wait = Math.max(0, 1900 - (Date.now() - BOOT_T));
    setTimeout(() => { sp.classList.add("hide"); setTimeout(() => sp.remove(), 500); }, wait);
  }
  function splashErr(text) {
    const er = $("#splash-err");
    $("#splash .load").style.display = "none";
    er.hidden = false; er.innerHTML = `${esc(text)}<div style="margin-top:14px"><button class="btn small" onclick="location.reload()">${T("net_retry")}</button></div>`;
  }
  // Til: asosiysi - serverdagi (bot va ilova uchun bitta). Ilovada tanlangani serverga yetib bormagan bo'lsa (langPend), qayta yuboriladi.
  function sendLang() {
    const v = S.lang;
    localStorage.setItem("langPend", "1");
    return api("/me/settings", { method: "POST", body: { lang: v }, keep: true })
      .then(() => { if (S.lang === v) localStorage.removeItem("langPend"); }).catch(() => {});
  }
  function syncLang(server) {
    if (localStorage.getItem("langPend")) { sendLang(); return false; }
    if (!I18N[server] || server === S.lang) return false;
    S.lang = server; localStorage.setItem("lang", server); applyTheme();
    return true;
  }
  // ilova orqada turganda botda til almashtirilgan bo'lsa: qaytganda yangilanadi (o'yin ichida emas)
  let langAt = 0;
  async function langBack() {
    if (document.hidden || S.room || !S.me || Date.now() - langAt < 3000) return;
    langAt = Date.now();
    try { const m = await api("/me"); if (!S.room && syncLang(m.user.lang) && !document.querySelector(".overlay")) render(); } catch (e) {}
  }
  document.addEventListener("visibilitychange", langBack);
  if (tg && tg.onEvent) tg.onEvent("activated", langBack);
  const BOOT_T = Date.now();

  async function boot() {
    applyTheme();
    NY.apply();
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
      S.me = me.user; S.coins = me.coins; S.botUsername = me.bot_username; S.fresh = !!me.fresh;
      syncLang(me.user.lang);
      const av = $("#tab-avatar");
      if (S.me.photo_url) av.innerHTML = `<img src="${esc(S.me.photo_url)}" alt="">`;
      else av.textContent = (S.me.first_name || "?")[0].toUpperCase();
      api("/lobby").then((l) => { S.lobby = l; }).catch(() => {});
    } catch (e) { toast(e.message); }
    splashDone();
    const params = new URLSearchParams(location.search);
    const start = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || params.get("room") || "";
    const duel = params.get("duel") || (/^duel_/i.test(start) ? start.slice(5) : ""); // do'st bahsga chaqirgan
    const code = duel || /^src_/i.test(start) ? "" : start.replace(/^room_/, "").toUpperCase(); // src_* - reklama manbasi
    setTab("home");
    if (duel) {
      params.delete("duel");
      try { history.replaceState(history.state, "", location.pathname + (String(params) ? "?" + params : "") + location.hash); } catch (e) {}
      const dc = duel.replace(/[^a-z0-9]/gi, "").toUpperCase(), info = api("/duel/" + dc).catch((e) => ({ err: e.message })); // havola qaysi o'yinga
      const enter = () => $("#splash") ? setTimeout(enter, 120) : info.then((d) => { if (d.err) toast(d.err); else openSolo(d.game, 0, dc); }); // sanoq logotip ostida qolmasin
      enter();
    } else if (code) joinRoom(code);
    else if (params.get("play") === "shashka") {
      params.delete("play");
      try { history.replaceState(history.state, "", location.pathname + (String(params) ? "?" + params : "") + location.hash); } catch (e) {} // qayta yuklansa yana o'yin ochilmasin
      openShashka();
    } else if (Object.prototype.hasOwnProperty.call(SOLO, params.get("play"))) openSolo(params.get("play"), +params.get("n") || 0);
  }
  setInterval(() => { if (S.tab === "home" && !S.room && !document.hidden) loadHomeData(); }, 15000);
  // "Ilovadaman" signali: ilova ochiq turganda xonalar avtomatik yopilmaydi
  function beat() { if (!document.hidden && S.appActive !== false) api("/here", { method: "POST" }).catch(() => {}); }
  setInterval(beat, 30000);
  document.addEventListener("visibilitychange", beat);
  if (tg && tg.onEvent) tg.onEvent("activated", beat);
  boot();
})();
