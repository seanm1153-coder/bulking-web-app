import type { Idea } from '../data/ideas'
import { useApp } from '../lib/app'
import { Icon } from './Icon'

// Along the bottom of a recipe from Cook: save it to your ideas or take it
// out again, and ask for another.
export function KeepBar({ recipe, onAnother }: { recipe: Idea; onAnother?: () => void }) {
  const { recipes, kept, save } = useApp()
  const keep = () => void save((t) => recipes.keep(recipe, t), { text: 'Saved. It’s in with your ideas now.' })
  const remove = () =>
    void save((t) => recipes.remove(recipe, t), {
      text: `Took ${recipe.title} out of your ideas.`,
      action: { label: 'Undo', run: () => void save((t) => recipes.keep(recipe, t)) },
    })

  return (
    <div className="keep-bar">
      {kept.has(recipe.slug)
        ? <><b><Icon name="check" />In your ideas</b><button type="button" className="btn btn-plain" onClick={remove}><span>Remove<span className="keep-from"> from ideas</span></span></button></>
        : <button type="button" className="btn btn-ink btn-big" onClick={keep}><Icon name="plus" /><span>Save<span className="keep-to"> to your ideas</span></span></button>}
      {onAnother && <button type="button" className="btn btn-big" onClick={onAnother}><Icon name="spin" />Another one</button>}
    </div>
  )
}
