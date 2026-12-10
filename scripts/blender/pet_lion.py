# D:\Blender\blender.exe --background --factory-startup --python-exit-code 1 --python scripts/blender/pet_lion.py
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))

from math import cos, pi, sin
from pet_shapes import Pet, paws, pendant

pet = Pet("lion")
gold, mane, cream = "EDAA49", "B76031", "FFE0A1"
pet.ellipsoid("body", (0,.08,.67), (.48,.43,.55), gold)
pet.ellipsoid("chest", (0,-.29,.65), (.315,.138,.35), cream)
pet.tube("tail", [((.32,.34,.45),.098), ((.65,.28,.56),.085), ((.82,.26,.79),.065),
                  ((.83,.19,.93),.061)], gold)
pet.ellipsoid("tail_tuft", (.832,.18,.99), (.12,.126,.158), mane, -.27)
pet.ellipsoid("mane_base", (0,-.024,1.37), (.695,.37,.58), mane)
for i in range(9):
    a = 2*pi*i/9
    pet.ellipsoid(f"mane_lock_{i}", (.48*cos(a),-.06,1.42+.43*sin(a)),
                  (.20,.265,.23), "C47132" if i%2==0 else mane, .27*cos(a))
pet.ellipsoid("head", (0,-.23,1.41), (.56,.45,.46), gold)
for side in (-1,1):
    pet.ellipsoid(f"ear_{side}", (.49*side,-.22,1.66), (.163,.135,.165), gold)
    pet.ellipsoid(f"inner_ear_{side}", (.50*side,-.327,1.67), (.101,.044,.103), "E38F67")
    pet.ellipsoid(f"muzzle_{side}", (.117*side,-.634,1.245), (.18,.13,.147), cream)
pet.eyes(.215,-.638,1.49,.109,"8E532A")
pet.ellipsoid("nose", (0,-.765,1.323), (.079,.039,.05), "89553E")
pet.smile(-.751,1.177,.105)
paws(pet,gold,cream)
pendant(pet,-.43,.96)
pet.export()
