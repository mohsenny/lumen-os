#!/bin/bash
# usage: gif.sh start dur fps dither colors out
cd /tmp/lumen-video
ffmpeg -v error -y -ss $1 -t $2 -i lumen-demo.mp4 -vf "fps=$3,scale=960:-1:flags=lanczos,palettegen=max_colors=$5:stats_mode=diff" p.png
ffmpeg -v error -y -ss $1 -t $2 -i lumen-demo.mp4 -i p.png -lavfi "fps=$3,scale=960:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=$4:diff_mode=rectangle" $6
echo "$3 $4 $5 $(stat -f %z $6)"
