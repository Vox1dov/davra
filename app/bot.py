"""Telegram bot: /start, /help, /izoh, /settings, /start_game, admin uchun /admin va /xabar."""
from __future__ import annotations

import html
import logging
import time
from pathlib import Path

from aiogram import Bot, F, Router
from aiogram.enums import ChatType
from aiogram.filters import Command, CommandObject, CommandStart
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import (BotCommand, BotCommandScopeAllGroupChats, BotCommandScopeAllPrivateChats, BotCommandScopeChat,
                           CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, KeyboardButton,
                           FSInputFile, MenuButtonCommands, MenuButtonWebApp, Message, ReplyKeyboardMarkup,
                           WebAppInfo)

from . import config, daily, db, jumboq
from .duel import duels
from .i18n import TEXTS, t
from .rooms import Room, RoomError, manager

log = logging.getLogger("davra.bot")
router = Router()
BOT_USERNAME = ""  # main.py ishga tushganda to'ldiradi
BANNER = Path(config.WEBAPP_DIR) / "brand" / "banner.jpg"
_banner_id: str | None = None  # Telegram'ga bir marta yuklanadi, keyin file_id bilan yuboriladi


class Feedback(StatesGroup):
    waiting_text = State()


# ---------------- yordamchi funksiyalar ----------------

def webapp_url(room: str | None = None) -> str:
    if not config.WEBAPP_URL:
        return ""
    return f"{config.WEBAPP_URL}/?room={room}" if room else f"{config.WEBAPP_URL}/"


def room_link(code: str) -> str:
    """Guruhlarda web_app tugmasi ishlamaydi, shuning uchun bot orqali deep link."""
    return f"https://t.me/{BOT_USERNAME}?start=room_{code}"


def game_name(lang: str, game: str) -> str:
    return t(lang, f"game_{game}")


async def user_lang(message_or_cb) -> str:
    u = message_or_cb.from_user
    row = await db.get_user(u.id)
    if row:
        return row["lang"]
    return "ru" if (u.language_code or "").startswith("ru") else "uz"


async def remember(u) -> dict:
    lang = "ru" if (u.language_code or "").startswith("ru") else "uz"
    existing = await db.get_user(u.id)
    return await db.upsert_user(u.id, u.first_name or "", u.last_name or "", u.username or "",
                                lang=existing["lang"] if existing else lang)


def main_menu(lang: str) -> ReplyKeyboardMarkup:
    return ReplyKeyboardMarkup(
        keyboard=[[KeyboardButton(text=t(lang, "btn_feedback")), KeyboardButton(text=t(lang, "btn_settings"))]],
        resize_keyboard=True,
    )


def duel_text(kind: str, code: str) -> str:
    d = duels.all.get(code.upper())
    return f"duel_{kind}_q" if d and d.game == "qochdi" else f"duel_{kind}"


def duel_keyboard(lang: str, code: str) -> InlineKeyboardMarkup | None:
    url = webapp_url()
    return InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(
        text=t(lang, "btn_duel"), web_app=WebAppInfo(url=f"{url}?duel={code}"))]]) if url else None


def play_keyboard(lang: str, room: str | None = None, label_key: str = "btn_play") -> InlineKeyboardMarkup | None:
    url = webapp_url(room)
    if not url:
        return None
    rows = [[InlineKeyboardButton(text=t(lang, label_key), web_app=WebAppInfo(url=url))]]
    if not room:
        extra = []
        if config.GROUP_URL:
            extra.append(InlineKeyboardButton(text=t(lang, "btn_group"), url=config.GROUP_URL))
        if config.CHANNEL_URL:
            extra.append(InlineKeyboardButton(text=t(lang, "btn_channel"), url=config.CHANNEL_URL))
        if extra:
            rows.append(extra)
    return InlineKeyboardMarkup(inline_keyboard=rows)


def all_texts(key: str) -> set[str]:
    return {TEXTS[lang][key] for lang in TEXTS}


# ---------------- /start va /help ----------------

async def inviter_of(arg: str) -> int | None:
    """Havola egasi: ref_<kalit>, yoki xonasiga / bahsiga chaqirgan do'st."""
    if arg.startswith("ref_"):
        return await daily.by_ref(arg[4:])
    if arg.startswith("room_"):
        room = manager.rooms.get(arg[5:].upper())
        return room.owner_id if room else None
    if arg.startswith("duel_"):
        d = duels.all.get(arg[5:].upper())
        return d.owner if d else None
    return None


