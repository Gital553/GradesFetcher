#!/bin/sh
# Final assembly: build/silent.mp4 + build/mix.wav -> $1 (default film.mp4). CRF=19 for a master, 23 for sending.
set -e; cd "$(dirname "$0")"; out=${1:-film.mp4}
ffmpeg -v error -y -i build/silent.mp4 -i build/mix.wav -c:v libx264 -preset medium -crf ${CRF:-23} -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$out"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,channels:format=duration,size -of csv "$out"
ffmpeg -hide_banner -i "$out" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
