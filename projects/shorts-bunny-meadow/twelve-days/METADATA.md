# The Twelve Days of Christmas Shorts (episode 51): upload-ready titles, descriptions, hashtags and tags

Copy and paste each block into YouTube Studio. Nothing is published or scheduled; the user decides. Previews only so far (540x960); the 1080x1920 final render needs the user's explicit approval.

**For every Short:** Audience = **Made for Kids: Yes**. Playlist: **The 12 Days of Christmas Shorts**. Category: Music or Education. Language: English. Replace `https://youtu.be/jG0Q5Ouh-V0` with the full film's link (not known, so it stays a placeholder). Hashtags: 3 visible, none of them asks anything of children; `#Shorts` is left out on purpose (the vertical format under 3 min is detected automatically; add it only if the user wants).

**Facts used (only what is in the video):** the number n is sung (header "The nth day of Christmas, my true love sent to me, <gift>" and the countdown of gifts after it); a big colour number badge pops in the corner each time the number is sung; karaoke lyrics; Juno, Poppy and Bo with their toboggan in a snowy Christmas village; Pip the bunny only as a small end teaser in the last 2.6 s ("Sing with Pip! More songs on Bunny Meadow"), never as a character in the story. Short 1 (9.6 s) and Short 2 (11.2 s) are short because their verses are short.

**Lyrics source:** the `text` of each sung line in `projects/ep51-twelve-days/music/timing.json` whose start falls inside the Short's scene window (word for word, traditional wording). A line that starts less than 0.3 s before the Short ends is left out.

**Titles:** about 65-75 characters, under 100; the number and the gift come first so they survive truncation. The suffix is the same on all 12 for a recognisable series.

**Tag count method:** each tag's length, plus 2 for a tag that contains a space (YouTube adds quotes), plus 1 per comma between tags. Tags are filled greedily up to 498.

**Flags for the user**
1. Short 12 is titled "Twelve Drummers Drumming" because the drummers arrive on screen, but the recording sings "eleven pipers piping" at that place and never "twelve drummers drumming". The description says the drummers "arrive" and does not claim they are sung. The timing file also holds the word "eleventh" at the start of verse 12 although the lyric text is "The twelfth day of Christmas": please check the audio of Short 12 before upload; if the singer says "eleventh" there, the on-screen lyric and the description line "The twelfth day..." would not match the sound, and a description line should then be dropped.
2. Verse 6's first two lines have no word timings in timing.json (the text is still the correct lyric); check the karaoke in the preview.
3. Lyric lines in the Short 6 window end at "Two turtle doves," and the Short 7 window ends at "Three French hens,", because the next line starts after the cut.

## Research
WebSearch (standard mode) was run for "twelve days of christmas song for kids counting numbers 1 to 12" and "five gold rings twelve days of christmas kids counting song". The tool returns result pages, not YouTube's autocomplete box, so **real search-suggestion lists could not be read**; what follows is what the pages showed, not measured search volume.
- Competing kids' videos use the pattern "12 Days of Christmas | Kids Songs" (The Kiboomers) and "The Twelve Days of Christmas" (Mother Goose Club); the Kiboomers listing pushes counting 1 to 12 with the gifts as the learning hook. Used: "12 Days of Christmas Song for Kids" as the title suffix, and "Count to n" in every title.
- Parent and teacher pages (FirstCry, Twinkl, Education.com) frame the carol as a counting song (hold up fingers, count the gifts, children from about 2-3 join in). Used: "Count to n", "learn numbers", "counting songs for kids", "numbers 1 to 12" as tags; the description line about little ones counting along.
- "Five gold rings" is often sung and searched as "five golden rings" in North America (1961 Mitch Miller recording). Our recording sings "gold", so the title keeps "Gold"; "five golden rings" is not added as a tag because it would not match what is sung (the user may add it if they accept the small mismatch).
- Not used: any claim of rank or views, any named competitor in titles or tags, "subscribe" wording.


---

## Short 1: A partridge in a pear tree (scene 1.32-10.95 s, 9.63 s)

**Title** (75 characters)
```
One Partridge in a Pear Tree! Number 1 | 12 Days of Christmas Song for Kids
```

**Description**
```
A partridge in a pear tree! Sing the very first day of Christmas and learn number 1. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The first day of Christmas,
My true love sent to me,
A partridge in a pear tree.

The big colour number 1 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (487 of 500 as YouTube counts them; 21 tags)
```
a partridge in a pear tree, partridge in a pear tree, number 1, learn number one, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, toddler songs
```

**Cover frame:** scene 7.60 s (film 12.60 s, Short second 6.28): the "one" badge popping with the gift line "A partridge in a pear tree." sung; check the three friends' faces at small size.

---

## Short 2: Two turtle doves (scene 11.12-22.35 s, 11.23 s)

**Title** (65 characters)
```
Two Turtle Doves! Count to 2 | 12 Days of Christmas Song for Kids
```

**Description**
```
Two turtle doves and a partridge! Sing along and count to 2. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The second day of Christmas,
My true love sent to me,
Two turtle doves,
And a partridge in a pear tree.

