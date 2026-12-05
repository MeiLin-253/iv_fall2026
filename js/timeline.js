export function timeline(ctx) {
  const { root, genres, colors, state, years, show, hide, render } = ctx;
  const w = 1100, h = 310, m = { l: 48, r: 20, t: 12, b: 32 };
  const visible = state.timelineFocus ? years.filter(d => Math.floor(d.year / 10) * 10 === state.decade) : years;
  const first = visible[0].year, last = visible[visible.length - 1].year;
  const x = d3.scaleLinear().domain(first === last ? [first - .5, last + .5] : [first, last]).range([m.l, w - m.r]);
  const y = d3.scaleLinear().domain([0, 1]).range([h - m.b, m.t]);
  const svg = root.selectAll('svg').data([0]).join('svg')
    .attr('viewBox', `0 0 ${w} ${h}`)
    .attr('aria-label', `Annual chart appearance share by genre, ${first} to ${last}`);
  const series = d3.stack().keys(genres)(visible);
  const area = d3.area().x(d => x(d.data.year)).y0(d => y(d[0])).y1(d => y(d[1]));
  const pathFor = d => first === last
    ? `M${m.l},${y(d[0][0])}H${w-m.r}V${y(d[0][1])}H${m.l}Z`
    : area(d);

  const plot = svg.selectAll('.plot').data([0]).join('g').attr('class', 'plot');
  const bands = plot.selectAll('.band').data(series, d => d.key).join(
    enter => enter.append('path').attr('class', 'band').attr('d', pathFor),
    update => update,
    exit => exit.transition().duration(450).style('opacity', 0).remove()
  );
  bands
    .attr('fill', d => colors(d.key))
    .attr('tabindex', 0)
    .attr('role', 'button')
    .attr('aria-pressed', d => String(state.timelineGenre === d.key))
    .attr('aria-label', d => `${d.key}: highlight this genre in the timeline`)
    .attr('aria-describedby', 'timeline-range')
    .style('pointer-events', 'visiblePainted')
    .on('click', (event, d) => {
      state.timelineGenre = state.timelineGenre === d.key ? null : d.key;
      render();
    })
    .on('mousemove', (event, d) => {
      const year = first === last ? first : Math.max(first, Math.min(last, Math.round(x.invert(d3.pointer(event, svg.node())[0]))));
      show(event, `${year} · ${d.key}: ${d3.format('.1%')(years[year - 1958][d.key])} of appearances`);
    })
    .on('mouseleave', hide)
    .on('keydown', (event, d) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        state.timelineGenre = state.timelineGenre === d.key ? null : d.key;
        render();
      }
    });

  bands.transition().duration(650)
    .attr('d', pathFor)
    .attr('opacity', d => state.timelineGenre && d.key !== state.timelineGenre ? .12 : 1)
    .attr('stroke', d => d.key === state.timelineGenre ? '#ecff3b' : 'none')
    .attr('stroke-width', d => d.key === state.timelineGenre ? 3 : 0)
    .attr('stroke-linejoin', 'round');

  const ticks = first === last ? [first] : state.timelineFocus ? visible.map(d => d.year) : [1960, 1970, 1980, 1990, 2000, 2010, 2020];
  const xAxis = svg.selectAll('.axis-x').data([0]).join('g').attr('class', 'axis axis-x').attr('transform', `translate(0,${h-m.b})`);
  xAxis.transition().duration(650).call(d3.axisBottom(x).tickValues(ticks).tickFormat(d3.format('d')).tickSizeOuter(0));
  const yAxis = svg.selectAll('.axis-y').data([0]).join('g').attr('class', 'axis axis-y').attr('transform', `translate(${m.l},0)`);
  yAxis.transition().duration(650).call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('.0%')).tickSizeOuter(0));
}
