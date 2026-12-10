# SmartStudy whale mascot in 3D -> public/models/whale.glb (Profile page, Mascot3D.tsx).
#   D:\Blender\blender.exe --background --factory-startup --python scripts/blender/whale_mascot.py
# Review:  ... --python scripts/blender/render_preview.py -- public/models/whale.glb ke-hoach/anh-moi/3d/xem/whale.png
# Follows ChatGPT's turnaround (ke-hoach/anh-moi/3d/whale-turnaround.png) and whale-spec.md: H = skull top to belly
# bottom; head 0.46 H, body 0.54 H, widest 0.86 H, deep 0.81 H; eyes at 0.31 H, mouth at 0.44 H, belly from 0.50 H,
# "SA" centred at 0.74 H; tail sticks out 0.60 H behind and curls up into one two-lobed fluke.
# Blender is Z-up with the face towards -Y; the glTF exporter turns that into Y-up facing +Z.
# Face parts are "decals": a fine grid cut to an analytic shape and projected onto the body by ray casts, so they
# hug the curved surface instead of floating or sinking.
import bpy, bmesh, math, os
from mathutils import Vector, Matrix

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "models", "whale.glb")
PREVIEW = os.path.join(ROOT, "ke-hoach", "anh-moi", "3d", "whale-blender-preview.png")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

H = 2.4
Z_TOP, Z_BOT = H / 2, -H / 2
R = 0.43 * H          # half of the 0.86 H width
DEPTH = 0.81 / 0.86   # depth / width


def zd(d):
    """height of a point measured as d*H down from the skull top"""
    return Z_TOP - d * H


def smoothstep(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


def srgb(hx):
    h = hx.lstrip("#")
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]


def lin(hx):
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb(hx)]


def mix(a, b, t):
    return [a[i] * (1 - t) + b[i] * t for i in range(3)]


def mat(name, hx, rough=0.5, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(hx), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat and "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.25
    return m


def vcol_mat(name, rough=0.4, coat=0.3):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = rough
    if coat and "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.25
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Col"
    nt.links.new(vc.outputs["Color"], b.inputs["Base Color"])
    return m


def smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def new_obj(name, bm_):
    me = bpy.data.meshes.new(name)
    bm_.to_mesh(me)
    bm_.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    return o


def paint(obj, fn):
    """vertex colours from fn(world_pos, world_normal) -> rgb (sRGB 0..1, byte colour attribute)"""
    bm_ = bmesh.new()
    bm_.from_mesh(obj.data)
    bm_.normal_update()
    cl = bm_.loops.layers.color.new("Col")
    mw = obj.matrix_world
    nm = mw.to_3x3().inverted().transposed()
    for f in bm_.faces:
        for lp in f.loops:
            c = fn(mw @ lp.vert.co, (nm @ lp.vert.normal).normalized())
            lp[cl] = (*c, 1.0)
    bm_.to_mesh(obj.data)
    bm_.free()
    obj.data.color_attributes.active_color = obj.data.color_attributes["Col"]
    obj.data.color_attributes.render_color_index = obj.data.color_attributes.active_color_index


def to_mesh(curve_obj):
    bpy.ops.object.select_all(action="DESELECT")
    curve_obj.select_set(True)
    bpy.context.view_layer.objects.active = curve_obj
    bpy.ops.object.convert(target="MESH")
    return bpy.context.active_object


def bezier(name, pts, radii=None, bevel=0.0, cyclic=False, dims="3D", res=12, caps=True):
    cv = bpy.data.curves.new(name, "CURVE")
    cv.dimensions = dims
    cv.resolution_u = res
    if bevel:
        cv.bevel_depth = bevel
        cv.bevel_resolution = 4
        cv.use_fill_caps = caps
    sp = cv.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for i, (bp_, p_) in enumerate(zip(sp.bezier_points, pts)):
        bp_.co = p_
        bp_.handle_left_type = bp_.handle_right_type = "AUTO"
        if radii:
            bp_.radius = radii[i]
    sp.use_cyclic_u = cyclic
    o = bpy.data.objects.new(name, cv)
    scene.collection.objects.link(o)
    return o


# =============================================================== body
# superellipse profile r(t), t = 0 at the belly bottom, 1 at the skull top; widest at t = 0.40 (0.60 H from the top)
def radius_at(t):
    c = 0.40
    if t < c:
        a, p = c, 2.5           # fuller, softer bottom
    else:
        a, p = 1 - c, 2.05      # dome
    u = min(1.0, abs(t - c) / a)
    return R * (1 - u ** p) ** (1 / p)


bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=72, v_segments=48, radius=1.0)
for v in bm.verts:
    x, y, z0 = v.co
    t = (z0 + 1) / 2
    rho = math.hypot(x, y)
    r = radius_at(t)
    if rho > 1e-6:
        v.co = Vector((x / rho * r, y / rho * r * DEPTH, Z_BOT + t * H))
    else:
        v.co = Vector((0, 0, Z_BOT + t * H))
