"""Landmarks of Kolkata, Hyderabad, Lucknow, Agra and Patna."""
from landmark_kit import Model, arched_wall, octagon, chamfered, math, TAU


def howrah_bridge():
    """Cantilever truss over the Hooghly, running along the forward axis."""
    m = Model()
    deck, tower = 11.0, 82.0
    half_main, anchor, cantilever = 228.5, 99.0, 143.0
    end = half_main + anchor
    m.box("steel", 0, 0, deck - 1.4, 28, end * 2, 1.2)
    m.box("road", 0, 0, deck - 0.2, 20, end * 2, 0.25)
    for x in (-12.2, 12.2):
        m.box("paving", x, 0, deck - 0.2, 3.6, end * 2, 0.3)
        m.box("steel", x * 1.15, 0, deck, 0.25, end * 2, 1.2)

    def top(y):
        a = abs(y)
        if a >= half_main:
            return deck + 4 + (tower - deck - 4) * max(0, (end - a) / anchor) ** 1.6
        d = half_main - a
        if d <= cantilever:
            return tower - (tower - 34) * math.sin(d / cantilever * math.pi / 2)
        # Suspended centre span with its own gentle arch.
        return 34 + 8 * math.sin((d - cantilever) / (half_main - cantilever) * math.pi / 2)

    def bottom(y):
        a = abs(y)
        if a >= half_main:
            return deck + 2
        d = half_main - a
        if d <= cantilever:
            return deck + 2 + 16 * math.sin(min(1, d / cantilever) * math.pi / 2)
        return deck + 18

    panels = 36
    ys = [-end + 2 * end * i / panels for i in range(panels + 1)]
    for x in (-11.0, 11.0):
        for i, (y0, y1) in enumerate(zip(ys, ys[1:])):
            m.tube("steel", (x, y0, top(y0)), (x, y1, top(y1)), 0.75)
            m.tube("steel", (x, y0, bottom(y0)), (x, y1, bottom(y1)), 0.6)
            m.tube("steel", (x, y1, bottom(y1)), (x, y1, top(y1)), 0.4)
            zig = (bottom(y0), top(y1)) if i % 2 else (top(y0), bottom(y1))
            m.tube("steel", (x, y0, zig[0]), (x, y1, zig[1]), 0.3)
            if bottom(y1) > deck + 3:
                m.tube("steel", (x, y1, deck), (x, y1, bottom(y1)), 0.18)
    for y in ys[2:-2:2]:
        if top(y) - bottom(y) > 8:
            m.tube("steel", (-11, y, top(y)), (11, y, top(y)), 0.35)
            m.tube("steel", (-11, y, top(y) - 4), (11, y, top(y)), 0.22)
            m.tube("steel", (11, y, top(y) - 4), (-11, y, top(y)), 0.22)
    # The main towers on their river piers.
    for y in (-half_main, half_main):
        for x in (-11.0, 11.0):
            m.tube("steel", (x * 1.1, y - 6, deck - 1), (x, y, tower + 2), 1.5)
            m.tube("steel", (x * 1.1, y + 6, deck - 1), (x, y, tower + 2), 1.5)
            m.tube("steel", (x, y, tower - 4), (x, y, tower + 5), 0.9)
        for z in (tower - 8, tower, deck + 24):
            m.tube("steel", (-11, y, z), (11, y, z), 0.8)
        m.tube("steel", (-11, y, deck + 24), (11, y, tower - 8), 0.35)
        m.tube("steel", (11, y, deck + 24), (-11, y, tower - 8), 0.35)
        m.box("granite_dark", 0, y, -9, 40, 22, deck + 6.5)
    for y in (-end, end):
        m.box("granite", 0, y, -9, 34, 16, deck + 8.8)
    return m.build("howrah_bridge")


