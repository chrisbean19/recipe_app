console.time("App initialization");
const APP_VERSION = "1.0.23";
console.log("APP STARTED:", APP_VERSION);

const app = document.getElementById("app");
const updateBanner = document.getElementById("update-banner");
const updateButton = document.getElementById("update-button");
const recipeSidebar = document.getElementById("recipe-sidebar");
const recipeList = document.getElementById("recipe-list");
const recipeDetails = document.getElementById("recipe-details");
const mobileQuery = window.matchMedia("(max-width: 768px)");
const searchInput = document.getElementById("recipe-search");
const filterButton = document.getElementById("filter-button");

var recipes = [];
var filteredRecipes = [];
var wakeLock = null;
var isWakeLockEnabled = false;

const allMetadataOptions = {
  cuisines: [
    "middle-eastern",
    "american",
    "chinese",
    "italian",
    "german",
    "mexican",
    "indian",
    "caribbean",
    "irish",
    "thai",
    "southern",
    "greek",
    "british",
    "filipino",
    "japanese",
    "hawaiian",
    "mediterranean",
    "vietnamese",
    "african",
    "tex-mex",
    "spanish",
  ],
  tags: [
    "tea",
    "healthy",
    "meatless",
    "comfort-food",
    "cheesy",
    "quick",
    "holiday",
    "alcohol",
    "chocolate",
    "leftovers",
    "pantry",
  ],
  proteins: [
    "beans",
    "fish",
    "seafood",
    "cheese",
    "pork",
    "beef",
    "chicken",
    "ground-turkey",
    "meat-substitute",
    "turkey-sausage",
    "egg",
    "ground-beef",
    "nuts",
    "turkey",
  ],
  mealTypes: [
    "breakfast",
    "dinner",
    "side",
    "lunch",
    "condiment",
    "dessert",
    "brunch",
  ],
  dishTypes: [
    "smoothie",
    "beverages",
    "pasta",
    "sandwich",
    "sweet",
    "bread",
    "tacos",
    "curry",
    "vegetable",
    "soup",
    "stew",
    "chili",
  ],
  cookingMethods: [
    "blender",
    "air-fryer",
    "food-processor",
    "baked",
    "sheet-pan",
    "steam",
    "crockpot",
    "deep-fried",
    "wok",
    "grilled",
    "dutch-oven",
    "cast-iron-skillet",
  ],
};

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
  const metadataMatches = searchRecipeAllMetadata(recipes, searchTerm);
  console.log(metadataMatches);
  const merged = [...new Set([...titleMatches, ...metadataMatches])];
  //   console.log("search output: ", merged);
  return merged;
}

function searchRecipeAllMetadata(recipes, searchTerm) {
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

function searchRecipeMetadata(recipes, searchTerm, field) {
  const matches = [];
  for (recipe of recipes) {
    if (
      recipe.metadata[field]?.some((item) =>
        item.toLowerCase().includes(searchTerm),
      )
    ) {
      matches.push(recipe);
    }
  }
  return matches;
}

function initWakeLockToggle(container = document.body) {
  // 1. Create wrapper, label, and switch button
  const wrapper = document.createElement("div");
  wrapper.className = "wake-lock-wrapper";

  const label = document.createElement("span");
  label.id = "wake-lock-label";
  label.textContent = "Keep Screen On";

  const toggleSwitch = document.createElement("button");
  toggleSwitch.id = "wake-lock-toggle";
  toggleSwitch.className = "wake-lock-switch";
  toggleSwitch.type = "button";
  toggleSwitch.setAttribute("role", "switch");
  toggleSwitch.setAttribute("aria-checked", "false");
  toggleSwitch.setAttribute("aria-labelledby", "wake-lock-label");

  wrapper.append(label, toggleSwitch);

  // 2. Handle unsupported browsers
  if (!("wakeLock" in navigator)) {
    toggleSwitch.disabled = true;
    label.textContent = "Keep Screen On (Not Supported)";
    container.appendChild(wrapper);
    return wrapper;
  }

  function updateSwitchUI(active) {
    toggleSwitch.setAttribute("aria-checked", String(active));
  }

  async function enableWakeLock() {
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      isWakeLockEnabled = true;
      updateSwitchUI(true);

      wakeLock.addEventListener("release", () => {
        wakeLock = null;
        if (!isWakeLockEnabled) {
          updateSwitchUI(false);
        }
      });
    } catch (err) {
      isWakeLockEnabled = false;
      updateSwitchUI(false);
      console.error(`Wake lock failed: ${err.name} - ${err.message}`);
    }
  }

  async function disableWakeLock() {
    isWakeLockEnabled = false;
    if (wakeLock !== null) {
      await wakeLock.release();
      wakeLock = null;
    }
    updateSwitchUI(false);
  }

  // 3. Toggle on click (also allow clicking the text label)
  toggleSwitch.addEventListener("click", async () => {
    if (isWakeLockEnabled) {
      await disableWakeLock();
    } else {
      await enableWakeLock();
    }
  });

  label.style.cursor = "pointer";
  label.addEventListener("click", () => toggleSwitch.click());

  // 4. Reacquire when returning to the tab
  document.addEventListener("visibilitychange", async () => {
    if (isWakeLockEnabled && document.visibilityState === "visible") {
      await enableWakeLock();
    }
  });

  container.appendChild(wrapper);
  return wrapper;
}

