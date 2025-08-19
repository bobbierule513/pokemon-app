import type { Pokemon } from "@/shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart } from "lucide-react";
import { pokemonAPI } from "@/lib/pokemon-api";
import { useFavorites } from "@/hooks/use-favorites";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

interface PokemonCardProps {
  pokemon: Pokemon;
}

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const isFav = isFavorite(pokemon.id);

  const primaryType = pokemon.types[0]?.type.name || "normal";
  const typeGradient = pokemonAPI.getTypeColor(primaryType);
  const imageUrl = pokemonAPI.getImageUrl(pokemon, "artwork");

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite({
      id: pokemon.id,
      name: pokemon.name,
      image: imageUrl,
    });
  };

  return (
    <Link href={`/pokemon/${pokemon.id}`}>
      <Card className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-2 border-border/50 bg-white/90 backdrop-blur-md overflow-hidden hover:border-primary/30 hover:bg-white/95">
        <div className="relative">
          {/* Pokemon Image with Type Background */}
          <div
            className={cn(
              "h-48 bg-gradient-to-br flex items-center justify-center relative overflow-hidden",
              typeGradient
            )}
          >
            <img
              src={imageUrl}
              alt={`${pokemon.name} - ${pokemon.types
                .map((t) => t.type.name)
                .join("/")} type Pokemon`}
              className="w-32 h-32 object-contain group-hover:scale-110 transition-transform duration-300"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src =
                  pokemon.sprites.front_default ||
                  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;
              }}
            />
            <Button
              size="sm"
              variant="ghost"
              className={cn(
                "absolute top-3 right-3 w-8 h-8 rounded-full p-0 hover:bg-white/30 transition-colors duration-200",
                isFav ? "bg-gradient-primary hover:opacity-90" : "bg-white/20"
              )}
              onClick={handleFavoriteClick}
            >
              <Heart
                className={cn(
                  "h-4 w-4 text-white transition-all duration-200",
                  isFav ? "fill-white" : "opacity-70 hover:opacity-100"
                )}
              />
            </Button>
          </div>

          {/* Pokemon ID Badge */}
          <div className="absolute -bottom-4 left-4">
            <div className="bg-white/95 backdrop-blur-sm rounded-xl px-3 py-1.5 shadow-lg border border-border/50 text-sm font-bold text-primary">
              #{pokemon.id.toString().padStart(3, "0")}
            </div>
          </div>
        </div>

        <CardContent className="p-5 pt-7">
          <h3 className="font-bold text-lg text-foreground mb-2 group-hover:text-primary transition-colors duration-200 capitalize">
            {pokemon.name}
          </h3>

          {/* Type Badges */}
          <div className="flex flex-wrap gap-2 mb-4">
            {pokemon.types.map((type) => (
              <Badge
                key={type.type.name}
                variant="secondary"
                className={cn(
                  "text-xs font-semibold capitalize px-3 py-1.5 shadow-sm",
                  type.type.name === "fire" && "bg-orange-100 text-orange-800",
                  type.type.name === "water" && "bg-blue-100 text-blue-800",
                  type.type.name === "grass" && "bg-green-100 text-green-800",
                  type.type.name === "electric" &&
                    "bg-yellow-100 text-yellow-800",
                  type.type.name === "psychic" && "bg-pink-100 text-pink-800",
                  type.type.name === "ice" && "bg-blue-50 text-blue-700",
                  type.type.name === "dragon" &&
                    "bg-indigo-100 text-indigo-800",
                  type.type.name === "dark" && "bg-gray-800 text-gray-100",
                  type.type.name === "fairy" && "bg-pink-100 text-pink-800",
                  type.type.name === "fighting" && "bg-red-100 text-red-800",
                  type.type.name === "poison" &&
                    "bg-purple-100 text-purple-800",
                  type.type.name === "ground" &&
                    "bg-yellow-100 text-yellow-800",
                  type.type.name === "flying" && "bg-blue-100 text-blue-800",
                  type.type.name === "bug" && "bg-green-100 text-green-800",
                  type.type.name === "rock" && "bg-yellow-700 text-yellow-100",
                  type.type.name === "ghost" && "bg-purple-100 text-purple-800",
                  type.type.name === "steel" && "bg-gray-100 text-gray-800",
                  type.type.name === "normal" && "bg-gray-100 text-gray-800"
                )}
              >
                {pokemonAPI.getTypeEmoji(type.type.name)} {type.type.name}
              </Badge>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
            <div>
              <span className="font-medium">Height:</span>{" "}
              <span>{(pokemon.height / 10).toFixed(1)}m</span>
            </div>
            <div>
              <span className="font-medium">Weight:</span>{" "}
              <span>{(pokemon.weight / 10).toFixed(1)}kg</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
