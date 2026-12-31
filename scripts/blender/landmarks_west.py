"""Landmarks of Mumbai, Pune, Ahmedabad, Jaipur, Indore and Nagpur."""
from landmark_kit import Model, arched_wall, octagon, math, TAU


def csmt():
    m = Model()
    m.box("paving", 0, -8, -9, 140, 84, 9.1)
    main = (0, 12, 100, 28)
    wings = ((-44, -16, 22, 40), (44, -16, 22, 40))
    for block in (main,) + wings:
        cx, cy, w, d = block
        m.box("sandstone_buff", cx, cy, 0, w, d, 19)
        for z, out in ((6.2, 0.5), (12.4, 0.5), (18.6, 0.9)):
            m.cornice("sandstone_dark" if z > 15 else "sandstone_pale", block, z, out, 0.5)
        faces = "fblr" if block is main else ("flr" if cy < 0 else "fblr")
        m.windows("window_glow", block, faces, 0.3, 2.3, 4.8, 3.9, "point", 1.6, frame="sandstone_dark")
        m.windows("window_glow", block, faces, 7.6, 1.9, 4, 3.3, "point", 1.6, frame="sandstone_pale")
        m.windows("window_glow", block, faces, 13.6, 1.5, 4.2, 2.6, "point", 1.6, frame="sandstone_pale")
        # Pitched slate roof.
        half = min(w, d) / 2 - 1
        length = max(w, d) - 2
        profile = [(-half, 19.1), (half, 19.1), (0, 26)]
        if w >= d:
            m.loft("slate", [[(cx + t, cy + p, z) for p, z in profile] for t in (-length / 2, length / 2)])
        else:
            m.loft("slate", [[(cx + p, cy + t, z) for p, z in profile] for t in (-length / 2, length / 2)])
    # Gables fronting the wings and the centre.
    for x, w, h in ((-44, 18, 29), (44, 18, 29), (0, 30, 31)):
        cy = -36 if x else -2
        block = (x, cy, w, 2)
        m.facade("sandstone_buff", block, "f", [(-w / 2, 0), (w / 2, 0), (w / 2, h - 7), (0, h), (-w / 2, h - 7)], -2, 0)
        m.window("sandstone_dark", block, "f", 0, 0, w * 0.44, h * 0.42, "point", 0.1)
        m.window("window_glow", block, "f", 0, h * 0.45, w * 0.3, h * 0.3, "point", 0.1)
        disc = [(w * 0.11 * math.cos(k * TAU / 14), h - 8 + w * 0.11 * math.sin(k * TAU / 14)) for k in range(14)]
        m.panel("sandstone_dark", block, "f", disc, 0.1)
        m.panel("lamp_glow", block, "f", [(u * 0.7, (z - h + 8) * 0.7 + h - 8) for u, z in disc], 0.18)
        for dx in (-w / 2, w / 2):
            m.cylinder("sandstone_pale", x + dx, cy - 1, 0, 1.1, h - 5, 8)
            m.lathe("sandstone_dark", x + dx, cy - 1, [(1.4, h - 5), (0.9, h - 3), (0.05, h + 1)], 8)
    # The great octagonal drum, ribbed dome and the statue of Progress.
    m.prism("sandstone_buff", octagon(0, 6, 12), 19, 34)
    for face_angle in range(8):
        a = face_angle * TAU / 8
        x, y = 11.1 * math.cos(a), 6 + 11.1 * math.sin(a)
        m.box("window_glow", x, y, 27, 0.5, 4, 5, a)
        m.box("sandstone_pale", x * 1.07, 6 + (y - 6) * 1.07, 34, 1.2, 1.2, 4, a)
    m.prism("sandstone_pale", octagon(0, 6, 13), 33.6, 35)
    m.lathe("sandstone_dark", 0, 6, [(11, 35), (10.6, 39), (9, 43), (6.4, 46.4), (3, 48.6), (1.6, 49.4)], 16)
    for k in range(16):
        a = k * TAU / 16
        rib = [(11, 35), (10.6, 39), (9, 43), (6.4, 46.4), (3, 48.6)]
        for (r0, z0), (r1, z1) in zip(rib, rib[1:]):
            m.tube("sandstone_pale", (r0 * 1.02 * math.cos(a), 6 + r0 * 1.02 * math.sin(a), z0), (r1 * 1.02 * math.cos(a), 6 + r1 * 1.02 * math.sin(a), z1), 0.3, 3)
    m.cylinder("sandstone_pale", 0, 6, 49.2, 1.8, 2.4, 8)
    m.lathe("marble", 0, 6, [(1, 51.6), (0.55, 53.2), (0.65, 54.6), (0.3, 55), (0.42, 55.5), (0.05, 56)], 8)
    m.tube("marble", (0.3, 6, 54.2), (1.6, 6, 56.8), 0.15)
    # Turrets and spirelets.
    for x, y, h in ((-52, -36, 30), (-36, -36, 30), (36, -36, 30), (52, -36, 30), (-50, 24, 28), (50, 24, 28), (-16, -2, 36), (16, -2, 36)):
        m.prism("sandstone_buff", octagon(x, y, 3), 0, h)
        for z in (h - 6, h):
            m.prism("sandstone_pale", octagon(x, y, 3.4), z - 0.3, z + 0.3)
        m.lathe("slate" if h < 34 else "sandstone_dark", x, y, [(3.2, h), (2.2, h + 3), (0.05, h + 9)], 8)
        m.finial(x, y, h + 8.6, 2)
    # Ground-floor arcade across the forecourt face and the garden in the courtyard.
    for k in range(-5, 6):
        block = (k * 5.6, -4, 5.6, 2)
        m.facade("sandstone_pale", block, "f", arched_wall(5.6, 7.4, 3.8, 3.4, 6), -1, 0.6)
    m.box("green", 0, -24, 0.1, 60, 24, 0.2)
    for x in (-24, -12, 0, 12, 24):
        m.lathe("tree", x, -30, [(0.4, 0), (1.8, 1.6), (1.6, 3.4), (0.05, 5)], 7)
    return m.build("csmt")