async function disableWakeLockAndHide() {
  isWakeLockEnabled = false;
  if (wakeLock !== null) {
    await wakeLock.release();
    wakeLock = null;
  }
  // The toggle is hidden as part of the panel, no need to hide it separately
}

function initBackButton(container = document.body) {
  const backButton = document.createElement("button");
  backButton.textContent = "Back to recipe list";
  backButton.addEventListener("click", () => {
    disableWakeLockAndHide();
    recipeDetails.style.display = "none";
    recipeSidebar.style.display = "";
    recipeList.scrollTo({
      top: 0,
      behavior: "instant",
    });
  });
  container.appendChild(backButton);
}

function writeRecipeHeader(recipe, container = document.body) {
  const recipeTitle = document.createElement("h1");
  recipeTitle.textContent = recipe.title;
  container.appendChild(recipeTitle);

  const recipeInfo = document.createElement("p");
  if (recipe.servings != null) {
    recipeInfo.textContent = `Servings: ${recipe.servings}`;
  }
  container.appendChild(recipeInfo);
}

function writeIngredientsSection(
  recipe,
  ingredientIterations,
  container = document.body,
) {
  const ingredientHeader = document.createElement("h2");
  ingredientHeader.textContent = "INGREDIENTS";
  container.appendChild(ingredientHeader);

  const ingredientParagraph = document.createElement("div");
  const ingredientList = document.createElement("ul");

  for (const ingredient of recipe.ingredients) {
    const allMatches = ingredientIterations.filter(
      (item) => item.baseItem === ingredient,
    );

    writeIngredient(ingredient, allMatches, ingredientList);
  }
  ingredientParagraph.appendChild(ingredientList);
  container.appendChild(ingredientParagraph);
}

function matchCount(matches) {
  return matches.reduce((count, match) => count + match.notes.length, 0);
}

function writeIngredient(
  ingredient,
  ingredientMatches,
  container = document.body,
) {
  const ingredientItem = document.createElement("li");
  ingredientItem.textContent = ingredient;

  if (ingredientMatches.length > 0) {
    const ingredientNoteList = document.createElement("ul");
    ingredientNoteList.classList.add("iteration-notes");
    console.log(
      `Found ${matchCount(ingredientMatches)} notes on ${ingredient}`,
    );
    for (const match of ingredientMatches) {
      for (const note of match.notes) {
        const ingredientNote = document.createElement("li");
        ingredientNote.textContent = note;
        ingredientNoteList.appendChild(ingredientNote);
      }
    }
    ingredientItem.appendChild(ingredientNoteList);
  }
  container.appendChild(ingredientItem);
}

function writeInstructionsSection(
  recipe,
  instructionIterations,
  container = document.body,
) {
  const instructionHeader = document.createElement("h2");
  instructionHeader.textContent = "INSTRUCTIONS";
  container.appendChild(instructionHeader);

  const instructionParagraph = document.createElement("div");
  const instructionList = document.createElement("ol");

  for (const instruction of recipe.instructions) {
    const allMatches = instructionIterations.filter(
      (item) => item.baseStep === instruction,
    );
    writeInstruction(instruction, allMatches, instructionList);
  }
  instructionParagraph.appendChild(instructionList);
  container.appendChild(instructionParagraph);
}

function writeInstruction(
  instruction,
  instructionMatches,
  container = document.body,
) {
  const strippedInstruction = /^\d/.test(instruction)
    ? instruction.replace(/^\s*\d+\.\s*/, "")
    : instruction;
  const instructionItem = document.createElement("li");
  instructionItem.textContent = strippedInstruction;
  if (instructionMatches.length > 0) {
    const instructionNoteList = document.createElement("ol");
    instructionNoteList.classList.add("iteration-notes");
    console.log(
      `found ${matchCount(instructionMatches)} notes on ${strippedInstruction}`,
    );
    for (const match of instructionMatches) {
      for (const note of match.notes) {
        const instructionNote = document.createElement("li");
        instructionNote.textContent = note;
        instructionNoteList.appendChild(instructionNote);
      }
    }
    instructionItem.appendChild(instructionNoteList);
  }
  container.appendChild(instructionItem);
}

function initOrigURL(recipe, container = document.body) {
  const origURL = document.createElement("a");
  origURL.textContent = "See the original recipe";
  if (recipe.source.url === null) {
    origURL.style.display = "none";
  }
  origURL.href = recipe.source.url;
  origURL.target = "_blank";
  origURL.rel = "noopener noreferrer";
  recipeDetails.appendChild(origURL);
}