The big colour number 2 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (490 of 500 as YouTube counts them; 22 tags)
```
two turtle doves, number 2, count to 2, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, toddler songs, preschool songs
```

**Cover frame:** scene 17.16 s (film 22.16 s, Short second 6.04): the "two" badge popping with the gift line "Two turtle doves" sung; check the three friends' faces at small size.

---

## Short 3: Three French hens (scene 22.52-37.35 s, 14.83 s)

**Title** (66 characters)
```
Three French Hens! Count to 3 | 12 Days of Christmas Song for Kids
```

**Description**
```
Three French hens! Sing along and count to 3. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The third day of Christmas,
My true love sent to me,
Three French hens,
Two turtle doves,
And a partridge in a pear tree.

The big colour number 3 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (491 of 500 as YouTube counts them; 22 tags)
```
three french hens, number 3, count to 3, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, toddler songs, preschool songs
```

**Cover frame:** scene 29.30 s (film 34.30 s, Short second 6.78): the "three" badge popping with the gift line "Three French hens" sung; check the three friends' faces at small size.

---

## Short 4: Four colly birds (scene 37.52-54.65 s, 17.13 s)

**Title** (65 characters)
```
Four Colly Birds! Count to 4 | 12 Days of Christmas Song for Kids
```

**Description**
```
Four colly birds! Sing along and count to 4. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The fourth day of Christmas,
My true love sent to me,
Four colly birds,
Three French hens,
Two turtle doves,
And a partridge in a pear tree.

The big colour number 4 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (490 of 500 as YouTube counts them; 22 tags)
```
four colly birds, number 4, count to 4, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, toddler songs, preschool songs
```

**Cover frame:** scene 44.12 s (film 49.12 s, Short second 6.60): the "four" badge popping with the gift line "Four colly birds" sung; check the three friends' faces at small size.

---

## Short 5: Five gold rings (scene 54.82-73.25 s, 18.43 s)

**Title** (64 characters)
```
Five Gold Rings! Count to 5 | 12 Days of Christmas Song for Kids
```

**Description**
```
Five gold rings! The best-known line of the carol: sing along and count to 5. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The fifth day of Christmas,
My true love sent to me,
Five gold rings,
Four colly birds,
Three French hens,
Two turtle doves,
And a partridge in a pear tree.

The big colour number 5 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (489 of 500 as YouTube counts them; 22 tags)
```
five gold rings, number 5, count to 5, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, toddler songs, preschool songs
```

**Cover frame:** scene 61.48 s (film 66.48 s, Short second 6.66): the "five" badge popping with the gift line "Five gold rings" sung; check the three friends' faces at small size.

---

## Short 6: Six geese a-laying (scene 73.42-91.89 s, 18.47 s)

**Title** (67 characters)
```
Six Geese A-Laying! Count to 6 | 12 Days of Christmas Song for Kids
```

**Description**
```
Six geese a-laying! Sing along and count to 6. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The sixth day of Christmas,
My true love sent to me,
Six geese a-laying,
Five gold rings,
Four colly birds,
Three French hens,
Two turtle doves,

The big colour number 6 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (492 of 500 as YouTube counts them; 22 tags)
```
six geese a-laying, number 6, count to 6, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, toddler songs, preschool songs
```

**Cover frame:** scene 79.80 s (film 84.80 s, Short second 6.38): the "six" badge popping with the gift line "Six geese a-laying" sung; check the three friends' faces at small size.

---

## Short 7: Seven swans a-swimming (scene 96.22-114.23 s, 18.01 s)

**Title** (71 characters)
```
Seven Swans A-Swimming! Count to 7 | 12 Days of Christmas Song for Kids
```

**Description**
```
Seven swans a-swimming! Sing along and count to 7. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The seventh day of Christmas,
My true love sent to me,
Seven swans a-swimming,
Six geese a-laying,
Five gold rings,
Four colly birds,
Three French hens,

The big colour number 7 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (492 of 500 as YouTube counts them; 22 tags)
```
seven swans a-swimming, number 7, count to 7, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, kids shorts, toddler songs
```

**Cover frame:** scene 102.74 s (film 107.74 s, Short second 6.52): the "seven" badge popping with the gift line "Seven swans a-swimming" sung; check the three friends' faces at small size.

---

## Short 8: Eight maids a-milking (scene 120.72-138.25 s, 17.53 s)

**Title** (70 characters)
```
Eight Maids A-Milking! Count to 8 | 12 Days of Christmas Song for Kids
```

**Description**
```
Eight maids a-milking! Sing along and count to 8. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The eighth day of Christmas,
My true love sent to me,
Eight maids a-milking,
Seven swans a-swimming,
Six geese a-laying,
Five gold rings,
Four colly birds,

