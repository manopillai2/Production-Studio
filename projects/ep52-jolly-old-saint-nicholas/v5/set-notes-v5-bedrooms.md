# v5 bedrooms (Nick10Bedrooms.js, Nick10BedGeo.js)

API: `buildBedrooms({M,root,house,room,box,gmat,canvas})` returns `{group,lights,marks,beds,rooms,triangles,triBy,meshes,susyPillow,update(ss)}`. Re-exported by Nick10House.js with BW, BED_ROOMS, BEDS, BED_OBSTACLES.

Layout: Johnny x -5.48..-2.08, Nelly x -1.96..1.44, Posy x 1.56..4.96, all z -7.75..-4.55 (3.4 x 3.2 m). Corridor z -3.33..-4.43 (1.1 m), runner rug, frames. Susy x -5.48..-2.5, z -3.02..0.55 (2.99 x 3.57 m), west annex 1.1 m, door in the x -2.45 partition (z -2.03..-1.18).

Marks: see v5/beds.json. Wing beds moved 0.8 m north; Nelly x +0.33; Posy x +0.55, door to x 2.4, bedTop 0.34; Johnny x and Susy unchanged.

Quilt peaks sit 3 mm under bedTop, so the child's blanket (bedTop + 0.012) lies clean on top.

Lights: 4 point lights in the wing (corridor 0.55, three rooms 0.85, warm near-white) plus L.bedroom (Susy).

Triangles (merged geometry): johnny 37k, nelly 28k, posy 33k, susy 45k, corridor 7k, shell 64k. Meshes 128.

Obstacles: 148 in the whole set (about 50 are bedroom ones). Route check (0.05 m steps, bcheck): all routes >= 0.41 m (door gaps are 0.9 m, centre line gives 0.45).

Flaws: Susy canopy posts have no obstacles; Susy's west window faces Rose Cottage 0.7 m away; the full clearance gate was not run; Kids' RAW in Nick10Bed.js and Nick10Kids WALLS / BED_ROUTE still use v4 values and must be updated; shot 14 camera [-4.9,1.4,0] now lies inside Susy's room.
