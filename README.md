# Tactile Style Studio

Choose a look and motion, compare them on live components, then copy a project prompt into your coding agent. The demo runs locally in a single HTML file with embedded fonts and icons.

## Try it

Download [index.html](index.html) from the repository and open the downloaded file in a modern browser. No account, API key or installed agent skill is needed to run the file.

1. Choose a style, motion, speed and light or dark theme.
2. Select **Compare** to pin the first preview while you try a different combination. The time range, alert switch and order rows update together.
3. Read the live prompt below **Motion** and click **Copy**. To personalize it, open **Edit prompt**, choose **Restyle UI** or **Build new**, and add an optional brief. The gallery offers the same choices under **View prompt**.
4. Paste the `@tactile-ui` command into your coding agent with the intended project open. The agent needs access to the skill to interpret the preset names. Every prompt requests both light and dark modes. Switching the preview theme only changes what you see.
5. Select **Gallery** to see the combination on 26 demos. Use the style button in the header to edit it again.

Still disables decorative motion. System reduced-motion preferences take precedence in the preview.

## Tactile UI skill

[skills/tactile-ui](skills/tactile-ui/SKILL.md) is self-contained. Install the whole folder in your agent's skills directory. Codex can use `$tactile-ui Apply Luma + Cascade (1×) to the current pages in light and dark modes.` The skill also understands Studio's `@tactile-ui` text. Use the native skill picker if your agent treats @ as a file mention.

### Persistent project design

On first application, the skill creates `TACTITLE.md` in the target app and links it from `AGENTS.md`. Future UI requests inherit the saved visual and motion rules in agents that follow those instructions. Record project-specific components, scope and exceptions under **Project decisions**. Keep both files in the target project.

To generate only the guide and instruction link, run this from the Studio checkout with your app directory.

```sh
node skills/tactile-ui/scripts/guide.cjs 'Orbit + Cascade (1×)' /absolute/path/to/app
```

Reapplying a preset updates the generated section and preserves notes outside it. If the guide has manual edits inside the generated section or is independently maintained, reconcile those changes manually.

The guide generator uses Node.js without npm dependencies. It writes only the project guide and its instruction link. To upgrade, replace the previous skill folder with the current folder so obsolete files are removed.

The build uses Playwright with installed Chrome to measure component typography, sizes and radii for the guide. Set `BROWSER_CHANNEL=chromium` to use Playwright Chromium. Generating a project guide from the installed skill only needs Node.js.

After changing Studio in `src/`, run `npm run build` to regenerate the standalone site and the skill’s preset catalog. Run `npm test` to check the site, short prompts and saved guides.

## Dashboard example

Download [Forma](examples/Forma.html) and open it locally to try Luma with Cascade at 1×. Use Replay to watch the charts and order rows animate. The dashboard uses sample store data and works offline in both themes.

## Visual styles

Studio includes ten styles. Luma, Aura and Pop are the three original presets.

**Halo** centers the revenue figure above a soft blue curve. **Premiere** uses red light streaks, numbered rows and an angular line chart. **Groove** uses record artwork, patterned avatars and staggered revenue bars. These treatments follow the selected motion and speed, including Still and reduced motion.

| Preset | Visual direction |
| --- | --- |
| Atrium | Pale blue, peach and butter surfaces, light display type and orange actions |
| Float | Cool white surfaces, cyan capsules and layered payment cards |
| Orbit | Glass panels, a mint horizon and luminous highlights |
| Strata | Architectural photos, graphite, square citrus controls and fine rules |

The preview and gallery use the same theme definitions in [src/looks.css](src/looks.css). Luma keeps the original component defaults. The other styles define surface colors, control shapes, data series and feedback colors at each preview board or the gallery root. Update these together when adding a preset. Run the visual checks in [tests/looks.cjs](tests/looks.cjs) with `npm test`.

## Privacy and sharing

The demo generates prompts in the browser. Project instructions are included in the text you copy and excluded from the preset link. The link contains only style, motion, speed and theme. Opening the file directly gives you a preset fragment to append to another copy of the file. Localhost links require the local server.

## Development

The editable source is in `src/`. The generated `index.html` at the repository root includes the Inter, Manrope, Outfit and Lucide license notices. Rebuild it after editing the source.

```sh
npm ci
npm run build
npm test
```

The browser tests use installed Chrome by default. Set `BROWSER_CHANNEL=chromium` to use a Playwright Chromium installation. To check links locally, run `python3 -m http.server 50841 --bind 127.0.0.1` from this folder and open http://127.0.0.1:50841/.
