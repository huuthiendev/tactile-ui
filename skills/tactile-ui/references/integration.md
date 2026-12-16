# Integrating a Studio preset

## Export and mount

Run from the skill directory with an absolute path to a fresh output directory. The helper writes four files and prints a JSON selection with the exact look, internal motion key, speed, CSS timing and two offline reference URLs. It refuses to replace an existing file.

```sh
node scripts/preset.cjs 'Groove + Cascade (1×)' /absolute/path/to/new-directory
```

Import `tactile.css` once. Keep `NOTICE.txt` with the assets. Use a stable outer scope and inner surface for the requested pages or widget. Substitute the returned motion and look. In particular **Fold** maps to `flip`. Toggle `dark` on the **outer** node with the host's theme. Keep the inner node in both modes. If the app already controls the outer node, bind the attributes there. Do not change the whole document to theme one section.

```html
<div data-tactile data-motion="cascade" class="dark">
  <div data-tactile-surface data-look="groove">
    <!-- Add the real page content here. -->
  </div>
</div>
```

The stylesheet uses native CSS nesting and `@scope`. Keep it out of CSS Modules name mangling. Use a direct port when the target cannot process scoped styles. Element rules are local to the scope. The bundled font faces use Studio's family names, so check for conflicting host font declarations. Keep dialogs and popovers under the same roots or mirror both roots at the portal. Use `icons.svg#i-download` with `<svg class="i" aria-hidden="true"><use href="…"/></svg>` on the same origin or inline the bundled symbol definitions once.

For existing components map the host's semantic tokens to `--bg`, `--card`, `--well`, `--raised`, `--fg`, `--dim`, `--line`, `--ink`, `--inv`, `--accent`, `--r`, `--control` and `--surface` **inside the surface**. Keep per-component fallback values, especially for Luma. The default styles live in [style.css](demo/style.css) and [gallery.css](demo/gallery.css). For other looks search [looks.css](demo/looks.css) for the selected `data-look` and shared `:is` rules. Preserve the state selectors, font weights, strokes and shapes. A palette change alone will miss most of the preset.

### Standalone HTML opened from disk

For a page opened via `file://`, external ES module imports and external SVG references can fail. Inline the **entire generated** `tactile.mjs` as the beginning of one `<script type="module">`. Append the component setup calls **inside the same script** after the module source. The named exports are already in scope. Inline the stylesheet and SVG symbol definitions too for a single-file delivery, and preserve the license notices. Use the actual helpers rather than recoding their timing. If the host already has a header or sidebar, keep its layout intact and place the two scope attributes on separate nested wrappers inside the requested region.

## Use the component that matches the task

Inspect the rendered component in the offline Gallery, including an expanded or selected state. Search for the named function or `tile('Name'` in the files below. These are verbatim source references assembled by Studio's build. Port the relevant DOM and event behavior into the host. Do not import the reference files as application modules.

| Surface | Source and details |
| --- | --- |
| Cards and controls | [app.js](demo/app.js), `tile`, `trackSelection`, [style.css](demo/style.css). The shell is `article.tile > .cap + .stage`. Use `.fluid` for responsive data cards. Keep `.primary`, `.export`, actual buttons, keyboard states, measured tabs and switches. |
| Tables and tree | [gallery.js](demo/gallery.js), `orders`, `fileTree`, `budget`, `foldRow`. Keep sorting, selection, filtering, export, pagination, connected tree guides and height animation. No colored bottom stripes on Premiere avatars or chart panels. Avoid changing width during pagination. |
| Chart series | [gallery.js](demo/gallery.js), `trend`, `donut`, `bars`, `radar`, `heatmap`. Preserve the decorative `.metric-art > i` as the first child of `.tile.trend`, behind the chart. Match legend colors and tooltip values to real data. |
| Forms and menus | [gallery.js](demo/gallery.js), Date picker, Multi-select, Star rating, Quantity stepper. [controls.js](demo/controls.js), `picker` for listbox, focus, arrow keys, Escape and positioning. Use real inputs and accessible buttons. |
| Widgets and input states | [app.js](demo/app.js), Card wallet, Activity rings, Now playing, Daily streak, Focus timer, Sliders, Boarding pass, Mood slider, File transfer, Quick settings, Like button, Slide to unlock. |
| Feedback | [feedback.js](demo/feedback.js) and the notice and toast rules in [gallery.css](demo/gallery.css). Keep Info, Success, Warning and Error distinct, with dismissal, undo where applicable, and focus and timer behavior. |
| Compact preview | [studio.js](demo/studio.js), `board`, `graph`, `replayBoard`, and [studio.css](demo/studio.css). Use the separate preview structure below. Keep `.sample`, `.s-panel`, `.revenue`, `.metric-art`, `.recent` and `.s-order` nesting. |

