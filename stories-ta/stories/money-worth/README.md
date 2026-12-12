# Salary vs Worth (Story 1), folder map
- `input/master-annotated.txt`  the author's annotated master script, exactly as sent (never edited)
- `script/scenes.json`          structured performance plan (scene, passage, speaker, emotion, intensity, pace, action, pause, figures)
- `script/spoken/`              clean spoken script per scene + all.txt (no metadata)
- `script/review-flags.md`      parser guesses for the author to confirm
- `characters/`                 voice profiles now; locked visual cast (cast.json) after the audio is approved
- `audio/scene-NN/vK/`          one audio file set per scene, with versions (wav, mp3, gate report)
- `pictures/scene-NN/vK/`       pictures per scene, with versions (after audio approval and the 1-2 scene review)
- `final/vK/`                   the combined film, with versions
- `work/`                       engine working files (not for review)
