// Noir: the evening opening. A near-black wall, a high-contrast display serif, ivory text
// and one brass accent. Labels print dark, like labels on a dark gallery wall.

export default {
  id: 'noir',
  label: 'Noir',
  mood: 'Near-black wall, a high-contrast display serif, ivory text and brass. An evening opening.',
  fonts: ['DM+Serif+Display:ital@0;1', 'DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;1,9..40,400'],
  css: `
.theme-noir{--paper:#14161a;--lbl:#1b1e23;--ink:#ece6d8;--muted:#a39d8d;--accent:#cfa95a;--rule:#3a3e46;--hw:400;
  --head:"DM Serif Display","Playfair Display",Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif;--body:"DM Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif}
.theme-noir .ttl{letter-spacing:-.01em;line-height:1.02}
.theme-noir .kick{font-family:var(--body);font-weight:500;letter-spacing:.24em;font-size:.72em}
.theme-noir .sub{font-style:italic;font-weight:400}
.theme-noir .pg::before{content:"";position:absolute;inset-inline:calc(var(--k)*15mm);top:calc(var(--k)*8mm);height:.35mm;background:var(--accent)}
.theme-noir .lbl{border:.25mm solid #3a3e46}
.theme-noir .lbl-in{--bs:9.6pt}
.theme-noir .lbl-artist{font-size:1.38em;letter-spacing:.005em}
.theme-noir .lbl-artist .born{color:var(--muted)}
.theme-noir .lbl-num{font-family:var(--body);font-weight:500;font-size:.9em;border:.25mm solid var(--accent);border-radius:50%;width:2em;height:2em;display:grid;place-items:center;top:3.2mm}
.theme-noir .lbl-text{border-top:.2mm solid var(--accent)}
.theme-noir .lbl-credit{color:var(--muted)}
.theme-noir .shape{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,#cfa95a 0 20%,#6e5527 20.5% 21%,transparent 21.5%),radial-gradient(circle at 50% 46%,#2a2d34 0 46%,transparent 46.4%),#191b20}
.theme-noir .w .th,.theme-noir .pr .th{box-shadow:0 0 0 .3mm var(--rule)}
.theme-noir.k-tw .ttl{font-size:5.6em}
.theme-noir .pr .cost{color:var(--accent)}
`,
};
