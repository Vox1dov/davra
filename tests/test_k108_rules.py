"""108: qoidalar bo'yicha qo'shimcha testlar (hozirgi tasdiqlangan xatti-harakatni qotiradi)."""
import copy
import random

import pytest

from app import k108
from tests.test_k108 import make, setup


# ---------- oddiy kartalar ----------

@pytest.mark.parametrize("card,ok", [("6S", True), ("9H", True), ("9D", True), ("6H", False), ("TC", False)])
def test_normal_card_matches_suit_or_rank(card, ok):
    g = make()
    setup(g, "9S", [[card, "7D"], ["8D"]])
    assert (card in g.playable(0)) is ok


def test_play_invalid_card_raises_and_changes_nothing():
    g = make()
    setup(g, "9S", [["6H", "7D"], ["8D"]])
    before = (list(g.hands[0]), list(g.pile), g.turn)
    with pytest.raises(ValueError):
        g.action(0, "play", "6H")
    with pytest.raises(ValueError):
        g.action(0, "play", "ZZ")
    assert (g.hands[0], g.pile, g.turn) == before


def test_not_your_turn_rejected():
    g = make()
    setup(g, "9S", [["9H", "7D"], ["9D"]])
    with pytest.raises(ValueError):
        g.action(1, "play", "9D")


def test_play_updates_top_suit_and_turn():
    g = make("3p")
    setup(g, "9S", [["9H", "7D"], ["8D"], ["6D"]])
    g.action(0, "play", "9H")
    assert g.top == "9H" and g.suit == "H" and g.turn == 1 and "9H" not in g.hands[0]


# ---------- Dama ----------

def test_queen_needs_suit_and_sets_it():
    g = make()
    setup(g, "9S", [["QD", "7D"], ["8D"]])
    with pytest.raises(ValueError):
        g.action(0, "play", "QD")
    with pytest.raises(ValueError):
        g.action(0, "play", "QD", "X")
    g.action(0, "play", "QD", "C")
    assert g.suit == "C" and g.top == "QD"


def test_queen_cannot_cover_penalty_current_behavior():
    # tasdiqlangan qaror: jarima paytida Dama tashlab bo'lmaydi
    g = make("3p")
    setup(g, "9S", [["7S", "8D"], ["QH", "7H"], ["9D"]])
    g.action(0, "play", "7S")
    assert g.playable(1) == ["7H"]
    with pytest.raises(ValueError):
        g.action(1, "play", "QH", "S")


# ---------- jarimalar ----------

def test_seven_take_then_turn_passes():
    g = make("3p", seven="2")
    setup(g, "9S", [["7S", "8D"], ["9D"], ["6D"]])
    g.action(0, "play", "7S")
    g.action(1, "take")
    assert len(g.hands[1]) == 3 and g.turn == 2 and g.pending is None


def test_seven_one_card_rule():
    g = make(seven="1")
    setup(g, "9S", [["7S", "8D"], ["9D"]])
    g.action(0, "play", "7S")
    assert g.pending.count == 1


def test_six_cannot_be_answered_by_seven_and_vice_versa():
    g = make(six="2", six_return=True)
    setup(g, "9S", [["6S", "8D"], ["7H", "6H"]])
    g.action(0, "play", "6S")
    assert g.playable(1) == ["6H"]          # 7 6 ga qaytmaydi
    g2 = make(seven="2", six_return=True)
    setup(g2, "9S", [["7S", "8D"], ["6S", "7H"]])
    g2.action(0, "play", "7S")
    assert g2.playable(1) == ["7H"]         # 6 7 ga qaytmaydi


def test_six_return_stacks_when_enabled():
    g = make("3p", six="1", six_return=True)
    setup(g, "9S", [["6S", "8D"], ["6H", "7D"], ["6D", "9C"]])
    g.action(0, "play", "6S")
    g.action(1, "play", "6H")
    g.action(2, "play", "6D")
    assert g.pending.count == 3 and g.turn == 0


