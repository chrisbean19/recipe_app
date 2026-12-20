const app = document.getElementById("app");
const recipeSidebar = document.getElementById("recipe-sidebar");
const recipeList = document.getElementById("recipe-list");
const recipeDetails = document.getElementById("recipe-details");
const mobileQuery = window.matchMedia("(max-width: 768px)");
const searchInput = document.getElementById("recipe-search");

async function loadRecipes() {
  const response = await fetch("./recipes/recipes.json");

  if (!response.ok) {
    throw new Error(`Failed to load recipes: ${response.status}`);
  }

  return await response.json();
}

function renderRecipeList(recipes) {
  recipeList.replaceChildren();

  for (const recipe of recipes) {
    const button = document.createElement("button");
    button.textContent = recipe.title;
    button.addEventListener("click", () => {
      showRecipe(recipe);
    });
    recipeList.appendChild(button);
  }
}

function searchRecipes(recipes, query) {
  const searchTerm = query.toLowerCase().trim();
  const titleMatches = recipes.filter((recipe) =>
    recipe.title.toLowerCase().includes(searchTerm),
  );
  const metadataMatches = searchRecipeMetadata(recipes, searchTerm);
  console.log(metadataMatches);
  const merged = [...new Set([...titleMatches, ...metadataMatches])];
  //   console.log("search output: ", merged);
  return merged;
}

function searchRecipeMetadata(recipes, searchTerm) {
  const matches = [];
  for (recipe of recipes) {
    const metadata = recipe.metadata;
    if (
      metadata.cuisines?.some((item) =>
        item.toLowerCase().includes(searchTerm),
      ) ||
      metadata.tags?.some((item) => item.toLowerCase().includes(searchTerm)) ||
      metadata.mealTypes?.some((item) =>
        item.toLowerCase().includes(searchTerm),
      ) ||
      metadata.dishTypes?.some((item) =>
        item.toLowerCase().includes(searchTerm),
      ) ||
      metadata.proteins?.some((item) =>
        item.toLowerCase().includes(searchTerm),
      ) ||
      metadata.cookingMethods?.some((item) =>
        item.toLowerCase().includes(searchTerm),
      )
    ) {
      matches.push(recipe);
    }
  }
  return matches;
}

function showRecipe(recipe) {
  recipeDetails.style.display = "";
  recipeDetails.innerHTML = "";
  recipeDetails.scrollTo({
    top: 0,
    behavior: "instant",
  });
  if (mobileQuery.matches) {
    recipeSidebar.style.display = "none";
    const backButton = document.createElement("button");
    backButton.textContent = "Back to recipe list";
    backButton.addEventListener("click", () => {
      recipeDetails.style.display = "none";
      recipeSidebar.style.display = "";
      recipeList.scrollTo({
        top: 0,
        behavior: "instant",
      });
    });
    recipeDetails.appendChild(backButton);
  }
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

  const iterations = recipe.iterations;
  const ingredientIterations = iterations.filter(
    (iteration) => iteration.type === "ingredient",
  );
  const instructionIterations = iterations.filter(
    (iteration) => iteration.type == "instruction",
  );

  const ingredients = createIngredientsElement(
    document,
    recipe.ingredients,
    ingredientIterations,
  );
  recipeDetails.appendChild(ingredients);

  const instructionHeader = document.createElement("h2");
  instructionHeader.textContent = "INSTRUCTIONS";
  recipeDetails.appendChild(instructionHeader);

  const instructions = createInstructionsElement(
    document,
    recipe.instructions,
    instructionIterations,
  );
  recipeDetails.appendChild(instructions);

  const origURL = document.createElement("a");
  origURL.textContent = "See the original recipe";
  origURL.href = recipe.source.url;
  origURL.target = "_blank";
  origURL.rel = "noopener noreferrer";
  recipeDetails.appendChild(origURL);
}

function createIngredientsElement(document, ingredients, ingredientIterations) {
  const ingredientParagraph = document.createElement("p");
  const ingredientList = document.createElement("ul");
  for (ingredient of ingredients) {
    console.log(ingredient);
    const ingredientItem = document.createElement("li");
    ingredientItem.textContent = ingredient;
    ingredientList.appendChild(ingredientItem);
    if (ingredientIterations.some((item) => item.baseItem === ingredient)) {
      const ingredientNoteList = document.createElement("ul");
      ingredientNoteList.classList.add("iteration-notes");
      const allMatches = ingredientIterations.filter(
        (item) => item.baseItem === ingredient,
      );
      console.log(`found ${allMatches.length} notes on ${ingredient}`);
      for (match of allMatches) {
        const ingredientNote = document.createElement("li");
        ingredientNote.textContent = match.notes;
        ingredientNoteList.appendChild(ingredientNote);
      }
      ingredientItem.appendChild(ingredientNoteList);
    }
    ingredientList.appendChild(ingredientItem);
  }
  ingredientParagraph.appendChild(ingredientList);
  return ingredientParagraph;
}

function createInstructionsElement(
  document,
  instructions,
  instructionIterations,
) {
  const instructionParagraph = document.createElement("p");
  const instructionList = document.createElement("ol");
  for (instruction of instructions) {
    const strippedInstruction = /^\d/.test(instruction)
      ? instruction.replace(/^\s*\d+\.\s*/, "")
      : instruction;
    console.log(strippedInstruction);
    const instructionItem = document.createElement("li");
    instructionItem.textContent = strippedInstruction;
    if (instructionIterations.some((item) => item.baseStep === instruction)) {
      const instructionNoteList = document.createElement("ol");
      instructionNoteList.classList.add("iteration-notes");
      const allMatches = instructionIterations.filter(
        (item) => item.baseStep === instruction,
      );
      console.log(`found ${allMatches.length} notes on ${strippedInstruction}`);
      for (match of allMatches) {
        const instructionNote = document.createElement("li");
        instructionNote.textContent = match.notes;
        instructionNoteList.appendChild(instructionNote);
      }
      instructionItem.appendChild(instructionNoteList);
    }
    instructionList.appendChild(instructionItem);
  }
  instructionParagraph.appendChild(instructionList);
  return instructionParagraph;
}

async function main() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./service-worker.js")
        .then((reg) => console.log("Service worker registered:", reg.scope))
        .catch((err) =>
          console.error("Service worker registration failed:", err),
        );
    });
  }

  console.time("Load recipes");
  const recipes = await loadRecipes();
  console.timeEnd("Load recipes");

  recipes.sort((a, b) => a.title.localeCompare(b.title));

  console.log("Loaded recipes: ", recipes.length);

  renderRecipeList(recipes);

  searchInput.addEventListener("input", () => {
    const filteredRecipes = searchRecipes(recipes, searchInput.value);
    renderRecipeList(filteredRecipes);
  });
}

main();
