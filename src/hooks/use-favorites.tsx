import { useState, useEffect, useCallback } from "react";
import { FavoritePokemon } from "@/shared/schema";
import { favoritesStorage } from "@/lib/favorites-storage";
import { useToast } from "@/hooks/use-toast";

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoritePokemon[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setFavorites(favoritesStorage.getFavorites());
  }, []);

  const addFavorite = useCallback(
    (pokemon: FavoritePokemon) => {
      favoritesStorage.addFavorite(pokemon);
      setFavorites(favoritesStorage.getFavorites());
      toast({
        title: "Added to favorites!",
        description: `${pokemon.name} has been added to your favorites.`,
      });
    },
    [toast]
  );

  const removeFavorite = useCallback(
    (pokemonId: number) => {
      const pokemon = favorites.find((f) => f.id === pokemonId);
      favoritesStorage.removeFavorite(pokemonId);
      setFavorites(favoritesStorage.getFavorites());
      if (pokemon) {
        toast({
          title: "Removed from favorites",
          description: `${pokemon.name} has been removed from your favorites.`,
          variant: "destructive",
        });
      }
    },
    [favorites, toast]
  );

  const toggleFavorite = useCallback(
    (pokemon: FavoritePokemon) => {
      const isAdded = favoritesStorage.toggleFavorite(pokemon);
      setFavorites(favoritesStorage.getFavorites());

      toast({
        title: isAdded ? "Added to favorites!" : "Removed from favorites",
        description: `${pokemon.name} has been ${
          isAdded ? "added to" : "removed from"
        } your favorites.`,
        variant: isAdded ? "default" : "destructive",
      });
    },
    [toast]
  );

  const isFavorite = useCallback((pokemonId: number) => {
    return favoritesStorage.isFavorite(pokemonId);
  }, []);

  return {
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
  };
}
