/* =========================
   index.js (cleaned + separated)
   - TMDB fetch and build
   - YouTube trailer search (requires a valid YouTube API key)
   - Login/signup flow with backend API and movie app access
   ========================= */

const TMDB_API_KEY = "e950e51d5d49e85f7c2f17f01eb23ba3";
const YOUTUBE_API_KEY = "REPLACE_WITH_YOUR_YOUTUBE_API_KEY";
const apiEndpoint = "https://api.themoviedb.org/3";
const imgPath = "https://image.tmdb.org/t/p/original";
const API_BASE_URL = "http://localhost:5000/api";
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80';

function getSafeImageUrl(item) {
  const raw = item && (item.backdrop_path || item.poster_path || item.image || '');
  if (!raw) return FALLBACK_IMAGE;
  if (String(raw).startsWith('http')) return raw;
  return `${imgPath}${raw}`;
}

const apiPaths = {
  fetchAllCategories: `${apiEndpoint}/genre/movie/list?api_key=${TMDB_API_KEY}`,
  fetchMoviesList: (id) => `${apiEndpoint}/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${id}`,
  fetchTrending: `${apiEndpoint}/trending/all/day?api_key=${TMDB_API_KEY}&language=en-US`,
  searchOnYoutube: (query) => `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q=${encodeURIComponent(query)}&key=${YOUTUBE_API_KEY}&maxResults=1`
};

const RECOMMENDATION_LIST = [
  'Bridgerton',
  'Black Mirror',
  'Money Heist',
  'Dune',
  'Stranger Things',
  'The Crown',
  'Wednesday',
  'Outer Banks',
  'The Witcher',
  'Avatar: The Way of Water',
  'The Batman',
  'Interstellar'
];

