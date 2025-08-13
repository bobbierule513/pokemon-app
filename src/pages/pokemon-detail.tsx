import { useParams, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DetailLoadingSkeleton } from '@/components/loading-skeleton';
import { usePokemon, usePokemonAbilities } from '@/hooks/use-pokemon';
import { useFavorites } from '@/hooks/use-favorites';
import { pokemonAPI } from '@/lib/pokemon-api';
import { cn } from '@/lib/utils';
import { 
  ArrowLeft, 
  Heart, 
  Share2, 
  AlertCircle, 
  RefreshCw,
  Database 
} from 'lucide-react';

export default function PokemonDetail() {
  const params = useParams();
  const pokemonId = params.id as string;
  
  const { data: pokemon, isLoading, error, refetch } = usePokemon(pokemonId);
  const { toggleFavorite, isFavorite } = useFavorites();
  
  const abilityQueries = usePokemonAbilities(pokemon);
  const abilitiesLoading = abilityQueries.some(q => q.isLoading);
  
  const isFav = pokemon ? isFavorite(pokemon.id) : false;

  const handleFavoriteToggle = () => {
    if (!pokemon) return;
    
    toggleFavorite({
      id: pokemon.id,
      name: pokemon.name,
      image: pokemonAPI.getImageUrl(pokemon, 'artwork'),
    });
  };

  const handleShare = async () => {
    if (!pokemon) return;
    
    const url = window.location.href;
    const text = `Check out ${pokemon.name} on Pokemon Explorer!`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: pokemon.name, text, url });
      } catch (err) {
        // Fallback to clipboard
        navigator.clipboard.writeText(url);
      }
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Pokemon List
              </Button>
            </Link>
          </div>
          
          <Card className="border-red-200">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Pokemon not found
              </h3>
              <p className="text-gray-600 mb-6">
                {error.message || 'The Pokemon you are looking for could not be found.'}
              </p>
              <Button onClick={() => refetch()} className="bg-pokeball-red hover:bg-red-700">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading || !pokemon) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Pokemon List
              </Button>
            </Link>
          </div>
          
          <Card>
            <CardContent className="p-6">
              <DetailLoadingSkeleton />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const primaryType = pokemon.types[0]?.type.name || 'normal';
  const typeGradient = pokemonAPI.getTypeColor(primaryType);
  const imageUrl = pokemonAPI.getImageUrl(pokemon, 'artwork');

  const getStatColor = (statName: string) => {
    const colors = {
      hp: 'bg-green-500',
      attack: 'bg-red-500', 
      defense: 'bg-blue-500',
      'special-attack': 'bg-purple-500',
      'special-defense': 'bg-yellow-500',
      speed: 'bg-pink-500',
    };
    return colors[statName as keyof typeof colors] || 'bg-gray-500';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to List
              </Button>
            </Link>
            
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-pokeball-red to-pokeball-blue rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  #{pokemon.id.toString().padStart(3, '0')}
                </span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 capitalize">
                  {pokemon.name}
                </h1>
                <p className="text-sm text-gray-600">
                  {pokemon.types.map(t => t.type.name).join(' / ')} type Pokemon
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant={isFav ? "default" : "outline"}
                onClick={handleFavoriteToggle}
                className={isFav ? "bg-pokeball-red hover:bg-red-700" : ""}
              >
                <Heart className={cn("h-4 w-4 mr-2", isFav && "fill-white")} />
                {isFav ? 'Favorited' : 'Add to Favorites'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Pokemon Image */}
                <div className="relative">
                  <div className={cn(
                    "h-64 bg-gradient-to-br rounded-xl flex items-center justify-center relative",
                    typeGradient
                  )}>
                    <img
                      src={imageUrl}
                      alt={`${pokemon.name} official artwork`}
                      className="w-48 h-48 object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = pokemon.sprites.front_default || 
                          `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;
                      }}
                    />
                  </div>
                </div>

                {/* Types */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Type</h3>
                  <div className="flex flex-wrap gap-2">
                    {pokemon.types.map((type) => (
                      <Badge
                        key={type.type.name}
                        className={cn(
                          "text-sm font-medium capitalize px-3 py-2",
                          type.type.name === 'fire' && "bg-orange-100 text-orange-800",
                          type.type.name === 'water' && "bg-blue-100 text-blue-800",
                          type.type.name === 'grass' && "bg-green-100 text-green-800",
                          type.type.name === 'electric' && "bg-yellow-100 text-yellow-800",
                          type.type.name === 'psychic' && "bg-pink-100 text-pink-800",
                          type.type.name === 'ice' && "bg-blue-50 text-blue-700",
                          type.type.name === 'dragon' && "bg-indigo-100 text-indigo-800",
                          type.type.name === 'dark' && "bg-gray-800 text-gray-100",
                          type.type.name === 'fairy' && "bg-pink-100 text-pink-800",
                          type.type.name === 'fighting' && "bg-red-100 text-red-800",
                          type.type.name === 'poison' && "bg-purple-100 text-purple-800",
                          type.type.name === 'ground' && "bg-yellow-100 text-yellow-800",
                          type.type.name === 'flying' && "bg-blue-100 text-blue-800",
                          type.type.name === 'bug' && "bg-green-100 text-green-800",
                          type.type.name === 'rock' && "bg-yellow-700 text-yellow-100",
                          type.type.name === 'ghost' && "bg-purple-100 text-purple-800",
                          type.type.name === 'steel' && "bg-gray-100 text-gray-800",
                          type.type.name === 'normal' && "bg-gray-100 text-gray-800"
                        )}
                      >
                        {pokemonAPI.getTypeEmoji(type.type.name)} {type.type.name}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Physical Stats */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Physical Stats</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600 mb-1">Height</div>
                      <div className="text-2xl font-bold text-gray-900">
                        {(pokemon.height / 10).toFixed(1)}m
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600 mb-1">Weight</div>
                      <div className="text-2xl font-bold text-gray-900">
                        {(pokemon.weight / 10).toFixed(1)}kg
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Battle Stats */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Battle Stats</h3>
                  <div className="space-y-4">
                    {pokemon.stats.map((stat) => (
                      <div key={stat.stat.name}>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-600 capitalize font-medium">
                            {stat.stat.name.replace('-', ' ')}
                          </span>
                          <span className="font-bold text-gray-900">
                            {stat.base_stat}
                          </span>
                        </div>
                        <Progress 
                          value={(stat.base_stat / 255) * 100} 
                          className="h-2"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Abilities */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Abilities</h3>
                  <div className="space-y-3">
                    {pokemon.abilities.map((ability, index) => {
                      const abilityData = abilityQueries[index]?.data;
                      const englishEffect = abilityData?.effect_entries.find(
                        entry => entry.language.name === 'en'
                      );
                      
                      return (
                        <div key={ability.ability.name} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-medium text-gray-900 capitalize">
                              {ability.ability.name.replace('-', ' ')}
                            </div>
                            {ability.is_hidden && (
                              <Badge variant="secondary" className="text-xs">
                                Hidden Ability
                              </Badge>
                            )}
                          </div>
                          {abilitiesLoading && !abilityData ? (
                            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                          ) : englishEffect ? (
                            <div className="text-sm text-gray-600">
                              {englishEffect.effect}
                            </div>
                          ) : (
                            <div className="text-sm text-gray-500 italic">
                              Ability description not available
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Base Experience */}
                {pokemon.base_experience && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Base Experience</h3>
                    <div className="bg-gradient-to-r from-pokeball-red to-pokeball-blue rounded-lg p-4 text-white">
                      <div className="text-2xl font-bold">
                        {pokemon.base_experience} XP
                      </div>
                      <div className="text-sm opacity-90">
                        Gained when defeated in battle
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
