export function timeline(ctx) {
  const { root, genres, colors, state, years, show, hide, render } = ctx;
  const w = 1100, h = 310, m = { l: 48, r: 20, t: 12, b: 32 };
  const visible = state.timelineFocus ? years.filter(d => Math.floor(d.year / 10) * 10 === state.decade) : years;
  const first = visible[0].year, last = visible[visible.length - 1].year;
  // A one-year period needs a nonzero domain and a filled rectangle, not a collapsed area.
  const x = d3.scaleLinear().domain(first === last ? [first - 0.5, last + 0.5] : [first, last]).range([m.l, w - m.r]);
  const y = d3.scaleLinear().domain([0, 1]).range([h - m.b, m.t]);
  const svg = root.selectAll('svg').data([0]).join('svg').attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img').attr('aria-label', `Annual chart appearance share by genre, ${first} to ${last}`);
  svg.selectAll('*').remove();
  const series = d3.stack().keys(genres)(visible);
  const area = d3.area().x(d => x(d.data.year)).y0(d => y(d[0])).y1(d => y(d[1]));
  const bands = svg.selectAll('.band').data(series).join('path').attr('class', 'band')
    .attr('d', d => first === last
      ? `M${m.l},${y(d[0][0])}H${w-m.r}V${y(d[0][1])}H${m.l}Z`
      : area(d))
    .attr('fill', d => colors(d.key))
    .attr('opacity', d => state.genre && d.key !== state.genre ? .16 : 1)
    .attr('stroke', d => d.key === state.genre ? '#ecff3b' : 'none')
    .attr('stroke-width', d => d.key === state.genre ? 3 : 0)
    .attr('stroke-linejoin', 'round')
    .style('pointer-events', 'visiblePainted')
    .attr('tabindex', 0).attr('role', 'button')
    .attr('aria-label', d => `${d.key}: select genre; click a year to select its decade`)
    .on('click', (event, d) => {
      const year = first === last ? first : Math.max(first, Math.min(last, Math.round(x.invert(d3.pointer(event, svg.node())[0]))));
      state.decade = Math.floor(year / 10) * 10;
      state.timelineFocus = true;
      state.genre = d.key;
      hide(); render();
    })
    .on('mousemove', (event, d) => {
      const year = first === last ? first : Math.max(first, Math.min(last, Math.round(x.invert(d3.pointer(event, svg.node())[0]))));
      show(event, `${year} · ${d.key}: ${d3.format('.1%')(years[year - 1958][d.key])} of appearances`);
    }).on('mouseleave', hide)
    .on('focus', function(event, d) { d3.select(this).attr('stroke', '#ecff3b').attr('stroke-width', 3); })
    .on('blur', function(event, d) { d3.select(this).attr('stroke', d.key === state.genre ? '#ecff3b' : 'none').attr('stroke-width', d.key === state.genre ? 3 : 0); })
    .on('keydown', (event, d) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); state.genre = d.key; render(); }
    });
  bands.append('title').text(d => `${d.key} — select to highlight and compare`);
  const ticks = first === last ? [first] : state.timelineFocus ? visible.map(d => d.year) : [1960, 1970, 1980, 1990, 2000, 2010, 2020];
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${h-m.b})`).call(d3.axisBottom(x).tickValues(ticks).tickFormat(d3.format('d')).tickSizeOuter(0));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('.0%')).tickSizeOuter(0));
}
