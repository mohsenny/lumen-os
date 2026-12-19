# Assets

Photos in `public/assets/`, resized to at most 600 px (the video frame 1280 px). All are CC0 or public domain (PDM), found through Openverse. No photo shows an identifiable person as the user. Documents and the CSV are drawn in code and invented. `render-wanderer.jpg` is a frame of the Game chapter's own viewport.

| File | Title at source | Author | Licence | Source |
|---|---|---|---|---|
| beach-1.jpg | Tropical Beach | Joe deSousa | CC0 | https://stocksnap.io/photo/tropical-beach-9FM2TZZYP4 |
| beach-2.jpg | Tropical Beach | Joe deSousa | CC0 | https://stocksnap.io/photo/tropical-beach-HWWGZ3RNXT |
| beach-3.jpg | Tropical Beach | Matt Moloney | CC0 | https://stocksnap.io/photo/tropical-beach-4ASM8GQGNN |
| beach-4.jpg | Tropical Beach | Joe deSousa | CC0 | https://stocksnap.io/photo/tropical-beach-I6WYGD7TNZ |
| beach-5.jpg | Es Caló de's Moro (Mallorca, Spain) | Carlos ZGZ | CC0 | https://www.flickr.com/photos/31810462@N07/17247454065 |
| beach-6.jpg | Beach Sea | Sergei Gussev | CC0 | https://stocksnap.io/photo/beach-sea-SXKEQEZFOJ |
| ref-dunes.jpg | Free sand dunes, desert image | unknown | CC0 | https://www.rawpixel.com/image/5916961/image-public-domain-free-landscape |
| ref-ripples.jpg | Free sand dunes, desert image | unknown | CC0 | https://www.rawpixel.com/image/5917279/photo-image-public-domain-free-landscape |
| ref-cloth.jpg | Brentano - Chantal, Portfolio Collection Fall 2011 | Brentano fabrics | PDM | https://www.flickr.com/photos/42298505@N02/6024141627 |
| ref-scarves.jpg | Brentano - Bravo, Cotillion, Maestro, Coloratura & Finale - Symphonic Collection 2013 | Brentano fabrics | PDM | https://www.flickr.com/photos/42298505@N02/8465574104 |
| video-cooking.jpg | Making a big pot of vegetarian green bean soup, wooden paddle spoon, young woman in a brown shirt, pot, kitchen, Breitenbush Hot Springs, Breitenbush, Oregon, USA | Wonderlane | CC0 | https://www.flickr.com/photos/71401718@N00/6231888661 |
| thumb-stew.jpg | 20160923-AMS-LSC-0166 | USDAgov | PDM | https://www.flickr.com/photos/41284017@N08/31337339631 |
| thumb-bread.jpg | Bread Baking in Oven | unknown | CC0 | https://www.rawpixel.com/image/5970485/bread-baking-oven |
| thumb-dunes.jpg | Free sand dunes, desert image | unknown | CC0 | https://www.rawpixel.com/image/5917297/image-public-domain-free-landscape |
| thumb-lookout.jpg | Adirondack Mountains - Whiteface Mountain - Lake Placid - New York - | Onasill - Bill Badzo - 149 Million Views - Thank Y | PDM | https://www.flickr.com/photos/7156765@N05/51461034500 |
| album-weave.jpg | Close-up of a blue and white woven fabric texture with a diagonal pattern and soft focus. | Elena Zheng | CC0 | https://wordpress.org/photos/photo/39469de9a7/ |
| album-dune.jpg | rolling sand dunes desert Glamis | unknown | CC0 | https://www.rawpixel.com/image/3285870/free-photo-image-desert-sky-nature |

## Avatars

