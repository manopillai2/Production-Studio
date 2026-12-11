# Channel branding: banners and logos, one place

Everything for the YouTube banner and profile picture lives here. You never need to search or ask where a file is.

```
channel-branding/
  CURRENT/      <- the set that is LIVE now: banner.png + profile.png (+ WHICH.txt says which season)
  seasons/      <- one folder per celebration, named  YYYY-MM-DD_name_vN  (newest sorts last)
     0000-00-00_default-meadow/   the approved normal look: go back to this after any festival
     2026-12-10_christmas_v1/     Christmas, first quick version
  HISTORY.md    <- log of what was live and when
  set-current.mjs
```

## Use
- **Upload:** take `CURRENT/banner.png` (2560x1440) and `CURRENT/profile.png` to YouTube.
- **Go back / switch:** `node channel-branding/set-current.mjs default` (or `christmas`, or any part of a folder name). Run it with no name to list all seasons. It only copies; nothing is ever deleted.
- **New festival (Easter, Diwali, Pongal, birthday...):** tell me the occasion. I make `seasons/<date>_<name>_v1/` with `banner-2560x1440.png`, `profile-3d-800.png`, `NOTES.md` and the source script, and ask before making it CURRENT. Improvements become `_v2`, `_v3`; old versions are kept.
- Brand rules (colours, safe area 1546x423, Pip's golden ear and paw): `assets/brand/v1/BRAND-GUIDE.md`. The approved originals stay in `assets/brand/v1/06-youtube/` and are never edited.
