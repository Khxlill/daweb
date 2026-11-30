Build "Spider Web," a mobile-first personal planning web app. It turns my handwritten planning method into software. It is NOT a generic to-do app. Copy how my paper system works, and keep my codes and wording exactly.

HOW MY SYSTEM WORKS
- I write out everything I have to do, then number an order for the day.
- I re-order tasks based on my energy in the moment.
- I leave "stepping stones": a tiny next action on a later task, so I have something to latch onto when I come back.
- I log follow-ups (e.g. "left voicemail, call back Mon 9am–6pm").
- I tag tasks with codes and mark the ones that matter to me with "!".
- The back of the page holds lessons on what I can do better.
- Guiding line: "Small checkpoints / setups for completion."

CODES (exact, color-coded chips)
- ME, ME1, ME2 = personal (purple)
- F1, F3… = flow, meaning money (green)
- FS = flow support, meaning tools (teal)
- DPJ = Dream Protocol Journal (purple)
- T = school (orange). Make codes editable in Settings.
- "!" to "!!!" = important to me, which is different from urgent
- Energy: high, medium, low. Use simple line icons, not emoji.

SCREENS (bottom tab bar)
1. Today (the web)
   - Pinned mantra at top in a handwritten font
   - "Locked in" card: tasks with deadlines, always first, with a countdown
   - "Matters to me" card: "!" tasks, max 3, each with its own deadline and next stone
   - The web: a drag-to-reorder list. Each row shows order number, code chip, task, next stone, energy icon. Tap to complete; completed tasks get a pen-style strikethrough.
   - Energy selector ("How's your energy?" High / Med / Low / All) that highlights matching tasks
   - "Waiting on" card for follow-ups with a callback window
   - Mission card: a named checklist, e.g. Dream Protocol
2. Capture: a fast add sheet with task, code chips, energy, "!" toggle (shows slots left out of 3), next stone (required, "under 10 min"), optional deadline
3. Back page: today's lessons, carried-over tasks, and the 3-day check
4. Key: my codes and rules, readable at a glance

RULES THE APP ENFORCES
1. Deadline tasks always sit at the top.
2. Max 3 "!" tasks; block a 4th with a friendly message.
3. Every "!" task needs a self-set deadline.
4. Every task needs a next stone.
5. A task carried over 3 days gets flagged with two options: "Shrink the stone" or "Schedule it."
6. Sunday rewrite: a button copies open items to a fresh week and archives the old one.
7. Order is never locked.

DESIGN DIRECTION ("ink on paper, refined")
- Inspired by a spiral notebook written in blue pen, but clean and modern, not kitschy.
- Warm off-white background (#FBFAF6), deep ink blue (#1E3A8A) as the main color, one accent orange (#C2410C) reserved for "!".
- Handwritten font (Kalam) only for my own entries: tasks, stones, mantra. Inter for all UI labels.
- Subtle ruled lines and a thin red margin line on cards only.
- Spider-web motif: a thin connecting "strand" line from each task to its next stone, and a faint web pattern in empty states.
- Soft shadows, 12–16px radius, generous spacing, 44px touch targets.
- No gradients, no emoji, no stock illustrations.
- Smooth drag animations and a satisfying pen-strike animation on completion.
- Dark mode called "Night page": deep navy paper with light-blue ink.

TECH
- React, Tailwind, shadcn/ui, mobile-first, installable as a PWA.
- Store data locally first; I'll add login and a database later.
- Data: Task (title, code, order, energy, importance 0–3, deadline, nextStone, status, carriedDays), WaitingItem (title, note, callbackWindow), Mission (title, code, items), Lesson (date, text), Mantra.

SEED DATA
- Mantra: "Nothing to hide, chase, or lose within myself creates freedom."
- Locked in: T · Math HW · Nov 29, 11:59 PM (done); T · Real Es HW · Dec 1, 11:59 PM (done)
- Matters to me: DPJ · Dream Protocol Journal · !!! · stone: "journal next to the bed"
- Web:
  1. ME1 · Watch Reality Bend IG + take notes · low
  2. F3 · Claude Trading Tool · high
  3. FS · Easy Remind · high
  4. ME2 · Astrology chart notes · medium
  5. F1 · Claude Board · medium
  6. T · Real Es crash course · counselor · medium
  7. Gut health / digestion (no code yet) · low
- Waiting on: Glasses prescription (insurance) · left voicemail · call back Monday 9am–6pm
- Mission "Dream Protocol": journal before sleep and after waking; hypnagogia?; how to lucid dream + create a DR; supps/nootropics for brain + sleep
- Lesson: "Make a short script before making calls."

Start with the Today screen and make it beautiful. Then build Capture, Back page and Key.
