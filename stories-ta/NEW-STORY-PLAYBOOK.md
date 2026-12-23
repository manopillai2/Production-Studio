# New Tamil story: playbook

Learned on "Salary vs Worth" (10-14 December 2026). `RULES.md` is the authority; this is the order of work and the traps. Not yet tried on a second story.

## What you want (author's verdicts)
- **Updated 22 Dec 2026: rules 27, 28 and 29 win over the older lines below** (feeling follows the moment, natural pace 1.00, English words in English spelling, no stray stops). References: self-respect Scene 1 v3, friendship-envy Scene 1 v6.
- One narrator (Arun) for every line. Someone else speaking is shown by a pause, not a new voice.
- Same voice, pitch and pace from start to end. Sad moments are told casually: never slowed, never acted.
- Everyday spoken Tamil, one continuous telling. Not bookish, not quotable lines.
- Pace 10% faster than the engine's own.
- Arun is gentle and warm, usually a small smile, never constantly sad.
- Many pictures; one picture held long is boring. Same faces and clothes throughout.
- Realistic money figures for a middle-class family.
- One best version to review, never drafts.

## The look
- Hand-drawn 2D cartoon storybook style: clean outlines, warm flat colours, clearly drawn faces. Never photo-like or obviously AI-made.
- 16:9 still pictures with slow camera moves and Tamil captions. Previews 1280x720.
- **Same cast in every story** (rule 26): Arun, Nandhini, Nila, Appa, Amma, Mama, Karthik, Satish, Murugan, Prakash, with the same faces, clothes and roles. References and roles: `characters/cast.json`. New people only when needed.
- Subtle emotion (eyes, brows, mouth). Earlier life: the same person, younger and plainer.
- Tamil village and middle-class homes, simple backgrounds, no writing in pictures except a needed figure.
- Mix wide shots, hands and objects, other people and places; not only the hero's face.

## Order of work
1. **Story.** Save your text unchanged. Read all of it first: cast (start from the shared `characters/cast.json`, rule 26; new faces only if needed), emotion arc, figures. Raise doubtful figures now, before anything is drawn or voiced.
2. **Script.** Rewrite into spoken Tamil (`style/spoken-tamil-guide.md`, rules 22-23). Read it through as one conversation. Save as `stories/<story>/script/v2/takes.json` (one entry per line: who, text, pause after).
3. **Voice Scene 1.** `node engine/scene-voice.mjs <story> 1`. Settings come from `config/narration.json`; cast in the story's `voice-cast.json`, everyone "Arun".
4. **You approve the Scene 1 MP3.** Nothing else is voiced before that.
5. **New cast pictures only if needed, then Scene 1-2 pictures.** You approve them before the full drawing run (rule 12).
6. **All audio.** Read the gate report; re-record flagged passages (`retake` in `voice-cast.json`).
7. **All pictures**, anchored to a line and word in `pictures/scene-NN/direction.json`.
8. **Videos.** `node engine/scene-preview.mjs <story> <scene>`, then `engine/review-audio.py <story>` for the full audio.
9. **Check before delivering** (rule 25): every picture on numbered sheets, flagged audio, figures on screen against the narration.
10. **Deliver** from `review/`: latest versions only, a short note of changes and anything still wrong.

## Voice: traps
| Trap | What to do |
|---|---|
| Speeding up alone does not sound human | Fix the wording first |
| Slow stretching and feeling tags sound robotic | Use neither |
| Passage over about 340 characters loses the script | Keep to 260 |
| One short sentence alone mispronounces | Voice it with its neighbours |
| Check says words are missing | Read the transcript; it writes numbers as digits |
| One take is a lottery | At least two; keep the clean one near the reference pitch |
| You praised a line | Lock it with `keep` so it is not remade |

## Pictures: traps
- Make the room, the seated relatives and each face reference first, clean and lightly smiling. A frown or a held object in a reference carries into every shot.
- Two or three takes; reject doubled people, extra hands, floating hands.
- Fix one detail by editing the good picture (`tools/local-ai/refedit.mjs`, free, local). It is weak at moving people into another room or swapping a whole group.
- Black bars and edge junk: crop, do not redraw. Number cards: paint over and write the figure large.

## This PC
- Long jobs in small resumable batches with done-markers. Do not run voice and picture work on the GPU together.
- Jobs can be stopped for low memory; restart only when you say so.
- The full-story MP3 can exceed the 30 MB chat limit: send a 96k copy.

## Not automated yet
`takes.json` and `direction.json` were prepared by Claude, not by a command. `README.md` and `cli run` describe the older pipeline, which does not follow this recipe: use the steps above.

## Time (for 15 scenes, about 23 minutes)
Audio and videos took about 3 hours 15 minutes on this PC. Pictures and your reviews are extra.

## To start the next one
Give the story text and say: "new Tamil story, follow the playbook".

## Thumbnail and closing scene (done this way on money-worth)
- Thumbnail 1280x720, after the author's inspiration picture: a character large on each side from the shared cast, the exact title on red, yellow and green bands between them, question marks. Draw the art without text (a blank-canvas reference leaves a ghost figure: remove it by editing), then set the Tamil title in HTML and screenshot it with Edge so the letters shape correctly.
- Last scene: Arun and Nandhini pointing at a drawn subscribe button and bell; the line "இந்த மாதிரி வாழ்க்கைக் கதைகளுக்கு, நம்ம யூடியூப் சேனலை சப்ஸ்கிரைப் பண்ணிக்கோங்க." in the same voice.
