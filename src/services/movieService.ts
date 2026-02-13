import axios from 'axios';
import type { Movie } from '../types/movie';
interface MovieTMDBResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}
export async function fetchMovies(
  q: string,
  page: number,
): Promise<{ movies: Movie[]; totalPages: number }> {
  try {
    const response = await axios.get<MovieTMDBResponse>(
      'https://api.themoviedb.org/3/search/movie',
      {
        params: {
          query: q,
          language: 'en-US',
          page: page,
        },
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
        },
      },
    );

    return {
      movies: response.data.results,
      totalPages: response.data.total_pages,
    };
  } catch (error) {
    console.log(error);
    throw new Error('Error fetching movies');
  }
}
