import re
s=open('v4/direction.mjs',encoding='utf-8').read()
A=open('v5/segA.js',encoding='utf-8').read(); B=open('v5/segB.js',encoding='utf-8').read(); C=open('v5/segC.js',encoding='utf-8').read(); D=open('v5/segD.js',encoding='utf-8').read()
def idx(k):
    assert s.count(k)==1,(k,s.count(k)); return s.index(k)
iD0=idx("shot('40 Up to the moon"); iD1=idx("// v4: the action of the interior shots")
iEnd=idx("// ---------- checks, then write ----------")
DW="""
// v5: the cabin is bigger, so the window moved by Dw = (-0.12, 0, +0.56): everything near the window shifts with it
const DW = [-0.12, 0.56]; const dw3 = (a) => (Array.isArray(a) && a.length === 3 && a.every((v) => typeof v === 'number') ? [r2(a[0] + DW[0]), a[1], r2(a[2] + DW[1])] : a);
for (const n of [3, 4, 24, 25, 26, 27, 28, 29, 30]) { const s = shots[n - 1];
  for (const a of s.actors) { a.pos = dw3(a.pos); if (a.motion?.to) a.motion.to = dw3(a.motion.to); for (const t of a.touch || []) if (t.p) t.p = dw3(t.p); for (const g of a.gaze || []) g.to = dw3(g.to); }
  for (const k of s.camera.keys || []) k.fit = k.fit.map(dw3); for (const k of s.camera.path6 || []) { k.eye = dw3(k.eye); k.look = dw3(k.look); }
  for (const q of s.setting.equipment) if (q.type === 'oak6flakes' || q.type === 'oak6notes') q.at = dw3(q.at); }
"""
s=s[:iD0]+D+DW+s[iEnd:]
iC0=idx("shot('32 Through"); iC1=idx("shot('39 Snow slows")
s=s[:iC0]+C+s[iC1:]
iB0=idx("// ===================== 5 Ribbon"); iB1=idx("// ===================== 6 Robin")
s=s[:iB0]+B+s[iB1:]
iA0=idx("const IN1 ="); iA1=idx("// ===================== 5 Ribbon")
s=s[:iA0]+A+s[iA1:]
def rep(a,b):
    global s
    assert s.count(a)>=1,(a[:80]); s=s.replace(a,b,1)
