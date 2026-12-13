# Interview Command Center

A one-page reference to keep open during interview calls.

- **Grid:** 20 common "Tell me about a time when you…" questions in a 4×5 grid, sorted A→Z. Click a tile to see your STAR notes, a "Lead with" line and a backup story.
- **Told tracker:** mark a story as told (`T`) and every tile that uses it gets a badge. Open one of those and it warns you and points to the backup.
- **Answer timer:** starts when a popup opens; amber at 1:30, red at 2:30.
- **Search** (`/`): matches keywords, synonyms ("pushback" → Disagreed) and story text. Enter opens the best match.
- **Interview bar:** company, role, interviewer, a call clock, and "New interview" to reset everything.
- **Side panel:** notes with timestamps, a "questions to ask them" checklist, and quick answers (tell me about yourself, why leaving, weakness…).
- **Impact chips:** your headline numbers; click one to open its story.
- **Practice mode** (`P`): random question with a timer, story hidden until you reveal it.
- **Top links:** cloud glossary, cybersecurity glossary, resume.

**On your phone:** a bottom tab bar switches between Stories, Notes, Ask them and Quick answers. Story popups open full-screen; swipe sideways for the backup story. Open the hosted URL and use **Add to Home Screen** to install it like an app; it then works offline too. (Offline mode needs a web address. It doesn't work when `index.html` is opened as a file.)

Notes, told stories and the clock are saved in your browser (localStorage) until you click "New interview".

## Edit your stories
Everything lives in `stories.js`:
- `STORIES` holds each STAR story once: title, principles, and S/T/A/R bullets.
- Add `impact` to a story for a headline-number chip.
- `QUESTIONS` has one entry per tile. Each names its main story, a backup story, a one-line "Lead with" angle, and `aliases` (extra search words).
- `QUICK` and `ASK_THEM` fill the side panel.
- Set the resume link in `LINKS.resume`. Either drop `resume.pdf` in this folder or paste a URL.

## Updating the offline copy
The installed app shows the cached copy first and picks up changes on the next launch. If you rename or remove files, bump `VERSION` in `sw.js`.

## Shortcuts
Press `?` in the app for the full list.
- `/` search · `Esc` close or clear
- `B` backup story · `T` mark as told
- `N` notes · `P` practice (`Space` reveal, `R` next)
- On the glossary pages, `/` focuses the search box.
