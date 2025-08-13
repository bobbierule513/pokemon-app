import {
  Pokemon,
  PokemonListResponse,
  AbilityDetail,
  pokemonSchema,
  pokemonListResponseSchema,
  abilityDetailSchema,
} from "@/shared/schema";

const BASE_URL = "https://pokeapi.co/api/v2";

export class PokemonAPI {
  private requestCounter = 0;

  private async fetchWithTimeout<T>(
    url: string,
    schema: any,
    timeoutMs = 10000
  ): Promise<T> {
    const requestId = ++this.requestCounter;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return schema.parse(data);
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === "AbortError") {
        // Don't propagate AbortErrors as they're expected
        return Promise.reject(new Error("Request timeout or cancelled"));
      }
      throw error;
    }
  }

  async getPokemonList(limit = 20, offset = 0): Promise<PokemonListResponse> {
    const url = `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`;
    return this.fetchWithTimeout(url, pokemonListResponseSchema);
  }

  async getPokemon(idOrName: string | number): Promise<Pokemon> {
    const url = `${BASE_URL}/pokemon/${idOrName}`;
    return this.fetchWithTimeout(url, pokemonSchema);
  }

  async getAbility(idOrName: string | number): Promise<AbilityDetail> {
    const url = `${BASE_URL}/ability/${idOrName}`;
    return this.fetchWithTimeout(url, abilityDetailSchema);
  }

  async searchPokemon(query: string, limit = 50): Promise<Pokemon[]> {
    // First get a larger list to search through
    const listResponse = await this.getPokemonList(limit, 0);

    // Filter by name match
    const matchingPokemon = listResponse.results.filter((pokemon) =>
      pokemon.name.toLowerCase().includes(query.toLowerCase())
    );

    // Fetch detailed data for matching Pokemon
    const pokemonPromises = matchingPokemon.slice(0, 20).map((item) => {
      const id = item.url.split("/").filter(Boolean).pop()!;
      return this.getPokemon(id);
    });

    return Promise.all(pokemonPromises);
  }

  extractIdFromUrl(url: string): number {
    const parts = url.split("/").filter(Boolean);
    return parseInt(parts[parts.length - 1], 10);
  }

  getImageUrl(
    pokemon: Pokemon,
    variant: "sprite" | "artwork" = "artwork"
  ): string {
    if (
      variant === "artwork" &&
      pokemon.sprites.other?.["official-artwork"]?.front_default
    ) {
      return pokemon.sprites.other["official-artwork"].front_default;
    }
    return (
      pokemon.sprites.front_default ||
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`
    );
  }

  getTypeColor(typeName: string): string {
    const typeColors: Record<string, string> = {
      fire: "from-orange-400 to-red-500",
      water: "from-blue-400 to-blue-600",
      grass: "from-green-400 to-green-600",
      electric: "from-yellow-300 to-yellow-500",
      psychic: "from-pink-400 to-purple-500",
      ice: "from-blue-200 to-blue-400",
      dragon: "from-indigo-400 to-purple-600",
      dark: "from-gray-700 to-gray-900",
      fairy: "from-pink-300 to-pink-500",
      fighting: "from-red-600 to-red-800",
      poison: "from-purple-400 to-purple-600",
      ground: "from-yellow-600 to-orange-400",
      flying: "from-blue-300 to-indigo-400",
      bug: "from-green-400 to-green-600",
      rock: "from-yellow-800 to-gray-600",
      ghost: "from-purple-600 to-indigo-800",
      steel: "from-gray-400 to-gray-600",
      normal: "from-gray-300 to-gray-500",
    };
    return typeColors[typeName] || "from-gray-300 to-gray-500";
  }

  getTypeEmoji(typeName: string): string {
    const typeEmojis: Record<string, string> = {
      fire: "🔥",
      water: "💧",
      grass: "🌿",
      electric: "⚡",
      psychic: "🔮",
      ice: "❄️",
      dragon: "🐉",
      dark: "🌙",
      fairy: "✨",
      fighting: "👊",
      poison: "☠️",
      ground: "🌍",
      flying: "🪶",
      bug: "🐛",
      rock: "🪨",
      ghost: "👻",
      steel: "⚔️",
      normal: "⚪",
    };
    return typeEmojis[typeName] || "⚪";
  }
}

export const pokemonAPI = new PokemonAPI();
