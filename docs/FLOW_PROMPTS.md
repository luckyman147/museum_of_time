# The path to the dream museum: shot list for Google Flow

Goal: ONE museum, ONE continuous camera path, about 48 seconds (six shots of 8 seconds). The site scrubs this video with scroll, so the camera must only ever move forward and must never cut.

## 0. Make the museum once, then reuse it
In Flow, first make 3 reference stills (image mode) and keep them as assets. Use them as "ingredients" for every shot so the building stays the same:
1. **Exterior.** The Museum of the Future at blue hour, wide shot.
2. **Great hall.** The interior.
3. **Last window.** The circular window onto the sky.

**Museum description (paste into every prompt):**
"A monumental elliptical ring-shaped museum of pale silver stone, taller than it is wide, with a huge empty void through the middle. Flowing lines of softly glowing mint-cyan inscription run around the ring like carved writing. It stands alone on a mirror-calm shallow reflecting plaza."

**Style (paste at the end of every prompt):**
"Photorealistic cinematic film, 35mm anamorphic, blue hour turning to night, deep indigo sky with magenta and cyan accents, soft volumetric light and thin mist, one smooth steady forward camera glide, no cuts, no text, no logos, no people, 24 fps."

## 1. The six shots (all 16:9, 8 seconds, forward motion only)
Chain them: for shot N+1 use the LAST frame of shot N as its first frame ("Frames to video"), so the join is invisible.

1. **The path.** "Ground-level camera glides forward along a long straight reflective avenue at blue hour. A row of slender glowing pylons on each side. At the far end the ring-shaped museum glows on the horizon." + museum description + style.
2. **The plaza.** "The camera keeps gliding forward across the shallow reflecting plaza. The ring-shaped museum grows until it fills the frame, its glowing inscription lines reflected in the water." + museum description + style.
3. **The gate.** "The camera glides toward the empty void in the middle of the ring and passes into it. Inside the void, soft swirling light in cyan and magenta. The camera speeds up slightly." + museum description + style.
4. **The great hall.** "Inside a vast hall with a polished floor. Large glass frames float in the air on both sides, each lit like a painting: a rocket launch, a double helix, a black hole, a telescope mirror, a glowing neural network. The camera glides down the middle." + style.
5. **The corridor of the next twenty years.** "The hall opens into a long curving tunnel of thin light rings. Holographic planets, a space telescope and a fusion ring hang in the air. The camera accelerates smoothly." + style.
6. **The last door.** "The tunnel ends at a huge circular window. Beyond it, a sunrise over a ringed planet in a violet and gold sky. The camera slows and stops at the window." + style.

## 2. Settings that matter
- Use the highest quality model your plan has. Keep **16:9**.
- Ask for **1080p** (upscale in Flow if offered). The site shrinks it to 1280 wide, so 720p is also acceptable.
- If a shot drifts from the museum look, regenerate it with the reference stills as ingredients.
- Do not let any shot show readable text or a face. AI video draws these badly.
- Disclose it: the footage is AI-generated. The site's credits already say photos are real, so add one line saying the intro is AI-made.

## 3. Turn the six clips into the site video
Put the six files in a folder, then from the `museum` folder run (in order):

```powershell
python scripts/make_path_video.py shot1.mp4 shot2.mp4 shot3.mp4 shot4.mp4 shot5.mp4 shot6.mp4
```

This writes `media/flow/dream-museum.mp4` (keyframe every 6 frames so scrubbing is instant) and a poster image. It needs ffmpeg. Aim for under 60 MB; if it is bigger, add `--width 1100` or `--crf 26`.

Then open `dream.html`. When you are happy, make it the home page: rename `index.html` to `museums-3d.html` and `dream.html` to `index.html`.

## 4. What the scroll shows
The text beats in `js/dream.js` (the `BEATS` list) match the six shots: The path, The plaza, The gate, The great hall, The last door, Keep scrolling. Change the words there if your shots end up in a different order.
