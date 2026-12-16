const recipeList = document.getElementById("recipe-list");
const recipeDetails = document.getElementById("recipe-details");

async function loadRecipes() {
  const response = await fetch("./recipes/recipes.json");

  return await response.json();
}

function renderRecipeList(recipes) {
  for (const recipe of recipes) {
    const button = document.createElement("button");
    button.textContent = recipe.title;
    button.addEventListener("click", () => {
      showRecipe(recipe);
    });
    recipeList.appendChild(button);
  }
}

function showRecipe(recipe) {
  recipeDetails.innerHTML = "";
  const recipeTitle = document.createElement("h1");
  recipeTitle.textContent = recipe.title;
  recipeDetails.appendChild(recipeTitle);

  const recipeInfo = document.createElement("p");
  if (recipe.servings != null) {
    recipeInfo.textContent = `Servings: ${recipe.servings}`;
  }
  recipeDetails.appendChild(recipeInfo);

  const ingredientHeader = document.createElement("h2");
  ingredientHeader.textContent = "INGREDIENTS";
  recipeDetails.appendChild(ingredientHeader);

  const ingredients = document.createElement("p");
  const ingredientList = document.createElement("ul");
  for (ingredient of recipe.ingredients) {
    console.log(ingredient);
    const ingredientItem = document.createElement("li");
    ingredientItem.textContent = ingredient;
    ingredientList.appendChild(ingredientItem);
  }
  ingredients.appendChild(ingredientList);
  recipeDetails.appendChild(ingredientList);

  const instructionHeader = document.createElement("h2");
  instructionHeader.textContent = "INSTRUCTIONS";
  recipeDetails.appendChild(instructionHeader);

  const instructions = document.createElement("p");
  const instructionList = document.createElement("ol");
  for (instruction of recipe.instructions) {
    console.log(instruction);
    const instructionItem = document.createElement("li");
    instructionItem.textContent = instruction;
    instructionList.appendChild(instructionItem);
  }
  instructions.appendChild(instructionList);
  recipeDetails.appendChild(instructionList);

  const origURL = document.createElement("a");
  origURL.textContent = "Original link here";
  origURL.href = recipe.source.url;
  recipeDetails.appendChild(origURL);
}

async function main() {
  const recipes = await loadRecipes();

  recipes.sort((a, b) => a.title.localeCompare(b.title));

  console.log("Loaded recipes: ", recipes.length);

  renderRecipeList(recipes);
}

main();