PUZZLE_SOURCES = ("insta", "youtube", "tiktok")  # bu yerlarda jumboq videolari chiqadi

@router.message(CommandStart(), F.chat.type == ChatType.PRIVATE)
async def cmd_start(message: Message, command: CommandObject, state: FSMContext):
    await state.clear()
    is_new = await db.get_user(message.from_user.id) is None
    user = await remember(message.from_user)
    lang = user["lang"]
    arg = (command.args or "").strip()
    if is_new and (src := db.clean_source(arg)):  # reklama havolasi yoki do'st taklifi
        await db.set_source(message.from_user.id, src)
        await db.set_inviter(message.from_user.id, await inviter_of(arg))
    if arg == "izoh":
        await message.answer(t(lang, "feedback_ask"), reply_markup=feedback_keyboard(lang))
        return
    if arg.startswith("room_"):
        code = arg[5:].upper()
        try:
            room = manager.get(code)
            text = t(lang, "room_invite", game=game_name(lang, room.game_type), code=code)
        except RoomError:
            text = t(lang, "room_invite", game="—", code=html.escape(code))
        kb = play_keyboard(lang, code, "btn_enter_room")
        await message.answer(text if kb else t(lang, "no_webapp"), reply_markup=kb)
        return
    if arg.startswith("duel_") and arg[5:].isalnum():
        kb = duel_keyboard(lang, arg[5:].upper())
        await message.answer(t(lang, duel_text("invite", arg[5:]) if kb else "no_webapp"), reply_markup=kb)
        return
    name = html.escape(message.from_user.first_name or "")
    kb = play_keyboard(lang, label_key="btn_other_games")
    puzzle = db.clean_source(arg) in PUZZLE_SOURCES
    if kb and puzzle:  # videodagi jumboqni yechgani kelgan: birinchi tugma jumboqlar ro'yxatini ochadi
        kb.inline_keyboard.insert(0, [InlineKeyboardButton(
            text=t(lang, "btn_jumboq"), web_app=WebAppInfo(url=webapp_url() + "?play=jumboq"))])
    elif kb:  # eng tepada: shashka menyusi (bot bilan, do'st bilan, jumboqlar)
        kb.inline_keyboard.insert(0, [InlineKeyboardButton(
            text=t(lang, "btn_start_game"), web_app=WebAppInfo(url=webapp_url() + "?play=shashka"))])
    if kb and is_admin(message):  # admin uchun panelga tezkor kirish
        kb.inline_keyboard.append([InlineKeyboardButton(text="🛠 Admin paneli", callback_data="adm:open")])
    await set_menu_button(message.bot, message.chat.id, lang, admin=is_admin(message))
    await send_welcome(message, t(lang, "welcome_jumboq" if puzzle else "welcome", name=name), kb)


async def set_menu_button(bot: Bot, chat_id: int, lang: str, admin: bool = False):
    url = webapp_url()
    if not url:
        return
    try:
        if admin:  # adminda "Menu" buyruqlar ro'yxatini ochadi (/admin, /xabar ...)
            await bot.set_chat_menu_button(chat_id=chat_id, menu_button=MenuButtonCommands())
            return
        await bot.set_chat_menu_button(chat_id=chat_id, menu_button=MenuButtonWebApp(
            text=t(lang, "menu_play"), web_app=WebAppInfo(url=url)))
    except Exception:
        log.warning("Menyu tugmasini o'rnatib bo'lmadi")


async def send_welcome(message: Message, text: str, kb):
    global _banner_id
    if BANNER.exists():
        try:
            m = await message.answer_photo(_banner_id or FSInputFile(BANNER), caption=text, reply_markup=kb)
            if m.photo and not _banner_id:
                _banner_id = m.photo[-1].file_id
            return
        except Exception:
            log.exception("Banner yuborilmadi, oddiy matn yuboriladi")
            _banner_id = None
    await message.answer(text, reply_markup=kb)


@router.message(Command("help"))
async def cmd_help(message: Message):
    lang = await user_lang(message)
    kb = play_keyboard(lang) if message.chat.type == ChatType.PRIVATE else None
    await message.answer(t(lang, "help"), reply_markup=kb)


# ---------------- admin: javob berish va hammaga xabar ----------------

import asyncio  # noqa: E402
import re  # noqa: E402

ID_RE = re.compile(r"ID\s*(\d{3,})")
_broadcast: dict[int, dict] = {}  # admin uchun tasdiqlanmagan e'lon


