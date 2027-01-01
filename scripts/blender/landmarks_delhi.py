"""Landmarks of Delhi."""
from landmark_kit import Model, arched_wall, octagon, chamfered, math, TAU


def india_gate():
    m = Model()
    m.box("paving", 0, 0, -9, 60, 46, 9.1)
    for k, (w, d) in enumerate(((34, 24), (31, 21))):
        m.box("sandstone_pale", 0, 0, k * 0.8, w, d, 0.8)
    block = (0, 0, 24, 16)
    m.facade("sandstone_pale", block, "f", [(u, z + 1.6) for u, z in arched_wall(24, 29.4, 10, 17, 22.5, False)], -16, 0)
    for face in "fb":
        for u in (-9, 9):
            m.window("sandstone_dark", block, face, u, 2.4, 3.6, 9, "round", 0.08)
            m.panel("sandstone_buff", block, face, [(u - 1.6, 14), (u + 1.6, 14), (u + 1.6, 17.2), (u - 1.6, 17.2)], 0.1)
        m.window("dark", block, face, -7.6, 24, 1.6, 3, "round", 0.1)
        m.window("dark", block, face, 7.6, 24, 1.6, 3, "round", 0.1)
    for face in "lr":
        m.window("dark", block, face, 0, 2.4, 6, 13, "round", 0.08)
        m.window("sandstone_dark", block, face, 0, 2.4, 7.4, 13.8, "round", 0.05)
    m.cornice("sandstone_buff", block, 17, 0.45, 0.5)
    m.cornice("sandstone_buff", block, 30, 1.2, 1.2)
    m.box("sandstone_pale", 0, 0, 31.2, 23, 15, 5)
    attic = (0, 0, 23, 15)
    for face in "fb":
        # Lettering on the attic.
        for i, w in enumerate((1.2, 1.5, 1.6, 1.2, 1.7)):
            u = -5 + i * 2.5
            m.panel("sandstone_dark", attic, face, [(u - w / 2, 32.6), (u + w / 2, 32.6), (u + w / 2, 34.8), (u - w / 2, 34.8)], 0.08)
    m.cornice("sandstone_buff", attic, 36.2, 0.9, 0.9)
    m.box("sandstone_pale", 0, 0, 37.1, 20, 13, 2.4)
    m.box("sandstone_buff", 0, 0, 39.5, 17, 11, 1.2)
    m.lathe("sandstone_pale", 0, 0, [(4.2, 40.7), (5.4, 41.6), (5.0, 42), (1, 42.2)], 16, 0, 0, 0.7)
    # The canopy with Netaji's statue stands behind the arch.
    m.box("paving", 0, 140, -9, 20, 20, 9.3)
    for x in (-4, 4):
        for y in (136, 144):
            m.box("sandstone_pale", x, y, 0.3, 1.1, 1.1, 15)
    m.box("sandstone_buff", 0, 140, 15.3, 11.5, 11.5, 1.4)
    m.dome("sandstone_pale", 0, 140, 16.7, 4.8, 5, 14)
    m.finial(0, 140, 21.5, 2.2, "sandstone_dark")
    m.box("basalt", 0, 140, 0.3, 3, 3, 3)
    m.lathe("basalt", 0, 140, [(1.2, 3.3), (0.8, 5), (0.95, 6.6), (0.45, 7.3), (0.55, 8), (0.05, 8.5)], 8)
    return m.build("india_gate")


