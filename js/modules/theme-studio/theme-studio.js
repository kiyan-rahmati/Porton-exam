const THEMES = [
  {id:"midnight",name:"Midnight",label:"Midnight",desc:"Neon purple on deep navy",mode:"dark",colors:["#101426","#202743","#8b7cff","#c3a6ff"],vars:{bg:"#101426",surface:"#202743",ink:"#f2f2ff",muted:"#a6afca",line:"#343d5c",primary:"#8b7cff",primary2:"#c3a6ff",navy:"#0a0f20",accent:"#e5bd72",sidebar:"#0a0f20",sidebar2:"#24234c"}},
  {id:"arctic",name:"Arctic",label:"Arctic",desc:"Icy white and crystal blue",mode:"light",colors:["#f1f8ff","#ffffff","#3185d8","#78c8f4"],vars:{bg:"#f1f8ff",surface:"#ffffff",ink:"#172b45",muted:"#6d8299",line:"#dceaf6",primary:"#3185d8",primary2:"#78c8f4",navy:"#102b48",accent:"#54b8d9",sidebar:"#102b48",sidebar2:"#194b72"}},
  {id:"aurora",name:"Aurora",label:"Aurora",desc:"Emerald, turquoise, and luminous",mode:"dark",colors:["#0d2227","#17383b","#27c5a5","#80ead1"],vars:{bg:"#0d2227",surface:"#17383b",ink:"#eafff9",muted:"#9dc9c0",line:"#2b5555",primary:"#27c5a5",primary2:"#80ead1",navy:"#091a20",accent:"#d6c47b",sidebar:"#091a20",sidebar2:"#17413e"}},
  {id:"sunset",name:"Sunset",label:"Sunset",desc:"Warm orange, coral, and pink",mode:"light",colors:["#fff4ef","#ffffff","#ed7657","#f4a1a0"],vars:{bg:"#fff4ef",surface:"#ffffff",ink:"#442a32",muted:"#9b7778",line:"#f2dcd6",primary:"#ed7657",primary2:"#f4a1a0",navy:"#3b202e",accent:"#e8ae55",sidebar:"#3b202e",sidebar2:"#683347"}},
  {id:"ocean",name:"Ocean",label:"Ocean",desc:"Deep blue with turquoise waves",mode:"dark",colors:["#0b1c32","#142f4d","#2d9cdb","#63d5e8"],vars:{bg:"#0b1c32",surface:"#142f4d",ink:"#eef8ff",muted:"#9bb8d0",line:"#294968",primary:"#2d9cdb",primary2:"#63d5e8",navy:"#071629",accent:"#e7c878",sidebar:"#071629",sidebar2:"#123b59"}},
  {id:"cyberpunk",name:"Cyberpunk",label:"Cyberpunk",desc:"Black with laser pink and purple",mode:"dark",colors:["#100d1b","#21152e","#f04fc8","#8d70ff"],vars:{bg:"#100d1b",surface:"#21152e",ink:"#fff0fc",muted:"#c1a5c8",line:"#493052",primary:"#f04fc8",primary2:"#8d70ff",navy:"#090713",accent:"#f5d36b",sidebar:"#090713",sidebar2:"#321641"}},
  {id:"forest",name:"Forest",label:"Forest",desc:"Pine green and natural gold",mode:"dark",colors:["#12251d","#203b2d","#62b879","#d4b96b"],vars:{bg:"#12251d",surface:"#203b2d",ink:"#f1f8ed",muted:"#adc1ad",line:"#3b5a45",primary:"#62b879",primary2:"#a6d58b",navy:"#0b1912",accent:"#d4b96b",sidebar:"#0b1912",sidebar2:"#294a35"}},
  {id:"royal",name:"Royal",label:"Royal",desc:"Regal purple and luxury gold",mode:"dark",colors:["#1c1530","#30244b","#9b7be8","#e3c477"],vars:{bg:"#1c1530",surface:"#30244b",ink:"#faf5ff",muted:"#c1b3d6",line:"#514269",primary:"#9b7be8",primary2:"#c5a8ff",navy:"#120d22",accent:"#e3c477",sidebar:"#120d22",sidebar2:"#3c2c5e"}},
  {id:"rose",name:"Rose",label:"Rose",desc:"Soft pink and violet",mode:"light",colors:["#fff2f7","#ffffff","#d85c91","#b78be8"],vars:{bg:"#fff2f7",surface:"#ffffff",ink:"#46263b",muted:"#98788d",line:"#f1dce8",primary:"#d85c91",primary2:"#b78be8",navy:"#3b1d35",accent:"#d8a85d",sidebar:"#3b1d35",sidebar2:"#673454"}},
  {id:"dracula",name:"Dracula",label:"Dracula",desc:"Charcoal with purple and pink",mode:"dark",colors:["#282a36","#343746","#bd93f9","#ff79c6"],vars:{bg:"#282a36",surface:"#343746",ink:"#f8f8f2",muted:"#b7b9c9",line:"#484b5d",primary:"#bd93f9",primary2:"#ff79c6",navy:"#191a24",accent:"#f1fa8c",sidebar:"#191a24",sidebar2:"#353047"}},
  {id:"nord",name:"Nord",label:"Nord",desc:"Calm, cool Scandinavian tones",mode:"light",colors:["#edf2f7","#ffffff","#5e81ac","#88c0d0"],vars:{bg:"#edf2f7",surface:"#ffffff",ink:"#2e3440",muted:"#687586",line:"#d8e0e9",primary:"#5e81ac",primary2:"#88c0d0",navy:"#2e3a4d",accent:"#d6a85f",sidebar:"#2e3a4d",sidebar2:"#43556e"}},
  {id:"solar",name:"Solar",label:"Solar",desc:"Warm cream, amber, and orange",mode:"light",colors:["#fff8e9","#fffdf7","#d58a27","#f0b94f"],vars:{bg:"#fff8e9",surface:"#fffdf7",ink:"#3e3020",muted:"#8c795f",line:"#eee2c9",primary:"#d58a27",primary2:"#f0b94f",navy:"#392a1a",accent:"#bd6b35",sidebar:"#392a1a",sidebar2:"#624323"}}
];
const STORAGE_KEY = "proton-exam-theme";
const $ = (s, root=document) => root.querySelector(s);

