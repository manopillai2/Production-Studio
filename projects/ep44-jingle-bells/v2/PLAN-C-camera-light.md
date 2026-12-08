# Pass C (Opus creative director): camera, light, materials, render tier. "Last Light"
One real winter afternoon running into blue hour; real lenses at eye height; sun fixed in the world; snow bounce as fill. Pass A wins conflicts. Condensed from the director's reply (targets, not measurements).

## Camera
- Vertical fov: 28 mm 39.8 (widest), 35 mm 32.3, 50 mm 22.9, 85 mm 13.6, 135 mm 8.6. No zooms, roll, whip, shake, orbit, overhead.
- Camera at subject eye height +-0.15 m; low hero angle <= 0.2 m under; level horizon not through a neck; off-centre 60/40 lead room; eyes at 0.62-0.67 height; bottom 30% free of faces.
- N1 landscape tableau 28-35 mm, locked, dof .25, float 0 | N2 135 mm pass-by 25-30 m, pan <= 8 deg/s, float 0 | N3 50 mm camera car 4-6 m, float .2 | N4 85 mm singer portrait 2.6-3.3 m, push <= 4%, max 2 per verse | N5 insert with the face, rack focus | N6 35 mm at 0.3 m, once | N7 rising jib <= 0.4 m/s, once per chorus | N8 farewell pull-back >= 9 s.
- Cuts clean on the beat; one 1.0 s dissolve at 106.9; shots >= 2.4 s, still camera <= 8 s; one change at a time. Sung lines get N3/N4/N5 with the singer three-quarter or better.
- Sections: intro N1 then N3; V1 N2 "Dashing/sleigh", N1 "fields", N3 "Laughing", N5 bells 26.04, N4 "What fun"; C1 N3; C2 static roadside, children wave; V2 locked observational, drift seen BEFORE 89.2, upset in locked medium-wide; C3 N7 + sunbreak; V3 long dusk takes, N4 "Go it while you're young", N6 speed, cut on "crack" 129.58; final N3 at blue hour then N8.

## Light (one function of song time, identical across cuts; ramps >= 3 s inside held shots)
| State | sun colour/i/elev | hemi sky/ground/i | sky top/horizon | fog near-far | exposure/sat/contrast | env |
|---|---|---|---|---|---|---|
| S1 0-64 low clear sun | #FFF9F3 2.2->2.6, 18-15 | #DCE7F7/#EEF1F5 .95 | #6FA6DF/#E8F0F8 | #E4ECF5 60-420 | 1.0/1.05/1.06 | .7 |
| S2 64-93 cloud bank | .9 | #E3E8F0 1.35 | #B9C6D6/#EEF1F4 | #E9EDF2 30-220 | 1.02/1.0/1.02 | .85 |
| S3 93-107 sunbreak | .9->2.7, 11 | | #7FAFE0/#F0F2FA | | shaft k .35 | |
| S4 107-115 sun on horizon | 2.4->1.6, 11->3 | #D6DEF2 .9 | #7A8FCB/#EEDCE6 (rose in sky only) | | | |
| S5 115-132 blue hour | sun 0; soft frontal key #E4ECFF 1.6, 25 | #A9B8E6/#DCE3F2 .6 | #2F3F7E/#8E97C9, stars 120-126, practicals from 119.6 | | bloom .35/.82 | .4 |
| S6 132-147.6 arrival | key 1.5 | | #1F2A5E/#6F78B0 | | bloom .45 | |
- Front-quarter sun for every sung close/medium; backlight only in instrumental wides. Grade temp 0, highlights white; sun never warmer than #FFF6EE; warmth only on small practicals #FFE2C0.

## Materials
metalness 0 on imports; snow #E6EBF0-#EEF2F6 rough .85; Santa velvet crimson leaning blue #9E1B2C rough .9 sheen 1; children's wool deep teal, mustard, plum, forest; fur #ECE9E3 rough 1; skin rough .5-.6, specular .45; eyes rough .05 clearcoat; leather rough .5; lacquered wood, no honey orange; brass metal 1 rough .3; bay horse sheen .4; no breath puffs on singers; snow flakes <= 6000, none within 2.6 m of the lens.

## Render and checks
look.hq {ss:2,samples:8,shadow:4096,ao:.4,aoR:.35,envSize:256,aniso:16}. Checks on the draft: red/blue .85-1.3, clipped <= 2%, face luma >= .55 in singing close-ups, fov change 0, pan <= 12 deg/s, obstruction at 5 fps, head-crop sheet of singers, shot lengths.
