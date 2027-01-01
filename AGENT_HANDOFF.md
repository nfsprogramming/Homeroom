# Homeroom redesign: handoff for the coding agent

## Status
The UI redesign is written but **has never been built or run**. Only a syntax and unused-local check passed (tsc with --noResolve, so no type or import checking). Dependencies were not installed. `npm test` had 3 failures from missing packages. Nothing was checked in a browser.

## Your tasks, in order
1. `npm install`, then `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Fix what fails.
2. Run the app (`npm run dev`, backend per README.md). Run `backend/tests` too.
3. Compare Home with `docs/design/home-reference.png`, then check sign-in, Roll, Reports, Roster, student detail, every dialog, the More menu, delete confirmations, toasts and empty states. Test at 390px and 1440px.
4. Check motion (list below) and performance on a real phone.
5. Update README screenshots (`npm run screenshots`; check the script still works).

## Design spec (keep consistent on every screen)
- Font: Crimson Pro for headings and body.
- Text #17143A, muted #55527A, primary #4B2FE0, present #0B7A55, late #8F5700, absent #B4233C. Light mode only.
- Background: violet, cyan and coral glows over a blue-pink-peach gradient, fading to #F4F5FC.
- Glass cards (`.surface-card`): translucent white, 24px blur, white border, 32px radius.
- Main buttons: dark pill. Progress tracks: white. Nav: glass pill, active tab a white pill; phones use bottom tabs.
- Column about 656px wide, full-bleed background. 8-point spacing (a few fine values differ).
- Home: date, large "marked of total", Take roll, attendance ring, one card per class, Follow up list.
- The reference image has circles and glow spilling past its right edge. Treat that as a drawing glitch.

## Motion (must feel liquid and smooth)
- Tab change: View Transitions blur cross-fade, nav pill glides (`viewTransition` on nav links).
- Staggered rise for page blocks, list items and table rows.
- Spring press on buttons, pop on selected marks, lift and light sweep on card links.
- Floating circles on Home, ring draw, progress bar fill.
- Keep reduced-motion handling.

## Watch for
- Custom CSS at the end of `src/styles.css` is unlayered, so it beats Tailwind utilities. Some earlier `.hero` and `drift`/`blob` rules there are now dead: tidy them.
- Blur animations plus backdrop-filter may stutter on low-end phones. Reduce blur radius first.
- `.page-in li` also animates list items added later.
- The delete confirmation (`src/components/confirm.ts`) has no closing animation, and its button always says "Delete".
- Toasts and charts were not fully restyled.

## Product changes to confirm with the owner
- Home no longer shows the stat cards, attendance chart or recent absences (not in the reference). Charts remain in Reports.
- Sidebar replaced by a top nav.

## Do not change
Backend, API, auth, data model and attendance saving behavior. Marks still save on tap.

`docs/design/redesign.patch` holds the full diff of `src/` against the original.
