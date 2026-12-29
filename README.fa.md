<div dir="rtl" align="right">

<div align="center">

# snowcap-ui

**بارش آرام و عمودی برف همراه با کلاهک برفی وکتور خالص (`SVG`) برای دکمه‌های وب**

[English](README.md) · **فارسی** · [دمو زنده](https://sinasamipour.github.io/snowcap-ui/)

[![License: MIT](https://img.shields.io/badge/License-MIT-white.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#ویژگیهای-کلیدی)
[![Gzip Size](https://img.shields.io/badge/gzip-~11_KB-blue.svg)](#ویژگیهای-کلیدی)

<br>

![پیش‌نمایش دمو زنده snowcap-ui](docs/preview.png)

</div>

---

## ویژگی‌های کلیدی

- **برف وکتور خالص (`inline SVG`):** لبه‌ها در هر زوم و روی نمایشگرهای Retina کاملاً تیز و باکیفیت‌اند — بدون رندر پیکسلی (`ImageData`)، بدون سایه و بدون ته‌رنگ مزاحم روی حالت `hover`.
- **تطبیق دقیق با `border-radius` واقعی:** عرض، ارتفاع و انحنای گوشه‌های هر دکمه را دقیق می‌خواند و با تغییر فونت یا اندازه صفحه (`ResizeObserver`) خودش را به‌روز می‌کند.
- **یکتا و ثابت در هر ریلود:** با توزیع زاویه طلایی (`Golden Angle`) هیچ دو دکمه کناری شبیه هم نمی‌شوند، اما با ریلود صفحه الگوی اولیه هر دکمه کاملاً ثابت می‌ماند.
- **انباشتگی زنده و طبیعی:** بارش آرام و بدون باد در ۴ عمق، روی دکمه‌ها می‌نشیند، با فرمول زاویه سقوط نرم پخش می‌شود، تا سقف مشخص متوقف می‌شود و روی `hover` یا کلیک ناپدید نمی‌شود.
- **آماده برای AJAX و SPA:** با `MutationObserver` دکمه‌های اضافه‌شده در لحظه (مثل سبد خرید/تسویه حساب و کامپوننت‌های React) را خودکار تشخیص می‌دهد و متد `destroy()` همه منابع را تمیز پاک می‌کند.
- **بسیار سبک و بهینه:** صفر وابستگی خارجی، حدود `11 KB` فشرده (`gzip`)، اسپرایت‌های پیش‌رندر شده، بدون `ctx.save()`/`ctx.restore()` داخل حلقه، بدون خواندن `getBoundingClientRect()` در هر فریم و توقف کامل CPU (`0%`) در حالت توقف یا تب پس‌زمینه.
- **دسترس‌پذیری کامل:** دکمه توقف/ادامه مطابق `WCAG 2.2.2` با ذخیره وضعیت در `localStorage` و پشتیبانی کامل از `prefers-reduced-motion: reduce`.
- **سازگار با GSAP (اختیاری):** در صورت وجود `gsap.ticker` و `ScrollSmoother` خودکار با آن‌ها هماهنگ می‌شود و بدون آن‌ها با `requestAnimationFrame` بومی کار می‌کند.

---

## شروع سریع

### ۱. استفاده مستقیم با HTML / CDN

تگ‌های `<link>` و `<script>` را داخل `<head>` صفحه (یا دقیقاً قبل از `</body>`) قرار دهید.  
به هر دکمه‌ای که می‌خواهید برف بگیرد فقط ویژگی `data-snowcap` را اضافه کنید — یا در گزینه `targets`، نام کلاس دکمه‌های سایت خودتان را جای `.btn-primary` بنویسید.

<div dir="ltr">

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sinasamipour/snowcap-ui@v1.0.0/dist/snowcap-ui.css">
<script src="https://cdn.jsdelivr.net/gh/sinasamipour/snowcap-ui@v1.0.0/dist/snowcap-ui.umd.js" defer></script>

<button class="btn-primary" data-snowcap>Get Started</button>

<script>
  window.addEventListener('DOMContentLoaded', () => {
    SnowcapUI.init({
      targets: '[data-snowcap], .btn-primary',
      exclude: '[role="dialog"], [data-snowcap-ignore]',
      labels: {
        pause: 'توقف افکت برف',
        play: 'روشن کردن افکت برف'
      }
    });
  });
</script>
```

</div>

<details>
<summary>تست در ۳۰ ثانیه (فایل کامل و آماده <code>test.html</code>)</summary>

کد زیر را در یک فایل با نام `test.html` ذخیره کنید و با دابل‌کلیک داخل مرورگر باز کنید:

<div dir="ltr">

```html
<!DOCTYPE html>
<html lang="fa" dir="rtl">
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
  <button class="btn-primary" data-snowcap>شروع کنید</button>

  <script>
    window.addEventListener('DOMContentLoaded', () => {
      SnowcapUI.init({
        targets: '[data-snowcap], .btn-primary',
        exclude: '[role="dialog"], [data-snowcap-ignore]',
        labels: {
          pause: 'توقف افکت برف',
          play: 'روشن کردن افکت برف'
        }
      });
    });
  </script>
</body>
</html>
```

</div>

</details>

### ۲. نصب با npm / ESM

<div dir="ltr">

```bash
npm install github:sinasamipour/snowcap-ui
```

```js
import { createSnowcap } from 'snowcap-ui';
import 'snowcap-ui/style.css';

const snow = createSnowcap({
  targets: '[data-snowcap], .btn-primary',
  density: { mobile: 74, tablet: 108, desktop: 148 },
  snowColor: '#ffffff'
});
```

</div>

### ۳. استفاده در React / Next.js

<div dir="ltr">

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

</div>

### ۴. استفاده در وردپرس

این کد PHP را داخل فایل `functions.php` قالب فعال/فرزند (یا افزونه **Code Snippets**) قرار دهید. به‌صورت مستقیم از CDN بارگذاری می‌شود و هیچ نیازی به آپلود فایل نیست:

<div dir="ltr">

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
		"window.addEventListener('DOMContentLoaded', function () { SnowcapUI.init({ targets: '[data-snowcap], .btn-primary', labels: { pause: 'توقف برف', play: 'ادامه برف' } }); });"
	);
} );
```

</div>

> **اگر می‌خواهید فایل‌ها روی هاست خودتان باشند (self-host):** فایل‌های `snowcap-ui.css` و `snowcap-ui.umd.js` را از [Release نسخه v1.0.0](https://github.com/sinasamipour/snowcap-ui/releases/tag/v1.0.0) دانلود و داخل پوشه `/assets/` قالب آپلود کنید، سپس لینک‌های CDN بالا را با `get_template_directory_uri() . '/assets/...'` جایگزین کنید.

---

## تنظیمات (`options`)

| نام گزینه | نوع | پیش‌فرض | توضیح |
| --- | --- | --- | --- |
| `targets` | `string` | `'[data-snowcap], .snowcap-target'` | سلکتور CSS المان‌هایی که روی آن‌ها برف می‌نشیند. |
| `exclude` | `string` | `'[role="dialog"], [data-snowcap-ignore]'` | سلکتور المان‌ها یا والدهایی که نباید برف بگیرند (مودال‌ها، منوهای کشویی و...). |
| `density` | `number \| { mobile, tablet, desktop }` | `{ mobile: 74, tablet: 108, desktop: 148 }` | تعداد دانه‌های برف در هر عرض صفحه. |
| `maxHeight` | `number` | `15.8` | حداکثر ارتفاع انباشتگی برف بالای لبه دکمه (`px`). |
| `maxDrape` | `number` | `4.2` | حداکثر موج لطیف پایین برف روی لبه دکمه (`px`)؛ برای لبه کاملاً صاف `0` بگذارید. |
| `snowColor` | `string` | `'#ffffff'` | رنگ برف (هگز) برای دانه‌های بارش و برف روی دکمه. |
| `zIndex` | `number` | `85` | مقدار `z-index` لایه `<canvas>` برف. |
| `toggle` | `boolean \| string \| HTMLElement` | `true` | ساخت خودکار دکمه توقف (`true`)، غیرفعال‌سازی (`false`) یا اتصال به دکمه موجود. |
| `togglePosition` | `'bottom-left' \| 'bottom-right'` | `'bottom-left'` | گوشه نمایش دکمه توقف خودکار. |
| `labels` | `{ pause: string, play: string }` | `{ pause: 'Pause snow', play: 'Resume snow' }` | متن‌های `aria-label` و تولتیپ دکمه توقف/ادامه. |
| `storageKey` | `string \| null` | `'snowcap_ui_paused'` | کلید `localStorage` برای ذخیره وضعیت کاربر (`null` برای غیرفعال کردن). |
| `respectReducedMotion` | `boolean` | `true` | توقف حرکت در حالت `prefers-reduced-motion: reduce` همراه با حفظ برف ثابت روی دکمه‌ها. |
| `observeMutations` | `boolean` | `true` | تشخیص خودکار دکمه‌های اضافه‌شده با AJAX یا در SPAها. |
| `autoFadeIn` | `boolean` | `true` | ظاهر شدن نرم لایه برف پس از لود صفحه. |
| `canvas` | `string \| HTMLCanvasElement \| null` | `null` | استفاده اختیاری از یک `<canvas>` از پیش موجود. |

---

## متدهای کنترلی (`Instance Methods`)

| متد | توضیح |
| --- | --- |
| `pause()` | متوقف کردن برف، ذخیره وضعیت و قطع کامل حلقه انیمیشن (`0%` CPU). |
| `resume()` | شروع مجدد بارش برف. |
| `toggle()` | جابه‌جایی بین حالت توقف و پخش. |
| `isPaused()` | برگرداندن وضعیت فعلی (`true` / `false`). |
| `refresh()` | اسکن مجدد دکمه‌ها و اندازه‌گیری دوباره ابعاد آن‌ها. |
| `resetCaps()` | برگرداندن برف همه دکمه‌ها به الگوی اولیه `t = 0`. |
| `setOptions(partial)` | تغییر زنده گزینه‌ها (`density`, `snowColor`, `maxHeight`, `maxDrape`, `labels`, `targets`, `exclude`). |
| `destroy()` | پاک‌سازی کامل همه listenerها، observerها، تایمرها، `<svg>`ها و المان‌های خودساخته. |

---

## متغیرهای CSS قابل شخصی‌سازی

<div dir="ltr">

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

</div>

---

## نکات کاربردی و عیب‌یابی

- **بریده شدن برف بالای دکمه:** کتابخانه روی خود دکمه `overflow: visible` می‌گذارد، اما اگر والد آن (مثل کارت، هدر یا اسلایدر) دارای `overflow: hidden` باشد، کلاهک بالای دکمه بریده می‌شود. مقدار والد را به `overflow: visible` تغییر دهید یا حداقل `26px` فضای خالی بالا (`padding-top`) در نظر بگیرید.
- **سایت‌های با پس‌زمینه روشن:** برف خالص `#ffffff` روی تم‌های تیره و دکمه‌های رنگی بسیار تمیز دیده می‌شود. اگر در صفحه سفید بارش برف کم‌رنگ به نظر می‌رسد، می‌توانید با گزینه `snowColor: '#e2e8f0'` رنگ یخی ملایم بدهید یا روی دکمه‌های رنگی متمرکز شوید.
- **حذف برف از دکمه‌ها یا مودال‌های خاص:** کافی است روی دکمه یا کانتینر والد ویژگی `data-snowcap-ignore` بگذارید یا سلکتور دلخواه را به گزینه `exclude` بدهید.
- **پشتیبانی از TypeScript:** فایل تایپ کامل (`dist/snowcap-ui.d.ts`) همراه پکیج ارائه می‌شود و در `package.json` معرفی شده است؛ بنابراین بدون نیاز به نصب هیچ `@types/*` جداگانه‌ای، autocomplete و type-checking خودکار فعال است.

---

## بیلد محلی

<div dir="ltr">

```bash
node scripts/build.mjs
```

</div>

## لایسنس

[MIT](LICENSE) © 2026 Sina Samipour

</div>
