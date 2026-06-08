// Pokemon - Integración con PokeAPI
const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

async function searchPokemon(query) {
    const container = document.getElementById('pokemonContainer');
    container.innerHTML = '<p style="text-align: center; padding: 2rem;">Buscando...</p>';

    try {
        const searchTerm = query.toLowerCase().trim();
        const response = await fetch(`${POKEAPI_BASE}/pokemon/${searchTerm}`);

        if (!response.ok) {
            throw new Error('Pokémon no encontrado');
        }

        const pokemon = await response.json();
        displayPokemon(pokemon);
    } catch (error) {
        container.innerHTML = `<div class="pokemon-card-placeholder"><p style="color: #ff6b6b;">Error: ${error.message}</p></div>`;
    }
}

async function getRandomPokemon() {
    const randomId = Math.floor(Math.random() * 1025) + 1;
    await searchPokemon(randomId.toString());
}

function displayPokemon(pokemon) {
    const container = document.getElementById('pokemonContainer');

    const types = pokemon.types.map(t => t.type.name).join(', ');
    const abilities = pokemon.abilities
        .map(a => a.ability.name)
        .join(', ');

    const stats = pokemon.stats
        .map(s => `${s.stat.name}: ${s.base_stat}`)
        .join('<br>');

    const card = document.createElement('div');
    card.className = 'pokemon-card';
    card.innerHTML = `
        <h2>#${pokemon.id} - ${pokemon.name}</h2>
        <img src="${pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}" 
             alt="${pokemon.name}" onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png'">
        
        <div class="pokemon-card-info">
            <p><strong>Tipos:</strong> ${types}</p>
            <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
            <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
            <p><strong>Habilidades:</strong> ${abilities}</p>
            <p><strong>Experiencia Base:</strong> ${pokemon.base_experience}</p>
            <p><strong>Stats:</strong><br>${stats}</p>
        </div>
    `;

    container.innerHTML = '';
    container.appendChild(card);
}

// Event Listeners para Pokemon
document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('searchBtn');
    const randomBtn = document.getElementById('randomBtn');
    const pokemonInput = document.getElementById('pokemonInput');

    searchBtn.addEventListener('click', () => {
        const query = pokemonInput.value;
        if (query) {
            searchPokemon(query);
        }
    });

    randomBtn.addEventListener('click', () => {
        getRandomPokemon();
    });

    pokemonInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = pokemonInput.value;
            if (query) {
                searchPokemon(query);
            }
        }
    });

    // Cargar un Pokémon aleatorio al iniciar
    getRandomPokemon();
});
