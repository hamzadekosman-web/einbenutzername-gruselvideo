# Benchmark: typische Blockfiguren-Szene in 1080x1920, verschiedene Render-Einstellungen.
# Aufruf: blender -b --python tools/blender_bench.py -- NAME [FRAMES]
# NAME siehe CONFIGS unten. Ausgabe: out/bench/NAME_####.png, Zeit je Bild auf stdout.
import bpy, math, os, sys, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import blender_gpu

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
NAME = args[0] if args else 'cyc64'
NFR = int(args[1]) if len(args) > 1 else 3

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene


def mat(n, c, rough=0.5, emit=0.0, metal=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*c, 1)
        b.inputs['Emission Strength'].default_value = emit
    return m


def box(name, loc, size, m, bevel=0.03, parent=None):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 3
    o.data.materials.append(m)
    if parent: o.parent = parent
    return o


def face_image(name, expr='grin'):
    W = H = 256
    px = np.zeros((H, W, 4), np.float32); px[..., :] = (0, 0, 0, 0)
    yy, xx = np.mgrid[0:H, 0:W]
    def disc(cx, cy, r, col):
        msk = (xx - cx) ** 2 + (yy - cy) ** 2 < r * r; px[msk] = col
    for cx in (85, 171):  # Augen (y=0 ist unten)
        disc(cx, 150, 26, (1, 1, 1, 1)); disc(cx + 4, 146, 13, (0.05, 0.03, 0.02, 1)); disc(cx + 8, 152, 4, (1, 1, 1, 1))
    for cx in (85, 171):  # Augenbrauen
        msk = (abs(yy - (195 + (cx - 128) * 0.12)) < 6) & (abs(xx - cx) < 30); px[msk] = (0.05, 0.03, 0.02, 1)
    if expr == 'grin':
        r = np.hypot(xx - 128, yy - 110)
        msk = (r < 58) & (r > 44) & (yy < 100); px[msk] = (0.05, 0.02, 0.02, 1)
    img = bpy.data.images.new(name, W, H, alpha=True)
    img.pixels.foreach_set(px.ravel()); img.pack()
    return img


def face_mat(name, expr):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.45
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = face_image(name + '_img', expr)
    nt.links.new(tex.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tex.outputs['Alpha'], b.inputs['Alpha'])
    return m


def figure(name, x, y, rotz, skin, shirt, pants, hair, expr='grin'):
    root = bpy.data.objects.new(name, None); S.collection.objects.link(root)
    root.location = (x, y, 0); root.rotation_euler = (0, 0, rotz)
    mS, mP, mH, mK = mat(name + 'shirt', shirt, 0.7), mat(name + 'pants', pants, 0.7), mat(name + 'hair', hair, 0.4), mat(name + 'skin', skin, 0.45)
    for s in (-1, 1):
        box(name + f'leg{s}', (0.25 * s, 0, 0.5), (0.45, 0.45, 1.0), mP, parent=root)
        box(name + f'arm{s}', (0.72 * s, 0, 1.45), (0.42, 0.42, 0.95), mS, parent=root)
        box(name + f'hand{s}', (0.72 * s, 0, 0.88), (0.4, 0.4, 0.2), mK, parent=root)
    box(name + 'torso', (0, 0, 1.45), (1.0, 0.5, 0.95), mS, parent=root)
    head = box(name + 'head', (0, 0, 2.3), (0.72, 0.72, 0.72), mK, bevel=0.08, parent=root)
    box(name + 'hair', (0, 0.04, 2.7), (0.78, 0.8, 0.16), mH, parent=root)
    # Gesichts-Decal: Ebene knapp vor dem Kopf
    bpy.ops.mesh.primitive_plane_add(size=0.66, location=(0, -0.362, 2.3), rotation=(math.pi / 2, 0, 0))
    f = bpy.context.object; f.name = name + 'face'; f.parent = root
    fm = face_mat(name + 'face', expr)
    f.data.materials.append(fm)
    return root


