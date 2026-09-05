// src/ui/brand-accent.ts
var DEFAULT_BRAND_HEX = "#1b2a44";
var LIGHT_BG = [237, 235, 231];
var DARK_BG = [30, 41, 60];
var AA = 4.55;
var HEX6 = /^#[0-9a-fA-F]{6}$/;
function normalizeBrandHex(input2) {
  return input2 && HEX6.test(input2) ? input2.toLowerCase() : DEFAULT_BRAND_HEX;
}
__name(normalizeBrandHex, "normalizeBrandHex");
function toRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
__name(toRgb, "toRgb");
function clamp255(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}
__name(clamp255, "clamp255");
function toHex(rgb) {
  return "#" + rgb.map((c) => clamp255(c).toString(16).padStart(2, "0")).join("");
}
__name(toHex, "toHex");
function toLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
__name(toLinear, "toLinear");
function luminance(rgb) {
  return 0.2126 * toLinear(rgb[0]) + 0.7152 * toLinear(rgb[1]) + 0.0722 * toLinear(rgb[2]);
}
__name(luminance, "luminance");
function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}
__name(contrastRatio, "contrastRatio");
function rgbToHsl(rgb) {
  const r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h, s, l];
}
__name(rgbToHsl, "rgbToHsl");
function hue2rgb(p, q, t) {
  let x = t;
  if (x < 0) x += 1;
  if (x > 1) x -= 1;
  if (x < 1 / 6) return p + (q - p) * 6 * x;
  if (x < 1 / 2) return q;
  if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
  return p;
}
__name(hue2rgb, "hue2rgb");
function hslToRgb(h, s, l) {
  if (s === 0) {
    const v = clamp255(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    clamp255(hue2rgb(p, q, h + 1 / 3) * 255),
    clamp255(hue2rgb(p, q, h) * 255),
    clamp255(hue2rgb(p, q, h - 1 / 3) * 255)
  ];
}
__name(hslToRgb, "hslToRgb");
function inkFor(base, bg, target, direction) {
  if (contrastRatio(base, bg) >= target) return toHex(base);
  const [h, s] = rgbToHsl(base);
  let l = rgbToHsl(base)[2];
  for (let i = 0; i < 100; i++) {
    l = Math.max(0, Math.min(1, l + direction * 0.01));
    const sat = Math.min(1, s * (1 + i * 4e-3));
    const candidate = hslToRgb(h, sat, l);
    if (contrastRatio(candidate, bg) >= target) return toHex(candidate);
    if (l <= 0 || l >= 1) break;
  }
  return toHex(hslToRgb(h, s, direction < 0 ? 0.08 : 0.94));
}
__name(inkFor, "inkFor");
function brandPalette(input2) {
  const hex = normalizeBrandHex(input2);
  const rgb = toRgb(hex);
  const [h, s, l] = rgbToHsl(rgb);
  const white = [255, 255, 255];
  const deep = [14, 23, 38];
  return {
    hex,
    rgb,
    press: toHex(hslToRgb(h, s, Math.max(0, l - 0.08))),
    inkLight: inkFor(rgb, LIGHT_BG, AA, -1),
    inkDark: inkFor(rgb, DARK_BG, AA, 1),
    // White unless dark ink actually reads better. The 3.0 floor keeps white on the
    // house terracotta (3.2:1 — the shipped app look) while flipping a lemon-yellow
    // brand to dark ink instead of a white-on-yellow smear.
    onBrand: contrastRatio(white, rgb) >= 3 || contrastRatio(white, rgb) >= contrastRatio(deep, rgb) ? "#ffffff" : "#0e1726",
    isDefault: hex === DEFAULT_BRAND_HEX
  };
}
__name(brandPalette, "brandPalette");
function brandVars(p) {
  return `--brand:${p.hex};--brand-press:${p.press};--brand-ink-l:${p.inkLight};--brand-ink-d:${p.inkDark};--brand-rgb:${p.rgb[0]},${p.rgb[1]},${p.rgb[2]};--on-brand:${p.onBrand}`;
}
__name(brandVars, "brandVars");
var BRAND_CSS = `:root{
--brand-ink:var(--brand-ink-l);
--brand-wash:rgba(var(--brand-rgb),.10);
--brand-line:rgba(var(--brand-rgb),.30);
--brand-glow:rgba(var(--brand-rgb),.45);
}
@media (prefers-color-scheme:dark){:root{
--brand-ink:var(--brand-ink-d);
--brand-wash:rgba(var(--brand-rgb),.18);
--brand-line:rgba(var(--brand-rgb),.42);
}}
html[data-branded]{
--accent:var(--brand);
--accent-press:var(--brand-press);
--accent-ink:var(--brand-ink);
--accent-wash:var(--brand-wash);
--navy:var(--brand);
--ground-mesh:
radial-gradient(1200px 620px at 12% -8%,rgba(var(--brand-rgb),.13),transparent 62%),
radial-gradient(1000px 560px at 92% 4%,rgba(27,42,68,.10),transparent 60%),
linear-gradient(178deg,#F4F2EF 0%,#EAE7E2 100%);
}
@media (prefers-color-scheme:dark){html[data-branded]{
--navy:var(--brand-press);
--ground-mesh:
radial-gradient(1100px 600px at 8% -10%,rgba(var(--brand-rgb),.17),transparent 60%),
radial-gradient(1000px 560px at 96% 2%,rgba(58,86,140,.22),transparent 62%),
linear-gradient(178deg,#101827 0%,#080D18 100%);
}}
html[data-branded] .btn-accent{color:var(--on-brand);
box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 18px -6px var(--brand-glow)}
html[data-branded] .btn-accent:hover{color:var(--on-brand)}`;
