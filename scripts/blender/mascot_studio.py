"""Build the editable SmartStudy studio from the current GLBs in Blender."""
from pathlib import Path
from math import cos, sin, tau, radians

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "ke-hoach" / "anh-moi" / "3d" / "xem"
MODELS = ROOT / "public" / "models"
MASCOTS = ["whale", "pet-cat", "pet-dino", "pet-fox", "pet-bear", "pet-star", "pet-lion"]


def bounds(objects):
    corners = [obj.matrix_world @ Vector(corner)
               for obj in objects if obj.type == "MESH" for corner in obj.bound_box]
    return (Vector(min(point[axis] for point in corners) for axis in range(3)),
            Vector(max(point[axis] for point in corners) for axis in range(3)))


def import_mascot(key):
    old = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(MODELS / (key + ".glb")))
    objects = [obj for obj in bpy.context.scene.objects if obj not in old]
    root, = (obj for obj in objects if obj.parent is None)
    collection = bpy.data.collections.new(key)
    bpy.context.scene.collection.children.link(collection)
    for obj in objects:
        for former in list(obj.users_collection):
            former.objects.unlink(obj)
        collection.objects.link(obj)
    bpy.context.view_layer.update()
    return root, objects, collection


def adjust_vertices(obj, transform):
    inverse = obj.matrix_world.inverted()
    for vertex in obj.data.vertices:
        vertex.co = inverse @ transform(obj.matrix_world @ vertex.co)
    obj.data.update()


def change_whale(objects, collection):
    parts = {}
    for obj in objects:
        if obj.type == "MESH":
            name, _, suffix = obj.name.rpartition(".")
            parts[name if suffix.isdecimal() else obj.name] = obj
    if "mint_belly_panel" in parts:
        return
    body, belly = parts["whale_body"], parts["belly"]
    body_low, body_high = bounds([body])
    body_height = body_high.z - body_low.z
    _, belly_high = bounds([belly])
    # Bring the mint patch down under the body as a single curved panel.
    top = belly_high.z
    bottom = body_low.z + 0.038 * body_height
    mid = (top + bottom) * 0.5
    inverse = body.matrix_world.inverted()
    normal_matrix = inverse.transposed().to_3x3()
    white_patch = bpy.data.meshes.new("Curved mint belly")
    vertices, faces = [], []
    rings, slices = 21, 100

    def sample(x, z):
        ray = inverse @ Vector((x, body_low.y - 2, z))
        along = (inverse.to_3x3() @ Vector((0, 1, 0))).normalized()
        success, hit, normal, _ = body.ray_cast(ray, along)
        if not success:
            raise ValueError("Belly projection outside the whale")
        return body.matrix_world @ hit + (normal_matrix @ normal).normalized() * 0.006

    vertices.append(sample(0, mid))
    for ring in range(1, rings + 1):
        radius = ring / rings
        for i in range(slices):
            angle = tau * i / slices
            vertices.append(sample(body_high.x * 0.78 * radius * cos(angle),
                                   mid + (top - mid) * radius * sin(angle)))
    for i in range(slices):
        faces.append((0, i + 1, (i + 1) % slices + 1))
    for ring in range(rings - 1):
        start, outer = ring * slices + 1, (ring + 1) * slices + 1
        for i in range(slices):
            j = (i + 1) % slices
            faces.append((start + i, outer + i, outer + j, start + j))

    white_patch.from_pydata(vertices, [], faces)
    white_patch.update()
    for poly in white_patch.polygons:
        poly.use_smooth = True
    patch_obj = bpy.data.objects.new("mint_belly_panel", white_patch)
    collection.objects.link(patch_obj)
    patch_obj.parent = body.parent
    white_patch.materials.append(simple_material("Mint belly | velour", (0.34, 0.75, 0.69), 0.84))
    objects.remove(belly)
    bpy.data.objects.remove(belly, do_unlink=True)
    objects.append(patch_obj)

    # Pivot around a point inside the body so the waving flipper stays attached.
    fin = parts["fin_r"]
    low, high = bounds([fin])
    pivot = Vector((low.x + 0.07, (low.y + high.y) / 2, high.z - 0.045))
    wave = Matrix.Rotation(radians(-51), 3, "Y")
    adjust_vertices(fin, lambda point: pivot + wave @ (point - pivot))

    # Deform the stem and both flukes together so the junction remains aligned.
    def sweep(point):
        amount = min(1.0, max(0.0, (point.y - 0.34) / 1.83))
        ease = amount * amount * (3.0 - 2.0 * amount)
        return point + Vector((-0.61 * ease, -0.07 * ease, 0.39 * ease))

    for name in ("tail", "fluke"):
        adjust_vertices(parts[name], sweep)


def simple_material(name, color, roughness):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    surface = material.node_tree.nodes.get("Principled BSDF")
    surface.inputs["Base Color"].default_value = (*color, 1)
    surface.inputs["Roughness"].default_value = roughness
    return material


