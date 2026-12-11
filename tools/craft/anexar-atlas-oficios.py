# Anexa os tiles de caça, pesca e pergaminhos perdidos no fim do atlas do mapa local (não mexe nas posições antigas).
# uso: python3 -I anexar-atlas-oficios.py <atlas.png> <manifest.json> <pasta dos tiles> <manifest-fauna.json> <pasta saída>
import json, sys, os
from PIL import Image
atlas = Image.open(sys.argv[1]).convert("RGBA"); man = json.load(open(sys.argv[2], encoding="utf-8"))
tiles_dir, fauna = sys.argv[3], json.load(open(sys.argv[4], encoding="utf-8")); out = sys.argv[5]
T, cols = man["size"], man["cols"]
for n in fauna:
    if n in man["pos"]: del man["pos"][n]; man["tiles"].pop(n, None)
used = len(man["pos"])
assert max(p[1] * cols + p[0] for p in man["pos"].values()) < used, "posições não contíguas"
rows = (used + len(fauna) + cols - 1) // cols
new = Image.new("RGBA", (cols * T, rows * T), (0, 0, 0, 0)); new.paste(atlas.crop((0, 0, cols * T, min(atlas.height, rows * T))), (0, 0))
for i, (n, m) in enumerate(fauna.items()):
    k = used + i; x, y = k % cols, k // cols
    new.paste(Image.open(f"{tiles_dir}/{n}.png").convert("RGBA"), (x * T, y * T)); man["pos"][n] = [x, y]
    t = {"p": [x, y], "c": "fauna", "n": m["nome"], "l": "objeto", "g": m["grupo"]}
    for key in ("rank", "regiao", "item"):
        if m.get(key): t[key] = m[key]
    man["tiles"][n] = t
man["rows"] = rows
os.makedirs(out, exist_ok=True)
new.save(f"{out}/atlas.png", optimize=True)
json.dump(man, open(f"{out}/manifest.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("atlas", new.size, "tiles", len(man["pos"]), os.path.getsize(f"{out}/atlas.png") // 1024, "KB")
