## {{preset}}

{{direction}}

Apply this design to every new or changed UI component in scope, including nested controls, charts, menus, dialogs, empty states and content rendered in portals. Keep unrelated surfaces unchanged. Project decisions below refine these defaults.

### Before writing code

1. Read the project decisions and inspect the nearest existing component, theme definitions and motion conventions. Reuse the project's framework, shared primitives and public APIs.
2. Identify the closest pattern for each new component. Compose existing controls first. For a missing pattern, use the same typography, surface hierarchy, spacing, interaction states and motion. Add a reusable variant when the distinction has a semantic purpose.
3. Resolve any conflict with the requested change before replacing a shared style. A request for one component does not change the project preset.

### Visual system

Use **{{font}}** with a sans-serif fallback. Start with 14px body text, {{heading}} for data card headings and 12–13px metadata. Use tabular numerals for changing values. Follow the existing type scale and control sizes where the project already implements this preset.

Use a 20px grid gap and 25px horizontal inset on data cards. At 980px and below reduce the gap to 16px. At 680px and below stack cards with 16px horizontal insets. Use 8px between a heading icon and its label and 10px between adjacent toolbar controls.

Use the project theme variables in components. The values below initialize shared tokens or help check an existing mapping. Keep per-component overrides in the shared theme.

| Role | Token | Light | Dark |
| --- | --- | --- | --- |
{{tokens}}

{{geometry}} Use the shared panel shadow or outline. Light uses `{{surface}}` and dark uses `{{night}}`.

Group controls on recessed surfaces. Use raised surfaces for selected segments and floating content. Reserve the primary action color for priority actions. Pair status colors with text or icons. Avoid decorative bottom stripes, unrelated gradients and default library colors.

### Component measurements

Use these desktop values on matching roles, including text inside controls. Load the selected typeface with the listed weights. Inherit it explicitly on inputs, menus, buttons and dialogs. Set text colors on animated containers so switching themes cannot leave intermediate colors behind.

| Role | Font | Weight | Tracking | Height | Corner radius |
| --- | --- | --- | --- | --- | --- |
{{dimensions}}

{{details}} {{states}}

Use these measured interaction states on the matching controls. They override general hover rules.

{{controls}}

Check each visible element against its role in both themes, including text, icons, data marks, borders, fills, shadows and focus rings. Check the selected, hover, pressed, disabled, empty, error and expanded states separately. Preserve accessible contrast. Use the search measurements on the field container and inherit its type on the input. {{layout}} For a five-row table use 16px before the pager (14px after a collapsed table with 2px of bottom border space), 10px cell insets, 4px transparent row separation within the measured height and a single continuous surface for an open row. Use 12px horizontal inset on filters and 15px on primary actions. Compare computed values and animation keyframes with the guide in a browser when available. During implementation, correct mismatches within the requested scope.

### Component rules

- **Dashboard layout** — Center content at 92% up to 1140px. Use a twelve-column grid with eight and four columns for the charts, equal widths below 981px, and one column below 681px. Data cards start at 352px high. Reserve 61px above the content and 22px below, with headings starting at 25px from the left. On phones use 55px above and 18px below.
- **Chart controls** — Use a segmented period picker with 3px inset, 2px gap and a sliding selection. Avoid native dropdown styling. Draw the plot 161px tall (151px on phones), with 11px secondary axis labels, dashed grid lines, a fading area fill, and a persistent inspection marker. The donut uses a 174px square, a 180-unit viewBox, radius 71, stroke 26, one percentage point between slices and a two-column interactive legend. Keep the selected slice at stroke 33 and dim the others to .3.
- **Surface hierarchy** — Use canvas, panel, recessed field, raised selection and overlay roles consistently. Give secondary controls and popups a 1px line-colored outline. Use the action and on-action pair for primary controls. Derive hover and status backgrounds from the corresponding foreground at 6% and 10%. Never style controls by sibling position.
- **Orders** — Place search and status controls in a separate row below the heading with 16px before the table. Use 10px horizontal cell padding, a 4px transparent gap above each row, rounded outside edges only, and no visible row divider. Pair status text with a dot and 4px by 9px padding. Collapse lower priority columns on phones and expose their values in the expanded detail. Keep selection, identity and amount visible.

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

For a standalone audit, keep the project read-only. Report confirmed differences first and wait for explicit approval before making any changes. If none are found, report coverage without asking for approval. Recheck only approved corrections and report remaining differences.

The following steps apply to implementation and approved corrections.

Read the project decisions for the active theme provider, shared components, optional selector overrides and test commands. Reuse those paths. When the tactile-ui skill is available, follow its references/audit.md and run scripts/audit.cjs against each affected running route with --url. Reuse or start the local development server first. Use current built HTML only as a fallback and disclose it. Start with automatic discovery. Add selector overrides only for missing or misidentified roles. Fix drift at the owning token or component and repeat the audit. Report unmapped roles and intentional exceptions separately.

Compare the changed component beside its closest existing pattern in light and dark, narrow and wide layouts. Try keyboard and pointer states, rapid reversal, long labels, empty data and reduced motion where relevant. Fix layout shifts, clipped content, inconsistent type and motion. Report any unverified behavior. Record reusable decisions and approved exceptions outside the generated section.
