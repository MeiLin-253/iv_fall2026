export function timeline(ctx) {
  const { root, genres, colors, state, years, show, hide, render } = ctx;
  const w=1100,h=310,m={l:48,r:20,t:12,b:32};
  const first=years[0].year,last=years[years.length-1].year;
  const x=d3.scaleLinear().domain([first,last]).range([m.l,w-m.r]);
  const y=d3.scaleLinear().domain([0,1]).range([h-m.b,m.t]);
  const svg=root.selectAll('svg').data([0]).join('svg').attr('viewBox',`0 0 ${w} ${h}`).attr('aria-label',`Annual chart appearance share by genre, ${first} to ${last}; click a decade to highlight it`);
  const series=d3.stack().keys(genres)(years);
  const area=d3.area().x(d=>x(d.data.year)).y0(d=>y(d[0])).y1(d=>y(d[1]));
  const plot=svg.selectAll('.plot').data([0]).join('g').attr('class','plot');
  const bands=plot.selectAll('.band').data(series,d=>d.key).join('path')
    .attr('class','band').attr('d',area).attr('fill',d=>colors(d.key))
    .attr('opacity',d=>state.timelineGenre&&d.key!==state.timelineGenre?.18:1)
    .attr('stroke',d=>d.key===state.timelineGenre?'#ecff3b':'none')
    .attr('stroke-width',d=>d.key===state.timelineGenre?2:0);

  const decadeRanges=Array.from({length:7},(_,i)=>{
    const decade=1950+i*10;
    return {decade,start:decade===1950?1958:decade,end:decade===1950?1959:decade+9};
  });
  const decadeLayer=svg.selectAll('.decade-interaction').data([0]).join('g').attr('class','decade-interaction');
  const overlay=decadeLayer.selectAll('.decade-hit').data(decadeRanges,d=>d.decade).join('rect')
    .attr('class','decade-hit')
    .attr('x',d=>x(Math.max(first,d.start-(d.decade===1950?0:.5))))
    .attr('y',m.t)
    .attr('width',d=>Math.max(2,x(Math.min(last,d.end+.5))-x(Math.max(first,d.start-(d.decade===1950?0:.5))))
    .attr('height',h-m.t-m.b)
    .attr('role','button').attr('tabindex',0)
    .attr('aria-label',d=>`Preview ${d.decade}s; click to select the decade`)
    .style('cursor','pointer')
    .on('mouseenter',(event,d)=>{state.hoverDecade=d.decade;paintFocus();show(event,`${d.decade}s · click to select`);})
    .on('mousemove',(event,d)=>{state.hoverDecade=d.decade;paintFocus();})
    .on('mouseleave',()=>{state.hoverDecade=null;paintFocus();hide();})
    .on('click',(event,d)=>selectDecade(d))
    .on('keydown',(event,d)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectDecade(d);}});
  function selectDecade(d){
    state.decade=d.decade;
    state.yearRange=[d.start,d.end];
    state.timelineFocus=true;
    state.hoverDecade=null;
    state.artist=null;
    state.genre=null;
    render();
  }
  function paintFocus(){
    const focus=state.hoverDecade??(state.yearRange?state.decade:null);
    overlay
      .attr('fill',d=>focus===null?'transparent':d.decade===focus?'#ecff3b':'#9aa5b4')
      .attr('fill-opacity',d=>focus===null?0:d.decade===focus?.13:.48)
      .attr('stroke',d=>focus!==null&&d.decade===focus?'#ecff3b':'none')
      .attr('stroke-width',d=>focus!==null&&d.decade===focus?2:0);
    // The partial 2020 tail is outside the decade story and stays muted when a decade is focused.
    let tail=decadeLayer.selectAll('.partial-tail').data(focus===null?[]:[0]).join('rect').attr('class','partial-tail')
      .attr('x',x(2019.5)).attr('y',m.t).attr('width',x(2020)-x(2019.5)).attr('height',h-m.t-m.b)
      .attr('fill','#9aa5b4').attr('fill-opacity',.48).style('pointer-events','none');
    decadeLayer.node().appendChild(tail.node());
  }
  function yearOfPointer(event){
    const px=d3.pointer(event,svg.node())[0];
    const year=Math.max(first,Math.min(last,Math.round(x.invert(px))));
    return decadeRanges.find(d=>year>=d.start&&year<=d.end)?.decade??null;
  }
  // Keep overlays aligned with the stacked areas and axes on every responsive render.
  const ticks=[1960,1970,1980,1990,2000,2010,2020];
  const xAxis=svg.selectAll('.axis-x').data([0]).join('g').attr('class','axis axis-x').attr('transform',`translate(0,${h-m.b})`);
  xAxis.transition().duration(350).call(d3.axisBottom(x).tickValues(ticks).tickFormat(d3.format('d')).tickSizeOuter(0));
  const yAxis=svg.selectAll('.axis-y').data([0]).join('g').attr('class','axis axis-y').attr('transform',`translate(${m.l},0)`);
  yAxis.transition().duration(350).call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('.0%')).tickSizeOuter(0));
  paintFocus();
}
