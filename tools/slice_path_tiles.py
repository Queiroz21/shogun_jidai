from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "path-tiles-atlas.png"
OUTPUT = ROOT / "assets" / "path-tiles"

X_POSITIONS = [205, 260, 315, 371, 426, 482, 537, 593, 648, 704, 759, 815, 870, 926, 981, 1037]
Y_POSITIONS = [7, 70, 133, 197, 260, 323, 386, 449, 512, 576]

OUTPUT.mkdir(parents=True, exist_ok=True)
source = Image.open(SOURCE).convert("RGBA")

for row, y in enumerate(Y_POSITIONS):
    for column, x in enumerate(X_POSITIONS):
        # Remove a moldura escura de 1px existente na captura e normaliza todas
        # as peças para o tamanho exato de uma célula do construtor.
        tile = source.crop((x + 1, y + 1, x + 43, y + 43))
        tile = tile.resize((34, 34), Image.Resampling.LANCZOS)
        tile.save(OUTPUT / f"path-{row}-{column}.png", optimize=True)

print(f"{len(X_POSITIONS) * len(Y_POSITIONS)} tiles gerados em {OUTPUT}")