def add_surface_detail(material):
    if not material or not material.use_nodes:
        return
    role = material.name.split("__")[-1].split(".")[0]
    if material.name.startswith("Mint belly"):
        role = "velour"
    if role not in {"fur", "mane", "cloth", "velour", "skin", "shell"}:
        return
    tree = material.node_tree
    shader = next(node for node in tree.nodes if node.type == "BSDF_PRINCIPLED")
    shader.inputs["Sheen Weight"].default_value = 0.25 if role == "cloth" else 0.16
    shader.inputs["Sheen Roughness"].default_value = 0.87
    shader.inputs["Sheen Tint"].default_value = (0.42, 0.40, 0.36, 1)
    position = tree.nodes.new("ShaderNodeTexCoord")
    position.location = (-770, -360)
    stretch = tree.nodes.new("ShaderNodeVectorMath")
    stretch.operation = "MULTIPLY"
    stretch.inputs[1].default_value = (1.0, 1.0, 0.40) if role in {"fur", "mane"} else (1, 1, 1)
    stretch.location = (-560, -360)
    noise = tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 138 if role == "shell" else 104
    noise.inputs["Detail"].default_value = 2
    noise.location = (-335, -360)
    bump = tree.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.28 if role in {"fur", "mane", "cloth"} else 0.17
    bump.inputs["Distance"].default_value = 0.012 if role in {"fur", "mane"} else 0.008
    bump.location = (-100, -330)
    tree.links.new(position.outputs["Object"], stretch.inputs[0])
    tree.links.new(stretch.outputs["Vector"], noise.inputs["Vector"])
    tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    tree.links.new(bump.outputs["Normal"], shader.inputs["Normal"])


def add_area(scene, name, point, target, power, size, color):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.shape, data.size, data.color = power, "DISK", size, color
    light = bpy.data.objects.new(name, data)
    scene.collection.objects.link(light)
    light.location = point
    light.rotation_euler = (Vector(target) - light.location).to_track_quat("-Z", "Y").to_euler()


def shape_lion_mane(root, objects):
    if root.get("shaped_locks"):
        return
    for obj in objects:
        if not obj.name.startswith("mane_lock_"):
            continue
        to_root = root.matrix_world.inverted() @ obj.matrix_world
        to_local = to_root.inverted()
        centre = sum((to_root @ Vector(c) for c in obj.bound_box), Vector()) / 8
        radial = Vector((centre.x, 0, centre.z - 1.42)).normalized()
        tangent = Vector((radial.z, 0, -radial.x))
        for vertex in obj.data.vertices:
            offset = to_root @ vertex.co - centre
            r, along = offset.dot(radial), offset.dot(tangent)
            edge = min(1.0, max(-1.0, along / 0.24))
            shift = tangent * (0.34 * along + 0.034 * edge * edge) + radial * (-0.22 * r + 0.075 * edge)
            vertex.co = to_local @ (centre + offset + shift)
        obj.data.update()
    root["shaped_locks"] = True


def build():
    context = bpy.context
    scene = bpy.data.scenes.new("SmartStudy Mascot Studio")
    context.window.scene = scene
    materials = set()
    for index, key in enumerate(MASCOTS):
        root, objects, collection = import_mascot(key)
        if key == "pet-lion":
            shape_lion_mane(root, objects)
        if key == "whale":
            change_whale(objects, collection)
            bpy.ops.object.select_all(action="DESELECT")
            for obj in objects:
                obj.select_set(True)
            bpy.ops.export_scene.gltf(filepath=str(OUTPUT / "whale-concept.glb"), export_format="GLB",
                                      use_selection=True, export_extras=True)
        root.rotation_euler.z = radians(-13 if index == 0 else 11 if index % 2 else -9)
        context.view_layer.update()
        low, high = bounds(objects)
        size = high - low
        scale = (2.62 if index == 0 else 2.06) / max(size.x, size.z)
        centre = (low + high) / 2
        x, y = [(-3.42, 0.28), (-0.75, -1.35), (1.4, -1.40), (3.64, -1.32),
                (-1.12, 3.05), (1.15, 2.79), (3.53, 2.98)][index]
        root.scale *= scale
        root.location += Vector((x - centre.x * scale, y - centre.y * scale, -low.z * scale))
        for obj in objects:
            if obj.type == "MESH":
                materials.update(obj.data.materials)
    for material in materials:
        add_surface_detail(material)

    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -0.012))
    floor = context.object
    floor.name = "Ivory studio sweep"
    floor.data.materials.append(simple_material("Warm ivory", (0.78, 0.65, 0.52), 0.95))
    camera_data = bpy.data.cameras.new("Mascot lineup")
    camera = bpy.data.objects.new("Mascot lineup", camera_data)
    scene.collection.objects.link(camera)
    camera.location = (0.1, -11, 8.7)
    camera.rotation_euler = (Vector((0.02, 0.52, 1.12)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera_data.type, camera_data.ortho_scale = "ORTHO", 10.7
    scene.camera = camera
    add_area(scene, "Softbox key", (-4, -6, 7), (0, 0, 0.65), 1250, 6.0, (1.0, 0.9, 0.79))
    add_area(scene, "Softbox fill", (4, -3, 5), (0, 0, 0.6), 780, 5.0, (0.81, 0.90, 1.0))
    add_area(scene, "Softbox back", (0.8, 5, 6), (0, 0, 0.65), 850, 4.0, (1.0, 0.88, 0.73))
    scene.world = bpy.data.worlds.new("Studio ambient")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.29, 0.32, 0.38, 1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.32
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "AgX"
    scene.render.resolution_x, scene.render.resolution_y = 1500, 1000
    scene.render.resolution_percentage = 100
    scene.render.filepath = str(OUTPUT / "studio-render.png")
    bpy.ops.object.select_all(action="DESELECT")
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type == "VIEW_3D":
                    space.overlay.show_overlays = False
                    space.shading.type = "MATERIAL"
                    space.region_3d.view_perspective = "CAMERA"
    bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT / "smartstudy-studio.blend"))


if __name__ == "__main__":
    build()
