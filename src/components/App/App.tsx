import SearchBar from '../SearchBar/SearchBar';
import { fetchMovies } from '../../services/movieService';
import toast, { Toaster } from 'react-hot-toast';
import { useState, useEffect } from 'react';
import MovieGrid from '../MovieGrid/MovieGrid';
import type { Movie } from '../../types/movie';
import css from './App.module.css';
import Loader from '../Loader/Loader';
import MovieModal from '../MovieModal/MovieModal';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import ReactPaginate from 'react-paginate';

export default function App() {
  const [page, setPage] = useState(1);
  const [currentQuery, setCurrentQuery] = useState<string>('');
  const { data, isLoading, error, isError, isSuccess } = useQuery<
    { movies: Movie[]; totalPages: number },
    Error
  >({
    queryKey: ['movies', currentQuery, page],
    queryFn: () => fetchMovies(currentQuery, page),
    enabled: !!currentQuery,
    placeholderData: keepPreviousData,
  });

  const movies = data?.movies || [];
  const totalPages = data?.totalPages || 0;

  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  function onSelect(movie: Movie) {
    setSelectedMovie(movie);
    document.body.style.overflow = 'hidden';
  }

  function onClose() {
    setSelectedMovie(null);
    document.body.style.overflow = 'auto';
  }

  function handleSubmit(query: string) {
    setCurrentQuery(query);
    setPage(1);
  }

  useEffect(() => {
    if (isSuccess && data && data.movies.length === 0 && currentQuery) {
      toast.error('No film found');
    }
  }, [isSuccess, data, currentQuery]);

  return (
    <div className={css.app}>
      <Toaster position="top-center" />
      <SearchBar onSubmit={handleSubmit} />
      {isLoading && <Loader />}

      {totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setPage(selected + 1)}
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}
      {movies.length > 0 && <MovieGrid movies={movies} onSelect={onSelect} />}

      {selectedMovie && <MovieModal movie={selectedMovie} onClose={onClose} />}
      {isError && (
        <ErrorMessage
          message={error?.message || 'An unknown error occurred.'}
        />
      )}
    </div>
  );
}