def qutub_minar():
    m = Model()
    m.box("paving", 0, 0, -9, 70, 70, 9.05)
    m.box("green", -20, -22, 0.05, 24, 20, 0.08)
    storeys = (("sandstone_red", 0.3, 29, 7.2, 5.6, 0.1), ("sandstone_red", 30.2, 42, 5.1, 4.4, 0.07), ("sandstone_red", 43.2, 52, 4.0, 3.5, 0.09), ("marble", 53.2, 62, 3.1, 2.8, 0.03), ("sandstone_buff", 63.2, 70.6, 2.6, 2.3, 0.0))
    for stone, z0, z1, r0, r1, flute in storeys:
        m.lathe(stone, 0, 0, [(r0, z0), (r1, z1)], 24, 0, flute)
        for f in (0.33, 0.66):
            m.lathe("sandstone_dark" if stone != "marble" else "sandstone_red", 0, 0, [(r0 + (r1 - r0) * f + 0.08, z0 + (z1 - z0) * f), (r0 + (r1 - r0) * f + 0.08, z0 + (z1 - z0) * f + 0.45)], 24, 0, flute)
    for z, r in ((29, 5.6), (42, 4.4), (52, 3.5), (62, 2.8)):
        m.lathe("sandstone_dark", 0, 0, [(r, z - 1.1), (r + 1.3, z), (r + 1.3, z + 0.4), (r, z + 0.4)], 24, 0, 0.06)
        m.lathe("sandstone_buff", 0, 0, [(r + 1.25, z + 0.4), (r + 1.25, z + 1.2)], 24)
    m.cylinder("sandstone_red", 0, 0, 70.6, 2.6, 0.6, 16)
    m.dome("marble", 0, 0, 71.2, 1.7, 1.3, 12)
    m.window("dark", (0, -7.1, 2, 0.2), "f", 0, 0.4, 1.6, 3.4, "point")
    # Arcade of the Quwwat-ul-Islam mosque.
    for x, h, o in ((-28, 11, 5), (-18, 16, 7.5), (-8, 11, 5)):
        block = (x, 20, 10, 2.4)
        m.facade("sandstone_dark", block, "f", arched_wall(10, h, o, h * 0.45, h * 0.82), -1.2, 1.2)
    for x in range(-34, 36, 7):
        m.cylinder("sandstone_red", x, -28, 0, 0.45, 3.6, 8)
    return m.build("qutub_minar")


def red_fort():
    m = Model()
    m.box("paving", 0, -20, -9, 560, 74, 9.1)
    m.box("green", 0, -48, 0.1, 520, 16, 0.1)
    half = 250
    # Ramparts either side of the Lahori Gate, with battlements and bastions.
    for side in (-1, 1):
        x = side * (half + 14) / 2
        m.box("sandstone_red", x, 6, 0, half - 14, 9, 19)
        m.box("sandstone_dark", x, 6, 0, half - 14, 10, 4)
        m.cornice("sandstone_dark", (x, 6, half - 14, 9), 18.4, 0.45, 0.6)
        m.merlons("sandstone_red", (side * 14, 2), (side * half, 2), 19, (1.7, 0.8, 1.7), 3.1)
        for u in range(30, half, 11):
            m.window("sandstone_dark", (x, 6, half - 14, 9), "f", side * u - x, 6, 3, 9, "point", 0.08)
        for bx in (78, 160, 244):
            m.prism("sandstone_red", octagon(side * bx, 4, 8.5), 0, 22)
            m.cornice("sandstone_dark", (side * bx, 4, 13, 13), 21.4, 0.8, 0.8)
            for k in range(8):
                a = k * TAU / 8
                m.box("sandstone_red", side * bx + 7.4 * math.cos(a), 4 + 7.4 * math.sin(a), 22.2, 1.6, 0.8, 1.6, a + math.pi / 2)
            m.chhatri(side * bx, 4, 22.2, 2.8, 3, "sandstone_red", "marble", 6, False)
    # The gatehouse.
    gate = (0, 0, 22, 22)
    m.facade("sandstone_red", gate, "f", arched_wall(22, 27, 9, 9, 16.5), -22, 0)
    m.panel("dark", gate, "b", [(-4.4, 0), (4.4, 0), (4.4, 12), (-4.4, 12)], -10)
    m.window("sandstone_pale", gate, "f", 0, 0, 12.4, 19, "point", -0.02)
    for u in (-7.6, -4.6, -1.5, 1.5, 4.6, 7.6):
        m.window("window_glow", gate, "f", u, 20, 1.9, 3.6, "point", 0.08)
    m.cornice("sandstone_pale", gate, 25.6, 0.6, 0.6)
    # A row of little white domes over the gate.
    m.box("sandstone_red", 0, -10, 27, 24, 2.4, 1.6)
    for k in range(7):
        x = -9.6 + k * 3.2
        m.box("sandstone_pale", x, -10, 28.6, 1.7, 1.7, 1.5)
        m.dome("marble", x, -10, 30.1, 1.25, 1.5, 8, True)
        m.finial(x, -10, 31.5, 1.1)
    for x in (-12.6, 12.6):
        m.cylinder("sandstone_red", x, -10, 27, 0.6, 7, 8)
        m.dome("marble", x, -10, 34, 0.9, 1.2, 8, True)
    for x in (-16.5, 16.5):
        m.prism("sandstone_red", octagon(x, -5, 8), 0, 33)
        for z in (10, 21, 31):
            m.prism("sandstone_dark", octagon(x, -5, 8.4), z, z + 0.7)
        for k in range(3):
            a = -math.pi / 2 + (k - 1) * TAU / 8
            for z in (12.5, 23.5):
                m.box("window_glow", x + 7.45 * math.cos(a), -5 + 7.45 * math.sin(a), z, 1.8, 0.3, 4, a + math.pi / 2)
        m.chhatri(x, -5, 33.7, 4.6, 4.6, "sandstone_pale", "marble", 8, True)
    # The barbican added in front of the gate.
    m.facade("sandstone_red", (0, -34, 64, 4), "f", arched_wall(64, 15, 8, 6, 11), -4, 0)
    m.merlons("sandstone_red", (-32, -35.4), (32, -35.4), 15, (1.5, 0.8, 1.5), 2.8)
    for x in (-31, 31):
        m.box("sandstone_red", x, -20, 0, 4, 28, 13)
        m.merlons("sandstone_red", (x, -34), (x, -6), 13, (1.4, 0.8, 1.4), 2.8)
        m.prism("sandstone_red", octagon(x, -35, 4.5), 0, 18)
        m.chhatri(x, -35, 18, 2.6, 2.6, "sandstone_pale", "marble", 6, False)
    # The national flag on the ramparts.
    m.cylinder("steel", 0, 0, 27, 0.22, 24, 6, 0.12)
    for k, stripe in enumerate(("flag_green", "white", "saffron")):
        m.box(stripe, 4.6, 0, 45 + k * 2, 9, 0.12, 2)
    m.box("navy", 4.6, -0.08, 47.25, 1.5, 0.06, 1.5)
    return m.build("red_fort")


