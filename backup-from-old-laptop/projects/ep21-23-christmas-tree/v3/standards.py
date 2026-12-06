def sub(p, a, b):
    s = open(p, encoding='utf-8', newline='').read(); assert a in s, (p, a); open(p, 'w', encoding='utf-8', newline='').write(s.replace(a, b, 1))
p = 'docs/standards/STUDIO-STANDARDS.md'
nl = '\r\n' if '\r\n' in open(p, encoding='utf-8', newline='').read() else '\n'
sub(p, '## Engagement, emotion, stories', nl.join([
'## Character quality (added 29 November 2026, version 3 of the Christmas rhyme)',
'1. **Faces:** separate eyes with lids and glints, movable eyebrows and a shaped mouth. A face painted into one texture is not enough for a lead character.',
'2. **Materials:** smooth skin; never ask a generator for fibres or grain on faces.',
'3. **Expressions:** each character has its own timed expressions (`actor.mood`); both do the same only when the story needs it.',
'4. **Studio-built characters:** `toon: \'leo\' | \'mira\'` on an actor with a rigged two-legged model (`client/src/engine/Toon.js`). Eyebrows: inner ends up reads soft, inner ends down reads cross.',
'5. **Animals:** breathing, blinking, ear and tail movement (`actor.alive`).',
'6. **Gates:** no head partly cut by the frame (`tools/preview/shots.mjs` reports it); a look-at target must be an actor number or a point; ride shots checked from each side.',
'', '## Engagement, emotion, stories']))
p = 'server/src/providers.js'
sub(p, 'STUDIO CINEMA RULES: every shot has a storytelling purpose', 'CHARACTER RULES: give each character its own expression in every shot (they differ unless the story asks for the same); keep faces toward the viewer when they react; never let a prop or a character head be cut or hidden. STUDIO CINEMA RULES: every shot has a storytelling purpose')
print('ok')
