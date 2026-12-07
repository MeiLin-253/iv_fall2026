let selectionIndex;

export function treemap(ctx) {
      const { artists, colors, state, show, hide, fmt, renderArtist } = ctx;
      const existing=d3.select('#treemap').select('svg');
      if (!existing.empty() && existing.attr('data-decade')===String(state.decade)) {
        updateSelection(existing,state);
        return;
      }
      const w=900,h=530, subset=artists.filter(d=>d.decade===state.decade); const byGenre=d3.groups(subset,d=>d.genre).map(([name,rows])=>({name,children:rows.map(r=>({name:r.artist,genre:name,value:r.count}))}));
      const hierarchy=d3.hierarchy({children:byGenre}).sum(d=>d.value||0).sort((a,b)=>b.value-a.value);d3.treemap().size([w,h]).paddingOuter(2).paddingTop(20).paddingInner(1).round(true)(hierarchy);
      const svg=d3.select('#treemap').selectAll('svg').data([0]).join('svg').attr('viewBox',`0 0 ${w} ${h}`).attr('data-decade',state.decade).attr('aria-label','Treemap of genres and artist chart appearances');svg.selectAll('*').remove();
      const groups=svg.selectAll('g.genre').data(hierarchy.children).join('g').attr('class','genre');groups.append('rect').attr('x',d=>d.x0).attr('y',d=>d.y0).attr('width',d=>d.x1-d.x0).attr('height',d=>d.y1-d.y0).attr('fill',d=>colors(d.data.name)).attr('opacity',.4).on('click',(event,d)=>{if(state.artist) return;state.genre=d.data.name;renderArtist();});
      groups.append('text').attr('x',d=>d.x0+4).attr('y',d=>d.y0+14).attr('font-weight','bold').text(d=>d.x1-d.x0>65?d.data.name:'');
      const leaves=groups.selectAll('g.cell').data(d=>d.leaves()).join('g').attr('class','cell').attr('tabindex',0).attr('role','button').attr('aria-label',d=>`${d.data.name}, ${d.data.genre}, ${fmt(d.value)} weighted appearances`).on('click',(event,d)=>{state.genre=d.data.genre;state.artist=d.data.name;renderArtist();}).on('keydown',(event,d)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();state.genre=d.data.genre;state.artist=d.data.name;renderArtist();}}).on('mousemove',(event,d)=>show(event,`${d.data.name} · ${d.data.genre}: ${fmt(d.value)} weighted weekly appearances`)).on('mouseleave',hide);
      leaves.append('title').text(d=>`${d.data.name} · ${d.data.genre}: ${fmt(d.value)} weighted weekly appearances`);
      leaves.append('rect').attr('x',d=>d.x0).attr('y',d=>d.y0).attr('width',d=>Math.max(0,d.x1-d.x0)).attr('height',d=>Math.max(0,d.y1-d.y0)).attr('fill',d=>colors(d.data.genre)).attr('vector-effect','non-scaling-stroke');
      const byArtist=new Map(),byFamily=new Map();
      leaves.each(function(d){const list=byArtist.get(d.data.name)||[];list.push(this);byArtist.set(d.data.name,list);});
      groups.each(function(d){byFamily.set(d.data.name,this);});
      selectionIndex={byArtist,byFamily,artist:null,genre:null};
      updateSelection(svg,state);
    }

function updateSelection(svg,state) {
  if(selectionIndex.artist!==state.artist){
    for(const node of selectionIndex.byArtist.get(selectionIndex.artist)||[]) node.classList.remove('selected');
    for(const node of selectionIndex.byArtist.get(state.artist)||[]) node.classList.add('selected');
    if(Boolean(selectionIndex.artist)!==Boolean(state.artist)) svg.classed('has-artist',Boolean(state.artist));
    selectionIndex.artist=state.artist;
  }
  if(selectionIndex.genre!==state.genre){
    selectionIndex.byFamily.get(selectionIndex.genre)?.classList.remove('selected-genre');
    selectionIndex.byFamily.get(state.genre)?.classList.add('selected-genre');
    if(Boolean(selectionIndex.genre)!==Boolean(state.genre)) svg.classed('has-genre',Boolean(state.genre));
    selectionIndex.genre=state.genre;
  }
}
