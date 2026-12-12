# Look-Test im Stil der Referenzvideos: Blockfigur (abgerundet, C-Haende, 2D-Gesichter),
# detailreiche Kantinenkueche, 3 Kameraeinstellungen, Bloom/Fisheye/Vignette, EEVEE auf der GPU.
# Aufruf: blender -b --python tools/blender_look.py -- [still|anim] [SAMPLES]
#   still: je ein Bild pro Einstellung (out/look/still_*.png), anim: alle 90 Bilder (out/look/f_####.png)
import bpy, bmesh, math, os, sys, random, time
from bpy_extras import anim_utils
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..'))
FACES = os.path.join(ROOT, 'assets', 'faces')
OUT = os.path.join(ROOT, 'out', 'look')
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
MODE = args[0] if args else 'still'
SAMPLES = int(args[1]) if len(args) > 1 else 16  # 16 sieht gemessen gleich aus wie 32 (PSNR ~50 dB)
random.seed(3)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.frame_start, S.frame_end, S.render.fps = 1, 90, 30


# ---------- Materialien ----------
def mat(n, c, rough=0.5, metal=0.0, emit=0.0, coat=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*c, 1)
        b.inputs['Emission Strength'].default_value = emit
    return m


def tex_mat(n, kind, c1, c2, scale, rough=0.4, c3=(0.5, 0.5, 0.5)):
    m = bpy.data.materials.new(n); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    tc = nt.nodes.new('ShaderNodeTexCoord')
    t = nt.nodes.new('ShaderNodeTexChecker' if kind == 'checker' else 'ShaderNodeTexBrick')
    t.inputs['Color1'].default_value = (*c1, 1); t.inputs['Color2'].default_value = (*c2, 1)
    t.inputs['Scale'].default_value = scale
    if kind == 'brick':
        t.inputs['Mortar'].default_value = (*c3, 1); t.inputs['Mortar Size'].default_value = 0.015
        t.offset = 0.0
    nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m


