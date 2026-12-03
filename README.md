# nkwamphilip.github.io

Personal research site — Philip Nkwam. Static: a few HTML pages, one stylesheet, one script and a
folder of photos. No build step and no dependencies; Google Fonts is the only external request.

```
index.html        home: the intro (or the short academic bio), the latest news and a map of the other pages
about.html        about, with skills underneath
story.html        the story player, with the full photo timeline folded under it
experience.html   projects.html   research.html   awards.html
features.html     impact.html     news.html       contact.html
assets/site.css   styles for every page
assets/site.js    behaviour for every page; each part runs only where its elements exist
img/              photographs
.nojekyll         tells GitHub Pages to serve the files as-is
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

Edit the page, then:

```bash
git add . && git commit -m "Update" && git push
```

## Editing notes

- **Pages and menus**: every page repeats the same header, menus and footer, so a change to them
  is a find-and-replace across `*.html`. To add a page, copy an existing one, then add it to the
  header and phone menus of every page, to the "explore" grid on the home page, and to the
  previous/next links at the bottom of its neighbours. Each page marks its own menu link with
  `aria-current="page"`, which is what highlights it.
- **Caching**: pages load `assets/site.css?v=…` and `assets/site.js?v=…`. After changing either
  file, raise the `v=` number in every page so visitors don't get the old copy for ten minutes.
- **Look**: dark, terminal-style. Colours and fonts are CSS custom properties at the top of
  `assets/site.css` (JetBrains Mono for structure, Work Sans for reading).
- **Light theme**: the sun/moon button in the header sets `data-theme="light"` on `<html>` and
  remembers the choice in the visitor's browser; dark is the default. The light colours are the
  `[data-theme="light"]` block under the dark ones. The story player stays dark in both themes,
  like a video player, and so does its full-screen view.
- **Academic view**: the header button switches between the full site and the academic one, and
  the choice is remembered from page to page. In the academic view the home page shows the short
  bio in `.ac-hero`, and the menus list only publications, awards, projects, features, news and
  contact. `?view=academic` on any page switches it on, so it can be shared as a link.
- **Old links**: the site used to be one long page. The home page forwards its old anchors
  (`/#research`, `/#contact`, `/#walkthrough-3`, …) to the matching pages.
- **News**: `news.html` holds every update, newest first. The newest five are also copied into
  "latest news" on the home page, under the intro. When you add an item, put it at the top of both
  lists, then delete the last item of the home page's list so it keeps five.
- **Long lists fold**: a container with `data-fold="N"` shows its first N items and puts the rest
  behind a "show all" button (`data-noun` names them). Used on news, conference abstracts and
  talks. Projects and the two feature stories sit two to a row on wide screens.
- **Links**: every person and organisation named in running text is an `<a class="hl">`
  (mono) or `<a class="lk">` (body font) with a dotted underline. UCL people link to their
  `profiles.ucl.ac.uk` pages.
- **Features** (`features.html`) holds press about you; the first card is the highlighted one.
- **Awards** (`awards.html`) lists prizes, stipends, grants and funding, newest first.
- **Story** (`story.html`, `#story`) is the photo timeline. Each chapter is an `<li>` with a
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
  (or `F`) makes it full screen; `story.html#walkthrough-3` opens it full screen at chapter 3,
  so a chapter can be shared as a link.
- **CV**: drop a file named `cv.pdf` in this folder and the `cv.pdf` buttons appear on
  their own; without it they stay hidden.
- **Portrait**: `img/portrait.jpg` is a square crop of `phil.png` (the desk photo with the PET
  scans on screen). `img/lowdose-pet.png` is the low-dose PET slice used for that project.