def victoria_memorial():
    m = Model()
    m.box("paving", 0, -30, -9, 150, 150, 9.05)
    m.box("green", -44, -62, 0.05, 46, 56, 0.1)
    m.box("green", 44, -62, 0.05, 46, 56, 0.1)
    for x in (-44, 44):
        m.box("water", x, -62, 0.15, 30, 14, 0.12)
    m.box("marble_shade", 0, 0, 0, 108, 66, 4)
    for k in range(8):
        m.box("marble", 0, -41 + k * 1.1, 0, 24, 1.2, 0.5 * (k + 1))
    body = (0, 0, 92, 50)
    m.box("marble", 0, 0, 4, 92, 50, 14)
    m.windows("window_glow", body, "fblr", 5.2, 2.6, 5.4, 4.6, "round", 3, 0.08, "marble_shade")
    m.windows("window_glow", body, "fblr", 12.2, 1.8, 3.6, 4.6, "flat", 3, 0.08, "marble_shade")
    m.cornice("marble_shade", body, 17.6, 1.1, 0.9)
    m.box("marble", 0, 0, 18.5, 88, 46, 1.6)
    for x in range(-40, 41, 4):
        for y in (-23, 23):
            m.box("marble", x, y, 20.1, 0.8, 0.8, 1.2)
    # Central pediment portico with its Ionic columns.
    porch = (0, -27, 26, 4)
    for x in (-11, -7, -3, 3, 7, 11):
        m.cylinder("marble", x, -28, 4, 0.9, 12.5, 10)
    m.box("marble", 0, -26.5, 16.5, 26, 6, 1.6)
    m.facade("marble", porch, "f", [(-13, 18.1), (13, 18.1), (0, 23.5)], -3, 1.5)
    m.window("sandstone_dark", porch, "f", 0, 4.2, 8, 11, "round", -1.0)
    # The great dome on its colonnaded drum, crowned by the Angel of Victory.
    m.lathe("marble", 0, 2, [(16, 20), (16, 25)], 24)
    for k in range(24):
        a = k * TAU / 24
        m.cylinder("marble", 14.6 * math.cos(a), 2 + 14.6 * math.sin(a), 25, 0.55, 7, 6)
    m.lathe("marble_shade", 0, 2, [(12.4, 25), (12.4, 32)], 24)
    m.lathe("marble", 0, 2, [(15.6, 32), (15.6, 33.2)], 24)
    m.dome("marble", 0, 2, 33.2, 13.4, 13, 24)
    m.lathe("marble", 0, 2, [(3, 45.6), (3, 49), (0.2, 50.5)], 12)
    m.lathe("bronze", 0, 2, [(0.7, 50.4), (0.35, 52.4), (0.6, 53.2), (0.18, 54), (0.25, 54.7), (0.05, 55.2)], 8)
    for side in (-1, 1):
        m.mesh([(0, 2, 53.4), (side * 2.2, 2.4, 54.8), (side * 1.6, 2.2, 52.6)], [(0, 1, 2)], "bronze")
        m.mesh([(0, 2, 53.4), (side * 1.6, 2.2, 52.6), (side * 2.2, 2.4, 54.8)], [(0, 1, 2)], "bronze")
    # Four corner towers with domed kiosks and the flanking little domes.
    for x in (-45, 45):
        for y in (-24, 24):
            m.prism("marble", octagon(x, y, 7), 4, 24)
            m.prism("marble_shade", octagon(x, y, 7.6), 17.6, 18.6)
            m.chhatri(x, y, 24, 5.4, 5, "marble", "marble", 8, False)
    for x in (-16, 16):
        for y in (-12, 16):
            m.chhatri(x, y, 20, 3.4, 4, "marble", "marble", 8, False)
    for x in (-60, 60):
        m.cylinder("bronze", x, -58, 0, 0.25, 7, 6)
    m.box("bronze", 0, -74, 0, 5, 5, 4)
    m.lathe("bronze", 0, -74, [(1.6, 4), (1.2, 6), (0.7, 7), (0.8, 8), (0.05, 8.6)], 8)
    return m.build("victoria_memorial")


