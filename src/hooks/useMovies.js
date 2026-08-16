import { useEffect, useState } from 'react';
import {
  getMovieById,
  getStaticCatalog,
  isMovieApiEnabled,
  loadLatestMovieCatalog,
  loadMovieById,
} from '../data/movies';

export function useMovieCatalog() {
  const [catalog, setCatalog] = useState(() => getStaticCatalog());
  const [loading, setLoading] = useState(() => isMovieApiEnabled());

  useEffect(() => {
    let cancelled = false;

    if (!isMovieApiEnabled()) {
      setLoading(false);
      return undefined;
    }

    loadLatestMovieCatalog()
      .then((nextCatalog) => {
        if (cancelled) {
          return;
        }

        setCatalog(nextCatalog);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setCatalog(getStaticCatalog());
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    ...catalog,
    loading,
  };
}

export function useMovieById(id) {
  const [movie, setMovie] = useState(() => getMovieById(id));
  const [loading, setLoading] = useState(() => !getMovieById(id) && isMovieApiEnabled());

  useEffect(() => {
    let cancelled = false;
    const cachedMovie = getMovieById(id);

    if (cachedMovie) {
      setMovie(cachedMovie);
      setLoading(false);
      return undefined;
    }

    if (!isMovieApiEnabled()) {
      setMovie(null);
      setLoading(false);
      return undefined;
    }

    setLoading(true);

    loadMovieById(id)
      .then((nextMovie) => {
        if (cancelled) {
          return;
        }

        setMovie(nextMovie);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setMovie(null);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return {
    movie,
    loading,
  };
}
