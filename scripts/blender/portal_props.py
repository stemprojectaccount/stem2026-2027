# Builds the login-portal props (pencil, graduation cap, school globe, book stack) in Blender and exports
# public/models/portal-props.glb. Each prop is one top-level object named pencil / cap / globe / books, sized
# like the primitives in src/components/portal/PortalScene3D.tsx (which swaps them in, falling back to its own).
#   D:\Blender\blender.exe --background --factory-startup --python scripts/blender/portal_props.py
# then the soft look pass (matte, sheen, baked AO):
#   D:\Blender\blender.exe --background --factory-startup --python scripts/blender/soft_look.py -- public/models/portal-props.glb public/models/portal-props.glb
# Blender is Z-up; the glTF exporter turns Z into +Y, so "length along Z" here is "along Y" in three.js.
# v2 (2026-12-10): a real school globe on a stand (the ringed planet read as Saturn), the whale's own cap,
# books with spine labels, bands and a ribbon bookmark; everything matte like modelling clay.
import bpy, bmesh, math, os
from mathutils import Vector, Matrix, noise

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "public", "models", "portal-props.glb")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def lin(hx):
    h = hx.lstrip("#")
    return [(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))]


def srgb(hx):
    h = hx.lstrip("#")
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]


def mat(name, hex_color, rough=0.7, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(hex_color), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m


def new_obj(name, bm_, material=None, smooth=True):
    me = bpy.data.meshes.new(name)
    bm_.to_mesh(me)
    bm_.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    if material:
        o.data.materials.append(material)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def bevel(o, width, segs=3):
    m = o.modifiers.new("Bevel", "BEVEL")
    m.width = width
    m.segments = segs
    m.limit_method = "ANGLE"
    for p in o.data.polygons:
        p.use_smooth = True
    wn = o.modifiers.new("WN", "WEIGHTED_NORMAL")
    wn.keep_sharp = True
    return o


def cone(r1, r2, depth, segs, z, caps=True):
    bm_ = bmesh.new()
    bmesh.ops.create_cone(bm_, cap_ends=caps, segments=segs, radius1=r1, radius2=r2, depth=depth)
    bmesh.ops.translate(bm_, vec=(0, 0, z), verts=bm_.verts)
    return bm_


def box(sx, sy, sz, matrix):
    bm_ = bmesh.new()
    bmesh.ops.create_cube(bm_, size=1.0)
    bmesh.ops.scale(bm_, vec=(sx, sy, sz), verts=bm_.verts)
    bmesh.ops.transform(bm_, matrix=matrix, verts=bm_.verts)
    return bm_


def to_mesh(curve_obj):
    bpy.ops.object.select_all(action="DESELECT")
    curve_obj.select_set(True)
    bpy.context.view_layer.objects.active = curve_obj
    bpy.ops.object.convert(target="MESH")
    o = bpy.context.active_object
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def bezier(name, pts, bevel_depth, res=12):
    cv = bpy.data.curves.new(name, "CURVE")
    cv.dimensions = "3D"
    cv.resolution_u = res
    cv.bevel_depth = bevel_depth
    cv.bevel_resolution = 4
    cv.use_fill_caps = True
    sp = cv.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for bp_, p_ in zip(sp.bezier_points, pts):
        bp_.co = p_
        bp_.handle_left_type = bp_.handle_right_type = "AUTO"
    o = bpy.data.objects.new(name, cv)
    scene.collection.objects.link(o)
    return o


def group(name, parts):
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    for p in parts:
        p.parent = root
    return root


# ======================================================== pencil
yellow, yellow_dk = mat("pencil_body", "#FBBF24", 0.62), mat("pencil_face", "#F59E0B", 0.62)
wood, lead = mat("pencil_wood", "#EED2A4", 0.85), mat("pencil_lead", "#2B3340", 0.5)
steel, pink = mat("pencil_ferrule", "#C9D2DC", 0.45, 0.35), mat("pencil_eraser", "#F6A5C3", 0.85)
parts = [bevel(new_obj("pencil_body", cone(0.24, 0.24, 2.8, 6, 0), yellow, smooth=False), 0.035, 3)]
# thin darker stripes on alternate faces give the painted-hexagon look without a texture
for i in range(3):
    a = (i * 2 + 0.5) * math.pi / 3
    parts.append(new_obj(f"pencil_stripe_{i}", box(0.02, 0.13, 2.76, Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((0.205, 0, 0))), yellow_dk, smooth=False))
parts.append(bevel(new_obj("pencil_wood", cone(0.24, 0.085, 0.47, 6, -1.635), wood, smooth=False), 0.012, 2))
parts.append(new_obj("pencil_lead", cone(0.085, 0.0, 0.2, 16, -1.97), lead))
parts.append(bevel(new_obj("pencil_ferrule", cone(0.262, 0.262, 0.32, 32, 1.56), steel), 0.02, 2))
for dz in (-0.09, 0.0, 0.09):
    parts.append(new_obj("pencil_ridge", cone(0.272, 0.272, 0.025, 32, 1.56 + dz, caps=False), steel))
parts.append(bevel(new_obj("pencil_eraser", cone(0.25, 0.25, 0.38, 32, 1.91), pink), 0.08, 4))
group("pencil", parts)

# ======================================================== graduation cap (same design as the whale's cap)
board_m, skull_m, band_m = mat("cap_board", "#07656B", 0.65), mat("cap_skull", "#06545A", 0.7), mat("cap_band", "#0EADAB", 0.6)
gold = mat("cap_gold", "#FCCF20", 0.5, 0.2)
parts = [bevel(new_obj("cap_board", box(2.0, 2.0, 0.12, Matrix.Identity(4)), board_m, smooth=False), 0.05, 4),
         bevel(new_obj("cap_skull", cone(0.74, 0.68, 0.5, 64, -0.31), skull_m), 0.03, 3),
         new_obj("cap_band", cone(0.755, 0.755, 0.1, 64, -0.5, caps=False), band_m)]
bm_ = bmesh.new()
bmesh.ops.create_uvsphere(bm_, u_segments=20, v_segments=10, radius=0.08)
bmesh.ops.scale(bm_, vec=(1, 1, 0.55), verts=bm_.verts)
bmesh.ops.translate(bm_, vec=(0, 0, 0.07), verts=bm_.verts)
parts.append(new_obj("cap_button", bm_, gold))
cord = to_mesh(bezier("cap_cord", [Vector((0, 0, 0.08)), Vector((0.55, -0.25, 0.075)), Vector((0.99, -0.42, 0.03)), Vector((1.02, -0.44, -0.32))], 0.022))
cord.data.materials.append(gold)
parts.append(cord)
ts = new_obj("cap_tassel", cone(0.11, 0.035, 0.32, 24, -0.5), gold)
ts.location = (1.02, -0.44, 0)
parts.append(ts)
group("cap", parts)

# ======================================================== school globe on a stand
# ocean/land as vertex colours with a soft coast; axis tilted 23.5 deg inside a brass meridian half-ring
globe_mat = bpy.data.materials.new("globe_surface")
globe_mat.use_nodes = True
nt = globe_mat.node_tree
bsdf = nt.nodes["Principled BSDF"]
bsdf.inputs["Roughness"].default_value = 0.6
ca = nt.nodes.new("ShaderNodeVertexColor")
ca.layer_name = "Col"
nt.links.new(ca.outputs["Color"], bsdf.inputs["Base Color"])
OCEAN, OCEAN_DEEP, LAND, LAND_HI, SHORE = srgb("#2E9BD6"), srgb("#1C7FBF"), srgb("#3DB46D"), srgb("#8FD37B"), srgb("#9EDCC0")
bm_ = bmesh.new()
bmesh.ops.create_uvsphere(bm_, u_segments=72, v_segments=44, radius=1.0)
col = bm_.loops.layers.color.new("Col")
height = {}
for v in bm_.verts:
    n = v.co.normalized()
    h = noise.noise(n * 1.5 + Vector((3.1, 1.7, 0.4))) + 0.45 * noise.noise(n * 3.6 + Vector((0.2, 5.5, 2.2)))
    height[v.index] = h
    v.co = n * (1.0 + max(0.0, min(0.035, (h - 0.12) * 0.08)))
for f in bm_.faces:
    for lp in f.loops:
        h = height[lp.vert.index]
        t = max(0.0, min(1.0, (h - 0.08) / 0.14))
        t = t * t * (3 - 2 * t)
        deep = max(0.0, min(1.0, -h * 2))
        sea = [OCEAN[i] * (1 - deep) + OCEAN_DEEP[i] * deep for i in range(3)]
        hi = max(0.0, min(1.0, (h - 0.2) * 2.5))
        land = [LAND[i] * (1 - hi) + LAND_HI[i] * hi for i in range(3)]
        c = [sea[i] * (1 - t) + land[i] * t for i in range(3)]
        shore = max(0.0, 1 - abs(t - 0.5) * 2) * 0.45
        c = [c[i] * (1 - shore) + SHORE[i] * shore for i in range(3)]
        lp[col] = (*c, 1.0)
tilt = Matrix.Rotation(math.radians(23.5), 4, "Y")
bmesh.ops.transform(bm_, matrix=Matrix.Translation((0, 0, 0.3)) @ tilt, verts=bm_.verts)
ball = new_obj("globe_body", bm_, globe_mat)
ball.data.color_attributes.active_color = ball.data.color_attributes["Col"]
ball.data.color_attributes.render_color_index = ball.data.color_attributes.active_color_index

brass, base_m, pin_m = mat("globe_meridian", "#E0B23C", 0.45, 0.35), mat("globe_base", "#0F766E", 0.65), mat("globe_pin", "#C9D2DC", 0.4, 0.4)
pts = []
for k in range(25):
    a = math.radians(-100 + k * (200 / 24))
    pts.append((tilt @ Vector((math.sin(a) * 1.12, 0, math.cos(a) * 1.12))) + Vector((0, 0, 0.3)))
mer = to_mesh(bezier("globe_meridian", pts, 0.045, 4))
mer.data.materials.append(brass)
pins = []
for p_ in (tilt @ Vector((0, 0, 1.17)) + Vector((0, 0, 0.3)), tilt @ Vector((0, 0, -1.17)) + Vector((0, 0, 0.3))):
    bm_ = bmesh.new()
    bmesh.ops.create_uvsphere(bm_, u_segments=16, v_segments=8, radius=0.06)
    bmesh.ops.translate(bm_, vec=p_, verts=bm_.verts)
    pins.append(new_obj("globe_pin", bm_, pin_m))
low_end = pts[-1]
neck = to_mesh(bezier("globe_neck", [low_end, low_end + Vector((-0.05, 0, -0.35)), Vector((0, 0, -1.25)), Vector((0, 0, -1.42))], 0.06, 10))
neck.data.materials.append(brass)
base = bevel(new_obj("globe_base", cone(0.62, 0.5, 0.16, 64, -1.5), base_m), 0.05, 4)
group("globe", [ball, mer, neck, base] + pins)

# ======================================================== book stack
cover_cols = [("#0F766E", "#0B5E58"), ("#16A34A", "#11823B"), ("#F59E0B", "#D98507")]
paper = mat("book_paper", "#FFF8E8", 0.85)
groove = mat("book_groove", "#E9DFC9", 0.9)
label = mat("book_label", "#FFFDF5", 0.8)
ribbon = mat("book_ribbon", "#E11D48", 0.7)
parts = []
z = 0.0
for i, (c, cdark) in enumerate(cover_cols):
    w, d, t = 2.3 - i * 0.16, 1.6 - i * 0.06, 0.42
    rot = Matrix.Rotation(i * 0.16 - 0.08, 4, "Z")
    parts.append(bevel(new_obj(f"book_cover_{i}", box(w, d, t, Matrix.Translation((0, 0, z)) @ rot), mat(f"book_cover_{i}", c, 0.7), smooth=False), 0.07, 4))
    parts.append(bevel(new_obj(f"book_pages_{i}", box(w - 0.1, d - 0.08, t - 0.1, Matrix.Translation((0.05, 0, z)) @ rot), paper, smooth=False), 0.02, 2))
    for k in range(4):
        parts.append(new_obj(f"book_groove_{i}_{k}", box(0.012, d - 0.06, 0.008, Matrix.Translation((0, 0, z)) @ rot @ Matrix.Translation((0.05 + (w - 0.1) / 2, 0, -0.09 + k * 0.06))), groove, smooth=False))
    parts.append(bevel(new_obj(f"book_label_{i}", box(0.02, d * 0.42, t * 0.4, Matrix.Translation((0, 0, z)) @ rot @ Matrix.Translation((-w / 2 - 0.004, 0, 0))), label, smooth=False), 0.006, 2))
    band_m = mat(f"book_band_{i}", cdark, 0.7)
    for dy in (-d * 0.32, d * 0.32):
        parts.append(new_obj(f"book_band_{i}", box(0.025, 0.045, t + 0.005, Matrix.Translation((0, 0, z)) @ rot @ Matrix.Translation((-w / 2 - 0.005, dy, 0))), band_m, smooth=False))
    z += 0.46
top = Matrix.Translation((0, 0, z - 0.46)) @ Matrix.Rotation(2 * 0.16 - 0.08, 4, "Z")
rb = to_mesh(bezier("book_ribbon", [top @ Vector((0.3, -0.2, 0.0)), top @ Vector((1.05, -0.2, 0.0)), top @ Vector((1.12, -0.25, -0.29)), top @ Vector((1.1, -0.3, -0.54))], 0.035, 8))
rb.data.materials.append(ribbon)
parts.append(rb)
group("books", parts)

# ======================================================== export
for o in list(scene.objects):
    if o.type == "MESH" and o.modifiers:
        bpy.context.view_layer.objects.active = o
        for m_ in list(o.modifiers):
            bpy.ops.object.modifier_apply(modifier=m_.name)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_texcoords=False)
print("WROTE", OUT, os.path.getsize(OUT))
