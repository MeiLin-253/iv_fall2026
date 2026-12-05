import { timeline } from './timeline.js';
import { treemap } from './treemap.js';
import { profile } from './profile.js';
import { createState, decades, genres } from './state.js';
(async function () {
  const root = d3.select('#timeline');
  try {
    const [annual, artists, profiles] = await Promise.all(['chart_summary.json','dashboard_artists.json','dashboard_features.json'].map(f => d3.json(`data/${f}`)));
    const colors = d3.scaleOrdinal(genres, ['#657f68','#d68d68','#ddbc78','#e0aab1','#86acac','#a3787d','#aa8d58','#aab0a2','#d9ddd5']);
    const state = createState();
    const decadeSelect = d3.select('#decade').selectAll('option').data(decades).join('option').attr('value',d=>d).text(d=>`${d}s${d===1950||d===2020?' · partial':''}`);
    const genreSelect = d3.select('#genre');
    genreSelect.selectAll('option').data([null,...genres]).join('option').attr('value',d=>d||'').text(d=>d||'All genres');
    d3.select('#legend').selectAll('span').data(genres).join('span').style('--color',d=>colors(d)).text(d=>d);
    d3.select('#decade').on('change',function(){state.decade=+this.value; render();});
    genreSelect.on('change',function(){state.genre=this.value||null;render();});
    d3.select('#reset').on('click',()=>{state.genre=null;render();});
    const tooltip=d3.select('#tooltip');
    function show(event, content){tooltip.style('display','block').style('left',`${Math.min(event.clientX+12,innerWidth-260)}px`).style('top',`${event.clientY+12}px`).text(content);}
    function hide(){tooltip.style('display','none');}
    const fmt=d3.format(',');
    const years=d3.range(1958,2021).map(year=>{const o={year}; genres.forEach(g=>o[g]=0); annual.filter(r=>r.chart_year===year).forEach(r=>o[r.genre_family]=r.chart_share);return o;});
    function render(){d3.select('#decade').property('value',state.decade);genreSelect.property('value',state.genre||'');d3.select('#selection').text(`${state.decade}s${state.decade===1950||state.decade===2020?' · partial':''} / ${state.genre||'All genres'}`);const ctx={root,annual,artists,profiles,genres,colors,state,years,show,hide,fmt,render};timeline(ctx);treemap(ctx);profile(ctx);}render();
  } catch(e) { root.append('p').text('Could not load the dashboard data. Serve this folder with a local web server and check your connection to D3.');console.error(e); }
})();