def test_king_spades_penalty_four_and_not_returnable():
    g = make("3p", king_spades=True)
    setup(g, "9S", [["KS", "8D"], ["KH", "7H"], ["9D"]])
    g.action(0, "play", "KS")
    assert g.pending.kind == "K" and g.pending.count == 4
    assert g.playable(1) == []
    g.action(1, "take")
    assert len(g.hands[1]) == 6 and g.turn == 2


def test_king_spades_normal_when_disabled():
    g = make("3p")
    setup(g, "9S", [["KS", "8D"], ["KH", "7H"], ["9D"]])
    g.action(0, "play", "KS")
    assert g.pending is None and g.turn == 1


def test_draw_blocked_while_penalty_active():
    g = make("3p")
    setup(g, "9S", [["7S", "8D"], ["9D"], ["6D"]])
    g.action(0, "play", "7S")
    with pytest.raises(ValueError):
        g.action(1, "draw")


# ---------- 8 ----------

def test_eight_next_must_cover_or_draw():
    g = make("3p", eight="next")
    setup(g, "9S", [["8S", "7D"], ["9D", "6C"], ["6D"]])
    g.action(0, "play", "8S")
    assert g.turn == 1 and g.cover == 1
    assert g.playable(1) == []              # 8S ga mos karta yo'q (mast S, qiymat 8)
    g.action(1, "draw")                     # mos kelmasa navbat o'tadi
    assert len(g.hands[1]) == 3 and g.turn == 2 and g.cover is None


def test_eight_self_keeps_turn():
    g = make(eight="self")
    setup(g, "9S", [["8S", "6S", "9D"], ["7D"]])
    g.action(0, "play", "8S")
    assert g.turn == 0 and g.cover == 0 and g.phase() == "cover"
    g.action(0, "play", "6S")
    assert g.cover is None and g.turn in (0, 1)


def test_eight_until_draws_until_match():
    g = make(eight="next", eight_until=True)
    setup(g, "9S", [["8S", "7D"], ["9D", "6C"]])
    g.deck = ["6H", "7C", "AS"]             # oxiridan olinadi: AS (mast S) mos
    g.action(0, "play", "8S")
    g.turn = 1
    g.cover = 1
    g.action(1, "draw")
    assert g.drawn == "AS" or "AS" in g.hands[1]


# ---------- Tuz / 10 / yo'nalish ----------

def test_ace_two_players_gives_turn_back():
    g = make()
    setup(g, "9S", [["AS", "8D", "9D"], ["7D"]])
    g.action(0, "play", "AS")
    assert g.turn == 0


def test_ten_reverse_changes_direction():
    g = make("4p", ten_reverse=True)
    setup(g, "9S", [["TS", "8D"], ["7D"], ["6D"], ["9D"]])
    g.action(0, "play", "TS")
    assert g.direction == -1 and g.turn == 3


def test_ten_does_nothing_when_disabled():
    g = make("4p")
    setup(g, "9S", [["TS", "8D"], ["7D"], ["6D"], ["9D"]])
    g.action(0, "play", "TS")
    assert g.direction == 1 and g.turn == 1


def test_ten_two_players_acts_as_skip():
    g = make(ten_reverse=True)
    setup(g, "9S", [["TS", "8D", "9D"], ["7D"]])
    g.action(0, "play", "TS")
    assert g.turn == 0 and g.direction == 1


# ---------- tortish va koloda ----------

def test_draw_playable_card_must_be_played_or_passed():
    g = make()
    setup(g, "9S", [["6H", "7D"], ["8D"]])
    g.deck = ["TH", "6S"]
    g.action(0, "draw")
    assert g.drawn == "6S" and g.turn == 0
    with pytest.raises(ValueError):
        g.action(0, "draw")
    g.action(0, "play", "6S")
    assert g.turn == 1


def test_draw_unplayable_card_passes_turn():
    g = make()
    setup(g, "9S", [["6H", "7D"], ["8D"]])
    g.deck = ["TH"]
    g.action(0, "draw")
    assert g.turn == 1 and "TH" in g.hands[0]


