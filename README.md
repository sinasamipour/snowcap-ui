<div align="center">

# snowcap-ui

**Calm vertical snowfall & crisp pure-vector SVG snow caps for any UI button.**

**English** · [فارسی](README.fa.md) · [Live Demo](https://sinasamipour.github.io/snowcap-ui/)

[![License: MIT](https://img.shields.io/badge/License-MIT-white.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#features)
[![Gzip Size](https://img.shields.io/badge/gzip-~11_KB-blue.svg)](#features)

<br>

![snowcap-ui live demo preview](docs/preview.png)

</div>

---

## Features

- **Pure-vector inline SVG snow caps:** Razor-sharp at every zoom and Retina DPR — zero pixelated `ImageData`, zero drop shadows, zero tint bleed on hover states.
- **Exact `border-radius` fitting:** Reads each button's real floating-point width, height, and corner radius (`ResizeObserver` + font-load aware).
- **Unique & deterministic per button:** Golden-angle profile variation guarantees neighboring buttons never look cloned, while remaining 100% identical across page reloads.
- **Live physical accumulation:** Calm, windless 4-depth snowfall lands directly on buttons, relaxes via angle-of-repose smoothing, caps cleanly at a steady height, and stays undisturbed on hover/click.
- **AJAX & SPA ready:** Built-in `MutationObserver` auto-attaches caps to dynamically inserted buttons, and `destroy()` cleans up every listener, observer, canvas, and SVG node.
- **Performance first:** Zero dependencies, ~11 KB gzipped, pre-baked sprites, zero `ctx.save()`/`ctx.restore()` in the hot loop, dirty-flagged `getBoundingClientRect()`, and full loop halt (`0%` idle CPU) when paused or backgrounded.
- **Accessible by default:** Includes a WCAG 2.2.2 pause/play toggle button (with `localStorage` persistence) and respects `prefers-reduced-motion: reduce`.
- **Optional GSAP interop:** Automatically syncs with `gsap.ticker` and `ScrollSmoother` when present — works standalone with native `requestAnimationFrame` otherwise.

---

## Quick Start

### 1. HTML / CDN

Put the `<link>` and `<script>` tags inside your page's `<head>` (or right before `</body>`).  
Add `data-snowcap` to any button you want covered in snow — or replace `.btn-primary` in `targets` with your own button class.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sinasamipour/snowcap-ui@v1.0.0/dist/snowcap-ui.css">
<script src="https://cdn.jsdelivr.net/gh/sinasamipour/snowcap-ui@v1.0.0/dist/snowcap-ui.umd.js" defer></script>

<button class="btn-primary" data-snowcap>Get Started</button>

<script>
  window.addEventListener('DOMContentLoaded', () => {
    SnowcapUI.init({
      targets: '[data-snowcap], .btn-primary',
      exclude: '[role="dialog"], [data-snowcap-ignore]'
    });
  });
</script>
```

<details>
<summary>Try it in 30 seconds (complete copy-paste <code>test.html</code>)</summary>

Save the code below as `test.html` and double-click it to open in your browser:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>snowcap-ui demo</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sinasamipour/snowcap-ui@v1.0.0/dist/snowcap-ui.css">
  <script src="https://cdn.jsdelivr.net/gh/sinasamipour/snowcap-ui@v1.0.0/dist/snowcap-ui.umd.js" defer></script>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #141210;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .btn-primary {
      padding: 0.9rem 2rem;
      border: 0;
      border-radius: 1.25rem;
      background: #ff5e49;
      color: #141210;
      font-size: 1rem;
      font-weight: 700;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <button class="btn-primary" data-snowcap>Get Started</button>

  <script>
    window.addEventListener('DOMContentLoaded', () => {
      SnowcapUI.init({
        targets: '[data-snowcap], .btn-primary',
        exclude: '[role="dialog"], [data-snowcap-ignore]'
      });
    });
  </script>
</body>
</html>
```

</details>

### 2. npm / ESM

```bash
npm install github:sinasamipour/snowcap-ui
```

Full TypeScript declarations (`dist/snowcap-ui.d.ts`) are bundled out of the box for autocomplete and strict type-checking.

```js
import { createSnowcap } from 'snowcap-ui';
import 'snowcap-ui/style.css';

const snow = createSnowcap({
  targets: '[data-snowcap], .btn-primary',
  density: { mobile: 74, tablet: 108, desktop: 148 },
  snowColor: '#ffffff'
});
```

### 3. React / Next.js

```jsx
import { useEffect } from 'react';
import { createSnowcap } from 'snowcap-ui';
import 'snowcap-ui/style.css';

export function SnowLayer() {
  useEffect(() => {
    const snow = createSnowcap({ targets: '[data-snowcap]' });
    return () => snow.destroy();
  }, []);

  return null;
}
```

### 4. WordPress

Paste this snippet into your active/child theme's `functions.php` file (or into a snippet plugin such as **Code Snippets**). It loads straight from CDN — no file upload required.

```php
add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style(
		'snowcap-ui',
		'https://cdn.jsdelivr.net/gh/sinasamipour/snowcap-ui@v1.0.0/dist/snowcap-ui.css',
		array(),
		'1.0.0'
	);

	wp_enqueue_script(
		'snowcap-ui',
		'https://cdn.jsdelivr.net/gh/sinasamipour/snowcap-ui@v1.0.0/dist/snowcap-ui.umd.js',
		array(),
		'1.0.0',
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);

	wp_add_inline_script(
		'snowcap-ui',
		"window.addEventListener('DOMContentLoaded', function () { SnowcapUI.init({ targets: '[data-snowcap], .btn-primary' }); });"
	);
} );
```

> **Want to self-host?** Download `snowcap-ui.css` and `snowcap-ui.umd.js` from the [v1.0.0 Release](https://github.com/sinasamipour/snowcap-ui/releases/tag/v1.0.0), upload them to your theme's `/assets/` folder, and replace the CDN URLs with `get_template_directory_uri() . '/assets/...'`.

---

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `targets` | `string` | `'[data-snowcap], .snowcap-target'` | CSS selector for elements that receive SVG snow caps. |
| `exclude` | `string` | `'[role="dialog"], [data-snowcap-ignore]'` | Ancestor/element selector to skip (modals, drawers, opt-out buttons). |
| `density` | `number \| { mobile, tablet, desktop }` | `{ mobile: 74, tablet: 108, desktop: 148 }` | Falling snowflake count per breakpoint (`<640`, `<1024`, `>=1024`). |
| `maxHeight` | `number` | `15.8` | Maximum snow crest height above the button edge (px). |
| `maxDrape` | `number` | `4.2` | Maximum soft wave overlap onto the button's top bevel (px). Set `0` for flush edge. |
| `snowColor` | `string` | `'#ffffff'` | Hex fill color for falling sprites and vector button caps. |
| `zIndex` | `number` | `85` | CSS `z-index` for the full-viewport falling snow `<canvas>`. |
| `toggle` | `boolean \| string \| HTMLElement` | `true` | Auto-create toggle button (`true`), disable (`false`), or bind an existing element. |
| `togglePosition` | `'bottom-left' \| 'bottom-right'` | `'bottom-left'` | Corner placement for the auto-created toggle button. |
| `labels` | `{ pause: string, play: string }` | `{ pause: 'Pause snow', play: 'Resume snow' }` | Accessible `aria-label` and tooltip strings. |
| `storageKey` | `string \| null` | `'snowcap_ui_paused'` | `localStorage` key for persisting paused state (`null` disables persistence). |
| `respectReducedMotion` | `boolean` | `true` | Keeps static vector caps and disables continuous snowfall for `prefers-reduced-motion: reduce`. |
| `observeMutations` | `boolean` | `true` | Auto-detect dynamically added target buttons (AJAX / SPA). |
| `autoFadeIn` | `boolean` | `true` | Smoothly fade in the snowfall layer on load. |
| `canvas` | `string \| HTMLCanvasElement \| null` | `null` | Optionally reuse an existing `<canvas>` element. |

---

## Instance Methods

| Method | Description |
| --- | --- |
| `pause()` | Pauses snowfall, saves preference, and halts the animation loop (`0%` CPU). |
| `resume()` | Resumes snowfall and restarts the loop. |
| `toggle()` | Toggles between paused and running states. |
| `isPaused()` | Returns `true` if currently paused. |
| `refresh()` | Re-scans target elements and re-measures button dimensions. |
| `resetCaps()` | Resets all button snow caps back to their deterministic `t = 0` profile. |
| `setOptions(partial)` | Live-updates options (`density`, `snowColor`, `maxHeight`, `maxDrape`, `labels`, `targets`, `exclude`). |
| `destroy()` | Fully tears down timers, listeners, observers, SVG caps, and auto-created elements. |

---

## CSS Custom Properties

```css
:root {
  --snowcap-z-index: 85;
  --snowcap-toggle-z-index: 95;
  --snowcap-toggle-bg: #1c1917;
  --snowcap-toggle-bg-hover: #292524;
  --snowcap-toggle-border: #44403b;
  --snowcap-toggle-color: #d9d9d9;
  --snowcap-toggle-accent: #ffd9a0;
  --snowcap-toggle-radius: 0.75rem;
  --snowcap-tooltip-bg: #292524;
  --snowcap-tooltip-color: #d9d9d9;
  --snowcap-tooltip-border: rgba(255, 255, 255, 0.08);
  --snowcap-shadow: 0 10px 22px rgba(12, 10, 9, 0.28);
}
```

---

## Troubleshooting & Tips

- **Snow cap is clipped at the top of a button:** `snowcap-ui` sets `overflow: visible` on the target button itself, but if a parent container (such as a card, header, or carousel wrapper) has `overflow: hidden`, the cap above the button edge will be clipped. Change the wrapper to `overflow: visible` or add top padding (`padding-top: 26px`) inside the clipping container.
- **Light-background websites:** Pure `#ffffff` snow looks crisp on dark UIs and on saturated/colored buttons over light backgrounds. If falling snow is hard to see over a plain white page, try a subtle ice tint via `snowColor: '#e2e8f0'` or target colored accent buttons.
- **Excluding specific buttons or modals:** Add `data-snowcap-ignore` to any individual button or container (e.g. dialogs, dropdowns, sticky toolbars), or pass a custom selector via the `exclude` option.
- **TypeScript support:** `dist/snowcap-ui.d.ts` is included and mapped via `package.json` `types` and `exports`, so TypeScript/VS Code autocomplete works automatically with zero `@types/*` packages.

---

## Development

```bash
node scripts/build.mjs
```

## License

[MIT](LICENSE) © 2026 Sina Samipour
