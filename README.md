<h1 align="center">Tactile UI</h1>

<p align="center">
  Pick a style and motion in Studio. Give your coding agent one prompt to use them across your project.
</p>

<p align="center">
  <a href="https://huuthiendev.github.io/tactile-ui-demo/"><strong>Open Studio ↗</strong></a>
  &nbsp; · &nbsp;
  <a href="#quick-start">Quick start</a>
  &nbsp; · &nbsp;
  <a href="examples/Forma.html">Dashboard example</a>
</p>

[![Studio showing Orbit and Cascade in dark mode with a revenue chart and recent orders](docs/studio.png)](https://huuthiendev.github.io/tactile-ui-demo/#style=orbit&motion=cascade&speed=1&theme=dark)

<p align="center">10 visual styles &nbsp; · &nbsp; 8 motion presets &nbsp; · &nbsp; 26 interactive demos</p>

## Quick start

**1. Install the skill in Codex.** With Node.js installed and access to this repository, run these commands in a terminal.

```sh
git clone --branch feat/short-prompts https://github.com/huuthiendev/tactile-ui.git
mkdir -p ~/.codex/skills
cp -R tactile-ui/skills/tactile-ui ~/.codex/skills/
```

**2. [Open Studio](https://huuthiendev.github.io/tactile-ui-demo/).** Choose a style, motion and speed. Try **Compare** to see two combinations together, or open **Gallery** to test tables, charts, forms and feedback.

**3. Copy the prompt** below Motion and paste it into your agent with your project open. Here’s the prompt for the preview above.

```text
@tactile-ui Apply Orbit + Cascade (1×) to the current pages in light and dark modes.
```

In Codex, type `$tactile-ui` to select the skill if `@` opens the file picker. The preview theme only changes what you see in Studio. The prompt always includes both themes.

## Keep the style across sessions

The [skill](skills/tactile-ui/SKILL.md) saves your palette, typography, spacing, borders and animation settings in **`TACTITLE.md`**. It links that guide from **`AGENTS.md`** so agents that read the project instructions can follow your choices on later requests.

Keep both files in your project. Add exceptions under **Project decisions** so they survive preset changes.

Ask for `@tactile-ui audit` to check the current page or `@tactile-ui fix` to correct drift. The skill inspects the app’s existing theme and components first. Its [browser audit](skills/tactile-ui/references/audit.md) uses Playwright and Chrome to discover components and compare rendered styles, safe interactions and animations with Studio in both themes. Unmapped components still need review.

<details>
<summary><strong>Enable automatic checks in Codex</strong></summary>

After installing the skill, run this once on macOS or Linux with Node.js 20+ and Chrome.

```sh
home="${CODEX_HOME:-$HOME/.codex}"
npm install --prefix "$home/tactile-ui-runtime" --ignore-scripts --save-exact playwright@1.66.0
node "$home/skills/tactile-ui/scripts/install-hooks.cjs" install
```

Review the three commands ending in `# tactile-ui:codex:v1` in **Settings → Hooks** or `/hooks`. Start a new chat inside a project with `TACTITLE.md`. Try “Add a reset button to the order filters.”

- **Prompt** · Codex gets the nearest guide up to the Git root. Projects without one stay quiet.
- **Edit** · After a patch or shell command, the hook checks changed UI files for new literal values that may conflict with the preset.
- **Finish** · With a current local HTML build, the hook discovers and exercises controls in both themes. [Selector overrides](skills/tactile-ui/references/audit.md) are optional. It can ask for one correction pass. The agent handles builds and any live server checks.

The browser uses a separate Playwright install. Manual guides, unmapped states and dynamic styles need direct review. To uninstall only these handlers, run `node "$home/skills/tactile-ui/scripts/install-hooks.cjs" remove` in the same shell.

</details>

<details>
<summary><strong>Generate the guide without changing the UI</strong></summary>

From the repository root, point the command at an existing app directory.

```sh
node skills/tactile-ui/scripts/guide.cjs 'Orbit + Cascade (1×)' /absolute/path/to/app
```

Only Node.js is required. The helper preserves notes outside the generated section and stops if someone edited that section by hand.

</details>

<details>
<summary><strong>Run Studio locally or contribute</strong></summary>

Open [index.html](index.html) locally to try Studio offline. The [Forma dashboard](examples/Forma.html) shows Luma with Cascade and sample data. Download the HTML files before opening them.

To edit Studio, change [src/](src/) and rebuild the standalone page and preset catalog.

```sh
npm ci
npm run build
npm test
```

The build and browser tests use installed Chrome by default. Set `BROWSER_CHANNEL=chromium` to use an installed Playwright Chromium browser.

</details>