`public/assets/avatars/alex.svg` and `sam.svg`: [DiceBear](https://www.dicebear.com) Notionists style by Zoish (https://heyzoish.gumroad.com/l/notionists), CC0 1.0. Seeds "Alex" and "Felix", generated once and saved as files.

## Icons

- Brand marks (Spotify, Google Chrome, Blender, Gmail, GitLab, Godot, Google Calendar, Jitsi, Firefox): [Simple Icons](https://simpleicons.org), CC0 1.0. Generated into `src/brands.ts`.
- Microsoft Teams: Simple Icons no longer carries Microsoft brands and the vendor's guidelines do not cover redrawing the mark, so `teams` in `src/brands.ts` is our own simplified, single colour redraw (a chat block with a T, a person and shoulders). Not an official asset.
- Visual Studio Code: `vscode` in `src/brands.ts` is a simplified single colour redraw of the public mark, not the official file.
- Terminal: our own prompt glyph (chevron and underscore), no third party mark.
- All brand marks are trademarks of their owners, used here only to identify the apps.
- The user's chosen apps per job (mail, calendar, chat, code, browser, music) live in `src/defaults.ts`.
- Interface icons: [Lucide](https://lucide.dev), ISC licence, via `lucide-react`, rendered as inline SVG.

## Code libraries added in round 3

- three.js, MIT, for the Game chapter, including its GLTFLoader, meshopt decoder, RoomEnvironment and SkeletonUtils add-ons.

## Characters (Game chapter)

GLB files in `public/models/`, all by [Quaternius](https://quaternius.com), CC0 1.0, downloaded from Poly Pizza. Each was shrunk with `tools/models/prep.mjs` (only the Idle clip kept, meshopt compression). Total 1.7 MB. The nomad cloak and scarf are built in code (`src/ui/Game.tsx`).

| File | Title at source | Used as | Licence | Source |
|---|---|---|---|---|
| wanderer.glb | Adventurer | Wanderer (backpack hidden) | CC0 1.0 | https://poly.pizza/m/5EGWBMpuXq |
| smith.glb | King | Smith (crown hidden, tunic recoloured) | CC0 1.0 | https://poly.pizza/m/I1gTjmuK2m |
| scout.glb | Hooded Adventurer | Scout | CC0 1.0 | https://poly.pizza/m/y9KWOVG21R |
| armor.glb | Armor Metal | Wanderer's knight armour | CC0 1.0 | https://poly.pizza/m/TMUoxILh9w |
| shield.glb | Shield | Wanderer's knight shield | CC0 1.0 | https://poly.pizza/m/srN1KGAO7f |

## Wallpapers

Shipped as 2560x1440 WebP in `public/wallpapers/` (240 px thumbnails beside them); masters are 3840x2160 JPEGs in `tools/wallpapers/`. Photos and the painting were cropped to 16:9 and resized; nothing else was changed.

#### Drawn for Lumen

Original work, drawn in code with no reference image. Regenerate with `node src/landscape.mjs` and `node src/scenes.mjs` (Playwright and local Chrome).

| File | Script |
|---|---|
| `lake-day`, `lake-evening`, `lake-night` | `tools/wallpapers/src/landscape.mjs` |
| `dunes-dusk`, `headland-mist`, `forest-clearing` | `tools/wallpapers/src/scenes.mjs` |

### Photographs and paintings

| File | Work | Author | Licence | Source |
|---|---|---|---|---|
| `brofjorden` | Waxing half moon over Brofjorden 1 (2019) | W.carter | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Waxing_half_moon_over_Brofjorden_1.jpg |
| `great-sand-dunes` | Dunes at sunset along the southern edge of the dune field in Great Sand Dunes National Park (2008) | NPS / Debra Miller | Public domain (US National Park Service work) | https://commons.wikimedia.org/wiki/File:Dunes_at_sunset_along_the_southern_edge_of_the_dune_field_in_Great_Sand_Dunes_National_Park._NPS-Debra_Miller_(18659276586).jpg |
| `aurora-church` | Aurora Borealis (1865), oil on canvas | Frederic Edwin Church | Public domain (artist died 1900) | https://commons.wikimedia.org/wiki/File:Frederic_Edwin_Church_-_Aurora_Borealis_-_Google_Art_Project.jpg |
| `fuji-dusk` | Mount Fuji at sunset, March 2025 | Romain Guy | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Mount_Fuji_at_sunset,_March_2025.jpg |