def howrah_station():
    m = Model()
    m.box("paving", 0, -6, -9, 200, 60, 9.1)
    main = (0, 6, 168, 24)
    m.box("brick", 0, 6, 0, 168, 24, 15)
    for z, out in ((5.0, 0.6), (10.0, 0.35), (14.6, 0.9)):
        m.cornice("sandstone_pale" if z > 10 else "cream_light", main, z, out, 0.5)
    for z, h in ((0.4, 4.4), (5.6, 4.0), (10.6, 3.6)):
        m.windows("window_glow", main, "fblr", z, 2.4, h, 4.2, "round", 2, 0.08, "cream_light")
    m.merlons("brick", (-84, -6), (84, -6), 15.5, (1.2, 0.8, 1.2), 3.4)
    # Towers: tall square ones with pyramid roofs, paired around the centre.
    for x, h in ((-80, 26), (-48, 30), (-16, 38), (16, 38), (48, 30), (80, 26)):
        tower = (x, -6, 10, 10)
        m.box("brick", x, -6, 0, 10, 10, h)
        m.windows("window_glow", tower, "f", 0.4, 3.6, 8, 6, "round", 1, 0.1, "cream_light")
        for z in (11, h - 8):
            m.windows("window_glow", tower, "flr", z, 1.6, 4, 2.8, "round", 1.2, 0.1, "cream_light")
        for z in (10, h - 1.2):
            m.cornice("cream_light", tower, z, 0.6, 0.6)
        m.lathe("terracotta", x, -6, [(7.4, h - 0.6), (0.3, h + 7)], 4, TAU / 8)
        m.finial(x, -6, h + 6.8, 2.2)
        for dx in (-4.6, 4.6):
            for dy in (-4.6, 4.6):
                m.lathe("cream_light", x + dx, -6 + dy, [(0.7, h - 0.6), (0.55, h + 1.6), (0.05, h + 3)], 6)
    # Arcaded central porch and clock.
    for x in range(-9, 10, 6):
        block = (x, -12, 6, 1)
        m.facade("cream_light", block, "f", arched_wall(6, 8, 4.2, 4.5, 7), -1, 0.4)
    m.box("brick", 0, -9, 8, 24, 7, 0.8)
    clock = (0, -6.1, 14, 1)
    disc = [(2.2 * math.cos(k * TAU / 16), 19 + 2.2 * math.sin(k * TAU / 16)) for k in range(16)]
    m.box("brick", 0, -5, 15, 14, 2, 8)
    m.panel("cream_light", clock, "f", disc, 0.2)
    m.panel("lamp_glow", clock, "f", [(u * 0.82, (z - 19) * 0.82 + 19) for u, z in disc], 0.3)
    m.panel("dark", clock, "f", [(-0.12, 19), (0.12, 19), (0.12, 20.6), (-0.12, 20.6)], 0.36)
    m.panel("dark", clock, "f", [(0, 18.88), (1.2, 18.88), (1.2, 19.12), (0, 19.12)], 0.36)
    m.loft("terracotta", [[(x, p, z) for p, z in ((-6, 15.4), (18, 15.4), (6, 20))] for x in (-82, 82)])
    return m.build("howrah_station")


