import asyncio
import os
import random
import tempfile

import pytest

from app import bura


def make(fmt="1v1", seed=1, **rules):
    return bura.Game(fmt, bura.clean_rules(rules), random.Random(seed))


def test_card_order_and_points():
    assert bura.beats("KS", "TS", "H")      # o'n qiroldan kuchli
    assert bura.beats("TS", "AS", "H")
    assert not bura.beats("AS", "6S", "H")
    assert bura.beats("AS", "6H", "H")      # kozer uradi
    assert not bura.beats("6H", "AS", "H")  # kozerni oddiy karta urolmaydi
    assert not bura.beats("AS", "AD", "H")  # boshqa mast urolmaydi
    assert sum(bura.points(c) for c in bura.new_deck()) == 120


def test_beat_all_needs_matching():
    # 2 ta karta: ikkalasini alohida-alohida urish kerak
    assert bura.can_beat_all(["7S", "8S"], ["9S", "6H"], "H")
    assert not bura.can_beat_all(["7S", "8S"], ["9S", "6D"], "H")
    assert bura.can_beat_all(["7S", "QS"], ["KS", "8S"], "H")


def test_deal_and_trump():
    g = make()
    assert all(len(h) == 4 for h in g.hands)
    assert len(g.deck) == 28
    assert g.trump == g.trump_card[1]
    assert g.deck[0] == g.trump_card  # ochiq karta oxirida olinadi


def test_lead_must_be_one_suit():
    g = make()
    g.special_seat = None
    g.hands[g.turn] = ["6S", "7S", "8H", "9D"]
    with pytest.raises(ValueError):
        g.action(g.turn, "lead", ["6S", "8H"])
    g.action(g.turn, "lead", ["6S", "7S"])
    assert g.phase() == "respond"


def test_trick_goes_to_last_beater():
    g = make()
    g.special_seat = None
    g.trump = "H"
    a = g.turn
    b = 1 - a
    g.hands[a] = ["7S", "8D", "9D", "6C"]
    g.hands[b] = ["AS", "6D", "7D", "8C"]
    g.action(a, "lead", ["7S"])
    g.action(b, "beat", ["AS"])
    assert g.taken[b] == ["7S", "AS"]
    assert g.turn == b and len(g.hands[a]) == 4 and len(g.hands[b]) == 4


def test_down_keeps_leader_and_must_beat():
    g = make(must_beat=True)
    g.special_seat = None
    g.trump = "H"
    a, b = g.turn, 1 - g.turn
    g.hands[a] = ["7S", "8D", "9D", "6C"]
    g.hands[b] = ["AS", "6D", "7D", "8C"]
    g.action(a, "lead", ["7S"])
    with pytest.raises(ValueError):
        g.action(b, "down", ["6D"])  # urish majburiy


def test_special_offer_and_decline():
    g = make(can_decline=True, only_trumps=False)
    g.table = []
    other = 1 - g.leader
    g.hands[other] = ["6S", "7S", "8S", "9S"]
    g.hands[g.leader] = ["6H", "7D", "8C", "AD"]
    g.declined = set()
    g._check_special()
    assert g.phase() == "offer" and g.turn == other
    g.action(other, "skip")
    assert g.phase() == "lead" and g.turn == g.leader


def test_moskva():
    g = make(moskva=True)
    t = g.trump
    others = [s for s in bura.SUITS if s != t]
    g.hands[0] = ["A" + t, "A" + others[0], "A" + others[1], "6" + others[2]]
    assert sorted(g.special_cards(0)) == sorted(["A" + t, "A" + others[0], "A" + others[1]])
    g2 = make(moskva=True, moskva_all=True)
    g2.hands[0] = ["A" + g2.trump] + ["A" + s for s in bura.SUITS if s != g2.trump][:2] + ["6" + g2.trump]
    assert len(g2.special_cards(0)) == 4


