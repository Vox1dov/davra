"""Bot matnlari: o'zbekcha va ruscha."""

TEXTS = {
    "uz": {
        "welcome": "<b>Salom, {name}!</b>\n<b>DAVRA</b> — do'stlar bilan o'yin davrasi.\n"
                   "Bilyard, shaxmat, shashka, durak, domino, narda, dengiz jangi, bura va 108 — bepul.\n\nBoshlash uchun pastdagi tugmani bosing 👇",
        "menu_play": "O'ynash",
        "bot_desc": "🎲 Zerikdingizmi? Bitta o'yin o'ynaymiz!\n\n"
                    "Shashka, shaxmat, narda, domino, bilyard va yana 4 ta o'yin.\n\n"
                    "✅ Bepul\n✅ Hech narsa yuklamaysiz\n✅ Bot yoki do'stingiz bilan\n\n"
                    "👇 START ni bosing",
        "bot_short": "Do'stlar bilan bilyard, shaxmat, shashka, durak, domino, narda, dengiz jangi, bura va 108. Bepul.",
        "help": "<b>DAVRA</b> — Telegram'dagi o'yinlar davrasi.\n\n"
                "O'ynash uchun \"O'ynash\" tugmasini bosing yoki guruhda /start_game yozing. "
                "Do'stlaringizga havolani yuboring, ular bosib kiradi.\n"
                "Yolg'iz bo'lsangiz, bot raqib bilan o'ynang.\n"
                "Navbat haqidagi xabarlarni sozlamalarda o'chirish mumkin.\n\n"
                "Pul yo'q, faqat o'yin va kulgi.\nIzoh yoki taklif bo'lsa: /izoh",
        "btn_play": "▶ O'ynash",
        "btn_start_game": "♟ Shashka o'ynash",
        "btn_other_games": "🎮 Boshqa o'yinlar",
        "btn_jumboq": "🧩 Jumboqni yechish",
        "welcome_jumboq": "<b>Salom, {name}!</b>\nVideodagi shashka jumbog'ini shu yerda <b>o'zingiz yurib</b> yechasiz.\n\n"
                          "Tugmani bosing va jumboq raqamini tanlang 👇",
        "btn_group": "👥 Rasmiy guruh",
        "btn_channel": "📢 Kanal",
        "btn_feedback": "✏️ Izoh yoki taklif yozish",
        "btn_settings": "⚙️ Sozlamalar",
        "feedback_hint": "👇 Izoh yoki taklif bo'lsa, pastdagi tugmani bosing.",
        "feedback_ask": "Nima haqida yozmoqchisiz?",
        "fb_problem": "⚠️ Muammo",
        "fb_idea": "💬 Taklif yoki fikr",
        "cancel": "Bekor qilish",
        "fb_write_problem": "Muammoni batafsil yozing. Skrinshot ham yuborishingiz mumkin.",
        "fb_write_idea": "Taklif yoki fikringizni yozing.",
        "fb_thanks": "Rahmat! Xabaringiz adminga yuborildi. 🙏",
        "admin_reply": "✉️ <b>Admin javobi:</b>\n\n{text}\n\n<i>Yana yozish uchun: /izoh</i>",
        "fb_cancelled": "Bekor qilindi.",
        "settings": "⚙️ <b>Sozlamalar</b>\n\n🌐 Til: {language}\n🔔 Navbat kelganda xabar: {notify}",
        "lang_name": "🇺🇿 O'zbekcha",
        "lang_changed": "✅ Til o'zgartirildi: 🇺🇿 O'zbekcha",
        "on": "yoqilgan",
        "off": "o'chirilgan",
        "btn_lang": "🌐 Tilni o'zgartirish · Язык",
        "btn_notify_off": "🔕 Navbat xabarini o'chirish",
        "btn_notify_on": "🔔 Navbat xabarini yoqish",
        "choose_lang": "Tilni tanlang · Выберите язык",
        "your_turn": "♟ Navbatingiz keldi! {game}, xona <code>{code}</code>.",
        "btn_enter_room": "🎲 Xonaga kirish",
        "btn_duel": "🎮 O'yinga kirish",
        "duel_invite": "🏗 Do'stingiz sizni <b>Minora</b> o'yiniga chaqirdi. Kimning minorasi baland va tekis bo'larkin?",
        "duel_invite_q": "🏃 Do'stingiz sizni <b>Quvlashmachoq</b>qa chaqirdi. Biringiz qochasiz, biringiz quvlaysiz!",
        "duel_joined_q": "🏃 {name} Quvlashmachoqqa kirdi va sizni kutyapti!",
        "duel_joined": "🏗 {name} Minora o'yiniga kirdi va sizni kutyapti!",
        "room_invite": "🎲 Sizni xonaga taklif qilishdi: {game}, xona <code>{code}</code>.",
        "room_open": "🎲 <b>Yangi ochiq xona!</b> {game}\nXona egasi: {owner}\nXona kodi: <code>{code}</code>\n\n"
                     "O'ynamoqchi bo'lsangiz, pastdagi tugmani bosing yoki kodni ilovada kiriting.",
        "group_only": "Bu buyruq guruhda ishlaydi. Bu yerda \"O'ynash\" tugmasini bosing.",
        "no_webapp": "Mini App manzili hali sozlanmagan (WEBAPP_URL).",
        "cmd_start": "O'yinni boshlash",
        "cmd_help": "Yordam va qoidalar",
        "cmd_izoh": "Izoh yoki taklif yozish",
        "cmd_settings": "Sozlamalar: til va xabarlar",
        "cmd_start_game": "Guruhda o'yin xonasini ochish",
        "game_shashka": "Shashka",
        "game_bura": "Bura (4 karta)",
        "game_k108": "108",
        "game_domino": "Domino",
        "game_pool": "Bilyard (8 Ball)",
        "game_sea": "Dengiz jangi",
        "game_narda": "Narda",
        "game_chess": "Shaxmat",
        "game_durak": "Durak",
    },
    "ru": {
        "welcome": "<b>Привет, {name}!</b>\n<b>DAVRA</b> — игровой круг для друзей.\n"
                   "Бильярд, шахматы, шашки, дурак, домино, нарды, морской бой, бура и 108 — бесплатно.\n\nЧтобы начать, нажмите кнопку ниже 👇",
        "menu_play": "Играть",
        "bot_desc": "🎲 Скучно? Сыграем партию!\n\n"
                    "Шашки, шахматы, нарды, домино, бильярд и ещё 4 игры.\n\n"
                    "✅ Бесплатно\n✅ Ничего не нужно скачивать\n✅ С ботом или с другом\n\n"
                    "👇 Нажмите СТАРТ",
        "bot_short": "Бильярд, шахматы, шашки, дурак, домино, нарды, морской бой, бура и 108 с друзьями. Бесплатно.",
        "help": "<b>DAVRA</b> — игровой круг в Telegram.\n\n"
                "Чтобы играть, нажмите «Играть» или напишите /start_game в группе. "
                "Отправьте друзьям ссылку, они войдут по ней.\n"
                "Если вы один, играйте с ботом.\n"
                "Уведомления о ходе можно отключить в настройках.\n\n"
                "Без денег, только игра и веселье.\nОтзыв или предложение: /izoh",
        "btn_play": "▶ Играть",
        "btn_start_game": "♟ Играть в шашки",
        "btn_other_games": "🎮 Другие игры",
        "btn_jumboq": "🧩 Решить задачу",
        "welcome_jumboq": "<b>Привет, {name}!</b>\nШашечную задачу из видео можно решить здесь, <b>делая ходы самому</b>.\n\n"
                          "Нажмите кнопку и выберите номер задачи 👇",
        "btn_group": "👥 Официальная группа",
        "btn_channel": "📢 Канал",
        "admin_reply": "✉️ <b>Ответ администратора:</b>\n\n{text}\n\n<i>Написать ещё: /izoh</i>",
        "btn_feedback": "✏️ Написать отзыв",
        "btn_settings": "⚙️ Настройки",
        "feedback_hint": "👇 Есть отзыв или предложение? Нажмите кнопку ниже.",
        "feedback_ask": "О чём хотите написать?",
        "fb_problem": "⚠️ Проблема",
        "fb_idea": "💬 Предложение",
        "cancel": "Отмена",
        "fb_write_problem": "Опишите проблему подробно. Можно приложить скриншот.",
        "fb_write_idea": "Напишите ваше предложение или мнение.",
        "fb_thanks": "Спасибо! Сообщение отправлено администратору. 🙏",
        "fb_cancelled": "Отменено.",
        "settings": "⚙️ <b>Настройки</b>\n\n🌐 Язык: {language}\n🔔 Уведомление о ходе: {notify}",
        "lang_name": "🇷🇺 Русский",
        "lang_changed": "✅ Язык изменён: 🇷🇺 Русский",
        "on": "включено",
        "off": "выключено",
        "btn_lang": "🌐 Til · Сменить язык",
        "btn_notify_off": "🔕 Выключить уведомления о ходе",
        "btn_notify_on": "🔔 Включить уведомления о ходе",
        "choose_lang": "Tilni tanlang · Выберите язык",
        "your_turn": "♟ Ваш ход! {game}, комната <code>{code}</code>.",
        "btn_enter_room": "🎲 Войти в комнату",
        "btn_duel": "🎮 Войти в игру",
        "duel_invite": "🏗 Друг зовёт вас в игру <b>«Башня»</b>. Чья башня будет выше и ровнее?",
        "duel_invite_q": "🏃 Друг зовёт вас в <b>«Догонялки»</b>. Один убегает, другой догоняет!",
        "duel_joined_q": "🏃 {name} в игре «Догонялки» и ждёт вас!",
        "duel_joined": "🏗 {name} в игре «Башня» и ждёт вас!",
        "room_invite": "🎲 Вас пригласили в комнату: {game}, комната <code>{code}</code>.",
        "room_open": "🎲 <b>Новая открытая комната!</b> {game}\nВладелец: {owner}\nКод комнаты: <code>{code}</code>\n\n"
                     "Хотите играть? Нажмите кнопку ниже или введите код в приложении.",
        "group_only": "Эта команда работает в группе. Здесь нажмите «Играть».",
        "no_webapp": "Адрес Mini App ещё не настроен (WEBAPP_URL).",
        "cmd_start": "Начать игру",
        "cmd_help": "Помощь и правила",
        "cmd_izoh": "Написать отзыв",
        "cmd_settings": "Настройки: язык и уведомления",
        "cmd_start_game": "Открыть игровую комнату в группе",
        "game_shashka": "Шашки",
        "game_bura": "Бура (4 карты)",
        "game_k108": "108",
        "game_domino": "Домино",
        "game_pool": "Бильярд (8 Ball)",
        "game_sea": "Морской бой",
        "game_narda": "Нарды",
        "game_chess": "Шахматы",
        "game_durak": "Дурак",
    },
}


def t(lang: str | None, key: str, **kwargs) -> str:
    table = TEXTS.get(lang or "uz", TEXTS["uz"])
    text = table.get(key) or TEXTS["uz"].get(key, key)
    return text.format(**kwargs) if kwargs else text
