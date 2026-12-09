import './style.css';

interface Movie {
  readonly id: number;
  readonly title: string;
  readonly year: number;
  readonly genre: string;
  readonly watched: boolean;
}

const initialMovies: Movie[] = [
  { id: 1, title: 'Dune: Parte dos', year: 2024, genre: 'Ciencia ficción', watched: false },
  { id: 2, title: 'El viaje de Chihiro', year: 2001, genre: 'Animación', watched: false },
  { id: 3, title: 'Interestelar', year: 2014, genre: 'Ciencia ficción', watched: false },
  { id: 4, title: 'Parásitos', year: 2019, genre: 'Drama / Thriller', watched: false },
  { id: 5, title: 'Spider-Man: Cruzando el multiverso', year: 2023, genre: 'Animación', watched: false },
  { id: 6, title: 'La La Land', year: 2016, genre: 'Musical / Romance', watched: false },
];

const movieList = document.querySelector<HTMLDivElement>('#movie-list');
const favoritesList = document.querySelector<HTMLDivElement>('#favorites-list');
const searchInput = document.querySelector<HTMLInputElement>('#search');
const movieCount = document.querySelector<HTMLSpanElement>('#movie-count');
const favoriteCount = document.querySelector<HTMLSpanElement>('#favorite-count');
const removeLastButton = document.querySelector<HTMLButtonElement>('#remove-last-favorite');

if (!movieList || !favoritesList || !searchInput || !movieCount || !favoriteCount || !removeLastButton) {
  throw new Error('No se encontraron todos los elementos requeridos del catálogo.');
}

let movies: Movie[] = initialMovies;
let favoriteIds: number[] = [];
let searchQuery = '';

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    };
    return entities[character] ?? character;
  });

/** Busca por título, género o año y devuelve una nueva lista filtrada. */
const searchMovies = (query: string): Movie[] => {
  const normalizedQuery = query.trim().toLocaleLowerCase('es');
  return movies.filter((movie) =>
    `${movie.title} ${movie.genre} ${movie.year}`.toLocaleLowerCase('es').includes(normalizedQuery),
  );
};

/** Añade una película a favoritos si todavía no está en la lista. */
const addFavorite = (id: number): void => {
  if (!favoriteIds.includes(id)) favoriteIds.push(id);
  render(searchMovies(searchQuery));
};

/** Quita una película concreta de la lista de favoritos. */
const removeFavorite = (id: number): void => {
  const index = favoriteIds.indexOf(id);
  if (index >= 0) {
    favoriteIds = [...favoriteIds.slice(0, index), ...favoriteIds.slice(index + 1)];
  }
  render(searchMovies(searchQuery));
};

/** Quita el último favorito sin mutar el array original. */
const removeLastFavorite = (): void => {
  const updatedFavoriteIds = favoriteIds.slice();
  updatedFavoriteIds.pop();
  favoriteIds = updatedFavoriteIds;
  render(searchMovies(searchQuery));
};

/** Actualiza el estado de una película creando una nueva lista con map. */
const markAsWatched = (id: number): void => {
  movies = movies.map((movie) => movie.id === id ? { ...movie, watched: true } : movie);
  render(searchMovies(searchQuery));
};

/** Única función que genera y escribe el HTML de la aplicación. */
const render = (visibleMovies: readonly Movie[]): void => {
  const favoriteMovies = favoriteIds
    .map((id) => movies.find((movie) => movie.id === id))
    .filter((movie): movie is Movie => movie !== undefined);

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
    ? favoriteMovies.map((movie) => `<article class="favorite-item">
        <div class="favorite-info"><div class="movie-title">${escapeHtml(movie.title)}</div><p class="movie-meta">${movie.year} · ${escapeHtml(movie.genre)}</p></div>
        <button class="button button-muted" type="button" data-remove-favorite="${movie.id}" aria-label="Quitar ${escapeHtml(movie.title)} de favoritos">Quitar</button>
      </article>`).join('')
    : '<p class="empty-state">Todavía no tienes favoritos. ¡Añade alguno!</p>';
};

/** Cada botón tiene una acción concreta; la delegación soporta botones regenerados por render. */
movieList.addEventListener('click', (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const addButton = target.closest<HTMLButtonElement>('[data-add-favorite]');
  if (addButton) {
    addFavorite(Number(addButton.dataset.addFavorite));
    return;
  }

  const watchedButton = target.closest<HTMLButtonElement>('[data-mark-watched]');
  if (watchedButton) markAsWatched(Number(watchedButton.dataset.markWatched));
});

favoritesList.addEventListener('click', (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const removeButton = target.closest<HTMLButtonElement>('[data-remove-favorite]');
  if (removeButton) removeFavorite(Number(removeButton.dataset.removeFavorite));
});

searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  render(searchMovies(searchQuery));
});

removeLastButton.addEventListener('click', removeLastFavorite);

// Recorrido clásico del catálogo como ejemplo de for.
for (let index = 0; index < movies.length; index += 1) {
  console.info(`Película ${index + 1}: ${movies[index]?.title ?? 'sin título'}`);
}

render(searchMovies(searchQuery));
