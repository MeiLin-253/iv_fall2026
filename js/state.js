export const genres = ['Rock','R&B/Soul','Country','Pop','Electronic/Dance','Hip-Hop/Rap','Latin','Other','Unknown'];
export const decades = Array.from({length: 8}, (_, i) => 1950 + i * 10);
export function createState() { return { decade: 1980, genre: null, artist: null, timelineGenre: null, yearRange: null, timelineFocus: false, layout: "treemap" }; }
