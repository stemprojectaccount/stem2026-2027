# "Soft look" pass for every SmartStudy GLB: makes models read like ChatGPT's soft 3D renders instead of plastic.
#   D:\Blender\blender.exe --background --factory-startup --python scripts/blender/soft_look.py -- <in.glb> <out.glb> [ao_strength=0.5]
# 1. Bakes each mesh's colour (vertex colour x material base colour) into one colour attribute.
# 2. Bakes ambient occlusion with Cycles into vertex colours and darkens creases and contact areas softly
#    (fins against the body, cap on the head, eyes in their sockets), the depth that real renders have.
# 3. Swaps materials by role: skin = matte with a velvet sheen rim, felt/fabric = more sheen, paper = very
#    matte, metal = satin, eyes = still glossy (a glossy eye on a matte body is what reads as "cute render").
# glTF keeps it: COLOR_0 for the colours, KHR_materials_sheen / KHR_materials_specular for the materials, which
# three.js turns into MeshPhysicalMaterial. Sheen shows best with a key light plus a rim light (Mascot3D has both).
# Last step after this pass: node scripts/optimize-glb.cjs <out.glb>  (8-bit colours/normals, about a third smaller;
# Blender re-imports the optimized file fine, but re-exporting writes floats again, so optimize once more after).
# Reruns are safe: a model already processed keeps its colours (no double AO) because the AO is only applied to
# models without the "soft_look" marker in their scene extras.
import bpy, os, sys, math, subprocess
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if len(argv) < 2:
    print("usage: -- <in.glb> <out.glb> [ao_strength]")
    sys.exit(1)
src, out = os.path.abspath(argv[0]), os.path.abspath(argv[1])
AO_STRENGTH = float(argv[2]) if len(argv) > 2 else 0.5

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src)
meshes = [o for o in scene.objects if o.type == "MESH"]

# --------------------------------------------------------------- roles
GLOSSY = ("eye", "pupil", "shine", "iris", "nose_tip", "catchlight")
METAL = ("gold", "brass", "ferrule", "pin", "ridge", "meridian", "button", "tassel", "cord", "bell", "metal")
FABRIC = ("cap_board", "cap_skull", "scarf", "khan", "collar", "felt", "cape", "cloak", "bag", "backpack", "strap", "book_cover", "ribbon", "band", "boot")
PAPER = ("paper", "page", "groove", "label")
MOUTH = ("mouth", "tongue", "lip", "smile", "nose", "nostril")
SPOUT = ("spout", "water", "glass")


def role(name):
    n = name.lower()
    for key, words in (("glossy", GLOSSY), ("metal", METAL), ("mouth", MOUTH), ("paper", PAPER), ("fabric", FABRIC), ("water", SPOUT)):
        if any(w in n for w in words):
            return key
    return "skin"


PARAMS = {
    #           rough  spec  sheen  sheenRough coat metal
    "skin":   (0.68, 0.28, 0.22, 0.45, 0.0, 0.0),
    "fabric": (0.75, 0.20, 0.35, 0.40, 0.0, 0.0),
    "paper":  (0.90, 0.15, 0.10, 0.50, 0.0, 0.0),
    "metal":  (0.42, 0.50, 0.00, 0.50, 0.0, 0.30),
    "glossy": (0.16, 0.55, 0.00, 0.50, 0.35, 0.0),
    "mouth":  (0.45, 0.35, 0.00, 0.50, 0.0, 0.0),
    "water":  (0.15, 0.50, 0.00, 0.50, 0.3, 0.0),
}


def principled(m):
    if not m or not m.use_nodes:
        return None
    for n in m.node_tree.nodes:
        if n.type == "BSDF_PRINCIPLED":
            return n
    return None


def base_factor(m):
    """linear RGB the material multiplies onto the vertex colour (1,1,1 when the base colour is node-driven)"""
    b = principled(m)
    if not b:
        return (0.8, 0.8, 0.8) if not m else tuple(m.diffuse_color[:3])
    inp = b.inputs["Base Color"]
    if not inp.is_linked:
        return tuple(inp.default_value[:3])
    # importer pattern: colour attribute x factor in a Mix node: use the constant side if there is one
    node = inp.links[0].from_node
    if node.type in ("MIX", "MIX_RGB"):
        for s in node.inputs:
            if s.type == "RGBA" and not s.is_linked and s.name not in ("Factor", "Fac"):
                return tuple(s.default_value[:3])
    return (1.0, 1.0, 1.0)


already = bool(scene.get("soft_look"))
for o in scene.objects:
    if o.get("soft_look"):
        already = True

# --------------------------------------------------------------- 1. colours into one attribute
for o in meshes:
    me = o.data
    src_attr = me.color_attributes.active_color if me.color_attributes else None
    loops = me.loops
    cols = [(1.0, 1.0, 1.0)] * len(loops)
    if src_attr is not None:
        if src_attr.domain == "CORNER":
            cols = [tuple(src_attr.data[i].color[:3]) for i in range(len(loops))]
        else:  # POINT
            cols = [tuple(src_attr.data[loops[i].vertex_index].color[:3]) for i in range(len(loops))]
    out_cols = list(cols)
    for poly in me.polygons:
        m = o.material_slots[poly.material_index].material if o.material_slots else None
        f = base_factor(m)
        for li in poly.loop_indices:
            c = cols[li]
            out_cols[li] = (c[0] * f[0], c[1] * f[1], c[2] * f[2])
    for a in list(me.color_attributes):
        me.color_attributes.remove(a)
    attr = me.color_attributes.new("Col", "BYTE_COLOR", "CORNER")
    for i, c in enumerate(out_cols):
        attr.data[i].color = (*c, 1.0)
    me.color_attributes.active_color = attr
    me.color_attributes.render_color_index = 0