The big colour number 8 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (492 of 500 as YouTube counts them; 22 tags)
```
eight maids a-milking, number 8, count to 8, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, bunny meadow, toddler songs
```

**Cover frame:** scene 127.32 s (film 132.32 s, Short second 6.60): the "eight" badge popping with the gift line "Eight maids a-milking" sung; check the three friends' faces at small size.

---

## Short 9: Nine ladies dancing (scene 147.92-166.23 s, 18.31 s)

**Title** (68 characters)
```
Nine Ladies Dancing! Count to 9 | 12 Days of Christmas Song for Kids
```

**Description**
```
Nine ladies dancing! Sing along and count to 9. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The ninth day of Christmas,
My true love sent to me,
Nine ladies dancing,
Eight maids a-milking,
Seven swans a-swimming,
Six geese a-laying,
Five gold rings,

The big colour number 9 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (493 of 500 as YouTube counts them; 22 tags)
```
nine ladies dancing, number 9, count to 9, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, toddler songs, preschool songs
```

**Cover frame:** scene 153.88 s (film 158.88 s, Short second 5.96): the "nine" badge popping with the gift line "Nine ladies dancing" sung; check the three friends' faces at small size.

---

## Short 10: Ten lords a-leaping (scene 177.32-195.65 s, 18.33 s)

**Title** (69 characters)
```
Ten Lords A-Leaping! Count to 10 | 12 Days of Christmas Song for Kids
```

**Description**
```
Ten lords a-leaping! Sing along and count to 10. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The tenth day of Christmas,
My true love sent to me,
Ten lords a-leaping,
Nine ladies dancing,
Eight maids a-milking,
Seven swans a-swimming,
Six geese a-laying,

The big colour number 10 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (495 of 500 as YouTube counts them; 22 tags)
```
ten lords a-leaping, number 10, count to 10, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, toddler songs, preschool songs
```

**Cover frame:** scene 183.82 s (film 188.82 s, Short second 6.50): the "ten" badge popping with the gift line "Ten lords a-leaping" sung; check the three friends' faces at small size.

---

## Short 11: Eleven pipers piping (scene 211.52-229.79 s, 18.27 s)

**Title** (70 characters)
```
Eleven Pipers Piping! Count to 11 | 12 Days of Christmas Song for Kids
```

**Description**
```
Eleven pipers piping! Sing along and count to 11. With Juno, Poppy and Bo and their red toboggan in the snowy Christmas village.

Sing along:
The eleventh day of Christmas,
My true love sent to me,
Eleven pipers piping,
Ten lords a-leaping,
Nine ladies dancing,
Eight maids a-milking,
Seven swans a-swimming,

The big colour number 11 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (493 of 500 as YouTube counts them; 21 tags)
```
eleven pipers piping, number 11, count to 11, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, count to 12, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, christmas songs for toddlers
```

**Cover frame:** scene 217.64 s (film 222.64 s, Short second 6.12): the "eleven" badge popping with the gift line "Eleven pipers piping" sung; check the three friends' faces at small size.

---

## Short 12: Twelve drummers drumming (scene 249.32-267.57 s, 18.25 s)

**Title** (74 characters)
```
Twelve Drummers Drumming! Count to 12 | 12 Days of Christmas Song for Kids
```

**Description**
```
The twelve drummers arrive in the snowy village! Count all the way to 12. With Juno, Poppy and Bo and their red toboggan.

Sing along:
The twelfth day of Christmas,
My true love sent to me,
Eleven pipers piping,
Ten lords a-leaping,
Nine ladies dancing,
Eight maids a-milking,
Seven swans a-swimming,

The big colour number 12 pops up each time it is sung, so little ones learn to count while they sing. The lyrics are on screen too.

Watch the full film (all twelve days): https://youtu.be/jG0Q5Ouh-V0
Bunny Meadow: nursery rhymes and Christmas songs for kids.

#TwelveDaysOfChristmas #CountingSongs #ChristmasSongsForKids
```

**Tags** (486 of 500 as YouTube counts them; 21 tags)
```
twelve drummers drumming, number 12, count to 12, twelve days of christmas, 12 days of christmas, twelve days of christmas song, twelve days of christmas for kids, christmas songs for kids, christmas carols for kids, kids christmas songs, counting songs for kids, counting song, learn to count 1 to 12, numbers 1 to 12, number song for kids, learn numbers, sing along christmas songs, christmas sing along, christmas lyrics for kids, toddler songs, preschool songs
```

**Cover frame:** scene about 253.0 s (film about 258.0 s, Short second about 3.7): the twelve drummers in view with the "twelve" badge; pick the clearest drummer frame in the preview.