def face_mat(name):
    m = bpy.data.materials.new('face_' + name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.5
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(os.path.join(FACES, name + '.png'))
    t.extension = 'CLIP'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    return m


# ---------- Bausteine ----------
def rbox(name, loc, size, m, bevel=0.06, segs=4, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=(0, 0, 0))
    o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = segs; md.limit_method = 'NONE'
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent: o.parent = parent
    o.location = loc; o.rotation_euler = rot
    return o


def cyl(name, loc, r, depth, m, rot=(0, 0, 0), parent=None, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, vertices=verts, location=(0, 0, 0))
    o = bpy.context.object; o.name = name; bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent: o.parent = parent
    o.location = loc; o.rotation_euler = rot
    return o


def c_hand(name, m, parent):
    """C-foermige Hand: Torus mit ausgeschnittener Oeffnung nach vorn (-Y), Ring senkrecht."""
    bpy.ops.mesh.primitive_torus_add(major_radius=0.13, minor_radius=0.075, major_segments=32, minor_segments=14)
    o = bpy.context.object; o.name = name
    bm = bmesh.new(); bm.from_mesh(o.data)
    kill = [v for v in bm.verts if abs(math.atan2(v.co.y, v.co.x) - (-math.pi / 2)) < math.radians(48)]
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    bm.to_mesh(o.data); bm.free()
    bpy.ops.object.shade_smooth()
    o.rotation_euler = (0, math.radians(90), 0)
    bpy.ops.object.transform_apply(rotation=True)
    o.data.materials.append(m); o.parent = parent
    return o


def figure(name, loc, rotz, skin, shirt, apron, pants, hair, faces, tag='ROSA'):
    root = bpy.data.objects.new(name, None); S.collection.objects.link(root)
    root.location = loc; root.rotation_euler = (0, 0, rotz)
    mSk, mSh, mAp, mPa, mHa = (mat(name + k, c, r) for k, c, r in (
        ('skin', skin, 0.45), ('shirt', shirt, 0.6), ('apron', apron, 0.55), ('pants', pants, 0.6), ('hair', hair, 0.35)))
    mShoe = mat(name + 'shoe', (0.92, 0.92, 0.9), 0.4)
    parts = {}
    for sd in (-1, 1):
        rbox(f'{name}_leg{sd}', (0.26 * sd, 0, 0.55), (0.48, 0.5, 0.9), mPa, 0.1, parent=root)
        rbox(f'{name}_shoe{sd}', (0.26 * sd, -0.04, 0.08), (0.5, 0.6, 0.18), mShoe, 0.07, parent=root)
        sh = bpy.data.objects.new(f'{name}_shoulder{sd}', None); S.collection.objects.link(sh)
        sh.parent = root; sh.location = (0.76 * sd, 0, 1.95)
        rbox(f'{name}_arm{sd}', (0, 0, -0.42), (0.42, 0.44, 0.9), mSh, 0.12, parent=sh)
        c_hand(f'{name}_hand{sd}', mSk, sh).location = (0, 0, -0.98)
        parts[f'sh{sd}'] = sh
    rbox(f'{name}_torso', (0, 0, 1.5), (1.08, 0.56, 1.0), mSh, 0.14, parent=root)
    rbox(f'{name}_apron', (0, -0.29, 1.25), (0.86, 0.05, 1.05), mAp, 0.03, parent=root)
    rbox(f'{name}_apronLeg', (0, -0.27, 0.62), (0.98, 0.05, 0.5), mAp, 0.03, parent=root)
    rbox(f'{name}_tag', (0.22, -0.325, 1.6), (0.26, 0.02, 0.1), mat('tag', (0.95, 0.95, 0.95), 0.3), 0.01, parent=root)
    cu = bpy.data.curves.new(f'{name}_tagtxt', 'FONT'); cu.body = tag; cu.size = 0.06; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    t = bpy.data.objects.new(f'{name}_tagtxt', cu); S.collection.objects.link(t); t.parent = root
    t.location = (0.22, -0.337, 1.6); t.rotation_euler = (math.radians(90), 0, 0); t.data.materials.append(mat('ink', (0.05, 0.05, 0.08)))
    head = rbox(f'{name}_head', (0, 0, 2.42), (0.82, 0.78, 0.78), mSk, 0.22, 6, parent=root)
    # Haare: Kappe + Pony + Hinterkopf (Bob)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=32, ring_count=16)
    cap = bpy.context.object; cap.name = f'{name}_hair'; cap.scale = (0.47, 0.46, 0.3); bpy.ops.object.shade_smooth()
    cap.data.materials.append(mHa); cap.parent = root; cap.location = (0, 0.02, 2.72)
    rbox(f'{name}_hairBack', (0, 0.2, 2.42), (0.92, 0.42, 0.72), mHa, 0.18, parent=root)
    for sd in (-1, 1):
        rbox(f'{name}_hairSide{sd}', (0.42 * sd, 0.1, 2.55), (0.1, 0.5, 0.45), mHa, 0.05, parent=root)
    rbox(f'{name}_fringe', (0.08, -0.33, 2.76), (0.72, 0.16, 0.16), mHa, 0.07, parent=root, rot=(0, math.radians(-8), 0))
    # Gesichter: je Ausdruck ein Gitter, per Shrinkwrap auf den Kopf gelegt
    fobj = {}
    for fn in faces:
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=24, y_subdivisions=24, size=0.62)
        g = bpy.context.object; g.name = f'{name}_face_{fn}'
        g.rotation_euler = (math.radians(90), 0, 0); bpy.ops.object.transform_apply(rotation=True)
        g.data.materials.append(face_mat(fn)); g.parent = root; g.location = (0, -0.45, 2.4)
        sw = g.modifiers.new('wrap', 'SHRINKWRAP'); sw.target = head; sw.wrap_method = 'NEAREST_SURFACEPOINT'; sw.offset = 0.004
        bpy.ops.object.shade_smooth()
        fobj[fn] = g
    parts['faces'] = fobj; parts['root'] = root; parts['head'] = head
    return parts


def set_face(p, name, frame):
    for fn, o in p['faces'].items():
        o.hide_render = (fn != name); o.keyframe_insert('hide_render', frame=frame)
        o.hide_viewport = (fn != name); o.keyframe_insert('hide_viewport', frame=frame)


def set_arms(p, rx_deg, frame, spread=0):
    for sd in (-1, 1):
        sh = p[f'sh{sd}']; sh.rotation_euler = (math.radians(rx_deg), math.radians(-spread * sd), 0)
        sh.keyframe_insert('rotation_euler', frame=frame)


