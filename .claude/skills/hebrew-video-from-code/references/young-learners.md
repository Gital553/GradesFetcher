# Writing for primary school

## Fit the content to the grade

Do not shorten an older grade's film. Choose **one question** a child can hold and drop the rest.
The grade 4 version covered four curriculum units in three minutes. The grade 2 version asked "how does
she live in the desert without drinking?" in 86 seconds.

An arc that works for science, with time for the class to act at each step:

1. **Look.** Show the animal, let the children describe it. Name one visible detail.
2. **Guess.** Ask the question and stop talking. Three stars that light up over about three seconds show
   that this is thinking time, and the teacher can pause there.
3. **Check.** Show the answer happening instead of only saying it.
4. **Compare.** Two or three other cases, one sentence each.
5. **Generalise.** One line that covers them all.
6. **Ask.** End with a question for the children, not a slogan.

## Language

| Grade | Length | Words per sentence | Narration |
|---|---|---|---|
| 1-2 | 60-90 s | 3-7 | under 100 words |
| 3-4 | 90-150 s | 6-10 | under 200 words |
| 5-6 | 2-3 min | natural | as needed |

These are working limits taken from the films made so far, not a standard.

- Speak to the class in the plural: `מה אתם חושבים?`
- Animals do not decide or plan. `יש לה זנב ארוך`, not `היא החליטה`. No ranking either.
- Check that verbs and pronouns agree with the animal's gender: `חולדה` is feminine, `גמל` masculine.
- Avoid common errors: a camel's hump stores fat, not water. Fish breathe oxygen dissolved in the water.
- When you simplify, tell the teacher what was simplified.

## Words on screen

- Early readers read slowly. One to three words on a card, five at most for the key question. The voice
  carries the sentence and the card carries the word to learn.
- At least 100 px at 1080p, dark on cream, always in the same place, on screen for two seconds or more.
- Light each word as it is spoken.
- Pair words with pictures: a drop next to `מַיִם`.

## Nikud

If any word on screen is vocalised, all of them must be. For grades 1-2 vocalise everything.

- Vocalised text uses the short spelling: `חֻלְדָּה` not `חוּלְדָּה`, `דֹּב`, `אֹכֶל`, `אֲוִיר`, `לִשְׁאֹל`.
- Look up doubtful words at hebrew-academy.org.il, which shows the vocalised form with the plain one.
  Loanwords and construct forms are where mistakes hide (`קֶנְגּוּרוּ`, `חֻלְדַּת`).
- Watch for: a dagesh after a closed syllable and at the start of a word in בג״ד כפ״ת, `הַ` followed by a
  dagesh, and the dot on שׁ or שׂ.
- `scripts/check_nikud.py` finds missing marks. It cannot tell whether a mark is right, so also crop the
  captions at full size and look at them.
