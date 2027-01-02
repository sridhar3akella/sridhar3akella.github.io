# CLAUDE.md

Sridhar's personal site. Static, no build step. `main` is the live site: every push is a release.

- Run every test before any change ships: `node tests/run.js` (needs Playwright: `npm i -g playwright`). One flow only: `node tests/run.js career`.
- A "KNOWN BUG" line is a real bug that is not fixed yet. Never change a test to hide a bug; take the name off the list in tests/run.js when you fix it.
- The dog-nose easter egg is a deliberate secret (no pointer change). Keep it.
- The career timeline is written twice in index.html (the bars' `--s`/`--e` and the entries' dates). Change both; the tests compare them.
- Changing what the site says: follow .claude/skills/site-content-update/SKILL.md.
