"""Telegram bot: /start, /help, /izoh, /settings, /start_game va bildirishnomalar."""
from __future__ import annotations

import html
import logging

from aiogram import Bot, F, Router
from aiogram.enums import ChatType
from aiogram.filters import Command, CommandObject, CommandStart
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import (BotCommand, BotCommandScopeAllGroupChats, BotCommandScopeAllPrivateChats,
                           CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, KeyboardButton,
                           Message, ReplyKeyboardMarkup, WebAppInfo)

from . import config, db
from .i18n import TEXTS, t
from .rooms import Room, RoomError, manager

log = logging.getLogger("davra.bot")
router = Router()
BOT_USERNAME = ""  # main.py ishga tushganda to'ldiradi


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

@router.message(CommandStart(), F.chat.type == ChatType.PRIVATE)
async def cmd_start(message: Message, command: CommandObject, state: FSMContext):
    await state.clear()
    user = await remember(message.from_user)
    lang = user["lang"]
    arg = (command.args or "").strip()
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
    name = html.escape(message.from_user.first_name or "")
    kb = play_keyboard(lang)
    await message.answer(t(lang, "welcome", name=name), reply_markup=kb)
    await message.answer(t(lang, "feedback_hint"), reply_markup=main_menu(lang))


@router.message(Command("help"))
async def cmd_help(message: Message):
    lang = await user_lang(message)
    kb = play_keyboard(lang) if message.chat.type == ChatType.PRIVATE else None
    await message.answer(t(lang, "help"), reply_markup=kb)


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
    await message.answer(t(lang, "fb_thanks"), reply_markup=main_menu(lang))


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
        await cb.message.answer(t(action[-2:], "lang_changed"), reply_markup=main_menu(action[-2:]))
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

def make_notifier(bot: Bot):
    async def notify(user_id: int, code: str, game: str):
        user = await db.get_user(user_id)
        if not user or not user["notify"]:
            return
        lang = user["lang"]
        await bot.send_message(user_id, t(lang, "your_turn", game=game_name(lang, game), code=code),
                               reply_markup=play_keyboard(lang, code, "btn_enter_room"))
    return notify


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