# ---------- Kulisse: Kantinenkueche ----------
RW, RD, RH = 14.0, 12.0, 5.0
floor = rbox('floor', (0, 0, -0.05), (RW, RD, 0.1), tex_mat('floorM', 'checker', (0.82, 0.78, 0.70), (0.55, 0.62, 0.70), 6, rough=0.22), 0)
wallMat = tex_mat('wallM', 'brick', (0.93, 0.92, 0.86), (0.88, 0.88, 0.84), 9, rough=0.3, c3=(0.6, 0.6, 0.58))
rbox('wallBack', (0, RD / 2, RH / 2), (RW, 0.2, RH), wallMat, 0)
rbox('wallLeft', (-RW / 2, 0, RH / 2), (0.2, RD, RH), wallMat, 0)
rbox('wallRight', (RW / 2, 0, RH / 2), (0.2, RD, RH), wallMat, 0)
blue = mat('stripe', (0.10, 0.30, 0.75), 0.3)
rbox('stripeBack', (0, RD / 2 - 0.12, 1.2), (RW, 0.05, 0.25), blue, 0)
rbox('stripeLeft', (-RW / 2 + 0.12, 0, 1.2), (0.05, RD, 0.25), blue, 0)
rbox('ceiling', (0, 0, RH + 0.05), (RW, RD, 0.1), mat('ceil', (0.9, 0.9, 0.9), 0.8), 0)
panel = mat('panel', (1.0, 0.97, 0.92), emit=5)
for ix in range(-2, 3):
    for iy in range(-2, 2):
        rbox(f'lightPanel{ix}_{iy}', (ix * 2.6, iy * 2.8 + 1, RH - 0.02), (1.4, 0.7, 0.06), panel, 0)
# Fenster rechts mit hellem Himmel
sky = mat('sky', (0.35, 0.65, 1.0), emit=2.5)
frameM = mat('winFrame', (0.95, 0.95, 0.95), 0.3)
for i, y in enumerate((-3.5, 0.0, 3.0)):
    rbox(f'win{i}', (RW / 2 - 0.11, y, 2.9), (0.02, 2.0, 1.6), sky, 0)
    rbox(f'winF{i}a', (RW / 2 - 0.13, y, 2.9), (0.05, 2.1, 0.08), frameM, 0)
    rbox(f'winF{i}b', (RW / 2 - 0.13, y, 2.9), (0.05, 0.08, 1.7), frameM, 0)
# Hintere Kuechenzeile: Edelstahl, Oefen, Regale
steel = mat('steel', (0.78, 0.8, 0.83), 0.22, metal=0.95)
dark = mat('ovenGlass', (0.02, 0.02, 0.03), 0.08, coat=1)
for i, x in enumerate(range(-6, 7, 2)):
    rbox(f'backCounter{i}', (x, RD / 2 - 0.65, 0.5), (1.95, 1.1, 1.0), steel, 0.02)
    if i % 2 == 0:
        rbox(f'ovenDoor{i}', (x, RD / 2 - 1.21, 0.55), (1.2, 0.03, 0.55), dark, 0.02)
        cyl(f'ovenHandle{i}', (x, RD / 2 - 1.28, 0.9), 0.025, 1.1, steel, rot=(0, math.radians(90), 0))
cardboard = mat('cardboard', (0.70, 0.50, 0.30), 0.8)
can = mat('can', (0.85, 0.2, 0.15), 0.3, metal=0.6)
for sh in range(2):
    z = 2.2 + sh * 0.9
    rbox(f'shelf{sh}', (0, RD / 2 - 0.35, z), (12, 0.55, 0.05), steel, 0.01)
    x = -5.8
    while x < 5.8:
        if random.random() < 0.6:
            w = random.uniform(0.35, 0.6); h = random.uniform(0.3, 0.55)
            rbox(f'box{sh}_{x:.1f}', (x, RD / 2 - 0.35, z + h / 2 + 0.03), (w, 0.45, h), cardboard, 0.01)
            x += w + 0.05
        else:
            for k in range(3):
                cyl(f'can{sh}_{x:.1f}_{k}', (x + k * 0.16, RD / 2 - 0.35, z + 0.14), 0.07, 0.25, can)
            x += 0.55
