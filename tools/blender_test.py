import bpy,math,time,os,sys
# Aufruf: blender -b --python tools/blender_test.py [-- CPU|GPU]
DEV=(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'GPU').upper()
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def mat(n,c,e=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=0.8
    if e: b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
    return m
def add(o,m):o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
bpy.ops.mesh.primitive_plane_add(size=40);add(bpy.context.object,mat('g',(0.08,0.09,0.13)))
bpy.ops.mesh.primitive_cube_add(location=(0,6,2.5),scale=(4,2,2.5));add(bpy.context.object,mat('h',(0.15,0.17,0.28)))
bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=6,depth=3,location=(0,6,6.5),rotation=(0,0,math.pi/4));add(bpy.context.object,mat('r',(0.1,0.05,0.06)))
for i in range(14):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12,location=(-3.9+i*0.6,3.9,5));add(bpy.context.object,mat(f'l{i}',(1,0.05,0.05),25))
# creature
fur=mat('f',(0.12,0.08,0.06))
bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(0,0,1.6),scale=(0.9,0.7,1.3));add(bpy.context.object,fur)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.6,location=(0,-0.1,3.2));add(bpy.context.object,fur)
for s in(-1,1):
    bpy.ops.mesh.primitive_cone_add(radius1=0.15,depth=1.2,location=(0.35*s,-0.1,3.9),rotation=(0,0.5*s,0));add(bpy.context.object,mat('ho',(0.05,0.04,0.03)))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.1,location=(0.22*s,-0.62,3.3));add(bpy.context.object,mat('e',(1,0.5,0.05),40))
bpy.ops.object.light_add(type='AREA',location=(3,-6,6));L=bpy.context.object;L.data.energy=600;L.data.color=(0.6,0.7,1);L.rotation_euler=(1.0,0,0.4)
bpy.ops.object.light_add(type='POINT',location=(0,2,4));bpy.context.object.data.energy=400;bpy.context.object.data.color=(1,0.1,0.1)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(0.01,0.01,0.03,1)
bpy.ops.object.camera_add(location=(0,-9,2.6),rotation=(math.radians(85),0,0));S.camera=bpy.context.object
S.render.engine='CYCLES';S.cycles.device=DEV
if DEV=='GPU':
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import blender_gpu;print('backend',blender_gpu.enable(S));S.cycles.samples=int(os.environ.get('SAMPLES',24));S.cycles.use_denoising=True
S.render.resolution_x=1080;S.render.resolution_y=1920;S.render.resolution_percentage=50
S.view_settings.view_transform='AgX'
S.render.filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out',f'b3d_test_{DEV.lower()}.png')
t=time.time();bpy.ops.render.render(write_still=True);print('render',DEV,'s',round(time.time()-t,1))
