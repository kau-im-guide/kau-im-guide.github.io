# AIO: KAU Internal Medicine

AIO stands for all in one. A free study guide and lecture tracker for internal medicine students at King Abdulaziz University. Made by students. It is not an official university page.

Live site: https://kau-im-guide.github.io

## Changing things

Almost everything you would want to edit is in `content.js`: marks, lectures, crash course links, short case, logbook, study guide and clinics. The course facts come from the MEDM601 course guide, 2026-2027.

To add a file, paste its Google Drive link between the empty quotes at the end of its row. Set the file to "anyone with the link" first.

- Lecture names and question counts can change freely. High, medium and low yield follow from the count (30 or more, 15 to 29, under 15). Leave the first value of each lecture (its id) alone, because saved progress is attached to it.

- `style.css` is the look, `scene.js` is the moving chrome background, `app.js` runs the pages and tracker.

Button motion numbers come from Glass HQ's liquid-glass, by way of bilalgursen/liquid-glass, both MIT licensed.

Never add patient details, exam papers or pages copied from paid resources. This repository is public.

When you change `style.css` or a `.js` file, raise the `?v=` number in `index.html` so browsers fetch the new one instead of an old copy.

Open the site with `#check` at the end of the address to see which browser and graphics card it found, and any errors.