# Kuehlschrank links
rbox('fridge', (-RW / 2 + 0.7, 2.5, 1.4), (1.2, 1.1, 2.8), steel, 0.03)
cyl('fridgeHandle', (-RW / 2 + 1.33, 2.1, 1.5), 0.03, 1.0, mat('blackP', (0.05, 0.05, 0.05), 0.4))
# Wanduhr
cyl('clock', (-2.5, RD / 2 - 0.12, 4.0), 0.45, 0.08, mat('clockFace', (0.96, 0.96, 0.94), 0.3), rot=(math.radians(90), 0, 0))
cyl('clockRim', (-2.5, RD / 2 - 0.1, 4.0), 0.5, 0.06, blue, rot=(math.radians(90), 0, 0))
# Poster "ESSENSBESTELLUNG"
rbox('poster', (3.5, RD / 2 - 0.12, 3.9), (2.4, 0.03, 0.75), mat('posterM', (0.08, 0.28, 0.85), 0.4), 0.01)
cu = bpy.data.curves.new('posterTxt', 'FONT'); cu.body = 'ESSENSBESTELLUNG'; cu.size = 0.2; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
pt = bpy.data.objects.new('posterTxt', cu); S.collection.objects.link(pt)
pt.location = (3.5, RD / 2 - 0.14, 3.9); pt.rotation_euler = (math.radians(90), 0, 0)
pt.data.materials.append(mat('posterInk', (1, 1, 1), 0.4, emit=1.5))
# Ausgabetheke vorne mit Tablett voller Chicken Wings
rbox('serveCounter', (0, -0.9, 0.55), (5.5, 1.0, 1.1), steel, 0.03)
rbox('serveTop', (0, -0.9, 1.12), (5.7, 1.15, 0.06), mat('counterTop', (0.85, 0.86, 0.88), 0.15, metal=0.9), 0.02)
rbox('tray', (0, -0.95, 1.2), (1.6, 0.8, 0.08), steel, 0.03)
wing = mat('wing', (0.70, 0.13, 0.04), 0.25, coat=0.6)
for i in range(70):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.09, segments=12, ring_count=8)
    w = bpy.context.object; w.name = f'wing{i}'; bpy.ops.object.shade_smooth(); w.data.materials.append(wing)
    w.scale = (random.uniform(1.3, 1.8), 0.85, 0.7)
    w.location = (random.uniform(-0.7, 0.7), -0.95 + random.uniform(-0.32, 0.32), 1.28 + random.uniform(0, 0.12))
    w.rotation_euler = (random.uniform(-0.4, 0.4), random.uniform(-0.4, 0.4), random.uniform(0, math.pi))
for i, x in enumerate((-2.2, -1.6, 1.7, 2.3)):  # Becher und Teller
    cyl(f'cup{i}', (x, -1.0, 1.27), 0.1, 0.22, mat(f'cup{i}', [(0.95, 0.3, 0.2), (0.2, 0.7, 0.3), (0.95, 0.8, 0.1), (0.3, 0.5, 0.95)][i], 0.3))
# Tische im Vordergrund (Speisesaal-Seite)
for i, (x, y) in enumerate(((-4.5, -4.0), (4.5, -4.0), (-4.5, -1.0))):
    rbox(f'table{i}', (x, y, 0.78), (2.6, 1.2, 0.08), mat(f'tableTop{i}', (0.2, 0.55, 0.9), 0.3), 0.02)
    for dx in (-1.1, 1.1):
        cyl(f'tleg{i}{dx}', (x + dx, y, 0.38), 0.05, 0.76, steel)

# ---------- Figur ----------
P = figure('cook', (0, 0.15, 0), 0, skin=(0.96, 0.84, 0.70), shirt=(0.95, 0.95, 0.96), apron=(0.10, 0.25, 0.75),
           pants=(0.12, 0.16, 0.35), hair=(0.40, 0.22, 0.10), faces=['scream', 'smirk', 'shock'])

# ---------- Licht ----------
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.7, 0.95, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 0.25
bpy.ops.object.light_add(type='AREA', location=(0, 0.5, RH - 0.15)); L = bpy.context.object
L.data.shape = 'RECTANGLE'; L.data.size = 11; L.data.size_y = 9; L.data.energy = 900; L.data.color = (1, 0.96, 0.9)
bpy.ops.object.light_add(type='SUN', location=(10, 0, 8)); L = bpy.context.object
L.data.energy = 3.0; L.data.angle = math.radians(3); L.rotation_euler = (math.radians(55), 0, math.radians(100)); L.data.color = (1, 0.93, 0.8)
bpy.ops.object.light_add(type='AREA', location=(0, -3.5, 2.4)); L = bpy.context.object  # Fuelllicht von vorn
L.data.size = 3; L.data.energy = 120; L.rotation_euler = (math.radians(80), 0, 0)

