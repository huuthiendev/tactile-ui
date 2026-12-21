---
name: tactile-ui
description: Create or update a project's TACTITLE.md design guide from a Tactile Studio selection. Follow the saved guide for UI components, pages and design changes, including @tactile-ui and $tactile-ui commands.
---

# Tactile UI

## Start every UI task with the project

Read applicable project instructions and the nearest TACTITLE.md. Check scope, exceptions and the shared components it names. Preserve existing application behavior, accessibility, data and project conventions.

- **Existing guide** — Use it directly for new or changed UI. Skip generation unless the user asks to change the saved design. If an instruction link is missing, restore it in the applicable project instruction file without replacing existing guidance.
- **Initial setup or explicit preset change** — Follow the setup below. A local exception belongs in project decisions. Keep the broader preset intact.
- **One-off preview** — Respect requests for temporary work. Keep any temporary guide outside the project.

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

Check the affected UI against the guide in both themes, at narrow and wide widths, including relevant interactions. Verify the saved design and implementation agree. Report any intentional exceptions and untested states.
