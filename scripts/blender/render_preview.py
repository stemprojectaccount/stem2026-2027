# Renders a GLB from 5 angles (front, side, back, top, 3/4) into one contact sheet for design review.
#   D:\Blender\blender.exe --background --factory-startup --python scripts/blender/render_preview.py -- <model.glb> <out.png> [size=360]
# Orthographic views use the same scale so silhouettes can be compared with ChatGPT's turnaround sheets.
import bpy, math, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if len(argv) < 2:
    print("usage: -- <model.glb> <out.png> [size]")
    sys.exit(1)
src, out = os.path.abspath(argv[0]), os.path.abspath(argv[1])
size = int(argv[2]) if len(argv) > 2 else 360

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src)

# "spread" (4th arg): a file holding several props at the origin (portal-props.glb) is laid out in a row
if len(argv) > 3 and argv[3] == "spread":
    roots = [o for o in scene.objects if o.parent is None]
    x = 0.0
    for r in roots:
        lo, hi = 1e9, -1e9
        for o in [r] + list(r.children_recursive):
            if o.type == "MESH":
                for c in o.bound_box:
                    w = o.matrix_world @ Vector(c)
                    lo, hi = min(lo, w.x), max(hi, w.x)
        if lo > hi:
            continue
        r.location.x += x - lo
        x += (hi - lo) + 0.4
        bpy.context.view_layer.update()

# bounds of everything imported (Blender is Z-up after import; the model's front faces -Y)
mins = Vector((1e9, 1e9, 1e9))
maxs = Vector((-1e9, -1e9, -1e9))
for o in scene.objects:
    if o.type != "MESH":
        continue
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c)
        mins = Vector((min(mins[i], w[i]) for i in range(3)))
        maxs = Vector((max(maxs[i], w[i]) for i in range(3)))
centre = (mins + maxs) / 2
extent = max(maxs - mins)

engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
scene.render.film_transparent = False
# match the app (Mascot3D): standard view transform, mint backdrop, warm key + cool rim + weak fill
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
scene.render.resolution_x = scene.render.resolution_y = size
world = bpy.data.worlds.new("w")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.87, 0.97, 0.95, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.55
scene.world = world
for loc, energy, colour in (((-3.5, -5, 5), 900, (1.0, 0.95, 0.88)), ((2.5, 6, 3.5), 700, (0.88, 0.96, 1.0)), ((5, -2, 0.5), 220, (0.92, 1.0, 0.97))):
    ld = bpy.data.lights.new("l", "AREA")
    ld.energy = energy * (extent / 3) ** 2
    ld.color = colour
    ld.size = extent * 1.5
    lo = bpy.data.objects.new("l", ld)
    lo.location = centre + Vector(loc) * extent / 3
    lo.rotation_euler = (centre - lo.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(lo)

cam_data = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
d = extent * 3
views = [
    ("truoc", Vector((0, -d, 0)), True),
    ("nghieng", Vector((d, 0, 0)), True),
    ("sau", Vector((0, d, 0)), True),
    ("tren", Vector((0, 0, d)), True),
    ("3-4", Vector((d * 0.55, -d * 0.8, d * 0.3)), False),
]
tmp = []
for name, offset, ortho in views:
    cam.location = centre + offset
    up = "Y" if name == "tren" else "Y"
    cam.rotation_euler = (centre - cam.location).to_track_quat("-Z", "Y").to_euler()
    if name == "tren":
        cam.rotation_euler = (0, 0, 0)
    cam_data.type = "ORTHO" if ortho else "PERSP"
    cam_data.ortho_scale = extent * 1.15
    cam_data.lens = 70
    path = os.path.splitext(out)[0] + f"-{name}.png"
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    tmp.append(path)

# stitch into one row
imgs = [bpy.data.images.load(p) for p in tmp]
W, H = size * len(imgs), size
sheet = bpy.data.images.new("sheet", W, H, alpha=True)
px = [0.0] * (W * H * 4)
for k, im in enumerate(imgs):
    src_px = list(im.pixels)
    for y in range(H):
        row = y * size * 4
        dst = (y * W + k * size) * 4
        px[dst:dst + size * 4] = src_px[row:row + size * 4]
sheet.pixels = px
sheet.filepath_raw = out
sheet.file_format = "PNG"
sheet.save()
for p in tmp:
    os.remove(p)
print("SHEET", out)