def test_penalties_two_sides():
    g = make(low=30)
    assert g.round_penalties([60, 60], [True, True]) == [0, 0]
    assert g.round_penalties([61, 59], [True, True]) == [0, 2]
    assert g.round_penalties([95, 25], [True, True]) == [0, 4]
    assert g.round_penalties([120, 0], [True, False]) == [0, 6]
    g = make(low=50)
    assert g.round_penalties([75, 45], [True, True]) == [0, 4]


@pytest.mark.parametrize("fmt", list(bura.FORMATS))
def test_full_games_with_bots(fmt):
    for seed in range(15):
        rules = {k: random.Random(seed).random() < 0.5 for k in ("five_cards", "must_beat", "moskva", "konca")}
        g = make(fmt, seed, **rules)
        steps = 0
        while not g.winner:
            seat = g.turn
            kind, cards = bura.bot_action(g, seat, "medium")
            g.action(seat, kind, cards)
            g.to_json(seat)
            steps += 1
            assert steps < 5000
        assert g.losers
        for r in g.history:
            assert sum(r["points"]) == 120


def test_hidden_cards_not_leaked():
    g = make()
    g.special_seat = None
    g.trump = "H"
    a, b = g.turn, 1 - g.turn
    g.hands[a] = ["7S", "8D", "9D", "6C"]
    g.hands[b] = ["6D", "7D", "8C", "9C"]
    g.action(a, "lead", ["7S", ][:1])
    view_b = g.to_json(b)
    assert view_b["hand"] == g.hands[b]
    view_a = g.to_json(a)
    assert "hand" in view_a and set(view_a["hand"]).isdisjoint(g.hands[b])
    g.action(b, "down", ["6D"])
    # yopiq tashlangan karta raqibga ko'rinmaydi
    plays = g.to_json(a)["last_trick"]["plays"]
    assert plays[1]["cards"] == ["XX"]


def test_room_flow_vs_bot():
    with tempfile.TemporaryDirectory() as d:
        os.environ["DB_PATH"] = os.path.join(d, "t.db")
        from app import config, db
        from app.rooms import RoomManager
        config.DB_PATH = os.environ["DB_PATH"]

        async def run():
            await db.init()
            await db.upsert_user(1, "Ali", "", "", "")
            m = RoomManager()
            room = await m.create({"id": 1, "first_name": "Ali"}, "bura", vs_bot=True, level="easy")
            assert room.status == "playing" and room.capacity() == 2
            data = room.to_json(1)
            assert data["state"]["kind"] == "bura" and len(data["state"]["hand"]) == 4
            await m.resign(room.code, 1)
            assert room.status == "finished"
            assert room.result["players"][0]["result"] == "loss"

            r2 = await m.create({"id": 1, "first_name": "Ali"}, "bura", fmt="2v2")
            assert r2.capacity() == 4 and r2.status == "waiting"
            for uid in (2, 3, 4):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
                await m.join(r2.code, {"id": uid, "first_name": f"U{uid}"})
            assert r2.status == "playing"
            assert [p.seat for p in r2.players] == [0, 1, 2, 3]

        asyncio.run(run())


def test_k108_room_flow():
    with tempfile.TemporaryDirectory() as d:
        from app import config, db
        from app.rooms import RoomManager
        config.DB_PATH = os.path.join(d, "t.db")

        async def run():
            await db.init()
            for uid in (1, 2, 3):
                await db.upsert_user(uid, f"U{uid}", "", "", "")
            m = RoomManager()
            room = await m.create({"id": 1, "first_name": "U1"}, "k108", fmt="3p", rules={"six": "cover"})
            assert room.capacity() == 3 and room.rules["six"] == "cover"
            await m.join(room.code, {"id": 2, "first_name": "U2"})
            await m.join(room.code, {"id": 3, "first_name": "U3"})
            assert room.status == "playing"
            st = room.to_json(1)["state"]
            assert st["kind"] == "k108" and len(st["hand"]) == 4
            await m.resign(room.code, 1)
            assert room.status == "playing"  # 3 kishilikda qolganlar davom etadi
            await m.resign(room.code, 2)
            assert room.status == "finished"
            assert room.result["winners"] == [2]

        asyncio.run(run())


