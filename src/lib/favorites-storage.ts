import { FavoritePokemon } from "@/shared/schema";

const FAVORITES_KEY = "pokemon-favorites";

export class FavoritesStorage {
  getFavorites(): FavoritePokemon[] {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error("Error loading favorites:", error);
      return [];
    }
  }

  addFavorite(pokemon: FavoritePokemon): void {
    try {
      const favorites = this.getFavorites();
      const exists = favorites.some((fav) => fav.id === pokemon.id);

      if (!exists) {
        const updated = [...favorites, pokemon];
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      }
    } catch (error) {
      console.error("Error adding favorite:", error);
    }
  }

  removeFavorite(pokemonId: number): void {
    try {
      const favorites = this.getFavorites();
      const updated = favorites.filter((fav) => fav.id !== pokemonId);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error removing favorite:", error);
    }
  }

  isFavorite(pokemonId: number): boolean {
    const favorites = this.getFavorites();
    return favorites.some((fav) => fav.id === pokemonId);
  }

  toggleFavorite(pokemon: FavoritePokemon): boolean {
    const isFav = this.isFavorite(pokemon.id);

    if (isFav) {
      this.removeFavorite(pokemon.id);
      return false;
    } else {
      this.addFavorite(pokemon);
      return true;
    }
  }
}

export const favoritesStorage = new FavoritesStorage();
