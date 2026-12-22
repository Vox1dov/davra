import random

import pytest

from app import k108


def make(fmt="1v1", seed=1, **rules):
    return k108.Game(fmt, k108.clean_rules(rules), random.Random(seed))


def setup(g, top, hands, suit=None):
    g.pile = [top]
    g.suit = suit or top[1]
    for i, h in enumerate(hands):
        g.hands[i] = list(h)
    g.turn = 0
    g.pending = None
    g.cover = None
    g.drawn = None
    g.direction = 1


def test_match_suit_rank_and_queen():
    g = make()
    setup(g, "9S", [["6S", "9H", "TD", "QC"], ["7D"]])
    assert set(g.playable(0)) == {"6S", "9H", "QC"}
    with pytest.raises(ValueError):
        g.action(0, "play", "QC")  # mast tanlanmagan
    g.action(0, "play", "QC", "D")
    assert g.suit == "D" and g.turn == 1


def test_seven_penalty_and_return():
    g = make("3p", seven="2")
    setup(g, "9S", [["7S", "8D"], ["7H", "6D"], ["9D", "TD"]])
    g.action(0, "play", "7S")
    assert g.pending.count == 2 and g.turn == 1
    assert g.playable(1) == ["7H"]
    g.action(1, "play", "7H")
    assert g.pending.count == 4 and g.turn == 2
    g.action(2, "take")
    assert len(g.hands[2]) == 6 and g.turn == 0


def test_six_chain_default_one_then_plus_one_each():
    g = make()
    assert g.rules["six"] == "1" and g.rules["six_return"] is True
    setup(g, "9S", [["6S", "6D", "8D"], ["6H", "6C", "7D"]])
    g.action(0, "play", "6S")
    assert g.pending.count == 1 and g.turn == 1
    g.action(1, "play", "6H")                  # qaytardi: 2 ta, menga qarshi
    assert g.pending.count == 2 and g.turn == 0
    g.action(0, "play", "6D")                  # yana qaytardim: 3 ta
    assert g.pending.count == 3 and g.turn == 1
    g.action(1, "play", "6C")                  # jami 4 ta 6 ishlatildi: 4 ta jarima
    assert g.pending.count == 4 and g.turn == 0
    n = len(g.hands[0])
    g.action(0, "take")
    assert len(g.hands[0]) == n + 4 and g.turn == 1


def test_six_return_is_optional_take_instead():
    g = make()
    setup(g, "9S", [["6S", "8D"], ["6H", "7D"]])
    g.action(0, "play", "6S")
    assert g.playable(1) == ["6H"]
    g.action(1, "take")
    assert len(g.hands[1]) == 3 and g.turn == 0


def test_six_modes():
    g = make(six="1", six_return=False)
    setup(g, "9S", [["6S", "8D"], ["6H", "7D"]])
    g.action(0, "play", "6S")
    assert g.pending.count == 1 and g.playable(1) == []  # 6 ga 6 o'chiq
    g.action(1, "take")
    assert len(g.hands[1]) == 3 and g.turn == 0
    g = make(six="cover")
    setup(g, "9S", [["6S", "8S", "9D"], ["7D"]])
    g.action(0, "play", "6S")
    assert g.turn == 0 and g.phase() == "cover"
    g.action(0, "play", "8S")


def test_ace_skips():
    g = make("3p")
    setup(g, "9S", [["AS", "8D"], ["7H"], ["9D"]])
    g.action(0, "play", "AS")
    assert g.turn == 2


def test_round_scoring_and_108_reset():
    g = make()
    setup(g, "9S", [["9H"], ["AS", "TD", "KC"]])
    g.scores = [0, 83]
    g.action(0, "play", "9H")
    assert g.last_round["added"] == [0, 25]
    assert g.scores == [0, 0]  # aynan 108 -> 0


def test_over_108_ends_game():
    g = make()
    setup(g, "9S", [["9H"], ["AS", "TD"]])
    g.scores = [0, 100]
    g.action(0, "play", "9H")
    assert g.winner == "done" and g.winners == [0]


def test_full_games():
    for seed in range(40):
        rr = random.Random(seed)
        fmt = rr.choice(list(k108.FORMATS))
        g = make(fmt, seed, six=rr.choice(["1", "2", "cover"]), eight=rr.choice(["next", "self"]),
                 till_one=rr.random() < .5, eliminate=rr.random() < .5, ten_reverse=True, king_spades=True)
        steps = 0
        while not g.winner:
            s = g.turn
            g.action(s, *k108.bot_action(g, s, "medium"))
            steps += 1
            assert steps < 20000
        assert g.winners
