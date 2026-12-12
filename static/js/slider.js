/* Adapted from the City-Mesh3R-v1 slider. Uses synchronized group downloads and bounded lifetimes. */
(function () {
  'use strict';
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const el = (tag, cls) => Object.assign(document.createElement(tag), {className:cls || ''});
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  function createComparisonSlider({kind,top,bottom,topLabel,bottomLabel,ratio=.5,onRatioChange,onIssue}) {
    const root=el('div',`comparison-slider is-${kind}`), videos=[], images=[];
    let disposed=false;
    function layer(cls,src,label) {
      const wrap=el('div',`cmp-layer ${cls}`);
      const media=el(kind==='video'?'video':'img',kind==='video'?'cmp-video':'cmp-image');
      const notice=el('div','cmp-notice'); notice.textContent=kind==='video'?'Video loading…':'Image loading…';
      if(kind==='video') {media.muted=true;media.playsInline=true;media.preload='metadata';media.setAttribute('aria-label',label);videos.push(media);}
      else {media.alt=label;media.decoding='async';images.push(media);}
      media.dataset.src=src;
      media.addEventListener(kind==='video'?'loadeddata':'load',()=>{notice.hidden=true; updateAspect();});
      if(kind==='video') media.addEventListener('loadedmetadata',updateAspect);
      media.addEventListener('error',()=>{if(disposed)return;notice.hidden=false;notice.textContent=`${label}: media unavailable`;onIssue?.(`Could not load ${src}`);});
      wrap.append(media,notice);return wrap;
    }
    const lower=layer('cmp-bottom',bottom,bottomLabel), upper=layer('cmp-top',top,topLabel);
    const labels=el('div','cmp-labels'); labels.innerHTML=`<span class="top-label">${escapeHtml(topLabel)}</span><span class="bottom-label">${escapeHtml(bottomLabel)}</span>`;
    const splitLine=el('div','cmp-divider'); const handle=el('button','cmp-handle');handle.type='button';handle.setAttribute('role','slider');handle.setAttribute('aria-label',`${topLabel} versus ${bottomLabel} comparison slider`);handle.setAttribute('aria-valuemin','2');handle.setAttribute('aria-valuemax','98');handle.innerHTML='<span></span>';
    root.append(lower,upper,labels,splitLine,handle);
    function updateAspect(){
      const nodes=kind==='video'?videos:images;
      const dims=nodes.map(n=>kind==='video'?[n.videoWidth,n.videoHeight]:[n.naturalWidth,n.naturalHeight]);
      if(dims[1][0]&&dims[1][1]) root.style.aspectRatio=`${dims[1][0]} / ${dims[1][1]}`;
      if(dims.every(d=>d[0]&&d[1])&&Math.abs(dims[0][0]/dims[0][1]-dims[1][0]/dims[1][1])>.01) onIssue?.('Aspect ratios differ; renders are fitted without cropping. Verify alignment.');
    }
    function setRatio(v){ratio=clamp(Number(v),.02,.98);root.style.setProperty('--split',`${ratio*100}%`);root.dataset.ratio=String(ratio);handle.setAttribute('aria-valuenow',String(Math.round(ratio*100)));}
    function change(v){setRatio(v);onRatioChange?.(ratio);}
    let pointer=null;
    function move(e){const r=root.getBoundingClientRect();change((e.clientX-r.left)/Math.max(1,r.width));}
    root.addEventListener('pointerdown',e=>{if(e.button!==0||pointer!==null)return;pointer=e.pointerId;root.setPointerCapture(pointer);move(e);});
    root.addEventListener('pointermove',e=>{if(pointer===e.pointerId)move(e);});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,e=>{if(pointer===e.pointerId)pointer=null;});
    handle.addEventListener('keydown',e=>{const keys={ArrowLeft:ratio-.03,ArrowRight:ratio+.03,Home:.02,End:.98};if(e.key in keys){e.preventDefault();change(keys[e.key]);}});
    setRatio(ratio);
    return {root, videos, images, setRatio, load(){if(disposed)return;for(const n of [...videos,...images])if(!n.hasAttribute('src'))n.src=n.dataset.src;},dispose(){disposed=true;for(const v of videos){v.pause();v.removeAttribute('src');v.load();}for(const img of images)img.removeAttribute('src');}};
  }
  function videoController(videos,root){
    const bar=el('div','video-controls'), buttons=el('div','playback-buttons');
    let wanted=true,visible=false,playing=false,starting=false,disposed=false,raf=0,token=0;
    let ready=false,preparing=null,abort=null; const urls=new Set();
    function button(label,handler){const b=el('button','button is-small is-rounded');b.type='button';b.textContent=label;b.addEventListener('click',handler);buttons.append(b);return b;}
    const play=button('Pause',()=>{wanted=!wanted;if(wanted)start();else pause('Paused.');});
    button('Restart',()=>{seek(0);if(wanted)start();});
    const speed=el('select','select-input speed-select');speed.setAttribute('aria-label','Playback speed');for(const n of [.5,1,1.5,2])speed.add(new Option(`${n}×`,n,false,n===1));
    speed.addEventListener('change',()=>videos.forEach(v=>v.playbackRate=Number(speed.value)));buttons.append(speed);
    const timeline=el('input','video-timeline');timeline.type='range';timeline.min=0;timeline.max=1;timeline.step=.01;timeline.value=0;timeline.disabled=true;timeline.setAttribute('aria-label','Shared video timeline');
    const clock=el('span','video-clock');clock.textContent='0:00 / —';const status=el('p','caption video-status');status.setAttribute('role','status');status.textContent='Videos will download together and autoplay at 1×.';
    bar.append(buttons,timeline,clock,status);root.append(bar);
    function duration(){return videos.every(v=>Number.isFinite(v.duration)&&v.duration>0)?Math.min(...videos.map(v=>v.duration)):0;}
    function fmt(n){return `${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}`;}
    function update(){const d=duration(),t=Math.min(videos[0]?.currentTime||0,d);timeline.disabled=!ready||!d;timeline.max=d||1;timeline.value=t;clock.textContent=`${fmt(t)} / ${d?fmt(d):'—'}`;}
    function seek(t){const d=duration();if(!d)return;for(const v of videos)v.currentTime=clamp(t,0,d);update();}
    timeline.addEventListener('input',()=>{wanted=false;pause('Paused at selected time.');seek(Number(timeline.value));});
    function pause(message){token++;starting=playing=false;cancelAnimationFrame(raf);videos.forEach(v=>v.pause());play.textContent=wanted?'Pause':'Play';if(message)status.textContent=message;update();}
    function waitReady(v,signal){return new Promise((resolve,reject)=>{
      if(v.readyState>=2&&Number.isFinite(v.duration)){resolve();return;}
      if(signal.aborted){reject(new Error('Download cancelled'));return;}
      const timer=setTimeout(()=>finish(new Error('Timed out preparing video')),45000);
      function finish(error){clearTimeout(timer);v.removeEventListener('loadeddata',onReady);v.removeEventListener('error',onError);signal.removeEventListener('abort',onAbort);error?reject(error):resolve();}
      function onReady(){if(v.readyState>=2&&Number.isFinite(v.duration))finish();}
      function onError(){finish(new Error('Video decoding failed'));}function onAbort(){finish(new Error('Download cancelled'));}
      v.addEventListener('loadeddata',onReady);v.addEventListener('error',onError);signal.addEventListener('abort',onAbort,{once:true});
    });}
    function release(){for(const v of videos){v.pause();v.removeAttribute('src');v.load();}for(const url of urls)URL.revokeObjectURL(url);urls.clear();ready=false;}
    function prepare(){
      if(ready)return Promise.resolve();if(preparing)return preparing;
      abort=new AbortController();const signal=abort.signal;
      const sources=[...new Set(videos.map(v=>v.dataset.src))];
      status.textContent=`Downloading ${sources.length} synchronized videos…`;
      preparing=(async()=>{
        const map=new Map();let count=0;
        await Promise.all(sources.map(async src=>{
          const res=await fetch(src,{signal});if(!res.ok)throw new Error(`HTTP ${res.status}: ${src}`);
          const blob=await res.blob();if(signal.aborted||disposed)throw new Error('Download cancelled');
          const url=URL.createObjectURL(blob);urls.add(url);map.set(src,url);status.textContent=`Downloaded ${++count} / ${sources.length} videos…`;
        }));
        if(signal.aborted||disposed)throw new Error('Download cancelled');
        status.textContent='Preparing synchronized playback…';
        for(const v of videos){v.preload='auto';v.src=map.get(v.dataset.src);}
        await Promise.all(videos.map(v=>waitReady(v,signal)));
        if(disposed||signal.aborted)throw new Error('Download cancelled');
        ready=true;seek(0);update();
      })().catch(e=>{abort?.abort();if(!disposed)release();throw e;}).finally(()=>{preparing=null;});
      return preparing;
    }
    function tick(){if(!playing||disposed)return;const d=duration(),t=videos[0].currentTime;if(d&&t>=d-.04){restartLoop();return;}for(const v of videos.slice(1))if(!v.seeking&&Math.abs(v.currentTime-t)>.10)v.currentTime=t;update();raf=requestAnimationFrame(tick);}
    function restartLoop(){if(!playing)return;pause();seek(0);if(wanted&&visible)start();}
    async function start(){if(disposed||!wanted||!visible||document.hidden||playing||starting)return;const id=++token;starting=true;play.textContent='Pause';
      try{await prepare();if(disposed||id!==token||!wanted||!visible||document.hidden)return;
        if(duration()&&videos[0].currentTime>=duration()-.05)seek(0);else seek(videos[0].currentTime);
        videos.forEach(v=>v.playbackRate=Number(speed.value));
        await Promise.all(videos.map(v=>v.play()));if(disposed||id!==token)return;
        starting=false;playing=true;status.textContent=Math.max(...videos.map(v=>v.duration))-duration()>.12?'Playing to shortest duration; source durations differ. Verify temporal alignment.':'Playing in sync. Drag any slider to compare.';tick();
      }catch(e){if(!disposed&&id===token){wanted=false;pause(`Playback could not start: ${e.message}. Press Play to retry.`);}}
    }
    const listeners=[];function on(v,event,fn){v.addEventListener(event,fn);listeners.push(()=>v.removeEventListener(event,fn));}
    for(const v of videos){on(v,'loadedmetadata',update);on(v,'ended',restartLoop);on(v,'error',()=>{if(!disposed&&ready){wanted=false;pause('Video unavailable. Check the manifest paths and codecs.');}});}
    const visibility=()=>{if(document.hidden)pause('Playback paused while page is hidden.');else if(wanted&&visible)start();};document.addEventListener('visibilitychange',visibility);
    return {setVisible(value){visible=value;if(visible&&wanted)start();else if(!visible&&(playing||starting))pause('Playback paused outside the viewport.');},dispose(){disposed=true;wanted=false;pause();abort?.abort();document.removeEventListener('visibilitychange',visibility);listeners.forEach(fn=>fn());release();bar.remove();}};
  }
  window.CityMesh3RSlider={escapeHtml,createComparisonSlider,videoController};
})();
