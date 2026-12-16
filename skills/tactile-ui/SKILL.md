---
name: tactile-ui
description: Apply the exact Tactile Style Studio web UI presets and animations to existing pages or a new interface. Use for @tactile-ui or $tactile-ui requests, pasted Studio commands, and explicit Tactile Studio style and motion pairs. Includes both themes, responsive controls, tables, charts and feedback.
---

# Tactile UI

Treat a Studio prompt as an implementation request. Use the bundled Studio build as the visual and motion reference. Preserve the user's app, real data, flows and specified scope. A short command is sufficient.

## Resolve the selection

From this skill folder run the dependency-free Node helper. Pass the preset as one quoted argument. For a custom brief, pass only the preset and interpret the rest directly from the user's message. Keep arbitrary brief text out of shell commands.

```sh
node scripts/preset.cjs 'Luma + Cascade (1×)'
```

- Recognize either `@tactile-ui` or `$tactile-ui`. Examples include `Apply Premiere + Fold (0.5×) to the dashboard`, `Build with Groove + Cascade (1×)` followed by a brief, and `Build a dashboard with Halo + Still`.
- **Apply** updates the specified existing UI. “Current pages” means the active project surfaces in scope. **Build** creates the requested surface in the existing stack. With Studio's default build command, build a dashboard. Follow any additional brief and explicit exclusions.
- Keep the chosen style and motion independent. Default a missing speed to 1×. Still disables motion. With no style or motion specified, use an unambiguous selection already in context, otherwise offer the [offline chooser](assets/studio.html) and ask only for the missing selection. Preserve the ten current choices. Never silently substitute an unknown preset.
- Implement light and dark together. A preview theme sets the starting view only. Respect system reduced motion and the app's theme preference.

## Apply the reference

1. Open the returned light and dark URLs. Compare the preview and relevant **Gallery** components at the target size. The gallery is the reference for full components. Use the compact preview when matching its combined chart and order panel.
2. Read [integration.md](references/integration.md). Export the selected CSS, icons and motion module to a fresh directory by passing the directory as a second argument. Use the host's component primitives and state management. Reuse the exported styles and animation functions directly wherever supported. For a different stack port the corresponding rules and keyframes from the bundled sources.
3. Match the relevant component structure, selectors, typography, artwork, density, charts and interactive states. Replace demo fixtures with the user's content. Keep unrelated navigation, actions, APIs and business logic intact. Do not ship Studio's chooser, sample data, demo scripts or an iframe as the user's app.
4. Verify the actual result beside the bundled reference. Check both themes and desktop and narrow layouts. Test relevant interactions, replay, timing and reduced motion. Correct mismatches before handoff. State what was compared, any deliberate adaptations and any unverified differences. Only claim exact parity for states actually matched.