body = smooth(new_obj("whale_body", bm))

BODY, BODY_HI, BODY_LO = srgb("#1AADFB"), srgb("#30BFFB"), srgb("#0B8FE6")
BELLY, BELLY_HI = srgb("#A3E3E8"), srgb("#D0F9FB")
FIN, FIN_UNDER = srgb("#0180DB"), srgb("#A3E3E8")


def body_colour(p, n):
    t = (p.z - Z_BOT) / H
    c = mix(BODY, BODY_HI, smoothstep(0.55, 0.95, t) * 0.6)
    c = mix(c, BODY_LO, smoothstep(0.1, 0.9, p.y / (R * DEPTH)) * 0.55 + smoothstep(0.35, 0.0, t) * 0.25)
    return c


paint(body, body_colour)
skin = vcol_mat("whale_skin", 0.38, 0.35)
body.data.materials.append(skin)

parts = [body]


def hit(x, z):
    """surface point and normal where a ray from the front hits the body at (x, z)"""
    ok, loc, nor, _ = body.ray_cast(Vector((x, -6.0, z)), Vector((0, 1, 0)))
    if not ok:
        # past the silhouette: nearest point on the body, flagged as sideways so decals drop it
        ok2, loc, nor, _ = body.closest_point_on_mesh(Vector((x, -R * DEPTH, z)))
        return loc, Vector((nor.x, max(nor.y, 0.5), nor.z)).normalized()
    return loc, nor


def decal(name, cx, cz, hw, hh, inside, off, material, res=(72, 48), centre=(0.0, 0.0), max_ny=-0.2):
    """grid over [-hw,hw]x[-hh,hh] around (cx,cz) on the face, kept where inside(u,v), projected onto the body.
    Faces whose surface turns sideways (normal.y > max_ny) are dropped so nothing smears at grazing angles, and
    every border vertex is pulled exactly onto the shape's edge by bisection from `centre` (the shape must be
    star-shaped around it), so the outline is smooth even on a coarse grid."""
    bm_ = bmesh.new()
    bmesh.ops.create_grid(bm_, x_segments=res[0], y_segments=res[1], size=1.0)

    def keep(f):
        c = f.calc_center_median()
        u, w = c.x * hw, c.y * hh
        if not inside(u, w):
            return False
        # every corner must sit on a front-facing part of the body, not just the centre
        return all(hit(cx + v.co.x * hw, cz + v.co.y * hh)[1].y <= max_ny for v in f.verts)

    bmesh.ops.delete(bm_, geom=[f for f in bm_.faces if not keep(f)], context="FACES")
    bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if not v.link_faces], context="VERTS")
    u0, w0 = centre
    for v in bm_.verts:
        u, w = v.co.x * hw, v.co.y * hh
        if v.is_boundary:
            lo_, hi_ = 0.0, 1.0
            # grow until outside, then bisect the crossing
            while inside(u0 + (u - u0) * hi_, w0 + (w - w0) * hi_) and hi_ < 3.0:
                hi_ *= 1.25
            if inside(u0 + (u - u0) * hi_, w0 + (w - w0) * hi_):
                hi_ = 1.0
            else:
                for _ in range(24):
                    mid = (lo_ + hi_) / 2
                    if inside(u0 + (u - u0) * mid, w0 + (w - w0) * mid):
                        lo_ = mid
                    else:
                        hi_ = mid
                hi_ = lo_
            u, w = u0 + (u - u0) * hi_, w0 + (w - w0) * hi_
        p, n = hit(cx + u, cz + w)
        v.co = p + n * off
    o = smooth(new_obj(name, bm_))
    o.data.materials.append(material)
    return o


