---
name: tactile-ui
description: Apply a Tactile Studio selection or audit a rendered UI against its TACTITLE.md preset and request approval before corrections. Follow the saved guide for UI components, pages and design changes, including @tactile-ui and $tactile-ui commands.
---

# Tactile UI

## Audit

For a standalone `@tactile-ui audit` or `$tactile-ui audit`, follow this workflow before any setup or editing instructions. Audit is read-only. This also applies when an older guide or hook suggests automatic repairs.

1. Read the nearest TACTITLE.md, project decisions and scope. If the guide is missing, report the missing baseline and stop. Never generate or restore files, install packages, change settings or update mappings during review.
2. Follow [browser verification](references/audit.md) on the actual route first, using a disposable copy for any setup. Keep the original project unchanged. Report blocked checks and skipped states separately from confirmed differences.
3. Group confirmed differences by component. Show expected versus observed values, affected themes or states and the proposed correction. Exclude approved exceptions. If there are no confirmed differences, summarize coverage and stop without asking for approval.
4. If differences remain, show the report first, then ask “May I fix these findings? You can approve all or select individual items.” Stop and wait for explicit approval. Silence, a declined request or an audit failure never authorizes edits.
5. After approval, recheck the findings, change only the approved items and rerun the same checks. Report resolved, remaining and skipped items. Get separate approval for new findings or wider shared changes.

## Start implementation with the project

Read applicable project instructions and the nearest TACTITLE.md. Check scope, exceptions and the shared components it names. Preserve existing application behavior, accessibility, data and project conventions.

- **Existing guide** — Use it directly for new or changed UI. Skip generation unless the user asks to change the saved design. If an instruction link is missing, restore it in the applicable project instruction file without replacing existing guidance.
- **Initial setup or explicit preset change** — Follow the setup below. A local exception belongs in project decisions. Keep the broader preset intact.
- **One-off preview** — Respect requests for temporary work. Keep any temporary guide outside the project.

## Verify the actual route first

For audits and after every UI change, identify the affected route from the task, router and project instructions. Reuse the known local app URL or start the documented development server using safe test data. Read its actual port. Never guess ports or scan for servers. Run from the skill directory for each affected route:

```sh
node scripts/audit.cjs /absolute/path/to/app --url 'http://localhost:5173/dashboard'
```

Replace the example with the real local URL. Check the reported source, interactions, animation results, themes and skips. Verify mobile interactions directly. Present the working app link after implementation. No duplicate demo. Only use current built HTML when the app cannot run or is static. For that fallback omit --url and report why, what was checked and which live behavior remains unverified. Never substitute a passing build for a broken route, authentication barrier or failed test.

## Automatic Codex checks

When the optional hooks supply a guide, follow it for UI work even when the prompt only names a feature. Respect project exceptions and leave non-UI tasks alone. Hook installation and trust are user setup steps. Never register hooks just because a project contains a guide.

Treat edit feedback as possible drift. Verify the running application first. Let the browser discover components first. Check [audit coverage](references/audit.md) and verify unmapped states directly. The completion hook checks local builds only and may request one more pass. Report skipped checks and confirmed exceptions.

## Discover the app before editing

Run `node scripts/inspect.cjs /absolute/path/to/app` from the skill directory. This lists candidates, not confirmed ownership. Trace the target route through its imports. Check workspace boundaries, manifests and lockfiles, aliases, the active theme provider and dark-mode switch, fonts, UI library, portals, shared controls and tests. Confirm which screens share the affected styles. Preserve their behavior and scope overrides to the request. In a monorepo, inspect the package and relevant shared packages separately.

If no saved design is available, ask for the intended preset. Never silently change the selection.

## Set up the project guide

Accept Studio's short prompt. Apply means restyle the specified surfaces. Build means implement the requested page in the project's stack, defaulting to a dashboard. A guide-only request ends after verifying the files.

Use the selected look, motion and speed. Inherit omitted choices from the current guide or an unambiguous selection. Default a new speed to 1×. If the pair is unclear, ask only for missing choices. The [Studio chooser](https://huuthiendev.github.io/tactile-ui-demo/) is optional.

From the skill directory, pass only the selected pair and an existing target app directory. Never pass a freeform brief to the shell.

```sh
node scripts/guide.cjs 'Orbit + Cascade (1×)' "/absolute/path/to/app"
```

1. Use the smallest applicable project or package root. The helper writes TACTITLE.md and links it from AGENTS.md. Check the link and read the resulting guide. Respect the project's active instruction file if different.
2. For a limited scope, replace the default scope sentence under **Project decisions** with the actual routes, component paths and exclusions. Preserve existing notes. If the guide is manually maintained or its generated section was edited, reconcile it without overwriting user decisions.
3. Keep reusable decisions outside the generated markers. Record actual project-relative paths to shared primitives, theme definitions and motion rules once known. Keep project data and private briefs out of the guide.

## Implement and verify

Use the guide as the design specification. Compose the application's own controls, tokens and animation utilities. Define missing patterns in the project's existing stack. Avoid introducing a second component library or a parallel theme. Keep both themes together and respect reduced motion.

Map every changed role to the existing theme and shared controls. Use semantic variables for both modes, including chart series, interaction states and portaled content. Apply fonts with real weights. Use shared motion settings and cancel active effects for reduced motion. Preserve the stack, state, routes and data. Keep app implementation in the app.

For implementation work within the approved scope, follow [the browser audit](references/audit.md) before delivery. Run it against the affected app route, repair mismatches within scope and rerun. Use optional selector overrides for ambiguous roles only. Inspect the reported interactions, failures and skips. Check relevant skipped states directly. Report measured coverage, exceptions and unverified states. Never weaken a check to make the result pass.