def is_admin(message_or_cb) -> bool:
    return bool(config.ADMIN_ID) and message_or_cb.from_user.id == config.ADMIN_ID


def admin_keyboard() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="💬 So'nggi izohlar", callback_data="adm:fb"),
         InlineKeyboardButton(text="🎮 Faol xonalar", callback_data="adm:rooms")],
        [InlineKeyboardButton(text="📈 Statistika", callback_data="adm:stats"),
         InlineKeyboardButton(text="🔗 Reklama havolasi", callback_data="adm:links")],
        [InlineKeyboardButton(text="📢 Hammaga xabar", callback_data="adm:bc"),
         InlineKeyboardButton(text="🔄 Yangilash", callback_data="adm:home")],
    ])


def _pct(back: int, n: int) -> str:
    return f"{round(100 * back / n)}% ({back}/{n})" if n else "hali ma'lumot yo'q"


async def admin_stats_text() -> str:
    a = await db.analytics()
    days = "\n".join(f"  {d[5:]}: {'▇' * min(20, max(1, round(20 * n / max(x for _, x in a['daily']))))} {n}"
                     for d, n in a["daily"]) or "  hali yo'q"
    src_names = {"-": "to'g'ridan-to'g'ri", "invite": "do'st taklifi"}
    srcs = "\n".join(f"  • {html.escape(src_names.get(s, s), quote=False)}: {n}" for s, n in a["sources"]) or "  • hali yo'q"
    return (
        "📈 <b>Statistika</b>\n\n"
        f"🙋 Bugun kirganlar (DAU): <b>{a['dau']}</b> · kecha: {a['dau_yesterday']}\n"
        f"📅 7 kunda (WAU): <b>{a['wau']}</b> · 30 kunda (MAU): <b>{a['mau']}</b>\n\n"
        f"🔁 <b>Qaytganlar</b>\n"
        f"  Ertasi kuni (D1): <b>{_pct(*a['d1'][::-1])}</b>\n"
        f"  7-kuni (D7): <b>{_pct(*a['d7'][::-1])}</b>\n"
        "  <i>Maqsad: D1 ≥ 30%, D7 ≥ 10%. Oxirgi 7 (D7 uchun 14) kunda kelganlar bo'yicha.</i>\n\n"
        f"📊 Kunlik faollik:\n{days}\n\n"
        f"🧭 <b>30 kunda kelgan {a['new_30']} kishi qayerdan:</b>\n{srcs}"
    )


def admin_links_text() -> str:
    b = BOT_USERNAME or "bot"
    return (
        "🔗 <b>Reklama havolasi</b>\n\n"
        "Har bir reklama joyiga alohida havola bering, statistika qaysi biri ko'proq odam olib kelganini ko'rsatadi.\n\n"
        "Shablon (oxiridagi nomni o'zingiz yozasiz, faqat lotin harf, raqam, _):\n"
        f"<code>https://t.me/{b}?start=src_kanal1</code>\n\n"
        "Misollar:\n"
        f"• Telegram kanal: <code>https://t.me/{b}?start=src_tg_kanalnomi</code>\n"
        f"• Instagram: <code>https://t.me/{b}?start=src_insta</code>\n"
        f"• TikTok: <code>https://t.me/{b}?start=src_tiktok</code>\n\n"
        "<i>Faqat yangi foydalanuvchilar hisoblanadi. Natija «📈 Statistika» bo'limida.</i>"
    )


