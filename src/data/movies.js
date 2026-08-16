// EOS Cinemas — Mock Movie Data
// Poster images use generated gradients as placeholders for cinematic posters

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
const DEFAULT_SHOWTIMES = ['10:00 AM', '1:30 PM', '5:00 PM', '8:30 PM'];
const DEFAULT_FORMATS = ['2D', 'IMAX'];

const movieDetailCache = new Map();
let latestCatalogPromise = null;
let genreMapPromise = null;
let latestCatalogCache = null;

const MOVIES = [
  {
    id: 'spiderman-brand-new-day',
    title: 'Spider-Man: Brand New Day',
    tagline: 'Every ending is a new beginning.',
    year: 2026,
    genre: ['Action', 'Sci-Fi', 'Adventure'],
    rating: 9.2,
    runtime: '2h 28m',
    director: 'Jon Watts',
    synopsis: 'After the multiverse collapse, Peter Parker must rebuild his life from scratch — no allies, no identity, no safety net. When a new symbiote threat emerges from the fractures between realities, Spider-Man faces his most personal battle yet: proving that a hero is defined not by who knows his name, but by who he chooses to save.',
    cast: [
      { name: 'Tom Holland', role: 'Peter Parker / Spider-Man', photo: null },
      { name: 'Zendaya', role: 'MJ', photo: null },
      { name: 'Jacob Batalon', role: 'Ned Leeds', photo: null },
      { name: 'Marisa Tomei', role: 'Aunt May', photo: null },
      { name: 'Tony Revolori', role: 'Flash Thompson', photo: null },
      { name: 'Benedict Cumberbatch', role: 'Doctor Strange', photo: null },
    ],
    formats: ['2D', '3D', 'IMAX'],
    showtimes: ['10:00 AM', '12:45 PM', '3:30 PM', '6:15 PM', '9:00 PM', '11:30 PM'],
    poster: '/spidermanbrnad new day.jpg',
    backdrop: '/spiderman brand new day horizoontal.jpg',
    posterGradient: 'linear-gradient(to bottom right, #1A1A1A, #0A0A0B)',
    backdropGradient: 'linear-gradient(135deg, #1a0510 0%, #2d0a0a 25%, #4a1020 50%, #0d1b3a 80%, #0a0a2d 100%)',
    featured: true,
  },
  {
    id: 'hollow-ground',
    title: 'Hollow Ground',
    tagline: 'The earth remembers what we bury.',
    year: 2026,
    genre: ['Horror', 'Drama'],
    rating: 7.9,
    runtime: '1h 54m',
    director: 'Jordan Peele',
    synopsis: 'A family inherits farmland in rural Georgia, only to discover that the soil itself holds the trauma of generations. At night, the ground speaks. And it wants acknowledgment.',
    cast: [
      { name: 'Daniel Kaluuya', role: 'James Okonkwo', photo: null },
      { name: 'Lupita Nyong\'o', role: 'Amara Okonkwo', photo: null },
      { name: 'Keke Palmer', role: 'Tessa', photo: null },
      { name: 'Colman Domingo', role: 'Elder Thomas', photo: null },
    ],
    formats: ['2D', 'IMAX'],
    showtimes: ['11:00 AM', '2:30 PM', '5:45 PM', '9:00 PM'],
    posterGradient: 'linear-gradient(170deg, #1a0a00 0%, #3d1c02 40%, #5e2c04 80%, #1a0a00 100%)',
    backdropGradient: 'linear-gradient(145deg, #1a0a00 0%, #3d1c02 50%, #2a1200 100%)',
    featured: false,
  },
  {
    id: 'glass-aria',
    title: 'Glass Aria',
    tagline: 'Her silence was the loudest song.',
    year: 2026,
    genre: ['Drama', 'Music'],
    rating: 9.1,
    runtime: '2h 06m',
    director: 'Celine Sciamma',
    synopsis: 'A deaf opera composer in 1920s Vienna creates symphonies she will never hear, performed by the woman she secretly loves. A story about art, desire, and the spaces between sound and silence.',
    cast: [
      { name: 'Lily Gladstone', role: 'Margit Schreiber', photo: null },
      { name: 'Léa Seydoux', role: 'Helena Voss', photo: null },
      { name: 'Cate Blanchett', role: 'Empress', photo: null },
      { name: 'Timothée Chalamet', role: 'Anton', photo: null },
    ],
    formats: ['2D'],
    showtimes: ['12:00 PM', '3:30 PM', '6:15 PM', '9:30 PM'],
    posterGradient: 'linear-gradient(155deg, #1a1423 0%, #2d1b3d 35%, #4a2c6e 70%, #231528 100%)',
    backdropGradient: 'linear-gradient(140deg, #1a1423 0%, #2d1b3d 40%, #4a2c6e 100%)',
    featured: false,
  },
  {
    id: 'iron-meridian',
    title: 'Iron Meridian',
    tagline: 'The last train runs at midnight.',
    year: 2026,
    genre: ['Action', 'Thriller'],
    rating: 8.3,
    runtime: '2h 24m',
    director: 'Bong Joon-ho',
    synopsis: 'Aboard a hyper-speed transcontinental train, a disgraced engineer discovers the AI controlling the journey has been compromised. 200 passengers. 4,000 miles. No stops.',
    cast: [
      { name: 'Song Kang-ho', role: 'Park Min-jae', photo: null },
      { name: 'Dev Patel', role: 'Arjun Mehta', photo: null },
      { name: 'Mia Goth', role: 'Vera', photo: null },
      { name: 'Steven Yeun', role: 'Agent Cho', photo: null },
    ],
    formats: ['2D', '3D', 'IMAX'],
    showtimes: ['10:00 AM', '1:00 PM', '4:30 PM', '7:00 PM', '10:00 PM'],
    posterGradient: 'linear-gradient(165deg, #0a0f1a 0%, #1a2744 40%, #2b3e66 70%, #0d1422 100%)',
    backdropGradient: 'linear-gradient(150deg, #0a0f1a 0%, #1a2744 50%, #2b3e66 100%)',
    featured: false,
  },
  {
    id: 'neon-cathedral',
    title: 'Neon Cathedral',
    tagline: 'Pray in color.',
    year: 2026,
    genre: ['Neo-Noir', 'Crime'],
    rating: 8.5,
    runtime: '2h 11m',
    director: 'Nicolas Winding Refn',
    synopsis: 'In a rain-soaked Tokyo district controlled by rival syndicates, a mute bartender becomes an unwilling witness to a murder that unravels the city\'s most protected secret.',
    cast: [
      { name: 'Hiroyuki Sanada', role: 'Kenji', photo: null },
      { name: 'Zendaya', role: 'Luna', photo: null },
      { name: 'Mads Mikkelsen', role: 'The Dane', photo: null },
      { name: 'Rinko Kikuchi', role: 'Yuki', photo: null },
    ],
    formats: ['2D', 'IMAX'],
    showtimes: ['11:30 AM', '3:00 PM', '6:30 PM', '9:45 PM'],
    posterGradient: 'linear-gradient(175deg, #0a001a 0%, #1a0033 30%, #330066 60%, #ff003c22 100%)',
    backdropGradient: 'linear-gradient(160deg, #0a001a 0%, #1a0033 40%, #330066 80%, #0a001a 100%)',
    featured: false,
  },
  {
    id: 'salt-and-bone',
    title: 'Salt & Bone',
    tagline: 'The sea takes what it\'s owed.',
    year: 2026,
    genre: ['Adventure', 'Drama'],
    rating: 7.6,
    runtime: '1h 48m',
    director: 'Chloé Zhao',
    synopsis: 'A marine biologist and an Inuit elder form an unlikely bond as they track a mythical whale across the melting Arctic — a creature whose song may hold the key to reversing ecological collapse.',
    cast: [
      { name: 'Barry Keoghan', role: 'Dr. Fenn', photo: null },
      { name: 'Tantoo Cardinal', role: 'Sedna', photo: null },
      { name: 'Paul Mescal', role: 'Callum', photo: null },
    ],
    formats: ['2D', '3D'],
    showtimes: ['12:30 PM', '4:00 PM', '7:15 PM'],
    posterGradient: 'linear-gradient(160deg, #0a1a1f 0%, #15303a 40%, #1e4d5e 70%, #0a1a1f 100%)',
    backdropGradient: 'linear-gradient(145deg, #0a1a1f 0%, #15303a 50%, #1e4d5e 100%)',
    featured: false,
  },
  {
    id: 'phantom-frequency',
    title: 'Phantom Frequency',
    tagline: 'Some signals should never be answered.',
    year: 2026,
    genre: ['Sci-Fi', 'Horror'],
    rating: 7.4,
    runtime: '1h 52m',
    director: 'Alex Garland',
    synopsis: 'A radio astronomer intercepts a repeating signal from deep space. When she decodes it, she realizes it\'s not a message from aliens — it\'s a warning from humanity\'s own future.',
    cast: [
      { name: 'Jessie Buckley', role: 'Dr. Nora Vasquez', photo: null },
      { name: 'John Boyega', role: 'Captain West', photo: null },
      { name: 'Mark Rylance', role: 'Professor Marsh', photo: null },
    ],
    formats: ['2D', 'IMAX'],
    showtimes: ['1:00 PM', '4:45 PM', '8:00 PM', '11:00 PM'],
    posterGradient: 'linear-gradient(170deg, #000a14 0%, #001428 40%, #002244 70%, #000a14 100%)',
    backdropGradient: 'linear-gradient(155deg, #000a14 0%, #001428 50%, #002244 100%)',
    featured: false,
  },
  {
    id: 'the-weight-of-light',
    title: 'The Weight of Light',
    tagline: 'Some truths are too heavy to hold.',
    year: 2026,
    genre: ['Drama'],
    rating: 8.9,
    runtime: '2h 32m',
    director: 'Barry Jenkins',
    synopsis: 'Three generations of a Jamaican-American family confront the unspoken grief that has silently shaped their lives, told across three decades in Miami.',
    cast: [
      { name: 'Viola Davis', role: 'Mama Grace', photo: null },
      { name: 'Jonathan Majors', role: 'David', photo: null },
      { name: 'Storm Reid', role: 'Young Celeste', photo: null },
      { name: 'Brian Tyree Henry', role: 'Uncle Roy', photo: null },
    ],
    formats: ['2D'],
    showtimes: ['11:00 AM', '2:00 PM', '5:30 PM', '8:30 PM'],
    posterGradient: 'linear-gradient(150deg, #1a0f05 0%, #2d1a0a 35%, #4a2d15 65%, #1a0f05 100%)',
    backdropGradient: 'linear-gradient(140deg, #1a0f05 0%, #2d1a0a 50%, #4a2d15 100%)',
    featured: false,
  },
  {
    id: 'chrome-saints',
    title: 'Chrome Saints',
    tagline: 'Redemption runs on diesel.',
    year: 2026,
    genre: ['Action', 'Sci-Fi'],
    rating: 7.8,
    runtime: '2h 01m',
    director: 'George Miller',
    synopsis: 'In a post-collapse American Southwest, a band of rogue mechanics rebuild forbidden machines to outrun the corporate militia that has banned all private vehicles.',
    cast: [
      { name: 'Pedro Pascal', role: 'Santos', photo: null },
      { name: 'Jenna Ortega', role: 'Ria', photo: null },
      { name: 'Idris Elba', role: 'The Bishop', photo: null },
      { name: 'Anya Taylor-Joy', role: 'Circuit', photo: null },
    ],
    formats: ['2D', '3D', 'IMAX'],
    showtimes: ['10:15 AM', '1:30 PM', '5:00 PM', '8:00 PM', '11:15 PM'],
    posterGradient: 'linear-gradient(165deg, #1a1005 0%, #332008 40%, #4d3010 70%, #1a1005 100%)',
    backdropGradient: 'linear-gradient(150deg, #1a1005 0%, #332008 50%, #4d3010 100%)',
    featured: false,
  },
  {
    id: 'still-water-deep',
    title: 'Still Water, Deep',
    tagline: 'What lies beneath the silence.',
    year: 2026,
    genre: ['Psychological Thriller'],
    rating: 8.1,
    runtime: '1h 58m',
    director: 'Park Chan-wook',
    synopsis: 'A translator at a diplomatic summit begins hearing a voice in the earpiece that isn\'t part of any conversation. It\'s guiding her to uncover a conspiracy that implicates everyone in the room — including herself.',
    cast: [
      { name: 'Tang Wei', role: 'Yun-seo', photo: null },
      { name: 'Benedict Cumberbatch', role: 'Ambassador Hartley', photo: null },
      { name: 'Park Seo-joon', role: 'Agent Park', photo: null },
    ],
    formats: ['2D'],
    showtimes: ['12:00 PM', '3:00 PM', '6:00 PM', '9:15 PM'],
    posterGradient: 'linear-gradient(155deg, #0a0a14 0%, #14142a 40%, #1e1e44 70%, #0a0a14 100%)',
    backdropGradient: 'linear-gradient(145deg, #0a0a14 0%, #14142a 50%, #1e1e44 100%)',
    featured: false,
  },
  {
    id: 'vermillion',
    title: 'Vermillion',
    tagline: 'Paint over the past.',
    year: 2026,
    genre: ['Romance', 'Drama'],
    rating: 8.4,
    runtime: '2h 05m',
    director: 'Wong Kar-wai',
    synopsis: 'Two aging painters in Hong Kong, separated by a decades-old misunderstanding, find themselves in the same gallery retrospective. Over one weekend, they must choose between pride and the love they abandoned.',
    cast: [
      { name: 'Tony Leung', role: 'Mr. Lam', photo: null },
      { name: 'Maggie Cheung', role: 'Mrs. Cheung', photo: null },
      { name: 'Greta Lee', role: 'The Curator', photo: null },
    ],
    formats: ['2D'],
    showtimes: ['1:30 PM', '4:30 PM', '7:00 PM', '10:00 PM'],
    posterGradient: 'linear-gradient(160deg, #1a0505 0%, #3d0a0a 35%, #661414 65%, #1a0505 100%)',
    backdropGradient: 'linear-gradient(140deg, #1a0505 0%, #3d0a0a 50%, #661414 100%)',
    featured: false,
  },
  {
    id: 'skyline-fracture',
    title: 'Skyline Fracture',
    tagline: 'Cities fall. People rise.',
    year: 2026,
    genre: ['Disaster', 'Drama'],
    rating: 7.3,
    runtime: '2h 15m',
    director: 'Denis Villeneuve',
    synopsis: 'When a catastrophic seismic event splits a megacity in half, an architect and a paramedic on opposite sides of the rift must find each other before the second quake hits.',
    cast: [
      { name: 'Mahershala Ali', role: 'Omar Reed', photo: null },
      { name: 'Ana de Armas', role: 'Elena Cruz', photo: null },
      { name: 'Ke Huy Quan', role: 'Dr. Ngo', photo: null },
      { name: 'Jharrel Jerome', role: 'Dante', photo: null },
    ],
    formats: ['2D', '3D', 'IMAX'],
    showtimes: ['10:00 AM', '1:15 PM', '4:45 PM', '7:30 PM', '10:30 PM'],
    posterGradient: 'linear-gradient(170deg, #0a0d14 0%, #141e2e 40%, #1e3048 70%, #0a0d14 100%)',
    backdropGradient: 'linear-gradient(155deg, #0a0d14 0%, #141e2e 50%, #1e3048 100%)',
    featured: false,
  },
];