rep("// 3 Dec 2026 (v4, user feedback on preview v3)","// 3 Dec 2026 (v5, Creative Director plan v5/DIRECTION-PLAN.md): a bigger cabin with a ceiling and lenses inside the room (no wall is ever hidden), one leafy crown, a natural outside, shiver in short bursts only.\n// 3 Dec 2026 (v4, user feedback on preview v3)")
rep("const SX = 0.7, SZ = -1.0; // v4: the room's action moves to the middle (the old staging stood at the left wall)\nconst FH = 1.35, FIRP = [-1.6 + SX, FL, 0.4 + SZ]; // a taller tree, in the middle-left of the round room","const FIRP = [-1.30, FL, -1.70], FH = 1.15, BOW7 = [-1.30, FL + 0.82, -1.50], CORD7 = [0.95, FL + 1.55, -0.95]; // v5 tree, bow and light cord inside the bigger room")
rep("const FIR7 = [-1.30, FL, -1.70], FH7 = 1.15, BOW7 = [-1.30, FL + 0.82, -1.50], NEST = [-0.62, 0, -1.55];","const FIR7 = FIRP, NEST = [-0.62, 0, -1.55];")
rep("const BUNX = [0.55, 0, 0.45];","const BUNX = [-0.5, 0, 1.18];")
i=s.index("const robinKeys = ["); j=s.index("];",i)+2
s=s[:i]+"""const robinKeys = [
  { t: -10, p: [-0.5, 5.36, -3.98], ry: Math.PI + 0.35 }, { t: 59.5, p: [-0.84, FL + 0.6, 1.98], ry: Math.PI - 0.7, fly: true, dur: 1.4 },
  { t: 71.6, p: [0.25, FL + 0.62, 2.12], ry: Math.PI - 0.7, fly: true, dur: 0.8 }, { t: 74.6, p: [-0.82, FL + 0.6, 1.61], ry: Math.PI - 0.7, fly: true, dur: 1.4 },
  { t: 81.6, p: ROBIN_SIT, ry: 0.5, fly: true, dur: 1.5 }, { t: 107.64, p: [BUNX[0], FL + 0.82, BUNX[2]], ry: 0.2, fly: true, dur: 1.5 },
];"""+s[j:]
rep("const ROBIN_SIT = [-0.78, 2.4 + 1.28, -0.55];","const ROBIN_SIT = [-1.30, 2.4 + 1.17, -1.70];")
rep("rich: true }, { type: 'oak6rich', move: true, decor: !(o.house && o.house.smartCut) }","rich: true, moonDir: [-0.30, 0.31, 0.90], stars: 1600 }, { type: 'oak6rich', move: true, decor: o.house !== cabin, village: false, forest: false, crown: false, keepOnly: true }, { type: 'oak6world7', move: true }, { type: 'oak6crown', move: true }")
rep("cordAt: [-0.55 + SX, FL + 1.55, 0.75 + SZ],","cordAt: CORD7, railGap: 2.1,")
rep("door: { open: { at: rel(18.5), dur: 1.0, deg: 100 } }","door: { open: { at: rel(18.5), dur: 1.0, deg: 100, shut: rel(31.8) } }")
rep("top: [FIRP[0], FIRP[1] + FH - 0.02, FIRP[2]],","top: BOW7,")
rep("pos: FIRP, H: FH, size: 1.6 }","pos: FIRP, H: FH, size: 1.6, bowAt: BOW7 }")
rep("flap: [[rel(70.9), rel(73.2)]], ","")
rep("  const li = Math.max(0, L.findLastIndex(","  items.forEach((q) => { q.v7 = true; }); for (const a of castList) if (a.ride) { const q = items[a.ride.equip]; if (!q || q.type !== 'oak6lift') throw new Error(`ride.equip ${a.ride.equip} is ${q?.type}, not the lift (${title})`); }\n  const li = Math.max(0, L.findLastIndex(")
rep("const rising = (t0) => ({ equip: 6,","const rising = (t0) => ({ equip: 8,")
rep("sing5: false, shiverAmp: 0.3, shiverHz: 3.5, ...o }); // v4: the bunny never lip-syncs; a gentle shiver","sing5: false, earTwitch6: false, ...o }); // the bunny never lip-syncs; shiver only in the planned bursts (shiver7)")
rep("shiver6: [0, 31.3], gaze: look([[0, 3.6, -1], 0])","shiver7: [[0.6, 1.5], [2.4, 3.3]], gaze: look([[0, 3.6, -1], 0])")
rep("shiver6: [0, 31.3], gaze: look([[0, 4.5, -3], 0.7])","shiver7: [[3.6, 4.1]], gaze: look([[0, 4.5, -3], 0.7])")
rep("shiver6: [0, 31.3], gaze: look([[2.9, 0.3, 3.5], 0])","shiver7: [[16.6, 17.3]], gaze: look([[2.9, 0.3, 3.5], 0])")
rep("shiver6: [0, 31.3], gaze: look(['front', 0], [[3.1, 0.05, 3.7]","shiver7: [[24.3, 25.0]], gaze: look(['front', 0], [[3.1, 0.05, 3.7]")
s=s.replace("shiver6: [0, 31.3], ","").replace(", shiver6: [0, 31.3]","")
i=s.index("shot('5 Stars"); j=s.index("shot('6 Bunny")
s=s[:i]+"shot('5 Stars through the window, Holly points', 13.55, 16.36, { cast: { holly: holly([-0.12, 0, 1.33], { rot: [0, 0, 0], gaze: look([[-0.3, FL + 3.0, 3.5], 0]), mood: mood(['wonder', 0]), actions: [A('point', W(1, 3) - 13.55 - 0.1, { hand: 'left', points: 1, seconds: 1.6 })] }) },\n  house: { cut: [] }, cam: PATH([{ t: 0, eye: [1.3, FL + 0.2, 4.7], look: [-0.4, FL + 2.0, 1.3], fov: 48 }, { t: 2.8, eye: [1.2, FL + 0.25, 4.6], look: [-0.4, FL + 2.0, 1.3], fov: 46 }], { dof: 0.8 }), light: MOON });\n"+s[j:]
rep("cam: PATH([{ t: 0, eye: [1.3, 4.9, 4.7], look: [3.0, 2.4, 3.0], fov: 48 }, { t: 1.64, eye: [1.4, 4.9, 4.5], look: [3.0, 2.9, 3.0], fov: 44 }]), light: MOON });","cam: PATH([{ t: 0, eye: [2.85, FL + 0.9, 1.75], look: [3.15, 1.4, 3.0], fov: 42 }, { t: 1.64, eye: [2.85, FL + 0.95, 1.8], look: [3.15, 2.0, 3.0], fov: 42 }]), light: MOON });")
open('v5/direction.mjs','w',encoding='utf-8').write(s)
print('assembled')
