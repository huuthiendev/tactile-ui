# Browser verification

For a standalone audit, follow the [approval workflow](../SKILL.md#audit). Keep the project read-only, including its guide and selector maps. Use a disposable copy for any build or setup. Only apply the editing steps below during authorized implementation or after approval.

Use the actual local application route with safe test data first. Keep the guide in the app root. Use the project's Playwright package and installed Chrome or set BROWSER_CHANNEL=chromium for Playwright Chromium. If needed use an isolated temporary directory with Playwright as the working directory. No browser dependency is needed for guide generation.

Reuse or start the project server. Run from the installed skill with the actual local route.

```sh
node scripts/audit.cjs /absolute/path/to/app --url http://localhost:5173/dashboard
```

The live URL comes from --url, TACTILE_AUDIT_URL or the mapping's url in that order. Use only trusted local test apps. The runner uses fresh sessions, blocks WebSockets, redirects, other origins and non-GET/HEAD requests and reports blocked HTTP requests. Set ready to a visible selector for async data. Check skipped or blocked flows separately. A refused connection falls back to HTML with a warning. HTTP errors and test failures stay visible. Verify the fallback is current and represents the intended screen.

Only if no server is available, omit the URL. The offline runner reads the generated TACTITLE.md and searches dist, build, out and the app root for index.html. It uses an isolated offline browser with local assets and disposable state. It checks the rendered page using HTML semantics, accessible labels, ARIA state, layout and common classes. No selector map is required. Use safe sample data. Avoid real transactions, submissions and destructive tasks.

Each report lists discovered roles, overrides, exercised interactions, checks, errors and skips. Inspect the discovered roles for false matches. In both themes it checks desktop measurements and mobile overflow. Supported controls get state checks such as hover, press, keyboard focus, checkbox selection, menu spacing and dismissal, tab selection, sortable headers with aria-sort, expandable details, pagination, preview dialogs and sample notifications. For actions such as Export, the browser forces the CSS pressed state without clicking. It samples animation frames for width changes and transient overflow. The desktop checks exercise representative controls. At 390px the automatic check covers document overflow. Verify mobile controls separately. It compares available motion with the selected Studio settings and checks reduced motion. Discovery uses up to 60 instances per role for visual comparisons and samples one target per interaction. An ancestor marked `data-audit-skip` excludes that subtree from discovery. Review missing and unfamiliar controls with the project's own browser tests.

Optional overrides in tactile.audit.json or tests/tactile.audit.json take precedence for individual roles. An explicit file can be supplied as the second argument. Keep overrides minimal and use real visible components. Example for a custom dashboard follows.

```json
{
  "file": "dist/index.html",
  "dark": "button[aria-label='Dark mode']",
  "roles": {
    "Panel": ".orders, .traffic",
    "Trend": ".revenue",
    "Card heading": "article > h2",
    "Heading": ".orders h2, .traffic h2",
    "Trend heading": ".revenue h2",
    "Revenue value": ".revenue strong",
    "Period": ".period",
    "Period button": ".period button",
    "Plot": ".plot",
    "Axis": ".dates",
    "Ring": ".ring",
    "Donut value": ".ring strong",
    "Legend": ".legend",
    "Primary action": ".toolbar .primary",
    "Filter": ".filter-trigger",
    "Search": ".search-field",
    "Checkbox": "thead input[type=checkbox]",
    "Header edge": "th:first-child",
    "Body cell": "tr.order td.product",
    "Avatar": ".avatar",
    "Status": ".tag",
    "Paid": ".tag.paid",
    "Page button": ".pager button:not([aria-current])",
    "Selected page": ".pager [aria-current]"
  },
  "replay": "button.replay",
  "motion": {
    "stages": ".stage",
    "curve": ".plot g",
    "marker": ".marker",
    "arcs": ".ring circle",
    "rows": "tr.order"
  }
}
```

- Use `url` instead of `file` for a localhost server. Both paths exercise the same interactions and motion checks. Each theme starts in a clean page emulating its OS preference. The runner recognizes common light and dark toggle labels. For a custom toggle with a light default give only the `dark` click selector. Use `light` for the reverse. Only target safe theme and replay buttons.
- Map Panel to the outer card. Mapping Panel, Search and Header edge together also checks the desktop toolbar offset and table gap against Studio. Include Card heading to check its height. Map Search to the field wrapper, Body cell to normal text, Checkbox to an unchecked control and Period button to the unselected state. Use Card heading for type and Heading or Trend heading for color. Additional roles are Menu, Alert, Dialog and Toast. For overlays or custom setup call `await require('/absolute/path/to/scripts/audit.cjs').audit(page, appDir, {theme:'dark',roles:{Dialog:'dialog[open]'}}, true)` from a Playwright test after opening the state. The last flag denotes reduced motion. Assert the returned errors array is empty.
- Motion samples cover Studio's revenue, donut and orders sequence at indices 0, 1 and 2. For Cascade, mapping stages plus both Trend and Panel automatically checks initial card duration, easing and stagger on fresh loads under normal and reduced motion. Keep the outer card selectors in document order. Map stages in that order to the animated inner containers, curve to the line and area group, arcs to four circles, rows to five data rows. Omit unrelated motion targets. For Halo and Groove check chart-specific motion separately. For other arrangements, transitions or screens without replay, omit replay and motion. Inspect actual effects with getAnimations(), getTiming() and getKeyframes() against the saved rules during the real interaction. Do not add a replay button solely to test.
- Exit 1 means mismatches. Confirm each selector and expected value before reporting differences. Rerun after approved changes. A missing target is a failure. The audit checks desktop properties from Studio, document overflow at 390px and desktop, plus mapped replay effects in both motion preferences. It cannot judge unmapped content, overall composition, font availability or interaction quality. Count skipped roles explicitly. Review screenshots in both themes and test keyboard, focus, hover, selection, expansion, interruption and mobile states relevant to the change. If the runner is unavailable, do those checks with available browser tools and identify any remaining gaps.
- Save the mapping path and verification instructions under Project decisions. Keep the mapping independent of local absolute paths. Never include credentials, private URLs or user input.

## Automatic completion check

In Codex, install the optional handlers once with `node scripts/install-hooks.cjs install` from the installed skill. Review the three commands in Settings → Hooks. Run the same installer with `remove` to unregister them. The optional browser step uses Chrome and Playwright in `$CODEX_HOME/tactile-ui-runtime` (default `~/.codex/tactile-ui-runtime`).

Open Codex inside the guided directory or a descendant. The prompt hook takes a bounded snapshot of UI sources. The edit hook compares file times after patches and shell commands and flags new CSS literals for the selected palette, typeface, selected component sizes and motion. It skips dependencies, hidden folders, nested guides, generated directories, test folders, symlinks and large files. It cannot attribute concurrent edits or evaluate every CSS expression. Review findings against the scope in the guide.

For a generated guide, the completion hook looks for `tactile.audit.json` at the project root, then `tests/tactile.audit.json`, then a single matching JSON map in `tests/`. Without a map it uses automatic discovery. It requires a current HTML file within the project and loads its local assets in an offline browser. It never invokes a build command, connects to a dev server or imports project dependencies into the hook process. Projects with dev, start or serve scripts get a reminder to verify the running route instead of an automatic HTML check. Use the manual runner for server previews, ambiguous maps or skipped checks. A passing result covers only the sampled roles and states.
