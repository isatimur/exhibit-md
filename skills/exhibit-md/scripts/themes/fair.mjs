// Fair: the art-fair booth. Clean white, a large italic display serif, monospaced
// detail lines like a condition report, and one vermilion mark. Made for price lists.

export default {
  id: 'fair',
  label: 'Art fair',
  mood: 'Large italic serif over monospaced detail lines, white paper and one vermilion mark. A booth at a fair.',
  fonts: ['Instrument+Serif:ital@0;1', 'JetBrains+Mono:wght@400;500'],
  css: `
.theme-fair{--paper:#fbfaf7;--lbl:#ffffff;--ink:#121212;--muted:#6a6a66;--accent:#e2401c;--rule:#d6d4cc;--hw:400;
  --head:"Instrument Serif","Times New Roman",Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif;--body:"JetBrains Mono","Courier New","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",ui-monospace,monospace}
.theme-fair .ttl{font-style:italic;letter-spacing:-.025em;line-height:.95}
.theme-fair .kick{font-family:var(--body);font-weight:500;letter-spacing:.04em;font-size:.72em;text-transform:none;display:flex;align-items:center;gap:.7em}
.theme-fair .kick::before{content:"";width:.8em;height:.8em;border-radius:50%;background:var(--accent);flex:none}
.theme-fair .sub{font-style:italic;font-weight:400}
.theme-fair .meta,.theme-fair .info{font-size:.82em}
.theme-fair .lbl{border-top:.5mm solid var(--ink)}
.theme-fair .lbl-in{--bs:8.2pt;padding:4.6mm 5mm 3.6mm;line-height:1.38}
.theme-fair .lbl-artist{font-size:1.9em;line-height:1;font-weight:400;letter-spacing:-.015em}
.theme-fair .lbl-artist .born{font-size:.4em;letter-spacing:0}
.theme-fair .lbl-title{font-size:1.15em;font-family:var(--head);font-size:1.7em;line-height:1.05;margin-bottom:.3em}
.theme-fair .lbl-title .yr{font-family:var(--body);font-style:normal;font-size:.5em;color:var(--muted)}
.theme-fair .lbl-num{font-size:.9em;color:var(--accent);font-weight:500}
.theme-fair .lbl-num::before{content:"№ "}
.theme-fair .lbl-medium,.theme-fair .lbl-dim,.theme-fair .lbl-credit{font-size:.95em}
.theme-fair .lbl-text{border-top:.2mm solid var(--ink);font-size:1.02em}
.theme-fair.k-tw .pg::after{content:"";position:absolute;inset-inline-end:calc(var(--k)*15mm);top:calc(var(--k)*15mm);width:calc(var(--k)*16mm);height:calc(var(--k)*16mm);border-radius:50%;background:var(--accent)}
.theme-fair .shape{position:absolute;inset:0;background:radial-gradient(circle at 70% 42%,var(--accent) 0 21%,transparent 21.5%),linear-gradient(0deg,#121212 0 .6mm,transparent .6mm),#efece4}
.theme-fair .w .n,.theme-fair .pr .n{font-family:var(--body);font-size:.85em;font-weight:500}
.theme-fair .w .wa,.theme-fair .pr .wa{font-family:var(--head);font-size:1.5em;line-height:1}
.theme-fair .pr .wa{font-size:1.4em}
.theme-fair .pr .cost{font-family:var(--body);font-weight:500;font-size:1.05em}
.theme-fair .pr .st{color:var(--accent)}
.theme-fair .fl .ft-t{font-style:italic;font-weight:400;font-size:1.6em}
.theme-fair .ab .an{font-size:1.9em;font-style:italic;font-weight:400}
.theme-fair .wt,.theme-fair .wm,.theme-fair .bio,.theme-fair .txt{font-size:.9em}
`,
};
