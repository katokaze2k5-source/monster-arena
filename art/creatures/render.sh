#!/bin/sh
# Rebuild creature sprites: specs (build_specs.py) -> codeart2d render_pixelspec.py (QA) -> assets/creatures/<id>/{body,g0,g1}.png
# usage: sh art/creatures/render.sh   (from the game root; needs the agent-sprite-forge plugin)
set -e
SK="${CODEART2D:-$HOME/.claude/plugins/cache/agent-sprite-forge/agent-sprite-forge/0.7.0/skills/codeart2d}"
OUT=art/creatures/out
rm -rf "$OUT" art/creatures/specs
python art/creatures/build_specs.py art/creatures/specs
mkdir -p "$OUT" assets/creatures
for s in art/creatures/specs/*.pixelspec.json; do
  id=$(basename "$s" .pixelspec.json)
  PYTHONUTF8=1 python "$SK/scripts/render_pixelspec.py" --spec "$s" --output-dir "$OUT/$id" --preview-scale 4 > /dev/null || [ $? -eq 4 ]
  mkdir -p assets/creatures/$id
  cp "$OUT/$id"/base/frames/*.png assets/creatures/$id/
done
ls assets/creatures | wc -l
