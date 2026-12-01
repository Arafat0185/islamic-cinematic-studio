#!/usr/bin/env bash
# Render video 011 "Close Friends" in chunks; if a render crashes or runs out of memory, start again with smaller chunks
# until it finishes. Then the PREVIEW (+ the guide recitation; checking only). One render at a time.
# Run from engine/:  bash tools/render_friends.sh
set -u
export TEMP="$PWD/.remotion-tmp" TMP="$PWD/.remotion-tmp"
for CH in 400 300 200 150 100 60; do
  echo "=== render with ${CH}-frame chunks ($(date +%T))"
  if node tools/render-chunks.mjs CloseFriends out/Close_Friends.mp4 --chunk $CH --dir out/chunks/CloseFriends_$CH --audio public/audio/friends_mix.wav --keep; then
    npx remotion ffmpeg -v error -y -i out/Close_Friends.mp4 -i public/audio/friends_preview_mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest out/Close_Friends_PREVIEW.mp4 && { echo "=== DONE with ${CH}-frame chunks"; exit 0; }
  fi
  echo "=== failed with ${CH}-frame chunks; retrying smaller"
done
echo "=== FAILED at every chunk size"; exit 1