function showRecipe(recipe) {
  recipeDetails.style.display = "";
  recipeDetails.innerHTML = "";
  recipeDetails.scrollTo({
    top: 0,
    behavior: "instant",
  });
  const controlsRow = document.createElement("div");
  controlsRow.className = "controls-row";
  if (mobileQuery.matches) {
    recipeSidebar.style.display = "none";
    initBackButton(controlsRow);
  }
  initWakeLockToggle(controlsRow);
  recipeDetails.appendChild(controlsRow);

  writeRecipeHeader(recipe, recipeDetails);

  const iterations = recipe.iterations;
  const ingredientIterations = iterations.filter(
    (iteration) => iteration.type === "ingredient",
  );
  const instructionIterations = iterations.filter(
    (iteration) => iteration.type == "instruction",
  );

  writeIngredientsSection(recipe, ingredientIterations, recipeDetails);
  writeInstructionsSection(recipe, instructionIterations, recipeDetails);
  initOrigURL(recipe, recipeDetails);
}

function createFiltersDropdownCallback(field) {
  const dropdown = document.createElement("select");
  dropdown.classList.add("filters");
  dropdown.id = `select-${field}`;
  const defaultOption = new Option(`Select ${field}`, "", true, true);
  defaultOption.disabled = true;
  defaultOption.hidden = true;
  dropdown.prepend(defaultOption);
  allMetadataOptions[field].forEach((item) => {
    const option = document.createElement("option");
    option.textContent = item;
    dropdown.appendChild(option);
  });
  dropdown.addEventListener("change", (e) => {
    console.log("Selected:", e.target.value);
    filteredRecipes = searchRecipeMetadata(
      filteredRecipes,
      e.target.value,
      field,
    );
    renderRecipeList(filteredRecipes);
  });
  searchInput.after(dropdown);
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    let refreshing = false;
    let waitingWorker = null;

    // Reload when the new worker takes control
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing || !hadController) return;

      refreshing = true;
      console.log(
        `Controller changed in app version ${APP_VERSION}. Reloading...`,
      );
      window.location.reload();
    });

    // Activate the update when the user presses the button
    updateButton.addEventListener("click", () => {
      if (waitingWorker) {
        waitingWorker.postMessage({ type: "SKIP_WAITING" });
      }
    });

    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./service-worker.js", { updateViaCache: "none" })
        .then(async (registration) => {
          console.log("Service worker registered:", registration.scope);

          function showUpdateNotification() {
            console.log("Checking for update notification");
            console.log("Waiting worker: ", registration.waiting);
            console.log(
              "Current controller: ",
              navigator.serviceWorker.controller,
            );
            if (registration.waiting && navigator.serviceWorker.controller) {
              waitingWorker = registration.waiting;
              updateBanner.hidden = false;

              console.log("New version ready to install");
            }
          }

          // Check for an update that is already waiting
          showUpdateNotification();

          // Detect newly downloaded updates
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;

            if (!newWorker) return;

            console.log("Service worker update found");

            newWorker.addEventListener("statechange", () => {
              console.log("Service worker state:", newWorker.state);

              if (newWorker.state === "installed") {
                showUpdateNotification();
              }
            });
          });

          // Explicitly check for updates
          console.time("Service worker update check");
          await registration.update();
          console.timeEnd("Service worker update check");
        })
        .catch((error) => {
          console.error("Service worker registration failed: ", error);
        });
    });
  }
}

function setupFilters(filterButton) {
  filterButton.addEventListener("click", () => {
    filterButton.style.display = "none";

    const closeFiltersButton = document.createElement("button");
    const clearFiltersButton = document.createElement("button");

    closeFiltersButton.classList.add("filter-button");
    closeFiltersButton.textContent = "Close Filter Edit View";
    closeFiltersButton.addEventListener("click", () => {
      closeFiltersButton.style.display = "none";
      clearFiltersButton.style.display = "none";
      for (const field of Object.keys(allMetadataOptions)) {
        const dropdown = document.getElementById(`select-${field}`);
        dropdown.style.display = "none";
      }
      filterButton.style.display = "";
    });
    searchInput.after(closeFiltersButton);

    for (const field of Object.keys(allMetadataOptions)) {
      createFiltersDropdownCallback(field);
    }

    clearFiltersButton.classList.add("filter-button");
    clearFiltersButton.textContent = "Clear Filters";
    clearFiltersButton.addEventListener("click", () => {
      for (const field of Object.keys(allMetadataOptions)) {
        const dropdown = document.getElementById(`select-${field}`);
        dropdown.selectedIndex = 0;
      }
      filteredRecipes = recipes;
      renderRecipeList(recipes);
    });
    searchInput.after(clearFiltersButton);
  });
}

async function main() {
  registerServiceWorker();

  recipes = await loadRecipes();
  recipes.sort((a, b) => a.title.localeCompare(b.title));
  filteredRecipes = recipes;

  console.log("Loaded recipes: ", recipes.length);

  setupFilters(filterButton);

  renderRecipeList(recipes);
  console.timeEnd("App initialization");

  searchInput.addEventListener("input", () => {
    filteredRecipes = searchRecipes(filteredRecipes, searchInput.value);
    renderRecipeList(filteredRecipes);
  });
}

main();