def petal(m, angle, radius, height, half_width, sag, thickness=0.35):
    """One marble petal: radius(v) and height(v) follow the curves; width tapers to the tip."""
    rows, cols = 7, 4

    def point(u, v, inset):
        spread = half_width * math.sin(math.pi * (0.18 + 0.82 * v)) * (1 - 0.15 * v)
        a = angle + u * spread
        r = radius(v) - sag * u * u * (1 - v * 0.5) - inset
        return (r * math.cos(a), r * math.sin(a), height(v) - inset * 0.3)

    for inset, flip in ((0.0, False), (thickness, True)):
        verts = [point(-1 + 2 * i / cols, j / rows, inset) for j in range(rows + 1) for i in range(cols + 1)]
        faces = []
        for j in range(rows):
            for i in range(cols):
                a = j * (cols + 1) + i
                quad = (a, a + 1, a + cols + 2, a + cols + 1)
                faces.append(quad[::-1] if flip else quad)
        m.mesh(verts, faces, "marble_shade" if flip else "marble")


def lotus_temple():
    m = Model()
    m.lathe("sandstone_red", 0, 0, [(58, -9), (58, 0.6)], 36)
    m.lathe("marble_shade", 0, 0, [(37, 0.6), (36, 2.4)], 27)
    for k in range(9):
        a = k * TAU / 9 + TAU / 18
        cx, cy = 48 * math.cos(a), 48 * math.sin(a)
        pool = [(cx + 11 * math.cos(t) * math.cos(a + math.pi / 2) - 6.5 * math.sin(t) * math.cos(a), cy + 11 * math.cos(t) * math.sin(a + math.pi / 2) - 6.5 * math.sin(t) * math.sin(a)) for t in [i * TAU / 12 for i in range(12)]]
        m.prism("water", pool, 0.4, 0.75)
    for k in range(9):
        a = k * TAU / 9
        # Entrance leaves open outwards, the outer leaves curve in and the inner bud closes.
        petal(m, a + TAU / 18, lambda v: 23 + 12 * v ** 1.6, lambda v: 2.4 + 13 * math.sin(v * math.pi / 2), 0.33, 2.5)
        petal(m, a, lambda v: 27 - 17 * v ** 2.2, lambda v: 2.4 + 27 * v ** 0.85, 0.34, 3.2)
        petal(m, a + TAU / 18, lambda v: 17 - 15 * v ** 2.4, lambda v: 2.4 + 32 * v ** 0.9, 0.36, 2.6)
    m.lathe("marble", 0, 0, [(2.4, 31), (1.2, 35), (0.05, 36.4)], 9)
    return m.build("lotus_temple")