def oriented(name, centre, normal, scale, material, seg=28, ring=14):
    """a squashed sphere whose local -Y points along `normal` (outwards from the face)"""
    bm_ = bmesh.new()
    bmesh.ops.create_uvsphere(bm_, u_segments=seg, v_segments=ring, radius=1.0)
    rot = normal.to_track_quat("-Y", "Z").to_matrix().to_4x4()
    bmesh.ops.transform(bm_, matrix=Matrix.Translation(centre) @ rot @ Matrix.Diagonal((*scale, 1.0)), verts=bm_.verts)
    o = smooth(new_obj(name, bm_))
    o.data.materials.append(material)
    return o, rot


# belly: crisp oval decal on the front from 0.50 H down (vertex-colour edges looked fuzzy)
def belly_e(x, z):
    t = (z - Z_BOT) / H
    return (x / (0.80 * R)) ** 2 + ((t - 0.16) / 0.34) ** 2, t


BZ0, BZ1 = Z_BOT + 0.02 * H, zd(0.49)
belly = decal("belly", 0.0, (BZ0 + BZ1) / 2, 0.82 * R, (BZ1 - BZ0) / 2,
              # bottom edge cut analytically at t = 0.11 (where the body turns under) so bisection smooths it too
              lambda u, v: belly_e(u, (BZ0 + BZ1) / 2 + v)[0] < 1 and belly_e(u, (BZ0 + BZ1) / 2 + v)[1] > 0.11,
              0.004, vcol_mat("whale_belly", 0.4, 0.3), (64, 44), centre=(0.0, 0.12), max_ny=0.2)
paint(belly, lambda p, n: mix(BELLY, BELLY_HI, smoothstep(0.75, 0.0, belly_e(p.x, p.z)[0]) * 0.7))
parts.append(belly)

# =============================================================== face
ivory, navy, white = mat("eye_white", "#FFFDF5", 0.25), mat("eye_pupil", "#081C39", 0.15, coat=0.6), mat("eye_shine", "#FFFFFF", 0.1)
brow_m = mat("brow", "#0A3D6B", 0.5)
EYE_Z, EYE_X = zd(0.31), 0.16 * H
EYE_H = 0.15 * H
for side in (-1, 1):
    p, n = hit(EYE_X * side, EYE_Z)
    n = (n + Vector((0, -0.6, 0))).normalized()  # look a bit more forward than the surface normal
    sclera, rot = oriented(f"eye_white_{'l' if side < 0 else 'r'}", p + n * 0.02, n, (EYE_H * 0.40, 0.07, EYE_H * 0.52), ivory)
    pupil, _ = oriented(f"eye_pupil_{'l' if side < 0 else 'r'}", p + n * 0.07, n, (EYE_H * 0.33, 0.05, EYE_H * 0.44), navy)
    parts += [sclera, pupil]
    loc_x, loc_z = rot.to_3x3() @ Vector((1, 0, 0)), rot.to_3x3() @ Vector((0, 0, 1))
    for k, (dx, dz, r) in enumerate(((-0.045, 0.06, 0.038), (0.035, -0.055, 0.02))):
        c = p + n * 0.125 + loc_x * dx + loc_z * dz
        sh, _ = oriented(f"eye_shine_{k}_{'l' if side < 0 else 'r'}", c, n, (r, r * 0.5, r), white, 16, 8)
        parts.append(sh)
    # brow: a short arch above the eye, hugging the face
    pts = []
    for u in (-0.11, 0.0, 0.11):
        q, m_ = hit(EYE_X * side + u * side, EYE_Z + EYE_H * 0.78 + (0.03 if u == 0 else 0) - (0.02 if u * side > 0 else 0))
        pts.append(q + m_ * 0.02)
    parts.append(smooth(to_mesh(bezier(f"brow_{'l' if side < 0 else 'r'}", pts, bevel=0.024))))
    parts[-1].data.materials.append(brow_m)

