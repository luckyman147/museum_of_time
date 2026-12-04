"""Join Flow clips into ONE video that scrubs smoothly with scroll.

Usage (from the museum folder):
    python scripts/make_path_video.py shot1.mp4 shot2.mp4 shot3.mp4 shot4.mp4 shot5.mp4 shot6.mp4
    python scripts/make_path_video.py a.mp4 b.mp4 --out media/flow/_test.mp4 --width 960

Output: media/flow/dream-museum.mp4 (H.264, no audio, a keyframe every 6 frames so seeking is instant)
        media/flow/dream-museum-poster.jpg
Needs ffmpeg on the PATH.
"""
import argparse, os, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("clips", nargs="+")
ap.add_argument("--out", default="media/flow/dream-museum.mp4")
ap.add_argument("--width", type=int, default=1280)
ap.add_argument("--fps", type=int, default=24)
ap.add_argument("--crf", type=int, default=23)
a = ap.parse_args()

w = a.width - (a.width % 2)
h = int(round(w * 9 / 16 / 2)) * 2
os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
inputs, chains = [], []
for i, c in enumerate(a.clips):
    if not os.path.exists(c):
        sys.exit("Missing clip: " + c)
    inputs += ["-i", c]
    chains.append("[%d:v]scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,fps=%d,setsar=1[v%d]" % (i, w, h, w, h, a.fps, i))
cat = "".join("[v%d]" % i for i in range(len(a.clips))) + "concat=n=%d:v=1:a=0[v]" % len(a.clips)
cmd = ["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(chains + [cat]), "-map", "[v]",
       "-c:v", "libx264", "-preset", "slow", "-crf", str(a.crf), "-g", "6", "-keyint_min", "6", "-sc_threshold", "0",
       "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", a.out]
subprocess.check_call(cmd)
poster = os.path.splitext(a.out)[0] + "-poster.jpg"
subprocess.check_call(["ffmpeg", "-y", "-v", "error", "-i", a.out, "-frames:v", "1", "-q:v", "3", poster])
mb = os.path.getsize(a.out) / 1048576
print("wrote %s (%.1f MB, %dx%d @ %dfps) and %s" % (a.out, mb, w, h, a.fps, poster))
if mb > 60:
    print("Tip: over 60 MB is heavy for phones. Re-run with --width 1100 or --crf 26.")