def spire(m, x, y, z, w, h, stone="pink"):
    """Curvilinear shikhara with its golden pot finial."""
    m.lathe(stone, x, y, [(w * 0.71, z), (w * 0.68, z + h * 0.3), (w * 0.56, z + h * 0.55), (w * 0.37, z + h * 0.78), (w * 0.2, z + h * 0.92), (w * 0.14, z + h)], 12, TAU / 8, 0.14)
    m.lathe("sandstone_pale", x, y, [(w * 0.24, z + h), (w * 0.26, z + h + w * 0.08), (w * 0.1, z + h + w * 0.16)], 10, 0, 0.2)
    m.finial(x, y, z + h + w * 0.14, w * 0.5)


def akshardham():
    m = Model()
    m.box("paving", 0, 0, -9, 190, 170, 9.1)
    # Sarovar and the plinth ringed by the elephant frieze.
    m.box("water", 0, 0, 0.05, 128, 112, 0.2)
    m.box("sandstone_dark", 0, 0, 0.1, 104, 94, 1.6)
    for side, length, offset in (("x", 100, 47.6), ("y", 90, 52.6)):
        for s in (-1, 1):
            for k in range(int(length // 3.4)):
                t = -length / 2 + 1.7 + k * 3.4
                x, y = (t, s * offset) if side == "x" else (s * offset, t)
                m.box("marble_shade", x, y, 1.7, 1.9, 1.9, 1.5)
                m.box("marble_shade", x + (0 if side == "x" else s), y + (s if side == "x" else 0), 1.7, 0.7, 0.7, 1.2)
    m.box("sandstone_pale", 0, 0, 1.7, 98, 88, 2.4)
    for k in range(9):
        m.box("sandstone_pale", 0, -54 + k * 1.2, 0, 22, 1.3, 0.45 * (k + 1))
    body = (0, 0, 66, 58)
    m.box("pink", 0, 0, 4.1, 66, 58, 12)
    for face in "fblr":
        span = Model.span(body, face)
        count = int(span // 4.4)
        for k in range(count + 1):
            u = -span / 2 + span * k / count
            x, y, _ = Model.point(body, face, u, 0, 3.0)
            m.cylinder("rose", x, y, 4.1, 0.75, 10.4, 8)
        m.windows("window_glow", body, face, 5.4, 2.0, 6, 4.4, "point", 2)
    for z, out, stone in ((14.5, 4.2, "sandstone_pale"), (16.1, 1.2, "rose")):
        m.cornice(stone, body, z, out, 0.9)
    m.box("pink", 0, 0, 17, 56, 50, 4)
    # Nine domes: the great one over the sanctum, then medium and small ones.
    def dome(x, y, z, r, drum):
        m.lathe("pink", x, y, [(r * 1.05, z), (r * 1.05, z + drum)], 16)
        m.lathe("sandstone_pale", x, y, [(r * 1.16, z + drum), (r * 1.16, z + drum + 0.6)], 16)
        m.lathe("rose", x, y, [(r, z + drum + 0.6), (r * 0.97, z + drum + r * 0.35), (r * 0.78, z + drum + r * 0.68), (r * 0.45, z + drum + r * 0.92), (r * 0.12, z + drum + r)], 24, 0, 0.06)
        m.finial(x, y, z + drum + r * 0.98, r * 0.6)

    dome(0, 8, 21, 11, 6)
    for x, y in ((-19, 2), (19, 2), (0, -15), (0, 25)):
        dome(x, y, 21, 6.4, 3.4)
    for x, y in ((-20, -16), (20, -16), (-20, 20), (20, 20)):
        dome(x, y, 21, 4.6, 2.4)
    # Shikharas clustered around them.
    spire(m, 0, -2, 21, 8, 16)
    for x, y, w, h in ((-10, 8, 6, 12), (10, 8, 6, 12), (-10, -10, 5, 10), (10, -10, 5, 10), (-10, 22, 5, 10), (10, 22, 5, 10), (-28, -23, 4.6, 8), (28, -23, 4.6, 8), (-28, 23, 4.6, 8), (28, 23, 4.6, 8), (-28, 0, 4, 7), (28, 0, 4, 7), (-10, -23, 3.6, 7), (10, -23, 3.6, 7)):
        spire(m, x, y, 17, w, h)
    # Entrance porch.
    porch = (0, -36, 26, 12)
    m.box("pink", 0, -36, 4.1, 26, 12, 0.6)
    for x in range(-12, 13, 6):
        for y in (-41, -36):
            m.cylinder("rose", x, y, 4.7, 0.7, 8, 8)
    m.box("sandstone_pale", 0, -36, 12.7, 28, 14, 1.2)
    m.windows("sandstone_dark", porch, "f", 13.9, 2, 3, 3.6, "point", 1)
    dome(0, -36, 13.9, 4.4, 1.6)
    # Colonnade around the precinct with its own little domes.
    w, d = 176, 156
    for a, b in (((-w / 2, -d / 2), (-16, -d / 2)), ((16, -d / 2), (w / 2, -d / 2)), ((w / 2, -d / 2), (w / 2, d / 2)), ((w / 2, d / 2), (-w / 2, d / 2)), ((-w / 2, d / 2), (-w / 2, -d / 2))):
        dx, dy = b[0] - a[0], b[1] - a[1]
        length = math.hypot(dx, dy)
        rot = math.atan2(dy, dx)
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        m.box("sandstone_red", mx, my, 0.1, length, 7, 0.9, rot)
        m.box("pink", mx, my, 6.4, length + 3, 7.4, 1.3, rot)
        count = int(length // 5)
        for k in range(count + 1):
            t = k / count
            for off in (-2.8, 2.8):
                m.box("pink", a[0] + dx * t - math.sin(rot) * off, a[1] + dy * t + math.cos(rot) * off, 1, 0.8, 0.8, 5.4)
            if k % 4 == 2:
                m.dome("rose", a[0] + dx * t, a[1] + dy * t, 7.7, 2.4, 2.8, 10, True)
    for x in (-w / 2, w / 2):
        for y in (-d / 2, d / 2):
            m.box("pink", x, y, 0.1, 11, 11, 10)
            dome(x, y, 10.1, 4.6, 1.5)
    return m.build("akshardham")


def minaret(m, x, y, z, r, h, stone, stripe, cap="marble"):
    m.lathe(stone, x, y, [(r, z), (r * 0.72, z + h * 0.84)], 12, 0, 0.06)
    for k in range(6):
        f = (k + 0.5) / 7
        rr = r - (r * 0.28) * (f / 0.84) + 0.06
        m.lathe(stripe, x, y, [(rr, z + h * f), (rr, z + h * f + 0.5)], 12, 0, 0.06)
    for f in (0.34, 0.6, 0.84):
        rr = r - (r * 0.28) * (f / 0.84)
        m.lathe(cap, x, y, [(rr, z + h * f - 0.9), (rr + 1.1, z + h * f), (rr + 1.1, z + h * f + 1.1), (rr, z + h * f + 1.1)], 12)
    m.chhatri(x, y, z + h * 0.84, r * 0.95, h * 0.07, stone, cap, 8, True)


def mughal_dome(m, x, y, z, r, drum, stripes=True):
    m.lathe("sandstone_red", x, y, [(r * 0.96, z), (r * 0.96, z + drum)], 16)
    m.lathe("marble", x, y, [(r * 1.02, z + drum - 0.6), (r * 1.02, z + drum)], 16)
    top = z + drum
    m.dome("marble", x, y, top, r, r * 1.45, 24, True)
    if stripes:
        shape = [(0.9, 0), (1.03, 0.14), (1.08, 0.3), (1.02, 0.47), (0.86, 0.62), (0.6, 0.76), (0.32, 0.87), (0.12, 0.95)]
        for k in range(12):
            a = k * TAU / 12
            for (r0, h0), (r1, h1) in zip(shape, shape[1:]):
                p0 = (x + r * r0 * 1.008 * math.cos(a), y + r * r0 * 1.008 * math.sin(a), top + r * 1.45 * h0)
                p1 = (x + r * r1 * 1.008 * math.cos(a), y + r * r1 * 1.008 * math.sin(a), top + r * 1.45 * h1)
                m.tube("dark", p0, p1, r * 0.018, 3)
    m.finial(x, y, top + r * 1.42, r * 0.55)


def jama_masjid():
    m = Model()
    m.box("paving", 0, 0, -9, 150, 146, 9.1)
    half, level = 58, 8
    m.box("sandstone_red", 0, 0, 0.1, half * 2, half * 2, level - 0.1)
    m.box("sandstone_pale", 0, 0, level, half * 2 - 1, half * 2 - 1, 0.2)
    m.box("water", 0, -6, level + 0.2, 16, 16, 0.3)
    # Great flights of steps to the three gates.
    for k in range(12):
        rise = (k + 1) * level / 12
        m.box("sandstone_dark", 0, -half - 13 + k * 1.1, 0.1, 34 - k * 0.6, 1.2, rise - 0.1)
        for x in (-1, 1):
            m.box("sandstone_dark", x * (half + 13 - k * 1.1), 0, 0.1, 1.2, 24 - k * 0.4, rise - 0.1)

    def gate(block, face, h, opening):
        m.facade("sandstone_red", block, face, [(u, z + level) for u, z in arched_wall(Model.span(block, face), h, opening, h * 0.4, h * 0.78)], -block[3 if face in "fb" else 2], 0)
        for u in (-1, 1):
            x, y, _ = Model.point(block, face, u * Model.span(block, face) / 2, 0, 0)
            m.cylinder("sandstone_red", x, y, level, 1.1, h + 2, 8, 0.9)
            m.dome("marble", x, y, level + h + 2, 1.3, 1.6, 10, True)
        for k in range(5):
            u = -Model.span(block, face) * 0.32 + k * Model.span(block, face) * 0.16
            x, y, _ = Model.point(block, face, u, 0, -1)
            m.dome("marble", x, y, level + h, 0.8, 1.1, 8, True)

    gate((0, -half + 6, 22, 12), "f", 20, 9)
    gate((half - 5, 0, 10, 16), "l", 15, 6)
    gate((-half + 5, 0, 10, 16), "r", 15, 6)
    # Arcades around the courtyard.
    for face in "flr":
        count = 24
        for k in range(count):
            t = -half + 2.4 + k * (2 * half - 4.8) / (count - 1)
            x, y = (t, -half + 1.6) if face == "f" else ((half - 1.6 if face == "l" else -half + 1.6), t)
            if abs(t) < 12 or (face != "f" and t > 30):
                continue
            block = (x, y, 4.6 if face == "f" else 2.4, 2.4 if face == "f" else 4.6)
            m.facade("sandstone_red", block, "f" if face == "f" else face, [(u, z + level) for u, z in arched_wall(4.6, 6.4, 3, 2.4, 4.8)], -2.4, 0)
    for x in (-half + 3, half - 3):
        m.chhatri(x, -half + 3, level + 6.4, 3, 3.6, "sandstone_red", "marble", 8, True)
    # The prayer hall with its tall central portal and three domes.
    hall = (0, 44, 88, 24)
    m.box("sandstone_red", 0, 46, level, 88, 20, 17)
    for k in range(11):
        u = -40 + k * 8
        if abs(u) < 10:
            continue
        m.window("marble", hall, "f", u, level + 0.2, 6.4, 12, "point", 0.1)
        m.window("sandstone_dark", hall, "f", u, level + 0.2, 5.4, 11, "point", 0.18)
    m.cornice("marble", (0, 46, 88, 20), level + 16.6, 0.5, 0.5)
    m.merlons("marble", (-44, 36), (44, 36), level + 17.1, (0.8, 0.4, 1.1), 1.8)
    m.facade("sandstone_red", (0, 34, 24, 4), "f", [(u, z + level) for u, z in [(-12, 0), (12, 0), (12, 28), (-12, 28)]], -4, 0)
    portal = (0, 34, 24, 4)
    m.window("marble", portal, "f", 0, level + 0.2, 17, 25, "point", 0.1)
    m.window("sandstone_dark", portal, "f", 0, level + 0.2, 15, 23.6, "point", 0.2)
    m.window("dark", portal, "f", 0, level + 0.2, 6, 10, "point", 0.3)
    for u in (-12, 12):
        m.cylinder("sandstone_red", u, 32, level, 0.9, 30, 8)
        m.dome("marble", u, 32, level + 30, 1.2, 1.7, 10, True)
    mughal_dome(m, 0, 48, level + 17, 11, 6)
    for x in (-27, 27):
        mughal_dome(m, x, 47, level + 17, 8, 3.4)
    for x in (-47, 47):
        minaret(m, x, 36, level, 4.2, 38, "sandstone_red", "marble")
    return m.build("jama_masjid")


BUILDERS = {
    "india_gate": india_gate,
    "qutub_minar": qutub_minar,
    "red_fort": red_fort,
    "lotus_temple": lotus_temple,
    "akshardham": akshardham,
    "jama_masjid": jama_masjid,
}
