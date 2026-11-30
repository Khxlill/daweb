# CLAUDE.md

Start with [HANDOFF.md](HANDOFF.md): it covers project state, how to run it, what's verified and what's next.
The product spec is [docs/ORIGINAL_BRIEF.md](docs/ORIGINAL_BRIEF.md). Keep the user's codes and wording exactly.

- **Design:** sleek and modern. The user explicitly does NOT want the notebook/writing-paper look from the original brief (no ruled lines, margins or handwritten fonts).
- **No Lovable.** The user doesn't use it anymore. Don't add Lovable packages or config.
- Package manager: bun. `bun run test`, `bunx tsc --noEmit`, `bun run lint`, `bun run build`.
- Don't edit `src/routeTree.gen.ts` (generated).
- Rule logic lives in `src/lib/spider/rules.ts` as pure functions. Add a test when you change a rule.
- All data changes go through `actions` in `src/lib/spider/store.ts`.