# open smile: flat-ish top edge with lifted corners, round bottom; tongue inside the lower half
mouth_m, tongue_m, cheek_m = mat("mouth", "#681C2A", 0.45), mat("tongue", "#F47B8A", 0.5), mat("cheek", "#FF9EB5", 0.7)
MW, MZ = 0.23 * H / 2, zd(0.44)


def mouth_top(u):
    return 0.035 * (u / MW) ** 2 * 1.6 - 0.005


def in_mouth(u, v):
    if abs(u) >= MW:
        return False
    bottom = -0.19 * math.sqrt(max(0.0, 1 - (abs(u) / MW) ** 2.2))
    return bottom < v < mouth_top(u)


parts.append(decal("mouth", 0.0, MZ, MW, 0.22, in_mouth, 0.006, mouth_m, (56, 36), centre=(0.0, -0.08)))
parts.append(decal("tongue", 0.0, MZ, MW, 0.22,
                   lambda u, v: in_mouth(u, v) and (u / 0.13) ** 2 + ((v + 0.15) / 0.085) ** 2 < 1, 0.011, tongue_m, (44, 30), centre=(0.0, -0.14)))
for side in (-1, 1):
    parts.append(decal(f"cheek_{'l' if side < 0 else 'r'}", 0.52 * side, zd(0.42), 0.13, 0.08,
                       lambda u, v: (u / 0.12) ** 2 + (v / 0.07) ** 2 < 1, 0.005, cheek_m, (20, 14)))

# "SA": bold, slightly slanted, printed onto the belly at 0.74 H, about 0.38 H wide
sa_m = mat("belly_text", "#048C82", 0.45)
bpy.ops.object.text_add()
tx = bpy.context.active_object
tx.data.body = "SA"
tx.data.align_x = "CENTER"
tx.data.align_y = "CENTER"
tx.data.extrude = 0.012
tx.data.resolution_u = 6
for fnt in ("C:/Windows/Fonts/ariblk.ttf", "C:/Windows/Fonts/seguibl.ttf", "C:/Windows/Fonts/arialbd.ttf"):
    if os.path.exists(fnt):
        tx.data.font = bpy.data.fonts.load(fnt)
        break
tx.data.shear = 0.07
tx = to_mesh(tx)
bmt = bmesh.new()
bmt.from_mesh(tx.data)
xs = [v.co.x for v in bmt.verts]
ys = [v.co.y for v in bmt.verts]
k = (0.38 * H) / (max(xs) - min(xs))
cxm, cym = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
tilt = math.radians(-5)
SAZ = zd(0.74)
for v in bmt.verts:
    u, w, depth = (v.co.x - cxm) * k, (v.co.y - cym) * k, v.co.z
    u, w = u * math.cos(tilt) - w * math.sin(tilt), u * math.sin(tilt) + w * math.cos(tilt)
    p, n = hit(u, SAZ + w)
    v.co = p + n * (0.009 + depth)
bmt.to_mesh(tx.data)
bmt.free()
tx.matrix_world = Matrix.Identity(4)
tx.name = "belly_SA"
tx.data.materials.append(sa_m)
parts.append(smooth(tx))

# =============================================================== flippers (base at 0.60 H, ~0.34 H long)
fin_m = vcol_mat("whale_fin", 0.4, 0.3)
for side in (-1, 1):
    bm_ = bmesh.new()
    bmesh.ops.create_uvsphere(bm_, u_segments=40, v_segments=20, radius=1.0)
    L = 0.34 * H
    for v in bm_.verts:
        x, y, z = v.co
        taper = 1 - 0.45 * smoothstep(-0.2, 1.0, x)
        v.co = Vector(((x + 1) / 2 * L, y * 0.075 * taper, z * 0.16 * taper))
    zb = zd(0.60)
    base = Vector((radius_at((zb - Z_BOT) / H) * 0.86, -0.14, zb))
    # right flipper droops 28 deg and sweeps 16 deg forward; the left one is its mirror image
    rot = Matrix.Rotation(math.radians(-16), 4, "Z") @ Matrix.Rotation(math.radians(28), 4, "Y")
    bmesh.ops.transform(bm_, matrix=Matrix.Translation(base) @ rot, verts=bm_.verts)
    if side < 0:
        bmesh.ops.transform(bm_, matrix=Matrix.Diagonal((-1.0, 1.0, 1.0, 1.0)), verts=bm_.verts)
        bmesh.ops.reverse_faces(bm_, faces=bm_.faces)
    fn = smooth(new_obj(f"fin_{'l' if side < 0 else 'r'}", bm_))
    paint(fn, lambda p, n: mix(FIN, FIN_UNDER, smoothstep(0.1, -0.6, n.z)))
    fn.data.materials.append(fin_m)
    parts.append(fn)

