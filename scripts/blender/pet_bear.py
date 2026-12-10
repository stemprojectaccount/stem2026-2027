# D:\Blender\blender.exe --background --factory-startup --python-exit-code 1 --python scripts/blender/pet_bear.py
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))

from pet_shapes import Pet, paws, pendant

pet = Pet("bear")
fur, cream, mint = "A97652", "F2D0A2", "8FCABA"
pet.ellipsoid("backpack", (0,.45,.67), (.45,.25,.43), pet.TEAL)
pet.ellipsoid("body", (0,.05,.68), (.51,.43,.56), fur)
pet.ellipsoid("belly", (0,-.32,.66), (.32,.12,.37), cream)
pet.ellipsoid("head", (0,-.115,1.39), (.59,.50,.49), fur)
for side in (-1,1):
    pet.ellipsoid(f"ear_{side}", (.409*side,-.08,1.74), (.215,.145,.235), fur)
    pet.ellipsoid(f"ear_center_{side}", (.428*side,-.194,1.746), (.13,.047,.15), mint)
    pet.ellipsoid(f"arm_{side}", (.425*side,-.148,.66), (.175,.214,.306), fur, -.30*side)
    pet.tube(f"bag_strap_{side}", [((.29*side,.27,1.04),.059), ((.35*side,-.12,1.05),.06),
                                 ((.32*side,-.352,.81),.055), ((.28*side,-.35,.58),.055)], pet.TEAL)
pet.ellipsoid("muzzle", (0,-.557,1.25), (.233,.154,.159), cream)
pet.eyes(.217,-.572,1.47,.11,"795B3D")
pet.ellipsoid("nose", (0,-.702,1.28), (.085,.043,.053), "473239")
pet.smile(-.698,1.148,.095)
paws(pet,fur,mint)
pendant(pet,-.39,.97)
pet.export()