async def admin_home_text() -> str:
    s = await db.admin_stats()
    playing = sum(1 for r in manager.rooms.values() if r.status == "playing")
    waiting = sum(1 for r in manager.rooms.values() if r.status == "waiting")
    online = len({uid for r in manager.rooms.values() for uid, socks in r.sockets.items() if socks})
    games = "\n".join(f"  • {html.escape(game_name('uz', g))}: {n}" for g, n in s["by_game_week"]) or "  • hali yo'q"
    return (
        "🛠 <b>DAVRA · admin paneli</b>\n\n"
        f"👥 Foydalanuvchilar: <b>{s['users']}</b>\n"
        f"   bugun yangi: {s['users_today']} · 7 kunda: {s['users_week']}\n"
        f"🎲 O'ynalgan o'yinlar: <b>{s['games']}</b> (bugun {s['games_today']})\n"
        f"🏃 Quvlashmachoq: {s['qochdi'][0]} marta, {s['qochdi'][1]} kishi\n"
        f"🏗 Minora: {s['minora'][0]} marta, {s['minora'][1]} kishi\n"
        f"🧩 Jumboq: {s['jumboq'][0]} kishi ochdi, {s['jumboq'][1]} kishi yechdi (jami {s['jumboq'][2]} ta)\n"
        f"🙋 Bugun o'ynaganlar: {s['active_today']}\n"
        f"🟢 Hozir ilovada: {online}\n"
        f"🎮 Xonalar: {playing} ta o'yinda, {waiting} ta kutmoqda\n"
        f"💬 Izohlar jami: {s['feedback']}\n\n"
        f"📊 7 kunda o'yinlar bo'yicha:\n{games}\n\n"
        # vaqt har safar o'zgaradi: "Yangilash" bosilganda xabar doim yangilanadi (Toshkent vaqti, UTC+5)
        f"<i>🔄 Yangilandi: {time.strftime('%H:%M:%S', time.gmtime(time.time() + 5 * 3600))}</i>"
    )


@router.message(Command("admin"), F.chat.type == ChatType.PRIVATE)
async def cmd_admin(message: Message):
    if not is_admin(message):
        return
    await message.answer(await admin_home_text(), reply_markup=admin_keyboard())


@router.callback_query(F.data.startswith("adm:"))
async def cb_admin(cb: CallbackQuery):
    if not is_admin(cb):
        await cb.answer()
        return
    what = cb.data.split(":", 1)[1]
    # bosilganini darhol ko'rsatamiz (Yangilash uchun qisqa xabar)
    await cb.answer("Yangilandi ✅" if what == "home" and "Yangilandi" in (cb.message.text or "") else None)
    if what == "open":  # xush kelibsiz xabaridan: panelni yangi xabar qilib ochamiz
        await cb.message.answer(await admin_home_text(), reply_markup=admin_keyboard())
        return
    back = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text="‹ Orqaga", callback_data="adm:home")]])
    if what == "home":
        text, kb = await admin_home_text(), admin_keyboard()
    elif what == "stats":
        text, kb = await admin_stats_text(), back
    elif what == "links":
        text, kb = admin_links_text(), back
    elif what == "fb":
        rows = await db.recent_feedback(10)
        if not rows:
            text = "💬 Hali izoh yo'q."
        else:
            parts = []
            for r in rows:
                who = html.escape(" ".join(x for x in (r["first_name"], r["last_name"]) if x) or "?")
                if r["username"]:
                    who += f" (@{html.escape(r['username'])})"
                icon = "⚠️" if r["kind"] == "problem" else "💬"
                parts.append(f"{icon} {who}, ID <code>{r['user_id']}</code>\n{html.escape(r['text'][:300])}")
            text = "💬 <b>So'nggi izohlar</b>\n\n" + "\n\n".join(parts) + \
                "\n\n<i>Javob berish uchun botda kelgan xabarning o'ziga Reply qiling.</i>"
        kb = back
    elif what == "rooms":
        rooms = [r for r in manager.rooms.values() if r.status in ("playing", "waiting")]
        if not rooms:
            text = "🎮 Hozir faol xona yo'q."
        else:
            lines = []
            for r in sorted(rooms, key=lambda x: x.status)[:25]:
                names = ", ".join(html.escape(p.name) + (" 🤖" if p.is_bot else "") for p in r.players)
                st = "▶️" if r.status == "playing" else "⏳"
                lines.append(f"{st} <code>{r.code}</code> {html.escape(game_name('uz', r.game_type))}: {names}")
            text = f"🎮 <b>Faol xonalar ({len(rooms)})</b>\n\n" + "\n".join(lines)
        kb = back
    else:  # bc
        text = ("📢 <b>Hammaga xabar yuborish</b>\n\n"
                "1) Shunday yozing:\n<code>/xabar Yangi o'yin qo'shildi: Shaxmat!</code>\n\n"
                "2) Yoki rasm/video yuboring, keyin unga <b>Reply</b> qilib <code>/xabar</code> deb yozing.\n\n"
                "Yuborishdan oldin bot tasdiqlashni so'raydi.")
        kb = back
    try:
        await cb.message.edit_text(text, reply_markup=kb)
    except Exception as e:
        if "not modified" not in str(e):  # boshqa xatolar yashirilmaydi, logga yoziladi
            log.warning("admin panelni yangilab bo'lmadi: %s", e)


