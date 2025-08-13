import { z } from "zod";

// Pokemon API response schemas
export const pokemonTypeSchema = z.object({
  slot: z.number(),
  type: z.object({
    name: z.string(),
    url: z.string(),
  }),
});

export const pokemonStatSchema = z.object({
  base_stat: z.number(),
  effort: z.number(),
  stat: z.object({
    name: z.string(),
    url: z.string(),
  }),
});

export const pokemonAbilitySchema = z.object({
  is_hidden: z.boolean(),
  slot: z.number(),
  ability: z.object({
    name: z.string(),
    url: z.string(),
  }),
});

export const pokemonSpriteSchema = z.object({
  front_default: z.string().nullable(),
  front_shiny: z.string().nullable(),
  other: z
    .object({
      "official-artwork": z.object({
        front_default: z.string().nullable(),
      }),
    })
    .optional(),
});

export const pokemonSchema = z.object({
  id: z.number(),
  name: z.string(),
  height: z.number(),
  weight: z.number(),
  base_experience: z.number().nullable(),
  types: z.array(pokemonTypeSchema),
  stats: z.array(pokemonStatSchema),
  abilities: z.array(pokemonAbilitySchema),
  sprites: pokemonSpriteSchema,
});

export const pokemonListItemSchema = z.object({
  name: z.string(),
  url: z.string(),
});

export const pokemonListResponseSchema = z.object({
  count: z.number(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(pokemonListItemSchema),
});

export const abilityDetailSchema = z.object({
  id: z.number(),
  name: z.string(),
  effect_entries: z.array(
    z.object({
      effect: z.string(),
      language: z.object({
        name: z.string(),
      }),
    })
  ),
});

// Derived types
export type Pokemon = z.infer<typeof pokemonSchema>;
export type PokemonType = z.infer<typeof pokemonTypeSchema>;
export type PokemonStat = z.infer<typeof pokemonStatSchema>;
export type PokemonAbility = z.infer<typeof pokemonAbilitySchema>;
export type PokemonListItem = z.infer<typeof pokemonListItemSchema>;
export type PokemonListResponse = z.infer<typeof pokemonListResponseSchema>;
export type AbilityDetail = z.infer<typeof abilityDetailSchema>;

// Search and filter types
export const pokemonFiltersSchema = z.object({
  search: z.string().optional(),
  type: z.string().optional(),
  generation: z.string().optional(),
  sortBy: z.enum(["id", "name", "height", "weight"]).optional(),
  page: z.number().min(1).optional(),
});

export type PokemonFilters = z.infer<typeof pokemonFiltersSchema>;

// Favorites
export type FavoritePokemon = {
  id: number;
  name: string;
  image: string;
};