def charminar():
    m = Model()
    m.box("paving", 0, 0, -9, 52, 52, 9.1)
    side = 20
    for face, block in (("f", (0, 0, side, side)), ("b", (0, 0, side, side)), ("l", (0, 0, side, side)), ("r", (0, 0, side, side))):
        m.facade("sandstone_pale", block, face, arched_wall(side, 20, 11, 9, 17), -3.2, 0)
        m.window("sandstone_buff", block, face, 0, 0.1, 13.4, 18.4, "point", -0.02)
        for u in (-7.8, 7.8):
            for z in (2.4, 8.4, 14.2):
                m.window("sandstone_dark", block, face, u, z, 2.4, 4.2, "point", 0.08)
        for u in (-7.6, -5, 5, 7.6):
            m.window("sandstone_dark", block, face, u, 19.2, 1.4, 1.4, "round", 0.08)
    body = (0, 0, side, side)
    m.cornice("cream_light", body, 20, 0.8, 0.8)
    m.box("sandstone_pale", 0, 0, 20.8, side - 1, side - 1, 0.4)
    # Upper floor: a double arcade and the small mosque.
    for face in "fblr":
        for k in range(8):
            u = -8 + k * 16 / 7
            x, y, _ = Model.point((0, 0, side - 2, side - 2), face, u, 0, 0)
            block = (x, y, 2.0 if face in "fb" else 0.6, 0.6 if face in "fb" else 2.0)
            m.facade("cream_light", block, face, arched_wall(2.2, 4.6, 1.5, 2.6, 4), -0.3, 0.1)
    m.cornice("sandstone_pale", (0, 0, side - 2, side - 2), 25.8, 0.5, 0.5)
    for face in "fblr":
        for k in range(9):
            u = -8 + k * 2
            x, y, _ = Model.point((0, 0, side - 2, side - 2), face, u, 0, 0.2)
            m.dome("sandstone_pale", x, y, 26.3, 0.45, 0.9, 6, True)
    m.box("sandstone_pale", 0, 0, 26.3, 12, 12, 3.4)
    m.windows("window_glow", (0, 0, 12, 12), "fblr", 26.6, 1.4, 2.6, 2.6, "point", 1, 0.08)
    # The four minarets.
    for x in (-side / 2 - 0.4, side / 2 + 0.4):
        for y in (-side / 2 - 0.4, side / 2 + 0.4):
            m.prism("sandstone_pale", octagon(x, y, 3), 0, 24)
            m.lathe("sandstone_pale", x, y, [(2.3, 24), (2.0, 42)], 10)
            for z, r in ((20, 4.0), (31, 3.3), (40.5, 3.1)):
                m.lathe("cream_light", x, y, [(2.1, z - 1.4), (r, z), (r, z + 0.4), (2.2, z + 0.4)], 10, 0, 0.1)
                m.lathe("sandstone_buff", x, y, [(r - 0.15, z + 0.4), (r - 0.15, z + 1.3)], 10)
            m.lathe("sandstone_pale", x, y, [(1.9, 42), (1.8, 48)], 8)
            m.lathe("cream_light", x, y, [(1.6, 47), (2.8, 48), (2.8, 48.4), (1.8, 48.4)], 10, 0, 0.1)
            m.dome("sandstone_pale", x, y, 48.4, 2.1, 4.2, 12, True)
            m.finial(x, y, 52.4, 3.4, "gold")
    # Clock faces on each side above the arch.
    for face in "fblr":
        disc = [(1.1 * math.cos(k * TAU / 12), 23 + 1.1 * math.sin(k * TAU / 12)) for k in range(12)]
        m.panel("cream_light", body, face, disc, 0.3)
        m.panel("dark", body, face, [(-0.08, 23), (0.08, 23), (0.08, 23.8), (-0.08, 23.8)], 0.36)
    return m.build("charminar")


def buddha_statue():
    """The monolithic Buddha on its island in Hussain Sagar."""
    m = Model()
    m.lathe("rock", 0, 0, [(16, -9), (15, -1), (13, 0.8), (10, 1.6)], 14)
    m.lathe("granite", 0, 0, [(8, 1.6), (8, 2.6), (6, 2.6), (6, 4), (4.4, 4), (4.4, 5.4)], 16)
    for k in range(20):
        a = k * TAU / 20
        m.box("granite_dark", 12 * math.cos(a), 12 * math.sin(a), 1.2, 0.5, 0.5, 1.2, a)
    # Standing figure: robe, torso, head with ushnisha and the raised right hand.
    stone = "granite_dark"
    m.lathe(stone, 0, 0, [(2.6, 5.4), (2.2, 9), (1.9, 12.5), (2.3, 15.5), (2.55, 17.3), (2.2, 18.2), (0.9, 19.2)], 14, 0, 0, 0.62)
    m.lathe(stone, 0, 0, [(0.8, 18.9), (1.35, 19.9), (1.4, 20.8), (1.05, 21.7), (0.55, 22.1), (0.75, 22.4), (0.45, 22.9), (0.05, 23.3)], 14, 0, 0, 0.9)
    for side in (-1, 1):
        m.tube(stone, (side * 2.3, 0, 17.6), (side * 2.75, 0, 13.6), 0.55, 6)
        m.box(stone, side * 1.25, 0, 20.1, 0.25, 0.35, 1.4)
    m.tube(stone, (2.75, 0, 13.6), (1.6, -1.7, 15.2), 0.45, 6)
    m.box(stone, 1.5, -1.9, 15.2, 0.75, 0.3, 1.4)
    m.tube(stone, (-2.75, 0, 13.6), (-2.6, -0.3, 10.8), 0.45, 6)
    return m.build("buddha_statue")


