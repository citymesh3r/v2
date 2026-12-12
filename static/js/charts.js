/* No chart-library dependency. SVG plots derive directly from the same table data. */
(function(){
  'use strict';
  const esc=window.CityMesh3RSlider.escapeHtml;
  const metrics=['Precision','Recall','F1-score','Runtime'];
  const f=(v,i)=>i===3?String(v):v.toFixed(5);
  const node=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls||''});
  function renderTable(root,D){
    const card=node('article','table-card');card.innerHTML='<h3>Whole-scene reconstruction</h3><p>GauU-Scene · Controlled evaluation protocol · Table 1 in the camera-ready paper. Tied ranks are highlighted equally.</p>';
    const scroll=node('div','table-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label','Scrollable quantitative results');const table=node('table','table is-fullwidth result-table');
    table.innerHTML='<thead><tr><th scope="col">Scene</th><th scope="col">Method</th><th scope="col">Precision ↑</th><th scope="col">Recall ↑</th><th scope="col">F1 ↑</th><th scope="col">Time (min) ↓</th></tr></thead>'+D.metrics.map(s=>{const ranks=metrics.map((_,i)=>[...new Set(s.rows.map(r=>r[i]))].sort((a,b)=>i===3?a-b:b-a));return '<tbody>'+s.rows.map((row,j)=>`<tr>${j===0?`<th class="scene-cell" scope="rowgroup" rowspan="${s.rows.length}">${esc(s.label)}</th>`:''}<th scope="row" class="${j===D.methods.length-1?'ours-cell':'method-cell'}">${esc(D.methods[j].label)}</th>${row.map((v,i)=>`<td class="${v===ranks[i][0]?'rank-best':v===ranks[i][1]?'rank-second':''}">${f(v,i)}</td>`).join('')}</tr>`).join('')+'</tbody>';}).join('');
    scroll.append(table);card.append(scroll);root.replaceChildren(card);
  }
  function renderPlots(root,D){
    const grid=node('div','single-plot');root.replaceChildren(grid);const means=D.methods.map((_,i)=>[0,1,2,3].map(k=>D.metrics.reduce((a,s)=>a+s.rows[i][k],0)/D.metrics.length));
    const colors=D.methods.map(m=>m.color), names=D.methods.map(m=>m.label);
    
    function card(title,note){const c=node('article','table-card plot-card');c.innerHTML=`<h3>${esc(title)}</h3><p>${esc(note)}</p>`;grid.append(c);return c;}
    function svg(content,label){return `<svg class="plot-svg" viewBox="0 0 520 300" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;}
    function t(x,y,s,anchor='start',cls='plot-tick'){return `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${esc(s)}</text>`;}
    const b=card('F1-score vs. runtime','Four-scene means · Upper-left is better');
    const xx=v=>60+v/400*427, yy=v=>245-(v-.14)/.05*210;
    b.insertAdjacentHTML('beforeend',svg([0,100,200,300,400].map(v=>`<line x1="${xx(v)}" x2="${xx(v)}" y1="35" y2="245" class="plot-gridline"/>${t(xx(v),264,v,'middle')}`).join('')+[.14,.15,.16,.17,.18,.19].map(v=>`<line x1="60" x2="487" y1="${yy(v)}" y2="${yy(v)}" class="plot-gridline"/>${t(53,yy(v)+4,v.toFixed(2),'end')}`).join('')+`<path d="M60 35V245H487" class="plot-axis"/>`+means.map((r,i)=>{const offset=[[-8,-12],[12,17],[12,-7],[12,-10]][i];return `<circle cx="${xx(r[3])}" cy="${yy(r[2])}" r="${i===3?7:5}" fill="${colors[i]}"><title>${esc(names[i])}: ${r[2].toFixed(5)}, ${r[3].toFixed(2)} min</title></circle>${t(xx(r[3])+offset[0],yy(r[2])+offset[1],names[i],i===0?'end':'start','plot-point-label')}`;}).join('')+t(270,290,'Runtime (minutes)','middle')+`<text transform="translate(15 140) rotate(-90)" text-anchor="middle" class="plot-tick">Mean F1-score</text>`, 'Average F1 versus runtime: '+means.map((r,i)=>`${names[i]} ${r[2].toFixed(5)}, ${r[3].toFixed(2)} min`).join(', ')));
  }
  function renderAblations(root,D){
    root.replaceChildren();
    for(const cfg of D.ablations){
      const card=node('article','table-card');card.innerHTML=`<h3>${esc(cfg.title)}</h3><p>${esc(cfg.note)}</p>`;
      const scroll=node('div','table-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label',cfg.title+' results');
      const table=node('table','table is-fullwidth result-table');
      const columns=cfg.groupLabel?[cfg.groupLabel,...cfg.columns]:cfg.columns;
      table.innerHTML='<thead><tr>'+columns.map(c=>`<th scope="col">${esc(c)}</th>`).join('')+'</tr></thead>'+cfg.groups.map(group=>{
        const ranks=cfg.directions.map((dir,i)=>[...new Set(group.rows.map(r=>r[i+1]).filter(Number.isFinite))].sort((a,b)=>dir==='min'?a-b:b-a));
        return '<tbody>'+group.rows.map((row,j)=>`<tr>${cfg.groupLabel&&j===0?`<th class="scene-cell" scope="rowgroup" rowspan="${group.rows.length}">${esc(group.label)}</th>`:''}<th scope="row" class="method-cell">${esc(row[0])}</th>${row.slice(1).every(v=>v===null)?`<td class="failure-cell" colspan="${cfg.directions.length}">Mesh refinement failure</td>`:row.slice(1).map((v,i)=>`<td class="${v===ranks[i][0]?'rank-best':v===ranks[i][1]?'rank-second':''}">${v===null?'—':i===cfg.timeColumn?String(v):v.toFixed(5)}</td>`).join('')}</tr>`).join('')+'</tbody>';
      }).join('');
      scroll.append(table);card.append(scroll);root.append(card);
    }
  }
  window.CityMesh3RCharts={renderTable,renderPlots,renderAblations};
})();
