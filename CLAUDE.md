# CLAUDE.md

Start with [HANDOFF.md](HANDOFF.md): it covers project state, how to run it, what's verified and what's next.
The product spec is [docs/ORIGINAL_BRIEF.md](docs/ORIGINAL_BRIEF.md). Keep the user's codes and wording exactly.

- Package manager: bun. Tests: `bun run test`. Types: `./node_modules/.bin/tsc --noEmit`.
- Dev server: `./node_modules/.bin/vite dev --host 127.0.0.1` (plain `bun run dev` fails without IPv6).
- Don't edit `src/routeTree.gen.ts` (generated). Don't add Vite plugins by hand; `@lovable.dev/vite-tanstack-config` already includes them.
- Rules logic lives in `src/lib/spider/rules.ts` as pure functions. Add a test in `src/test/rules.test.ts` when you change a rule.
