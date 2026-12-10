# Opens Blender with every SmartStudy 3D model lined up for a look (whale, 6 pets, portal props).
#   D:\Blender\blender.exe --python scripts/blender/showroom.py
# Viewport switches to Material Preview with a soft studio light; nothing is saved or exported.
import bpy, os, math
from mathutils import Vector, Euler

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS = os.path.join(ROOT, "public", "models")
ORDER = ["whale.glb", "pet-cat.glb", "pet-dino.glb", "pet-fox.glb", "pet-bear.glb", "pet-star.glb", "pet-lion.glb", "portal-props.glb"]

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
x = 0.0
for name in ORDER:
    path = os.path.join(MODELS, name)
    if not os.path.exists(path):
        continue
    before = set(scene.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in scene.objects if o not in before]
    roots = [o for o in new if o.parent is None or o.parent not in new]
    # bounds of this model
    lo = Vector((1e9, 1e9, 1e9))
    hi = Vector((-1e9, -1e9, -1e9))
    for o in new:
        if o.type == "MESH":
            for c in o.bound_box:
                w = o.matrix_world @ Vector(c)
                lo = Vector((min(lo[i], w[i]) for i in range(3)))
                hi = Vector((max(hi[i], w[i]) for i in range(3)))
    size = max(hi - lo) or 1.0
    k = 2.4 / size  # same height-ish for every model
    holder = bpy.data.objects.new(os.path.splitext(name)[0], None)
    scene.collection.objects.link(holder)
    for r in roots:
        r.parent = holder
    centre = (lo + hi) / 2
    holder.scale = (k, k, k)
    holder.location = Vector((x, 0, 0)) - Vector((centre.x, centre.y, lo.z)) * k
    x += 3.2

# a floor so the models read as objects on a table, not floating
import bmesh
bm_ = bmesh.new()
bmesh.ops.create_grid(bm_, x_segments=1, y_segments=1, size=x / 2 + 2.0)
me_ = bpy.data.meshes.new("floor")
bm_.to_mesh(me_)
bm_.free()
floor = bpy.data.objects.new("floor", me_)
scene.collection.objects.link(floor)
floor.location = (x / 2 - 1.6, 0, 0)
m = bpy.data.materials.new("floor")
m.use_nodes = True
m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.86, 0.96, 0.94, 1)
m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.9
floor.data.materials.append(m)


def setup_view():
    for window in bpy.context.window_manager.windows:
        for area in window.screen.areas:
            if area.type == "VIEW_3D":
                for space in area.spaces:
                    if space.type == "VIEW_3D":
                        space.shading.type = "MATERIAL"
                        space.overlay.show_floor = False
                        # front view, a little from above, centred on the row of models
                        r3d = space.region_3d
                        r3d.view_location = (x / 2 - 1.6, 0, 1.1)
                        r3d.view_rotation = Euler((math.radians(76), 0, 0)).to_quaternion()
                        r3d.view_distance = x * 0.62
                        r3d.view_perspective = "PERSP"
                region = next(r for r in area.regions if r.type == "WINDOW")
                for o in scene.objects:
                    o.select_set(o.type == "MESH" and o.name != "floor")
                for o in scene.objects:
                    o.select_set(False)
    return None


bpy.app.timers.register(setup_view, first_interval=1.0)
print("SHOWROOM ready:", x / 3.2, "models")
