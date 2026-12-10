# D:\Blender\blender.exe --background --factory-startup --python-exit-code 1 --python scripts/blender/pet_star.py
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))

from pet_shapes import Pet

pet = Pet("star")
pet.star("star_gold_rim", (0,0,1.02), .96, .267, pet.GOLD)
pet.star("star_mint_face", (0,-.10,1.02), .808, .232, "95DFD2")
pet.eyes(.218,-.356,1.12,.114,"368BAB")
pet.smile(-.382,.91,.113)
for side in (-1,1):
    pet.ellipsoid(f"cheek_{side}", (.355*side,-.313,.964), (.098,.030,.045), "F2A792")
    pet.ellipsoid(f"boot_{side}", (.20*side,-.012,.28), (.14,.194,.192), pet.TEAL, .22*side)
pet.tube("scarf", [((-.33,-.19,.62),.074), ((0,-.304,.61),.10), ((.29,-.215,.64),.078),
                  ((.47,-.068,.72),.070), ((.53,.14,.64),.049)], pet.TEAL)
pet.star("gold_clasp", (-.027,-.405,.614), .107, .022, pet.GOLD)
pet.tube("antenna", [((-.031,.015,1.91),.068), ((-.10,.022,2.06),.057), ((-.218,.018,2.13),.040)], pet.TEAL)
pet.ellipsoid("antenna_spark", (-.245,.013,2.13), (.118,.102,.112), pet.GOLD)
pet.export()
