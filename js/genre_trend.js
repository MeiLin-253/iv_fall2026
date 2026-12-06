export function genreTrend({ state, years, colors, show, hide }) {
  const panel = d3.select('#genre-detail');
  const selected = state.timelineGenres;
  panel.property('hidden', !selected.length);
  if (!selected.length) return;
  d3.select('#genre-detail-title').text(selected.length === 1 ? `${selected[0]} · share over time` : 'Selected genres · share over time');
  const w = 1100, h = 260, m = { l: 58, r: 24, t: 18, b: 38 };
  const x = d3.scaleLinear().domain(d3.extent(years, d => d.year)).range([m.l, w - m.r]);
  const maxShare = d3.max(selected, genre => d3.max(years, d => d[genre])) || 0;
  const y = d3.scaleLinear().domain([0, Math.max(.01, maxShare * 1.12)]).nice().range([h - m.b, m.t]);
  const svg = d3.select('#genre-trend').selectAll('svg').data([0]).join('svg')
    .attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img')
    .attr('aria-label', `${selected.join(", ")} annual share of weekly chart appearances from 1958 to 2020; vertical axis starts at zero.`);
  svg.selectAll('*').remove();
  if (state.yearRange) {
    const [start, end] = state.yearRange;
    svg.append('rect').attr('x', x(Math.max(1958, start - .5))).attr('y', m.t)
      .attr('width', x(Math.min(2020, end + .5)) - x(Math.max(1958, start - .5)))
      .attr('height', h - m.t - m.b).attr('fill', 'rgba(255,255,255,.12)');
  }
  svg.append('g').attr('class', 'axis trend-y').attr('transform', `translate(${m.l},0)`)
    .call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('.0%')).tickSizeOuter(0));
  svg.append('g').attr('class', 'axis trend-x').attr('transform', `translate(0,${h-m.b})`)
    .call(d3.axisBottom(x).tickValues([1960,1970,1980,1990,2000,2010,2020]).tickFormat(d3.format('d')).tickSizeOuter(0));
  selected.forEach(genre => {
    svg.append('path').datum(years).attr('fill', 'none').attr('stroke', colors(genre))
      .attr('stroke-width', 3.5).attr('stroke-linejoin', 'round').attr('stroke-linecap', 'round')
      .attr('d', d3.line().x(d => x(d.year)).y(d => y(d[genre])));
    svg.append('g').selectAll('circle').data(years).join('circle')
      .attr('cx', d => x(d.year)).attr('cy', d => y(d[genre])).attr('r', 4)
      .attr('fill', colors(genre)).attr('stroke', '#1a2234').attr('stroke-width', 1.5)
      .on('mousemove', (event, d) => show(event, `${genre} · ${d.year}: ${d3.format('.1%')(d[genre])} of chart appearances`))
      .on('mouseleave', hide)
      .append('title').text(d => `${genre} · ${d.year}: ${d3.format('.1%')(d[genre])}`);
  });
}