def test_standard_only_trumps_out_of_turn():
    """Standart: navbatsiz faqat 4 ta kozer; boshqa mastdagi 4 ta karta yurmaydi."""
    g = bura.Game("1v1", bura.clean_rules({}))
    other = next(s for s in "SHDC" if s != g.trump)
    g.hands[0] = [r + other for r in "6789"]
    assert g.special_cards(0) is None
    g.hands[0] = [r + g.trump for r in "6789"]
    assert len(g.special_cards(0)) == 4
    g2 = bura.Game("1v1", bura.clean_rules({"only_trumps": False}))
    other = next(s for s in "SHDC" if s != g2.trump)
    g2.hands[0] = [r + other for r in "6789"]
    assert len(g2.special_cards(0)) == 4


def test_done_trick_survives_new_round_and_hides_down_cards():
    """Animatsiya uchun oxirgi qo'l raund almashganda ham yuboriladi; yopiq kartalar raqibga ko'rinmaydi."""
    g = make()
    a = g.leader
    b = 1 - a
    g.deck = []
    g.special_seat = None
    g.hands[a], g.hands[b] = ["9S"], ["6S"]
    rnd = g.round_no
    g.action(a, "lead", ["9S"])
    assert g.to_json(a)["trick"]["no"] == 0
    g.action(b, "down", ["6S"])
    assert g.round_no == rnd + 1 and g.last_trick is None
    ta, tb = g.to_json(a)["trick"], g.to_json(b)["trick"]
    assert ta["no"] == 1 and ta["winner"] == a
    assert ta["plays"][1]["cards"] == ["XX"] and tb["plays"][1]["cards"] == ["6S"]


def _to_last_refill(g):
    """Dastada 2 ta karta qolgan holat: yurgan o'yinchi yopiq kartani, raqib ochiq kozerni oladi."""
    a = g.leader
    g.special_seat = None
    g.trump_card, g.trump = "6H", "H"
    g.deck = ["6H", "KS"]
    g.hands[a], g.hands[1 - a] = ["9D", "7C", "8C", "7D"], ["6D", "6C", "9C", "8D"]
    return a


def test_last_closed_card_becomes_trump():
    g = make()
    a = _to_last_refill(g)
    g.declined = {a}
    g.action(a, "lead", ["9D"])
    assert g.to_json(a)["new_trump"] is None
    g.action(1 - a, "down", ["6D"])
    assert not g.deck and "KS" in g.hands[a] and "6H" in g.hands[1 - a]
    assert g.trump == "S" and not g.declined
    for s in (0, 1):  # yangi kozer hammaga ko'rinadi
        assert g.to_json(s)["trump"] == "S" and g.to_json(s)["new_trump"] == "KS"
    # eski kozer endi oddiy karta
    assert not bura.beats("7C", "6H", g.trump) and bura.beats("7C", "KS", g.trump)
    g._start_round()
    assert g.new_trump is None and g.trump == g.trump_card[1]


def test_last_trump_rule_can_be_off_and_old_rooms_keep_working():
    for change in (lambda r: r.update(last_trump=False), lambda r: r.pop("last_trump")):
        g = make()
        change(g.rules)
        a = _to_last_refill(g)
        g.action(a, "lead", ["9D"])
        g.action(1 - a, "down", ["6D"])
        assert not g.deck and g.trump == "H" and g.new_trump is None


def test_last_trump_new_four_trumps_can_go_out_of_turn():
    g = make()
    a = _to_last_refill(g)
    g.deck = ["6H", "KS", "9H", "QS"]  # bittadan emas, ikkitadan olinadi: raqibga KS va 6H
    g.hands[a], g.hands[1 - a] = ["9D", "8D", "7C", "8C"], ["7D", "6D", "6C", "9C"]
    g.action(a, "lead", ["9D", "8D"])
    g.action(1 - a, "down", ["7D", "6D"])
    assert g.trump == "S" and "KS" in g.hands[1 - a]
    g.hands[1 - a] = ["6S", "7S", "8S", "KS"]
    g._check_special()
    assert g.phase() == "offer" and g.turn == 1 - a
