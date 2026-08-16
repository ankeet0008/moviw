// EOS Cinemas — Movie Data & Live Free API Integration
// Integrated with free movie API & high-resolution TMDB media

const FREE_API_BASE_URL = 'https://jsonfakery.com/movies/paginated';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

const DEFAULT_SHOWTIMES = ['10:30 AM', '1:45 PM', '5:15 PM', '8:45 PM', '11:15 PM'];
const DEFAULT_FORMATS = ['2D', '3D', 'IMAX'];

const movieDetailCache = new Map();
let latestCatalogPromise = null;
let latestCatalogCache = null;

export const CURATED_MOVIES = [
  {
    id: 'spiderman-brand-new-day',
    title: 'Spider-Man: Brand New Day',
    tagline: 'Every ending is a new beginning.',
    year: 2026,
    genre: ['Action', 'Sci-Fi', 'Adventure'],
    rating: 9.3,
    runtime: '2h 28m',
    director: 'Jon Watts',
    synopsis: 'After the multiverse collapse, Peter Parker must rebuild his life from scratch — no allies, no identity, no safety net. When a new symbiote threat emerges from the fractures between realities, Spider-Man faces his most personal battle yet: proving that a hero is defined not by who knows his name, but by who he chooses to save.',
    cast: [
      { name: 'Tom Holland', role: 'Peter Parker / Spider-Man', photo: 'https://image.tmdb.org/t/p/w185/2qhA1oUN40944Wm989OU0fxe40W.jpg' },
      { name: 'Zendaya', role: 'MJ', photo: 'https://image.tmdb.org/t/p/w185/r3A7dr7r6v4uTf7j4X1f1a5z2mF.jpg' },
      { name: 'Jacob Batalon', role: 'Ned Leeds', photo: null },
      { name: 'Marisa Tomei', role: 'Aunt May', photo: null },
      { name: 'Tony Revolori', role: 'Flash Thompson', photo: null },
      { name: 'Benedict Cumberbatch', role: 'Doctor Strange', photo: null },
    ],
    formats: ['2D', '3D', 'IMAX'],
    showtimes: ['10:00 AM', '12:45 PM', '3:30 PM', '6:15 PM', '9:00 PM', '11:30 PM'],
    poster: '/spidermanbrnad new day.jpg',
    backdrop: '/spiderman brand new day horizoontal.jpg',
    posterGradient: 'linear-gradient(160deg, #1a0510 0%, #2d0a0a 40%, #0d1b3a 100%)',
    backdropGradient: 'linear-gradient(135deg, #1a0510 0%, #2d0a0a 25%, #4a1020 50%, #0d1b3a 80%, #0a0a2d 100%)',
    featured: true,
    youtubeId: 'FdhnvXb8LmA',
    source: 'curated',
  },
  {
    id: 'deadpool-and-wolverine',
    title: 'Deadpool & Wolverine',
    tagline: 'Come together.',
    year: 2024,
    genre: ['Action', 'Comedy', 'Sci-Fi'],
    rating: 8.9,
    runtime: '2h 08m',
    director: 'Shawn Levy',
    synopsis: 'A listless Wade Wilson toils away in civilian life with his days as the morally flexible mercenary Deadpool behind him. But when his homeworld faces an existential threat, Wade must reluctantly suit-up again with an even more reluctant Wolverine.',
    cast: [
      { name: 'Ryan Reynolds', role: 'Wade Wilson / Deadpool', photo: null },
      { name: 'Hugh Jackman', role: 'Logan / Wolverine', photo: null },
      { name: 'Emma Corrin', role: 'Cassandra Nova', photo: null },
      { name: 'Matthew Macfadyen', role: 'Mr. Paradox', photo: null },
      { name: 'Dafne Keen', role: 'Laura / X-23', photo: null },
      { name: 'Morena Baccarin', role: 'Vanessa', photo: null },
    ],
    formats: ['2D', '3D', 'IMAX'],
    showtimes: ['11:00 AM', '2:15 PM', '5:30 PM', '8:45 PM', '11:45 PM'],
    poster: 'https://image.tmdb.org/t/p/w780/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/yDHYTfA3R0jFYba16jBB1ef8oIt.jpg',
    posterGradient: 'linear-gradient(160deg, #3d0505 0%, #1a0505 50%, #0a0a0b 100%)',
    backdropGradient: 'linear-gradient(145deg, #3d0505 0%, #1a0505 40%, #08080a 100%)',
    featured: false,
    youtubeId: '73_1biulkYk',
    source: 'curated',
  },
  {
    id: 'oppenheimer',
    title: 'Oppenheimer',
    tagline: 'The world forever changes.',
    year: 2023,
    genre: ['Drama', 'History', 'Biography'],
    rating: 9.1,
    runtime: '3h 00m',
    director: 'Christopher Nolan',
    synopsis: 'The story of J. Robert Oppenheimer’s role in the development of the atomic bomb during World War II, exploring the moral and geopolitical weight of creating the ultimate weapon of destruction.',
    cast: [
      { name: 'Cillian Murphy', role: 'J. Robert Oppenheimer', photo: null },
      { name: 'Emily Blunt', role: 'Katherine Oppenheimer', photo: null },
      { name: 'Matt Damon', role: 'Leslie Groves', photo: null },
      { name: 'Robert Downey Jr.', role: 'Lewis Strauss', photo: null },
      { name: 'Florence Pugh', role: 'Jean Tatlock', photo: null },
      { name: 'Josh Hartnett', role: 'Ernest Lawrence', photo: null },
    ],
    formats: ['2D', 'IMAX'],
    showtimes: ['10:15 AM', '2:00 PM', '6:00 PM', '9:45 PM'],
    poster: 'https://image.tmdb.org/t/p/w780/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg',
    posterGradient: 'linear-gradient(160deg, #2b1205 0%, #4a2107 45%, #0d0602 100%)',
    backdropGradient: 'linear-gradient(145deg, #2b1205 0%, #4a2107 50%, #0d0602 100%)',
    featured: false,
    youtubeId: 'uYPbbksJxIg',
    source: 'curated',
  },
  {
    id: 'the-batman',
    title: 'The Batman',
    tagline: 'Unmask the truth.',
    year: 2022,
    genre: ['Action', 'Crime', 'Drama'],
    rating: 8.7,
    runtime: '2h 56m',
    director: 'Matt Reeves',
    synopsis: 'In his second year of fighting crime, Batman uncovers corruption in Gotham City that connects to his own family while facing a serial killer known as the Riddler.',
    cast: [
      { name: 'Robert Pattinson', role: 'Bruce Wayne / Batman', photo: null },
      { name: 'Zoë Kravitz', role: 'Selina Kyle / Catwoman', photo: null },
      { name: 'Paul Dano', role: 'Edward Nashton / Riddler', photo: null },
      { name: 'Jeffrey Wright', role: 'James Gordon', photo: null },
      { name: 'John Turturro', role: 'Carmine Falcone', photo: null },
      { name: 'Colin Farrell', role: 'Oswald Cobblepot / Penguin', photo: null },
    ],
    formats: ['2D', 'IMAX'],
    showtimes: ['11:30 AM', '3:15 PM', '7:00 PM', '10:30 PM'],
    poster: 'https://image.tmdb.org/t/p/w780/74xTEgt7R36Fpooo50r9T25onhq.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg',
    posterGradient: 'linear-gradient(160deg, #1a0505 0%, #290a0a 45%, #080808 100%)',
    backdropGradient: 'linear-gradient(145deg, #1a0505 0%, #290a0a 50%, #080808 100%)',
    featured: false,
    youtubeId: 'mqqft2x_Aa4',
    source: 'curated',
  },
  {
    id: 'interstellar',
    title: 'Interstellar (10th Anniversary)',
    tagline: 'Mankind was born on Earth. It was never meant to die here.',
    year: 2024,
    genre: ['Sci-Fi', 'Adventure', 'Drama'],
    rating: 9.4,
    runtime: '2h 49m',
    director: 'Christopher Nolan',
    synopsis: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity’s survival as Earth faces agricultural collapse. Experience the modern masterpiece back on the giant IMAX screen.',
    cast: [
      { name: 'Matthew McConaughey', role: 'Joseph Cooper', photo: null },
      { name: 'Anne Hathaway', role: 'Dr. Amelia Brand', photo: null },
      { name: 'Jessica Chastain', role: 'Murphy Cooper', photo: null },
      { name: 'Michael Caine', role: 'Professor John Brand', photo: null },
      { name: 'Matt Damon', role: 'Dr. Mann', photo: null },
      { name: 'Timothée Chalamet', role: 'Young Tom Cooper', photo: 'https://image.tmdb.org/t/p/w185/BE2sdjpgsa2rNTFa66f7upkaOP.jpg' },
    ],
    formats: ['2D', 'IMAX'],
    showtimes: ['12:00 PM', '3:45 PM', '7:30 PM', '11:00 PM'],
    poster: 'https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/xJHokMbljvjADYdit5fK5VQsXEG.jpg',
    posterGradient: 'linear-gradient(160deg, #091726 0%, #152d47 45%, #050b12 100%)',
    backdropGradient: 'linear-gradient(145deg, #091726 0%, #152d47 50%, #050b12 100%)',
    featured: false,
    youtubeId: 'zSWdZVtXT7E',
    source: 'curated',
  },
  {
    id: 'dune-part-two',
    title: 'Dune: Part Two',
    tagline: 'Long live the fighters.',
    year: 2024,
    genre: ['Sci-Fi', 'Adventure', 'Action'],
    rating: 9.2,
    runtime: '2h 46m',
    director: 'Denis Villeneuve',
    synopsis: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future.',
    cast: [
      { name: 'Timothée Chalamet', role: 'Paul Atreides', photo: 'https://image.tmdb.org/t/p/w185/BE2sdjpgsa2rNTFa66f7upkaOP.jpg' },
      { name: 'Zendaya', role: 'Chani', photo: 'https://image.tmdb.org/t/p/w185/r3A7dr7r6v4uTf7j4X1f1a5z2mF.jpg' },
      { name: 'Rebecca Ferguson', role: 'Lady Jessica', photo: null },
      { name: 'Javier Bardem', role: 'Stilgar', photo: null },
      { name: 'Josh Brolin', role: 'Gurney Halleck', photo: null },
      { name: 'Austin Butler', role: 'Feyd-Rautha Harkonnen', photo: null },
    ],
    formats: ['2D', '3D', 'IMAX'],
    showtimes: ['10:45 AM', '2:30 PM', '6:15 PM', '9:45 PM'],
    poster: 'https://image.tmdb.org/t/p/w780/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
    posterGradient: 'linear-gradient(160deg, #2b1807 0%, #472608 45%, #0a0602 100%)',
    backdropGradient: 'linear-gradient(145deg, #2b1807 0%, #472608 50%, #0a0602 100%)',
    featured: false,
    youtubeId: 'Way9Dexny3w',
    source: 'curated',
  },
  {
    id: 'inception',
    title: 'Inception',
    tagline: 'Your mind is the scene of the crime.',
    year: 2024,
    genre: ['Sci-Fi', 'Action', 'Adventure'],
    rating: 9.0,
    runtime: '2h 28m',
    director: 'Christopher Nolan',
    synopsis: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the mission.',
    cast: [
      { name: 'Leonardo DiCaprio', role: 'Dom Cobb', photo: 'https://image.tmdb.org/t/p/w185/wo2hJpn04vbtmh0B9utCFdsQhxM.jpg' },
      { name: 'Joseph Gordon-Levitt', role: 'Arthur', photo: null },
      { name: 'Elliot Page', role: 'Ariadne', photo: null },
      { name: 'Tom Hardy', role: 'Eames', photo: null },
      { name: 'Ken Watanabe', role: 'Saito', photo: null },
      { name: 'Cillian Murphy', role: 'Robert Fischer', photo: null },
    ],
    formats: ['2D', 'IMAX'],
    showtimes: ['1:15 PM', '4:45 PM', '8:15 PM', '11:15 PM'],
    poster: 'https://image.tmdb.org/t/p/w780/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
    posterGradient: 'linear-gradient(160deg, #0b1c2b 0%, #15334c 45%, #050b12 100%)',
    backdropGradient: 'linear-gradient(145deg, #0b1c2b 0%, #15334c 50%, #050b12 100%)',
    featured: false,
    youtubeId: 'YoHD9XEInc0',
    source: 'curated',
  },
  {
    id: 'the-dark-knight',
    title: 'The Dark Knight',
    tagline: 'Why so serious?',
    year: 2024,
    genre: ['Action', 'Crime', 'Drama'],
    rating: 9.5,
    runtime: '2h 32m',
    director: 'Christopher Nolan',
    synopsis: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    cast: [
      { name: 'Christian Bale', role: 'Bruce Wayne / Batman', photo: null },
      { name: 'Heath Ledger', role: 'Joker', photo: null },
      { name: 'Aaron Eckhart', role: 'Harvey Dent', photo: null },
      { name: 'Michael Caine', role: 'Alfred', photo: null },
      { name: 'Maggie Gyllenhaal', role: 'Rachel Dawes', photo: null },
      { name: 'Gary Oldman', role: 'Jim Gordon', photo: null },
    ],
    formats: ['2D', 'IMAX'],
    showtimes: ['12:30 PM', '4:00 PM', '7:45 PM', '11:00 PM'],
    poster: 'https://image.tmdb.org/t/p/w780/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg',
    posterGradient: 'linear-gradient(160deg, #0d121c 0%, #1a2538 45%, #05070a 100%)',
    backdropGradient: 'linear-gradient(145deg, #0d121c 0%, #1a2538 50%, #05070a 100%)',
    featured: false,
    youtubeId: 'EXeTwQWrcwY',
    source: 'curated',
  },
  {
    id: 'fight-club',
    title: 'Fight Club',
    tagline: 'Mischief. Mayhem. Soap.',
    year: 2024,
    genre: ['Drama', 'Thriller'],
    rating: 8.8,
    runtime: '2h 19m',
    director: 'David Fincher',
    synopsis: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.',
    cast: [
      { name: 'Brad Pitt', role: 'Tyler Durden', photo: null },
      { name: 'Edward Norton', role: 'The Narrator', photo: null },
      { name: 'Helena Bonham Carter', role: 'Marla Singer', photo: null },
      { name: 'Meat Loaf', role: 'Robert Paulson', photo: null },
    ],
    formats: ['2D'],
    showtimes: ['1:00 PM', '4:30 PM', '8:00 PM', '11:15 PM'],
    poster: 'https://image.tmdb.org/t/p/w780/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
    posterGradient: 'linear-gradient(160deg, #1c0d18 0%, #381a30 45%, #0a0509 100%)',
    backdropGradient: 'linear-gradient(145deg, #1c0d18 0%, #381a30 50%, #0a0509 100%)',
    featured: false,
    youtubeId: 'qtRKDV93JU8',
    source: 'curated',
  },
  {
    id: 'pulp-fiction',
    title: 'Pulp Fiction',
    tagline: 'Just because you are a character doesn’t mean you have character.',
    year: 2024,
    genre: ['Crime', 'Thriller', 'Drama'],
    rating: 8.9,
    runtime: '2h 34m',
    director: 'Quentin Tarantino',
    synopsis: 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
    cast: [
      { name: 'John Travolta', role: 'Vincent Vega', photo: null },
      { name: 'Samuel L. Jackson', role: 'Jules Winnfield', photo: null },
      { name: 'Uma Thurman', role: 'Mia Wallace', photo: null },
      { name: 'Bruce Willis', role: 'Butch Coolidge', photo: null },
    ],
    formats: ['2D'],
    showtimes: ['11:45 AM', '3:00 PM', '6:30 PM', '10:00 PM'],
    poster: 'https://image.tmdb.org/t/p/w780/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg',
    posterGradient: 'linear-gradient(160deg, #2b1807 0%, #472608 45%, #0a0602 100%)',
    backdropGradient: 'linear-gradient(145deg, #2b1807 0%, #472608 50%, #0a0602 100%)',
    featured: false,
    youtubeId: 's7EdQ4FqbhY',
    source: 'curated',
  },
];