def cyber_towers():
    m = Model()
    m.box("paving", 0, 0, -9, 100, 100, 9.1)
    m.box("green", 0, -38, 0.1, 60, 16, 0.15)
    m.lathe("water", 0, -38, [(6, 0.1), (6, 0.35)], 16)
    floors, fh = 10, 4.2

    def arc(r, a0, a1, z, n=10):
        return [(r * math.cos(a0 + (a1 - a0) * i / n), r * math.sin(a0 + (a1 - a0) * i / n), z) for i in range(n + 1)]

    # Four curved wings around the drum, banded in glass and pink granite.
    for q in range(4):
        a = q * TAU / 4 + TAU / 8
        a0, a1 = a - 0.68, a + 0.68
        for f in range(floors):
            z0 = f * fh
            for material, r0, r1, lo, hi in (("rose", 17, 40, z0, z0 + 1.3), ("glass", 17.5, 39.4, z0 + 1.3, z0 + fh)):
                ring = lambda z: arc(r1, a0, a1, z) + list(reversed(arc(r0, a0, a1, z)))
                m.loft(material, [ring(lo), ring(hi)])
        top = floors * fh
        m.loft("rose", [arc(40.4, a0, a1, top) + list(reversed(arc(16.6, a0, a1, top))), arc(40.4, a0, a1, top + 1.2) + list(reversed(arc(16.6, a0, a1, top + 1.2)))])
        for end in (a0, a1):
            for r in (20, 30, 39.6):
                m.cylinder("cream_light", r * math.cos(end), r * math.sin(end), 0, 0.8, top + 1.2, 6)
    core = floors * fh + 1
    m.cylinder("glass", 0, 0, 0, 17, core + 6, 24)
    for z in range(0, int(core) + 6, int(fh * 2)):
        m.lathe("cream_light", 0, 0, [(17.4, z), (17.4, z + 0.6)], 24)
    m.lathe("steel", 0, 0, [(18, core + 6), (18, core + 7.2)], 24)
    m.dome("glass", 0, 0, core + 7.2, 14, 7, 24)
    m.cylinder("steel", 0, 0, core + 13.5, 0.3, 8, 6, 0.1)
    for q in range(4):
        a = q * TAU / 4
        block = (38 * math.cos(a), 38 * math.sin(a), 10, 10)
        m.box("cream_light", block[0], block[1], 0, 9, 9, 6, a)
    return m.build("cyber_towers")


def charbagh_station():
    m = Model()
    m.box("paving", 0, -8, -9, 200, 70, 9.1)
    main = (0, 8, 176, 26)
    m.box("sandstone_red", 0, 8, 0, 176, 26, 13)
    for z, out in ((6.2, 0.6), (12.6, 0.9)):
        m.cornice("cream_light", main, z, out, 0.55)
    m.windows("window_glow", main, "fblr", 0.3, 3.0, 5.2, 4.6, "point", 2, 0.08, "cream_light")
    m.windows("window_glow", main, "fblr", 7.4, 1.8, 4.2, 3.1, "point", 2, 0.08, "cream_light")
    for x in range(-86, 87, 4):
        m.box("cream_light", x, -5, 13.5, 0.7, 0.7, 1.2)
    # Projecting bays with domes: centre, quarter points and ends.
    for x, w, h, r in ((0, 26, 19, 6.4), (-42, 14, 16, 3.8), (42, 14, 16, 3.8), (-80, 16, 17, 4.4), (80, 16, 17, 4.4)):
        bay = (x, -6, w, 8)
        m.box("sandstone_red", x, -6, 0, w, 8, h)
        m.facade("cream_light", bay, "f", arched_wall(w * 0.72, h - 3, w * 0.5, h * 0.45, h - 5.5), -0.4, 0.6)
        m.window("dark", bay, "f", 0, 0.2, w * 0.46, h * 0.64, "point", 0.1)
        m.cornice("cream_light", bay, h, 0.9, 0.7)
        m.lathe("cream_light", x, -4, [(r * 1.08, h + 0.7), (r * 1.08, h + 3.2)], 8, TAU / 16)
        m.dome("marble", x, -4, h + 3.2, r, r * 1.35, 16, True)
        m.finial(x, -4, h + 3.2 + r * 1.3, r * 0.7)
        for dx in (-w / 2, w / 2):
            m.prism("sandstone_red", octagon(x + dx, -10, 1.4), 0, h + 1.5)
            m.chhatri(x + dx, -10, h + 1.5, 1.9, 2.6, "cream_light", "marble", 8, True)
    for x in (-64, -54, -28, -18, 18, 28, 54, 64):
        m.chhatri(x, -4, 14.6, 2.4, 3, "cream_light", "marble", 8, True)
    for x in (-70, -35, -12, 12, 35, 70):
        m.chhatri(x, 16, 14.6, 1.7, 2.2, "cream_light", "marble", 6, True)
    # Porch over the forecourt.
    for x in range(-12, 13, 6):
        m.box("cream_light", x, -16, 0, 0.9, 0.9, 5)
    m.box("sandstone_red", 0, -13.5, 5, 28, 7, 0.9)
    m.box("green", 0, -32, 0.1, 80, 14, 0.15)
    return m.build("charbagh_station")


