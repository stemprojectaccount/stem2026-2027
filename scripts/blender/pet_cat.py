# D:\Blender\blender.exe --background --factory-startup --python-exit-code 1 --python scripts/blender/pet_cat.py
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))

from pet_shapes import Pet, paws, pendant

pet = Pet("cat")
fur, pale, stripes = "9F92C5", "E4DFF4", "69558F"
pet.ellipsoid("body", (0,.11,.65), (.48,.42,.56), fur)
pet.ellipsoid("chest", (0,-.22,.69), (.30,.15,.35), pale)
pet.tube("curled_tail", [((.35,.28,.48),.15), ((.65,.27,.55),.14), ((.79,.17,.82),.12),
                        ((.72,.08,1.11),.105), ((.60,.041,1.14),.07)], stripes)
pet.ellipsoid("head", (0,-.16,1.39), (.61,.48,.50), fur)
for side in (-1, 1):
    pet.ellipsoid(f"ear_{side}", (.40*side,-.11,1.78), (.17,.145,.30), fur, .37*side)
    pet.ellipsoid(f"ear_inner_{side}", (.42*side,-.224,1.82), (.095,.039,.18), "EFADC8", .37*side)
    pet.ellipsoid(f"muzzle_{side}", (.13*side,-.585,1.22), (.21,.13,.147), pale)
    for level in (0,1):
        pet.ellipsoid(f"cheek_stripe_{side}_{level}", (.488*side,-.433,1.27+.094*level),
                      (.10,.025,.018), stripes, -.31*side)
for x in (-.14,0,.14):
    pet.ellipsoid(f"forehead_stripe_{x}", (x,-.45,1.76), (.025,.036,.097), stripes, -.24*x/.14)
pet.eyes(.225,-.584,1.49,.111,"7155AB")
pet.ellipsoid("pink_nose", (0,-.708,1.29), (.075,.039,.045), "CE7994")
pet.smile(-.692,1.158,.11)
paws(pet,fur,pale)
pendant(pet,-.37,.98)
pet.export()