@router.message(F.text.regexp(r"(?i)^jumboq\s"), F.chat.type == ChatType.PRIVATE, is_admin)
async def admin_jumboq(message: Message, state: FSMContext):
    """Videosi chiqqan jumboqni ro'yxatga qo'shish: JUMBOQ 9 green p1 2 <holat> <bal 1-3>. O'chirish: JUMBOQ 9 -"""
    await state.clear()
    parts = message.text.split()
    if len(parts) == 3 and parts[1].isdigit() and parts[2] == "-":
        ok = await db.jumboq_delete(int(parts[1]))
        await message.answer(f"🗑 {parts[1]}-jumboq o'chirildi." if ok else "Bunday qo'shilgan jumboq yo'q (1–8 o'chmaydi).")
        return
    try:
        n, *rest = jumboq.parse(message.text)
        if n in jumboq.BASE or any(p["n"] == n for p in await db.jumboq_added()):
            await message.answer(f"❌ {n}-jumboq allaqachon bor.")
            return
        await db.jumboq_add(await asyncio.to_thread(jumboq.build, n, *rest))
    except ValueError as e:
        await message.answer(f"❌ Qo'shilmadi: {html.escape(str(e))}.")
        return
    kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(
        text="🧩 Ochib ko'rish", web_app=WebAppInfo(url=webapp_url() + f"?play=jumboq&n={n}"))]]) if webapp_url() else None
    await message.answer(f"✅ {n}-jumboq qo'shildi va ro'yxatning boshida turibdi.", reply_markup=kb)


@router.message(Command("xabar"), F.chat.type == ChatType.PRIVATE)
async def cmd_broadcast(message: Message, command: CommandObject):
    if not is_admin(message):
        return
    reply = message.reply_to_message
    if reply:
        payload = {"copy": (reply.chat.id, reply.message_id)}
    elif command.args:
        payload = {"text": command.args.strip()}
    else:
        await message.answer(
            "📢 <b>Hammaga xabar yuborish</b>\n\n"
            "1) Shunday yozing:\n<code>/xabar Yangi o'yin qo'shildi: Shaxmat!</code>\n\n"
            "2) Yoki rasm/video/xabarni botga yuboring, keyin unga <b>Reply</b> qilib <code>/xabar</code> deb yozing.")
        return
    _broadcast[message.from_user.id] = payload
    n = len(await db.all_user_ids())
    if "text" in payload:
        await message.answer(html.escape(payload["text"]))
    await message.answer(f"👆 Shu xabar <b>{n}</b> ta foydalanuvchiga yuborilsinmi?",
                         reply_markup=InlineKeyboardMarkup(inline_keyboard=[[
                             InlineKeyboardButton(text="✅ Yuborish", callback_data="bc:yes"),
                             InlineKeyboardButton(text="❌ Bekor qilish", callback_data="bc:no")]]))


@router.callback_query(F.data.startswith("bc:"))
async def cb_broadcast(cb: CallbackQuery, bot: Bot):
    if not is_admin(cb):
        await cb.answer()
        return
    payload = _broadcast.pop(cb.from_user.id, None)
    if cb.data == "bc:no" or not payload:
        await cb.answer()
        await cb.message.edit_text("Bekor qilindi.")
        return
    await cb.answer("Yuborilmoqda…")
    await cb.message.edit_text("⏳ Yuborilmoqda…")
    ok = fail = 0
    for uid in await db.all_user_ids():
        for _ in range(2):
            try:
                if "text" in payload:
                    await bot.send_message(uid, html.escape(payload["text"]))
                else:
                    await bot.copy_message(uid, *payload["copy"])
                ok += 1
                break
            except Exception as e:  # bloklagan yoki o'chirilgan akkaunt
                wait = getattr(e, "retry_after", None)
                if wait:
                    await asyncio.sleep(wait + 1)
                    continue
                fail += 1
                break
        await asyncio.sleep(0.05)  # Telegram cheklovi: sekundiga ~20 ta
    await cb.message.edit_text(f"✅ Yuborildi: {ok} ta\n❌ Yetib bormadi: {fail} ta (botni bloklaganlar)")


@router.message(F.reply_to_message, F.chat.type == ChatType.PRIVATE, F.from_user.id == config.ADMIN_ID,
                ~F.text.startswith("/"))