# ---------- Kameras / Einstellungen ----------
def camera(name, lens, focus, fstop):
    c = bpy.data.cameras.new(name); c.lens = lens; c.clip_start = 0.05
    c.dof.use_dof = True; c.dof.focus_object = focus; c.dof.aperture_fstop = fstop
    o = bpy.data.objects.new(name, c); S.collection.objects.link(o)
    return o


def look_at(o, target):
    d = Vector(target) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def fcurves(o):
    ad = o.animation_data
    if not ad or not ad.action: return []
    cb = anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot)
    return list(cb.fcurves) if cb else []


def shake(o, strength=0.004, scale=6):
    for i in range(3):
        for fc in [f for f in fcurves(o) if f.data_path == 'rotation_euler' and f.array_index == i]:
            m = fc.modifiers.new('NOISE'); m.strength = strength; m.scale = scale; m.phase = random.uniform(0, 100)


head = P['head']
shots = []
# 1: Extreme Nahaufnahme, Schrei, schnelle Ranfahrt
c1 = camera('cam1_close', 32, head, 1.6)
for f, pos in ((1, (0.25, -2.2, 2.25)), (30, (0.12, -1.45, 2.32))):
    c1.location = pos; look_at(c1, (0, 0.1, 2.42)); c1.keyframe_insert('location', frame=f); c1.keyframe_insert('rotation_euler', frame=f)
shots.append((1, c1))
# 2: Froschperspektive, Weitwinkel, Orbit um die Figur, fieses Grinsen
c2 = camera('cam2_low', 13, head, 2.8)
for f, pos in ((31, (1.9, -0.3, 0.6)), (60, (1.6, 0.8, 0.6))):
    c2.location = pos; look_at(c2, (0, 0.15, 2.25))
    c2.keyframe_insert('location', frame=f); c2.keyframe_insert('rotation_euler', frame=f)
shots.append((31, c2))
# 3: Vogelperspektive ueber die Kueche, Kranfahrt nach unten, Schock
c3 = camera('cam3_high', 12, head, 5.6)
for f, pos in ((61, (3.4, -5.0, 4.6)), (90, (2.6, -4.2, 3.6))):
    c3.location = pos; look_at(c3, (0, 0.6, 1.4)); c3.keyframe_insert('location', frame=f); c3.keyframe_insert('rotation_euler', frame=f)
shots.append((61, c3))
for _, c in shots:
    shake(c)
for f, c in shots:
    mk = S.timeline_markers.new(c.name, frame=f); mk.camera = c
S.camera = c1

# Figur-Animation je Einstellung
R = P['root']
for f, rz in ((1, 0), (31, 55), (61, 0)):
    R.rotation_euler = (0, 0, math.radians(rz)); R.keyframe_insert('rotation_euler', frame=f)
for fc in fcurves(R):
    for kp in fc.keyframe_points: kp.interpolation = 'CONSTANT'
set_face(P, 'scream', 1); set_arms(P, -145, 1, spread=30); set_arms(P, -160, 28, spread=38)
set_face(P, 'smirk', 31); set_arms(P, -15, 31, spread=12); set_arms(P, -20, 60, spread=14)
set_face(P, 'shock', 61); set_arms(P, -20, 61, spread=30); set_arms(P, -35, 90, spread=40)
for o in [P['sh-1'], P['sh1']] + list(P['faces'].values()):
    for fc in fcurves(o):
        for kp in fc.keyframe_points:
            kp.interpolation = 'CONSTANT' if 'hide' in fc.data_path else 'BEZIER'
# harte Schnitte bei den Armen: zwischen Einstellungen konstant
for o in (P['sh-1'], P['sh1']):
    for fc in fcurves(o):
        for kp in fc.keyframe_points:
            if int(kp.co.x) in (28, 60):
                kp.interpolation = 'CONSTANT'

