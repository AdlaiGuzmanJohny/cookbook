# My cookbook

A static website: no build step and no server code. Upload this folder to any static host.

- `recipes.js` holds every recipe. Copy a block to add one, and give it a unique `id`.
- `video` takes a YouTube link, or a file in this folder such as `videos/soup.mp4`.
- YouTube videos play only when the site is on a web address, not when `index.html` is opened from a folder.
- Preview on a computer: run `python3 -m http.server`, then open http://localhost:8000