def gateway_of_india():
    m = Model()
    m.box("paving", 0, 0, -9, 66, 44, 9.1)
    for k in range(5):
        m.box("granite_dark", 0, -16 - k * 1.2, -0.6 - k * 0.5, 34 + k, 1.3, 1.2)
    centre = (0, 0, 20, 17)
    m.facade("sandstone_pale", centre, "f", arched_wall(20, 24, 9.4, 9.6, 16.5), -17, 0)
    m.panel("dark", centre, "b", [(-3.4, 0), (3.4, 0), (3.4, 10), (-3.4, 10)], -7)
    for face in "fb":
        m.window("sandstone_buff", centre, face, 0, 0.1, 11.6, 18.4, "point", -0.04)
        for u in (-7.6, 7.6):
            for z in (4, 11):
                m.window("sandstone_dark", centre, face, u, z, 2.6, 4.6, "point", 0.08)
        for u in (-7, -4.2, -1.4, 1.4, 4.2, 7):
            m.window("sandstone_dark", centre, face, u, 19.6, 1.7, 2.8, "point", 0.08)
    for side in (-1, 1):
        hall = (side * 16, 0, 12, 14)
        m.box("sandstone_pale", side * 16, 0, 0, 12, 14, 15)
        for face in ("f", "b", "l" if side > 0 else "r"):
            m.window("sandstone_dark", hall, face, 0, 0.1, 4.6, 8, "point", 0.1)
            m.window("sandstone_buff", hall, face, 0, 0.1, 5.8, 9, "point", 0.05)
            for u in (-2.8, 0, 2.8):
                m.window("dark", hall, face, u, 10.4, 1.7, 2.8, "point", 0.08)
        m.cornice("sandstone_buff", hall, 14.4, 1.0, 0.6)
        for k in range(-5, 6):
            m.box("sandstone_buff", side * 16 + k * 1.1, -7.1, 15, 0.6, 0.6, 1.4)
            m.box("sandstone_buff", side * 16 + k * 1.1, 7.1, 15, 0.6, 0.6, 1.4)
    m.cornice("sandstone_buff", centre, 17.8, 0.5, 0.5)
    m.cornice("sandstone_buff", centre, 23.2, 1.4, 0.9)
    m.box("sandstone_pale", 0, 0, 24.1, 18, 15, 2)
    m.merlons("sandstone_buff", (-9, -7.5), (9, -7.5), 26.1, (0.8, 0.6, 1), 1.5)
    m.merlons("sandstone_buff", (-9, 7.5), (9, 7.5), 26.1, (0.8, 0.6, 1), 1.5)
    m.lathe("sandstone_buff", 0, 0, [(6.6, 26.1), (6.6, 27)], 16)
    m.dome("sandstone_pale", 0, 0, 27, 6.2, 4.6, 16)
    m.finial(0, 0, 31.4, 2.4, "sandstone_buff")
    for x in (-10, 10):
        for y in (-8.5, 8.5):
            m.prism("sandstone_pale", octagon(x, y, 2), 0, 27.5)
            m.prism("sandstone_buff", octagon(x, y, 2.4), 23.2, 24)
            m.chhatri(x, y, 27.5, 1.9, 2.2, "sandstone_pale", "sandstone_pale", 8, True)
    return m.build("gateway_of_india")


