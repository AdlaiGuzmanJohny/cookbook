# My cookbook

A static website: no build step and no server code. Upload this folder to any static host.

- `recipes.js` holds every recipe. Copy a block to add one, and give it a unique `id`.
- Times are in minutes. `rest` is optional, for chilling time, and counts towards the total.
- `video` takes a YouTube link, or a file in this folder such as `videos/soup.mp4`.
- `source` is optional: the web address of the recipe it came from.
- `baking.js` holds the baking skills and draws the skill tree. A recipe joins it by listing `skills`, and shows on the Baking page if it has a `dessert` type.
- `drawings.js` holds the picture of each dish, matched by recipe `id`. A recipe without one gets a plain plate.
- After changing a file, raise the `?v=` number in `index.html` so browsers fetch the new copy.
- YouTube videos play only when the site is on a web address, not when `index.html` is opened from a folder.
- Preview on a computer: run `python3 -m http.server`, then open http://localhost:8000