def test_draw_allowed_with_playable_card_player_choice():
    # 108 uchun qaror: mos karta bo'lsa ham karta olish o'yinchi ixtiyorida
    g = make()
    setup(g, "9S", [["9H", "7D"], ["8D"]])
    g.deck = ["6C"]
    g.action(0, "draw")
    assert "6C" in g.hands[0] and g.drawn == "6C" and g.turn == 0
    # olingach: mos karta (9H) tashlanadi yoki navbat o'tkaziladi
    assert g.playable(0) == ["9H"]
    g.action(0, "play", "9H")
    assert g.turn == 1


def test_voluntary_draw_then_pass_keeps_all_cards():
    g = make()
    setup(g, "9S", [["9H", "7D"], ["8D"]])
    g.deck = ["6C"]
    g.action(0, "draw")
    g.action(0, "pass")
    assert sorted(g.hands[0]) == sorted(["9H", "7D", "6C"]) and g.turn == 1 and g.drawn is None


def test_voluntary_draw_then_play_drawn_card_if_it_matches():
    g = make()
    setup(g, "9S", [["9H", "7D"], ["8D"]])
    g.deck = ["6S"]
    g.action(0, "draw")
    assert set(g.playable(0)) == {"9H", "6S"}
    g.action(0, "play", "6S")
    assert g.top == "6S"


def test_draw_not_allowed_twice_in_one_turn():
    g = make()
    setup(g, "9S", [["9H", "7D"], ["8D"]])
    g.deck = ["6C", "TC"]
    g.action(0, "draw")
    with pytest.raises(ValueError):
        g.action(0, "draw")


def test_eight_cover_is_optional_draw_allowed_even_with_matching_card():
    g = make("3p", eight="next")
    setup(g, "9S", [["8S", "7D"], ["8H", "6C"], ["6D"]])
    g.action(0, "play", "8S")
    assert g.cover == 1 and g.playable(1) == ["8H"]
    g.deck = ["TD"]
    g.action(1, "draw")          # yopish majburiy emas: karta olish mumkin
    assert g.drawn == "TD"
    g.action(1, "pass")          # olingan karta ham tashlanmasa bo'ladi
    assert g.turn == 2 and "TD" in g.hands[1]


def test_eight_self_default_and_on_eight_continues_with_new_suit():
    g = make("1v1")
    assert g.rules["eight"] == "self"
    setup(g, "9S", [["8S", "8H", "7D"], ["6C"]])
    g.action(0, "play", "8S")
    assert g.turn == 0 and g.cover == 0
    g.action(0, "play", "8H")     # 8 ustiga 8: davom etadi, tur o'zgaradi
    assert g.suit == "H" and g.turn == 0 and g.cover == 0
    g.deck = ["TC"]
    g.action(0, "draw")           # yopish majburiy emas: karta olish mumkin
    assert g.turn == 1            # olingan karta mos kelmadi: navbat o'tdi


def test_can_draw_flag_in_json_with_playable_card():
    g = make()
    setup(g, "9S", [["9H", "7D"], ["8D"]])
    assert g.to_json(0)["can_draw"] is True
    g.deck = ["6C"]
    g.action(0, "draw")
    assert g.to_json(0)["can_draw"] is False


def test_empty_deck_reshuffles_pile_keeping_top():
    g = make()
    setup(g, "9S", [["6H", "7D"], ["8D"]])
    g.deck = []
    g.pile = ["6D", "7C", "8C", "9S"]
    g.suit = "S"
    g.action(0, "draw")
    assert g.top == "9S" and len(g.pile) == 1
    assert len(g.hands[0]) == 3
    assert sorted(g.deck + g.hands[0] + [g.pile[0]]) == sorted(["6D", "7C", "8C", "9S", "6H", "7D"])


def test_empty_deck_and_pile_does_not_crash_and_round_ends_when_stuck():
    g = make()
    setup(g, "9S", [["6H", "7D"], ["8D", "7H"]])
    g.deck = []
    g.pile = ["9S"]
    for _ in range(12):
        if g.round_no != 1 or g.winner:
            break
        g.action(g.turn, "draw")
    assert g.round_no > 1 or g.winner


