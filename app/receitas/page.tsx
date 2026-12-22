"use client";

import { canCook, missingIngredients, usePantry, type Item, type Recipe } from "@/lib/pantry";
import { Skeleton } from "@/components/shell";
import { PotArt } from "@/components/illustrations";
import { IconBook, IconPlus } from "@/components/icons";

export default function RecipesPage() {
  const { state, openRecipeSheet } = usePantry();
  const items = state?.items ?? [];
  const recipes = [...(state?.recipes ?? [])].sort((a, b) => {
    const ra = canCook(a, items) ? 0 : 1;
    const rb = canCook(b, items) ? 0 : 1;
    return ra - rb || a.name.localeCompare(b.name, "pt-BR");
  });
  const ready = recipes.filter((r) => canCook(r, items)).length;

  return (
    <>
      <header className="band band-compact">
        <div className="band-head">
          <h1 className="band-title">Receitas</h1>
          {state && recipes.length > 0 && (
            <p className="band-summary">
              {ready === 0
                ? "Nenhuma dá para fazer agora com o que tem em casa."
                : ready === recipes.length
                  ? "Dá para fazer todas com o que tem em casa."
                  : `${ready === 1 ? "1 dá" : `${ready} dão`} para fazer agora.`}
            </p>
          )}
        </div>
      </header>

      <div className="page">
        <button type="button" className="btn btn-secondary btn-block" onClick={() => openRecipeSheet()}>
          <IconPlus size={20} />
          Nova receita
        </button>

        {!state ? (
          <Skeleton rows={4} />
        ) : recipes.length === 0 ? (
          <div className="empty">
            <PotArt />
            <h2>Nenhuma receita ainda</h2>
            <p>Guarde as receitas da casa aqui. O Tulha avisa o que falta comparando com a despensa.</p>
          </div>
        ) : (
          <section className="shelf" aria-label="Receitas">
            <ul className="rows">
              {recipes.map((r) => (
                <RecipeRow key={r.id} recipe={r} items={items} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

function RecipeRow({ recipe, items }: { recipe: Recipe; items: Item[] }) {
  const { openRecipeSheet, cookRecipe } = usePantry();
  const missing = missingIngredients(recipe, items);
  return (
    <li className="row row-recipe">
      <span className="thumb" aria-hidden="true">
        <IconBook size={22} />
      </span>
      <button type="button" className="row-main" onClick={() => openRecipeSheet(recipe)}>
        <span className="row-name">{recipe.name}</span>
        <span className="row-meta">
          <span>{recipe.servings === 1 ? "1 porção" : `${recipe.servings} porções`}</span>
          {missing.length === 0 ? (
            <span className="tag tag-ready">Pode fazer</span>
          ) : (
            <span className="tag tag-missing">{missing.length === 1 ? "Falta 1" : `Faltam ${missing.length}`}</span>
          )}
        </span>
      </button>
      <div className="row-actions">
        <button type="button" className="btn btn-small btn-secondary" onClick={() => cookRecipe(recipe.id)}>
          Cozinhar
        </button>
      </div>
    </li>
  );
}
