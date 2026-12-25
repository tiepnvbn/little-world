#!/usr/bin/env bash
# Rebuilds public/sounds/animals/*.mp3 from the AntumMT/mod-sounds collection.
# Usage: scripts/sounds/animals.sh   (needs git and ffmpeg)
set -euo pipefail
cd "$(dirname "$0")/../.."
SRC=$(mktemp -d)
git clone -q --depth 1 https://github.com/AntumMT/mod-sounds.git "$SRC/mod"
S="$SRC/mod/sounds"
OUT=public/sounds/animals
F="silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2:LRA=7"
conv() { local id=$1; shift; ffmpeg -v error -y "$@" -ac 1 -ar 44100 -b:a 64k "$OUT/$id.mp3"; }
conv dog -i "$S/sounds_dog_bark.ogg" -af "$F"
conv cat -i "$S/sounds_cat_meow.ogg" -af "$F"
conv cow -i "$S/sounds_cow_moo_01.ogg" -af "$F"
# One short quack, played twice: "quack quack".
conv duck -i "$S/sounds_duck_quack_02.ogg" -filter_complex "[0:a]apad=pad_dur=0.12,asplit[a][b];[a][b]concat=n=2:v=0:a=1,$F"
conv pig -i "$S/sounds_pig_squeal.ogg" -af "$F"
conv rooster -i "$S/sounds_rooster.ogg" -af "$F"
conv chick -i "$S/sounds_chicken_01.ogg" -af "$F"
conv frog -i "$S/sounds_frog.ogg" -af "$F"
conv sheep -i "$S/sounds_sheep_baa.ogg" -af "$F"
conv horse -i "$S/sounds_horse_neigh_02.ogg" -af "$F"
conv bee -i "$S/sounds_bee.ogg" -af "atrim=0:2.2,afade=t=in:d=0.15,afade=t=out:st=1.8:d=0.4,loudnorm=I=-20:TP=-2"
conv lion -i "$S/sounds_lion_bellow.ogg" -af "$F"
# Loops and long takes are cut to a couple of seconds.
conv elephant -i "$S/sounds_elephant_trumpet.ogg" -af "$F"
conv owl -i "$S/sounds_owl_hoot.ogg" -af "$F"
conv monkey -i "$S/sounds_monkey_01.ogg" -i "$S/sounds_monkey_03.ogg" -filter_complex "[0:a]aformat=sample_rates=44100:channel_layouts=mono[a];[1:a]aformat=sample_rates=44100:channel_layouts=mono[b];[a][b]concat=n=2:v=0:a=1,$F"
conv mouse -i "$S/sounds_mouse.ogg" -af "$F"
# Made here from noise: the hiss in the collection has no known author.
conv snake -f lavfi -i "anoisesrc=color=white:duration=1.7:seed=7:sample_rate=44100" -af "highpass=f=3200,lowpass=f=9500,afade=t=in:d=0.12,afade=t=out:st=0.7:d=1,loudnorm=I=-22:TP=-3"
conv cricket -i "$S/sounds_cricket.ogg" -af "atrim=0:2.4,afade=t=in:d=0.1,afade=t=out:st=2:d=0.4,loudnorm=I=-20:TP=-2"
conv bird -i "$S/sounds_canary_03.ogg" -af "atrim=0:2.6,afade=t=out:st=2.2:d=0.4,$F"
conv wolf -i "$S/sounds_wolf_howl.ogg" -af "$F"
rm -rf "$SRC"