async def admin_reply(message: Message, bot: Bot):
    """Admin o'yinchi xabariga Reply qilsa, javob o'sha o'yinchiga boradi."""
    src = message.reply_to_message
    m = ID_RE.search(src.text or src.caption or "")
    if not m:
        await message.answer("Javob berish uchun <b>\"Kimdan: …, ID …\"</b> yozilgan xabarga Reply qiling.")
        return
    uid = int(m.group(1))
    user = await db.get_user(uid)
    lang = user["lang"] if user else "uz"
    try:
        if message.text:
            await bot.send_message(uid, t(lang, "admin_reply", text=html.escape(message.text)))
        else:
            await bot.send_message(uid, t(lang, "admin_reply", text="👇"))
            await message.copy_to(uid)
    except Exception:
        await message.answer("❌ Yetib bormadi: foydalanuvchi botni bloklagan bo'lishi mumkin.")
        return
    await message.answer("✅ Javobingiz yuborildi.")


# ---------------- izoh / taklif ----------------

def feedback_keyboard(lang: str) -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text=t(lang, "fb_problem"), callback_data="fb:problem"),
         InlineKeyboardButton(text=t(lang, "fb_idea"), callback_data="fb:idea")],
        [InlineKeyboardButton(text=t(lang, "cancel"), callback_data="fb:cancel")],
    ])


@router.message(Command("izoh"), F.chat.type == ChatType.PRIVATE)
@router.message(F.text.in_(all_texts("btn_feedback")), F.chat.type == ChatType.PRIVATE)
async def cmd_feedback(message: Message, state: FSMContext):
    await state.clear()
    lang = await user_lang(message)
    await message.answer(t(lang, "feedback_ask"), reply_markup=feedback_keyboard(lang))


@router.callback_query(F.data.startswith("fb:"))
async def cb_feedback(cb: CallbackQuery, state: FSMContext):
    lang = await user_lang(cb)
    kind = cb.data.split(":", 1)[1]
    await cb.answer()
    if kind == "cancel":
        await state.clear()
        await cb.message.edit_text(t(lang, "fb_cancelled"))
        return
    await state.set_state(Feedback.waiting_text)
    await state.update_data(kind=kind)
    await cb.message.edit_text(t(lang, "fb_write_problem" if kind == "problem" else "fb_write_idea"),
                               reply_markup=InlineKeyboardMarkup(inline_keyboard=[[
                                   InlineKeyboardButton(text=t(lang, "cancel"), callback_data="fb:cancel")]]))


@router.message(Feedback.waiting_text, F.chat.type == ChatType.PRIVATE)
async def got_feedback(message: Message, state: FSMContext, bot: Bot):
    lang = await user_lang(message)
    data = await state.get_data()
    await state.clear()
    kind = data.get("kind", "idea")
    text = message.text or message.caption or "(rasm/fayl)"
    await db.add_feedback(message.from_user.id, kind, text)
    if config.ADMIN_ID:
        u = message.from_user
        who = html.escape(u.full_name) + (f" (@{u.username})" if u.username else "")
        title = "⚠️ Muammo" if kind == "problem" else "💬 Taklif"
        try:
            await bot.send_message(config.ADMIN_ID,
                                   f"{title}\nKimdan: {who}, ID <code>{u.id}</code>\n\n{html.escape(text)}")
            if not message.text:
                await message.copy_to(config.ADMIN_ID)
        except Exception:
            log.exception("Adminga yuborib bo'lmadi")
    await message.answer(t(lang, "fb_thanks"))


# ---------------- sozlamalar ----------------

async def settings_view(user_id: int) -> tuple[str, InlineKeyboardMarkup]:
    user = await db.get_user(user_id)
    lang = user["lang"]
    notify = bool(user["notify"])
    text = t(lang, "settings", language=t(lang, "lang_name"), notify=t(lang, "on" if notify else "off"))
    kb = InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text=t(lang, "btn_lang"), callback_data="set:lang")],
        [InlineKeyboardButton(text=t(lang, "btn_notify_off" if notify else "btn_notify_on"),
                              callback_data="set:notify")],
    ])
    return text, kb


@router.message(Command("settings"), F.chat.type == ChatType.PRIVATE)
@router.message(F.text.in_(all_texts("btn_settings")), F.chat.type == ChatType.PRIVATE)
async def cmd_settings(message: Message, state: FSMContext):
    await state.clear()
    await remember(message.from_user)
    text, kb = await settings_view(message.from_user.id)
    await message.answer(text, reply_markup=kb)


