# D:\Blender\blender.exe --background --factory-startup --python-exit-code 1 --python scripts/blender/pet_dino.py
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))

from pet_shapes import Pet

pet = Pet("dino")
skin, shell = "83CDA8", "B5E5CC"
pet.ellipsoid("hatchling_body", (0,0,.64), (.49,.41,.53), skin)
pet.ellipsoid("head", (0,-.12,1.21), (.52,.48,.49), skin)
pet.ellipsoid("snout", (0,-.50,1.075), (.33,.22,.213), "A9E0AE")
for side in (-1,1):
    pet.ellipsoid(f"hand_{side}", (.43*side,-.31,.79), (.15,.14,.14), skin)
    pet.ellipsoid(f"nostril_{side}", (.11*side,-.682,1.15), (.025,.018,.018), "366C59")
    pet.ellipsoid(f"cheek_{side}", (.355*side,-.47,1.07), (.11,.045,.067), "E5B59F")
pet.eyes(.21,-.535,1.28,.105,"1F6752")
pet.smile(-.71,1.005,.11)
pet.egg_shell("shell_bottom", .75, False, shell)
pet.egg_shell("shell_top", 1.57, True, shell)
for i, (angle, height) in enumerate([(-2.56,.64),(-1.77,.44),(-1.09,.73),(-.44,.55),(.6,.69),(2.10,.55)]):
    pet.egg_spot(f"shell_speckle_{i}", angle, height, .75, "65AF8E")
pet.ellipsoid("gold_horn", (0,-.35,1.567), (.095,.085,.111), pet.GOLD)
pet.export()