# =============================================================== tail (0.60 H behind the back, curling up) + fluke
back = R * DEPTH
stem_pts = [Vector((0, 0.4, zd(0.84))), Vector((0, back + 0.2, zd(0.92))), Vector((0, back + 0.66, zd(0.88))),
            Vector((0, back + 0.96, zd(0.77))), Vector((0, back + 1.1, zd(0.67)))]
tail = smooth(to_mesh(bezier("tail", stem_pts, radii=[1.1, 0.86, 0.6, 0.44, 0.34], bevel=0.42, res=20)))
paint(tail, lambda p, n: mix(mix(BODY, BODY_LO, 0.55), FIN_UNDER, smoothstep(0.2, -0.8, n.z) * 0.45))
tail.data.materials.append(skin)
parts.append(tail)

d = (stem_pts[-1] - stem_pts[-2]).normalized()
alpha = math.atan2(d.z, d.y)
outline = [(0.0, -0.06), (0.16, 0.05), (0.42, 0.18), (0.62, 0.42), (0.5, 0.5), (0.22, 0.38), (0.0, 0.17),
           (-0.22, 0.38), (-0.5, 0.5), (-0.62, 0.42), (-0.42, 0.18), (-0.16, 0.05)]
fl = bezier("fluke", [Vector((x * 0.9, y * 0.9, 0)) for x, y in outline], cyclic=True, dims="2D", res=6)
fl.data.extrude = 0.035
fl.data.bevel_depth = 0.03
fl.data.bevel_resolution = 2
fl.data.fill_mode = "BOTH"
fluke = to_mesh(fl)
bm_ = bmesh.new()
bm_.from_mesh(fluke.data)
bmesh.ops.triangulate(bm_, faces=bm_.faces)
bmesh.ops.transform(bm_, matrix=Matrix.Translation(stem_pts[-1] - d * 0.12) @ Matrix.Rotation(alpha, 4, "X"), verts=bm_.verts)
bm_.to_mesh(fluke.data)
bm_.free()
fluke = smooth(fluke)
fluke.name = "fluke"
paint(fluke, lambda p, n: mix(FIN, FIN_UNDER, smoothstep(0.0, -0.7, n.z) * 0.6))
fluke.data.materials.append(fin_m)
parts.append(fluke)

# =============================================================== blowhole: small dark slot on the back of the head
ok, bh, bn, _ = body.ray_cast(Vector((0, 5.0, 4.0)), (Vector((0, 0.0, 0.62)) - Vector((0, 5.0, 4.0))).normalized())
hole_m = mat("blowhole", "#075C83", 0.6)
if ok:
    o, _ = oriented("blowhole", bh + bn * 0.004, bn, (0.084, 0.012, 0.05), hole_m, 24, 12)
    parts.append(o)

