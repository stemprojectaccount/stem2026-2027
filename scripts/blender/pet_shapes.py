"""Small parametric meshes for the six SmartStudy pets, in Blender coordinates."""
from array import array
from math import cos, pi, sin, sqrt
from pathlib import Path
import json
import struct
import tempfile


def unit(v):
    length = sqrt(sum(c * c for c in v))
    return tuple(c / length for c in v) if length else (0, 0, 1)


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def delta(a, b):
    return tuple(x - y for x, y in zip(a, b))


def ring_faces(count, rings):
    for n in range(rings - 1):
        for i in range(count):
            j = (i + 1) % count
            a, b = n * count + i, n * count + j
            yield a, b, b + count
            yield a, b + count, a + count


def fans(count, base, tip, reverse=False):
    for i in range(count):
        a, b = base + i, base + (i + 1) % count
        yield (tip, b, a) if reverse else (tip, a, b)


def linear(hex_color):
    def channel(c):
        return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return [channel(int(hex_color[i:i + 2], 16) / 255) for i in (0, 2, 4)] + [1.0]


class Pet:
    EYE = "14243A"
    IVORY = "FFF4DE"
    TEAL = "117D77"
    GOLD = "F4BC43"

    def __init__(self, name):
        self.name = name
        self.parts = []

    def mesh(self, name, points, faces, color, roughness):
        self.parts.append((name, points, list(faces), color, roughness))

    def ellipsoid(self, name, center, size, color, tilt=0, roughness=.62):
        segments, rings = 24, 12
        c, s = cos(tilt), sin(tilt)

        def point(x, y, z):
            x, y, z = x * size[0], y * size[1], z * size[2]
            return (center[0] + c * x + s * z, center[1] + y, center[2] - s * x + c * z)

        points = []
        for j in range(1, rings):
            lat = -pi / 2 + pi * j / rings
            for i in range(segments):
                lon = 2 * pi * i / segments
                points.append(point(cos(lat) * cos(lon), cos(lat) * sin(lon), sin(lat)))
        count = len(points)
        points.extend((point(0, 0, -1), point(0, 0, 1)))
        faces = list(ring_faces(segments, rings - 1))
        faces.extend(fans(segments, 0, count, reverse=True))
        faces.extend(fans(segments, count - segments, count + 1))
        self.mesh(name, points, faces, color, roughness)

    def tube(self, name, stations, color):
        """A smooth tapered tail or cord through (center, radius) control stations."""
        samples = []
        for i, (start, radius) in enumerate(stations[:-1]):
            before = stations[max(0, i - 1)][0]
            end, next_radius = stations[i + 1]
            after = stations[min(len(stations) - 1, i + 2)][0]
            for step in range(5):
                t = step / 5
                point = tuple(.5 * ((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t +
                                    (-a+3*b-3*c+d)*t*t*t)
                              for a, b, c, d in zip(before, start, end, after))
                samples.append((point, radius + (next_radius - radius) * t))
        samples.append(stations[-1])
        points = []
        n = 12
        for i, (p, radius) in enumerate(samples):
            tangent = unit(delta(samples[min(i+1, len(samples)-1)][0], samples[max(0, i-1)][0]))
            axis = (0, 1, 0) if abs(tangent[1]) < .92 else (1, 0, 0)
            u = unit(cross(axis, tangent))
            v = cross(tangent, u)
            for k in range(n):
                angle = 2 * pi * k / n
                points.append(tuple(q + radius * (cos(angle) * a + sin(angle) * b)
                                    for q, a, b in zip(p, u, v)))
        count = len(points)
        points.extend((samples[0][0], samples[-1][0]))
        faces = list(ring_faces(n, len(samples)))
        faces.extend(fans(n, 0, count, reverse=True))
        faces.extend(fans(n, count - n, count + 1))
        self.mesh(name, points, faces, color, .64)

    def star(self, name, center, radius, thickness, color):
        """Rounded 5-point silhouette with a crowned face and soft bevel."""
        contour = []
        for i in range(10):
            angle = pi / 2 + i * pi / 5
            r = radius * (1 if i % 2 == 0 else .55)
            contour.append((r * cos(angle), r * sin(angle)))
        rounded = []
        for i, point in enumerate(contour):
            for neighbor in (contour[i - 1], contour[(i + 1) % 10]):
                rounded.append(tuple(.79 * a + .21 * b for a, b in zip(point, neighbor)))
        x, y, z = center
        points = [(x + a * scale, y + depth * thickness, z + b * scale)
                  for depth, scale in [(-1, .78), (-.55, .98), (0, 1), (.55, .98), (1, .78)]
                  for a, b in rounded]
        count, n = len(points), len(rounded)
        points.extend(((x, y - 1.22 * thickness, z), (x, y + 1.22 * thickness, z)))
        faces = [tuple(reversed(face)) for face in ring_faces(n, 5)]
        faces.extend(fans(n, 0, count))
        faces.extend(fans(n, count - n, count + 1, reverse=True))
        self.mesh(name, points, faces, color, .52)

    def egg_shell(self, name, z, top, color):
        n, rings = 36, 9
        points = []
        for shell in (1, .91):
            for j in range(rings):
                t = (j + 1) / rings
                for i in range(n):
                    a = 2 * pi * i / n
                    rim = (.083 if i % 4 in (0, 1) else -.035) * t ** 4
                    x, y, h = egg_point(a, t, z, top, shell)
                    points.append((x, y, h + rim))
        count = n * rings
        faces = list(ring_faces(n, rings))
        faces.extend(tuple(count + x for x in reversed(face)) for face in ring_faces(n, rings))
        for i in range(n):
            a, b = count - n + i, count - n + (i + 1) % n
            faces.extend(((a, b, b + count), (a, b + count, a + count)))
        points.extend(((0, 0, z + (.30 if top else -.65)), (0, 0, z + (.25 if top else -.60))))
        faces.extend(fans(n, 0, 2 * count, reverse=True))
        faces.extend(fans(n, count, 2 * count + 1))
        if top:
            faces = [tuple(reversed(face)) for face in faces]
        self.mesh(name, points, faces, color, .58)

    def egg_spot(self, name, angle, height, shell_z, color):
        # Lay the patch on the shell surface instead of floating a bead above it.
        def point(a, t):
            x, y, z = egg_point(a, t, shell_z, False, 1.009)
            return x, y, z + .003

        n = 24
        points = [point(angle + .13*cos(2*pi*i/n), height + .075*sin(2*pi*i/n)) for i in range(n)]
        points.append(point(angle, height))
        self.mesh(name, points, fans(n, 0, n), color, .58)

    def eyes(self, x, y, z, r=.105, iris="624830"):
        for side in (-1, 1):
            xx = side * x
            label = "l" if side < 0 else "r"
            self.ellipsoid("eye_white_" + label, (xx, y, z), (r, .048, r * 1.24), self.IVORY)
            self.ellipsoid("iris_" + label, (xx, y - .040, z), (.76*r, .026, .96*r), iris, roughness=.22)
            self.ellipsoid("pupil_" + label, (xx, y - .059, z + .004), (.52*r, .019, .72*r), self.EYE, roughness=.17)
            self.ellipsoid("catchlight_" + label, (xx - .25*r, y - .076, z + .35*r), (.23*r, .009, .23*r), "FFFFFF")

    def smile(self, y, z, width=.12):
        self.tube("smile", [((-width, y+.015, z+.04), .012), ((-width*.48, y, z), .023),
                            ((0, y-.011, z-.016), .027), ((width*.48, y, z), .023),
                            ((width, y+.015, z+.04), .012)], "512839")

    def export(self):
        output = Path(__file__).resolve().parents[2] / "public" / "models" / f"pet-{self.name}.glb"
        output.parent.mkdir(exist_ok=True, parents=True)
        data = self.glb()
        try:
            import bpy
        except ModuleNotFoundError:
            output.write_bytes(data)
        else:
            bpy.ops.wm.read_factory_settings(use_empty=True)
            with tempfile.TemporaryDirectory() as folder:
                source = Path(folder) / output.name
                source.write_bytes(data)
                bpy.ops.import_scene.gltf(filepath=str(source))
                bpy.ops.export_scene.gltf(filepath=str(output), export_format="GLB", export_yup=True)
        print(f"{output.name}: {len(self.parts)} parts, {sum(len(p[2]) for p in self.parts)} triangles, {output.stat().st_size} bytes")

    def glb(self):
        nodes, meshes, materials, views, accessors = [], [], [], [], []
        blob = bytearray()

        def accessor(values, target, component, kind, count, bounds=None):
            blob.extend(b"\0" * (-len(blob) % 4))
            view = {"buffer": 0, "byteOffset": len(blob), "byteLength": len(values), "target": target}
            blob.extend(values)
            meta = {"bufferView": len(views), "componentType": component, "count": count, "type": kind}
            if bounds:
                meta["min"], meta["max"] = bounds
            views.append(view)
            accessors.append(meta)
            return len(accessors) - 1

        swatches = {}
        for name, points, faces, color, roughness in self.parts:
            normals = [[0., 0., 0.] for p in points]
            for a, b, c in faces:
                n = cross(delta(points[b], points[a]), delta(points[c], points[a]))
                for i in (a, b, c):
                    for dim in range(3):
                        normals[i][dim] += n[dim]
            # Blender Z-up/-Y-front to glTF Y-up/+Z-front.
            positions = [(x, z, -y) for x, y, z in points]
            directions = [(x, z, -y) for x, y, z in map(unit, normals)]
            bounds = tuple([fn(col) for col in zip(*positions)] for fn in (min, max))
            pos = accessor(array("f", (c for p in positions for c in p)).tobytes(), 34962, 5126, "VEC3", len(points), bounds)
            norm = accessor(array("f", (c for p in directions for c in p)).tobytes(), 34962, 5126, "VEC3", len(points))
            idx = accessor(array("H", (i for face in faces for i in face)).tobytes(), 34963, 5123, "SCALAR", 3*len(faces))
            key = color, roughness
            if key not in swatches:
                swatches[key] = len(materials)
                materials.append({"name": color, "pbrMetallicRoughness": {"baseColorFactor": linear(color),
                                   "metallicFactor": 0, "roughnessFactor": roughness}})
            meshes.append({"name": name, "primitives": [{"attributes": {"POSITION": pos, "NORMAL": norm},
                           "indices": idx, "material": swatches[key]}]})
            nodes.append({"name": name, "mesh": len(meshes)-1})
        nodes.append({"name": f"pet_{self.name}", "children": list(range(len(nodes)))})
        model = {"asset": {"version": "2.0", "generator": "SmartStudy Pet Meshes"},
                 "scene": 0, "scenes": [{"nodes": [len(nodes)-1]}], "nodes": nodes, "meshes": meshes,
                 "materials": materials, "accessors": accessors, "bufferViews": views, "buffers": [{"byteLength": len(blob)}]}
        description = json.dumps(model, separators=(",", ":")).encode("utf-8")
        description += b" " * (-len(description) % 4)
        blob.extend(b"\0" * (-len(blob) % 4))
        return (struct.pack("<4sII", b"glTF", 2, 28 + len(description) + len(blob)) +
                struct.pack("<I4s", len(description), b"JSON") + description +
                struct.pack("<I4s", len(blob), b"BIN\0") + blob)


def egg_point(angle, height, z, top, scale):
    radius = (.57 if top else .68) * sin(height * pi / 2) * scale
    offset = (.28 if top else -.65) * (1 - height ** .72)
    return radius * cos(angle), .87 * radius * sin(angle), z + offset


def paws(pet, fur, pads):
    for side in (-1, 1):
        x = .29 * side
        pet.ellipsoid(f"paw_{side}", (x, -.29, .22), (.22,.24,.22), fur)
        pet.ellipsoid(f"paw_pad_{side}", (x, -.507, .21), (.115,.027,.09), pads)
        for dx in (-.075, 0, .075):
            pet.ellipsoid(f"toe_{side}_{dx}", (x+dx, -.49, .315), (.028,.023,.03), pads)


def pendant(pet, y, z):
    pet.tube("scarf", [((-.40,y+.15,z+.07), .08), ((-.23,y+.018,z), .09),
                      ((0,y,z-.012), .095), ((.23,y+.018,z), .09),
                      ((.40,y+.15,z+.07), .08)], pet.TEAL)
    pet.star("gold_star_charm", (0,y-.1,z-.095), .14, .026, pet.GOLD)
