let offset = 0;
const limit = 20;
let showingFavorites = false;
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

// Cores para os tipos
const typeColors = {
  normal: '#A8A878',
  fire: '#F08030',
  water: '#6890F0',
  electric: '#F8D030',
  grass: '#78C850',
  ice: '#98D8D8',
  fighting: '#C03028',
  poison: '#A040A0',
  ground: '#E0C068',
  flying: '#A890F0',
  psychic: '#F85888',
  bug: '#A8B820',
  rock: '#B8A038',
  ghost: '#705898',
  dragon: '#7038F8',
  dark: '#705848',
  steel: '#B8B8D0',
  fairy: '#EE99AC'
};

// Buscar Pokémon
async function fetchPokemon(url) {
  try {
    document.getElementById('loading').style.display = 'block';
    document.getElementById('error').style.display = 'none';
    document.getElementById('noResults').style.display = 'none';

    const res = await fetch(url);
    if (!res.ok) throw new Error('Erro na requisição');
    const data = await res.json();
    return data;
  } catch (err) {
    document.getElementById('error').style.display = 'block';
    return null;
  } finally {
    document.getElementById('loading').style.display = 'none';
  }
}

// Listar Pokémon
async function loadPokemonList() {
  const data = await fetchPokemon(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`);
  if (!data) return;

  const container = document.getElementById('pokemonContainer');
  container.innerHTML = '';

  if (data.results.length === 0) {
    document.getElementById('noResults').style.display = 'block';
    return;
  }

  for (const p of data.results) {
    const pokemonData = await fetchPokemon(p.url);
    if (pokemonData) {
      const card = createPokemonCard(pokemonData);
      container.appendChild(card);
    }
  }
}

// Criar card
function createPokemonCard(pokemon) {
  const card = document.createElement('div');
  card.className = 'pokemon-card';
  card.innerHTML = `
    <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}">
    <h3>#${pokemon.id} ${pokemon.name}</h3>
  `;
  card.onclick = () => openModal(pokemon);
  return card;
}

// Abrir modal com detalhes
function openModal(pokemon) {
  const modal = document.getElementById('pokemonModal');
  const modalBody = document.getElementById('modalBody');

  const types = pokemon.types.map(t => 
    `<span style="background:${typeColors[t.type.name]}; padding:4px 8px; border-radius:4px; color:white; margin:2px;">${t.type.name}</span>`
  ).join('');

  const isFavorite = favorites.includes(pokemon.name);

  modalBody.innerHTML = `
    <img src="${pokemon.sprites.front_default}" width="150">
    <h2>#${pokemon.id} ${pokemon.name}</h2>
    <p><strong>Tipo:</strong> ${types}</p>
    <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
    <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
    <button class="favorite" onclick="toggleFavorite('${pokemon.name}')">
      ${isFavorite ? 'Remover dos Favoritos' : 'Favoritar'}
    </button>
  `;

  modal.style.display = 'flex';
}

function closeModal() {
  document.getElementById('pokemonModal').style.display = 'none';
}

// Navegação
function nextPage() {
  offset += limit;
  loadPokemonList();
}

function prevPage() {
  if (offset >= limit) {
    offset -= limit;
    loadPokemonList();
  }
}

// Busca
async function searchPokemon() {
  const name = document.getElementById('searchInput').value.trim().toLowerCase();
  if (!name) return loadPokemonList();

  const data = await fetchPokemon(`https://pokeapi.co/api/v2/pokemon/${name}`);
  const container = document.getElementById('pokemonContainer');
  container.innerHTML = '';

  if (!data) {
    document.getElementById('noResults').style.display = 'block';
  } else {
    container.appendChild(createPokemonCard(data));
  }
}

// Favoritos
function toggleFavorite(name) {
  if (favorites.includes(name)) {
    favorites = favorites.filter(f => f !== name);
  } else {
    favorites.push(name);
  }
  localStorage.setItem('favorites', JSON.stringify(favorites));
  openModal(currentPokemon); // Atualiza texto do botão
}

function toggleFavorites() {
  showingFavorites = !showingFavorites;
  const btn = document.getElementById('favoritesBtn');
  btn.textContent = showingFavorites ? 'Mostrar Todos' : 'Mostrar Favoritos';

  if (showingFavorites) {
    showFavorites();
  } else {
    loadPokemonList();
  }
}

async function showFavorites() {
  const container = document.getElementById('pokemonContainer');
  container.innerHTML = '';

  if (favorites.length === 0) {
    document.getElementById('noResults').style.display = 'block';
    return;
  }

  for (const name of favorites) {
    const data = await fetchPokemon(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (data) {
      container.appendChild(createPokemonCard(data));
    }
  }
}

// Variável global para manter dados do Pokémon aberto
let currentPokemon = {};
const originalOpenModal = openModal;
openModal = (pokemon) => {
  currentPokemon = pokemon;
  originalOpenModal(pokemon);
};

// Iniciar
loadPokemonList();