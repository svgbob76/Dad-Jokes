const jokes = [];
let seenIds = new Set();
let isLoading = false;
let loadedThisSession = 0;

const jokesGrid = document.getElementById('jokesGrid');
const statusEl = document.getElementById('status');
const totalCountEl = document.getElementById('totalCount');
const avgLengthEl = document.getElementById('avgLength');
const loadedCountEl = document.getElementById('loadedCount');
const sortModeEl = document.getElementById('sortMode');
const refillBtn = document.getElementById('refillBtn');
const sentinel = document.getElementById('sentinel');
const jokeTemplate = document.getElementById('jokeTemplate');

function updateStats() {
  totalCountEl.textContent = String(jokes.length);
  loadedCountEl.textContent = String(loadedThisSession);
  const totalCharacters = jokes.reduce((sum, joke) => sum + joke.joke.length, 0);
  avgLengthEl.textContent = jokes.length ? Math.round(totalCharacters / jokes.length) : 0;
}

function getSortedJokes(mode) {
  const copy = [...jokes];
  switch (mode) {
    case 'shortest':
      return copy.sort((a, b) => a.joke.length - b.joke.length || b.createdAt - a.createdAt);
    case 'longest':
      return copy.sort((a, b) => b.joke.length - a.joke.length || b.createdAt - a.createdAt);
    case 'alpha':
      return copy.sort((a, b) => a.joke.localeCompare(b.joke));
    case 'reverse-alpha':
      return copy.sort((a, b) => b.joke.localeCompare(a.joke));
    case 'latest':
    default:
      return copy.sort((a, b) => b.createdAt - a.createdAt);
  }
}

function renderJokes() {
  const sorted = getSortedJokes(sortModeEl.value);
  const fragment = document.createDocumentFragment();

  for (const joke of sorted) {
    const node = jokeTemplate.content.cloneNode(true);
    node.querySelector('.joke-text').textContent = joke.joke;
    node.querySelector('.joke-id').textContent = `#${joke.id.slice(0, 6).toUpperCase()}`;
    node.querySelector('.joke-length').textContent = `${joke.joke.length} chars`;
    fragment.appendChild(node);
  }

  jokesGrid.replaceChildren(fragment);
  updateStats();
}

async function fetchJoke() {
  const response = await fetch('https://icanhazdadjoke.com/', {
    headers: {
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Dad joke API returned ${response.status}`);
  }

  return response.json();
}

async function topUpJokes(count = 12) {
  if (isLoading) return;
  isLoading = true;
  statusEl.textContent = 'Expanding the city blocks with fresh jokes...';

  try {
    for (let i = 0; i < count; i += 1) {
      const joke = await fetchJoke();
      if (seenIds.has(joke.id)) {
        i -= 1;
        continue;
      }
      seenIds.add(joke.id);
      loadedThisSession += 1;
      jokes.push({
        ...joke,
        createdAt: Date.now() + i
      });
    }

    renderJokes();
    statusEl.textContent = 'City updated. Keep scrolling for infinite dad energy.';
  } catch (error) {
    statusEl.textContent = `Could not load jokes: ${error.message}`;
  } finally {
    isLoading = false;
  }
}

sortModeEl.addEventListener('change', renderJokes);
refillBtn.addEventListener('click', () => topUpJokes(10));

const observer = new IntersectionObserver((entries) => {
  const [entry] = entries;
  if (entry.isIntersecting) {
    topUpJokes(8);
  }
}, { rootMargin: '1200px 0px 1200px 0px' });

observer.observe(sentinel);
topUpJokes(16);