### Compact preview only

To match the chooser sample, keep the preview wrapper **inside** the scope. Put the look on the board, leaving the surrounding surface neutral. The extra wrapper preserves the compact button sizes and keeps Gallery backgrounds off the board. The Gallery structure above is appropriate for regular product components.

```html
<div data-tactile data-motion="cascade" class="dark">
  <div data-tactile-surface class="choosing">
    <div data-tactile-preview>
      <div class="board" data-look="groove" data-motion="cascade">
        <div class="sample"><!-- Actual revenue and recent order panels --></div>
      </div>
    </div>
  </div>
</div>
```

Use the selected look and internal motion ID. Keep the period switch, chart and order panel markup from `board()`. Use the host data and bind real controls. The selection labels and chooser controls stay in Studio.

The reference uses trusted fixture strings. Render user values as text with the host framework's escaping. Never interpolate untrusted labels or HTML into the reference string templates. Keep chart IDs unique on pages with multiple instances.

## Animation contract

Import named helpers from the exported `tactile.mjs` in browser code after mount. For SSR load it client-side. Bind once per mount, clean up on unmount and keep existing action handlers. These helpers already apply the preset and speed. Do not multiply durations twice.

- `enter(card, index)` reproduces Gallery card entrance. `replayStage(stage, delayMs)` replays a stage including Cascade children. Use `cascade(rows)` for the table's successive rows. Keep the original calls from [gallery.js](demo/gallery.js) for insertions and page changes.
- `anim(node, keyframes, baseMs, delayMs, easing)` runs [motion.js](demo/motion.js) with the selected mode. `pop(node)` is Studio's small scale response. The return value can be absent for Still or reduced motion. Set final layout and ARIA state independently. Cancel interrupted animations and measure current height during reversals. Table detail opening and closing use 335 and 245 ms with `cubic-bezier(.23,.82,.22,1)`.
- `trackSelection(group)` watches pressed buttons and moves the measured indicator in `.pick`, `.segments` and nav. Call the returned cleanup function on unmount. For a fixed-size widget use `observe.observe(card)` and `observe.unobserve(card)`. Fluid charts and tables lay out naturally.
- `revenueSeries(look, safeId, ys, width, height)` returns SVG content for at least two finite **y coordinates** in the viewBox. Pass the exported `look`, an application-generated SVG ID and trusted numeric geometry. `revealRevenue(group, look, anim, 920, 0)` animates the rendered group. Preserve empty and single-value states in the host. Groove uses one bar per actual data point. Studio's decorative compact graph alone interpolates.
- For a manual port use `--t` and `--tempo` equal to the returned tempo, `--curve` equal to the returned curve, and the internal motion key on `data-motion`. Preserve mode-specific keyframes and delay handling, including Fold perspective, Fade opacity, bounded Elastic easing and Cascade stagger. Motion selection overrides the visual style's defaults.

## Check fidelity

Compare the same state, width, device scale, font readiness and motion phase. Check root variables and component computed styles including radius, shadow, spacing, type, dimensions and pseudo-elements. Check hover in the middle of the transition and on release. For motion compare Web Animations keyframes, easing, delay and duration at the chosen speed, and confirm final state under reduced motion. Test keyboard focus, narrow widths, popovers, toggled states and expansion where present. Ensure surrounding UI remains unchanged. Use the bundled Studio only as the local reference.
