# nkwamphilip.github.io

Personal research site — Philip Nkwam. Static: one HTML file, a folder of photos, no build
step and no dependencies. Google Fonts is the only external request.

```
index.html      the whole site (styles and script inline)
img/            photographs
.nojekyll       tells GitHub Pages to serve the files as-is
```

## Publish to GitHub Pages

1. On GitHub, create a **public** repository named exactly `nkwamphilip.github.io`
   under the `NkwamPhilip` account. Don't add a README, .gitignore or licence.
2. From this folder:

```bash
git init -b main
git add .
git commit -m "Research site"
git remote add origin https://github.com/NkwamPhilip/nkwamphilip.github.io.git
git push -u origin main
```

The site goes live at <https://nkwamphilip.github.io/> within a minute or two. For a
user site GitHub Pages turns itself on automatically from the default branch — no
settings to change. If it hasn't appeared after five minutes, check
Settings → Pages shows "Deploy from a branch", branch `main`, folder `/ (root)`.

## Updating it later

Edit `index.html`, then:

```bash
git add . && git commit -m "Update" && git push
```

## Editing notes

- **Look**: dark, terminal-style, one page. Colours and fonts are CSS custom properties at
  the top of `<style>` (JetBrains Mono for structure, Work Sans for reading).
- **Light theme**: the sun/moon button in the header sets `data-theme="light"` on `<html>` and
  remembers the choice in the visitor's browser; dark is the default. The light colours are the
  `[data-theme="light"]` block under the dark ones. The story player stays dark in both themes,
  like a video player, and so does its full-screen view.
- **Sections** are numbered in the HTML; the script renumbers whichever are visible, so adding
  or removing a section keeps the numbers in order.
- **Long lists fold**: a container with `data-fold="N"` shows its first N items and puts the rest
  behind a "show all" button (`data-noun` names them). Used on news, conference abstracts and
  talks. Projects and the two feature stories sit two to a row on wide screens.
- **Awards** (`#awards`) lists prizes, stipends, grants and funding, newest first. It also shows
  in the academic view, straight after publications.
- **Links**: every person and organisation named in running text is an `<a class="hl">`
  (mono) or `<a class="lk">` (body font) with a dotted underline. UCL people link to their
  `profiles.ucl.ac.uk` pages.
- **Features** (`#features`) holds press about you; the first card is the highlighted one.
- **Story** (`#story`) is the photo timeline. Each chapter is an `<li>` with a
  `.ph-row` of `<figure class="ph" style="--ar:W/H">`. Set `--ar` to the photo's
  width ÷ height and the row's `--sum` to the total of its `--ar` values; photos in a row
  then come out the same height. Add `pair` to two portraits that should sit side by side
  on a phone. On the page the timeline is folded under "Read the full timeline".
- **Story player** (`#sx`) sits above the folded timeline and is built from it at page
  load: the player (`#sp`) shows each chapter's photos with its date and title, and the list
  beside it (`#sl`) holds each chapter's text, summary boxes and a "play from here" button.
  Edit the timeline and both follow; there is nothing separate to update. It plays by itself
  while on screen and pauses when scrolled away or paused by the visitor. Each chapter plays
  for at least 5.2 s per photo, or longer when its text needs reading time. The corner button
  (or `F`) makes it full screen; `#walkthrough-3` opens it full screen at chapter 3, so a
  chapter can be shared as a link.
- **Academic view** (`?view=academic`, the header button) hides the hero, about, story,
  skills, experience and impact, and shows the short bio in `.ac-hero` followed by
  publications, awards, projects, features, news and contact.
- **CV**: drop a file named `cv.pdf` in this folder and the `cv.pdf` buttons appear on
  their own; without it they stay hidden.
- **Portrait**: `img/portrait.jpg` is a square crop of `phil.png` (the desk photo with the PET
  scans on screen). `img/lowdose-pet.png` is the low-dose PET slice used for that project.