# ---------- g'alaba va hisob ----------

def test_going_out_ends_round_and_scores_others():
    g = make("3p")
    setup(g, "9S", [["9H"], ["AD", "6C"], ["KC", "TD"]])
    g.action(0, "play", "9H")
    lr = g.last_round
    assert lr["first_out"] == 0
    assert lr["added"] == [0, 17, 14]


def test_last_card_special_ace_wins():
    g = make("3p")
    setup(g, "9S", [["AS"], ["7H"], ["6D"]])
    g.action(0, "play", "AS")
    assert g.last_round["first_out"] == 0


def test_last_card_queen_wins_without_suit_issue():
    g = make()
    setup(g, "9S", [["QD"], ["7H"]])
    g.action(0, "play", "QD", "D")
    assert g.last_round["first_out"] == 0


def test_last_card_seven_waits_for_penalty_to_resolve():
    g = make("3p")
    setup(g, "9S", [["7S"], ["8D", "6H"], ["9D", "6D"]])
    g.action(0, "play", "7S")
    assert g.pending is not None and g.last_round is None
    g.action(1, "take")
    assert g.last_round is not None and g.last_round["first_out"] == 0


def test_last_card_eight_must_be_covered():
    g = make(eight="self")
    setup(g, "9S", [["8S"], ["7H", "6D"]])
    g.action(0, "play", "8S")
    assert g.last_round is None and g.turn == 0 and g.phase() == "cover"


def test_exact_108_wins_when_enabled():
    g = make(exact_win=True)
    g.scores = [0, 100]
    setup(g, "9S", [["9H"], ["8D"]])
    g.action(0, "play", "9H")
    assert g.winner == "done" and g.winners == [1]


def test_over_108_loses_and_lowest_wins():
    g = make("3p")
    g.scores = [10, 105, 20]
    setup(g, "9S", [["9H"], ["AD", "6C"], ["TD"]])
    g.action(0, "play", "9H")
    assert g.winner == "done" and g.winners == [0]


# ---------- ko'p kishilik, taslim, ko'rinish ----------

def test_resign_in_multiplayer_continues_game():
    g = make("3p")
    setup(g, "9S", [["9H", "6D"], ["8D", "7D"], ["6C", "TD"]])
    g.resign(1)
    assert g.winner is None and not g.alive[1]
    g.action(0, "play", "9H")
    assert g.turn == 2


def test_resign_two_players_ends_game():
    g = make()
    setup(g, "9S", [["9H"], ["8D"]])
    g.resign(0)
    assert g.winner == "done" and g.winners == [1]


def test_to_json_hides_other_hands_and_survives_reconnect():
    g = make("3p")
    j0 = g.to_json(0)
    j1 = g.to_json(1)
    assert j0["hand"] == g.hands[0] and j1["hand"] == g.hands[1]
    assert "hands" not in j0 and j0["hand_counts"] == [len(h) for h in g.hands]
    # qayta ulanish: bir xil holat ikki marta so'ralsa bir xil javob
    assert g.to_json(0) == j0
    # deepcopy (saqlash/tiklash) holatni o'zgartirmaydi
    assert copy.deepcopy(g).to_json(0) == j0


def test_to_json_playable_only_for_player_on_turn():
    g = make("3p")
    on = g.turn
    other = (on + 1) % 3
    assert "playable" in g.to_json(on)
    assert "playable" not in g.to_json(other)


@pytest.mark.parametrize("seed", range(30))
def test_random_full_game_conserves_cards_and_finishes(seed):
    rnd = random.Random(seed)
    g = make("4p", seed=seed, king_spades=True, ten_reverse=True, six_return=True, eight_until=bool(seed % 2))
    for _ in range(6000):
        if g.winner:
            break
        s = g.turn
        total = sum(len(h) for h in g.hands) + len(g.deck) + len(g.pile)
        assert total == 36
        opts = k108._candidates(g, s)
        kind, card, su = rnd.choice(opts)
        g.action(s, kind, card, su)
    assert g.winner == "done"