# ---------- Render-Einstellungen ----------
S.render.engine = 'BLENDER_EEVEE'
e = S.eevee
e.taa_render_samples = SAMPLES
e.use_raytracing = os.environ.get('RT', '1') == '1'
e.use_shadows = True
e.use_fast_gi = True
# Schatten effizienter: halbe Schattenaufloesung, grobere Maximalaufloesung je Licht.
# Gemessen: ~10 % schneller, Bild praktisch identisch (PSNR 52 dB).
e.shadow_resolution_scale = 0.5
for _l in bpy.data.lights:
    _l.shadow_maximum_resolution = 0.004
S.render.use_motion_blur = True
S.render.motion_blur_shutter = 0.5
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1080, 1920, int(os.environ.get('PCT', '100'))
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'
S.view_settings.exposure = float(os.environ.get('EXPO', '-0.3'))
S.render.image_settings.file_format = 'PNG'
# Nur fuer Messungen: beliebige Einstellungen per Umgebungsvariable TWEAK (Python-Code)
exec(os.environ.get('TWEAK', ''))

# ---------- Nachbearbeitung (Compositor): Bloom, Fisheye + Farbsaeume, Vignette ----------
ng = bpy.data.node_groups.new('post', 'CompositorNodeTree')
ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
N, Lk = ng.nodes, ng.links
rl = N.new('CompositorNodeRLayers'); rl.scene = S
gl = N.new('CompositorNodeGlare')
gl.inputs['Type'].default_value = 'Bloom'; gl.inputs['Quality'].default_value = 'High'
gl.inputs['Threshold'].default_value = 1.2; gl.inputs['Strength'].default_value = 0.3; gl.inputs['Size'].default_value = 0.7
ld = N.new('CompositorNodeLensdist')
ld.inputs['Type'].default_value = 'Radial'
ld.inputs['Distortion'].default_value = float(os.environ.get('LENS', '-0.06'))
ld.inputs['Dispersion'].default_value = 0.025
ld.inputs['Fit'].default_value = True
em = N.new('CompositorNodeEllipseMask'); em.inputs['Size'].default_value = (0.95, 0.8)
bl = N.new('CompositorNodeBlur'); bl.inputs['Size'].default_value = (220, 220)
darken = N.new('ShaderNodeMix'); darken.data_type = 'RGBA'; darken.blend_type = 'MULTIPLY'
darken.inputs['Factor'].default_value = 1.0; darken.inputs[7].default_value = (0.45, 0.45, 0.5, 1)
vig = N.new('ShaderNodeMix'); vig.data_type = 'RGBA'; vig.blend_type = 'MIX'
hs = N.new('CompositorNodeHueSat'); hs.inputs['Saturation'].default_value = 1.35
go = N.new('NodeGroupOutput')
Lk.new(rl.outputs['Image'], hs.inputs['Image'])
Lk.new(hs.outputs['Image'], gl.inputs['Image'])
Lk.new(gl.outputs['Image'], ld.inputs['Image'])
Lk.new(em.outputs['Mask'], bl.inputs['Image'])
Lk.new(ld.outputs['Image'], darken.inputs[6])
Lk.new(darken.outputs[2], vig.inputs[6])
Lk.new(ld.outputs['Image'], vig.inputs[7])
Lk.new(bl.outputs['Image'], vig.inputs['Factor'])
Lk.new(vig.outputs[2], go.inputs[0])
if os.environ.get('COMP', '1') == '1':
    S.compositing_node_group = ng
S.render.compositor_device = os.environ.get('COMPDEV', 'GPU')
print('COMPDEV', S.render.compositor_device)

# ---------- Rendern ----------
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'look.blend'))
t0 = time.time()
if MODE == 'still':
    for f, tag in ((18, '1_close'), (45, '2_low'), (78, '3_high')):
        S.frame_set(f); S.render.filepath = os.path.join(OUT, f'still_{tag}.png')
        t = time.time(); bpy.ops.render.render(write_still=True); print('STILL', tag, round(time.time() - t, 1), 's')
else:
    S.frame_start = int(os.environ.get('FSTART', S.frame_start))
    S.frame_end = int(os.environ.get('FRAMES', S.frame_end))
    S.render.filepath = os.path.join(OUT, os.environ.get('PREFIX', 'f_'))
    bpy.ops.render.render(animation=True)
    n = S.frame_end - S.frame_start + 1
    print('ANIM', n, 'Bilder', round(time.time() - t0, 1), 's', round((time.time() - t0) / n, 2), 's/Bild')
