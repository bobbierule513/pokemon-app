import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, X, Heart } from "lucide-react";
import type { PokemonFilters } from "@/shared/schema";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

interface SearchFiltersProps {
  filters: PokemonFilters;
  onFiltersChange: (filters: PokemonFilters) => void;
  resultCount?: number;
}

export function SearchFilters({
  filters,
  onFiltersChange,
  resultCount,
}: SearchFiltersProps) {
  const [localSearch, setLocalSearch] = useState(
    filters.search === "favorites" ? "" : filters.search || ""
  );
  const debouncedSearch = useDebouncedValue(localSearch, 400);

  // Update filters when debounced search changes (but not for favorites mode)
  useEffect(() => {
    if (filters.search !== "favorites" && debouncedSearch !== filters.search) {
      onFiltersChange({ ...filters, search: debouncedSearch, page: 1 });
    }
  }, [debouncedSearch, filters, onFiltersChange]);

  // Reset local search when switching away from favorites
  useEffect(() => {
    if (filters.search !== "favorites") {
      setLocalSearch(filters.search || "");
    }
  }, [filters.search]);

  const handleTypeChange = (type: string) => {
    onFiltersChange({
      ...filters,
      type: type === "all" ? undefined : type,
      page: 1,
    });
  };

  const handleGenerationChange = (generation: string) => {
    onFiltersChange({
      ...filters,
      generation: generation === "all" ? undefined : generation,
      page: 1,
    });
  };

  const handleSortChange = (sortBy: string) => {
    onFiltersChange({ ...filters, sortBy: sortBy as PokemonFilters["sortBy"] });
  };

  const clearFilters = () => {
    setLocalSearch("");
    onFiltersChange({ page: 1 });
  };

  const activeFilters = [
    ...(filters.type
      ? [{ key: "type", label: `${filters.type} type`, value: filters.type }]
      : []),
    ...(filters.generation
      ? [
          {
            key: "generation",
            label: `Generation ${filters.generation}`,
            value: filters.generation,
          },
        ]
      : []),
  ];

  const removeFilter = (key: string) => {
    const newFilters = { ...filters };
    if (key === "type") {
      delete newFilters.type;
    } else if (key === "generation") {
      delete newFilters.generation;
    }
    onFiltersChange({ ...newFilters, page: 1 });
  };

  return (
    <section className="bg-white/95 backdrop-blur-md shadow-lg border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <Input
              type="text"
              placeholder="Search Pokemon... (e.g., Pikachu)"
              className="pl-12 pr-4 py-3 text-base focus:ring-2 focus:ring-primary focus:border-primary rounded-xl border-border/50"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </div>

          {/* Filters and Sort */}
          <div className="flex flex-wrap gap-4">
            <Button
              variant={filters.search === "favorites" ? "default" : "outline"}
              onClick={() => {
                const newSearch =
                  filters.search === "favorites" ? undefined : "favorites";
                if (newSearch === "favorites") {
                  setLocalSearch(""); // Clear search input when entering favorites mode
                }
                onFiltersChange({
                  ...filters,
                  search: newSearch,
                  page: 1,
                });
              }}
              className={
                filters.search === "favorites"
                  ? "bg-gradient-primary hover:opacity-90 text-white shadow-lg px-6 py-2.5"
                  : "hover:bg-accent shadow-sm px-6 py-2.5"
              }
            >
              <Heart
                className={`h-5 w-5 mr-2 ${
                  filters.search === "favorites" ? "fill-white" : ""
                }`}
              />
              Favorites
            </Button>

            <Select
              value={filters.type || "all"}
              onValueChange={handleTypeChange}
            >
              <SelectTrigger className="w-[160px] focus:ring-primary rounded-xl border-border/50">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="fire">🔥 Fire</SelectItem>
                <SelectItem value="water">💧 Water</SelectItem>
                <SelectItem value="grass">🌿 Grass</SelectItem>
                <SelectItem value="electric">⚡ Electric</SelectItem>
                <SelectItem value="psychic">🔮 Psychic</SelectItem>
                <SelectItem value="ice">❄️ Ice</SelectItem>
                <SelectItem value="dragon">🐉 Dragon</SelectItem>
                <SelectItem value="dark">🌙 Dark</SelectItem>
                <SelectItem value="fairy">✨ Fairy</SelectItem>
                <SelectItem value="fighting">👊 Fighting</SelectItem>
                <SelectItem value="poison">☠️ Poison</SelectItem>
                <SelectItem value="ground">🌍 Ground</SelectItem>
                <SelectItem value="flying">🪶 Flying</SelectItem>
                <SelectItem value="bug">🐛 Bug</SelectItem>
                <SelectItem value="rock">🪨 Rock</SelectItem>
                <SelectItem value="ghost">👻 Ghost</SelectItem>
                <SelectItem value="steel">⚔️ Steel</SelectItem>
                <SelectItem value="normal">⚪ Normal</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.generation || "all"}
              onValueChange={handleGenerationChange}
            >
              <SelectTrigger className="w-[180px] focus:ring-primary rounded-xl border-border/50">
                <SelectValue placeholder="All Generations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Generations</SelectItem>
                <SelectItem value="1">Generation I</SelectItem>
                <SelectItem value="2">Generation II</SelectItem>
                <SelectItem value="3">Generation III</SelectItem>
                <SelectItem value="4">Generation IV</SelectItem>
                <SelectItem value="5">Generation V</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.sortBy || "id"}
              onValueChange={handleSortChange}
            >
              <SelectTrigger className="w-[160px] focus:ring-primary rounded-xl border-border/50">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="id">Sort by ID</SelectItem>
                <SelectItem value="name">Sort by Name</SelectItem>
                <SelectItem value="height">Sort by Height</SelectItem>
                <SelectItem value="weight">Sort by Weight</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={clearFilters}
              className="hover:bg-accent shadow-sm px-6 py-2.5"
            >
              <X className="h-5 w-5 mr-2" />
              Clear
            </Button>
          </div>
        </div>

        {/* Active Filters Display */}
        {activeFilters.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {activeFilters.map((filter) => (
              <Badge
                key={filter.key}
                variant="secondary"
                className="bg-gradient-primary text-white hover:opacity-90 px-4 py-2 rounded-xl shadow-sm"
              >
                {filter.label}
                <button
                  className="ml-2 hover:bg-white/20 rounded-full p-0.5"
                  onClick={() => removeFilter(filter.key)}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {/* Results count */}
        {typeof resultCount === "number" && (
          <div className="mt-6 text-base font-medium text-muted-foreground">
            {resultCount === 0
              ? "No Pokemon found"
              : `${resultCount} Pokemon found`}
          </div>
        )}
      </div>
    </section>
  );
}
