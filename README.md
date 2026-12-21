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

**1. Run this in your project for all supported agents.** Requires Node.js 20+ and Git access to this private repository.

```sh
npx skills add huuthiendev/tactile-ui --all
```

**2. [Open Studio](https://huuthiendev.github.io/tactile-ui-demo/)** and choose a style, motion and speed.

**3. Start a new chat** in your coding agent with your project open and paste the prompt from Studio.

```text
@tactile-ui Apply Orbit + Cascade (1×) to the current pages in light and dark modes.
```

Use your agent’s skill syntax if needed. In Codex, try `$tactile-ui` if `@` opens the file picker.

## Keep the style across sessions

Tactile UI saves your choices in `TACTITLE.md` and links it from `AGENTS.md`. Keep both files in your project so future changes follow the same design.

Run `@tactile-ui audit` to check your UI against the saved design. If it finds differences, it shows them and asks for approval before changing anything.
