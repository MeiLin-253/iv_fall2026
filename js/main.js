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
async function loadArtistFeatures(){const encoded=await d3.text('data/dashboard_artist_features.json.gz.b64');const bytes=Uint8Array.from(atob(encoded.trim()),c=>c.charCodeAt(0));const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));return JSON.parse(await new Response(stream).text());}
const eraStories={
  1950:{heading:'1950s · The beginning of the Hot 100',copy:'The Billboard Hot 100 began in August 1958, at a moment when rock and roll, pop, rhythm and blues, and country were reshaping American popular music. Explore the chart’s first years and the artists who helped define its early sound.',coverage:'Coverage: August 1958–1959'},
  1960:{heading:'1960s · A decade of musical change',copy:'The 1960s brought a rapidly changing musical landscape, from the British Invasion and Motown to folk rock and psychedelic sounds. Explore how these styles appear on the chart as the decade unfolds.',coverage:''},
  1970:{heading:'1970s · A wider range of sounds',copy:'Rock, soul, country, and disco all contributed to the musical landscape of the 1970s. Explore how different genres shared the chart and which artists left the largest footprints.',coverage:''},
  1980:{heading:'1980s · Pop in a new era',copy:'The 1980s are often remembered for music videos, synthesizers, and a more global pop culture. Explore the artists and genres behind the decade’s chart appearances, and compare their musical features.',coverage:''},
  1990:{heading:'1990s · New voices on the chart',copy:'Hip-hop, contemporary R&B, alternative rock, and country helped shape the sound of the 1990s. Explore how genre representation changed throughout the decade and which artists contributed to those shifts.',coverage:''},
  2000:{heading:'2000s · Pop, hip-hop, and crossover',copy:'The 2000s saw pop, hip-hop, R&B, and dance influences meet across an increasingly interconnected music landscape. Explore how these genres appear on the Hot 100 and how their audio profiles compare.',coverage:''},
  2010:{heading:'2010s · Streaming and a changing sound',copy:'As streaming became a major way to discover music, charting songs drew from an increasingly varied mix of styles. Explore the decade’s genre patterns and compare the sound of a selected genre with the overall chart.',coverage:''}
};

(async function () {
  const root = d3.select('#timeline');
  try {
    const [annual, artists, profiles, artistFeatures] = await Promise.all(['chart_summary.json','dashboard_artists.json','dashboard_features.json'].map(f => d3.json(`data/${f}`)).concat([loadArtistFeatures()]));
    const colors = d3.scaleOrdinal(genres, ['#ecff3b','#ff795e','#f2b764','#81adff','#a385ec','#5dc8c2','#efce66','#dd8daa','#afbdd1']);
    const state = createState();
    const decadeSelect = d3.select('#decade').selectAll('option').data(decades).join('option').attr('value',d=>d).text(d=>`${d}s${d===1950||d===2020?' · partial':''}`);
    const genreSelect = d3.select('#genre');
    genreSelect.selectAll('option').data([null,...genres]).join('option').attr('value',d=>d||'').text(d=>d||'All genres');
    d3.select('#legend').selectAll('button').data(genres).join('button').attr('type','button').attr('class','legend-button').style('--color',d=>colors(d)).text(d=>d).on('click',(event,d)=>{state.timelineGenre=state.timelineGenre===d?null:d;render();});
    const nav = d3.select('#decade-nav').selectAll('button').data(decades).join('button').attr('type','button').attr('class','period-button').attr('data-period',d=>d).text(d=>`${d}s`).on('click',(event,d)=>{state.decade=d;state.yearRange=[Math.max(1958,d),Math.min(2020,d+9)];state.timelineFocus=true;render();});
    d3.select('[data-period="all"]').on('click',()=>{state.yearRange=null;state.timelineFocus=false;render();});
    d3.select('#reset-timeline').on('click',()=>{state.yearRange=null;state.timelineGenre=null;state.timelineFocus=false;render();});
    d3.select('#decade').on('change',function(){state.decade=+this.value;state.yearRange=[Math.max(1958,state.decade),Math.min(2020,state.decade+9)];state.timelineFocus=true;render();});
    genreSelect.on('change',function(){state.genre=this.value||null;state.artist=null;render();});
    d3.select('#reset').on('click',()=>{state.genre=null;state.artist=null;render();});
    d3.select('#reset-profile').on('click',()=>{state.genre=null;state.artist=null;render();});
    const tooltip=d3.select('#tooltip');
    function show(event, content){tooltip.style('display','block').style('left',`${Math.min(event.clientX+12,innerWidth-260)}px`).style('top',`${event.clientY+12}px`).text(content);}
    function hide(){tooltip.style('display','none');}
    const fmt=d3.format(',');
    const years=d3.range(1958,2021).map(year=>{const o={year}; genres.forEach(g=>o[g]=0); annual.filter(r=>r.chart_year===year).forEach(r=>o[r.genre_family]=r.chart_share);return o;});
    function render(){
      document.querySelector('#layout-description').textContent='Each rectangle is an artist credit. Area shows weekly chart appearances; color indicates genre. Select an artist to view its five audio features below.';
      nav.attr('aria-pressed',d=>String(state.yearRange&&state.yearRange[0]===Math.max(1958,d)&&state.yearRange[1]===Math.min(2020,d+9)));
      d3.select('#legend').selectAll('.legend-button').attr('aria-pressed',d=>String(state.timelineGenre===d));
      d3.select('[data-period="all"]').attr('aria-pressed',String(!state.yearRange));
      const range=state.yearRange;
      const rangeLabel=range ? (range[0]===range[1]?String(range[0]):`${range[0]}–${range[1]}`) : '1958–2020 · All years';
      d3.select('#timeline-range').text(range ? `${rangeLabel}${range[0]===1958&&range[1]===1959?' · partial period':''}` : rangeLabel);
      d3.select('#decade').property('value',state.decade);
      genreSelect.property('value',state.genre||'');
      d3.select('#selection').text(`${state.decade}s${state.decade===1950?' · partial':''} / ${state.genre||'All genres'}`);
      const story=range?eraStories[state.decade]:null;
      d3.select('#era-heading').text(story?.heading||'EXPLORE AN ERA');
      d3.select('#era-copy').text(story?.copy||'Drag across the chart or choose an era above to read its story.');
      d3.select('#era-coverage').text(story?.coverage||'');
      const ctx={root,annual,artists,profiles,artistFeatures,genres,colors,state,years,show,hide,fmt,render};
      timeline(ctx);treemap(ctx);profile(ctx);
    }render();
  } catch(e) { root.append('p').text('Could not load the dashboard data. Serve this folder with a local web server and check your connection to D3.');console.error(e); }
})();