function hasTmdbKey() {
  return Boolean(import.meta.env.VITE_TMDB_API_KEY);
}

function getTmdbKey() {
  return import.meta.env.VITE_TMDB_API_KEY || '';
}

function fetchTmdbJson(path, params = {}) {
  const url = new URL(`${TMDB_BASE_URL}${path}`);
  url.searchParams.set('api_key', getTmdbKey());

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });

  return fetch(url).then((response) => {
    if (!response.ok) {
      throw new Error(`TMDB request failed with status ${response.status}`);
    }
    return response.json();
  });
}

function buildImageUrl(path, size = 'w780') {
  return path ? `${TMDB_IMAGE_BASE_URL}/${size}${path}` : null;
}

function createGradientSeed(source) {
  const palette = [
    ['#141414', '#0a0a0b'],
    ['#1a0510', '#4a1020'],
    ['#0a1a1f', '#1e4d5e'],
    ['#1a1423', '#4a2c6e'],
    ['#1a0f05', '#4a2d15'],
    ['#0a0f1a', '#2b3e66'],
    ['#0a001a', '#330066'],
  ];
  const seed = String(source)
    .split('')
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [from, to] = palette[seed % palette.length];
  return {
    posterGradient: `linear-gradient(160deg, ${from} 0%, ${to} 100%)`,
    backdropGradient: `linear-gradient(145deg, ${from} 0%, ${to} 55%, #050505 100%)`,
  };
}