// Seed cache with curated movies
CURATED_MOVIES.forEach((movie) => {
  movieDetailCache.set(movie.id, movie);
});

function createGradientSeed(source) {
  const palette = [
    ['#141414', '#0a0a0b'],
    ['#1a0510', '#4a1020'],
    ['#0a1a1f', '#1e4d5e'],
    ['#1a1423', '#4a2c6e'],
    ['#1a0f05', '#4a2d15'],
    ['#0a0f1a', '#2b3e66'],
    ['#0a001a', '#330066'],
    ['#260b1b', '#4d1637'],
    ['#0f1f14', '#1e3d29'],
  ];
  const seed = String(source || 'movie')
    .split('')
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [from, to] = palette[seed % palette.length];
  return {
    posterGradient: `linear-gradient(160deg, ${from} 0%, ${to} 100%)`,
    backdropGradient: `linear-gradient(145deg, ${from} 0%, ${to} 55%, #050505 100%)`,
  };
}

function formatRuntime(minutes) {
  if (!minutes) return '2h 15m';
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${String(remainingMinutes).padStart(2, '0')}m`;
}

function getYearFromDate(dateString) {
  if (!dateString) return 2025;
  const match = dateString.match(/\b(19\d{2}|20\d{2})\b/);
  return match ? Number(match[1]) : 2025;
}

function summarizeOverview(overview) {
  if (!overview) return 'Now screening exclusively at EOS Cinemas.';
  const trimmed = overview.trim();
  const sentence = trimmed.split(/\.\s+/)[0].trim();
  if (sentence.length <= 130) {
    return sentence.endsWith('.') ? sentence : `${sentence}.`;
  }
  return `${sentence.slice(0, 127).trim()}...`;
}

function normalizeFreeApiMovie(apiMovie) {
  const id = `api-${apiMovie.id || apiMovie.movie_id}`;
  const gradients = createGradientSeed(apiMovie.id || apiMovie.original_title);
  const year = getYearFromDate(apiMovie.release_date);

  const cast = (apiMovie.casts || []).slice(0, 8).map((actor) => ({
    name: actor.name || actor.original_name || 'Cast Member',
    role: actor.character || 'Actor',
    photo: actor.profile_path && actor.profile_path.startsWith('http') ? actor.profile_path : null,
  }));

  const poster = apiMovie.poster_path && apiMovie.poster_path.startsWith('http') ? apiMovie.poster_path : null;
  const backdrop = apiMovie.backdrop_path && apiMovie.backdrop_path.startsWith('http') ? apiMovie.backdrop_path : poster;

  const movie = {
    id,
    apiId: apiMovie.id,
    title: apiMovie.original_title || apiMovie.title || 'Featured Film',
    tagline: summarizeOverview(apiMovie.overview),
    year,
    genre: ['Cinema', 'Feature'],
    rating: Number(Number(apiMovie.vote_average || 7.5).toFixed(1)),
    runtime: formatRuntime(apiMovie.runtime || 128),
    director: 'EOS Film Selection',
    synopsis: apiMovie.overview || 'Experience this masterwork in ultra high-definition at EOS Cinemas.',
    cast,
    formats: DEFAULT_FORMATS,
    showtimes: DEFAULT_SHOWTIMES,
    poster,
    backdrop,
    posterGradient: gradients.posterGradient,
    backdropGradient: gradients.backdropGradient,
    featured: false,
    source: 'free_api',
  };

  return movie;
}

export function buildStaticCatalog() {
  const nowShowing = CURATED_MOVIES.slice(0, 8);
  const comingSoon = CURATED_MOVIES.slice(6, 10);
  const trending = [...CURATED_MOVIES].sort((a, b) => b.rating - a.rating).slice(0, 6);

  return {
    featuredMovie: CURATED_MOVIES[0],
    nowShowing,
    comingSoon,
    trending,
    allMovies: CURATED_MOVIES,
    source: 'curated',
  };
}

export async function fetchFreeApiMovies(page = 1) {
  try {
    const response = await fetch(`${FREE_API_BASE_URL}?page=${page}`);
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    const data = await response.json();
    const rawMovies = Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : [];
    return rawMovies.map(normalizeFreeApiMovie).filter((m) => Boolean(m.poster));
  } catch (error) {
    console.warn('Free movie API unavailable, falling back to curated HD catalog:', error.message);
    return [];
  }
}

export async function loadLatestMovieCatalog() {
  if (latestCatalogCache) {
    return latestCatalogCache;
  }

  if (latestCatalogPromise) {
    return latestCatalogPromise;
  }

  latestCatalogPromise = (async () => {
    try {
      const [page1Movies, page2Movies] = await Promise.all([
        fetchFreeApiMovies(1),
        fetchFreeApiMovies(2),
      ]);

      const liveMovies = [...page1Movies, ...page2Movies];

      // Cache all live movies for detail lookups
      liveMovies.forEach((movie) => {
        movieDetailCache.set(movie.id, movie);
        if (movie.apiId) {
          movieDetailCache.set(String(movie.apiId), movie);
        }
      });

      // Merge curated top blockbusters with live movies
      const allCombined = [...CURATED_MOVIES];
      liveMovies.forEach((m) => {
        if (!allCombined.some((c) => c.title.toLowerCase() === m.title.toLowerCase())) {
          allCombined.push(m);
        }
      });

      const nowShowing = allCombined.slice(0, 8);
      const comingSoon = allCombined.slice(8, 12).length >= 4 ? allCombined.slice(8, 12) : CURATED_MOVIES.slice(6, 10);
      const trending = [...allCombined].sort((a, b) => b.rating - a.rating).slice(0, 6);
      const featuredMovie = CURATED_MOVIES[0];

      const catalog = {
        featuredMovie,
        nowShowing,
        comingSoon,
        trending,
        allMovies: allCombined,
        source: 'live_free_api',
      };

      latestCatalogCache = catalog;
      return catalog;
    } catch (err) {
      latestCatalogCache = buildStaticCatalog();
      return latestCatalogCache;
    }
  })();

  return latestCatalogPromise;
}

export async function loadMovieById(id) {
  if (!id) return null;
  const strId = String(id);

  if (movieDetailCache.has(strId)) {
    return movieDetailCache.get(strId);
  }

  // Check static curated
  const curated = CURATED_MOVIES.find((m) => m.id === strId || m.title.toLowerCase() === strId.toLowerCase());
  if (curated) {
    movieDetailCache.set(strId, curated);
    return curated;
  }

  // Load catalog to populate cache
  await loadLatestMovieCatalog();
  return movieDetailCache.get(strId) || null;
}

export function searchMovies(query) {
  if (!query || !query.trim()) {
    return latestCatalogCache ? latestCatalogCache.allMovies : CURATED_MOVIES;
  }
  const q = query.toLowerCase().trim();
  const pool = latestCatalogCache ? latestCatalogCache.allMovies : CURATED_MOVIES;
  return pool.filter((m) => {
    return (
      m.title.toLowerCase().includes(q) ||
      (m.genre && m.genre.some((g) => g.toLowerCase().includes(q))) ||
      (m.director && m.director.toLowerCase().includes(q)) ||
      (m.cast && m.cast.some((c) => c.name.toLowerCase().includes(q)))
    );
  });
}

export function getStaticCatalog() {
  return buildStaticCatalog();
}

export function getStaticMovieById(id) {
  return CURATED_MOVIES.find((m) => m.id === id) || null;
}

export function getMovieById(id) {
  if (!id) return null;
  return movieDetailCache.get(String(id)) || getStaticMovieById(id) || null;
}

export function getFeaturedMovie() {
  return (latestCatalogCache || buildStaticCatalog()).featuredMovie;
}

export function getNowShowing() {
  return (latestCatalogCache || buildStaticCatalog()).nowShowing;
}

export function getComingSoon() {
  return (latestCatalogCache || buildStaticCatalog()).comingSoon;
}

export function getTrending() {
  return (latestCatalogCache || buildStaticCatalog()).trending;
}

export function getAllMovies() {
  return (latestCatalogCache || buildStaticCatalog()).allMovies;
}

export function isMovieApiEnabled() {
  return true;
}

export function getLatestCatalogCache() {
  return latestCatalogCache || buildStaticCatalog();
}

export default CURATED_MOVIES;