def rumi_darwaza():
    m = Model()
    m.box("paving", 0, 0, -9, 96, 40, 9.1)
    main = (0, 0, 34, 12)
    m.facade("sandstone_buff", main, "f", [(u, z) for u, z in arched_wall(34, 22, 14, 10, 18.5)], -12, 0)
    for face in "fb":
        m.window("cream_light", main, face, 0, 0.1, 18.6, 21.4, "point", -0.03)
        m.window("sandstone_pale", main, face, 0, 0.1, 16.4, 20.2, "point", -0.01)
        # Rays of flower buds following the great arch.
        for k in range(17):
            a = math.pi * k / 16
            u = -10.4 * math.cos(a)
            z = 10 + 11.6 * math.sin(a)
            x, y, _ = Model.point(main, face, u, z, 0.2)
            x2, y2, _ = Model.point(main, face, u * 1.2, z, 0.3)
            z2 = 10 + 13.8 * math.sin(a)
            m.tube("cream_light", (x, y, z), (x2, y2, z2), 0.14, 3)
            m.lathe("cream_light", x2, y2, [(0.15, z2), (0.55, z2 + 0.45), (0.05, z2 + 1.3)], 5)
        for u in (-13.6, 13.6):
            m.window("sandstone_dark", main, face, u, 0.2, 4, 7, "point", 0.1)
            m.window("sandstone_dark", main, face, u, 10, 3.6, 6, "point", 0.1)
    m.cornice("cream_light", main, 22, 0.7, 0.7)
    m.merlons("sandstone_buff", (-17, -6), (17, -6), 22.7, (0.7, 0.5, 1.1), 1.4)
    m.merlons("sandstone_buff", (-17, 6), (17, 6), 22.7, (0.7, 0.5, 1.1), 1.4)
    # The octagonal pavilion on top.
    m.prism("sandstone_buff", octagon(0, 0, 5.6), 22.7, 24)
    m.chhatri(0, 0, 24, 5, 5.4, "cream_light", "sandstone_buff", 8, True)
    for x in (-17, 17):
        m.lathe("sandstone_buff", x, 0, [(2.8, 0), (2.5, 24)], 8)
        m.chhatri(x, 0, 24, 2.4, 3, "cream_light", "sandstone_pale", 8, True)
    for side in (-1, 1):
        wing = (side * 30, 0, 26, 8)
        m.facade("sandstone_buff", wing, "f", arched_wall(26, 12, 9, 4.5, 9.5), -8, 0)
        m.merlons("sandstone_buff", (side * 30 - 13, -4), (side * 30 + 13, -4), 12, (0.7, 0.5, 1), 1.3)
        m.prism("sandstone_buff", octagon(side * 43, 0, 2.4), 0, 15)
        m.chhatri(side * 43, 0, 15, 2, 2.6, "cream_light", "sandstone_pale", 6, True)
    return m.build("rumi_darwaza")


