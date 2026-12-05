import { treemap as rectangles } from './treemap_rect.js';

export function treemap(ctx) {
  if (ctx.state.layout === 'treemap') return rectangles(ctx);
  const { artists, colors, state, show, hide, fmt, render } = ctx;
  const w = 880, h = 620;
  const groups = d3.groups(artists.filter(d => d.decade === state.decade), d => d.genre)
    .map(([name, rows]) => ({ name, children: rows.map(r => ({ name: r.artist, genre: name, value: r.count })) }));
  const root = d3.hierarchy({children: groups}).sum(d => d.value || 0).sort((a, b) => b.value - a.value);
  d3.pack().size([w, h]).padding(2)(root);
  const svg = d3.select('#treemap').selectAll('svg').data([0]).join('svg')
    .attr('viewBox', `0 0 ${w} ${h}`).attr('role', 'img')
    .attr('aria-label', `Artist circle packing for the ${state.decade}s; circle area represents chart appearances`);
  svg.selectAll('*').remove();
  svg.selectAll('.genre-ring').data(root.children || []).join('circle')
    .attr('class', 'genre-ring').attr('cx', d => d.x).attr('cy', d => d.y).attr('r', d => d.r)
    .attr('fill', d => colors(d.data.name)).attr('fill-opacity', .08)
    .attr('stroke', d => colors(d.data.name)).attr('stroke-opacity', .4);
  const cells = svg.selectAll('.artist-circle').data(root.leaves()).join('g').attr('class', 'artist-circle cell')
    .attr('tabindex', d => d.r >= 9 ? 0 : -1).attr('role', 'button')
    .attr('aria-label', d => `${d.data.name}, ${d.data.genre}, ${fmt(d.value)} weekly appearances. Compare this genre.`)
    .on('click', (event, d) => { state.genre = d.data.genre; hide(); render(); })
    .on('keydown', (event, d) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); state.genre = d.data.genre; render(); } })
    .on('mousemove', (event, d) => show(event, `${d.data.name} · ${d.data.genre}: ${fmt(d.value)} weekly appearances`)).on('mouseleave', hide);
  cells.append('title').text(d => `${d.data.name} · ${d.data.genre}: ${fmt(d.value)} weekly appearances`);
  cells.append('circle').attr('cx', d => d.x).attr('cy', d => d.y).attr('r', d => d.r)
    .attr('fill', d => colors(d.data.genre)).attr('opacity', d => state.genre && state.genre !== d.data.genre ? .35 : .92)
    .attr('stroke', d => state.genre === d.data.genre ? '#26352f' : '#fff').attr('stroke-width', d => state.genre === d.data.genre ? 1.5 : .8);
  cells.filter(d => d.r > 19).append('text').attr('x', d => d.x).attr('y', d => d.y + 3)
    .attr('text-anchor', 'middle').attr('pointer-events', 'none').attr('font-size', '9px')
    .text(d => d.data.name.length > d.r / 2.8 ? `${d.data.name.slice(0, Math.max(2, Math.floor(d.r / 2.8) - 1))}…` : d.data.name);
}