def sea_link():
    """The Bandra cable-stayed span, running along the model's forward axis."""
    m = Model()
    length, deck = 640, 15.5
    half = length / 2
    for x in (-9, 9):
        m.box("concrete", x, 0, deck, 15, length, 2.6)
        m.box("road", x, 0, deck + 2.6, 13, length, 0.15)
        for y in range(-int(half) + 8, int(half), 12):
            m.box("white", x, y, deck + 2.76, 0.2, 5, 0.03)
    for x in (-16.6, -1.6, 1.6, 16.6):
        m.box("concrete", x, 0, deck + 2.6, 0.5, length, 1.1)
    for y in range(-int(half) + 20, int(half), 50):
        if abs(y) < 30:
            continue
        for x in (-9, 9):
            m.box("concrete", x, y, -10, 5, 7, deck + 10)
    # Diamond pylon: legs splay below the deck and close above it.
    for side in (-1, 1):
        lower = [(side * 9, 0, -10), (side * 21, 0, deck + 4)]
        upper = [(side * 21, 0, deck + 4), (side * 3.4, 0, 100)]
        for a, b, w in ((lower[0], lower[1], 3.6), (upper[0], upper[1], 2.8)):
            m.tube("concrete", a, b, w)
    m.box("concrete", 0, 0, deck - 2.5, 40, 6, 2.4)
    for z0, w, h in ((98, 10, 10), (108, 8, 12), (120, 5.5, 8)):
        m.box("concrete", 0, 0, z0, w, 6.5, h)
    m.box("lamp_glow", 0, 0, 128, 1.2, 1.2, 1.6)
    # Semi-fan of stay cables on both sides.
    for direction in (-1, 1):
        for x in (-16.4, 16.4):
            for k in range(1, 13):
                top = (x * 0.14, direction * 1.5, 100 + k * 1.9)
                foot = (x, direction * (22 + k * 19.5), deck + 2.7)
                m.tube("white", top, foot, 0.22, 3)
    return m.build("sea_link")


def siddhivinayak():
    m = Model()
    m.box("paving", 0, 0, -9, 46, 46, 9.1)
    base = (0, 2, 26, 24)
    m.box("rose", 0, 2, 0, 26, 24, 7)
    m.windows("window_glow", base, "fblr", 0.8, 2.6, 4.6, 4.4, "point", 1.6, frame="cream_light")
    m.cornice("sandstone_red", base, 7, 0.9, 0.6)
    upper = (0, 2, 19, 17)
    m.box("cream_light", 0, 2, 7.6, 19, 17, 6.4)
    m.windows("window_glow", upper, "fblr", 8.4, 2.0, 4, 3.6, "point", 1.2, frame="sandstone_red")
    m.cornice("sandstone_red", upper, 14, 0.8, 0.5)
    m.prism("cream_light", octagon(0, 3, 7), 14.5, 18)
    m.prism("sandstone_red", octagon(0, 3, 7.5), 18, 18.6)
    m.lathe("gold", 0, 3, [(6.2, 18.6), (6.6, 20), (5.6, 22.4), (4.4, 23), (4.6, 24), (3.4, 25.8), (1.6, 26.8), (1.8, 27.4), (0.4, 28)], 16, 0, 0.08)
    m.finial(0, 3, 27.6, 4)
    for x, y in ((-10.5, -8), (10.5, -8), (-10.5, 12), (10.5, 12), (-6, -6), (6, -6), (-6, 12), (6, 12)):
        z = 7.6 if abs(x) > 8 else 14.5
        m.lathe("cream_light", x, y, [(1.5, z), (1.5, z + 1.4)], 8)
        m.dome("gold", x, y, z + 1.4, 1.6, 2.2, 10, True)
        m.finial(x, y, z + 3.4, 1.4)
    # Entrance canopy and the saffron flag.
    porch = (0, -13, 9, 4)
    m.box("sandstone_red", 0, -13, 5.6, 10, 5, 0.6)
    for x in (-4, 4):
        m.box("cream_light", x, -15, 0, 0.8, 0.8, 5.6)
    m.window("wood", porch, "b", 0, 0, 4, 5, "point", 0.1)
    m.window("gold", (0, 2, 26, 24), "f", 0, 0, 5.2, 6.4, "point", 0.1)
    m.window("wood", (0, 2, 26, 24), "f", 0, 0, 3.8, 5.4, "point", 0.16)
    m.cylinder("steel", 0, -8, 14, 0.12, 14, 6)
    m.mesh([(0, -8, 28), (0, -8, 25.6), (3.4, -8, 26.8)], [(0, 1, 2)], "saffron")
    m.mesh([(0, -8, 28), (3.4, -8, 26.8), (0, -8, 25.6)], [(0, 1, 2)], "saffron")
    return m.build("siddhivinayak")