# =============================================================== graduation cap (0.80 H wide, level, tassel on the left)
board_m, skull_m, band_m = mat("cap_board", "#07656B", 0.55, coat=0.2), mat("cap_skull", "#06545A", 0.6), mat("cap_band", "#0EADAB", 0.5)
gold = mat("cap_gold", "#FCCF20", 0.35, 0.35)
cap = []
W = 0.80 * H
bm_ = bmesh.new()
bmesh.ops.create_cube(bm_, size=1.0)
bmesh.ops.scale(bm_, vec=(W, W, 0.1), verts=bm_.verts)
bmesh.ops.translate(bm_, vec=(0, 0, Z_TOP + 0.2), verts=bm_.verts)
bo = new_obj("cap_board", bm_)
bv = bo.modifiers.new("b", "BEVEL")
bv.width = 0.05
bv.segments = 4
bo.data.materials.append(board_m)
cap.append(smooth(bo))
bm_ = bmesh.new()
bmesh.ops.create_cone(bm_, cap_ends=True, segments=64, radius1=0.66, radius2=0.62, depth=0.36)
bmesh.ops.translate(bm_, vec=(0, 0, Z_TOP - 0.03), verts=bm_.verts)
sk = new_obj("cap_skull", bm_)
sv = sk.modifiers.new("b", "BEVEL")
sv.width = 0.03
sv.segments = 3
sk.data.materials.append(skull_m)
cap.append(smooth(sk))
bm_ = bmesh.new()
bmesh.ops.create_cone(bm_, cap_ends=False, segments=64, radius1=0.675, radius2=0.675, depth=0.09)
bmesh.ops.translate(bm_, vec=(0, 0, Z_TOP - 0.17), verts=bm_.verts)
bd = new_obj("cap_band", bm_)
bd.modifiers.new("s", "SOLIDIFY").thickness = 0.02
bd.data.materials.append(band_m)
cap.append(smooth(bd))
bm_ = bmesh.new()
bmesh.ops.create_uvsphere(bm_, u_segments=20, v_segments=10, radius=0.07)
bmesh.ops.scale(bm_, vec=(1, 1, 0.55), verts=bm_.verts)
bmesh.ops.translate(bm_, vec=(0, 0, Z_TOP + 0.26), verts=bm_.verts)
bt = new_obj("cap_button", bm_)
bt.data.materials.append(gold)
cap.append(smooth(bt))
cord = to_mesh(bezier("cap_cord", [Vector((0, 0, Z_TOP + 0.27)), Vector((-W * 0.3, -W * 0.12, Z_TOP + 0.265)),
                                     Vector((-W * 0.5 - 0.01, -W * 0.18, Z_TOP + 0.22)), Vector((-W * 0.5 - 0.03, -W * 0.2, Z_TOP - 0.12))],
                      bevel=0.02))
cord.data.materials.append(gold)
cap.append(smooth(cord))
bm_ = bmesh.new()
bmesh.ops.create_cone(bm_, cap_ends=True, segments=24, radius1=0.11, radius2=0.035, depth=0.3)
bmesh.ops.translate(bm_, vec=(-W * 0.5 - 0.03, -W * 0.2, Z_TOP - 0.27), verts=bm_.verts)
ts = new_obj("cap_tassel", bm_)
ts.data.materials.append(gold)
cap.append(smooth(ts))
cap_root = bpy.data.objects.new("cap", None)
scene.collection.objects.link(cap_root)
for c in cap:
    c.parent = cap_root
cap_root.rotation_euler = (math.radians(3), math.radians(-5), 0)

# =============================================================== export + 3/4 preview
root = bpy.data.objects.new("whale", None)
scene.collection.objects.link(root)
for p_ in parts:
    p_.parent = root
cap_root.parent = root
for o in list(scene.objects):
    if o.type == "MESH" and o.modifiers:
        bpy.context.view_layer.objects.active = o
        for m_ in list(o.modifiers):
            bpy.ops.object.modifier_apply(modifier=m_.name)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
                          export_texcoords=False)
print("WROTE", OUT, os.path.getsize(OUT))

cam_data = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
cam.location = (2.6, -7.4, 1.4)
cam.rotation_euler = (Vector((0.25, 0.4, 0.1)) - cam.location).to_track_quat("-Z", "Y").to_euler()
cam_data.lens = 60
scene.camera = cam
for loc, energy in (((3, -4, 5), 900), ((-4, -3, 2), 350), ((0, 4, 3), 300)):
    ld = bpy.data.lights.new("l", "AREA")
    ld.energy = energy
    ld.size = 4
    lo = bpy.data.objects.new("l", ld)
    lo.location = loc
    lo.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(lo)
engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
scene.view_settings.view_transform = "Standard"
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 768
scene.render.filepath = PREVIEW
os.makedirs(os.path.dirname(PREVIEW), exist_ok=True)
bpy.ops.render.render(write_still=True)
print("RENDER", PREVIEW)
