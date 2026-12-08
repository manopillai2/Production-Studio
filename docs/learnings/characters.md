
## Ep 5 final (7 Dec 2026): shadow band across a toon face, silent words
- A dark band over Holly's nose was room shadow (lamps, beams) on the face. Proven by rendering once with receiveShadow off. Toon heads should not receive room shadows: actor.noShade9 (Oak9.js).
- A word the aligner gave no time (start null: 'cosy', 'robin') closed the mouth for that word AND the word before it: actor.fill9 fills the gap (wordMouth7). Check every new oak6-data for null word times.
- add() helpers that copy an actor from another shot also copy sing5:false: the singer went silent for a whole line. Never copy singing flags.
- Lip gate for scene-engine films: during loud audio the singer's mouth must not be shut (share of loud frames < 0.15 per line). Loudness correlation alone is misleading with word-driven mouths (tools/checks/check-lipsync-scene.js reports it for information).
