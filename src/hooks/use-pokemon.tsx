import { useQuery, useQueries } from "@tanstack/react-query";
import type { Pokemon, PokemonFilters } from "@/shared/schema";
import { pokemonAPI } from "@/lib/pokemon-api";
import { useMemo } from "react";

export function usePokemonList(filters: PokemonFilters) {
  const limit = 20;
  const offset = ((filters.page || 1) - 1) * limit;

  return useQuery({
    queryKey: ["pokemon", "list", limit, offset],
    queryFn: async () => {
      const response = await pokemonAPI.getPokemonList(limit, offset);

      // Fetch detailed data for each Pokemon
      const detailPromises = response.results.map((item) => {
        const id = pokemonAPI.extractIdFromUrl(item.url);
        return pokemonAPI.getPokemon(id);
      });

      const detailedPokemon = await Promise.all(detailPromises);

      return {
        ...response,
        detailedResults: detailedPokemon,
        page: filters.page || 1,
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function usePokemonSearch(searchQuery: string) {
  return useQuery({
    queryKey: ["pokemon", "search", searchQuery],
    queryFn: () => pokemonAPI.searchPokemon(searchQuery),
    enabled: !!searchQuery && searchQuery.length > 2,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function usePokemon(idOrName: string | number) {
  return useQuery({
    queryKey: ["pokemon", idOrName],
    queryFn: () => pokemonAPI.getPokemon(idOrName),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function usePokemonAbilities(pokemon: Pokemon | undefined) {
  return useQueries({
    queries:
      pokemon?.abilities?.map((ability) => ({
        queryKey: ["ability", ability.ability.name],
        queryFn: () => pokemonAPI.getAbility(ability.ability.name),
        staleTime: 30 * 60 * 1000, // 30 minutes
      })) || [],
  });
}

export function useFavoritePokemon(favoriteIds: number[]) {
  return useQueries({
    queries: favoriteIds.map((id) => ({
      queryKey: ["pokemon", id],
      queryFn: () => pokemonAPI.getPokemon(id),
      staleTime: 10 * 60 * 1000, // 10 minutes
      enabled: favoriteIds.length > 0,
    })),
  });
}

export function useFilteredPokemon(
  pokemonList: Pokemon[] | undefined,
  filters: PokemonFilters
) {
  return useMemo(() => {
    if (!pokemonList) return [];

    let filtered = [...pokemonList];

    // Filter by type
    if (filters.type) {
      filtered = filtered.filter((pokemon) =>
        pokemon.types.some((type) => type.type.name === filters.type)
      );
    }

    // Filter by generation (rough approximation by ID ranges)
    if (filters.generation) {
      const genRanges: Record<string, [number, number]> = {
        "1": [1, 151],
        "2": [152, 251],
        "3": [252, 386],
        "4": [387, 493],
        "5": [494, 649],
      };

      const range = genRanges[filters.generation];
      if (range) {
        filtered = filtered.filter(
          (pokemon) => pokemon.id >= range[0] && pokemon.id <= range[1]
        );
      }
    }

    // Sort
    if (filters.sortBy) {
      filtered.sort((a, b) => {
        switch (filters.sortBy) {
          case "name":
            return a.name.localeCompare(b.name);
          case "height":
            return b.height - a.height;
          case "weight":
            return b.weight - a.weight;
          case "id":
          default:
            return a.id - b.id;
        }
      });
    }

    return filtered;
  }, [pokemonList, filters]);
}
