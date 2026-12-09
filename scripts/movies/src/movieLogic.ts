export interface Movie {
  id: number;
  title: string;
  year: number;
  genre: string;
  watched: boolean;
}

/** Devuelve una lista nueva filtrada por título, género o año. */
export const searchMovies = (movies: Movie[], query: string): Movie[] => {
  const normalizedQuery = query.trim().toLocaleLowerCase('es');
  return movies.filter((movie) => {
    const searchableText = `${movie.title} ${movie.genre} ${movie.year}`.toLocaleLowerCase('es');
    return searchableText.includes(normalizedQuery);
  });
};

/** Añade un id sin repetirlo y conserva intacta la lista recibida. */
export const addFavorite = (favoriteIds: number[], id: number): number[] => {
  if (!favoriteIds.includes(id)) {
    return [...favoriteIds, id];
  }

  return favoriteIds;
};

/** Devuelve favoritos excepto el id indicado. */
export const removeFavorite = (favoriteIds: number[], id: number): number[] => {
  return favoriteIds.filter((favoriteId) => {
    return favoriteId !== id;
  });
};

/** Devuelve una copia sin el último favorito. */
export const removeLastFavorite = (favoriteIds: number[]): number[] => {
  return favoriteIds.slice(0, -1);
};

/** Devuelve películas con el id indicado marcado como vista. */
export const markAsWatched = (movies: Movie[], id: number): Movie[] => {
  return movies.map((movie) => {
    if (movie.id === id) {
      return { ...movie, watched: true };
    }

    return movie;
  });
}

/** Obtiene los objetos Movie correspondientes a los ids favoritos, en su orden. */
export const getFavoriteMovies = (movies: Movie[], favoriteIds: number[]): Movie[] => {
  return favoriteIds
    .map((id) => {
      return movies.find((movie) => movie.id === id);
    })
    .filter((movie): movie is Movie => {
      return movie !== undefined;
    });
}
