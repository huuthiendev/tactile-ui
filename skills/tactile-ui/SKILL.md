---
name: tactile-ui
description: Apply the exact Tactile Style Studio web UI presets and animations to existing pages or a new interface. Use for @tactile-ui or $tactile-ui requests, pasted Studio commands, and explicit Tactile Studio style and motion pairs. Create and maintain TACTITLE.md for consistent future UI work. Use for component changes governed by an existing TACTITLE.md.
---

# Tactile UI

Treat a Studio prompt as an implementation request. Use the bundled Studio build as the visual and motion reference. Preserve the user's app, real data, flows and specified scope. A short command is sufficient.

## Start with the project guide

Read the applicable project instructions and nearest TACTITLE.md before designing or modifying UI. A subsequent component request inherits the guide, including scope, local decisions and exceptions, even if it omits the skill name. Follow it directly. Do not regenerate assets or reset the preset on ordinary follow-ups. A guide-only request stops after writing and verifying the guide.

## Resolve the selection

From this skill folder run the dependency-free Node helper. Pass the preset as one quoted argument. For a custom brief, pass only the preset and interpret the rest directly from the user's message. Keep arbitrary brief text out of shell commands.

```sh
node scripts/preset.cjs 'Luma + Cascade (1×)'
```

- Recognize either `@tactile-ui` or `$tactile-ui`. Examples include `Apply Premiere + Fold (0.5×) to the dashboard`, `Build with Groove + Cascade (1×)` followed by a brief, and `Build a dashboard with Halo + Still`.
- **Apply** updates the specified existing UI. “Current pages” means the active project surfaces in scope. **Build** creates the requested surface in the existing stack. With Studio's default build command, build a dashboard. Follow any additional brief and explicit exclusions.
- Keep the chosen style and motion independent. Default a missing speed to 1×. Still disables motion. With no style or motion specified, use an unambiguous selection already in context, otherwise offer the [offline chooser](assets/studio.html) and ask only for the missing selection. Preserve the ten current choices. Never silently substitute an unknown preset.
- Implement light and dark together. A preview theme sets the starting view only. Respect system reduced motion and the app's theme preference.

## Persist the design before implementation

For an initial project setup or an explicit change of the saved preset, run this from the skill directory with the resolved pair and the target application directory. Never include the freeform brief in the command.

```sh
node scripts/guide.cjs 'Luma + Cascade (1×)' /absolute/path/to/app
```

- Use the smallest project or package root covering the requested UI. For a narrower request, replace the default scope sentence under **Project decisions** with exact routes or component paths and exclusions. Do not change a broader project preset to accommodate a single local exception.
- The helper writes TACTITLE.md and adds the read-before-edit rule to AGENTS.md. Preserve existing guidance. If an existing guide needs reconciliation, read it, merge compatible rules manually and retain local decisions. If the project uses another active instruction file, place the same pointer there according to its conventions. Respect explicit requests for a one-off preview without persistent files.
- Read the resulting guide before coding. Under **Project decisions**, record the actual shared component, theme and motion paths once known, using relative paths. Keep notes outside the generated markers. Do not store prompts, credentials or customer data.
- Verify the applicable instruction file links to the guide and the saved rules match the implemented preset. Update implementation and guide together when the user changes the design.

## Apply the reference

1. Open the returned light and dark URLs. Compare the preview and relevant **Gallery** components at the target size. The gallery is the reference for full components. Use the compact preview when matching its combined chart and order panel.
2. Read [integration.md](references/integration.md). Prefer existing project primitives. If exact implementation resources are missing, export the CSS, icons and motion module with preset.cjs and a fresh directory as the second argument. Use the host's component primitives and state management. Reuse the exported styles and animation functions directly wherever supported. For a different stack port the corresponding rules and keyframes from the bundled sources.
3. Match the relevant component structure, selectors, typography, artwork, density, charts and interactive states. Replace demo fixtures with the user's content. Keep unrelated navigation, actions, APIs and business logic intact. Do not ship Studio's chooser, sample data, demo scripts or an iframe as the user's app.
4. Verify the actual result beside the bundled reference. Check both themes and desktop and narrow layouts. Test relevant interactions, replay, timing and reduced motion. Correct mismatches before handoff. State what was compared, any deliberate adaptations and any unverified differences. Only claim exact parity for states actually matched.
