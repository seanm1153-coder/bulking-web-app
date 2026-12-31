import { DATA_FILES } from '../config'
import type { Idea } from '../data/ideas'
import { dropRecipe, keepRecipe, parseRecipes } from './recipes'
import { useRepoFile } from './useRepoFile'

// The recipes you kept from Cook me something.
export function useRecipes(token: string) {
  const { data, status, error, commit } = useRepoFile(token, DATA_FILES.recipes, parseRecipes)
  return {
    recipes: data.recipes,
    status,
    error,
    keep: (recipe: Idea, withToken?: string) =>
      commit((d) => ({ ...d, recipes: keepRecipe(d.recipes, recipe) }), `Keep recipe: ${recipe.title}`, withToken),
    remove: (recipe: Pick<Idea, 'slug' | 'title'>, withToken?: string) =>
      commit((d) => ({ ...d, recipes: dropRecipe(d.recipes, recipe.slug) }), `Remove recipe: ${recipe.title}`, withToken),
  }
}

export type RecipesApi = ReturnType<typeof useRecipes>
