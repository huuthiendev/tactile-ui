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

The helper needs Node.js and no npm dependencies. It prints the light and dark reference URLs. An optional second argument exports the scoped stylesheet, browser module, icons and license notices to a fresh directory.

```sh
node skills/tactile-ui/scripts/preset.cjs 'Luma + Cascade (1×)'
```

Run `npm run build` after changing Studio to refresh the packaged demo and source references. Edit the original files under `src/`. Refresh any separate installed copy after rebuilding. Run `npm test` to check the demo, commands, component styles and animations.

## Dashboard example

Download [Forma](examples/Forma.html) and open it locally to try Luma with Cascade at 1×. Use Replay to watch the charts and order rows animate. The dashboard uses sample store data and works offline in both themes.

[Watch Studio and Forma side by side](examples/Studio-vs-Forma.mp4)

## Visual styles

Studio includes ten styles. Luma, Aura and Pop are the three original presets.

**Halo** centers the revenue figure above a soft blue curve. **Premiere** uses red light streaks, numbered rows and an angular line chart. **Groove** uses record artwork, patterned avatars and staggered revenue bars. These treatments follow the selected motion and speed, including Still and reduced motion.

Four presets take inspiration from the supplied references.

| Preset | Visual direction | Reference |
| --- | --- | --- |
| Atrium | Pale blue, peach and butter surfaces, light display type and orange actions | [Vertex](https://dribbble.com/shots/27357269-Real-Estate-Website-Design-Vertex) |
| Float | Cool white surfaces, cyan capsules and layered payment cards | [Payr](https://dribbble.com/shots/27168202-Payr-Rent-Payment-Website) |
| Orbit | Glass panels, a mint horizon and luminous highlights | [Zypto](https://dribbble.com/shots/26406310-Zypto-Crypto-Landing-page) |
| Strata | Architectural photos, graphite, square citrus controls and fine rules | [TRESTA](https://dribbble.com/shots/27526370-TRESTA-Luxury-Real-Estate-Website-Design-Website-redesign) |

Earlier links keep their motion, speed and theme. Editorial and Ember open Atrium, Blueprint opens Aura, Grove opens Orbit and Signal opens Strata. Alloy links open Luma and Bloom links open Aura.

The build embeds the [apartment facade](https://images.unsplash.com/photo-1545324418-cc1a3fa10c00) and [poolside house](https://images.unsplash.com/photo-1613490493576-7fde63acd811) from Unsplash. No network connection is needed to view the gallery.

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
