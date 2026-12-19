#!/bin/bash
# usage: gif2.sh start dur fps thr colors dither out
cd /tmp/lumen-video
ffmpeg -v error -ss $1 -t $2 -i lumen-demo.mp4 -vf "fps=$3,scale=960:540:flags=lanczos" -f rawvideo -pix_fmt rgb24 - | node scripts/deadband.mjs $4 raw.rgb
R="-f rawvideo -pix_fmt rgb24 -s 960x540 -r $3 -i raw.rgb"
ffmpeg -v error -y $R -vf "palettegen=max_colors=$5:stats_mode=diff" p.png
ffmpeg -v error -y $R -i p.png -lavfi "[0:v][1:v]paletteuse=dither=$6:diff_mode=rectangle" $7
echo "$* $(stat -f %z $7)"
