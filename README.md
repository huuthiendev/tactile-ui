# Tactile Style Studio

Choose a look and motion, compare them on live components, then copy a project prompt into your coding agent. The demo runs locally in a single HTML file with embedded fonts and icons.

## Try it

Download [index.html](index.html) from the repository and open the downloaded file in a modern browser. No account, API key or installed agent skill is needed to run the file.

1. Choose a style, motion, speed and light or dark theme.
2. Select **Compare** to pin the first preview while you try a different combination. The time range, alert switch and order rows update together.
3. Click **Copy prompt** to restyle the current screen. For a different task, open **View prompt**, choose **Restyle UI**, **Build new** or **Motion only**, add an optional brief and copy the result.
4. Paste the text into your coding agent with the intended project open. The prompt includes concrete design and motion instructions.
5. Select **Gallery** to see the combination on 26 demos. Use the style button in the header to edit it again.

Motion only preserves the current visuals. Still disables decorative motion. System reduced-motion preferences take precedence in the preview.

## Privacy and sharing

The demo generates prompts in the browser. Project instructions are included in the text you copy and excluded from the preset link. The link contains only style, motion, speed and theme. Opening the file directly gives you a preset fragment to append to another copy of the file. Localhost links require the local server.

## Development

The editable source is in `src/`. The generated `index.html` at the repository root includes the Inter and Lucide license notices. Rebuild it after editing the source.

```sh
npm ci
npm run build
npm test
```

The browser tests use installed Chrome by default. Set `BROWSER_CHANNEL=chromium` to use a Playwright Chromium installation. To check links locally, run `python3 -m http.server 50841 --bind 127.0.0.1` from this folder and open http://127.0.0.1:50841/.
