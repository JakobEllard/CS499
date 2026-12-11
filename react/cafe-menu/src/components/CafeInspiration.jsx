import { useState, useEffect } from "react";

export function CafeInspiration() {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadRecipes() {
            const response = await fetch("https://dummyjson.com/recipes?limit=4");
            const data = await response.json();
            setRecipes(data.recipes);
            setLoading(false);
        }
        loadRecipes();
    }, []);

    const recipeList = recipes.map(recipe => (
        <div key={recipe.id} className="menu-item">
            <h3>{recipe.name}</h3>
            <p>{recipe.cuisine} · {recipe.difficulty}</p>
        </div>
    ));

    return (
        <section>
            <h2>Cafe Inspiration</h2>
            {loading ? (
                <p>Recipes Loading</p>
            ) : (
                <div className="recipeGrid">{recipeList}</div>
            )}
        </section>
    );
}