function formatRuntime(minutes) {
  if (!minutes) {
    return 'Runtime TBA';
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${String(remainingMinutes).padStart(2, '0')}m`;
}

function getYearFromDate(dateString) {
  return dateString ? Number(dateString.slice(0, 4)) : new Date().getFullYear();
}

function summarizeOverview(overview) {
  if (!overview) {
    return 'Now screening the latest releases.';
  }

  const trimmed = overview.trim();
  const sentence = trimmed.split(/\.\s+/)[0].trim();
  if (sentence.length <= 140) {
    return sentence.endsWith('.') ? sentence : `${sentence}.`;
  }

  return `${sentence.slice(0, 137).trim()}...`;
}

function normalizeStaticMovie(movie) {
  return {
    ...movie,
    source: 'static',
  };
}

function normalizeMovieListItem(movie, genresById = {}) {
  const releaseYear = getYearFromDate(movie.release_date);
  const genreNames = (movie.genre_ids || []).map((genreId) => genresById[genreId]).filter(Boolean);
  const gradients = createGradientSeed(movie.id || movie.title);

  return {
    id: `tmdb-${movie.id}`,
    tmdbId: movie.id,
    title: movie.title || movie.original_title || 'Untitled Movie',
    tagline: summarizeOverview(movie.overview),
    year: releaseYear,
    genre: genreNames.length ? genreNames : ['Film'],
    rating: Number(movie.vote_average?.toFixed(1)) || 0,
    runtime: 'Runtime TBA',
    director: 'TMDB',
    synopsis: movie.overview || 'Synopsis coming soon.',
    cast: [],
    formats: DEFAULT_FORMATS,
    showtimes: DEFAULT_SHOWTIMES,
    poster: buildImageUrl(movie.poster_path, 'w500'),
    backdrop: buildImageUrl(movie.backdrop_path, 'w1280'),
    posterGradient: gradients.posterGradient,
    backdropGradient: gradients.backdropGradient,
    featured: false,
    source: 'tmdb',
    popularity: movie.popularity || 0,
    releaseDate: movie.release_date || null,
  };
}

function normalizeMovieDetail(movie, genresById = {}) {
  const gradients = createGradientSeed(movie.id || movie.title);
  const director = movie.credits?.crew?.find((person) => person.job === 'Director')?.name || 'TMDB';
  const cast = (movie.credits?.cast || []).slice(0, 6).map((member) => ({
    name: member.name,
    role: member.character || 'Cast',
    photo: buildImageUrl(member.profile_path, 'w185'),
  }));

  return {
    id: `tmdb-${movie.id}`,
    tmdbId: movie.id,
    title: movie.title || movie.original_title || 'Untitled Movie',
    tagline: movie.tagline || summarizeOverview(movie.overview),
    year: getYearFromDate(movie.release_date),
    genre: (() => {
      const genreNames = (movie.genres || []).map((genre) => genre.name).filter(Boolean);
      if (genreNames.length) {
        return genreNames;
      }

      const mappedGenreNames = (movie.genre_ids || []).map((genreId) => genresById[genreId]).filter(Boolean);
      return mappedGenreNames.length ? mappedGenreNames : ['Film'];
    })(),
    rating: Number(movie.vote_average?.toFixed(1)) || 0,
    runtime: formatRuntime(movie.runtime),
    director,
    synopsis: movie.overview || 'Synopsis coming soon.',
    cast,
    formats: DEFAULT_FORMATS,
    showtimes: DEFAULT_SHOWTIMES,
    poster: buildImageUrl(movie.poster_path, 'w500'),
    backdrop: buildImageUrl(movie.backdrop_path, 'w1280'),
    posterGradient: gradients.posterGradient,
    backdropGradient: gradients.backdropGradient,
    featured: false,
    source: 'tmdb',
    releaseDate: movie.release_date || null,
    runtimeMinutes: movie.runtime || null,
  };
}

function fillWithFallback(primary, fallback, count) {
  const merged = [...primary];
  fallback.forEach((movie) => {
    if (merged.length >= count) {
      return;
    }
    if (!merged.some((item) => item.id === movie.id)) {
      merged.push(movie);
    }
  });
  return merged.slice(0, count);
}

function buildStaticCatalog() {
  const nowShowing = MOVIES.slice(0, 8).map(normalizeStaticMovie);
  const comingSoon = MOVIES.slice(8, 12).map(normalizeStaticMovie);
  const trending = [...MOVIES].sort((a, b) => b.rating - a.rating).slice(0, 6).map(normalizeStaticMovie);

  return {
    featuredMovie: nowShowing.find((movie) => movie.featured) || nowShowing[0],
    nowShowing,
    comingSoon,
    trending,
    allMovies: MOVIES.map(normalizeStaticMovie),
    source: 'static',
  };
}

async function loadGenreMap() {
  if (genreMapPromise) {
    return genreMapPromise;
  }

  genreMapPromise = fetchTmdbJson('/genre/movie/list').then((data) => {
    return (data.genres || []).reduce((accumulator, genre) => {
      accumulator[genre.id] = genre.name;
      return accumulator;
    }, {});
  });

  return genreMapPromise;
}

export function getStaticCatalog() {
  return buildStaticCatalog();
}

export function getStaticMovieById(id) {
  return MOVIES.find((movie) => movie.id === id) || null;
}

export function getMovieById(id) {
  if (!id) {
    return null;
  }

  const cached = movieDetailCache.get(String(id));
  if (cached) {
    return cached;
  }

  return getStaticMovieById(id);
}

export async function loadLatestMovieCatalog() {
  if (!hasTmdbKey()) {
    latestCatalogCache = buildStaticCatalog();
    return latestCatalogCache;
  }

  if (latestCatalogPromise) {
    return latestCatalogPromise;
  }

  latestCatalogPromise = (async () => {
    const genresById = await loadGenreMap();
    const [nowPlayingData, upcomingData, popularData, topRatedData] = await Promise.all([
      fetchTmdbJson('/movie/now_playing', { page: '1', region: 'US' }),
      fetchTmdbJson('/movie/upcoming', { page: '1', region: 'US' }),
      fetchTmdbJson('/movie/popular', { page: '1', region: 'US' }),
      fetchTmdbJson('/movie/top_rated', { page: '1', region: 'US' }),
    ]);

    const nowShowing = fillWithFallback(
      (nowPlayingData.results || []).map((movie) => normalizeMovieListItem(movie, genresById)),
      MOVIES.map(normalizeStaticMovie),
      8
    );
    const comingSoon = fillWithFallback(
      (upcomingData.results || []).map((movie) => normalizeMovieListItem(movie, genresById)),
      MOVIES.map(normalizeStaticMovie),
      4
    );
    const trending = fillWithFallback(
      (topRatedData.results || popularData.results || []).map((movie) => normalizeMovieListItem(movie, genresById)),
      MOVIES.map(normalizeStaticMovie),
      6
    );

    const featuredMovie =
      [...nowShowing]
        .filter((movie) => movie.source === 'tmdb')
        .sort((a, b) => b.rating - a.rating)[0] ||
      nowShowing[0] ||
      buildStaticCatalog().featuredMovie;

    const catalog = {
      featuredMovie,
      nowShowing,
      comingSoon,
      trending,
      allMovies: [...nowShowing, ...comingSoon, ...trending],
      source: 'tmdb',
    };

    latestCatalogCache = catalog;
    return catalog;
  })().catch((error) => {
    latestCatalogCache = buildStaticCatalog();
    return latestCatalogCache;
  });

  return latestCatalogPromise;
}

export async function loadMovieById(id) {
  if (!id) {
    return null;
  }

  const normalizedId = String(id);
  const cached = movieDetailCache.get(normalizedId);
  if (cached) {
    return cached;
  }

  const staticMovie = getStaticMovieById(normalizedId);
  if (staticMovie) {
    const normalizedStatic = normalizeStaticMovie(staticMovie);
    movieDetailCache.set(normalizedId, normalizedStatic);
    return normalizedStatic;
  }

  if (!hasTmdbKey()) {
    return null;
  }

  const tmdbId = normalizedId.startsWith('tmdb-') ? normalizedId.slice(5) : normalizedId;
  const [genresById, detailData] = await Promise.all([
    loadGenreMap(),
    fetchTmdbJson(`/movie/${tmdbId}`, {
      append_to_response: 'credits,images',
    }),
  ]);

  const normalized = normalizeMovieDetail(detailData, genresById);
  movieDetailCache.set(normalized.id, normalized);
  movieDetailCache.set(normalizedId, normalized);
  movieDetailCache.set(String(tmdbId), normalized);
  return normalized;
}

export function getFeaturedMovie() {
  return getStaticCatalog().featuredMovie;
}

export function getNowShowing() {
  return getStaticCatalog().nowShowing;
}

export function getComingSoon() {
  return getStaticCatalog().comingSoon;
}

export function getTrending() {
  return getStaticCatalog().trending;
}

export function getAllMovies() {
  return getStaticCatalog().allMovies;
}

export function isMovieApiEnabled() {
  return hasTmdbKey();
}

export function getLatestCatalogCache() {
  return latestCatalogCache || buildStaticCatalog();
}

export default MOVIES;