def shaniwar_wada():
    m = Model()
    w, d = 172, 150
    m.box("paving", 0, 0, -9, w + 24, d + 24, 9.1)
    m.box("green", -40, 20, 0.1, 62, 76, 0.1)
    m.box("green", 40, 20, 0.1, 62, 76, 0.1)

    def rampart(a, b):
        dx, dy = b[0] - a[0], b[1] - a[1]
        length = math.hypot(dx, dy)
        rot = math.atan2(dy, dx)
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        m.box("basalt", mx, my, 0, length, 5, 6, rot)
        m.box("brick_old", mx, my, 6, length, 4, 3.2, rot)
        m.merlons("brick_old", a, b, 9.2, (1.6, 1.2, 1.4), 2.7)

    hw, hd = w / 2, d / 2
    for a, b in (((-hw, -hd), (-14, -hd)), ((14, -hd), (hw, -hd)), ((hw, -hd), (hw, hd)), ((hw, hd), (-hw, hd)), ((-hw, hd), (-hw, -hd))):
        rampart(a, b)
    for x, y in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd), (0, hd), (-hw, 0), (hw, 0), (-hw / 2, hd), (hw / 2, hd)):
        m.lathe("basalt", x, y, [(8.5, 0), (7.6, 7)], 14)
        m.lathe("brick_old", x, y, [(7.6, 7), (7.4, 10.4)], 14)
        for k in range(10):
            a = k * TAU / 10
            m.box("brick_old", x + 7 * math.cos(a), y + 7 * math.sin(a), 10.4, 1.7, 1, 1.5, a + math.pi / 2)
    # The Delhi Darwaza, the great north gate with its nagarkhana above.
    gate = (0, -hd, 28, 12)
    m.facade("basalt", gate, "f", arched_wall(28, 12, 9, 6, 10.4), -12, 0)
    m.box("brick_old", 0, -hd, 12, 28, 12, 1.2)
    m.window("wood", gate, "f", 0, 0, 9, 10.2, "point", -2)
    for row in range(6):
        for k in range(7):
            u = -3.3 + k * 1.1
            x, y, z = Model.point(gate, "f", u, 1.2 + row * 1.2, -1.8)
            m.tube("dark", (x, y, z), (x, y - 0.7, z), 0.12, 3)
    for x in (-18, 18):
        m.lathe("basalt", x, -hd, [(10, 0), (8.8, 10)], 16)
        m.lathe("brick_old", x, -hd, [(8.8, 10), (8.6, 15)], 16)
        for k in range(12):
            a = k * TAU / 12
            m.box("brick_old", x + 8.2 * math.cos(a), -hd + 8.2 * math.sin(a), 15, 1.7, 1, 1.6, a + math.pi / 2)
    pavilion = (0, -hd, 24, 9)
    for k in range(7):
        for y in (-hd - 4, -hd + 4):
            m.box("wood", -10.5 + k * 3.5, y, 13.2, 0.5, 0.5, 4.6)
    for k in range(6):
        for face, y in (("f", -hd - 4), ("b", -hd + 4)):
            block = (-8.75 + k * 3.5, -hd, 3, 8.4)
            m.facade("cream_light", block, face, arched_wall(3, 4.6, 2.4, 2.8, 4), -0.3, 0)
    m.box("wood", 0, -hd, 17.8, 25, 10, 0.6)
    m.loft("terracotta", [[(t, -hd + p, z) for p, z in ((-6, 18.4), (6, 18.4), (0, 22))] for t in (-13, 13)])
    m.windows("window_glow", pavilion, "lr", 14.4, 1.6, 2.8, 3, "point", 1)
    # Foundations of the old palace, its fountain and an inner gate.
    for x, y, sx, sy in ((0, 36, 70, 40), (-48, -30, 34, 34), (48, -30, 34, 34)):
        m.box("basalt", x, y, 0, sx, sy, 1.4)
        m.box("paving", x, y, 1.4, sx - 3, sy - 3, 0.2)
    m.lathe("basalt", 0, -8, [(9, 0.1), (9, 0.9)], 16)
    m.lathe("water", 0, -8, [(8, 0.2), (8, 0.95)], 16)
    for k in range(16):
        a = k * TAU / 16
        petal = [(6 * math.cos(a - 0.15), -8 + 6 * math.sin(a - 0.15), 0.96), (8 * math.cos(a), -8 + 8 * math.sin(a), 0.96), (6 * math.cos(a + 0.15), -8 + 6 * math.sin(a + 0.15), 0.96)]
        m.mesh(petal, [(0, 1, 2)], "marble_shade")
    return m.build("shaniwar_wada")