# --- Kulisse: Kantine bei Nacht ---
box('floor', (0, 0, -0.05), (30, 30, 0.1), mat('floor', (0.55, 0.42, 0.30), 0.35), bevel=0)
box('wallB', (0, 6, 4), (30, 0.2, 8), mat('wallB', (0.20, 0.45, 0.55), 0.8), bevel=0)
box('wallL', (-7, 0, 4), (0.2, 30, 8), mat('wallL', (0.75, 0.70, 0.55), 0.8), bevel=0)
box('window', (2.5, 5.88, 4), (4, 0.05, 2.6), mat('win', (0.35, 0.6, 1.0), emit=6), bevel=0)
box('counter', (-3.5, 3.5, 0.6), (4, 1.2, 1.2), mat('counter', (0.7, 0.7, 0.72), 0.25, metal=0.8))
box('table', (2.2, 1.0, 0.75), (2.4, 1.4, 0.1), mat('table', (0.85, 0.2, 0.15), 0.4))
for i in range(8):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=(1.4 + (i % 4) * 0.5, 0.8 + (i // 4) * 0.4, 0.92))
    o = bpy.context.object; o.data.materials.append(mat(f'wing{i}', (0.85, 0.45, 0.1), 0.5)); bpy.ops.object.shade_smooth()
for i in range(5):
    box(f'lamp{i}', (-5 + i * 2.5, 2, 7.6), (1.2, 0.3, 0.1), mat(f'lamp{i}', (1, 0.95, 0.85), emit=30), bevel=0)

figure('Vera', -0.6, 0, math.radians(-15), skin=(0.36, 0.22, 0.15), shirt=(0.15, 0.35, 0.9), pants=(0.1, 0.1, 0.15), hair=(0.12, 0.08, 0.06))
figure('Boss', 2.8, 2.5, math.radians(25), skin=(0.85, 0.65, 0.5), shirt=(0.9, 0.9, 0.9), pants=(0.2, 0.2, 0.25), hair=(0.6, 0.6, 0.6))

bpy.ops.object.light_add(type='AREA', location=(3, -5, 6)); L = bpy.context.object
L.data.energy = 1500; L.data.size = 4; L.data.color = (1, 0.92, 0.85); L.rotation_euler = (math.radians(50), 0, math.radians(30))
bpy.ops.object.light_add(type='POINT', location=(-4, 1, 3)); L = bpy.context.object
L.data.energy = 600; L.data.color = (1, 0.3, 0.6)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.05, 0.06, 0.1, 1)

bpy.ops.object.camera_add(); cam = bpy.context.object; S.camera = cam
cam.data.lens = 20  # Weitwinkel wie in den Referenzen
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.0
tgt = bpy.data.objects['Verahead']
cam.data.dof.focus_object = tgt
tc = cam.constraints.new('TRACK_TO'); tc.target = tgt; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
# kleine Kamerafahrt (Dolly) ueber die Bilder
cam.location = (1.6, -4.2, 1.6); cam.keyframe_insert('location', frame=1)
cam.location = (0.9, -3.4, 1.9); cam.keyframe_insert('location', frame=30)

S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1080, 1920, 100
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'
S.render.image_settings.file_format = 'PNG'

CONFIGS = {
    # name: (engine, settings)
    'ref':   ('CYCLES', dict(samples=1024, denoise=True, bounces=12)),
    'cyc128': ('CYCLES', dict(samples=128, denoise=True, bounces=6)),
    'cyc64': ('CYCLES', dict(samples=64, denoise=True, bounces=6)),
    'cyc32': ('CYCLES', dict(samples=32, denoise=True, bounces=4)),
    'eevee64': ('BLENDER_EEVEE', dict(samples=64, rt=True)),
    'eevee16': ('BLENDER_EEVEE', dict(samples=16, rt=True)),
}
eng, cfg = CONFIGS[NAME]
S.render.engine = eng
if eng == 'CYCLES':
    print('backend', blender_gpu.enable(S))
    c = S.cycles
    c.samples = cfg['samples']; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
    c.use_denoising = cfg['denoise']; c.denoiser = 'OPTIX'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.max_bounces = cfg['bounces']; c.diffuse_bounces = min(4, cfg['bounces']); c.glossy_bounces = min(4, cfg['bounces'])
    c.transmission_bounces = min(4, cfg['bounces']); c.transparent_max_bounces = 8
    c.sample_clamp_indirect = 10
    S.render.use_persistent_data = True
else:
    e = S.eevee
    e.taa_render_samples = cfg['samples']; e.use_raytracing = cfg['rt']
    e.use_shadows = True

out = os.path.join(HERE, '..', 'out', 'bench'); os.makedirs(out, exist_ok=True)
times = []
for i, fr in enumerate(np.linspace(1, 30, NFR).astype(int)):
    S.frame_set(int(fr))
    S.render.filepath = os.path.join(out, f'{NAME}_{i:04d}.png')
    t = time.time(); bpy.ops.render.render(write_still=True); times.append(time.time() - t)
print('BENCH', NAME, 'frames', [round(x, 1) for x in times], 'avg_after_first', round(sum(times[1:]) / max(1, len(times) - 1), 1))
