/**
 * snowcap-ui v1.0.0 (UMD / Browser Bundle)
 * MIT License — https://github.com/sinasamipour/snowcap-ui
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SnowcapUI = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';
/**
 * snowcap-ui v1.0.0
 * Zero-dependency calm vertical snowfall + crisp pure-vector SVG snow caps
 * that fit any button's real border-radius and accumulate naturally.
 *
 * MIT License — https://github.com/sinasamipour/snowcap-ui
 */

const version = '1.0.0';

const SVG_NS = 'http://www.w3.org/2000/svg';
const PAD_TOP = 26;
const BIN_W = 3.5;
const OVERLAP = 0.5;
const SAMPLE_STEP = 5.5;
const PATH_UPDATE_MS = 50;
const GOLDEN_ANGLE = 2.399963229728653;

const DEFAULT_OPTIONS = {
	targets: '[data-snowcap], .snowcap-target',
	exclude: '[role="dialog"], [data-snowcap-ignore]',
	density: { mobile: 74, tablet: 108, desktop: 148 },
	maxHeight: 15.8,
	maxDrape: 4.2,
	snowColor: '#ffffff',
	zIndex: 85,
	toggle: true,
	togglePosition: 'bottom-left',
	labels: { pause: 'Pause snow', play: 'Resume snow' },
	storageKey: 'snowcap_ui_paused',
	respectReducedMotion: true,
	observeMutations: true,
	autoFadeIn: true,
	canvas: null
};

let defaultInstance = null;

function clamp(v, lo, hi) {
	return v < lo ? lo : (v > hi ? hi : v);
}

function smoothstep(e0, e1, x) {
	if (e1 <= e0) return x >= e1 ? 1 : 0;
	const t = clamp((x - e0) / (e1 - e0), 0, 1);
	return t * t * (3 - 2 * t);
}

function hashNoise(seed, i) {
	const n = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453123;
	return n - Math.floor(n);
}

