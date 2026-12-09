import './style.css';
import moviesData from './movies.json';
import {
  addFavorite,
  getFavoriteMovies,
  markAsWatched,
  Movie,
  removeFavorite,
  removeLastFavorite,
  searchMovies,
} from './movieLogic';

const movieList = document.querySelector<HTMLDivElement>('#movie-list');
const favoritesList = document.querySelector<HTMLDivElement>('#favorites-list');
const searchInput = document.querySelector<HTMLInputElement>('#search');
const movieCount = document.querySelector<HTMLSpanElement>('#movie-count');
const favoriteCount = document.querySelector<HTMLSpanElement>('#favorite-count');
const removeLastButton = document.querySelector<HTMLButtonElement>('#remove-last-favorite');

if (!movieList || !favoritesList || !searchInput || !movieCount || !favoriteCount || !removeLastButton) {
  throw new Error('No se encontraron todos los elementos requeridos del catálogo.');
}

const initialMovies: Movie[] = moviesData;
let movies: Movie[] = initialMovies;
let favoriteIds: number[] = [];
let searchQuery = '';

const escapeHtml = (value: string): string => {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    };
    return entities[character] ?? character;
  });
};

/** Único lugar que construye y escribe el HTML de la interfaz. */
const render = (): void => {
  const visibleMovies = searchMovies(movies, searchQuery);
  const favoriteMovies = getFavoriteMovies(movies, favoriteIds);

  movieCount.textContent = `${visibleMovies.length} ${visibleMovies.length === 1 ? 'película' : 'películas'}`;
  favoriteCount.textContent = String(favoriteMovies.length);
  removeLastButton.disabled = favoriteMovies.length === 0;

  const movieCards: string[] = [];
  visibleMovies.forEach((movie) => {
    const isFavorite = favoriteIds.includes(movie.id);
    movieCards.push(`<article class="movie-card">
      <div class="movie-info"><div class="movie-title">${escapeHtml(movie.title)}${movie.watched ? '<span class="seen-label">Vista</span>' : ''}</div>
      <p class="movie-meta">${movie.year} · ${escapeHtml(movie.genre)}</p></div>
      <div class="actions">
        <button class="button ${isFavorite ? 'button-muted' : 'button-primary'}" type="button" data-add-favorite="${movie.id}" ${isFavorite ? 'disabled' : ''}>${isFavorite ? 'En favoritos' : '♥ Favorito'}</button>
        <button class="button button-muted" type="button" data-mark-watched="${movie.id}" ${movie.watched ? 'disabled' : ''}>${movie.watched ? 'Ya vista' : 'Marcar vista'}</button>
      </div>
    </article>`);
  });
  movieList.innerHTML = movieCards.length > 0
    ? movieCards.join('')
    : '<p class="empty-state">No encontramos películas con esa búsqueda.</p>';

  favoritesList.innerHTML = favoriteMovies.length > 0
    ? favoriteMovies.map((movie) => {
      return `<article class="favorite-item">
        <div class="favorite-info"><div class="movie-title">${escapeHtml(movie.title)}</div><p class="movie-meta">${movie.year} · ${escapeHtml(movie.genre)}</p></div>
        <button class="button button-muted" type="button" data-remove-favorite="${movie.id}" aria-label="Quitar ${escapeHtml(movie.title)} de favoritos">Quitar</button>
      </article>`;
    }).join('')
    : '<p class="empty-state">Todavía no tienes favoritos. ¡Añade alguno!</p>';
};

/** Un solo evento de click delega según el botón pulsado. */
const handleActionClick = (event: MouseEvent): void => {
  const target = event.target;
  if (!(target instanceof Element)) {
    return;
  }

  const addButton = target.closest<HTMLButtonElement>('[data-add-favorite]');
  if (addButton) {
    favoriteIds = addFavorite(favoriteIds, Number(addButton.dataset.addFavorite));
    render();
    return;
  }

  const watchedButton = target.closest<HTMLButtonElement>('[data-mark-watched]');
  if (watchedButton) {
    movies = markAsWatched(movies, Number(watchedButton.dataset.markWatched));
    render();
    return;
  }

  const removeButton = target.closest<HTMLButtonElement>('[data-remove-favorite]');
  if (removeButton) {
    favoriteIds = removeFavorite(favoriteIds, Number(removeButton.dataset.removeFavorite));
    render();
  }
};

movieList.addEventListener('click', handleActionClick);
favoritesList.addEventListener('click', handleActionClick);

searchInput.addEventListener('input', (): void => {
  searchQuery = searchInput.value;
  render();
});

removeLastButton.addEventListener('click', (): void => {
  favoriteIds = removeLastFavorite(favoriteIds);
  render();
});

// Recorrido clásico del catálogo como ejemplo de for.
for (let index = 0; index < movies.length; index += 1) {
  console.info(`Película ${index + 1}: ${movies[index]?.title ?? 'sin título'}`);
}

render();
