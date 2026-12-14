// Wall: the white cube. Warm gallery-wall white, a geometric sans set tight, one ochre accent
// and a quarter-circle motif. Quiet type that lets the work speak.

export default {
  id: 'wall',
  label: 'White wall',
  mood: 'Gallery white, a tight geometric sans, one ochre arc. The look of a contemporary show.',
  fonts: ['Outfit:wght@300;400;500;600;700'],
  css: `
.theme-wall{--paper:#f2efe9;--lbl:#f6f4ef;--ink:#1d1c1a;--muted:#6b665b;--accent:#a8781c;--rule:#d9d2c4;--hw:600;
  --head:"Outfit","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;--body:"Outfit","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif}
.theme-wall .ttl{letter-spacing:-.038em;line-height:.98}
.theme-wall .kick{letter-spacing:.2em;font-weight:500}
.theme-wall .sub{font-weight:300;letter-spacing:-.01em}
.theme-wall .lbl{border-inline-start:1.2mm solid var(--accent)}
.theme-wall .lbl-in{--bs:9.8pt;padding-inline-start:5mm}
.theme-wall .lbl-artist{letter-spacing:-.01em}
.theme-wall .lbl-num{font-weight:600;font-size:.95em}
.theme-wall .lbl-text{border-top-color:var(--accent)}
.theme-wall.k-tw .pg::after,.theme-wall.k-panel .pg::after{content:"";position:absolute;top:0;inset-inline-end:0;width:30%;aspect-ratio:1;background:radial-gradient(circle at 100% 0,var(--accent) 0 70%,transparent 70.5%)}
.theme-wall.k-tw .ttl{max-width:11ch}
.theme-wall.k-tw .meta{font-weight:500}
.theme-wall .shape{position:absolute;inset:0;background:radial-gradient(circle at 100% 0,#b3801f 0 64%,transparent 64.4%),radial-gradient(circle at 0 100%,#f6f2ea 0 52%,transparent 52.4%),#e6dfce}
.theme-wall .w .th,.theme-wall .pr .th{box-shadow:0 0 0 .25mm var(--rule)}
`,
};
