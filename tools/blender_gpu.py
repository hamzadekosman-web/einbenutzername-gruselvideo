# Schaltet Cycles auf die NVIDIA-GPU (OptiX, sonst CUDA).
# Als Skript: blender -b --python tools/blender_gpu.py  -> speichert es als Voreinstellung.
# In eigenen Skripten (auch nach read_factory_settings!):  import blender_gpu; blender_gpu.enable(scene)
import bpy

def enable(scene=None, save=False):
    p = bpy.context.preferences.addons['cycles'].preferences
    chosen = None
    for t in ('OPTIX', 'CUDA'):
        try:
            p.compute_device_type = t
        except TypeError:
            continue
        p.refresh_devices()
        if any(d.type == t for d in p.devices):
            chosen = t
            for d in p.devices:
                d.use = (d.type == t)
            break
    if scene is not None:
        scene.cycles.device = 'GPU' if chosen else 'CPU'
    if chosen and save:
        bpy.context.preferences.use_preferences_save = True
        bpy.ops.wm.save_userpref()
    return chosen

if __name__ == '__main__':
    c = enable(save=True)
    p = bpy.context.preferences.addons['cycles'].preferences
    print('GPU_BACKEND', c, [(d.name, d.type, d.use) for d in p.devices])
