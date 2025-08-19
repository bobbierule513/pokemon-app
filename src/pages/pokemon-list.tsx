import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PokemonCard } from "@/components/pokemon-card";
import { SearchFilters } from "@/components/search-filters";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import {
  usePokemonList,
  usePokemonSearch,
  useFilteredPokemon,
  useFavoritePokemon,
} from "@/hooks/use-pokemon";
import { useFavorites } from "@/hooks/use-favorites";
import type { PokemonFilters, Pokemon } from "@/shared/schema";
import {
  Database,
  Heart,
  AlertCircle,
  RefreshCw,
  Grid3X3,
  List,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Footer } from "@/components/footer";

export default function PokemonList() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { favorites } = useFavorites();
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);

  // Parse URL params to get filters
  const [filters, setFilters] = useState<PokemonFilters>(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      search: params.get("q") || undefined,
      type: params.get("type") || undefined,
      generation: params.get("generation") || undefined,
      sortBy: (params.get("sort") as PokemonFilters["sortBy"]) || "id",
      page: parseInt(params.get("page") || "1", 10),
    };
  });

  // Update URL when filters change (excluding page for infinite scroll)
  useEffect(() => {
    const params = new URLSearchParams();

    if (filters.search) params.set("q", filters.search);
    if (filters.type) params.set("type", filters.type);
    if (filters.generation) params.set("generation", filters.generation);
    if (filters.sortBy && filters.sortBy !== "id")
      params.set("sort", filters.sortBy);

    const newUrl = params.toString() ? `?${params.toString()}` : "";
    const currentUrl = window.location.search;

    if (newUrl !== currentUrl) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${newUrl}`
      );
    }
  }, [filters.search, filters.type, filters.generation, filters.sortBy]);

  // Fetch data based on filters
  const searchQuery = filters.search;
  const {
    data: searchResults,
    isLoading: isSearching,
    error: searchError,
    refetch: refetchSearch,
  } = usePokemonSearch(searchQuery || "");

  const {
    data: pokemonListData,
    isLoading: isLoadingList,
    error: listError,
    refetch: refetchList,
  } = usePokemonList(filters);

  // Accumulate Pokemon data for infinite scroll
  const [accumulatedPokemon, setAccumulatedPokemon] = useState<Pokemon[]>([]);

  // Update accumulated Pokemon when new data arrives
  useEffect(() => {
    if (pokemonListData?.detailedResults) {
      if (filters.page === 1) {
        // Reset on first page
        setAccumulatedPokemon(pokemonListData.detailedResults);
      } else {
        // Append new results
        setAccumulatedPokemon((prev) => [
          ...prev,
          ...pokemonListData.detailedResults,
        ]);
      }
    }
  }, [pokemonListData?.detailedResults, filters.page]);

  // Reset accumulated Pokemon when filters change
  useEffect(() => {
    if (
      filters.search ||
      filters.type ||
      filters.generation ||
      filters.sortBy !== "id"
    ) {
      setAccumulatedPokemon([]);
    }
  }, [filters.search, filters.type, filters.generation, filters.sortBy]);

  // Determine which data to use
  const showFavoritesOnly = filters.search === "favorites";
  const isSearchMode = !!(
    searchQuery &&
    searchQuery.length > 2 &&
    !showFavoritesOnly
  );

  // Fetch favorite Pokemon when in favorites mode
  const favoriteIds = favorites.map((f) => f.id);
  const favoriteQueries = useFavoritePokemon(
    showFavoritesOnly ? favoriteIds : []
  );
  const favoritePokemon = favoriteQueries
    .map((q) => q.data)
    .filter(Boolean) as Pokemon[];
  const isFavoritesLoading =
    showFavoritesOnly && favoriteQueries.some((q) => q.isLoading);
  const favoritesError =
    showFavoritesOnly && favoriteQueries.find((q) => q.error)?.error;

  const rawPokemonList = isSearchMode ? searchResults : accumulatedPokemon;
  const isLoading = isSearchMode
    ? isSearching
    : showFavoritesOnly
    ? isFavoritesLoading
    : isLoadingList;
  const error = isSearchMode
    ? searchError
    : showFavoritesOnly
    ? favoritesError
    : listError;
  const refetch = isSearchMode ? refetchSearch : refetchList;

  // Apply additional filters - always call hooks in the same order
  const filteredPokemon = useFilteredPokemon(rawPokemonList, filters);
  const filteredFavorites = useFilteredPokemon(favoritePokemon, {
    ...filters,
    search: undefined,
  });

  const handleFiltersChange = (newFilters: PokemonFilters) => {
    // Reset to page 1 when filters change (except for page changes)
    if (newFilters.page === undefined) {
      newFilters.page = 1;
    }
    setFilters(newFilters);
  };

  // Infinite scroll callback
  const loadMore = useCallback(() => {
    if (!isSearchMode && !showFavoritesOnly && pokemonListData) {
      const nextPage = (filters.page || 1) + 1;
      const totalPages = Math.ceil(pokemonListData.count / 20);

      if (nextPage <= totalPages) {
        handleFiltersChange({ ...filters, page: nextPage });
      }
    }
  }, [filters, isSearchMode, showFavoritesOnly, pokemonListData]);

  // Set up intersection observer for infinite scroll
  useEffect(() => {
    if (loadingRef.current) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && !isLoading) {
            loadMore();
          }
        },
        { threshold: 0.1 }
      );

      observerRef.current.observe(loadingRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadMore, isLoading]);

  // Handle favorites-only display
  const displayedPokemon = showFavoritesOnly
    ? filteredFavorites
    : filteredPokemon;

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
        <Header favoritesCount={favorites.length} />
        <SearchFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          resultCount={0}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-destructive/20 bg-white/90 backdrop-blur-md shadow-lg">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Oops! Something went wrong
              </h3>
              <p className="text-muted-foreground mb-6">
                {error.message ||
                  "Failed to load Pokemon data. Please check your connection and try again."}
              </p>
              <Button
                onClick={() => refetch()}
                className="bg-gradient-primary hover:opacity-90 text-white"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Header favoritesCount={favorites.length} />
      <SearchFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        resultCount={displayedPokemon.length}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-gradient">
              {showFavoritesOnly ? (
                <>
                  <Heart className="h-6 w-6 inline mr-2 text-destructive" />
                  My Favorites ({displayedPokemon.length})
                </>
              ) : (
                <>{displayedPokemon.length} Pokemon Found</>
              )}
            </h2>
            {!isSearchMode && pokemonListData && (
              <div className="hidden sm:block text-sm text-muted-foreground">
                Showing {accumulatedPokemon.length} of{" "}
                {pokemonListData.count.toLocaleString()} Pokemon
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className={
                viewMode === "grid"
                  ? "bg-gradient-primary hover:opacity-90 text-white shadow-lg"
                  : "hover:bg-accent shadow-sm"
              }
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
              className={
                viewMode === "list"
                  ? "bg-gradient-primary hover:opacity-90 text-white shadow-lg"
                  : "hover:bg-accent shadow-sm"
              }
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && <LoadingSkeleton />}

        {/* Empty State */}
        {!isLoading && displayedPokemon.length === 0 && (
          <Card className="bg-white/90 backdrop-blur-md shadow-lg">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {showFavoritesOnly ? "No favorites yet" : "No Pokemon Found"}
              </h3>
              <p className="text-muted-foreground mb-6">
                {showFavoritesOnly
                  ? "Start exploring and add Pokemon to your favorites!"
                  : "Try adjusting your search criteria or clearing your filters to see more results."}
              </p>
              {!showFavoritesOnly && (
                <Button
                  onClick={() => {
                    setAccumulatedPokemon([]);
                    handleFiltersChange({ page: 1 });
                  }}
                  className="bg-gradient-secondary hover:opacity-90 text-white"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Clear All Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Pokemon Grid */}
        {!isLoading && displayedPokemon.length > 0 && (
          <>
            <div
              className={cn(
                "grid gap-6 mb-8",
                viewMode === "grid"
                  ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                  : "grid-cols-1 md:grid-cols-2 gap-4"
              )}
            >
              {displayedPokemon.map((pokemon) => (
                <PokemonCard key={pokemon.id} pokemon={pokemon} />
              ))}
            </div>

            {/* Infinite Scroll Loading Indicator */}
            {!isSearchMode && !showFavoritesOnly && pokemonListData && (
              <div
                ref={loadingRef}
                className="flex justify-center items-center py-8"
              >
                {isLoadingList && (
                  <div className="flex items-center space-x-2 text-muted-foreground">
                    <RefreshCw className="h-5 w-5 animate-spin" />
                    <span>Loading more Pokemon...</span>
                  </div>
                )}
                {!isLoadingList &&
                  accumulatedPokemon.length < pokemonListData.count && (
                    <div className="text-muted-foreground text-sm">
                      Scroll down to load more Pokemon
                    </div>
                  )}
                {!isLoadingList &&
                  accumulatedPokemon.length >= pokemonListData.count && (
                    <div className="text-muted-foreground text-sm">
                      You've reached the end! All Pokemon loaded.
                    </div>
                  )}
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

function Header({ favoritesCount }: { favoritesCount: number }) {
  return (
    <header className="bg-white/95 backdrop-blur-md shadow-lg border-b border-border/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center space-x-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Database className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gradient">
                  Pokemon Explorer
                </h1>
                <p className="text-sm text-muted-foreground font-medium">
                  Resource Explorer
                </p>
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="text-muted-foreground hover:text-primary transition-colors duration-200 font-semibold text-base flex items-center px-4 py-2 rounded-lg hover:bg-accent/50"
            >
              <Grid3X3 className="inline h-5 w-5 mr-2" />
              All Pokemon
            </Link>
            <Link
              href="/?q=favorites"
              className="text-muted-foreground hover:text-primary transition-colors duration-200 font-semibold text-base flex items-center px-4 py-2 rounded-lg hover:bg-accent/50"
            >
              <Heart className="h-5 w-5 mr-2" />
              Favorites
              {favoritesCount > 0 && (
                <span className="bg-gradient-primary text-white text-xs px-2.5 py-1 rounded-full ml-2 shadow-sm font-bold">
                  {favoritesCount}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