function applyTheme(id) {
  const theme = THEMES.find(item => item.id === id) || THEMES[0];
  const root = document.documentElement;
  const v = theme.vars;
  root.dataset.theme = theme.id;
  const map = {"--bg":v.bg,"--surface":v.surface,"--ink":v.ink,"--muted":v.muted,"--line":v.line,"--primary":v.primary,"--primary2":v.primary2,"--navy":v.navy,"--sidebar2":v.sidebar2,"--green":theme.id==="forest"?"#62b879":"#22a477","--red":"#e36b7b","--yellow":v.accent,"--px-bg":v.bg,"--px-surface":v.surface,"--px-ink":v.ink,"--px-muted":v.muted,"--px-line":v.line,"--px-primary":v.primary,"--px-primary-2":v.primary2,"--px-gold":v.accent,"--px-shadow":theme.mode==="dark"?"0 18px 50px rgba(0,0,0,.22)":"0 18px 50px rgba(30,39,75,.07)"};
  Object.entries(map).forEach(([key,value])=>root.style.setProperty(key,value));
  document.body.classList.toggle("dark", theme.mode === "dark");
  document.body.dataset.theme = theme.id;
  try { localStorage.setItem(STORAGE_KEY, theme.id); } catch (_) {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", v.navy);
  document.dispatchEvent(new CustomEvent("proton:themechange", {detail:{id:theme.id,mode:theme.mode}}));
  return theme;
}

function card(theme, active) {
  return `<button class="theme-card ${active?"is-active":""}" type="button" data-theme-choice="${theme.id}" aria-pressed="${active}" aria-label="Choose theme ${theme.label}">
    <span class="theme-card-preview" style="--preview-bg:${theme.colors[0]};--preview-surface:${theme.colors[1]};--preview-primary:${theme.colors[2]};--preview-accent:${theme.colors[3]}"><i></i><i></i><b></b><em></em></span>
    <span class="theme-card-copy"><strong>${theme.name}</strong><small>${theme.label}</small></span><span class="theme-check">✓</span>
  </button>`;
}

export function mountThemeStudio() {
  const trigger = $("#theme-studio-btn");
  if (!trigger) return;
  let selected = "midnight";
  try { selected = localStorage.getItem(STORAGE_KEY) || "midnight"; } catch (_) { selected = "midnight"; }
  applyTheme(selected);

  const shell = document.createElement("div");
  shell.className = "theme-studio-backdrop";
  shell.id = "theme-studio";
  shell.hidden = true;
  shell.innerHTML = `<section class="theme-studio" role="dialog" aria-modal="true" aria-labelledby="theme-studio-title">
    <header class="theme-studio-head"><div><span class="theme-studio-kicker">PERSONALIZE YOUR SPACE</span><h2 id="theme-studio-title">Proton Theme Studio</h2><p>Make your workspace feel like your own.</p></div><button type="button" class="theme-studio-close" aria-label="Close">×</button></header>
    <div class="theme-studio-toolbar"><span>12 curated themes</span><span class="theme-studio-live"><i></i> Live Preview</span></div>
    <div class="theme-grid">${THEMES.map(t=>card(t,t.id===selected)).join("")}</div>
    <footer class="theme-studio-foot"><span>Your selection is saved automatically.</span><button type="button" class="theme-reset">Reset to Default Theme</button></footer>
  </section>`;
  document.body.append(shell);
  const close = () => { shell.hidden = true; trigger.focus(); };
  const open = () => { shell.hidden = false; $(".theme-studio-close",shell).focus(); };
  trigger.addEventListener("click",open);
  $(".theme-studio-close",shell).addEventListener("click",close);
  shell.addEventListener("click",e=>{if(e.target===shell)close();});
  shell.addEventListener("click",e=>{
    const choice=e.target.closest("[data-theme-choice]");
    if(!choice)return;
    const theme=applyTheme(choice.dataset.themeChoice);
    shell.querySelectorAll("[data-theme-choice]").forEach(btn=>{const active=btn===choice;btn.classList.toggle("is-active",active);btn.setAttribute("aria-pressed",String(active));});
    selected=theme.id;
  });
  $(".theme-reset",shell).addEventListener("click",()=>{
    const theme=applyTheme("midnight"); selected=theme.id;
    shell.querySelectorAll("[data-theme-choice]").forEach(btn=>{const active=btn.dataset.themeChoice===selected;btn.classList.toggle("is-active",active);btn.setAttribute("aria-pressed",String(active));});
  });
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!shell.hidden)close();});
}
