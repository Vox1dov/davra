import asyncio
import os
import random
import tempfile

import pytest

from app import durak


def make(fmt="1v1", seed=1, **rules):
    return durak.Game(fmt, durak.clean_rules(rules), random.Random(seed))


def setup(g, hands, trump="H", deck=None, attacker=0):
    """Qo'lda holat: kozir, qo'llar va kolodani belgilaymiz."""
    g.hands = [list(h) for h in hands]
    g.n = len(hands)
    g.known = [set() for _ in hands]
    g.trump = trump
    g.trump_card = "6" + trump
    g.deck = list(deck) if deck is not None else []
    g.discard, g.out, g.table = [], [], []
    g.taking, g.passed = False, set()
    g.attacker = attacker
    g.defender = g._next_active(attacker)
    g.def_start = len(g.hands[g.defender])
    g.turn = attacker
    g.winner = g.durak = None


def total(g):
    return sum(len(h) for h in g.hands) + len(g.deck) + len(g.discard) + sum(1 for p in g.table for c in p if c)


def test_beats():
    assert durak.beats("6S", "7S", "H")
    assert not durak.beats("7S", "6S", "H")
    assert durak.beats("AS", "6H", "H")  # kozir oddiy kartani yopadi
    assert not durak.beats("6H", "AS", "H")
    assert not durak.beats("6S", "7D", "H")  # boshqa mast yopa olmaydi
    assert durak.beats("7H", "8H", "H")


def test_deal_and_first_attacker():
    for seed in range(30):
        g = make("4p", seed)
        assert all(len(h) == 6 for h in g.hands)
        assert len(g.deck) == 36 - 24 and g.deck[0] == g.trump_card
        assert total(g) == 36
        if g.first_trump:
            s, c = g.first_trump
            assert g.attacker == s
            lows = [x for h in g.hands for x in h if x[1] == g.trump]
            assert min(durak.rank(x) for x in lows) == durak.rank(c)


def test_defend_and_bito():
    g = make()
    setup(g, [["6S", "6D", "9C", "KC", "AC", "7D"], ["7S", "8D", "QH", "TC", "JC", "AD"]],
          deck=["9S", "TS", "JS", "QS", "KS", "AS"])
    g.action(0, "attack", ["6S"])
    assert g.turn == 1 and g.phase() == "defend"
    with pytest.raises(ValueError):
        g.action(1, "beat", ["8D"], 0)
    g.action(1, "beat", ["7S"], 0)
    assert g.turn == 0 and g.phase() == "throw"
    with pytest.raises(ValueError):
        g.action(0, "attack", ["9C"])  # stolda 9 yo'q
    g.action(0, "attack", ["6D"])
    g.action(1, "beat", ["8D"])  # target avtomatik topiladi
    g.action(0, "attack", ["7D"])  # 7 stolda bor
    g.action(1, "beat", ["AD"])
    g.action(0, "pass")
    # bito: hamma kartalar chiqib ketdi, ikkalasi ham 6 tagacha oldi, himoyachi endi hujum qiladi
    assert g.last["type"] == "bito" and len(g.discard) == 6
    assert len(g.hands[0]) == 6 and len(g.hands[1]) == 6
    assert g.attacker == 1 and g.defender == 0 and g.turn == 1
    assert total(g) == 36 - (36 - 18)


def test_take_and_throw_in():
    g = make()
    setup(g, [["6S", "6D", "6C", "9C", "KC", "AC"], ["7S", "8D", "QH", "TC", "JC", "AD"]],
          deck=["9S", "TS", "JS"])
    g.action(0, "attack", ["6S", "6D"])
    g.action(1, "take")
    assert g.taking and g.turn == 0 and g.phase() == "throw"
    with pytest.raises(ValueError):
        g.action(1, "beat", ["7S"], 0)
    g.action(0, "attack", ["6C"])  # ko'tarayotganga qo'shib tashlash
    # boshqa mos karta yo'q - qo'l avtomatik tugaydi
    assert g.last["type"] == "take"
    assert set(["6S", "6D", "6C"]) <= set(g.hands[1])
    assert g.known[1] == {"6S", "6D", "6C"}
    # ko'targan o'yinchi navbatini o'tkazadi: yana 0 hujum qiladi
    assert g.attacker == 0 and g.defender == 1


def test_attack_limit_by_defender_hand():
    g = make()
    setup(g, [["6S", "6D", "6C", "7S", "7D", "7C"], ["AH", "KH"]], deck=[])
    with pytest.raises(ValueError):
        g.action(0, "attack", ["6S", "6D", "6C"])  # himoyachida faqat 2 karta
    g.action(0, "attack", ["6S", "6D"])
    assert g.slots() == 0 and g.can_throw(0) == []


def test_six_card_limit():
    g = make("3p")
    setup(g, [["6S", "6D", "7S", "7D", "8S", "8D"], ["AH", "KH", "QH", "JH", "TH", "9H", "8H", "7H"],
              ["6C", "7C", "8C", "9C", "TC", "JC"]], deck=["AS"])
    g.action(0, "attack", ["6S"])
    for c in ["7H", "8H", "9H", "TH", "JH", "QH"]:
        if g.turn == 1:
            g.action(1, "beat", [c])
        while g.turn != 1 and not g.winner and g.phase() == "throw":
            opts = g.can_throw(g.turn)
            g.action(g.turn, "attack", [opts[0]] if opts else None) if opts else g.action(g.turn, "pass")
            if g.turn == 1:
                break
    assert len(g.table) <= 6 or g.last["type"] in ("bito", "take")