def atal_bridge():
    """Pedestrian bridge over the Sabarmati with its kite canopy, along the forward axis."""
    m = Model()
    length, z = 300, 5.6

    def width(y):
        return 10 + 6 * max(0.0, 1 - abs(y) / 60)

    steps = 40
    ys = [-length / 2 + length * i / steps for i in range(steps + 1)]
    ring = lambda y: [(-width(y) / 2, y, z - 0.9), (width(y) / 2, y, z - 0.9), (width(y) / 2, y, z), (-width(y) / 2, y, z)]
    m.loft("concrete", [ring(y) for y in ys])
    m.loft("wood", [[(-width(y) / 2 + 0.6, y, z), (width(y) / 2 - 0.6, y, z), (width(y) / 2 - 0.6, y, z + 0.05), (-width(y) / 2 + 0.6, y, z + 0.05)] for y in ys])
    for side in (-1, 1):
        for y0, y1 in zip(ys, ys[1:]):
            a, b = (side * (width(y0) / 2 - 0.15), y0, z + 1.2), (side * (width(y1) / 2 - 0.15), y1, z + 1.2)
            m.tube("steel", a, b, 0.09)
            m.box("steel", a[0], y0, z, 0.12, 0.12, 1.2)
    for y in (-110, -40, 40, 110):
        m.lathe("concrete", 0, y, [(2.2, -9), (1.4, 2), (3.4, z - 0.9)], 8)
    colours = ["orange", "yellow", "red", "blue", "lime", "purple", "saffron", "teal"]
    count = 26
    for i in range(count):
        y = -length / 2 + 14 + i * (length - 28) / (count - 1)
        w = width(y) / 2
        high = 4.6 + 1.6 * math.sin(i * 1.7)
        lean = 1.8 * math.sin(i * 2.3)
        for side in (-1, 1):
            m.tube("white", (side * (w - 0.3), y, z), (side * (w - 0.3), y, z + high), 0.14)
        # A kite: nose, tail and two wingtips, double sided.
        nose, tail = (lean, y - 6.5, z + high + 1.4), (lean * 0.4, y + 6.5, z + high - 0.2)
        left, right = (-w - 1.2, y, z + high + 0.1), (w + 1.2, y, z + high + 0.1)
        peak = (lean, y, z + high + 1.9)
        for k, tri in enumerate(((nose, left, peak), (peak, right, nose), (left, tail, peak), (peak, tail, right))):
            colour = colours[(i * 2 + k) % len(colours)]
            m.mesh(list(tri), [(0, 1, 2)], colour)
            m.mesh(list(tri), [(2, 1, 0)], colour)
        for side in (-1, 1):
            m.box("lamp_glow", side * (w - 0.5), y, z + 1.35, 0.2, 0.6, 0.12)
    return m.build("atal_bridge")


