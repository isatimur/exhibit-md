// Kunst: the Kunsthalle. Swiss grid, a grotesk in capitals, monospaced detail lines,
// a thick black bar and one cobalt accent. Flush left, big numbers.

export default {
  id: 'kunst',
  label: 'Kunsthalle',
  mood: 'Swiss grid: grotesk capitals, monospaced detail, a black bar and one cobalt blue.',
  fonts: ['Space+Grotesk:wght@400;500;700', 'IBM+Plex+Mono:ital,wght@0,400;0,500;1,400'],
  css: `
.theme-kunst{--paper:#ffffff;--lbl:#ffffff;--ink:#0b0b0c;--muted:#5a5d66;--accent:#2338ff;--rule:#0b0b0c;--hw:700;
  --head:"Space Grotesk","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;--body:"IBM Plex Mono","Courier New","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",ui-monospace,monospace}
.theme-kunst .ttl{text-transform:uppercase;letter-spacing:-.025em;line-height:.96}
.theme-kunst .kick{font-family:var(--body);font-weight:500;letter-spacing:.06em;background:var(--accent);color:#fff;display:inline-block;padding:.3em .6em .25em;margin-bottom:1.3em}
.theme-kunst .sub{text-transform:uppercase;font-weight:500;letter-spacing:.01em}
.theme-kunst .pg{border-top:calc(var(--k)*5mm) solid var(--ink)}
.theme-kunst .meta,.theme-kunst .txt,.theme-kunst .info{font-size:inherit}
.theme-kunst .lbl{border-top:1.6mm solid var(--ink)}
.theme-kunst .lbl-in{--bs:8.6pt;padding:4.4mm 5mm 3.6mm}
.theme-kunst .lbl-artist{text-transform:uppercase;letter-spacing:-.01em;font-size:1.5em;line-height:1.05}
.theme-kunst .lbl-artist .born{text-transform:none;font-family:var(--body)}
.theme-kunst .lbl-title{font-style:italic}
.theme-kunst .lbl-num{font-size:1.5em;top:3mm;font-weight:700;color:var(--accent)}
.theme-kunst .lbl-text{border-top:.4mm solid var(--ink)}
.theme-kunst.k-tw .ttl{font-size:6em}
.theme-kunst .shape{position:absolute;inset:0;background:linear-gradient(90deg,var(--accent) 0 38%,transparent 38%),linear-gradient(0deg,var(--ink) 0 22%,transparent 22%),repeating-linear-gradient(0deg,#e9eaf2 0 1.2mm,#fff 1.2mm 2.4mm)}
.theme-kunst .w{border-top-width:.4mm}
.theme-kunst .w .n,.theme-kunst .pr .n{font-size:1.5em;line-height:1;color:var(--accent)}
.theme-kunst .fl .ft-t{text-transform:uppercase}
.theme-kunst .fl .rng{font-family:var(--body);font-weight:500;color:var(--accent)}
.theme-kunst .fl,.theme-kunst .ab,.theme-kunst .pr{border-top-width:.4mm}
.theme-kunst .ab .an{text-transform:uppercase}
.theme-kunst .pr .cost{font-family:var(--body);font-weight:500}
.theme-kunst .k-back .ttl,.theme-kunst.k-back .ttl{text-transform:uppercase}
`,
};
