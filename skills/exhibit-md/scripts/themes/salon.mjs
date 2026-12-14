// Salon: the old-master museum. Ivory paper, Garamond text, small capitals, centred pages
// framed by a double gold rule, and a deep green accent.

export default {
  id: 'salon',
  label: 'Salon',
  mood: 'Garamond on ivory, small capitals, a double gold frame. The look of a museum of old masters.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;1,500', 'EB+Garamond:ital,wght@0,400;0,500;1,400'],
  css: `
.theme-salon{--paper:#f5f0e2;--lbl:#f8f4e8;--ink:#1f2a24;--muted:#58604f;--accent:#2d5a43;--rule:#c9bd94;--hw:600;
  --head:"Cormorant Garamond","Iowan Old Style",Garamond,Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif;--body:"EB Garamond","Iowan Old Style",Garamond,Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif}
.theme-salon{line-height:1.38}
.theme-salon .ttl{font-weight:600;letter-spacing:.005em;line-height:1.04}
.theme-salon .kick{font-variant:small-caps;text-transform:lowercase;letter-spacing:.2em;font-size:1.05em;color:var(--accent)}
.theme-salon .hd,.theme-salon .ft,.theme-salon .k-tw .bd{text-align:center}
.theme-salon.k-tw .bd,.theme-salon.k-panel .bd,.theme-salon.k-wel .bd{text-align:center}
.theme-salon .ft{justify-content:center;text-align:center}
.theme-salon.k-sec .hd,.theme-salon.k-floor .hd,.theme-salon.k-art .hd,.theme-salon.k-notes .hd,.theme-salon.k-price .hd{text-align:start}
.theme-salon .pg::before{content:"";position:absolute;inset:calc(var(--k)*6mm);border:.3mm solid #b59a58;box-shadow:inset 0 0 0 calc(var(--k)*1mm) var(--paper),inset 0 0 0 calc(var(--k)*1.3mm) #b59a58;pointer-events:none}
.theme-salon .pg{padding:calc(var(--k)*17mm) calc(var(--k)*18mm) calc(var(--k)*15mm)}
.theme-salon .lbl{border:.25mm solid #b59a58;outline-color:#a9a9a9}
.theme-salon .lbl-in{--bs:10.4pt;padding:5.5mm 6mm 4.5mm}
.theme-salon .lbl-artist{font-variant:small-caps;letter-spacing:.06em;font-size:1.3em}
.theme-salon .lbl-num{color:var(--accent);font-style:italic;font-size:1.15em}
.theme-salon .lbl-text{border-top:.2mm solid #b59a58;font-size:.98em}
.theme-salon .shape{position:absolute;inset:0;background:radial-gradient(ellipse 46% 36% at 50% 52%,transparent 0 62%,#b59a58 62.4% 64%,transparent 64.4%),radial-gradient(ellipse 46% 36% at 50% 52%,#2d5a43 0 62%,transparent 62.4%),#ebe3cb}
.theme-salon .fl .room,.theme-salon .w .n,.theme-salon .pr .n{font-style:italic;letter-spacing:.02em}
.theme-salon .w .th,.theme-salon .pr .th{box-shadow:0 0 0 .4mm #b59a58}
.theme-salon .k-cover .meta,.theme-salon.k-cover .hd{text-align:center}
.theme-salon.k-back .pg{align-items:center;text-align:center}
`,
};
