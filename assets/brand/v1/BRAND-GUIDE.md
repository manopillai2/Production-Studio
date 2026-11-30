# Bunny Meadow brand guide, version 1

Status: **awaiting the owner's approval.** Not yet wired into the studio app or published.

## Rationale
Pip, a sky-blue bunny with one golden crescent ear and one golden paw, peeks over a flowering meadow and starts to sing. It says: a friend is here, something gentle and musical is about to begin. The golden ear and paw are the signature; keep them on every version.

The name is always written **Bunny Meadow**.

## Colours
| Name | Hex | Use |
|---|---|---|
| Pip Blue | `#74C6EC` | Pip's fur |
| Pip Shade | `#3E93C4` | 2D outline |
| Cream | `#FFF9F0` | Muzzle, tuft |
| Blush Pink | `#F59BB0` | Inner ear, cheeks, tongue |
| Signature Gold | `#FFC53D` | Right ear and right paw, flower centres |
| Carrot | `#F58B45` | Nose, one music note |
| Meadow Light | `#A6DC6B` | Back hill |
| Meadow | `#4CAF5A` | Front hill, second note |
| Meadow Deep | `#2C7A45` | "Meadow" lettering |
| Sky | `#BDE6FA` | Halo and backgrounds |
| Story Ink | `#23305F` | "Bunny" lettering, letter edge, one-colour logo |
| Letter Pink | `#F4679A` | Pink-and-yellow version: "Bunny" only |
| Letter Yellow | `#FFD23A` | Pink-and-yellow version: "Meadow" only |
| Night | `#1B2550` | Dark backgrounds |

Dark backgrounds: "Bunny" `#FFF6DF`, "Meadow" `#B7EC7C`.

## Typography
- **Logo:** Fredoka Bold, converted to shapes with per-letter tilt, a gentle arch and a flower in the "o". Use the files; never retype the logo.
- **Headings:** Fredoka SemiBold or Bold. **Tamil:** Baloo Thambi 2. **Small text:** Figtree.
- Fredoka is licensed under the SIL Open Font License.

## Which file to use
| Need | File (inside `assets/brand/v1/`) |
|---|---|
| Main logo | `01-primary/bunny-meadow-primary.svg` / `.png` |
| Wide spaces | `01-primary/bunny-meadow-horizontal.svg` / `.png` |
| 4K (3840 x 2160) | `01-primary/bunny-meadow-primary-4k-uhd.png` |
| Print, embroidery, small sizes | `02-simple-2d/` |
| Pink and yellow letters | `03-variants/pink-yellow-*` |
| Dark backgrounds | `03-variants/dark-background-*` (transparent), `dark-preview-*` (on navy) |
| One colour | `03-variants/one-colour-*` |
| Mascot alone | `04-emblem-watermark/pip-emblem.*`, `pip-head.*` |
| Watermark | `04-emblem-watermark/watermark-150.png` |
| Favicon | `04-emblem-watermark/favicon-*.png` |
| Premium 3D | `05-3d/` |
| Profile picture | `06-youtube/profile-circle-3d-800.png` (3D) or `profile-circle-2d-800.png` (clearest when small) |
| Channel banner | `06-youtube/channel-banner-2560x1440.png` |
| Intro | `07-intro/bunny-meadow-intro-4k.mp4` |

PNG files in folders 01 to 05 are transparent, except the 4K UHD, `*-preview-*`, `*-sky-*` and `*-night-*` files. SVG files use shapes only and scale to any size.

## Use
- **Space:** keep clear space of at least half of one letter "o" height around the logo.
- **Minimum width:** stacked 140 px, horizontal 240 px. Below that use `pip-head`.
- **Banner:** name and Pip sit inside YouTube's central safe area (1546 x 423).
- **Profile:** upload the square image; YouTube crops the circle.
- **Intro:** play at the start of a video (5 s). It has its own sound; do not talk or sing over it.
- **Thumbnails:** head or horizontal logo in one corner, about 12 to 18% of the width. Keep it away from the bottom right, where the duration label appears.
- **Watermark:** upload `watermark-150.png` in YouTube branding; show it through the whole video.
- **Do not** recolour Pip, remove the golden ear or paw, stretch, rotate, add effects, or set the logo on busy pictures without a calm area behind it.

## Originality
Drawn and modelled from scratch for this studio; the melody is an original synthesised phrase. No trademark or similar-logo search has been done. Do one before registering the mark or selling products.

## Versions
Version 1 lives in this folder; its source is `projects/brand-logo/v1/` (`node projects/brand-logo/v1/build.mjs all`). Once approved, never edit v1: copy to `v2/`.
