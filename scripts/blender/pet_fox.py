# D:\Blender\blender.exe --background --factory-startup --python-exit-code 1 --python scripts/blender/pet_fox.py
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))

from pet_shapes import Pet, paws, pendant

pet = Pet("fox")
orange, cream, dark = "DF7635", "FFF0D2", "663A32"
pet.ellipsoid("body", (0,.12,.63), (.44,.43,.56), orange)
pet.ellipsoid("chest", (0,-.242,.60), (.29,.13,.34), cream)
pet.ellipsoid("tail", (.53,.25,.49), (.29,.35,.54), orange, -.92)
pet.ellipsoid("tail_cream_tip", (.81,.30,.71), (.23,.27,.28), cream, -.74)
pet.ellipsoid("head", (0,-.153,1.37), (.60,.48,.48), orange)
for side in (-1,1):
    pet.ellipsoid(f"outer_ear_{side}", (.36*side,-.08,1.75), (.155,.17,.31), dark, .38*side)
    pet.ellipsoid(f"middle_ear_{side}", (.38*side,-.157,1.76), (.134,.13,.275), orange, .38*side)
    pet.ellipsoid(f"inner_ear_{side}", (.403*side,-.249,1.80), (.077,.046,.186), "F4B294", .38*side)
    pet.ellipsoid(f"cheek_{side}", (.29*side,-.46,1.25), (.30,.245,.183), cream, -.24*side)
for x,z in [(-.14,1.81),(0,1.88),(.13,1.82)]:
    pet.ellipsoid(f"tuft_{x}", (x,-.125,z), (.10,.145,.155), orange, -.36)
pet.eyes(.225,-.577,1.49,.106,"539A72")
pet.ellipsoid("nose", (0,-.732,1.309), (.083,.05,.052), dark)
pet.smile(-.693,1.16,.114)
paws(pet,dark,cream)
pendant(pet,-.40,.96)
pet.export()