def hawa_mahal():
    m = Model()
    m.box("paving", 0, 0, -9, 60, 26, 9.1)
    base = (0, 0, 50, 13)
    m.box("pink", 0, 0, 0, 50, 13, 8.8)
    m.windows("dark", base, "f", 1, 2.2, 3.4, 4.6, "point", 2.4, 0.08, "cream_light")
    m.windows("window_glow", base, "f", 5.6, 1.5, 2.2, 3.2, "point", 1.6, 0.08, "cream_light")
    m.windows("window_glow", base, "blr", 1.6, 1.4, 2.4, 3.6, "point", 1.6, 0.06, "cream_light")
    m.windows("window_glow", base, "blr", 5.6, 1.4, 2.4, 3.6, "point", 1.6, 0.06, "cream_light")
    m.cornice("cream_light", base, 8.5, 0.6, 0.4)
    z = 8.9
    # Five storeys of jharokhas, narrowing to a single crown.
    tiers = ((48, 11.5, 13), (46, 10, 13), (38, 9, 11), (26, 8, 7), (14, 7, 3))
    for i, (w, d, bays) in enumerate(tiers):
        height = 3.5 if i < 3 else 3.2
        block = (0, -6.5 + d / 2, w, d)
        m.box("pink", 0, -6.5 + d / 2, z, w, d, height)
        step = w / bays
        for k in range(bays):
            u = -w / 2 + step * (k + 0.5)
            x = u
            y = -6.5
            r = step * 0.42
            pts = [(x - r, y), (x - r * 0.55, y - 1.15), (x + r * 0.55, y - 1.15), (x + r, y)]
            m.prism("rose", pts, z + 0.35, z + height - 0.55)
            m.prism("cream_light", [(x - r - 0.15, y), (x - r * 0.6, y - 1.35), (x + r * 0.6, y - 1.35), (x + r + 0.15, y)], z + height - 0.6, z + height - 0.3)
            face = (x, y - 1.15, r * 1.1, 0.02)
            m.window("cream_light", face, "f", 0, z + 0.55, r * 0.92, height - 1.35, "point", 0.04)
            m.window("window_glow", face, "f", 0, z + 0.7, r * 0.62, height - 1.65, "point", 0.08)
            m.lathe("pink", x, y - 0.62, [(r * 0.72, z + height - 0.3), (r * 0.6, z + height + 0.25), (0.05, z + height + 0.75)], 8, 0, 0, 0.8)
            if i >= 2 or k % 3 == 1:
                m.finial(x, y - 0.62, z + height + 0.6, 0.8)
        m.cornice("cream_light", block, z + height - 0.25, 0.25, 0.25)
        m.windows("window_glow", block, "blr", z + 0.6, 1.0, 2.2, 3, "point", 1.4, 0.05, "cream_light")
        z += height
    for x in (-5, 0, 5):
        m.lathe("pink", x, -5, [(2.2, z), (2.4, z + 0.9), (1.4, z + 2), (0.1, z + 2.7)], 10)
        m.finial(x, -5, z + 2.5, 1.6)
    for x in (-23, 23):
        m.chhatri(x, -3, 19.4, 1.8, 2, "pink", "pink", 8, True)
    return m.build("hawa_mahal")


def zero_mile():
    m = Model()
    m.box("paving", 0, 0, -9, 26, 26, 9.1)
    m.prism("basalt", [(7 * math.cos(k * TAU / 6), 7 * math.sin(k * TAU / 6)) for k in range(6)], 0, 0.6)
    m.prism("sandstone_pale", [(5 * math.cos(k * TAU / 6), 5 * math.sin(k * TAU / 6)) for k in range(6)], 0.6, 1.3)
    # The 1907 survey pillar.
    m.prism("sandstone_buff", [(1.4 * math.cos(k * TAU / 6), 1.4 * math.sin(k * TAU / 6)) for k in range(6)], 1.3, 2.6)
    m.lathe("sandstone_pale", 0, 0, [(0.95, 2.6), (0.75, 6.4), (1.0, 6.6), (0.05, 7.6)], 6)
    m.box("dark", 0, -0.88, 3.4, 0.8, 0.1, 1.2)
    # Four horses around it.
    for k in range(4):
        a = k * TAU / 4 + TAU / 8
        ca, sa = math.cos(a), math.sin(a)

        def at(r, z, side=0.0):
            return (r * ca - side * sa, r * sa + side * ca, z)

        m.tube("bronze", at(2.6, 2.6), at(4.4, 2.8), 0.55, 6)
        m.tube("bronze", at(4.3, 2.9), at(5.0, 4.0), 0.3, 6)
        m.tube("bronze", at(4.95, 4.0), at(5.65, 3.75), 0.24, 5)
        for side in (-0.35, 0.35):
            m.tube("bronze", at(2.8, 2.5, side), at(2.7, 1.3, side), 0.14)
            m.tube("bronze", at(4.2, 2.6, side), at(4.9, 1.9, side), 0.14)
            m.tube("bronze", at(4.9, 1.9, side), at(4.85, 1.3, side), 0.12)
        m.tube("dark", at(2.55, 3.0), at(2.0, 2.0), 0.14)
    for k in range(12):
        a = k * TAU / 12
        m.cylinder("basalt", 11 * math.cos(a), 11 * math.sin(a), 0, 0.2, 1, 6)
    return m.build("zero_mile")


