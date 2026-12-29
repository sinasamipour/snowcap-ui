/**
 * snowcap-ui v1.0.0
 * TypeScript declarations
 * MIT License — https://github.com/sinasamipour/snowcap-ui
 */

export interface SnowcapDensityBreakpoints {
  /** Falling snowflake count on screens `< 640px`. */
  mobile?: number;
  /** Falling snowflake count on screens `< 1024px`. */
  tablet?: number;
  /** Falling snowflake count on screens `>= 1024px`. */
  desktop?: number;
}

export interface SnowcapLabels {
  /** Accessible `aria-label` and tooltip text while snow is running. */
  pause?: string;
  /** Accessible `aria-label` and tooltip text while snow is paused. */
  play?: string;
}

export interface SnowcapOptions {
  /** CSS selector for elements that receive inline SVG snow caps. Defaults to `'[data-snowcap], .snowcap-target'`. */
  targets?: string;
  /** Ancestor or element selector to skip (modals, drawers, opt-out controls). Defaults to `'[role="dialog"], [data-snowcap-ignore]'`. */
  exclude?: string;
  /** Falling snowflake count as a fixed number or responsive breakpoints. */
  density?: number | SnowcapDensityBreakpoints;
  /** Maximum snow crest height above the button's top edge (px). Defaults to `15.8`. */
  maxHeight?: number;
  /** Maximum soft wave overlap onto the button's top bevel (px). Set `0` for flush edge. Defaults to `4.2`. */
  maxDrape?: number;
  /** Hex fill color for falling sprites and vector button snow caps. Defaults to `'#ffffff'`. */
  snowColor?: string;
  /** CSS `z-index` for the full-viewport falling snow `<canvas>`. Defaults to `85`. */
  zIndex?: number;
  /** Auto-create toggle button (`true`), disable (`false`), or bind an existing selector/element. Defaults to `true`. */
  toggle?: boolean | string | HTMLElement;
  /** Corner placement for the auto-created pause/play toggle button. Defaults to `'bottom-left'`. */
  togglePosition?: 'bottom-left' | 'bottom-right';
  /** Accessible `aria-label` and tooltip strings for the toggle button. */
  labels?: SnowcapLabels;
  /** `localStorage` key for persisting paused state (`null` disables persistence). Defaults to `'snowcap_ui_paused'`. */
  storageKey?: string | null;
  /** Keeps static vector caps and disables continuous snowfall for `prefers-reduced-motion: reduce`. Defaults to `true`. */
  respectReducedMotion?: boolean;
  /** Auto-detect dynamically added target buttons via `MutationObserver` (AJAX / SPA). Defaults to `true`. */
  observeMutations?: boolean;
  /** Smoothly fade in the snowfall layer on load. Defaults to `true`. */
  autoFadeIn?: boolean;
  /** Optionally reuse an existing `<canvas>` selector or element. Defaults to `null`. */
  canvas?: string | HTMLCanvasElement | null;
}

export interface SnowcapInstance {
  /** Pauses snowfall, saves preference, and halts the animation loop (`0%` idle CPU). */
  pause(): void;
  /** Resumes snowfall and restarts the animation loop. */
  resume(): void;
  /** Toggles between paused and running states. */
  toggle(): void;
  /** Returns `true` if snowfall is currently paused. */
  isPaused(): boolean;
  /** Re-scans target elements and re-measures button dimensions. */
  refresh(): void;
  /** Resets all button snow caps back to their deterministic `t = 0` profile. */
  resetCaps(): void;
  /** Live-updates one or more configuration options. */
  setOptions(partial: Partial<SnowcapOptions>): void;
  /** Fully tears down timers, listeners, observers, SVG caps, and auto-created elements. */
  destroy(): void;
}

export const version: string;

export function createSnowcap(options?: SnowcapOptions): SnowcapInstance;
export function init(options?: SnowcapOptions): SnowcapInstance;

export interface SnowcapUIStatic {
  init: typeof init;
  createSnowcap: typeof createSnowcap;
  version: string;
}

declare const SnowcapUI: SnowcapUIStatic;
export default SnowcapUI;

declare global {
  interface Window {
    SnowcapUI?: SnowcapUIStatic;
  }
}
