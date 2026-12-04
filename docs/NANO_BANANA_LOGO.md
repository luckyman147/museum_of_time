# New logo with Nano Banana

The site's name stays as live text ("Museum of the Future"), so the logo is a symbol only. Image models draw letters badly, so ask for no text.

## Prompt (copy, then make 4 versions and keep the simplest)
```
A flat vector logo mark for "Museum of the Future": a classical museum pediment and columns whose middle column opens into a glowing ring-shaped portal. Bold geometric shapes, thick clean edges, only three colours: electric magenta (#ff2bd6), electric cyan (#00e5ff) and white, with a very dark indigo (#0a0a24) for the darkest parts. Centered, perfectly symmetric, square 1:1. No text, no letters, no gradients, no shadows, no glow, no 3D. Readable at 32 pixels. Flat solid pure green (#00ff00) background filling the whole image.
```
Why green: the logo uses white, magenta and cyan, so a green background can be removed cleanly. If the logo itself has green in it, ask for a flat solid **white** background instead and use `--key ffffff` below.

## Other directions to try (replace the first sentence)
- "A ring-shaped building seen from the front with a thin crescent of light passing through its hole."
- "A museum doorway arch containing a spiral of light."
- "A tall elliptical ring with a small star at its centre, like a doorway to the next twenty years."

## Putting it on the site
1. Download the image from Gemini.
2. From the `museum` folder run (use your own file path):
   ```powershell
   python scripts/make_logo.py "C:/Users/Iyed/Downloads/Gemini_Generated_Image_xxxx.png"
   ```
   This removes the background, trims it, and saves `media/brand/logo.png`.
3. Reload the site. The logo in the top bar, the loading screen and the browser tab icon all switch automatically. To try it first without installing, open the page with `?logo=media/brand/yourfile.png` at the end of the address.

If the edges look rough, run it again with `--tolerance 90`. If part of the logo vanishes, lower it (`--tolerance 40`).
