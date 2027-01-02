---
name: site-content-update
description: Change what Sridhar's site says (a role, project, rating, résumé link, dates). Use for "update my site", "add a project", "new job", "change my résumé link".
---
# Update the site's content

Ask Sridhar before you push, merge, delete any file or section, or send anything. `main` is the live site.

## Steps
1. `git fetch origin main` and start a branch from it.
2. Find every copy first: `grep -rn "<old text, year or link>" index.html css js tests README.md`.
3. Edit all the places in the row below.
4. `node tests/run.js` (needs `npm i -g playwright`).
5. `node tests/shots.js /tmp/shots`, then open the pictures of the part you changed, phone and laptop.
6. Show him what changed, with the pictures. Ship only on his yes.

## Where each thing lives
| Change | Every place |
|---|---|
| Résumé link | index.html "View résumé"; the `want` list in tests/run.js |
| New or ended job, course | index.html: `.entry` in the ledger (newest first) and its `.g-row` bar (`data-k` must match). Bars of one row run oldest to newest |
| Current job title | the `.entry`, `.role__text` and its `data-roles`, the "'26 Analytics Lead" chart tag, `<title>` and `meta name="description"`, og: tags, assets/og.jpg (a picture: words in it do not update by themselves) |
| Project | a `.card` (`data-c`, `data-imgs`, picture in assets/work/ as .webp, at most 1000px wide), its number in "07 · …", and the counts in `.filters` |
| Rating | `.rating` in `#coverage`, photo 420x420 .webp |
| "Years of experience" | `meta description`, `og:description`, `.hero__lede` |
| A new year | chart header "2017 — …"; the timeline scale below |
| Email, Calendly, socials | `#contact` in index.html; the `want` list in tests/run.js |

## Timeline scale
The axis starts at 2009. A position is `(year - 2009) / span * 100`, where `year` counts months (Apr 2022 = 2022.25; an end month counts to its end).
Pick `span` so "now" lands near 97%. When it changes, change all of: every `--s`/`--e`, the five `--p` axis labels, and `.994`-style "now" number in css/style.css (two places, desktop and phone).
Print the positions: `node -e "const span=18.5;for(const y of process.argv.slice(1))console.log(y,((y-2009)/span*100).toFixed(1))" 2013 2022.25 2027.02`

A new year only (no new job): the bar that says "Now" ends at the "now" number; the chart tags like "'26 Analytics Lead" are the year it happened and stay. The footer year updates itself.

## Mistakes to avoid
- Changing a bar but not its dates, or the reverse. The career test compares them.
- A new project without changing the filter counts. The projects test compares them.
- Deleting an old picture or role without asking.
- Touching the dog-nose easter egg (js/boop.js). It is a secret.
- Inventing a claim (numbers, titles, dates). Ask him.

## Done means
`0 failed` from the tests, and you have looked at the changed part at phone and laptop width.