const MOVIE_CATALOG = [
  { title: 'Bridgerton', category: ['home', 'tv shows', 'news & popular'], image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80' },
  { title: 'Black Mirror', category: ['home', 'tv shows', 'news & popular', 'my list'], image: 'https://images.unsplash.com/photo-1497032628197-86f99fb8d5d7?auto=format&fit=crop&w=900&q=80' },
  { title: 'Money Heist', category: ['home', 'tv shows', 'news & popular'], image: 'https://images.unsplash.com/photo-1513106580091-1d82408b8cd6?auto=format&fit=crop&w=900&q=80' },
  { title: 'Dune', category: ['home', 'movies', 'my list', 'news & popular'], image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80' },
  { title: 'The Crown', category: ['home', 'tv shows', 'news & popular'], image: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=900&q=80' },
  { title: 'Stranger Things', category: ['home', 'tv shows', 'my list'], image: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=900&q=80' },
  { title: 'Wednesday', category: ['home', 'tv shows', 'news & popular'], image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80' },
  { title: 'Outer Banks', category: ['home', 'tv shows', 'news & popular'], image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80' },
  { title: 'The Witcher', category: ['home', 'tv shows', 'my list'], image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80' },
  { title: 'Avatar: The Way of Water', category: ['home', 'movies'], image: 'https://images.unsplash.com/photo-1513106580091-1d82408b8cd6?auto=format&fit=crop&w=900&q=80' },
  { title: 'The Batman', category: ['movies', 'home'], image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80' },
  { title: 'Interstellar', category: ['movies', 'home'], image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=900&q=80' },
  { title: 'Extraction', category: ['movies', 'news & popular'], image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=900&q=80' },
  { title: 'The Queen\'s Gambit', category: ['tv shows', 'news & popular'], image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80' },
  { title: 'Dark', category: ['tv shows'], image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80' },
  { title: 'English Picks', category: ['browse by languages'], image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80' },
  { title: 'Spanish Favorites', category: ['browse by languages'], image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80' },
  { title: 'Korean Hits', category: ['browse by languages'], image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=900&q=80' },
  { title: 'French Classics', category: ['browse by languages'], image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=900&q=80' }
];

const FALLBACK_MOVIE_SECTIONS = {
  home: [
    { title: 'Bridgerton', backdrop_path: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80' },
    { title: 'Black Mirror', backdrop_path: 'https://images.unsplash.com/photo-1497032628197-86f99fb8d5d7?auto=format&fit=crop&w=900&q=80' },
    { title: 'Money Heist', backdrop_path: 'https://images.unsplash.com/photo-1513106580091-1d82408b8cd6?auto=format&fit=crop&w=900&q=80' },
    { title: 'Dune', backdrop_path: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80' },
    { title: 'The Crown', backdrop_path: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=900&q=80' },
    { title: 'The Witcher', backdrop_path: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=900&q=80' }
  ],
  'tv shows': [
    { title: 'Bridgerton', backdrop_path: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80' },
    { title: 'Dark', backdrop_path: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80' },
    { title: 'Outer Banks', backdrop_path: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80' },
    { title: 'Stranger Things', backdrop_path: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=900&q=80' },
    { title: 'The Crown', backdrop_path: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=900&q=80' }
  ],
  movies: [
    { title: 'Dune', backdrop_path: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80' },
    { title: 'The Batman', backdrop_path: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80' },
    { title: 'Interstellar', backdrop_path: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=900&q=80' },
    { title: 'Extraction', backdrop_path: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=900&q=80' },
    { title: 'Avatar: The Way of Water', backdrop_path: 'https://images.unsplash.com/photo-1513106580091-1d82408b8cd6?auto=format&fit=crop&w=900&q=80' }
  ],
  'news & popular': [
    { title: 'Wednesday', backdrop_path: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80' },
    { title: 'The Queen\'s Gambit', backdrop_path: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80' },
    { title: 'Black Mirror', backdrop_path: 'https://images.unsplash.com/photo-1497032628197-86f99fb8d5d7?auto=format&fit=crop&w=900&q=80' },
    { title: 'Outer Banks', backdrop_path: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80' },
    { title: 'Money Heist', backdrop_path: 'https://images.unsplash.com/photo-1513106580091-1d82408b8cd6?auto=format&fit=crop&w=900&q=80' }
  ],
  'my list': [
    { title: 'Stranger Things', backdrop_path: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=900&q=80' },
    { title: 'Black Mirror', backdrop_path: 'https://images.unsplash.com/photo-1497032628197-86f99fb8d5d7?auto=format&fit=crop&w=900&q=80' },
    { title: 'Dune', backdrop_path: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80' },
    { title: 'The Witcher', backdrop_path: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80' }
  ],
  'browse by languages': [
    { title: 'English Picks', backdrop_path: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80' },
    { title: 'Spanish Favorites', backdrop_path: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80' },
    { title: 'Korean Hits', backdrop_path: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=900&q=80' },
    { title: 'French Classics', backdrop_path: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=900&q=80' }
  ]
};

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setStatus(message, isError = false) {
  const statusEl = document.getElementById('statusMessage');
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.style.color = isError ? '#ffc9c9' : '#ffd6d6';
}

function setAuthStatus(message, isError = false) {
  const statusEl = document.getElementById('authStatus');
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.style.color = isError ? '#ffc9c9' : '#f1f1f1';
}

function renderRecommendations(list) {
  const listEl = document.getElementById('recommendationsList');
  const emailLabel = document.getElementById('userEmailLabel');
  if (!listEl) return;

  const items = Array.isArray(list) && list.length ? list : ['Popular Drama', 'Action Picks', 'Fresh Releases', 'Top Rated'];

  listEl.innerHTML = items.slice(0, 4).map((item) => `
    <div class="recommendation-card" data-title="${String(item).replace(/"/g, '&quot;')}" tabindex="0" role="button" aria-label="Open recommendation ${String(item).replace(/"/g, '&quot;')}">${item}</div>
  `).join('');

  listEl.querySelectorAll('.recommendation-card').forEach((card) => {
    const title = card.dataset.title || 'Recommended title';

    card.addEventListener('click', () => {
      setStatus(`Opening ${title} in your personalized list.`);
      const moviesSection = document.getElementById('movies-cont');
      if (moviesSection) {
        moviesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        card.click();
      }
    });
  });

  if (emailLabel) {
    const savedEmail = localStorage.getItem('netflix_user_email') || 'user@example.com';
    emailLabel.textContent = savedEmail;
  }
}

async function fetchRecommendations(email) {
  try {
    const res = await fetch(`${API_BASE_URL}/recommendations?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Unable to fetch recommendations');
    renderRecommendations(Array.isArray(data.recommendations) && data.recommendations.length ? data.recommendations : RECOMMENDATION_LIST.slice(0, 4));
    return data;
  } catch (error) {
    console.error(error);
    renderRecommendations(RECOMMENDATION_LIST.slice(0, 4));
    return { recommendations: RECOMMENDATION_LIST.slice(0, 4) };
  }
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  const authMode = document.querySelector('.auth-tab.active')?.dataset.mode || 'login';
  const fullName = document.getElementById('authFullName')?.value.trim() || '';
  const email = document.getElementById('authEmail')?.value.trim() || '';
  const password = document.getElementById('authPassword')?.value || '';

  if (!isValidEmail(email)) {
    setAuthStatus('Please enter a valid email address.', true);
    return;
  }

  if (password.trim().length < 4) {
    setAuthStatus('Password must be at least 4 characters.', true);
    return;
  }

  try {
    const endpoint = authMode === 'signup' ? '/auth/signup' : '/auth/login';
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, source: authMode })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Authentication failed');
    }

    localStorage.setItem('netflix_user_email', data.user.email);
    localStorage.setItem('netflix_user_name', data.user.fullName || 'User');

    const list = Array.isArray(data.recommendations) ? data.recommendations : [];
    renderRecommendations(list);
    showApp();
    setStatus(`Welcome ${data.user.fullName || 'back'}! Your recommendations are ready.`);
    setAuthStatus(authMode === 'signup' ? 'Account created successfully.' : 'Login successful.');
    document.getElementById('authForm').reset();
  } catch (error) {
    console.error(error);
    setAuthStatus(error.message || 'Something went wrong.', true);
  }
}

function showApp() {
  document.getElementById('authScreen')?.classList.add('hidden');
  document.getElementById('appShell')?.classList.remove('hidden');
}

function showAuth() {
  document.getElementById('authScreen')?.classList.remove('hidden');
  document.getElementById('appShell')?.classList.add('hidden');
}

async function subscribeEmail(email, source) {
  if (!isValidEmail(email)) {
    setStatus('Please enter a valid email address.', true);
    return null;
  }

  setStatus('Saving your profile and recommendations...');

  try {
    const response = await fetch(`${API_BASE_URL}/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, source })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Subscription failed');
    }

    const titleList = Array.isArray(data.recommendations) ? data.recommendations : [];
    renderRecommendations(titleList);
    setStatus(`Welcome! Your personalized picks are ready for ${email}.`);
    return data;
  } catch (error) {
    console.error(error);
    setStatus(error.message || 'Unable to save your email right now.', true);
    return null;
  }
}

// boots up the app
function init() {
  const storedEmail = localStorage.getItem('netflix_user_email');
  if (storedEmail) {
    showApp();
    fetchRecommendations(storedEmail);
  }

  fetchTrendingMovies();
  fetchAndBuildAllSections();
  renderRecommendations([]);
}

function fetchTrendingMovies() {
  fetchAndbuildMovieSection(apiPaths.fetchTrending, 'Trending Now')
    .then(list => {
      if (Array.isArray(list) && list.length) {
        const randomIndex = parseInt(Math.random() * list.length);
        buildBannerSection(list[randomIndex]);
      }
    }).catch(err => {
      console.error(err);
    });
}

function buildBannerSection(movie) {
  if (!movie) return;
  const bannerCont = document.getElementById('banner-section');
  if (!bannerCont) return;

  const bannerImage = getSafeImageUrl(movie);
  bannerCont.style.backgroundImage = `url('${bannerImage}')`;
  bannerCont.innerHTML = '<div class="banner_fadeBottom"></div>';

  const div = document.createElement('div');
  div.className = "banner-content container";

  div.innerHTML = `
    <h2 class="banner__title">${movie.title || movie.name || ''}</h2>
    <p class="banner__info">Trending in movies | Released - ${movie.release_date || movie.first_air_date || 'N/A'}</p>
    <p class="banner__overview">${movie.overview && movie.overview.length > 200 ? movie.overview.slice(0,200).trim() + '...' : (movie.overview || '')}</p>
    <div class="action-buttons-cont">
      <button class="action-button">▶&nbsp;&nbsp; Play</button>
      <button class="action-button">ℹ️ &nbsp;&nbsp; More Info</button>
    </div>
  `;

  bannerCont.appendChild(div);
}

function fetchAndBuildAllSections() {
  fetch(apiPaths.fetchAllCategories)
    .then(res => res.json())
    .then(res => {
      const categories = res.genres;
      if (Array.isArray(categories) && categories.length) {
        categories.forEach(category => {
          fetchAndbuildMovieSection(apiPaths.fetchMoviesList(category.id), category.name);
        });
      }
    })
    .catch(err => console.error(err));
}

function fetchAndbuildMovieSection(fetchUrl, categoryName) {
  return fetch(fetchUrl)
    .then(res => res.json())
    .then(res => {
      const movies = res.results;
      if (Array.isArray(movies) && movies.length) {
        buildMoviesSection(movies.slice(0, 6), categoryName);
      }
      return movies;
    })
    .catch(err => {
      console.error(err);
      return [];
    });
}

function buildMoviesSection(list, categoryName) {
  const moviesCont = document.getElementById('movies-cont');
  if (!moviesCont) return;

  const moviesListHTML = list.map(item => {
    const title = item.title || item.name || 'Featured title';
    const safeTitle = title.replace(/'/g, "\\'");
    const imageSrc = getSafeImageUrl(item);
    const anchorId = `yt${title.toLowerCase().replace(/[^a-z0-9]+/g, '')}${Math.random().toString(36).slice(2, 7)}`;

    return `
      <div class="movie-item" onmouseenter="searchMovieTrailer('${safeTitle}', '${anchorId}')">
        <img class="move-item-img" src="${imageSrc}" alt="${title}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';" />
        <div class="iframe-wrap" id="${anchorId}"></div>
      </div>
    `;
  }).join('');

  const div = document.createElement('div');
  div.className = "movies-section";
  div.innerHTML = `
    <h2 class="movie-section-heading">${categoryName} <span class="explore-nudge">Explore All</span></h2>
    <div class="movies-row">${moviesListHTML}</div>
  `;

  moviesCont.appendChild(div);
}

function renderNavContent(label = 'Home') {
  const normalized = String(label || 'Home').trim().toLowerCase();
  const moviesCont = document.getElementById('movies-cont');
  if (!moviesCont) return;

  moviesCont.innerHTML = '';
  const sectionKey = normalized.includes('tv') ? 'tv shows'
    : normalized.includes('movie') ? 'movies'
    : normalized.includes('popular') ? 'news & popular'
    : normalized.includes('list') ? 'my list'
    : normalized.includes('language') ? 'browse by languages'
    : 'home';

  const sectionMovies = MOVIE_CATALOG.filter((movie) => movie.category.includes(sectionKey));
  const fallbackList = sectionMovies.length ? sectionMovies : (FALLBACK_MOVIE_SECTIONS[sectionKey] || FALLBACK_MOVIE_SECTIONS.home);
  buildMoviesSection(fallbackList, label || 'Home');

  const heading = label || 'Home';
  setStatus(`${heading} is active. Your latest picks are ready to watch.`);
}

/* Search YouTube for the movie trailer. Will only work if YOUTUBE_API_KEY is set above.
   If you don't have a YouTube API key, this function gracefully returns. */
function searchMovieTrailer(movieName, iframeId) {
  if (!movieName) return;
  const container = document.getElementById(iframeId);
  if (!container) return;

  container.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.width = "245";
  iframe.height = "150";
  iframe.frameBorder = "0";
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";

  if (YOUTUBE_API_KEY === "REPLACE_WITH_YOUR_YOUTUBE_API_KEY") {
    iframe.src = `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(movieName + ' trailer')}`;
    iframe.allow = "autoplay; clipboard-write; encrypted-media; picture-in-picture";
    container.appendChild(iframe);
    return;
  }

  fetch(apiPaths.searchOnYoutube(movieName + " trailer"))
    .then(res => res.json())
    .then(res => {
      const bestResult = res.items && res.items[0];
      if (!bestResult) {
        iframe.src = `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(movieName + ' trailer')}`;
        container.appendChild(iframe);
        return;
      }

      const videoId = bestResult.id.videoId;
      iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&controls=0&mute=1`;
      container.appendChild(iframe);
    })
    .catch(() => {
      iframe.src = `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(movieName + ' trailer')}`;
      container.appendChild(iframe);
    });
}

/* UI: header color on scroll, footer year, small auth button functions */
window.addEventListener('load', function () {
  init();

  // header background toggle on scroll
  window.addEventListener('scroll', function () {
    const header = document.getElementById('header');
    if (!header) return;
    if (window.scrollY > 5) header.classList.add('black-bg');
    else header.classList.remove('black-bg');
  });

  // footer year
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach((item) => item.classList.toggle('active', item === tab));
      const mode = tab.dataset.mode;
      const fullNameInput = document.getElementById('authFullName');
      const submitBtn = document.getElementById('authSubmitBtn');

      if (mode === 'signup') {
        fullNameInput.style.display = 'block';
        submitBtn.textContent = 'Create Account';
        setAuthStatus('Create your account to unlock the app.');
      } else {
        fullNameInput.style.display = 'none';
        submitBtn.textContent = 'Login';
        setAuthStatus('Welcome back! Please log in.');
      }
    });
  });

  document.querySelectorAll('.nav-item').forEach((navItem) => {
    navItem.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach((item) => item.classList.toggle('active', item === navItem));

      const label = navItem.textContent.trim();
      renderNavContent(label);
      const moviesSection = document.getElementById('movies-cont');
      if (moviesSection) {
        moviesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  document.getElementById('authForm')?.addEventListener('submit', handleAuthSubmit);

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('netflix_user_email');
      localStorage.removeItem('netflix_user_name');
      setAuthStatus('You have been logged out.');
      showAuth();
    });
  }
});
