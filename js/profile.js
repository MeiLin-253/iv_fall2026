export function profile(ctx) {
  const { profiles, artistFeatures, state, colors } = ctx;
  const w=560,h=390,m={l:130,r:58,t:48,b:44};
  const features=['danceability','energy','speechiness','acousticness','valence'];
  const x=d3.scaleLinear().domain([0,100]).range([m.l,w-m.r]);
  const y=d3.scalePoint().domain(features).range([m.t+20,h-m.b]).padding(.5);
  const era=profiles.find(d=>d.decade===state.decade&&d.genre==='All');
  const singerColor=state.genre?colors(state.genre):'#ecff3b';
  const singer=state.artist?artistFeatures.find(d=>d.decade===state.decade&&d.artist===state.artist):null;
  const svg=d3.select('#profile').selectAll('svg').data([0]).join('svg')
    .attr('viewBox',`0 0 ${w} ${h}`)
    .attr('aria-label',state.artist?`Five audio features for ${state.artist} compared with the ${state.decade}s average`:`Average five audio features for the ${state.decade}s`);
  svg.selectAll('*').remove();
  const plot=svg.append('g');
  plot.selectAll('.guide').data(features).join('line')
    .attr('x1',x(0)).attr('x2',x(100)).attr('y1',d=>y(d)).attr('y2',d=>y(d))
    .attr('stroke','rgba(220,229,245,.2)').attr('stroke-dasharray','2 5');
  plot.selectAll('.feature').data(features).join('text')
    .attr('x',m.l-16).attr('y',d=>y(d)+4).attr('text-anchor','end')
    .style('font-size','16px').style('font-weight',600).text(d=>d[0].toUpperCase()+d.slice(1));
  if(era?.means){
    plot.selectAll('.era-dot').data(features).join('circle')
      .attr('cx',d=>x(era.means[d])).attr('cy',d=>y(d)).attr('r',6)
      .attr('fill','#f4f1e8').attr('stroke','#66748a').attr('stroke-width',2)
      .append('title').text(d=>`Era average · ${era.means[d].toFixed(1)}`);
  }
  if(singer?.means){
    plot.selectAll('.singer-link').data(features).join('line')
      .attr('x1',d=>x(era?.means?.[d]??0)).attr('x2',d=>x(singer.means[d]))
      .attr('y1',d=>y(d)).attr('y2',d=>y(d))
      .attr('stroke',singerColor).attr('stroke-width',2).attr('opacity',.8);
    plot.selectAll('.singer-dot').data(features).join('circle')
      .attr('cx',d=>x(singer.means[d])).attr('cy',d=>y(d)).attr('r',8)
      .attr('fill',singerColor).attr('stroke','#11172a').attr('stroke-width',2)
      .append('title').text(d=>`${state.artist} · ${d}: ${singer.means[d].toFixed(1)}`);
    plot.selectAll('.value').data(features).join('text')
      .attr('x',d=>Math.min(w-44,x(singer.means[d])+13)).attr('y',d=>y(d)-9)
      .attr('fill',singerColor).style('font-size','15px').style('font-weight',700)
      .text(d=>singer.means[d].toFixed(1));
  }
  svg.append('g').attr('class','axis').attr('transform',`translate(0,${h-m.b+8})`)
    .call(d3.axisBottom(x).ticks(5).tickSizeOuter(0));
  svg.append('text').attr('x',m.l).attr('y',22).attr('fill','#aebbd0')
    .text('Average audio feature score · 0–100');
  d3.select('#profile-intro').text(state.artist
    ? `${state.artist} · five-feature profile compared with the ${state.decade}s chart average`
    : `Select a singer in the artist view above. The ${state.decade}s average is shown as a reference.`);
  d3.select('#sample').text(state.artist
    ? singer?.means ? `${singer.n} complete unique songs in this artist’s ${state.decade}s chart appearances. Hollow points show the era average; genre-colored points show the singer average.`
      : `No complete five-feature audio records are available for ${state.artist} in this era.`
    : era ? `Era reference: ${era.n.toLocaleString()} of ${era.total.toLocaleString()} unique songs have all five audio features.`
      : 'No era-level audio feature reference is available.');
}
