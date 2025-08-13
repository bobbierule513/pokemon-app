import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { PokemonFilters } from "@/shared/schema";
import {
  Database,
  Heart,
  AlertCircle,
  RefreshCw,
  Grid3X3,
  List,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function PokemonList() {
  const [location, navigate] = useLocation();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { favorites } = useFavorites();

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

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();

    if (filters.search) params.set("q", filters.search);
    if (filters.type) params.set("type", filters.type);
    if (filters.generation) params.set("generation", filters.generation);
    if (filters.sortBy && filters.sortBy !== "id")
      params.set("sort", filters.sortBy);
    if (filters.page && filters.page > 1)
      params.set("page", filters.page.toString());

    const newUrl = params.toString() ? `?${params.toString()}` : "";
    const currentUrl = window.location.search;

    if (newUrl !== currentUrl) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${newUrl}`
      );
    }
  }, [filters]);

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

  const rawPokemonList = isSearchMode
    ? searchResults
    : pokemonListData?.detailedResults;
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
    setFilters(newFilters);
  };

  // Handle favorites-only display
  const displayedPokemon = showFavoritesOnly
    ? filteredFavorites
    : filteredPokemon;

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header favoritesCount={favorites.length} />
        <SearchFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          resultCount={0}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-red-200">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Oops! Something went wrong
              </h3>
              <p className="text-gray-600 mb-6">
                {error.message ||
                  "Failed to load Pokemon data. Please check your connection and try again."}
              </p>
              <Button
                onClick={() => refetch()}
                className="bg-pokeball-red hover:bg-red-700"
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
    <div className="min-h-screen bg-gray-50">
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
            <h2 className="text-2xl font-bold text-gray-900">
              {showFavoritesOnly ? (
                <>
                  <Heart className="h-6 w-6 inline mr-2 text-pokeball-red" />
                  My Favorites ({displayedPokemon.length})
                </>
              ) : (
                <>{displayedPokemon.length} Pokemon Found</>
              )}
            </h2>
            {!isSearchMode && pokemonListData && (
              <div className="hidden sm:block text-sm text-gray-500">
                Showing {((filters.page || 1) - 1) * 20 + 1}-
                {Math.min((filters.page || 1) * 20, pokemonListData.count)} of{" "}
                {pokemonListData.count.toLocaleString()}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className={
                viewMode === "grid" ? "bg-pokeball-red hover:bg-red-700" : ""
              }
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
              className={
                viewMode === "list" ? "bg-pokeball-red hover:bg-red-700" : ""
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
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {showFavoritesOnly ? "No favorites yet" : "No Pokemon Found"}
              </h3>
              <p className="text-gray-600 mb-6">
                {showFavoritesOnly
                  ? "Start exploring and add Pokemon to your favorites!"
                  : "Try adjusting your search criteria or clearing your filters to see more results."}
              </p>
              {!showFavoritesOnly && (
                <Button
                  onClick={() => handleFiltersChange({ page: 1 })}
                  className="bg-pokeball-blue hover:bg-blue-700"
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

            {/* Pagination */}
            {!isSearchMode && !showFavoritesOnly && pokemonListData && (
              <PaginationControls
                currentPage={filters.page || 1}
                totalCount={pokemonListData.count}
                pageSize={20}
                onPageChange={(page) =>
                  handleFiltersChange({ ...filters, page })
                }
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

function Header({ favoritesCount }: { favoritesCount: number }) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-pokeball-red to-pokeball-blue rounded-full flex items-center justify-center">
                <Database className="text-white text-lg" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Pokemon Explorer
                </h1>
                <p className="text-sm text-gray-500">Resource Explorer</p>
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className="text-gray-600 hover:text-pokeball-red transition-colors duration-200 font-medium"
            >
              <Grid3X3 className="inline h-4 w-4 mr-2" />
              All Pokemon
            </Link>
            <Link
              href="/?q=favorites"
              className="text-gray-600 hover:text-pokeball-red transition-colors duration-200 font-medium flex items-center"
            >
              <Heart className="h-4 w-4 mr-2" />
              Favorites
              {favoritesCount > 0 && (
                <span className="bg-pokeball-red text-white text-xs px-2 py-1 rounded-full ml-1">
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

function PaginationControls({
  currentPage,
  totalCount,
  pageSize,
  onPageChange,
}: {
  currentPage: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.ceil(totalCount / pageSize);

  if (totalPages <= 1) return null;

  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, currentPage + 2);

  return (
    <Card>
      <CardContent className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <Button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="bg-pokeball-red hover:bg-red-700"
          >
            Next
          </Button>
        </div>

        <div className="hidden sm:flex items-center space-x-1">
          {Array.from(
            { length: endPage - startPage + 1 },
            (_, i) => startPage + i
          ).map((page) => (
            <Button
              key={page}
              variant={page === currentPage ? "default" : "outline"}
              size="sm"
              onClick={() => onPageChange(page)}
              className={
                page === currentPage ? "bg-pokeball-red hover:bg-red-700" : ""
              }
            >
              {page}
            </Button>
          ))}

          {endPage < totalPages && (
            <>
              <span className="text-gray-400 px-2">...</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(totalPages)}
              >
                {totalPages}
              </Button>
            </>
          )}
        </div>

        <div className="text-sm text-gray-500">
          Page {currentPage} of {totalPages}
        </div>
      </CardContent>
    </Card>
  );
}
