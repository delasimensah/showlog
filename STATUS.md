# Project status (read this first)

**For agents and humans:** handoff checklist for this job. Update when a phase finishes or "next" changes.

**Do not put secrets here.** Use `ACCESS-LIST.md` (gitignored) for credentials.

---

## Snapshot

- **Client / job:** Showlog. Personal iPhone app for tracking TV shows. No client, no invoice, not published.
- **Backend:** Convex on team `dm-studios`. Dev deployment for the simulator and Showlog(Staging). Production deployment `canny-camel-565` for the Showlog app. Auth env is set on both. The production iPhone build is running.
- **Outcome:** B (studio accounts)
- **Current phase:** SHOW-15 is Done. Signing in works on production, shows a spinner, and says what went wrong. SHOW-13 is Done. Ticking and adding shows stay inside the Convex Free database limit. SHOW-11 is Done. Profile shows my stats and I can export my history. Setup is already done: scaffold, GitHub, Expo, Convex, design system, icon, system design, screens, tickets SHOW-1 to SHOW-12, and both phone builds. iPhone app (Expo SDK 57), shared package, and Convex Auth. Native packages for this version are installed. Private GitHub repo on `main`. Branches are deleted automatically after merge. Convex agent guidelines and skills are installed.
- **Last updated:** 2026-12-24
- **Blocked / open:** The Apple push key waits for SHOW-12.

---

## Before build

- [x] Discovery
- [x] Questionnaire approved
- [x] Product requirements locked
- [x] Invoice not used. Personal app.

---

## Workshop (tools, not product features)

- [x] Scaffold monorepo (phone app only)
- [x] Private GitHub repo: https://github.com/delasimensah/showlog (first commit on `main`, 8 Oct 2026)
- [x] Linear: not used. Tickets live in `docs/product/linear-tickets.md`.
- [x] Vercel: not used. No website.
- [x] Expo / EAS: https://expo.dev/accounts/dm-studios/projects/showlog (`extra.eas.projectId` and `updates.url` in `app.config.ts`).
- [x] Slack: not used.
- [x] Backend cloud (Convex): project `showlog`, dev deployment synced, URL in local env and EAS development and preview. Auth env set (`JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL=showlog://`). Production deployment `canny-camel-565` has its own auth env and EAS production `EXPO_PUBLIC_CONVEX_URL`. Discover pool started there on 21 Oct 2026.
- [x] Access list (`ACCESS-LIST.md`): OpenAI key location noted
- [x] App icon and splash (SnapAI option 3, mint TV on `#0e0e10`) — `docs/design/icon-candidates/README.md`
- [x] Apple push key: moved into SHOW-12 (phone alerts) as its first step. Not needed before then.

---

## Product path

- [x] System design (8 Oct 2026) — `docs/product/system-design.md`
- [x] Design system locked (8 Oct 2026): mint on ink, Plus Jakarta Sans — `docs/design/design-system.md`. Tokens wired into `packages/shared` colours, the Tailwind theme, and the font loader.
- [x] Screen design (8 Oct 2026): TV Time screenshots plus Mobbin references for each screen — `docs/design/screens.md`. No UX Pilot.
- [x] Tickets SHOW-1 to SHOW-13 and SHOW-15 in `docs/product/linear-tickets.md`. SHOW-1 through SHOW-11 are Done. SHOW-12 is Todo. SHOW-13 is Done. SHOW-15 is Done.
- [x] One development build, one preview build (8 Oct 2026, Plus Jakarta Sans package already installed). Simulator: https://expo.dev/accounts/dm-studios/projects/showlog/builds/bf5a7b93-ccf6-41d4-8999-41b67c64bdec. Preview: https://expo.dev/accounts/dm-studios/projects/showlog/builds/21398ded-56e6-4244-ac90-336c5b0a4d0a.
- [ ] Build

---

## Next action (one line)

SHOW-12 is next. I get a phone alert when a new episode is out. Add the Apple push key first.

---

## Pointers

- Lock: `docs/product/locked-decisions.md`
- Questionnaire: `docs/product/questionnaire.md`
- Product requirements: `docs/product/product-requirements.md`
- TV Time references: `docs/design/references/tvtime/README.md`
- Design system: `docs/design/design-system.md`
- System design: `docs/product/system-design.md`
- Screens: `docs/design/screens.md`
- Tickets: `docs/product/linear-tickets.md`
- SHOW-1 pull request: https://github.com/delasimensah/showlog/pull/1
- SHOW-2 pull request: https://github.com/delasimensah/showlog/pull/2
- SHOW-3 pull request: https://github.com/delasimensah/showlog/pull/3
- SHOW-4 pull request: https://github.com/delasimensah/showlog/pull/4
- SHOW-5 pull request: https://github.com/delasimensah/showlog/pull/5
- SHOW-6 pull request: https://github.com/delasimensah/showlog/pull/6
- SHOW-7 pull request: https://github.com/delasimensah/showlog/pull/7
- SHOW-8 pull request: https://github.com/delasimensah/showlog/pull/8
- SHOW-9 pull request: https://github.com/delasimensah/showlog/pull/9
- SHOW-10 pull request: https://github.com/delasimensah/showlog/pull/10
- SHOW-11 pull request: https://github.com/delasimensah/showlog/pull/11
- SHOW-13 pull request: https://github.com/delasimensah/showlog/pull/12
- SHOW-15 pull request: https://github.com/delasimensah/showlog/pull/14
