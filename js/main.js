import { timeline } from './timeline.js';
import { treemap } from './treemap.js';
import { profile } from './profile.js';
import { createState, decades, genres } from './state.js';
const cover = document.querySelector('#cover');
const dashboard = document.querySelector('#dashboard');
function enterStory() {
  dashboard.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
cover.addEventListener('click', enterStory);

(async function () {
  const root = d3.select('#timeline');
  try {
    const [annual, artists, profiles] = await Promise.all(['chart_summary.json','dashboard_artists.json','dashboard_features.json'].map(f => d3.json(`data/${f}`)));
    const colors = d3.scaleOrdinal(genres, ['#ecff3b','#ff795e','#f2b764','#81adff','#a385ec','#5dc8c2','#efce66','#dd8daa','#afbdd1']);
    const state = createState();
    const decadeSelect = d3.select('#decade').selectAll('option').data(decades).join('option').attr('value',d=>d).text(d=>`${d}s${d===1950||d===2020?' · partial':''}`);
    const genreSelect = d3.select('#genre');
    genreSelect.selectAll('option').data([null,...genres]).join('option').attr('value',d=>d||'').text(d=>d||'All genres');
    d3.select('#legend').selectAll('button').data(genres).join('button').attr('type','button').attr('class','legend-button').style('--color',d=>colors(d)).text(d=>d).on('click',(event,d)=>{state.timelineGenre=state.timelineGenre===d?null:d;render();});
    const nav = d3.select('#decade-nav').selectAll('button').data(decades).join('button').attr('type','button').attr('class','period-button').attr('data-period',d=>d).text(d=>`${d}s`).on('click',(event,d)=>{state.decade=d;state.timelineFocus=true;render();});
    d3.select('[data-period="all"]').on('click',()=>{state.timelineFocus=false;render();});
    d3.select('#reset-timeline').on('click',()=>{state.decade=1980;state.genre=null;state.timelineGenre=null;state.timelineFocus=false;render();});
    d3.select('#decade').on('change',function(){state.decade=+this.value;state.timelineFocus=true;render();});
    genreSelect.on('change',function(){state.genre=this.value||null;render();});
    d3.select('#reset').on('click',()=>{state.genre=null;render();});
    d3.select('#reset-profile').on('click',()=>{state.genre=null;render();});
    const tooltip=d3.select('#tooltip');
    function show(event, content){tooltip.style('display','block').style('left',`${Math.min(event.clientX+12,innerWidth-260)}px`).style('top',`${event.clientY+12}px`).text(content);}
    function hide(){tooltip.style('display','none');}
    const fmt=d3.format(',');
    const years=d3.range(1958,2021).map(year=>{const o={year}; genres.forEach(g=>o[g]=0); annual.filter(r=>r.chart_year===year).forEach(r=>o[r.genre_family]=r.chart_share);return o;});
    function render(){document.querySelector('#layout-description').textContent='Each rectangle is an artist credit. Area shows weekly chart appearances; color indicates genre. Select an artist to compare its genre.';const panel=document.querySelector('#profile-panel');panel.hidden=!state.genre;document.querySelector('#artist-stage').classList.toggle('has-selection',Boolean(state.genre));nav.attr('aria-pressed',d=>String(state.timelineFocus&&d===state.decade));d3.select('#legend').selectAll('.legend-button').attr('aria-pressed',d=>String(state.timelineGenre===d));d3.select('[data-period="all"]').attr('aria-pressed',String(!state.timelineFocus));d3.select('#timeline-range').text(state.timelineFocus ? `${state.decade===2020 ? "2020" : `${Math.max(1958,state.decade)}–${Math.min(2020,state.decade+9)}`}${state.decade===1950||state.decade===2020?' · partial decade':''}` : '1958–2020 · All years');d3.select('#decade').property('value',state.decade);genreSelect.property('value',state.genre||'');d3.select('#selection').text(`${state.decade}s${state.decade===1950||state.decade===2020?' · partial':''} / ${state.genre||'All genres'}`);const ctx={root,annual,artists,profiles,genres,colors,state,years,show,hide,fmt,render};timeline(ctx);treemap(ctx);profile(ctx);}render();
  } catch(e) { root.append('p').text('Could not load the dashboard data. Serve this folder with a local web server and check your connection to D3.');console.error(e); }
})();

