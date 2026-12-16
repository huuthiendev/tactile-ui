## {{preset}}

{{direction}}

Apply this design to every new or changed UI component in scope, including nested controls, charts, menus, dialogs, empty states and content rendered in portals. Keep unrelated surfaces unchanged. Project decisions below refine these defaults.

### Before writing code

1. Read the project decisions and inspect the nearest existing component, theme definitions and motion helpers. Reuse the project's framework, shared primitives and public APIs.
2. Identify the closest pattern for each new component. Compose existing controls first. For a missing pattern, use the same typography, surface hierarchy, spacing, interaction states and motion. Add a reusable variant when the distinction has a semantic purpose.
3. Resolve any conflict with the requested change before replacing a shared style. A request for one component does not change the project preset.

### Visual system

Use **{{font}}** with a sans-serif fallback. Start with 14px body text, 15px medium card headings and 12–13px metadata. Use tabular numerals for changing values. Follow the existing type scale and control sizes where the project already implements this preset.

Use the project theme variables in components. The values below initialize shared tokens or help check an existing mapping. Keep per-component overrides in the shared theme.

| Role | Token | Light | Dark |
| --- | --- | --- | --- |
{{tokens}}

{{geometry}} Use the shared panel shadow or outline. Light uses `{{surface}}` and dark uses `{{night}}`.

Group controls on recessed surfaces. Use raised surfaces for selected segments and floating content. Reserve the primary action color for priority actions. Pair status colors with text or icons. Avoid decorative bottom stripes, unrelated gradients and default library colors.

### Component rules

- **Buttons and fields** — Align adjacent controls, icons and labels. Use a 38px toolbar control as the baseline. Keep hover, pressed, focus-visible, disabled and loading states the same size. Use a visible keyboard focus ring.
- **Menus and selection** — Match the trigger and popup to the surrounding theme. Keep 20px checkboxes and comfortable label targets. Support arrow keys, Enter, Escape and focus return. Move the selected tab indicator to measured bounds.
- **Tables and trees** — Align numbers right, keep headers and rows aligned, and stabilize column widths during pagination. Use a single continuous expanded surface with no internal divider. Connect child rows with tree guides. Preserve selection and keyboard behavior.
- **Charts** — {{chart}} Keep labels, legend, tooltip and plotted values consistent. Use the same series colors across views. Support keyboard inspection, empty data and a single point.
- **Dialogs and feedback** — Carry both theme and motion settings through portals. Restore focus on close. Distinguish info, success, warning and error, including accessible announcements.
- **New patterns** — For example, build a date-range filter from the existing field, menu and selection patterns. Reuse their spacing, focus treatment, dismissal and motion.

### Motion

{{motion}}

Respect reduced motion immediately. Preserve final layout, visibility and accessibility state without animation. On interruption, continue from the painted value. Clean up observers and animations on unmount. Avoid replay on unrelated renders.

### Verify before finishing

Compare the changed component beside its closest existing pattern in light and dark, narrow and wide layouts. Try keyboard and pointer states, rapid reversal, long labels, empty data and reduced motion where relevant. Fix layout shifts, clipped content, inconsistent type and motion. Report any unverified behavior. Record reusable decisions and approved exceptions outside the generated section.