# --------------------------------------------------------------- 1b. gentle light-from-above shading (first pass)
if not already:
    for o in meshes:
        if role(o.name) not in ("skin", "fabric"):
            continue
        me = o.data
        attr = me.color_attributes["Col"]
        nm = o.matrix_world.to_3x3().inverted().transposed()
        for poly in me.polygons:
            for li in poly.loop_indices:
                n = (nm @ me.vertices[me.loops[li].vertex_index].normal).normalized()
                k = 1.0 + 0.07 * n.z - 0.03 * max(0.0, -n.z)
                c = attr.data[li].color
                attr.data[li].color = (c[0] * k, c[1] * k, c[2] * k * (1.0 + 0.02 * max(0.0, -n.z)), 1.0)

# --------------------------------------------------------------- 2. ambient occlusion into vertex colours
if not already and AO_STRENGTH > 0:
    lo = Vector((1e9, 1e9, 1e9))
    hi = Vector((-1e9, -1e9, -1e9))
    for o in meshes:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            lo = Vector((min(lo[i], w[i]) for i in range(3)))
            hi = Vector((max(hi[i], w[i]) for i in range(3)))
    extent = max(hi - lo)
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 96
    world = bpy.data.worlds.new("bake_world")
    scene.world = world
    world.light_settings.distance = extent * 0.18
    for o in meshes:
        ao = o.data.color_attributes.new("AO", "FLOAT_COLOR", "CORNER")
        o.data.color_attributes.active_color = ao
        if not o.material_slots:
            o.data.materials.append(bpy.data.materials.new("bake_tmp"))
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    scene.render.bake.target = "VERTEX_COLORS"
    bpy.ops.object.bake(type="AO")
    for o in meshes:
        me = o.data
        col = me.color_attributes["Col"]
        ao = me.color_attributes["AO"]
        # bumpy surfaces (the globe) give noisy per-vertex AO, so they only take a little of it
        strength = AO_STRENGTH * (0.2 if "globe_body" in o.name else 1.0)
        for i in range(len(me.loops)):
            a = ao.data[i].color[0]
            k = 1.0 - strength * (1.0 - a) ** 1.15
            c = col.data[i].color
            # occluded areas also get a touch more saturation, like bounce light in the renders
            lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
            sat = 1.0 + 0.25 * (1.0 - a)
            rgb = [max(0.0, (lum + (c[j] - lum) * sat) * k) for j in range(3)]
            col.data[i].color = (*rgb, 1.0)
        me.color_attributes.remove(ao)
        me.color_attributes.active_color = me.color_attributes["Col"]
        me.color_attributes.render_color_index = 0
    scene["soft_look"] = True

# --------------------------------------------------------------- 3. materials by role
made = {}
for o in meshes:
    for slot in o.material_slots:
        old = slot.material
        key = (old.name if old else o.name)
        # the part's own name decides first (ChatGPT's pets name materials by hex colour), then the material
        r = role(o.name)
        if r == "skin" and old:
            r = role(old.name.split("__")[0])
        name = f"{key}__{r}"
        if name not in made:
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            nt = m.node_tree
            b = principled(m)
            rough, spec, sheen, sheen_r, coat, metal = PARAMS[r]
            b.inputs["Roughness"].default_value = rough
            b.inputs["Metallic"].default_value = metal
            for inp, val in (("Specular IOR Level", spec), ("Sheen Weight", sheen), ("Sheen Roughness", sheen_r),
                             ("Coat Weight", coat), ("Coat Roughness", 0.2)):
                if inp in b.inputs:
                    b.inputs[inp].default_value = val
            if "Sheen Tint" in b.inputs:
                b.inputs["Sheen Tint"].default_value = (1.0, 1.0, 1.0, 1.0)
            vc = nt.nodes.new("ShaderNodeVertexColor")
            vc.layer_name = "Col"
            nt.links.new(vc.outputs["Color"], b.inputs["Base Color"])
            if r == "water" and "Alpha" in b.inputs:
                b.inputs["Alpha"].default_value = 0.85
            made[name] = m
        slot.material = made[name]
    o["soft_look"] = True

# --------------------------------------------------------------- export
bpy.ops.object.select_all(action="SELECT")
has_images = any(img.users and img.size[0] > 0 for img in bpy.data.images)
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=True, export_yup=True,
                          export_texcoords=has_images, export_extras=True)
print("SOFT", out, os.path.getsize(out), "meshes", len(meshes), "ao", not already)
if os.path.basename(out) in {"whale.glb", *("pet-" + key + ".glb" for key in ("cat", "fox", "bear", "lion", "dino", "star"))}:
    subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "finish-mascots.cjs"), out], check=True)