def rajwada():
    m = Model()
    m.box("paving", 0, 0, -9, 64, 56, 9.1)
    lower = (0, 2, 48, 36)
    m.box("granite_dark", 0, 2, 0, 48, 36, 12)
    for z in (1.2, 5.0, 8.8):
        m.windows("window_glow", lower, "flr", z, 1.6, 2.7, 3.2, "point", 1.5, 0.08, "sandstone_pale")
    m.cornice("wood", lower, 11.7, 0.9, 0.5)
    upper = (0, 3, 46, 33)
    m.box("cream_light", 0, 3, 12.2, 46, 33, 11.5)
    for k in range(3):
        z = 12.8 + k * 3.8
        m.windows("window_glow", upper, "flr", z, 1.3, 2.4, 2.4, "round", 1.2, 0.08, "wood")
        m.cornice("wood", upper, z + 2.9, 0.55, 0.25)
        for u in range(-20, 21, 5):
            if abs(u) > 6:
                m.box("wood", u, -14.1, z - 0.3, 3.4, 1.2, 0.9)
    m.loft("terracotta", [[(x, y, z) for x, y in ((-24, -15), (24, -15), (24, 21), (-24, 21))] for z in (23.7,)] + [[(-16, -5, 28), (16, -5, 28), (16, 11, 28), (-16, 11, 28)]])
    # The seven-storey entrance tower.
    tower = (0, -16, 17, 8)
    m.facade("granite_dark", tower, "f", arched_wall(17, 13, 6, 6, 10.4), -8, 0)
    m.panel("wood", tower, "f", [(-3, 0), (3, 0), (3, 8), (-3, 8)], -3)
    for x in (-6.4, 6.4):
        m.cylinder("sandstone_pale", x, -20.4, 0, 0.55, 12, 8)
    m.box("cream_light", 0, -16, 13, 16, 8, 13)
    top = (0, -16, 16, 8)
    for k in range(3):
        z = 13.6 + k * 4.2
        m.windows("window_glow", top, "flr", z, 1.6, 2.8, 2.7, "round", 0.8, 0.08, "wood")
        m.cornice("wood", top, z + 3.3, 0.8, 0.3)
        m.box("wood", 0, -20.6, z - 0.2, 12, 1.2, 1.0)
    m.box("cream_light", 0, -16, 26, 11, 6, 4)
    m.windows("window_glow", (0, -16, 11, 6), "flr", 26.6, 1.3, 2.6, 2.2, "round", 0.6, 0.08, "wood")
    m.loft("terracotta", [[(-7, -20, 30), (7, -20, 30), (7, -12, 30), (-7, -12, 30)], [(-4, -16.2, 33), (4, -16.2, 33), (4, -15.8, 33), (-4, -15.8, 33)]])
    m.finial(-4, -16, 32.8, 1.6)
    m.finial(4, -16, 32.8, 1.6)
    return m.build("rajwada")


BUILDERS = {
    "csmt": csmt,
    "gateway_of_india": gateway_of_india,
    "sea_link": sea_link,
    "siddhivinayak": siddhivinayak,
    "shaniwar_wada": shaniwar_wada,
    "atal_bridge": atal_bridge,
    "hawa_mahal": hawa_mahal,
    "zero_mile": zero_mile,
    "rajwada": rajwada,
}