@router.callback_query(F.data.startswith("set:"))
async def cb_settings(cb: CallbackQuery):
    await remember(cb.from_user)
    user = await db.get_user(cb.from_user.id)
    action = cb.data.split(":", 1)[1]
    if action == "lang":
        kb = InlineKeyboardMarkup(inline_keyboard=[[
            InlineKeyboardButton(text="🇺🇿 O'zbekcha", callback_data="set:lang_uz"),
            InlineKeyboardButton(text="🇷🇺 Русский", callback_data="set:lang_ru"),
        ]])
        await cb.message.edit_text(t(user["lang"], "choose_lang"), reply_markup=kb)
        await cb.answer()
        return
    if action in ("lang_uz", "lang_ru"):
        await db.update_user(cb.from_user.id, lang=action[-2:])
        await cb.message.answer(t(action[-2:], "lang_changed"))
        await set_menu_button(cb.bot, cb.message.chat.id, action[-2:])
    elif action == "notify":
        await db.update_user(cb.from_user.id, notify=0 if user["notify"] else 1)
    text, kb = await settings_view(cb.from_user.id)
    await cb.message.edit_text(text, reply_markup=kb)
    await cb.answer()


# ---------------- guruhda o'yin ----------------

@router.message(Command("start_game"))
async def cmd_start_game(message: Message):
    lang = await user_lang(message)
    if message.chat.type == ChatType.PRIVATE:
        await message.answer(t(lang, "group_only"), reply_markup=play_keyboard(lang))
        return
    u = message.from_user
    await remember(u)
    room = await manager.create({"id": u.id, "first_name": u.first_name, "last_name": u.last_name,
                                 "username": u.username}, "shashka", vs_bot=False)
    await message.answer(
        t(lang, "room_open", game=game_name(lang, room.game_type), owner=html.escape(room.owner_name), code=room.code),
        reply_markup=InlineKeyboardMarkup(inline_keyboard=[[
            InlineKeyboardButton(text=t(lang, "btn_enter_room"), url=room_link(room.code))]]),
    )


# ---------------- xonalar uchun bildirishnomalar ----------------

NOTIFY_GAP = 60  # bir xonadan ketma-ket xabarlar orasida kamida shuncha soniya


def make_notifier(bot: Bot):
    sent: dict[tuple[int, str], tuple[int, float]] = {}  # (user, xona) -> (xabar id, vaqt)

    async def notify(user_id: int, code: str, game: str):
        user = await db.get_user(user_id)
        if not user or not user["notify"]:
            return
        key = (user_id, code)
        old = sent.get(key)
        if old and time.time() - old[1] < NOTIFY_GAP:
            return  # yaqinda xabar berilgan: takrorlamaymiz
        lang = user["lang"]
        m = await bot.send_message(user_id, t(lang, "your_turn", game=game_name(lang, game), code=code),
                                   reply_markup=play_keyboard(lang, code, "btn_enter_room"))
        sent[key] = (m.message_id, time.time())
        if old:  # bitta o'yin uchun bitta xabar: eskisini o'chiramiz
            try:
                await bot.delete_message(user_id, old[0])
            except Exception:
                pass
        if len(sent) > 5000:
            for k in sorted(sent, key=lambda k: sent[k][1])[:1000]:
                sent.pop(k, None)
    return notify


def make_duel_notifier(bot: Bot):
    async def joined(user_id: int, game: str, code: str, name: str):
        """Do'st havola orqali kirdi, taklif qilgan odam esa ilovada emas."""
        user = await db.get_user(user_id)
        if user:
            await bot.send_message(user_id, t(user["lang"], duel_text("joined", code), name=html.escape(name)),
                                   reply_markup=duel_keyboard(user["lang"], code))
    return joined


def chat_ban_kb(uid: int, banned: bool = False) -> InlineKeyboardMarkup:
    rows = [("✅ Yozishga ruxsat berish", 0)] if banned else [("🔇 1 kun yozolmasin", 1), ("🔇 7 kun", 7), ("🔇 30 kun", 30)]
    return InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text=x, callback_data=f"chban:{uid}:{d}") for x, d in rows]])


