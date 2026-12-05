import { timeline } from './timeline.js';
import { treemap } from './treemap.js';
import { profile } from './profile.js';
import { createState, decades, genres } from './state.js';

(async function () {
  const root = d3.select('#timeline');

  try {
    const [annual, artists, profiles] = await Promise.all(
      ['chart_summary.json', 'dashboard_artists.json', 'dashboard_features.json']
        .map(file => d3.json(`data/${file}`))
    );
    const colors = d3.scaleOrdinal(genres, [
      '#657f68', '#d68d68', '#ddbc78', '#e0aab1', '#86acac',
      '#a3787d', '#aa8d58', '#aab0a2', '#d9ddd5'
    ]);
    const state = createState();
    const decadeTimeline = d3.select('#decade-timeline');

    decadeTimeline
      .selectAll('button')
      .data(decades)
      .join('button')
      .attr('class', 'decade-link')
      .attr('type', 'button')
      .attr('aria-current', decade => decade === state.decade ? 'true' : 'false')
      .attr('aria-label', decade => `Explore the ${decade}s${decade === 1950 || decade === 2020 ? ', partial decade' : ''}`)
      .html(decade => `<span class="decade-name">${decade}s</span><span class="decade-period">${decade === 1950 ? '1958–59' : decade === 2020 ? '2020' : '10 years'}</span>`)
      .on('click', (event, decade) => {
        state.decade = decade;
        render();
      });

    const genreSelect = d3.select('#genre');
    genreSelect
      .selectAll('option')
      .data([null, ...genres])
      .join('option')
      .attr('value', genre => genre || '')
      .text(genre => genre || 'All genres');

    d3.select('#legend')
      .selectAll('span')
      .data(genres)
      .join('span')
      .style('--color', genre => colors(genre))
      .text(genre => genre);

    genreSelect.on('change', function () {
      state.genre = this.value || null;
      render();
    });
    d3.select('#reset').on('click', () => {
      state.genre = null;
      render();
    });

    const tooltip = d3.select('#tooltip');
    function show(event, content) {
      tooltip
        .style('display', 'block')
        .style('left', `${Math.min(event.clientX + 12, innerWidth - 260)}px`)
        .style('top', `${event.clientY + 12}px`)
        .text(content);
    }
    function hide() {
      tooltip.style('display', 'none');
    }

    const fmt = d3.format(',');
    const years = d3.range(1958, 2021).map(year => {
      const row = { year };
      genres.forEach(genre => { row[genre] = 0; });
      annual
        .filter(item => item.chart_year === year)
        .forEach(item => { row[item.genre_family] = item.chart_share; });
      return row;
    });

    function render() {
      decadeTimeline
        .selectAll('button')
        .attr('aria-current', decade => decade === state.decade ? 'true' : 'false');

      genreSelect.property('value', state.genre || '');
      d3.select('#selection').text(
        `${state.decade}s${state.decade === 1950 || state.decade === 2020 ? ' · partial period' : ''} / ${state.genre || 'All genres'}`
      );

      const context = {
        root, annual, artists, profiles, genres, colors, state, years,
        show, hide, fmt, render
      };
      timeline(context);
      treemap(context);
      profile(context);
    }

    render();
  } catch (error) {
    root.append('p')
      .text('Could not load the dashboard data. Serve this folder with a local web server and check your connection to D3.');
    console.error(error);
  }
})();
