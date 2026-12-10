#!/usr/bin/env bash
# Une los cuadros del reel (artes/reel/cuadro_*.png) en un video 9:16 de
# ~15 s, con un acercamiento suave en cada cuadro y fundidos entre ellos.
# Va SIN música: el audio se elige en Instagram o TikTok (los de tendencia
# tienen licencia ahí; un audio pegado aquí podría silenciarse).
#
#   bash marketing/navidad-2026/fuente/armar-reel.sh
set -euo pipefail
cd "$(dirname "$0")/../artes"

DUR=2.8      # segundos de cada cuadro
FUNDIDO=0.5  # segundos del fundido entre cuadros
N=6

entradas=()
filtros=""
for i in $(seq 1 $N); do
  entradas+=(-loop 1 -t "$DUR" -i "reel/cuadro_$i.png")
  # Acercamiento suave de 1.00 a 1.06 durante el cuadro.
  filtros+="[$((i-1)):v]scale=1188:2112,zoompan=z='min(1+0.06*on/(${DUR}*30),1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,format=yuv420p[v$i];"
done

prev="v1"
for i in $(seq 2 $N); do
  offset=$(python3 -c "print(round(($i-1)*($DUR-$FUNDIDO),2))")
  filtros+="[$prev][v$i]xfade=transition=fade:duration=$FUNDIDO:offset=$offset[x$i];"
  prev="x$i"
done
filtros=${filtros%;}

ffmpeg -y -loglevel error "${entradas[@]}" -filter_complex "$filtros" -map "[$prev]" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart \
  E-reel_navidad_1080x1920.mp4
echo "✓ E-reel_navidad_1080x1920.mp4"
