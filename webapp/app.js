/* Davra Mini App */
(() => {
  "use strict";

  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg) { tg.ready(); tg.expand(); }

  // ---------------- tarjimalar ----------------
  const I18N = {
    uz: {
      tab_rooms: "Xonalar", tab_home: "Bosh sahifa", tab_rating: "Reyting", tab_account: "Akkaunt",
      tagline: "Online telegram o'yinlari", hero_sub: "Do'stlar bilan qiziqarli o'yinlar. Pul yo'q, faqat o'yin va kulgi.",
      hero_title: "Do'stlar yig'ildi, stol tayyor", join_by_code: "Kod bilan kirish", room_code: "Xona kodi", enter: "Kirish",
      choose_game: "O'yin turini tanlang", soon: "Tez kunda", ready: "Tayyor",
      g_shashka: "Shashka", g_shashka_d: "Rus shashkasi: 8×8 taxta, urish majburiy, damka uzoqdan uradi.",
      g_cards: "Karta o'yinlari", g_cards_d: "Bura, 108, Durak va boshqalar.",
      g_domino: "Domino", g_domino_d: "Kozyol, Bozorli domino, Telefon.",
      g_chess: "Shaxmat", g_chess_d: "Klassik shaxmat, shaxmat soati bilan.",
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
      share_text: "Davra'da Shashka o'ynaymiz! Xona kodi: {c}", hide: "Yashirish",
      captured: "Urgan: {n}", del_room: "Xonani yopish",
    },
    ru: {
      tab_rooms: "Комнаты", tab_home: "Главная", tab_rating: "Рейтинг", tab_account: "Аккаунт",
      tagline: "Онлайн-игры в Telegram", hero_sub: "Интересные игры с друзьями. Без денег, только игра и веселье.",
      hero_title: "Друзья собрались, стол готов", join_by_code: "Вход по коду", room_code: "Код комнаты", enter: "Войти",
      choose_game: "Выберите игру", soon: "Скоро", ready: "Готово",
      g_shashka: "Шашки", g_shashka_d: "Русские шашки: доска 8×8, бить обязательно, дамка бьёт издалека.",
      g_cards: "Карточные игры", g_cards_d: "Бура, 108, Дурак и другие.",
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
      share_text: "Сыграем в шашки в Davra! Код комнаты: {c}", hide: "Скрыть",
      captured: "Сбито: {n}", del_room: "Закрыть комнату",
    },
  };

  // ---------------- holat ----------------
  const S = {
    lang: localStorage.getItem("lang") || "uz",
    theme: localStorage.getItem("theme") || (tg && tg.colorScheme === "dark" ? "dark" : "light"),
    boardStyle: localStorage.getItem("board") || "green",
    sound: localStorage.getItem("sound") !== "0",
    tab: "home",
    me: null, record: null, botUsername: "",
    room: null, ws: null, wsCode: null, selected: [], reconnectTimer: null,
    create: { vs_bot: false, level: "medium", visibility: "private" },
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
    try { tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred(kind); } catch (e) {}
  }

  let audioCtx = null;
  function beep(freq = 520, dur = 0.06) {
    if (!S.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = freq; o.type = "triangle";
      g.gain.setValueAtTime(0.12, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (e) {}
  }

  function applyTheme() {
    const root = document.documentElement;
    root.classList.toggle("dark", S.theme === "dark");
    root.classList.toggle("board-wood", S.boardStyle === "wood");
    root.classList.toggle("board-blue", S.boardStyle === "blue");
    if (tg && tg.setHeaderColor) {
      try { tg.setHeaderColor(S.theme === "dark" ? "#0f1714" : "#edf2ef"); tg.setBackgroundColor(S.theme === "dark" ? "#0f1714" : "#edf2ef"); } catch (e) {}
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
      if (S.room || S.tab === "create") { tg.BackButton.show(); } else { tg.BackButton.hide(); }
    }
    $("#app").classList.toggle("in-room", !!S.room);
    if (S.room) return renderRoom();
    ({ home: renderHome, rooms: renderRooms, rating: renderRating, account: renderAccount, create: renderCreate }[S.tab] || renderHome)();
  }

  function goBack() {
    if (S.room) { closeRoom(); S.tab = S.tab === "create" ? "home" : S.tab; render(); refreshBadge(); return; }
    if (S.tab === "create") { setTab("home"); }
  }
  if (tg && tg.BackButton) tg.BackButton.onClick(goBack);

  // ---------------- bosh sahifa ----------------
  const GAMES = [
    { id: "shashka", ico: "⚫", ready: true },
    { id: "cards", ico: "🃏" }, { id: "domino", ico: "🁫" }, { id: "chess", ico: "♞" }, { id: "narda", ico: "🎲" },
    { id: "words", ico: "💬" }, { id: "party", ico: "🕵️" }, { id: "eco", ico: "🏘️" },
  ];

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

  function renderHome() {
    view.innerHTML = `
      <div class="hero">
        <svg class="hero-ring" viewBox="0 0 100 100" aria-hidden="true">
          ${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<circle cx="${50 + 34 * Math.cos(a)}" cy="${50 + 34 * Math.sin(a)}" r="7" fill="${i % 3 === 0 ? "#e9a23b" : "rgba(255,255,255,.22)"}"/>`; }).join("")}
        </svg>
        <h1>Davra</h1>
        <p>${T("tagline")}</p>
        <p class="small">${T("hero_sub")}</p>
      </div>
      <h2>${T("join_by_code")}</h2>
      ${codeJoinHtml()}
      <h2>${T("choose_game")}</h2>
      <div class="stack">
        ${GAMES.map((g) => `
          <button class="card game-card ${g.ready ? "" : "soon"}" data-game="${g.id}">
            <span class="gico">${g.ico}</span>
            <span class="grow"><div class="gtitle">${T("g_" + g.id)}</div><div class="gdesc">${T("g_" + g.id + "_d")}</div></span>
            <span class="pill ${g.ready ? "ok" : ""}">${g.ready ? T("ready") : T("soon")}</span>
          </button>`).join("")}
      </div>`;
    bindCodeJoin();
    view.querySelectorAll("[data-game]").forEach((b) => (b.onclick = () => {
      if (b.dataset.game === "shashka") { S.tab = "create"; render(); }
      else toast(T("soon"));
    }));
  }

  // ---------------- xona yaratish ----------------
  function renderCreate() {
    const c = S.create;
    view.innerHTML = `
      <div class="row"><button class="icon-btn" id="back">‹</button><h1 class="grow" style="margin:0">${T("g_shashka")}</h1></div>
      <p class="muted">${T("g_shashka_d")}</p>
      <div class="field"><div class="label">${T("format")}</div>
        <div class="seg" id="seg-format">
          <button data-v="friend" class="${!c.vs_bot ? "on" : ""}">${T("one_v_one")}</button>
          <button data-v="bot" class="${c.vs_bot ? "on" : ""}">${T("with_bot")}</button>
        </div></div>
      ${c.vs_bot ? `
        <div class="field"><div class="label">${T("level")}</div>
          <div class="seg" id="seg-level">
            ${["easy", "medium", "hard"].map((l) => `<button data-v="${l}" class="${c.level === l ? "on" : ""}">${T(l)}</button>`).join("")}
          </div></div>` : `
        <div class="field"><div class="label">${T("room_type")}</div>
          <div class="seg" id="seg-vis">
            <button data-v="private" class="${c.visibility === "private" ? "on" : ""}">${T("private")}</button>
            <button data-v="open" class="${c.visibility === "open" ? "on" : ""}">${T("open")}</button>
          </div>
          <div class="hint">${T(c.visibility === "open" ? "open_hint" : "private_hint")}</div></div>`}
      <div style="height:22px"></div>
      <button class="btn" id="create-btn">${T("create")}</button>`;
    $("#back").onclick = goBack;
    view.querySelectorAll("#seg-format button").forEach((b) => (b.onclick = () => { c.vs_bot = b.dataset.v === "bot"; render(); }));
    view.querySelectorAll("#seg-level button").forEach((b) => (b.onclick = () => { c.level = b.dataset.v; render(); }));
    view.querySelectorAll("#seg-vis button").forEach((b) => (b.onclick = () => { c.visibility = b.dataset.v; render(); }));
    $("#create-btn").onclick = async (e) => {
      e.target.disabled = true;
      try {
        const room = await api("/rooms", { method: "POST", body: { game: "shashka", ...c } });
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
          <div class="grow"><b>${T("g_" + r.game)}</b> <span class="muted small">· ${T("one_v_one")}</span></div>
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

  async function renderAccount() {
    view.innerHTML = `<div class="empty">…</div>`;
    let me, stats;
    try { [me, stats] = await Promise.all([api("/me"), api("/stats")]); } catch (e) { view.innerHTML = `<div class="card empty">${esc(e.message)}</div>`; return; }
    if (S.tab !== "account" || S.room) return;
    S.me = me.user; S.botUsername = me.bot_username;
    const u = S.me;
    const name = [u.first_name, u.last_name].filter(Boolean).join(" ");
    const rate = stats.played ? Math.round((stats.won / stats.played) * 100) : 0;
    const bars = (list) => list.map((s) => {
      const r = s.played ? Math.round((s.won / s.played) * 100) : 0;
      return `<div style="margin-top:12px"><b>${s.vs_bot ? "🤖 " : ""}${T("g_" + s.game)}</b>
        <div class="small muted">${T("games_wins", { p: s.played, w: s.won, r })}</div><div class="bar"><i style="width:${r}%"></i></div></div>`;
    }).join("");
    view.innerHTML = `
      <div class="card row" style="gap:14px">
        ${avatarHtml(name, u.photo_url, "lg")}
        <div class="grow"><div style="font-size:22px;font-weight:800">${esc(name)}</div>
          ${u.username ? `<div class="muted">@${esc(u.username)}</div>` : ""}
          <div class="small muted">${T("since", { d: fmtDate(u.created_at) })}</div></div>
      </div>
      <div class="card stats3" style="margin-top:12px">
        <div><div class="num">${stats.played}</div><div class="small muted">${T("played")}</div></div>
        <div><div class="num blue">${stats.won}</div><div class="small muted">${T("won")}</div></div>
        <div><div class="num">${rate}%</div><div class="small muted">${T("winrate")}</div></div>
      </div>
      ${stats.people.length ? `<h2>${T("by_game")}</h2><div class="card">${bars(stats.people)}</div>` : ""}
      ${stats.bots.length ? `<h2>${T("bot_games")}</h2><div class="card">${bars(stats.bots)}</div>` : ""}
      <h2>${T("recent")}</h2>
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
      <div class="card stack">
        <div><div class="small muted">${T("language")}</div><div class="seg" id="set-lang" style="margin-top:6px">
          <button data-v="uz" class="${S.lang === "uz" ? "on" : ""}">🇺🇿 O'zbekcha</button>
          <button data-v="ru" class="${S.lang === "ru" ? "on" : ""}">🇷🇺 Русский</button></div></div>
        <div><div class="small muted">${T("theme")}</div><div class="seg" id="set-theme" style="margin-top:6px">
          <button data-v="light" class="${S.theme === "light" ? "on" : ""}">${T("light")}</button>
          <button data-v="dark" class="${S.theme === "dark" ? "on" : ""}">${T("dark")}</button></div></div>
        <div><div class="small muted">${T("board")}</div><div class="seg" id="set-board" style="margin-top:6px">
          ${["green", "wood", "blue"].map((b) => `<button data-v="${b}" class="${S.boardStyle === b ? "on" : ""}">${T("b_" + b)}</button>`).join("")}</div></div>
        <div><div class="small muted">${T("sound")}</div><div class="seg" id="set-sound" style="margin-top:6px">
          <button data-v="1" class="${S.sound ? "on" : ""}">${T("on")}</button>
          <button data-v="0" class="${!S.sound ? "on" : ""}">${T("off")}</button></div></div>
        <div class="row" style="padding-top:6px"><span class="grow">${T("notify")}</span><button class="switch ${u.notify ? "on" : ""}" id="set-notify"></button></div>
      </div>
      <div style="height:14px"></div>
      ${S.botUsername ? `<button class="btn secondary" id="write-admin">${T("write_admin")}</button>` : ""}`;

    view.querySelectorAll("#set-lang button").forEach((b) => (b.onclick = async () => {
      S.lang = b.dataset.v; localStorage.setItem("lang", S.lang);
      api("/me/settings", { method: "POST", body: { lang: S.lang } }).catch(() => {});
      renderAccount(); applyTheme();
    }));
    view.querySelectorAll("#set-theme button").forEach((b) => (b.onclick = () => { S.theme = b.dataset.v; localStorage.setItem("theme", S.theme); renderAccount(); }));
    view.querySelectorAll("#set-board button").forEach((b) => (b.onclick = () => { S.boardStyle = b.dataset.v; localStorage.setItem("board", S.boardStyle); renderAccount(); }));
    view.querySelectorAll("#set-sound button").forEach((b) => (b.onclick = () => { S.sound = b.dataset.v === "1"; localStorage.setItem("sound", b.dataset.v); renderAccount(); beep(); }));
    $("#set-notify").onclick = async (e) => {
      const on = !e.target.classList.contains("on");
      e.target.classList.toggle("on", on);
      try { await api("/me/settings", { method: "POST", body: { notify: on } }); } catch (err) { toast(err.message); }
    };
    const wa = $("#write-admin");
    if (wa) wa.onclick = () => openTgLink(`https://t.me/${S.botUsername}?start=izoh`);
    applyTheme();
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
    S.room = room; S.selected = [];
    connectWs(room.code);
    render();
  }

  function closeRoom() {
    if (S.ws) { S.wsCode = null; try { S.ws.close(); } catch (e) {} }
    S.ws = null; S.room = null; S.selected = [];
    clearTimeout(S.reconnectTimer);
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
      if (msg.type === "room") onRoomUpdate(msg.room);
      else if (msg.type === "error") { toast(msg.message === "auth" ? T("open_in_tg") : msg.message); S.selected = []; }
    };
    ws.onclose = () => {
      if (S.wsCode === code && S.room && S.room.code === code) {
        toast(T("net_error"));
        S.reconnectTimer = setTimeout(() => { if (S.wsCode === code) connectWs(code); }, 2000);
      }
    };
  }

  function onRoomUpdate(room) {
    const prev = S.room;
    const prevMoves = prev && prev.state ? prev.state.last_move : null;
    S.room = room;
    const lm = room.state && room.state.last_move;
    if (lm && JSON.stringify(lm) !== JSON.stringify(prevMoves)) {
      S.selected = [];
      beep(lm.captured.length ? 340 : 560); haptic(lm.captured.length ? "medium" : "light");
    }
    if (prev && prev.status !== "finished" && room.status === "finished") {
      const won = room.state && room.state.winner === room.you;
      beep(won ? 880 : 220, 0.25);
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
      ${!r.vs_bot && r.status !== "finished" ? `<button class="icon-btn" id="share">📨</button>` : ""}</div>`;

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
      } else { closeRoom(); S.create.vs_bot = false; S.tab = "create"; render(); }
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
    if (res.resigned) sub = res.resigned === r.you ? T("you_resigned") : T("opp_resigned");
    const mine = (res.players || []).find((p) => p.user_id && S.me && p.user_id === S.me.id) || (res.players || []).find((p) => !p.is_bot && r.players.find((x) => x.user_id === p.user_id && x.color === r.you));
    const delta = mine && !r.vs_bot && mine.rating_delta ? T("rating_delta", { d: (mine.rating_delta > 0 ? "+" : "") + mine.rating_delta }) : "";
    return `<div class="overlay"><div class="card"><div class="emoji">${emoji}</div><h2>${title}</h2>
      <div class="muted">${sub}</div>${delta ? `<div style="font-weight:800;margin-top:6px">${delta}</div>` : ""}
      <div class="stack" style="margin-top:18px"><button class="btn" id="again">${T("again")}</button>
      <button class="btn secondary" id="to-home">${T("home")}</button></div></div></div>`;
  }

  function shareRoom() {
    const r = S.room;
    if (!r) return;
    const link = S.botUsername ? `https://t.me/${S.botUsername}?start=room_${r.code}` : location.origin + "/?room=" + r.code;
    const text = T("share_text", { c: r.code });
    const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`;
    if (tg && tg.openTelegramLink) tg.openTelegramLink(url); else window.open(url, "_blank");
  }

  // ---------------- ishga tushirish ----------------
  document.querySelectorAll("#tabbar button").forEach((b) => (b.onclick = () => setTab(b.dataset.tab)));

  async function boot() {
    applyTheme();
    if (!initData()) {
      view.innerHTML = `<div class="card empty" style="margin-top:40px">📱 ${T("open_in_tg")}</div>`;
      $("#tabbar").style.display = "none";
      return;
    }
    try {
      const me = await api("/me");
      S.me = me.user; S.record = me.record; S.botUsername = me.bot_username;
      if (!localStorage.getItem("lang") && me.user.lang) S.lang = me.user.lang;
      const av = $("#tab-avatar");
      if (S.me.photo_url) av.innerHTML = `<img src="${esc(S.me.photo_url)}" alt="">`;
      else av.textContent = (S.me.first_name || "?")[0].toUpperCase();
    } catch (e) { toast(e.message); }
    const params = new URLSearchParams(location.search);
    const start = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || params.get("room") || "";
    const code = start.replace(/^room_/, "").toUpperCase();
    setTab("home");
    refreshBadge();
    if (code) joinRoom(code);
  }
  boot();
})();
