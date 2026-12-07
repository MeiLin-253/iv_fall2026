import { timeline } from './timeline.js?v=multi';
import { genreTrend } from './genre_trend.js?v=multi';
import { treemap } from './treemap.js?v=selection-fix3';
import { profile } from './profile.js';
import { createState, genres } from './state.js?v=multi';
const cover = document.querySelector('#cover');
const dashboard = document.querySelector('#dashboard');
const numbersSection = document.querySelector('#project-numbers');
function enterStory() {
  numbersSection.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
document.querySelector('#enter-story').addEventListener('click', enterStory);
const counters = [...document.querySelectorAll('#project-numbers .odometer')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
function animateNumbers() {
  if (reduceMotion.matches) return;
  const duration = 1500;
  let start;
  function frame(now) {
    if (start === undefined) start = now;
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    counters.forEach(el => { el.textContent = (Number(el.dataset.count) * eased).toLocaleString('en-US', { minimumFractionDigits: el.dataset.count.includes('.') ? 1 : 0, maximumFractionDigits: el.dataset.count.includes('.') ? 1 : 0 }); });
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); animateNumbers(); }
  }, { threshold: .15 });
  observer.observe(numbersSection);
}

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
    const buttons=d3.select('#legend').selectAll('button').data(genres).join('button').attr('type','button').attr('class','legend-button chip').style('--color',d=>colors(d)).on('click',(event,d)=>{state.timelineGenres=state.timelineGenres.includes(d)?state.timelineGenres.filter(g=>g!==d):[...state.timelineGenres,d];render();});
    buttons.append('span').attr('class','chip-label').text(d=>d);
    buttons.append('span').attr('class','chip-remove').attr('aria-hidden','true').text('×');
    let toastTimer;
    function toast(message){const el=document.querySelector('#action-toast');clearTimeout(toastTimer);el.textContent=message;el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),2200);}
    d3.select('#close-genre-detail').on('click',()=>{state.timelineGenres=[];render();toast('Genres cleared');});
    d3.select('#reset-timeline').on('click',()=>{state.yearRange=null;state.timelineGenres=[];state.timelineFocus=false;state.hoverDecade=null;state.decade=1980;state.genre=null;state.artist=null;render();toast('Timeline reset');});
    d3.select('#reset-profile').on('click',()=>{state.artist=null;state.genre=null;renderArtist();toast('Singer selection reset');});
    const tooltip=d3.select('#tooltip');
    let tooltipFrame=0, tooltipPosition, tooltipContent, displayedTooltipContent;
    function show(event, content){
      tooltipPosition=[Math.min(event.clientX+12,innerWidth-260),event.clientY+12];
      tooltipContent=content;
      if(tooltipFrame) return;
      tooltipFrame=requestAnimationFrame(()=>{
        tooltipFrame=0;
        tooltip.style('display','block').style('transform',`translate3d(${tooltipPosition[0]}px,${tooltipPosition[1]}px,0)`);
        if(displayedTooltipContent!==tooltipContent){tooltip.text(tooltipContent);displayedTooltipContent=tooltipContent;}
      });
    }
    function hide(){if(tooltipFrame) cancelAnimationFrame(tooltipFrame);tooltipFrame=0;tooltip.style('display','none');}
    const fmt=d3.format(',.1f');
    const years=d3.range(1958,2021).map(year=>{const o={year}; genres.forEach(g=>o[g]=0); annual.filter(r=>r.chart_year===year).forEach(r=>o[r.genre_family]=r.chart_share);return o;});
    let artistSearchQuery='';
    let searchResults=[];
    function chooseSearchResult(result){
      const row=result.match;
      state.decade=row.decade;
      state.yearRange=row.decade===1950?[1958,1959]:row.decade===2020?[2020,2020]:[row.decade,row.decade+9];
      state.timelineFocus=true;
      state.hoverDecade=null;
      state.artist=row.artist;
      state.genre=row.genre;
      document.querySelector('#artist-search-input').value=row.artist;
      artistSearchQuery='';
      render();
    }
    function drawArtistSearch(){
      const input=d3.select('#artist-search-input');
      const box=d3.select('#artist-search-results');
      const query=artistSearchQuery.trim().toLocaleLowerCase();
      searchResults=query?d3.groups(artists.filter(d=>d.artist.toLocaleLowerCase().includes(query)),d=>d.artist)
        .map(([artist,rows])=>({artist,total:d3.sum(rows,d=>d.count),match:rows.filter(d=>d.decade===state.decade).sort((a,b)=>b.count-a.count)[0]||rows.sort((a,b)=>b.count-a.count)[0]}))
        .sort((a,b)=>b.total-a.total||a.artist.localeCompare(b.artist)).slice(0,8):[];
      box.property('hidden',!query);
      input.attr('aria-expanded',String(Boolean(query)));
      const items=box.selectAll('button').data(searchResults,d=>d.artist).join(
        enter=>{const button=enter.append('button').attr('type','button').attr('role','option');button.append('strong');button.append('span');return button;},
        update=>update,
        exit=>exit.remove()
      );
      items.attr('aria-selected','false').on('click',(event,d)=>chooseSearchResult(d));
      items.select('strong').text(d=>d.artist);
      items.select('span').text(d=>`${fmt(d.total)} weighted appearances · ${d.match.decade}s`);
      box.selectAll('.artist-search-empty').data(query&&!searchResults.length?[0]:[]).join('p').attr('class','artist-search-empty').text('No artists found');
    }
    d3.select('#artist-search-input').on('input',function(){artistSearchQuery=this.value;drawArtistSearch();})
      .on('keydown',(event)=>{if(event.key==='Enter'&&searchResults.length){event.preventDefault();chooseSearchResult(searchResults[0]);}else if(event.key==='Escape'){artistSearchQuery='';d3.select('#artist-search-input').property('value','');drawArtistSearch();}});
    drawArtistSearch();
    function context(){return {root,annual,artists,profiles,artistFeatures,genres,colors,state,years,show,hide,fmt,render,renderArtist};}
    function renderArtist(){
      d3.select('#artist-stage').classed('has-selection',Boolean(state.artist));
      d3.select('#chapter-profile').property('hidden',!state.artist);
      d3.select('#reset-profile').property('hidden',!state.artist);
      const ctx=context();
      treemap(ctx);profile(ctx);
    }
    function render(){
      document.querySelector('#layout-description').textContent='Each rectangle is an artist credit. Area shows weighted weekly appearances, divided equally among matching genre families. Select a singer to compare audio features.';
      d3.select('#legend').selectAll('.legend-button').attr('aria-pressed',d=>String(state.timelineGenres.includes(d))).classed('on',d=>state.timelineGenres.includes(d));
      d3.select('#artist-stage').classed('has-selection',Boolean(state.artist));
      drawArtistSearch();
      d3.select('#chapter-profile').property('hidden',!state.artist);
      d3.select('#reset-profile').property('hidden',!state.artist);
      const range=state.yearRange;
      const rangeLabel=range ? (range[0]===range[1]?String(range[0]):`${range[0]}–${range[1]}`) : '1958–2020 · All years';
      d3.select('#timeline-range').text(range ? `${rangeLabel}${range[0]===1958&&range[1]===1959?' · partial period':''}` : rangeLabel);
      const story=range?eraStories[state.decade]:null;
      d3.select('#era-heading').text(story?.heading||'EXPLORE AN ERA');
      d3.select('#era-copy').text(story?.copy||'Hover over a decade to preview it, then click to keep that decade selected.');
      d3.select('#era-coverage').text(story?.coverage||'');
      const ctx=context();
      timeline(ctx);genreTrend(ctx);treemap(ctx);profile(ctx);
    }render();
  } catch(e) { root.append('p').text('Could not load the dashboard data. Serve this folder with a local web server and check your connection to D3.');console.error(e); }
})();