def make_chat_report(bot: Bot):
    async def report(who: tuple, whom: tuple, game: str, lines: list):
        """O'yindagi yozishuv ustidan shikoyat (app/chat.py): oxirgi xabarlar bilan adminga."""
        if not config.ADMIN_ID:
            return
        text = "\n".join(f"<b>{html.escape(n)}:</b> {html.escape(x)}" for n, x in lines)
        await bot.send_message(
            config.ADMIN_ID, f"🚩 <b>Yozishuv ustidan shikoyat</b> · {html.escape(game)}\n"
            f"Kim ustidan: {html.escape(whom[1])}, ID <code>{whom[0]}</code>\n"
            f"Kim yubordi: {html.escape(who[1])}, ID <code>{who[0]}</code>\n\n{text}", reply_markup=chat_ban_kb(whom[0]))
    return report


@router.callback_query(F.data.startswith("chban:"))
async def cb_chat_ban(cb: CallbackQuery):
    if not is_admin(cb):
        await cb.answer()
        return
    _, uid, days = cb.data.split(":")
    await db.set_chat_ban(int(uid), int(days))
    await cb.answer(f"{days} kunga yozish yopildi" if int(days) else "Yana yoza oladi", show_alert=True)
    await cb.message.edit_reply_markup(reply_markup=chat_ban_kb(int(uid), int(days) > 0))


def make_announcer(bot: Bot):
    async def announce(room: Room):
        if not config.ANNOUNCE_CHAT_ID:
            return
        lang = "uz"
        await bot.send_message(
            config.ANNOUNCE_CHAT_ID,
            t(lang, "room_open", game=game_name(lang, room.game_type), owner=html.escape(room.owner_name),
              code=room.code),
            reply_markup=InlineKeyboardMarkup(inline_keyboard=[[
                InlineKeyboardButton(text=t(lang, "btn_enter_room"), url=room_link(room.code))]]),
        )
    return announce


async def setup_branding(bot: Bot):
    """Bot tavsifi, nomi va menyu tugmasi (faqat o'zgargan bo'lsa yuboriladi)."""
    for lang in ("uz", "ru"):
        code = None if lang == "uz" else "ru"
        try:
            if (await bot.get_my_description(language_code=code)).description != t(lang, "bot_desc"):
                await bot.set_my_description(t(lang, "bot_desc"), language_code=code)
            if (await bot.get_my_short_description(language_code=code)).short_description != t(lang, "bot_short"):
                await bot.set_my_short_description(t(lang, "bot_short"), language_code=code)
        except Exception:
            log.warning("Bot tavsifini o'rnatib bo'lmadi (%s)", lang)
    try:
        if (await bot.get_my_name()).name != "DAVRA":
            await bot.set_my_name("DAVRA")
    except Exception:
        log.warning("Bot nomini o'zgartirib bo'lmadi")
    if webapp_url():
        try:
            await bot.set_chat_menu_button(menu_button=MenuButtonWebApp(
                text=t("uz", "menu_play"), web_app=WebAppInfo(url=webapp_url())))
        except Exception:
            log.warning("Standart menyu tugmasini o'rnatib bo'lmadi")


async def setup_commands(bot: Bot):
    for lang in ("uz", "ru"):
        code = None if lang == "uz" else "ru"
        private = [BotCommand(command="start", description=t(lang, "cmd_start")),
                   BotCommand(command="help", description=t(lang, "cmd_help")),
                   BotCommand(command="izoh", description=t(lang, "cmd_izoh")),
                   BotCommand(command="settings", description=t(lang, "cmd_settings"))]
        groups = [BotCommand(command="start_game", description=t(lang, "cmd_start_game")),
                  BotCommand(command="help", description=t(lang, "cmd_help"))]
        await bot.set_my_commands(private, scope=BotCommandScopeAllPrivateChats(), language_code=code)
        await bot.set_my_commands(groups, scope=BotCommandScopeAllGroupChats(), language_code=code)
    if config.ADMIN_ID:  # faqat admin ko'radigan qo'shimcha buyruqlar
        admin = [BotCommand(command="admin", description="🛠 Admin paneli"),
                 BotCommand(command="xabar", description="📢 Hammaga xabar"),
                 BotCommand(command="start", description=t("uz", "cmd_start")),
                 BotCommand(command="izoh", description=t("uz", "cmd_izoh")),
                 BotCommand(command="settings", description=t("uz", "cmd_settings"))]
        try:
            await bot.set_my_commands(admin, scope=BotCommandScopeChat(chat_id=config.ADMIN_ID))
            await set_menu_button(bot, config.ADMIN_ID, "uz", admin=True)
        except Exception:
            log.warning("Admin buyruqlarini o'rnatib bo'lmadi (admin botga hali yozmagan)")