def taj_minaret(m, x, y):
    m.prism("marble_shade", octagon(x, y, 3.6), 7, 8.6)
    m.lathe("marble", x, y, [(2.9, 8.6), (2.05, 42)], 14)
    for z, r in ((19.5, 3.5), (31, 3.1), (42, 2.9)):
        m.lathe("marble_shade", x, y, [(r - 1, z - 1.2), (r, z), (r, z + 0.3), (r - 1, z + 0.3)], 14, 0, 0.08)
        m.lathe("marble", x, y, [(r - 0.12, z + 0.3), (r - 0.12, z + 1.2)], 14)
    m.chhatri(x, y, 42.3, 2.2, 3.4, "marble", "marble", 8, True)


def taj_mahal():
    m = Model()
    m.box("sandstone_red", 0, 8, -9, 330, 118, 10)
    # The marble plinth with its four minarets.
    plinth = 95
    m.box("marble_shade", 0, 0, 1, plinth, plinth, 6)
    m.cornice("marble", (0, 0, plinth, plinth), 6.6, 0.6, 0.5)
    for face in "fblr":
        m.windows("marble", (0, 0, plinth, plinth), face, 1.6, 3.4, 4.6, 7, "point", 3, 0.06)
    for x in (-44, 44):
        for y in (-44, 44):
            taj_minaret(m, x, y)
    # The chamfered tomb with a great iwan on each face.
    size, base = 57, 7
    body = chamfered(0, 0, size, size, 11)
    m.prism("marble", body, base, 33)
    for face in "fblr":
        block = (0, 0, size, size)
        m.facade("marble", block, face, [(-11.5, base), (11.5, base), (11.5, 39), (-11.5, 39)], -1, 1.2)
        m.window("marble_shade", block, face, 0, base, 17.6, 28.4, "point", 1.25)
        m.window("window_glow", block, face, 0, base, 6, 9, "point", 1.35)
        m.window("window_glow", block, face, 0, base + 14, 5, 7, "point", 1.35)
        for u in (-11.5, 11.5):
            x, y, _ = Model.point(block, face, u, 0, 1.2)
            m.cylinder("marble_shade", x, y, base, 0.5, 34.5, 6)
            m.finial(x, y, 41.4, 2)
        for u in (-17.5, 17.5):
            for z in (base + 1, base + 13):
                m.window("marble_shade", block, face, u, z, 6.6, 10.6, "point", 0.08)
                m.window("window_glow", block, face, u, z, 3.2, 5.6, "point", 0.16)
    # Chamfered corners carry their own niches.
    for k in range(4):
        a = k * TAU / 4 + TAU / 8
        r = (size / 2 - 5.5) * math.sqrt(2) + 0.1
        for z in (base + 1, base + 13):
            block = (r * math.cos(a), r * math.sin(a), 8, 0.2)
            x, y = block[0], block[1]
            rot = a + math.pi / 2
            verts = [(x + u * math.cos(rot), y + u * math.sin(rot), z + h) for u, h in ((-3, 0), (3, 0), (3, 7), (1.6, 9), (0, 10.4), (-1.6, 9), (-3, 7))]
            m.mesh(verts, [tuple(range(len(verts)))], "marble_shade", recalc=True)
    m.prism("marble_shade", chamfered(0, 0, size + 0.8, size + 0.8, 11), 33, 34.2)
    # Drum, the great onion dome and the four chhatris around it.
    m.lathe("marble", 0, 0, [(10.8, 34), (10.8, 44)], 32)
    m.lathe("marble_shade", 0, 0, [(11.6, 43), (11.6, 44.4)], 32)
    m.lathe("marble", 0, 0, [(10.2, 44.4), (12.2, 47.5), (12.8, 51), (12.1, 54.5), (10, 58), (6.8, 61), (3.6, 63.2), (1.4, 64.6), (0.4, 65.4)], 32)
    m.lathe("marble_shade", 0, 0, [(3.4, 63.2), (1.8, 66.6), (0.2, 67)], 16, 0, 0.15)
    m.finial(0, 0, 66.6, 8.5)
    for x in (-17, 17):
        for y in (-17, 17):
            m.lathe("marble", x, y, [(5.6, 34), (5.6, 35.5)], 8)
            m.chhatri(x, y, 35.5, 5.2, 5.6, "marble", "marble", 8, True)
    # Mosque to the west and the matching jawab to the east.
    for side in (-1, 1):
        x = side * 122
        hall = (x, 0, 26, 58)
        face = "r" if side > 0 else "l"
        m.box("sandstone_red", x, 0, 1, 26, 58, 17)
        m.facade("sandstone_red", hall, face, [(-11, 1), (11, 1), (11, 23), (-11, 23)], -1, 1)
        m.window("marble", hall, face, 0, 1.2, 15, 19, "point", 1.1)
        m.window("sandstone_dark", hall, face, 0, 1.2, 13, 17.6, "point", 1.18)
        for u in (-20, 20):
            m.window("marble", hall, face, u, 1.2, 10, 13, "point", 0.08)
            m.window("sandstone_dark", hall, face, u, 1.2, 8.4, 11.8, "point", 0.16)
        for y, r in ((0, 7.4), (-19, 5.2), (19, 5.2)):
            m.lathe("sandstone_red", x, y, [(r * 0.95, 18), (r * 0.95, 20.5)], 16)
            m.dome("marble", x, y, 20.5, r, r * 1.35, 16, True)
            m.finial(x, y, 20.5 + r * 1.3, r * 0.6)
        for y in (-29, 29):
            for dx in (-13, 13):
                m.prism("sandstone_red", octagon(x + dx, y, 2), 1, 21)
                m.chhatri(x + dx, y, 21, 1.9, 2.4, "sandstone_red", "marble", 8, True)
    # Forecourt garden: the reflecting canal to the south.
    m.box("paving", 0, -150, -9, 120, 205, 9.05)
    for x in (-33, 33):
        m.box("green", x, -150, 0.05, 48, 196, 0.1)
    m.box("water", 0, -150, 0.05, 6.5, 196, 0.2)
    m.box("marble_shade", 0, -150, 0.05, 18, 18, 0.9)
    m.box("water", 0, -150, 0.95, 14, 14, 0.15)
    for x in (-7.5, 7.5):
        for y in range(-236, -62, 12):
            if abs(y + 150) > 12:
                m.lathe("tree", x, y, [(0.3, 0), (1.2, 1.6), (0.9, 4), (0.05, 6.4)], 6)
    return m.build("taj_mahal")


