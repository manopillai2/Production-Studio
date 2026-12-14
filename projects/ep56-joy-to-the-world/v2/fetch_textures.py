# Downloads CC0 textures and one sky from Poly Haven (polyhaven.com, licence CC0) into storage/media/episode-56-env.
import json, pathlib, urllib.request
out = pathlib.Path(__file__).resolve().parents[3] / 'storage' / 'media' / 'episode-56-env'
UA = {'User-Agent': 'asset-fetch/1.0'}
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
def pick(listing, *ids):
    for i in ids:
        if i in listing: return i
    raise SystemExit('none of %s' % (ids,))
listing = json.loads(get('https://api.polyhaven.com/assets?t=textures'))
sky = json.loads(get('https://api.polyhaven.com/assets?t=hdris'))
want = {
    'grass': ('leafy_grass', 'sparse_grass', 'aerial_grass_rock'),
    'soil': ('forrest_ground_01', 'brown_mud_leaves_01'),
    'path': ('dirt_floor', 'brown_mud_03', 'brown_mud'),
    'rock': ('mossy_rock', 'rock_face_03', 'rock_face'),
    'bark': ('bark_willow_02', 'bark_brown_02', 'pine_bark'),
    'wood': ('brown_planks_03', 'wood_planks'),
    'snow': ('snow_02', 'snow_03'),
    'sand': ('coast_sand_rocks_02', 'aerial_beach_01', 'gravel_floor'),
}
used = {}
for name, ids in want.items():
    aid = pick(listing, *ids); files = json.loads(get(f'https://api.polyhaven.com/files/{aid}'))
    for kind, key in (('col', 'Diffuse'), ('nor', 'nor_gl'), ('rough', 'Rough')):
        if key in files:
            (out / f'{name}_{kind}.jpg').write_bytes(get(files[key]['1k']['jpg']['url']))
    used[name] = aid
aid = pick(sky, 'kloofendal_48d_partly_cloudy_puresky', 'kloofendal_43d_clear_puresky')
files = json.loads(get(f'https://api.polyhaven.com/files/{aid}'))
(out / 'sky.hdr').write_bytes(get(files['hdri']['2k']['hdr']['url']))
used['sky'] = aid
(out / 'SOURCES.json').write_text(json.dumps({'source': 'https://polyhaven.com', 'licence': 'CC0', 'assets': used}, indent=1))
print(used)
