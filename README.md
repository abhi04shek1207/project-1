# Forma — Gradient Studio

Design abstract wallpapers with layered waves, editable palettes and film grain. Save designs in your browser and export clean PNGs up to 3840 pixels wide.

## Run locally

Run `python -m http.server 8000` from this directory and visit http://localhost:8000. No dependencies or build step required.

## Implementation

- HTML, CSS Grid, JavaScript and Canvas 2D
- A seeded renderer computes smooth color fields and grain at the selected resolution. The preview uses a smaller canvas for responsive editing.
- Saved presets use localStorage on this device. No account or server is involved.

Deploy the repository root as a static site on Vercel (Other preset).

Built by Abhishek Bhardwaj.
