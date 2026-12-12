(function () {
  "use strict";

  const D = window.CITYMESH3R_DATA;
  const S = window.CityMesh3RSlider;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function text(node, value) {
    if (node) node.textContent = value ?? "";
  }

  function get(path, obj = D) {
    return String(path).split(".").reduce((acc, key) => acc?.[key], obj);
  }

  // Inline SVG icons do not depend on an installed webfont.
  const iconPaths = {
    'fa-file-pdf':'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 15h8 M8 18h5',
    'fa-history':'M3 12a9 9 0 1 1 3 7 M3 4v8h8 M12 7v5l3 2',
    'fa-image':'M3 3h18v18H3z M3 17l6-6 4 4 3-3 5 5 M8 8h.01',
    'fa-play':'M8 5l12 7-12 7z', 'fa-quote-right':'M4 6h6v6H4z M14 6h6v6h-6z M10 12c0 4-2 6-5 6 M20 12c0 4-2 6-5 6',
    'fa-diagram-project':'M2 3h6v6H2z M16 9h6v6h-6z M2 15h6v6H2z M8 6h4v6h4 M8 18h4v-6',
    'fa-draw-polygon':'M4 4l16 3-3 13-13-4z M4 4l13 16 M4 16L20 7',
    'fa-vector-square':'M3 3h18v18H3z M8 8h8v8H8z M3 3l5 5 M21 3l-5 5 M3 21l5-5 M21 21l-5-5',
    'fa-chart-simple':'M3 3v18h18 M7 17v-5 M12 17V7 M17 17V4',
    'fa-award':'M12 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M8 13l-2 9 6-4 6 4-2-9',
    'fa-moon':'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z', 'fa-sun':'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
    'fa-chevron-down':'M6 9l6 6 6-6', 'fa-chevron-up':'M6 15l6-6 6 6', 'fa-copy':'M8 8h12v13H8z M4 16V3h12v2', 'fa-circle':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'
  };
  function iconHtml(icon) {
    const key=String(icon||'').split(' ').pop(), d=iconPaths[key]||iconPaths['fa-circle'];
    return `<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></span>`;
  }

  function applyTheme(mode, remember = false) {
    const value = mode === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = value;
    const btn = $("#theme-toggle");
    if (btn) {
      btn.querySelector(".icon").outerHTML = iconHtml(value === "dark" ? "fa-moon" : "fa-sun");
      text(btn.querySelector(".theme-toggle-label"), value === "dark" ? "Dark" : "Light");
      btn.setAttribute("aria-label", `Switch to ${value === "dark" ? "light" : "dark"} theme`);
    }
    if (remember && D.theme?.rememberChoice) { try { localStorage.setItem("citymesh3r-theme", value); } catch (_) {} }
  }

  function initTheme() {
    let saved = null; try { if (D.theme?.rememberChoice) saved = localStorage.getItem("citymesh3r-theme"); } catch (_) {}
    applyTheme(saved || D.theme?.default || "dark");
    $("#theme-toggle")?.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }

  function initNavbar() {
    $$('[data-text]').forEach(node => text(node, get(node.dataset.text)));
    $$(".navbar-burger").forEach(burger => {
      burger.addEventListener("click", () => {
        const target = document.getElementById(burger.dataset.target);
        burger.classList.toggle("is-active");
        burger.setAttribute("aria-expanded", burger.classList.contains("is-active") ? "true" : "false");
        target?.classList.toggle("is-active");
      });
    });
    $$(".navbar-item[href]").forEach(item => item.addEventListener("click", () => {
      $(".navbar-burger")?.classList.remove("is-active");
      $(".navbar-burger")?.setAttribute("aria-expanded", "false");
      $(".navbar-menu")?.classList.remove("is-active");
    }));
  }

  function renderHeading(container, cfg) {
    if (!container || !cfg) return;
    container.innerHTML = "";
    if (cfg.title) container.appendChild(el("h2", "", S.escapeHtml(cfg.title)));
    if (cfg.text) container.appendChild(el("p", "", cfg.text));
  }

  function renderHeadings() {
    $$('[data-heading]').forEach(node => renderHeading(node, D.headings?.[node.dataset.heading]));
  }

  function renderHero() {
    const p = D.paper;
    // Optional data.js controls; existing configurations need no edits.
    const spacing = p.heroSpacing || {};
    const hero = $("#hero");
    for (const [key, property, unit, min] of [
      ["titleLineHeight", "--hero-title-line-height", "", 1],
      ["textLineHeight", "--hero-text-line-height", "", 1],
      ["sectionGapRem", "--hero-section-gap", "rem", 0]
    ]) {
      const value = spacing[key];
      if (typeof value === "number" && Number.isFinite(value) && value >= min) {
        hero.style.setProperty(property, `${value}${unit}`);
      }
    }
    text($("#hero-eyebrow"), p.eyebrow || "");
    if (!p.eyebrow) $("#hero-eyebrow")?.remove();
    $("#hero-title").innerHTML = p.titleHtml || S.escapeHtml(p.shortTitle || "");

    const authors = $("#authors");
    authors.innerHTML = D.authors.map((a, i) => {
      const body = a.href ? `<a href="${S.escapeHtml(a.href)}" target="_blank" rel="noopener">${S.escapeHtml(a.name)}</a>` : S.escapeHtml(a.name);
      return `<span class="author-block">${body}</span>${i < D.authors.length - 1 ? '<span class="author-sep">·</span>' : ''}`;
    }).join(" ");

    const aff = $("#affiliations");
    aff.innerHTML = (p.affiliations || []).map(x => `<span>${S.escapeHtml(x)}</span>`).join("<br>");

    const venue = $("#venue-line");
    if (p.venue?.text) {
      venue.innerHTML = p.venue.href
        ? `<a href="${S.escapeHtml(p.venue.href)}" target="_blank" rel="noopener">${iconHtml("fa-award")}${S.escapeHtml(p.venue.text)}</a>`
        : `<span>${iconHtml("fa-award")}${S.escapeHtml(p.venue.text)}</span>`;
    } else {
      venue.remove();
    }

    const links = $("#paper-links");
    links.innerHTML = (p.links || []).map(link => {
      const disabled = !link.href || link.href === "#";
      const href = disabled ? "#" : link.href;
      return disabled ? `<button type="button" class="button is-rounded project-button" disabled title="Paper link not yet available">${iconHtml(link.icon)}<span>${S.escapeHtml(link.label)}</span></button>` : `<a class="button is-rounded project-button" href="${S.escapeHtml(href)}" ${href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${iconHtml(link.icon)}<span>${S.escapeHtml(link.label)}</span></a>`;
    }).join("");
    text($("#tagline"), p.tagline || "");
  }

  function renderAbstract() {
    const wrap = $("#abstract-text");
    const paragraphs = D.abstract || [];
    const ui = D.abstractUi || {};
    const previewCount = Math.max(0, Number(ui.previewParagraphs ?? 1));
    const readMoreLabel = ui.readMoreLabel || "Read full abstract";
    const showLessLabel = ui.showLessLabel || "Show less";
    const tldr = D.abstractTldr || D.tldr ||
      "";
    const preview = paragraphs.slice(0, previewCount).map(p => `<p class="abstract-preview">${S.escapeHtml(p)}</p>`).join("");
    // Only reveal the paragraphs that are not already visible in the preview.
    const full = paragraphs.slice(previewCount).map(p => `<p>${S.escapeHtml(p)}</p>`).join("");
    wrap.innerHTML = `
      <div class="abstract-tldr"><h3>TL;DR</h3><p>${S.escapeHtml(tldr)}</p></div>
      ${preview}
      ${full ? `<button class="button is-small is-rounded abstract-toggle" type="button" aria-expanded="false">
        <span>${S.escapeHtml(readMoreLabel)}</span>${iconHtml("fa-chevron-down")}
      </button>
      <div class="abstract-full" hidden>${full}</div>` : ""}`;
    const btn = wrap.querySelector(".abstract-toggle");
    const fullBox = wrap.querySelector(".abstract-full");
    btn?.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", expanded ? "false" : "true");
      fullBox.hidden = expanded;
      btn.querySelector("span:first-child").textContent = expanded ? readMoreLabel : showLessLabel;
      btn.querySelector(".icon").outerHTML = iconHtml(expanded ? "fa-chevron-down" : "fa-chevron-up");
    });
  }

  function renderCards(target, items) {
    const root = $(target);
    if (!root) return;
    root.innerHTML = (items || []).map(item => `
      <article class="info-card">
        <div class="info-card-head">
          <div class="card-icon">${iconHtml(item.icon)}</div>
          <h3>${S.escapeHtml(item.title)}</h3>
        </div>
        <p>${S.escapeHtml(item.text)}</p>
      </article>`).join("");
  }

  const renderLabel = key => D.media.renderLabels[key] || key;
  const modeOptions = [{id:'focus',label:'Focus'},{id:'all',label:'All sliders'}];
  const pathValid = p => typeof p === 'string' && p.trim() && !/^(?:javascript|data):/i.test(p);
  function readManifest(m) {
    if(!m || m.schema_version!==1 || typeof m.methods!=='object' || !Array.isArray(m.scenes) || !m.methods[m.reference_method]) throw new Error('Unsupported or invalid media manifest (expected schema_version 1).');
    const ids=Object.keys(m.methods);if(ids.length<2||new Set(m.scenes.map(s=>s.id)).size!==m.scenes.length)throw new Error('Invalid methods or duplicate scene IDs.');
    for(const s of m.scenes){if(!s.id||!s.label||!Array.isArray(s.images)||!s.videos||typeof s.videos!=='object')throw new Error(`Invalid scene: ${s.id||'unknown'}`);}
    return m;
  }
  function choice(label, options, value, onChange, compact=false) {
    const wrap=el('div','control-label choice-control'+(compact?' compact-choice':''));
    const name=el('span','choice-label');name.textContent=label;wrap.append(name);
    const select=el('select','select-input choice-select');select.setAttribute('aria-label',label);
    const buttons=el('div','choice-buttons');buttons.setAttribute('role','group');buttons.setAttribute('aria-label',label);
    for(const opt of options){select.add(new Option(opt.label,opt.id,false,opt.id===value));const b=el('button','button is-small is-rounded choice-button');b.type='button';b.textContent=opt.label;b.dataset.value=opt.id;b.setAttribute('aria-pressed',String(opt.id===value));b.classList.toggle('is-active',opt.id===value);b.addEventListener('click',()=>{if(opt.id!==value)onChange(opt.id);});buttons.append(b);}
    select.addEventListener('change',()=>onChange(select.value));wrap.append(select,buttons);return wrap;
  }
  // Scene statistics carried over from the v1 website (not gallery asset counts).
  // Override these if the v2 reconstruction uses a different image subset or area.
  const v1SceneMetadata = {
    "gauu-scene": {
      lower: {images: 670, area: "1.02 sq.km."},
      upper: {images: 715, area: "0.923 sq.km."},
      lfls: {images: 1106, area: "1.467 sq.km."},
      sziit: {images: 1215, area: "1.557 sq.km."}
    },
    "urban-scene-3d": {residence: {images: 2582, area: "0.1 sq.km."}}
  };
  function sceneMetadataChips(scene) {
    const names = {"gauu-scene": "GauU-Scene", "urban-scene-3d": "UrbanScene3D"};
    const metadata = {
      ...v1SceneMetadata[scene.dataset]?.[scene.id],
      ...scene.metadata,
      ...D.media.sceneMetadata?.[scene.id]
    };
    const chips = el("div", "meta-chips gallery-context");
    chips.setAttribute("aria-label", "Selected scene details");
    const fields = [
      ["Dataset", names[scene.dataset] || scene.dataset],
      ["Scene", scene.label],
      ["Images", metadata.images],
      ["Area", metadata.area]
    ];
    for (const [label, value] of fields) {
      const chip = el("span");
      const key = el("b");
      key.textContent = label;
      chip.append(key, document.createTextNode(value == null || String(value).trim() === "" ? "Not specified" : String(value)));
      chips.append(chip);
    }
    return chips;
  }
  function createExplorer(m, kind, teaser=false) {
    const card=el('div','widget-card phase1-explorer');const controls=el('div','widget-controls wrap-controls');const note=el('p','caption explorer-note');note.setAttribute('role','status');const content=el('div','explorer-content');const transport=el('div','explorer-transport');card.append(controls,content,transport,note);
    const ref=m.reference_method, baselines=Object.keys(m.methods).filter(k=>k!==ref);
    const methodOpts=baselines.map(id=>({id,label:m.methods[id]}));
    const available=(renders,key)=>Boolean(renders?.[key]&&pathValid(renders[key][ref])&&baselines.some(b=>pathValid(renders[key][b])));
    const scenes=m.scenes.filter(s=>kind==='image'?s.images.some(v=>Object.keys(v.renders||{}).some(k=>available(v.renders,k))):Object.keys(s.videos).some(k=>available(s.videos,k)));
    if(!scenes.length){card.textContent='No comparison media is configured for this section.';return card;}
    if(teaser&&!scenes.some(s=>s.id===m.teaser?.scene&&s.images.some(v=>v.id===m.teaser?.view))){card.textContent='Teaser scene/view is not configured correctly in the manifest.';return card;}
    const state={scene:teaser?m.teaser?.scene:D.media.defaultScene,view:teaser?m.teaser?.view:null,baseline:D.media.defaultBaseline,mode:teaser?'all':D.media.defaultMode,render:'mesh',ratio:.5};
    let sliders=[],video=null,observer=null,animation=0,visible=false,animateEnabled=true;
    let animateButton=null;
    function stopAnimation(){cancelAnimationFrame(animation);animation=0;}
    function setRatio(r){state.ratio=r;sliders.forEach(s=>s.setRatio(r));}
    function syncAnimation(){
      stopAnimation();
      if(animateButton){animateButton.textContent=animateEnabled?'Stop slider animation':'Animate slider';animateButton.classList.toggle('is-active',animateEnabled);animateButton.setAttribute('aria-pressed',String(animateEnabled));}
      if(!animateEnabled||!visible||document.hidden)return;
      const start=performance.now();
      function frame(now){if(!animateEnabled||!visible||document.hidden){animation=0;return;}setRatio(.5+.45*Math.sin((now-start)/2200*Math.PI));animation=requestAnimationFrame(frame);}
      animation=requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange',syncAnimation);
    function dispose(){stopAnimation();observer?.disconnect();observer=null;video?.dispose();video=null;sliders.forEach(s=>s.dispose());sliders=[];visible=false;}
    function update(key,value){state[key]=value;if(key==='scene')state.view=null;render();}
    function addChoice(label,options,value,key,compact=false){controls.append(choice(label,options,value,v=>update(key,v),compact));}
    function render(){card.querySelectorAll('.gallery-context').forEach(n=>n.remove());dispose();controls.replaceChildren();content.replaceChildren();transport.replaceChildren();note.textContent='';
      const scene=scenes.find(s=>s.id===state.scene)||scenes[0];state.scene=scene.id;
      const views=kind==='image'?scene.images.filter(v=>Object.keys(v.renders||{}).some(k=>available(v.renders,k))):[];
      const view=views.find(v=>v.id===state.view)||views[0];if(view)state.view=view.id;
      const renders=kind==='image'?view?.renders:scene.videos;
      const types=Object.keys(renders||{}).filter(k=>available(renders,k)).sort((a,b)=>(a==='mesh'?-2:a==='normals'?-1:0)-(b==='mesh'?-2:b==='normals'?-1:0));
      if(!types.includes(state.render))state.render=types[0];
      const selectedTypes=kind==='image'&&(teaser||state.mode==='focus')?types:[state.render];
      const validBaselines=baselines.filter(b=>selectedTypes.every(k=>pathValid(renders?.[k]?.[b])));
      if(!validBaselines.includes(state.baseline))state.baseline=validBaselines.includes(D.media.defaultBaseline)?D.media.defaultBaseline:validBaselines[0];
      if(!teaser){addChoice('View mode',modeOptions,state.mode,'mode',true);addChoice('Scene',scenes.map(s=>({id:s.id,label:s.label})),state.scene,'scene');if(kind==='image')addChoice('Viewpoint',views.map(v=>({id:v.id,label:`View ${v.id}`})),state.view,'view');}
      if(!teaser&&(kind==='video'||state.mode==='all')&&types.length>1)addChoice('Render type',types.map(id=>({id,label:renderLabel(id)})),state.render,'render',true);
      if(!teaser&&state.mode==='focus')addChoice('Compare against',methodOpts.filter(o=>validBaselines.includes(o.id)),state.baseline,'baseline');
      controls.hidden=teaser;
      const jobs=teaser?selectedTypes.flatMap(k=>validBaselines.map(b=>[k,b])):state.mode==='all'?validBaselines.map(b=>[state.render,b]):selectedTypes.map(k=>[k,state.baseline]);
      if(!jobs.length||!validBaselines.length){note.textContent='No complete comparison pair for this selection. Check the manifest.';return;}
      const columns=teaser?validBaselines.length:jobs.length;
      content.className=`explorer-content comparison-grid ${columns===1?'single':columns===2?'two':'three'}${teaser?' teaser-grid':''}`;
      const messages=new Set();const issue=msg=>{messages.add(msg);note.textContent=[...messages].join(' · ');};
      for(const [type,b] of jobs){const panel=el('div','comparison-panel');panel.dataset.render=type;panel.dataset.baseline=b;const h=el('h3','comparison-subtitle');h.textContent=teaser?`${renderLabel(type)} · vs. ${m.methods[b]}`:state.mode==='all'?`vs. ${m.methods[b]}`:kind==='image'?`${renderLabel(type)} render`:`${scene.label} · ${renderLabel(type)}`;
        const slider=S.createComparisonSlider({kind,top:renders[type][ref],bottom:renders[type][b],topLabel:m.methods[ref],bottomLabel:m.methods[b],ratio:state.ratio,onRatioChange:r=>{animateEnabled=false;syncAnimation();setRatio(r);},onIssue:issue});sliders.push(slider);panel.append(h,slider.root);content.append(panel);}
      const toolrow=el('div','playback-buttons slider-tools');
      animateButton=el('button','button is-small is-rounded');animateButton.type='button';animateButton.addEventListener('click',()=>{animateEnabled=!animateEnabled;syncAnimation();});
      const reset=el('button','button is-small is-rounded');reset.type='button';reset.textContent='Reset slider';reset.addEventListener('click',()=>{animateEnabled=false;syncAnimation();setRatio(.5);});
      toolrow.append(animateButton,reset);transport.append(toolrow);
      if(kind==='video')video=S.videoController(sliders.flatMap(s=>s.videos),transport);
      function visibility(isVisible){visible=isVisible;if(isVisible&&kind==='image')sliders.forEach(s=>s.load());if(kind==='video')video?.setVisible(isVisible);syncAnimation();}
      if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>visibility(entries.some(e=>e.isIntersecting)),{threshold:0});observer.observe(content);}else visibility(true);
      if(teaser)sliders.forEach(s=>s.load());
      syncAnimation();
      if (!teaser) content.before(sceneMetadataChips(scene));
      if(validBaselines.length<baselines.length)issue('Some baseline media is not configured for this render selection.');
    }
    render();return card;
  }
  async function media(){const targets=['#teaser-media','#image-gallery','#video-gallery'];targets.forEach(id=>text($(id),'Loading media manifest…'));
    try{const response=await fetch(D.media.manifest,{cache:'no-cache'});if(!response.ok)throw new Error(`Manifest request returned HTTP ${response.status}`);const m=readManifest(await response.json());const widgets=[createExplorer(m,'image',true),createExplorer(m,'image'),createExplorer(m,'video')];targets.forEach((id,i)=>$(id).replaceChildren(widgets[i]));}
    catch(e){console.error(e);targets.forEach(id=>{const msg=el('div','widget-card media-error');msg.textContent=`Media unavailable: ${e.message}. Place your generated manifest at ${D.media.manifest} and serve the site via HTTP(S).`;$(id).replaceChildren(msg);});}
  }
  function quantitative(){const charts=window.CityMesh3RCharts;charts.renderTable($('#tables'),D);charts.renderPlots($('#plots'),D);charts.renderAblations($('#ablation-tables'),D);}
  function renderBibtex(){text($('#bibtex-code'),D.bibtex);text($('#footer-text'),D.footer);const btn=$('#copy-bibtex');btn.querySelector('.icon').outerHTML=iconHtml('fa-copy');btn.addEventListener('click',async()=>{let ok=false;try{await navigator.clipboard.writeText(D.bibtex);ok=true;}catch(_){const range=document.createRange();range.selectNodeContents($('#bibtex-code'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);try{ok=document.execCommand('copy');}catch(_){}if(ok)sel.removeAllRanges();}btn.querySelector('span:last-child').textContent=ok?'Copied':'Select & copy';setTimeout(()=>btn.querySelector('span:last-child').textContent='Copy',1800);});}
  function main(){initTheme();initNavbar();renderHeadings();renderHero();renderAbstract();renderCards('#contribution-grid',D.contributions);quantitative();renderBibtex();media();if(D.methodRelease.enabled)window.CityMesh3RMethod.mount();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',main);else main();
})();
