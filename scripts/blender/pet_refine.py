# Shape fixes for ChatGPT's six pet models, from its own review (ke-hoach/anh-moi/3d/nhan-xet-3d.md, 11/12).
#   D:\Blender\blender.exe --background --factory-startup --python scripts/blender/pet_refine.py -- <pet id> <in.glb> <out.glb>
# Then run soft_look.py on <out.glb>. Blender after import: Z up, the face looks towards -Y.
# cat: whiskers pressed flat into the face (they read as raised dots from the side).
# fox: cheek tufts pulled in against the head, warmer cream instead of bright white.
# dino: the top shell lid pushed back and tilted so the hatchling stays visible when the model turns.
# lion: mane locks share one warm colour so the mane reads as one mass; warmer body.
# bear: muzzle and belly get a little more contrast against the brown head.
# star: the gold rim gets a rounded bevel so the five points look soft from the side.
import bpy, math, os, sys
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
pet, src, out = argv[0], os.path.abspath(argv[1]), os.path.abspath(argv[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src)
objs = {o.name: o for o in scene.objects}


def lin(hx):
    h = hx.lstrip("#")
    return [(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))]


def set_colour(o, hx):
    """give the object its own material copy with a new base colour"""
    for slot in o.material_slots:
        if not slot.material:
            continue
        m = slot.material.copy()
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED" and not n.inputs["Base Color"].is_linked:
                n.inputs["Base Color"].default_value = (*lin(hx), 1)
        slot.material = m


def scale_about_centre(o, sx, sy, sz):
    """scale an object's mesh about its own bounding-box centre (world axes)"""
    me = o.data
    mw = o.matrix_world
    pts = [mw @ v.co for v in me.vertices]
    c = sum(pts, Vector()) / max(1, len(pts))
    inv = mw.inverted()
    for v, p in zip(me.vertices, pts):
        q = Vector((c.x + (p.x - c.x) * sx, c.y + (p.y - c.y) * sy, c.z + (p.z - c.z) * sz))
        v.co = inv @ q


def move(o, d):
    me = o.data
    mw = o.matrix_world
    inv = mw.inverted()
    for v in me.vertices:
        v.co = inv @ ((mw @ v.co) + d)


def centre_of(names):
    pts = []
    for n in names:
        o = objs.get(n)
        if o and o.type == "MESH":
            pts += [o.matrix_world @ v.co for v in o.data.vertices]
    return sum(pts, Vector()) / max(1, len(pts))


changed = []
if pet == "cat":
    for name, o in objs.items():
        if name.startswith("cheek_stripe"):
            scale_about_centre(o, 1.0, 0.3, 0.7)   # flat into the face, a bit thinner
            changed.append(name)
elif pet == "fox":
    head = centre_of(["head"])
    for name in ("cheek_-1", "cheek_1"):
        o = objs.get(name)
        if o:
            c = centre_of([name])
            d = Vector(((head.x - c.x) * 0.18, 0.03, 0.0))
            move(o, d)
            scale_about_centre(o, 0.92, 0.78, 0.92)
            set_colour(o, "#FBE6C8")
            changed.append(name)
    tip = objs.get("tail_cream_tip")
    if tip:
        set_colour(tip, "#FBE6C8")
        changed.append("tail_cream_tip")
elif pet == "dino":
    lid = objs.get("shell_top")
    if lid:
        c = centre_of(["shell_top"])
        me = lid.data
        mw = lid.matrix_world
        inv = mw.inverted()
        rot = Matrix.Translation(c) @ Matrix.Rotation(math.radians(-22), 4, "X") @ Matrix.Translation(-c)
        for v in me.vertices:
            v.co = inv @ (rot @ (mw @ v.co) + Vector((0, 0.12, 0.02)))
        changed.append("shell_top")
elif pet == "lion":
    for name, o in objs.items():
        if name.startswith("mane_lock") or name == "mane_base":
            set_colour(o, "#BE6A31")
            changed.append(name)
    for name in ("body", "head"):
        if name in objs:
            set_colour(objs[name], "#F0B04E")
elif pet == "bear":
    if "muzzle" in objs:
        set_colour(objs["muzzle"], "#F5D9B0")
        changed.append("muzzle")
    if "belly" in objs:
        set_colour(objs["belly"], "#F2D3A6")
elif pet == "star":
    rim = objs.get("star_gold_rim")
    if rim:
        bv = rim.modifiers.new("soft_edges", "BEVEL")
        bv.width = 0.025
        bv.segments = 3
        bv.limit_method = "ANGLE"
        for p in rim.data.polygons:
            p.use_smooth = True
        bpy.context.view_layer.objects.active = rim
        bpy.ops.object.modifier_apply(modifier=bv.name)
        set_colour(rim, "#F5B92E")
        changed.append("star_gold_rim")
    face = objs.get("star_mint_face")
    if face:
        set_colour(face, "#8EE0CF")

bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=True, export_yup=True, export_texcoords=False)
print("REFINED", pet, out, len(changed), "parts:", ", ".join(changed[:8]))