def test_three_players_thrower_order():
    g = make("3p")
    setup(g, [["6S", "9D", "KC", "AC", "QD", "KD"], ["7S", "8D", "QH", "TC", "JC", "AD"],
              ["6D", "6C", "9S", "TS", "JS", "QS"]], deck=["KS", "AS"])
    g.action(0, "attack", ["6S"])
    g.action(1, "beat", ["7S"])
    # hujumchida mos karta yo'q -> avtomatik o'tadi, uchinchi o'yinchi qo'shishi mumkin
    assert g.turn == 2
    assert set(g.can_throw(2)) == {"6D", "6C"}
    g.action(2, "attack", ["6D"])
    g.action(1, "beat", ["8D"])
    assert g.turn == 2 and 0 in g.passed  # yangi karta qo'shilganda ham 0 da mos karta yo'q
    g.action(2, "pass")
    assert g.last["type"] == "bito"
    assert g.attacker == 1 and g.defender == 2


def test_transfer():
    g = make("3p", perevod=True)
    setup(g, [["6S", "9D", "KC", "AC", "7D", "8C"], ["6D", "8D", "QH", "TC", "JC", "AD"],
              ["6C", "7C", "9S", "TS", "JS", "QS"]], deck=["KS", "AS"])
    g.action(0, "attack", ["6S"])
    assert g.can_transfer(1) == ["6D"]
    g.action(1, "transfer", ["6D"])
    assert g.attacker == 1 and g.defender == 2 and g.turn == 2
    assert len(g.table) == 2
    assert g.can_transfer(2) == ["6C"]
    g.action(2, "transfer", ["6C"])
    assert g.defender == 0 and g.attacker == 2
    # yopilgandan keyin o'tkazib bo'lmaydi
    g.action(0, "beat", ["7D"], 1)
    assert g.can_transfer(0) == []


def test_transfer_disabled_without_rule():
    g = make("3p")
    setup(g, [["6S", "9D", "KC", "AC", "7D", "8C"], ["6D", "8D", "QH", "TC", "JC", "AD"],
              ["6C", "7C", "9S", "TS", "JS", "QS"]], deck=["KS"])
    g.action(0, "attack", ["6S"])
    assert g.can_transfer(1) == []
    with pytest.raises(ValueError):
        g.action(1, "transfer", ["6D"])


def test_endgame_durak():
    g = make()
    setup(g, [["6S"], ["7S", "8D"]], deck=[])
    g.action(0, "attack", ["6S"])
    g.action(1, "beat", ["7S"])
    g.action(0, "pass") if g.turn == 0 else None
    assert g.winner == "done" and g.durak == 1 and g.out == [0]
    assert g.side_won(0) and not g.side_won(1)


def test_endgame_draw():
    g = make()
    setup(g, [["6S"], ["7S"]], deck=[])
    g.action(0, "attack", ["6S"])
    g.action(1, "beat", ["7S"])
    assert g.winner == "done" and g.durak is None


def test_hidden_cards():
    g = make("3p", 5)
    st = g.to_json(0)
    assert st["hand"] == g.hands[0]
    assert "hands" not in st
    assert st["hand_counts"] == [6, 6, 6]
    s = str(g.to_json(1))
    for c in g.hands[0]:
        assert f"'{c}'" not in s.replace(f"'{g.trump_card}'", "")


@pytest.mark.parametrize("fmt", ["1v1", "3p", "4p", "6p"])
@pytest.mark.parametrize("perevod", [False, True])
def test_full_games_with_bots(fmt, perevod):
    for seed in range(8):
        g = make(fmt, seed, perevod=perevod)
        steps = 0
        while not g.winner:
            s = g.turn
            g.action(s, *durak.bot_action(g, s, ["easy", "medium"][(s + seed) % 2]))
            steps += 1
            assert total(g) == 36
            assert steps < 2000
        assert g.durak is None or g.durak not in g.out


def test_hard_bot_game():
    g = make("1v1", 3, perevod=True)
    while not g.winner:
        s = g.turn
        g.action(s, *durak.bot_action(g, s, "hard" if s == 0 else "medium"))
    assert total(g) == 36


def test_medium_beats_easy():
    lost = 0
    for seed in range(40):
        g = make("1v1", 100 + seed)
        while not g.winner:
            s = g.turn
            g.action(s, *durak.bot_action(g, s, "medium" if s == 0 else "easy"))
        lost += g.durak == 0
    assert lost <= 8


def test_room_flow():
    with tempfile.TemporaryDirectory() as d:
        from app import config, db
        from app.rooms import RoomManager
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2, 3):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            room = await m.create({"id": 1, "first_name": "U1"}, "durak", fmt="3p", rules={"perevod": True})
            assert room.capacity() == 3 and room.rules == {"perevod": True}
            await m.join(room.code, {"id": 2, "first_name": "U2"})
            await m.join(room.code, {"id": 3, "first_name": "U3"})
            assert room.status == "playing"
            st = room.to_json(1)["state"]
            assert st["kind"] == "durak" and len(st["hand"]) == 6
            # navbatdagi o'yinchi kichik kartasini tashlaydi
            g = room.game
            uid = next(p.user_id for p in room.players if p.seat == g.turn)
            card = g.hands[g.turn][0]
            await m.card_action(room.code, uid, "attack", [card])
            assert [card, None] in g.table
            with pytest.raises(Exception):
                await m.card_action(room.code, uid, "attack", ["ZZ"])
            await m.resign(room.code, 1)
            assert room.status == "finished" and room.result["durak"] == 0
            res = {p["user_id"]: p["result"] for p in room.result["players"]}
            assert res == {1: "loss", 2: "win", 3: "win"}

            bot = await m.create({"id": 1, "first_name": "U1"}, "durak", vs_bot=True, level="hard")
            assert bot.status == "playing" and bot.capacity() == 2

        asyncio.run(run())