function hexToRgb(color) {
	if (typeof color !== 'string') return { r: 255, g: 255, b: 255 };
	const clean = color.trim().replace(/^#/, '');
	if (/^[0-9a-f]{3}$/i.test(clean)) {
		return {
			r: parseInt(clean[0] + clean[0], 16),
			g: parseInt(clean[1] + clean[1], 16),
			b: parseInt(clean[2] + clean[2], 16)
		};
	}
	if (/^[0-9a-f]{6}$/i.test(clean)) {
		return {
			r: parseInt(clean.slice(0, 2), 16),
			g: parseInt(clean.slice(2, 4), 16),
			b: parseInt(clean.slice(4, 6), 16)
		};
	}
	return { r: 255, g: 255, b: 255 };
}

function rgba(rgb, alpha) {
	return 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', ' + alpha + ')';
}

function pillTopY(bx, w, rL, rR) {
	if (bx < 0 || bx > w) return Infinity;
	if (bx < rL && rL > 0) {
		const dx = rL - bx;
		return rL - Math.sqrt(Math.max(0, rL * rL - dx * dx));
	}
	if (bx > w - rR && rR > 0) {
		const dx = bx - (w - rR);
		return rR - Math.sqrt(Math.max(0, rR * rR - dx * dx));
	}
	return 0;
}

function pillSlope(bx, w, rL, rR) {
	if (bx < rL && rL > 0) {
		const dx = rL - bx;
		return -dx / Math.sqrt(Math.max(0.25, rL * rL - dx * dx));
	}
	if (bx > w - rR && rR > 0) {
		const dx = bx - (w - rR);
		return dx / Math.sqrt(Math.max(0.25, rR * rR - dx * dx));
	}
	return 0;
}

function fmt(n) {
	return n.toFixed(2);
}

function catmullRomCommands(pts, tension) {
	let d = '';
	const n = pts.length;
	for (let i = 0; i < n - 1; i++) {
		const p0 = pts[i > 0 ? i - 1 : i];
		const p1 = pts[i];
		const p2 = pts[i + 1];
		const p3 = pts[i + 2 < n ? i + 2 : i + 1];

		const c1x = p1.x + (p2.x - p0.x) * tension;
		const c1y = p1.y + (p2.y - p0.y) * tension;
		const c2x = p2.x - (p3.x - p1.x) * tension;
		const c2y = p2.y - (p3.y - p1.y) * tension;

		d += ' C ' + fmt(c1x) + ' ' + fmt(c1y) + ', ' + fmt(c2x) + ' ' + fmt(c2y) + ', ' + fmt(p2.x) + ' ' + fmt(p2.y);
	}
	return d;
}

function createButtonProfile(idx) {
	const id = idx + 1;
	const phi = id * GOLDEN_ANGLE;
	return {
		skew: (hashNoise(id, 1) - 0.5) * 0.48,
		heightScale: 0.86 + hashNoise(id, 2) * 0.22,
		f1: 2.1 + hashNoise(id, 3) * 1.55,
		f2: 4.4 + hashNoise(id, 4) * 1.85,
		f3: 6.8 + hashNoise(id, 5) * 2.0,
		p1: phi,
		p2: phi * 1.618 + 1.1,
		p3: phi * 2.236 + 2.4,
		drapeF1: 2.4 + hashNoise(id, 6) * 1.7,
		drapeF2: 5.0 + hashNoise(id, 7) * 1.9,
		drapeP1: phi * 1.31 + 0.7,
		drapeP2: phi * 2.07 + 1.9,
		drapeScale: 0.82 + hashNoise(id, 8) * 0.34
	};
}

function normalizeDensity(density) {
	if (typeof density === 'number' && Number.isFinite(density)) {
		const n = Math.max(0, Math.round(density));
		return {
			mobile: Math.round(n * 0.5),
			tablet: Math.round(n * 0.73),
			desktop: n
		};
	}
	const src = density && typeof density === 'object' ? density : DEFAULT_OPTIONS.density;
	return {
		mobile: typeof src.mobile === 'number' ? Math.max(0, Math.round(src.mobile)) : DEFAULT_OPTIONS.density.mobile,
		tablet: typeof src.tablet === 'number' ? Math.max(0, Math.round(src.tablet)) : DEFAULT_OPTIONS.density.tablet,
		desktop: typeof src.desktop === 'number' ? Math.max(0, Math.round(src.desktop)) : DEFAULT_OPTIONS.density.desktop
	};
}

function mergeOptions(base, override) {
	const next = Object.assign({}, base, override || {});
	next.density = normalizeDensity(override && 'density' in override ? override.density : base.density);
	next.labels = Object.assign({}, base.labels, (override && override.labels) || {});
	next.maxHeight = Math.max(4, Number(next.maxHeight) || DEFAULT_OPTIONS.maxHeight);
	next.maxDrape = Math.max(0, Number(next.maxDrape));
	if (!Number.isFinite(next.maxDrape)) next.maxDrape = DEFAULT_OPTIONS.maxDrape;
	return next;
}

function readScrollTop() {
	if (typeof window !== 'undefined' && window.ScrollSmoother && typeof window.ScrollSmoother.get === 'function') {
		const smoother = window.ScrollSmoother.get();
		if (smoother && typeof smoother.scrollTop === 'function') {
			return smoother.scrollTop();
		}
	}
	return typeof window !== 'undefined' ? (window.scrollY || 0) : 0;
}

function buildSprites(dpr, colorHex) {
	const rgb = hexToRgb(colorHex);

	function createSoftMistSprite(radius) {
		const pad = 2.5;
		const size = Math.ceil((radius + pad) * 2 * dpr);
		const c = document.createElement('canvas');
		c.width = size;
		c.height = size;
		const g = c.getContext('2d');
		const center = size / 2;
		const r = (radius + pad) * dpr;
		const grad = g.createRadialGradient(center, center, 0, center, center, r);
		grad.addColorStop(0, rgba(rgb, 0.92));
		grad.addColorStop(0.42, rgba(rgb, 0.52));
		grad.addColorStop(1, rgba(rgb, 0));
		g.fillStyle = grad;
		g.beginPath();
		g.arc(center, center, r, 0, Math.PI * 2);
		g.fill();
		return c;
	}

	function createClumpSprite(seed, radius) {
		const pad = 3.5;
		const size = Math.ceil((radius + pad) * 2 * dpr);
		const c = document.createElement('canvas');
		c.width = size;
		c.height = size;
		const g = c.getContext('2d');
		const cx = size / 2;
		const cy = size / 2;
		const baseR = radius * dpr;
		for (let k = 0; k < 4; k++) {
			const ang = (k / 4) * Math.PI * 2 + hashNoise(seed, k * 3.1) * 1.1;
			const dist = baseR * (0.14 + hashNoise(seed + 2.3, k * 5.7) * 0.28);
			const lr = baseR * (0.62 + hashNoise(seed + 7.1, k * 2.9) * 0.34);
			const lx = cx + Math.cos(ang) * dist;
			const ly = cy + Math.sin(ang) * dist;
			const grad = g.createRadialGradient(lx, ly, 0, lx, ly, lr);
			grad.addColorStop(0, rgba(rgb, 0.88));
			grad.addColorStop(0.52, rgba(rgb, 0.42));
			grad.addColorStop(1, rgba(rgb, 0));
			g.fillStyle = grad;
			g.beginPath();
			g.arc(lx, ly, lr, 0, Math.PI * 2);
			g.fill();
		}
		return c;
	}

	function createDendriteSprite(radius) {
		const pad = 3;
		const size = Math.ceil((radius + pad) * 2 * dpr);
		const c = document.createElement('canvas');
		c.width = size;
		c.height = size;
		const g = c.getContext('2d');
		const cx = size / 2;
		const cy = size / 2;
		const r = radius * dpr;

		const halo = g.createRadialGradient(cx, cy, 0, cx, cy, r * 1.35);
		halo.addColorStop(0, rgba(rgb, 0.72));
		halo.addColorStop(0.45, rgba(rgb, 0.28));
		halo.addColorStop(1, rgba(rgb, 0));
		g.fillStyle = halo;
		g.beginPath();
		g.arc(cx, cy, r * 1.35, 0, Math.PI * 2);
		g.fill();

		g.save();
		g.translate(cx, cy);
		g.strokeStyle = rgba(rgb, 0.62);
		g.lineCap = 'round';
		for (let k = 0; k < 6; k++) {
			g.save();
			g.rotate((k * Math.PI) / 3);
			g.lineWidth = Math.max(0.75, 0.55 * dpr);
			g.beginPath();
			g.moveTo(0, 0);
			g.lineTo(r * 0.92, 0);
			g.stroke();
			g.lineWidth = Math.max(0.55, 0.4 * dpr);
			g.beginPath();
			g.moveTo(r * 0.52, 0);
			g.lineTo(r * 0.76, -r * 0.22);
			g.moveTo(r * 0.52, 0);
			g.lineTo(r * 0.76, r * 0.22);
			g.stroke();
			g.restore();
		}
		g.restore();
		return c;
	}

	function createBokehSprite(radius) {
		const pad = 4;
		const size = Math.ceil((radius + pad) * 2 * dpr);
		const c = document.createElement('canvas');
		c.width = size;
		c.height = size;
		const g = c.getContext('2d');
		const cx = size / 2;
		const cy = size / 2;
		const r = (radius + pad) * dpr;
		const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
		grad.addColorStop(0, rgba(rgb, 0.48));
		grad.addColorStop(0.52, rgba(rgb, 0.40));
		grad.addColorStop(0.72, rgba(rgb, 0.32));
		grad.addColorStop(0.88, rgba(rgb, 0.10));
		grad.addColorStop(1, rgba(rgb, 0));
		g.fillStyle = grad;
		g.beginPath();
		g.arc(cx, cy, r, 0, Math.PI * 2);
		g.fill();
		return c;
	}

	return {
		bg: createSoftMistSprite(1.15),
		clumps: [
			createClumpSprite(1.3, 1.9),
			createClumpSprite(4.7, 2.2),
			createClumpSprite(9.1, 2.0)
		],
		dendrite: createDendriteSprite(3.1),
		bokeh: createBokehSprite(4.4),
		puff: createSoftMistSprite(1.4)
	};
}

function createToggleElement(opts) {
	const btn = document.createElement('button');
	btn.type = 'button';
	btn.className = 'snowcap-toggle' + (opts.togglePosition === 'bottom-right' ? ' snowcap-toggle--right' : '');
	btn.setAttribute('data-snowcap-toggle', '');
	btn.setAttribute('aria-label', opts.labels.pause);
	btn.setAttribute('data-tooltip', opts.labels.pause);
	btn.innerHTML =
		'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
		'<path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/>' +
		'<path d="m10 4 2 2 2-2M10 20l2-2 2 2M4 10l2 2-2 2M20 10l-2 2 2 2"/>' +
		'</svg>';
	return btn;
}

function createNoopInstance() {
	return {
		pause: function () {},
		resume: function () {},
		toggle: function () {},
		isPaused: function () { return true; },
		refresh: function () {},
		resetCaps: function () {},
		setOptions: function () {},
		destroy: function () {}
	};
}

function createSnowcap(userOptions) {
	if (typeof window === 'undefined' || typeof document === 'undefined') {
		return createNoopInstance();
	}

	let opts = mergeOptions(DEFAULT_OPTIONS, userOptions);
	const prefersReducedMotion = opts.respectReducedMotion &&
		window.matchMedia &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	const dpr = Math.min(window.devicePixelRatio || 1, 2);
	let destroyed = false;
	let vw = window.innerWidth;
	let vh = window.innerHeight;
	let lastTime = performance.now();
	let simTime = 0;
	let paused = false;
	let lastScrollY = readScrollTop();
	let pointerX = -9999;
	let pointerY = -9999;
	let pointerVx = 0;
	let pointerLastX = -9999;
	let pointerLastTime = 0;
	let tickerBound = false;
	let gsapTickerCb = null;
	let rafId = null;
	let capResizeObserver = null;
	let mutationObserver = null;
	let resizeTimer = null;
	let discoverTimer = null;
	let rectsDirty = true;
	let lastRectSyncTime = -1;

	if (opts.storageKey) {
		try {
			paused = window.localStorage.getItem(opts.storageKey) === '1';
		} catch (e) {
			paused = false;
		}
	}

	// Resolve or auto-create canvas
	let viewportCanvas = null;
	let createdCanvas = false;
	if (opts.canvas && typeof opts.canvas === 'string') {
		viewportCanvas = document.querySelector(opts.canvas);
	} else if (opts.canvas && opts.canvas.nodeType === 1) {
		viewportCanvas = opts.canvas;
	}
	if (!viewportCanvas) {
		viewportCanvas = document.createElement('canvas');
		viewportCanvas.className = 'snowcap-canvas';
		viewportCanvas.setAttribute('aria-hidden', 'true');
		document.body.appendChild(viewportCanvas);
		createdCanvas = true;
	}
	viewportCanvas.style.zIndex = String(opts.zIndex);

	const ctx = viewportCanvas.getContext('2d');
	if (!ctx) {
		if (createdCanvas && viewportCanvas.parentNode) {
			viewportCanvas.parentNode.removeChild(viewportCanvas);
		}
		return createNoopInstance();
	}

	// Resolve or auto-create accessible pause/play toggle
	let toggleBtn = null;
	let createdToggle = false;
	if (opts.toggle === true) {
		toggleBtn = createToggleElement(opts);
		document.body.appendChild(toggleBtn);
		createdToggle = true;
	} else if (typeof opts.toggle === 'string') {
		toggleBtn = document.querySelector(opts.toggle);
	} else if (opts.toggle && opts.toggle.nodeType === 1) {
		toggleBtn = opts.toggle;
	}

	let sprites = buildSprites(dpr, opts.snowColor);
	const flakes = [];
	const puffs = [];
	const caps = [];

	function resizeViewportCanvas() {
		vw = window.innerWidth;
		vh = window.innerHeight;
		viewportCanvas.width = Math.max(1, Math.floor(vw * dpr));
		viewportCanvas.height = Math.max(1, Math.floor(vh * dpr));
		viewportCanvas.style.width = vw + 'px';
		viewportCanvas.style.height = vh + 'px';
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	}

	function targetFlakeCount() {
		if (vw < 640) return opts.density.mobile;
		if (vw < 1024) return opts.density.tablet;
		return opts.density.desktop;
	}

	function makeFlake(randomPos) {
		const roll = Math.random();
		let layer = 'midFar';
		let size = 1.1 + Math.random() * 0.68;
		let vy = 21 + Math.random() * 15;
		let alpha = 0.42 + Math.random() * 0.26;
		let glideAmp = 4.5 + Math.random() * 5.5;
		let tumbleFreq = 0.44 + Math.random() * 0.42;
		let kind = 'clump';
		const clumpIdx = Math.floor(Math.random() * sprites.clumps.length);

		if (roll < 0.34) {
			layer = 'bg';
			size = 0.62 + Math.random() * 0.55;
			vy = 11 + Math.random() * 9;
			alpha = 0.18 + Math.random() * 0.16;
			glideAmp = 1.8 + Math.random() * 2.4;
			tumbleFreq = 0.28 + Math.random() * 0.28;
			kind = 'bg';
		} else if (roll < 0.64) {
			layer = 'midFar';
			size = 1.1 + Math.random() * 0.68;
			vy = 21 + Math.random() * 15;
			alpha = 0.42 + Math.random() * 0.26;
			glideAmp = 4.5 + Math.random() * 5.5;
			tumbleFreq = 0.44 + Math.random() * 0.42;
			kind = 'clump';
		} else if (roll < 0.88) {
			layer = 'midNear';
			size = 1.65 + Math.random() * 0.92;
			vy = 32 + Math.random() * 20;
			alpha = 0.66 + Math.random() * 0.26;
			glideAmp = 7.0 + Math.random() * 7.5;
			tumbleFreq = 0.58 + Math.random() * 0.5;
			kind = Math.random() < 0.24 ? 'dendrite' : 'clump';
		} else {
			layer = 'near';
			size = 3.0 + Math.random() * 2.2;
			vy = 50 + Math.random() * 30;
			alpha = 0.22 + Math.random() * 0.18;
			glideAmp = 8.5 + Math.random() * 9.0;
			tumbleFreq = 0.62 + Math.random() * 0.45;
			kind = 'bokeh';
		}

		return {
			layer: layer,
			kind: kind,
			clumpIdx: clumpIdx,
			x: Math.random() * vw,
			y: randomPos ? Math.random() * vh : -14 - Math.random() * 44,
			size: size,
			vy: vy,
			vxOffset: 0,
			alpha: alpha,
			spawnFade: randomPos ? 1 : 0,
			phase: Math.random() * Math.PI * 2,
			tumblePhase: Math.random() * Math.PI * 2,
			tumbleFreq: tumbleFreq,
			glideAmp: glideAmp,
			spin: Math.random() * Math.PI * 2,
			spinSpeed: (Math.random() - 0.5) * 0.85,
			glint: layer === 'midNear' && Math.random() < 0.22
		};
	}

	function syncFlakePopulation() {
		const desired = targetFlakeCount();
		while (flakes.length < desired) {
			flakes.push(makeFlake(true));
		}
		if (flakes.length > desired) {
			flakes.length = desired;
		}
	}

	function spawnPowderPuff(x, y, count, vxBias, intensity) {
		const scale = intensity || 1;
		for (let i = 0; i < count; i++) {
			if (puffs.length > 180) puffs.shift();
			puffs.push({
				x: x + (Math.random() - 0.5) * 3,
				y: y,
				vx: (Math.random() - 0.5) * 20 * scale + (vxBias || 0),
				vy: (-7 - Math.random() * 14) * scale,
				size: (0.8 + Math.random() * 1.15) * (0.75 + scale * 0.25),
				life: 0,
				maxLife: 0.34 + Math.random() * 0.38,
				alpha: 0.50 + Math.random() * 0.26,
				gravity: 70 + Math.random() * 46
			});
		}
	}

	function topEnvelope(cap, x) {
		const leftEnv = smoothstep(cap.xStart, cap.rL * 1.28, x);
		const rightEnv = smoothstep(cap.rR * 0.24, cap.rR * 1.28, cap.width - x);
		return Math.pow(Math.min(leftEnv, rightEnv), 1.05);
	}

	function drapeEnvelope(cap, x) {
		const leftEnv = smoothstep(cap.rL * 0.92, cap.rL * 1.65, x);
		const rightEnv = smoothstep(cap.rR * 0.92, cap.rR * 1.65, cap.width - x);
		return Math.min(leftEnv, rightEnv);
	}

	function sampleArr(arr, width, localX) {
		const n = arr.length;
		if (n === 0) return 0;
		const t = clamp(localX / width, 0, 1) * (n - 1);
		const i0 = Math.floor(t);
		const i1 = Math.min(n - 1, i0 + 1);
		const frac = t - i0;
		return arr[i0] * (1 - frac) + arr[i1] * frac;
	}

	function smoothArr(arr, envArr, passes) {
		const n = arr.length;
		const tmp = new Float32Array(n);
		for (let p = 0; p < passes; p++) {
			tmp[0] = 0;
			tmp[n - 1] = 0;
			for (let i = 1; i < n - 1; i++) {
				const val = 0.22 * arr[i - 1] + 0.56 * arr[i] + 0.22 * arr[i + 1];
				tmp[i] = val * (envArr[i] > 0.001 ? 1 : 0);
			}
			arr.set(tmp);
		}
	}

	function relaxRepose(cap, passes) {
		const h = cap.heights;
		const n = h.length;
		const binW = cap.width / (n - 1);
		const maxStep = 0.68 * binW;
		const maxCrest = opts.maxHeight;
		for (let p = 0; p < passes; p++) {
			for (let i = 1; i < n - 2; i++) {
				const diffR = h[i] - h[i + 1];
				if (diffR > maxStep) {
					const flow = (diffR - maxStep) * 0.34;
					h[i] -= flow;
					h[i + 1] += flow;
				}
				const diffL = h[i] - h[i - 1];
				if (diffL > maxStep) {
					const flow = (diffL - maxStep) * 0.34;
					h[i] -= flow;
					h[i - 1] += flow;
				}
			}
			for (let i = 0; i < n; i++) {
				const maxH = maxCrest * cap.topEnvs[i];
				if (h[i] > maxH) h[i] = maxH;
				if (h[i] < 0) h[i] = 0;
			}
		}
	}

	function seedInitialCap(cap) {
		const n = cap.heights.length;
		const pr = cap.profile;
		const hRatio = opts.maxHeight / DEFAULT_OPTIONS.maxHeight;
		const dRatio = DEFAULT_OPTIONS.maxDrape > 0 ? opts.maxDrape / DEFAULT_OPTIONS.maxDrape : 0;
		const seedMaxH = 11.8 * hRatio;
		const seedMaxD = 3.4 * dRatio;

		for (let i = 0; i < n; i++) {
			const u = i / (n - 1);
			const x = u * cap.width;
			const te = topEnvelope(cap, x);
			const de = drapeEnvelope(cap, x);
			cap.topEnvs[i] = te;
			cap.drapeEnvs[i] = de;

			const macroTilt = 1 + pr.skew * (u * 2 - 1);
			const rawWave = (8.4 +
				2.15 * Math.sin(u * Math.PI * pr.f1 + pr.p1) +
				1.45 * Math.cos(u * Math.PI * pr.f2 + pr.p2) +
				0.78 * Math.sin(u * Math.PI * pr.f3 + pr.p3)) * hRatio;
			cap.heights[i] = clamp(rawWave * pr.heightScale * macroTilt, 2.2 * hRatio, seedMaxH) * te;

			const drapeWave = (2.0 +
				0.82 * Math.sin(u * Math.PI * pr.drapeF1 + pr.drapeP1) +
				0.48 * Math.cos(u * Math.PI * pr.drapeF2 + pr.drapeP2)) * pr.drapeScale * dRatio;
			cap.drapes[i] = clamp(drapeWave, opts.maxDrape > 0 ? 1.0 * dRatio : 0, seedMaxD) * de;
		}
		smoothArr(cap.heights, cap.topEnvs, 4);
		smoothArr(cap.drapes, cap.drapeEnvs, 4);
		for (let i = 0; i < n; i++) {
			cap.heights[i] = clamp(cap.heights[i], 0, seedMaxH * cap.topEnvs[i]);
			cap.drapes[i] = clamp(cap.drapes[i], 0, seedMaxD * cap.drapeEnvs[i]);
		}
	}

	function buildCapPath(cap) {
		const w = cap.width;
		const rL = cap.rL;
		const rR = cap.rR;
		const xStart = cap.xStart;
		const xEnd = cap.xEnd;
		const yStartArc = pillTopY(xStart, w, rL, rR);
		const yEndArc = pillTopY(xEnd, w, rL, rR);

		const span = Math.max(10, xEnd - xStart);
		const steps = Math.max(18, Math.round(span / SAMPLE_STEP));

		const topPts = [];
		topPts.push({ x: xStart, y: PAD_TOP + yStartArc + OVERLAP });
		for (let i = 1; i < steps; i++) {
			const x = xStart + (span * i) / steps;
			const baseArc = pillTopY(x, w, rL, rR);
			const h = sampleArr(cap.heights, w, x);
			topPts.push({ x: x, y: h > 0.05 ? (PAD_TOP + baseArc - h) : (PAD_TOP + baseArc + OVERLAP) });
		}
		topPts.push({ x: xEnd, y: PAD_TOP + yEndArc + OVERLAP });

		const botPts = [];
		botPts.push({ x: xEnd, y: PAD_TOP + yEndArc + OVERLAP });
		for (let i = steps - 1; i >= 1; i--) {
			const x = xStart + (span * i) / steps;
			const baseArc = pillTopY(x, w, rL, rR);
			const dr = sampleArr(cap.drapes, w, x);
			botPts.push({ x: x, y: PAD_TOP + baseArc + Math.max(OVERLAP, dr) });
		}
		botPts.push({ x: xStart, y: PAD_TOP + yStartArc + OVERLAP });

		let d = 'M ' + fmt(topPts[0].x) + ' ' + fmt(topPts[0].y);
		d += catmullRomCommands(topPts, 0.2);
		d += catmullRomCommands(botPts, 0.2);
		return d + ' Z';
	}

	function renderCapPath(cap, force) {
		const now = simTime * 1000;
		if (!force && !cap.dirty) return;
		if (!force && now - cap.lastPathUpdateMs < PATH_UPDATE_MS) return;
		cap.pathEl.setAttribute('d', buildCapPath(cap));
		cap.dirty = false;
		cap.lastPathUpdateMs = now;
	}

	function renderGrains(cap) {
		const g = cap.grainsEl;
		while (g.childNodes.length > cap.slidingGrains.length) {
			g.removeChild(g.lastChild);
		}
		while (g.childNodes.length < cap.slidingGrains.length) {
			const c = document.createElementNS(SVG_NS, 'circle');
			c.setAttribute('fill', opts.snowColor);
			g.appendChild(c);
		}
		for (let i = 0; i < cap.slidingGrains.length; i++) {
			const sg = cap.slidingGrains[i];
			const c = g.childNodes[i];
			c.setAttribute('cx', fmt(sg.x));
			c.setAttribute('cy', fmt(PAD_TOP + sg.y));
			c.setAttribute('r', fmt(sg.size));
			c.setAttribute('fill', opts.snowColor);
			c.setAttribute('opacity', fmt(clamp(sg.alpha, 0, 1)));
		}
	}

	function measureCap(cap, forceSeed) {
		const rect = cap.btn.getBoundingClientRect();
		const w = rect.width;
		const h = rect.height;
		if (w < 40 || h < 20) {
			cap.visible = false;
			return;
		}
		cap.visible = true;
		cap.rect = rect;

		const style = window.getComputedStyle(cap.btn);
		const maxR = Math.min(h / 2, w / 2);
		const rL = Math.min(maxR, parseFloat(style.borderTopLeftRadius) || 0);
		const rR = Math.min(maxR, parseFloat(style.borderTopRightRadius) || 0);

		const changed = Math.abs(w - cap.width) > 0.25 || Math.abs(rL - cap.rL) > 0.25 || Math.abs(rR - cap.rR) > 0.25;
		if (!changed && !forceSeed) {
			return;
		}

		cap.width = w;
		cap.height = h;
		cap.rL = rL;
		cap.rR = rR;
		cap.xStart = rL * 0.24;
		cap.xEnd = w - rR * 0.24;
		cap.svgH = Math.ceil(PAD_TOP + Math.max(rL, rR) + 8);

		cap.svg.style.width = w + 'px';
		cap.svg.style.height = cap.svgH + 'px';
		cap.svg.setAttribute('viewBox', '0 0 ' + w.toFixed(2) + ' ' + cap.svgH);

		const count = Math.max(24, Math.round(w / BIN_W)) + 1;
		cap.heights = new Float32Array(count);
		cap.drapes = new Float32Array(count);
		cap.topEnvs = new Float32Array(count);
		cap.drapeEnvs = new Float32Array(count);

		seedInitialCap(cap);
		cap.dirty = true;
		renderCapPath(cap, true);
	}

	function buildCapObject(btn, idx) {
		const existing = btn.querySelector(':scope > .snowcap-cap');
		if (existing) existing.remove();

		btn.classList.add('snowcap-has-cap');

		const svg = document.createElementNS(SVG_NS, 'svg');
		svg.setAttribute('class', 'snowcap-cap');
		svg.setAttribute('aria-hidden', 'true');
		svg.setAttribute('shape-rendering', 'geometricPrecision');

		const pathEl = document.createElementNS(SVG_NS, 'path');
		pathEl.setAttribute('class', 'snowcap-cap__fill');
		pathEl.setAttribute('fill', opts.snowColor);

		const grainsEl = document.createElementNS(SVG_NS, 'g');
		grainsEl.setAttribute('class', 'snowcap-cap__grains');

		svg.appendChild(pathEl);
		svg.appendChild(grainsEl);
		btn.appendChild(svg);

		const cap = {
			btn: btn,
			svg: svg,
			pathEl: pathEl,
			grainsEl: grainsEl,
			profile: createButtonProfile(idx),
			width: 0,
			height: 0,
			rL: 20,
			rR: 20,
			xStart: 4.8,
			xEnd: 100,
			svgH: 54,
			heights: new Float32Array(0),
			drapes: new Float32Array(0),
			topEnvs: new Float32Array(0),
			drapeEnvs: new Float32Array(0),
			slidingGrains: [],
			dirty: true,
			lastPathUpdateMs: -1000,
			rect: null,
			visible: true
		};

		measureCap(cap, true);
		return cap;
	}

	function removeCap(cap) {
		if (capResizeObserver) {
			capResizeObserver.unobserve(cap.btn);
		}
		if (cap.svg && cap.svg.parentNode) {
			cap.svg.parentNode.removeChild(cap.svg);
		}
		cap.btn.classList.remove('snowcap-has-cap');
	}

	function spawnSlidingGrain(cap, localX, side) {
		if (cap.slidingGrains.length >= 8) return;
		cap.slidingGrains.push({
			x: localX,
			dir: side,
			speed: 18 + Math.random() * 14,
			size: 0.9 + Math.random() * 0.65,
			alpha: 0.92,
			detached: false,
			y: pillTopY(localX, cap.width, cap.rL, cap.rR),
			vy: 0
		});
	}

	function depositSnow(cap, localX, peak, worldX, worldY) {
		if (localX <= 0.5 || localX >= cap.width - 0.5) return false;

		if (localX < cap.rL * 0.28 || localX > cap.width - cap.rR * 0.28) {
			const side = localX < cap.width / 2 ? -1 : 1;
			spawnSlidingGrain(cap, localX, side);
			spawnPowderPuff(worldX, worldY, 1, side * 8, 0.32);
			return true;
		}

		const n = cap.heights.length;
		const sigma = 11.0;
		const inv2Sig2 = 1 / (2 * sigma * sigma);
		let modified = false;

		for (let j = 0; j < n; j++) {
			const bx = (j / (n - 1)) * cap.width;
			const dx = bx - localX;
			if (Math.abs(dx) > sigma * 2.6) continue;
			const g = Math.exp(-dx * dx * inv2Sig2);

			const te = cap.topEnvs[j];
			if (te > 0.005) {
				const maxH = opts.maxHeight * te;
				const headroom = Math.max(0, 1 - cap.heights[j] / Math.max(0.01, maxH));
				if (headroom > 0.01) {
					cap.heights[j] = Math.min(maxH, cap.heights[j] + peak * g * te * headroom);
					modified = true;
				}
			}

			const de = cap.drapeEnvs[j];
			if (de > 0.005 && opts.maxDrape > 0) {
				const maxD = opts.maxDrape * de;
				const dHead = Math.max(0, 1 - cap.drapes[j] / Math.max(0.01, maxD));
				if (dHead > 0.01) {
					cap.drapes[j] = Math.min(maxD, cap.drapes[j] + peak * 0.16 * g * de * dHead);
				}
			}
		}

		if (modified) {
			relaxRepose(cap, 4);
			smoothArr(cap.heights, cap.topEnvs, 1);
			smoothArr(cap.drapes, cap.drapeEnvs, 1);
			cap.dirty = true;
		}
		spawnPowderPuff(worldX, worldY, 1, 0, 0.36);
		return true;
	}

	function isExcluded(el) {
		return !opts.exclude ? false : !!el.closest(opts.exclude);
	}

	function discoverButtons() {
		if (destroyed || !opts.targets) return;

		for (let i = caps.length - 1; i >= 0; i--) {
			const c = caps[i];
			const stillEligible = c.btn.isConnected &&
				(!c.btn.matches || c.btn.matches(opts.targets)) &&
				!isExcluded(c.btn);
			if (!stillEligible) {
				removeCap(c);
				caps.splice(i, 1);
			}
		}

		let buttons;
		try {
			buttons = document.querySelectorAll(opts.targets);
		} catch (e) {
			return;
		}

		let eligibleIdx = 0;
		buttons.forEach(function (btn) {
			if (btn.tagName === 'INPUT' || isExcluded(btn)) {
				return;
			}
			const exists = caps.some(function (c) {
				return c.btn === btn;
			});
			if (!exists) {
				const cap = buildCapObject(btn, eligibleIdx);
				caps.push(cap);
				if (capResizeObserver) {
					capResizeObserver.observe(cap.btn);
				}
			}
			eligibleIdx++;
		});
		rectsDirty = true;
	}

	function scheduleDiscover() {
		clearTimeout(discoverTimer);
		discoverTimer = window.setTimeout(discoverButtons, 60);
	}

	function syncButtonRects() {
		for (let i = 0; i < caps.length; i++) {
			const cap = caps[i];
			if (!cap.btn.isConnected) continue;
			const rect = cap.btn.getBoundingClientRect();
			cap.rect = rect;
			cap.visible = rect.width > 40 &&
				rect.height > 20 &&
				rect.bottom > -40 &&
				rect.top < vh + 40 &&
				rect.right > -40 &&
				rect.left < vw + 40;
		}
	}

	function remeasureAll() {
		if (destroyed) return;
		caps.forEach(function (cap) {
			if (cap.btn.isConnected) {
				measureCap(cap, false);
			}
		});
		rectsDirty = true;
	}

	function resetCaps() {
		if (destroyed) return;
		caps.forEach(function (cap) {
			if (cap.btn.isConnected && cap.width >= 40) {
				cap.slidingGrains.length = 0;
				renderGrains(cap);
				seedInitialCap(cap);
				cap.dirty = true;
				renderCapPath(cap, true);
			}
		});
	}

	function applyPausedState() {
		document.body.classList.toggle('is-snowcap-paused', paused);
		viewportCanvas.classList.toggle('is-paused', paused);
		if (toggleBtn) {
			toggleBtn.classList.toggle('is-paused', paused);
			const nextLabel = paused ? opts.labels.play : opts.labels.pause;
			toggleBtn.setAttribute('aria-label', nextLabel);
			toggleBtn.setAttribute('data-tooltip', nextLabel);
			toggleBtn.removeAttribute('title');
		}
		if (paused) {
			ctx.clearRect(0, 0, vw, vh);
		}
	}

	function stopLoop() {
		if (rafId !== null) {
			window.cancelAnimationFrame(rafId);
			rafId = null;
		}
		if (tickerBound && gsapTickerCb && window.gsap && window.gsap.ticker) {
			window.gsap.ticker.remove(gsapTickerCb);
			tickerBound = false;
		}
	}

	function startLoop() {
		if (destroyed || prefersReducedMotion || paused || document.hidden) return;
		lastTime = performance.now();
		if (window.gsap && window.gsap.ticker) {
			if (!tickerBound) {
				if (!gsapTickerCb) {
					gsapTickerCb = function () {
						step(performance.now());
					};
				}
				window.gsap.ticker.add(gsapTickerCb);
				tickerBound = true;
			}
		} else if (rafId === null) {
			const rafLoop = function (now) {
				rafId = null;
				if (destroyed || prefersReducedMotion || paused || document.hidden) return;
				step(now);
				if (!destroyed && !prefersReducedMotion && !paused && !document.hidden) {
					rafId = window.requestAnimationFrame(rafLoop);
				}
			};
			rafId = window.requestAnimationFrame(rafLoop);
		}
	}

	function step(now) {
		if (destroyed || prefersReducedMotion || paused || document.hidden) return;

		const currentTime = typeof now === 'number' ? now : performance.now();
		const dt = Math.min(0.05, Math.max(0.001, (currentTime - lastTime) / 1000));
		lastTime = currentTime;
		simTime += dt;

		const scrollY = readScrollTop();
		const scrollDelta = Math.max(-45, Math.min(45, scrollY - lastScrollY));
		lastScrollY = scrollY;
		pointerVx *= 0.88;

		if (scrollDelta !== 0) {
			rectsDirty = true;
		}
		if (rectsDirty || (simTime - lastRectSyncTime >= 0.25)) {
			syncButtonRects();
			rectsDirty = false;
			lastRectSyncTime = simTime;
		}

		ctx.clearRect(0, 0, vw, vh);
		let transformDirty = false;

		for (let i = 0; i < flakes.length; i++) {
			const f = flakes[i];
			f.tumblePhase += f.tumbleFreq * dt;
			f.spin += f.spinSpeed * dt;

			const tilt = Math.sin(f.tumblePhase) + 0.32 * Math.sin(f.tumblePhase * 2.13 + f.phase);
			const thermalPocket = Math.sin(f.y * 0.0038 + simTime * 0.24) * Math.cos(f.x * 0.0028 - simTime * 0.19) * 4.5;
			const airFactor = f.layer === 'bg' ? 0.35 : (f.layer === 'near' ? 1.15 : 0.78);
			let instantVy = f.vy * (0.86 + 0.14 * Math.abs(Math.cos(f.tumblePhase)));

			if ((f.layer === 'midNear' || f.layer === 'midFar') && instantVy > 0) {
				for (let c = 0; c < caps.length; c++) {
					const cap = caps[c];
					if (!cap.visible || !cap.rect) continue;
					const r = cap.rect;
					if (f.x >= r.left + 1 && f.x <= r.right - 1) {
						const lx = f.x - r.left;
						const crestY = r.top + pillTopY(lx, cap.width, cap.rL, cap.rR) - sampleArr(cap.heights, cap.width, lx);
						const distAbove = crestY - f.y;
						if (distAbove >= 0 && distAbove <= 10) {
							instantVy *= 0.82;
							break;
						}
					}
				}
			}

			f.x += (tilt * f.glideAmp + thermalPocket * airFactor + f.vxOffset) * dt;
			f.y += instantVy * dt;

			if (f.spawnFade < 1) {
				f.spawnFade = Math.min(1, f.spawnFade + dt * 1.9);
			}

			if (scrollDelta !== 0) {
				const pFactor = f.layer === 'bg' ? 0.05 : (f.layer === 'midFar' ? 0.16 : (f.layer === 'midNear' ? 0.28 : 0.46));
				f.y -= scrollDelta * pFactor;
			}

			if (f.layer === 'midNear' || f.layer === 'near') {
				const dxp = f.x - pointerX;
				const dyp = f.y - pointerY;
				const distSq = dxp * dxp + dyp * dyp;
				if (distSq < 9600 && distSq > 4) {
					const dist = Math.sqrt(distSq);
					const push = ((98 - dist) / 98) * 18;
					f.vxOffset += ((dxp / dist) * push + pointerVx * 0.018) * dt * 4.5;
				}
			}
			f.vxOffset *= 0.93;

			if ((f.layer === 'midNear' || f.layer === 'midFar') && instantVy > 0) {
				let landed = false;
				for (let c = 0; c < caps.length; c++) {
					const cap = caps[c];
					if (!cap.visible || !cap.rect) continue;
					const r = cap.rect;
					if (f.x >= r.left + 1 && f.x <= r.right - 1) {
						const lx = f.x - r.left;
						const crestY = r.top + pillTopY(lx, cap.width, cap.rL, cap.rR) - sampleArr(cap.heights, cap.width, lx);
						if (f.y >= crestY - 2 && f.y <= crestY + Math.max(4, instantVy * dt + 2.5)) {
							const peak = f.layer === 'midNear' ? 0.95 : 0.55;
							if (depositSnow(cap, lx, peak, f.x, crestY)) {
								flakes[i] = makeFlake(false);
								landed = true;
								break;
							}
						}
					}
				}
				if (landed) continue;
			}

			if (f.x < -28) f.x = vw + 22;
			if (f.x > vw + 28) f.x = -22;
			if (f.y > vh + 28) {
				flakes[i] = makeFlake(false);
				continue;
			}
			if (f.y < -65) {
				f.y = vh + 12;
			}

			const bottomFade = f.y > vh - 64 ? Math.max(0, (vh - f.y) / 64) : 1;
			const twinkle = f.glint ? (0.76 + 0.26 * Math.sin(simTime * 2.6 + f.phase)) : 1;
			ctx.globalAlpha = Math.min(1, f.alpha * twinkle) * f.spawnFade * bottomFade;

			if (f.kind === 'bg') {
				if (transformDirty) {
					ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
					transformDirty = false;
				}
				const ds = f.size * 2.4;
				ctx.drawImage(sprites.bg, f.x - ds / 2, f.y - ds / 2, ds, ds);
			} else if (f.kind === 'bokeh') {
				if (transformDirty) {
					ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
					transformDirty = false;
				}
				const ds = f.size * 3.0;
				ctx.drawImage(sprites.bokeh, f.x - ds / 2, f.y - ds / 2, ds, ds);
			} else if (f.kind === 'dendrite') {
				const ds = f.size * 2.9;
				const tumbleScaleX = 0.62 + 0.38 * Math.abs(Math.cos(f.tumblePhase * 0.9));
				const cos = Math.cos(f.spin);
				const sin = Math.sin(f.spin);
				ctx.setTransform(cos * tumbleScaleX * dpr, sin * tumbleScaleX * dpr, -sin * dpr, cos * dpr, f.x * dpr, f.y * dpr);
				ctx.drawImage(sprites.dendrite, -ds / 2, -ds / 2, ds, ds);
				transformDirty = true;
			} else {
				const ds = f.size * 2.65;
				const tumbleScaleX = 0.78 + 0.22 * Math.abs(Math.cos(f.tumblePhase * 0.7));
				const ang = f.spin * 0.6;
				const cos = Math.cos(ang);
				const sin = Math.sin(ang);
				ctx.setTransform(cos * tumbleScaleX * dpr, sin * tumbleScaleX * dpr, -sin * dpr, cos * dpr, f.x * dpr, f.y * dpr);
				ctx.drawImage(sprites.clumps[f.clumpIdx], -ds / 2, -ds / 2, ds, ds);
				transformDirty = true;
			}
		}

		if (transformDirty) {
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		}

		for (let i = puffs.length - 1; i >= 0; i--) {
			const p = puffs[i];
			p.life += dt;
			if (p.life >= p.maxLife) {
				puffs.splice(i, 1);
				continue;
			}
			p.vy += p.gravity * dt;
			p.vx *= 0.955;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			const fade = 1 - p.life / p.maxLife;
			ctx.globalAlpha = p.alpha * fade * fade;
			const ds = p.size * 2.2;
			ctx.drawImage(sprites.puff, p.x - ds / 2, p.y - ds / 2, ds, ds);
		}
		ctx.globalAlpha = 1;

		for (let i = 0; i < caps.length; i++) {
			const cap = caps[i];
			if (!cap.btn.isConnected) continue;
			if (cap.dirty) {
				renderCapPath(cap, false);
			}

			if (cap.slidingGrains.length > 0) {
				for (let s = cap.slidingGrains.length - 1; s >= 0; s--) {
					const sg = cap.slidingGrains[s];
					if (!sg.detached) {
						sg.x += sg.dir * sg.speed * dt;
						sg.speed += 28 * dt;
						const sy = pillTopY(sg.x, cap.width, cap.rL, cap.rR);
						if (!Number.isFinite(sy) || Math.abs(pillSlope(sg.x, cap.width, cap.rL, cap.rR)) > 1.35) {
							sg.detached = true;
							sg.vy = 20;
						} else {
							sg.y = sy;
						}
					} else {
						sg.x += sg.dir * 6 * dt;
						sg.vy += 120 * dt;
						sg.y += sg.vy * dt;
						sg.alpha -= dt * 2.1;
					}
					if (sg.alpha <= 0 || sg.y > cap.svgH - PAD_TOP + 12) {
						cap.slidingGrains.splice(s, 1);
					}
				}
				renderGrains(cap);
			}
		}
	}

	function setPaused(nextPaused) {
		if (destroyed) return;
		paused = !!nextPaused;
		if (opts.storageKey) {
			try {
				window.localStorage.setItem(opts.storageKey, paused ? '1' : '0');
			} catch (e) {}
		}
		applyPausedState();
		if (paused) {
			stopLoop();
		} else if (!document.hidden && !prefersReducedMotion) {
			rectsDirty = true;
			startLoop();
			window.requestAnimationFrame(function () {
				viewportCanvas.classList.add('is-ready');
			});
		}
	}

	function onToggleClick() {
		setPaused(!paused);
	}

	function onPointerMove(e) {
		const now = performance.now();
		const dt = Math.max(16, now - pointerLastTime);
		if (pointerLastX > -5000) {
			pointerVx = Math.max(-500, Math.min(500, ((e.clientX - pointerLastX) / dt) * 1000));
		}
		pointerX = e.clientX;
		pointerY = e.clientY;
		pointerLastX = e.clientX;
		pointerLastTime = now;
	}

	function onPointerLeave() {
		pointerX = -9999;
		pointerY = -9999;
		pointerVx = 0;
	}

	function onResize() {
		clearTimeout(resizeTimer);
		resizeTimer = window.setTimeout(function () {
			if (destroyed) return;
			resizeViewportCanvas();
			syncFlakePopulation();
			remeasureAll();
		}, 120);
	}

	function onVisibilityChange() {
		if (destroyed) return;
		if (document.hidden) {
			stopLoop();
		} else if (!prefersReducedMotion && !paused) {
			rectsDirty = true;
			startLoop();
		}
	}

	function setOptions(partial) {
		if (destroyed || !partial) return;
		const prevColor = opts.snowColor;
		const prevTargets = opts.targets;
		const prevExclude = opts.exclude;
		const prevMaxH = opts.maxHeight;
		const prevMaxD = opts.maxDrape;

		opts = mergeOptions(opts, partial);
		viewportCanvas.style.zIndex = String(opts.zIndex);

		if (opts.snowColor !== prevColor) {
			sprites = buildSprites(dpr, opts.snowColor);
			caps.forEach(function (cap) {
				cap.pathEl.setAttribute('fill', opts.snowColor);
				renderGrains(cap);
			});
		}

		syncFlakePopulation();

		if (opts.targets !== prevTargets || opts.exclude !== prevExclude) {
			discoverButtons();
		}

		if (opts.maxHeight !== prevMaxH || opts.maxDrape !== prevMaxD) {
			resetCaps();
		}

		applyPausedState();
	}

	function destroy() {
		if (destroyed) return;
		destroyed = true;
		stopLoop();
		clearTimeout(resizeTimer);
		clearTimeout(discoverTimer);

		if (toggleBtn) {
			toggleBtn.removeEventListener('click', onToggleClick);
		}
		window.removeEventListener('pointermove', onPointerMove);
		window.removeEventListener('pointerleave', onPointerLeave);
		window.removeEventListener('resize', onResize);
		document.removeEventListener('visibilitychange', onVisibilityChange);

		if (capResizeObserver) {
			capResizeObserver.disconnect();
			capResizeObserver = null;
		}
		if (mutationObserver) {
			mutationObserver.disconnect();
			mutationObserver = null;
		}

		while (caps.length > 0) {
			removeCap(caps.pop());
		}

		if (createdCanvas && viewportCanvas.parentNode) {
			viewportCanvas.parentNode.removeChild(viewportCanvas);
		}
		if (createdToggle && toggleBtn && toggleBtn.parentNode) {
			toggleBtn.parentNode.removeChild(toggleBtn);
		}
		document.body.classList.remove('is-snowcap-paused');
	}

	// Bind listeners and start
	if (toggleBtn) {
		toggleBtn.addEventListener('click', onToggleClick);
	}
	window.addEventListener('pointermove', onPointerMove, { passive: true });
	window.addEventListener('pointerleave', onPointerLeave, { passive: true });
	window.addEventListener('resize', onResize, { passive: true });
	document.addEventListener('visibilitychange', onVisibilityChange);

	resizeViewportCanvas();
	if ('ResizeObserver' in window) {
		capResizeObserver = new ResizeObserver(function () {
			remeasureAll();
		});
	}

	discoverButtons();
	syncButtonRects();
	rectsDirty = false;
	lastRectSyncTime = simTime;
	syncFlakePopulation();
	applyPausedState();

	if (opts.observeMutations && 'MutationObserver' in window && document.body) {
		mutationObserver = new MutationObserver(function (mutations) {
			for (let m = 0; m < mutations.length; m++) {
				const added = mutations[m].addedNodes;
				for (let j = 0; j < added.length; j++) {
					const node = added[j];
					if (!node || node.nodeType !== 1) continue;
					if (node.classList && node.classList.contains('snowcap-cap')) continue;
					if ((node.matches && node.matches(opts.targets)) || (node.querySelector && node.querySelector(opts.targets))) {
						scheduleDiscover();
						return;
					}
				}
			}
		});
		mutationObserver.observe(document.body, { childList: true, subtree: true });
	}

	if (document.fonts && document.fonts.ready) {
		document.fonts.ready.then(remeasureAll);
	}

	if (!prefersReducedMotion && !paused && !document.hidden) {
		startLoop();
		if (opts.autoFadeIn) {
			window.requestAnimationFrame(function () {
				if (!destroyed) viewportCanvas.classList.add('is-ready');
			});
		} else {
			viewportCanvas.classList.add('is-ready');
		}
	} else if (!opts.autoFadeIn && !paused) {
		viewportCanvas.classList.add('is-ready');
	}

	return {
		pause: function () { setPaused(true); },
		resume: function () { setPaused(false); },
		toggle: function () { setPaused(!paused); },
		isPaused: function () { return paused; },
		refresh: function () {
			discoverButtons();
			remeasureAll();
		},
		resetCaps: resetCaps,
		setOptions: setOptions,
		destroy: destroy
	};
}

function init(options) {
	if (defaultInstance) {
		defaultInstance.destroy();
		defaultInstance = null;
	}
	defaultInstance = createSnowcap(options);
	return defaultInstance;
}

const SnowcapUI = { init, createSnowcap, version };
return SnowcapUI;
}));