def golghar():
    m = Model()
    m.box("paving", 0, 0, -9, 62, 62, 9.1)
    m.box("green", 0, 0, 0.1, 56, 56, 0.05)
    profile = [(20.5, 0), (20.3, 3), (19.6, 7), (18.2, 11.5), (16, 16), (13, 20), (9.4, 23.4), (5.6, 25.6), (3.2, 26.4)]
    m.lathe("cream_light", 0, 0, profile, 32)
    m.lathe("cream_light", 0, 0, [(21, 0), (21, 1.4)], 32)
    m.lathe("marble_shade", 0, 0, [(3.4, 26.4), (3.4, 27.6), (2.2, 28.6), (0.3, 29)], 12)

    def radius(z):
        for (r0, z0), (r1, z1) in zip(profile, profile[1:]):
            if z0 <= z <= z1:
                return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
        return profile[-1][0]

    # The two spiral stairways climbing the dome.
    steps = 70
    for start, sense in ((-math.pi / 2, 1), (-math.pi / 2, -1)):
        for i in range(steps):
            f = i / steps
            z = f * 26.2
            a = start + sense * f * math.pi * 1.15
            r = radius(z) + 0.55
            m.box("sandstone_pale", r * math.cos(a), r * math.sin(a), z - 0.15, 1.6, 1.05, 0.55, a)
            if i % 3 == 0:
                m.box("cream_light", (r + 0.75) * math.cos(a), (r + 0.75) * math.sin(a), z + 0.3, 0.2, 0.2, 1.1, a)
    m.window("wood", (0, 0, 2, 40.6), "f", 0, 0, 2.6, 4, "round", 0.25)
    return m.build("golghar")


BUILDERS = {
    "howrah_bridge": howrah_bridge,
    "victoria_memorial": victoria_memorial,
    "howrah_station": howrah_station,
    "charminar": charminar,
    "buddha_statue": buddha_statue,
    "cyber_towers": cyber_towers,
    "charbagh_station": charbagh_station,
    "rumi_darwaza": rumi_darwaza,
    "taj_mahal": taj_mahal,
    "golghar": golghar,
}
