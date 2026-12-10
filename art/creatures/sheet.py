# Contact sheet of every creature: python art/creatures/sheet.py <frame> <out.png>
import sys, glob, os
from PIL import Image
fr, out = sys.argv[1], sys.argv[2]
ids = sorted(os.listdir('assets/creatures'))
S, cols = 3, 4
W = Image.open(f"assets/creatures/{ids[0]}/{fr}.png").width
sheet = Image.new('RGBA', (cols * W * S, ((len(ids) + cols - 1) // cols) * W * S), (58, 52, 86, 255))
for i, cid in enumerate(ids):
    im = Image.open(f'assets/creatures/{cid}/{fr}.png').resize((W * S, W * S), Image.NEAREST)
    sheet.alpha_composite(im, ((i % cols) * W * S, (i // cols) * W * S))
sheet.save(out); print(ids)
