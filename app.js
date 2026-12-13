const VALID_CATEGORIES = ["All", "Perennial", "Annual", "Indoors", "Outdoors"];

let allFlowers = [];
let activeCategory = "All";
let searchQuery = "";

const gridEl = document.getElementById("flower-grid");
const statusEl = document.getElementById("status-message");
const searchInput = document.getElementById("flower-search");
const clearSearchBtn = document.getElementById("clear-search");
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

function createBadge(text) {
  const li = document.createElement("li");
  li.className = "badge";
  li.textContent = text;
  return li;
}

function createCareRow(label, value) {
  const li = document.createElement("li");

  const labelSpan = document.createElement("span");
  labelSpan.className = "care-label";
  labelSpan.textContent = `${label}: `;

  const valueSpan = document.createElement("span");
  valueSpan.className = "care-value";
  valueSpan.textContent = value || "Not specified";

  li.append(labelSpan, valueSpan);
  return li;
}

function createFlowerCard(flower) {
  const article = document.createElement("article");
  article.className = "flower-card";

  const title = document.createElement("h2");
  title.textContent = flower.name || "Untitled Flower";

  const badgeList = document.createElement("ul");
  badgeList.className = "badge-list";
  const categories = Array.isArray(flower.categories) ? flower.categories : [];
  categories.forEach((cat) => badgeList.appendChild(createBadge(cat)));

  const careList = document.createElement("ul");
  careList.className = "care-list";
  careList.append(
    createCareRow("Sun", flower.sun),
    createCareRow("Water", flower.water),
    createCareRow("Blooms", flower.bloomTime)
  );

  article.append(title, badgeList, careList);

  if (flower.notes) {
    const notes = document.createElement("p");
    notes.className = "notes";
    notes.textContent = flower.notes;
    article.appendChild(notes);
  }

  return article;
}

function setActiveButton(category) {
  filterButtons.forEach((btn) => {
    const isMatch = btn.dataset.category === category;
    btn.classList.toggle("is-active", isMatch);
    btn.setAttribute("aria-pressed", String(isMatch));
  });
}

function createSearchParams(rawQuery, category) {
  return {
    query: String(rawQuery || "").trim().toLowerCase(),
    category: VALID_CATEGORIES.includes(category) ? category : "All"
  };
}

function matchesSearch(flower, params) {
  if (!params.query) return true;

  const categoriesText = Array.isArray(flower.categories)
    ? flower.categories.join(" ")
    : "";

  const searchable = [
    flower.name,
    flower.notes,
    flower.sun,
    flower.bloomTime,
    categoriesText
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return searchable.includes(params.query);
}

function renderCatalog() {
  setActiveButton(activeCategory);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matches = allFlowers.filter((flower) => {
    const categoryMatch =
      activeCategory === "All" ||
      (Array.isArray(flower.categories) &&
        flower.categories.includes(activeCategory));

    return categoryMatch && matchesSearch(flower, normalizedQuery);
  });

  gridEl.replaceChildren(...matches.map(createFlowerCard));

  const categoryLabel =
    activeCategory === "All" ? "all categories" : activeCategory;
  const searchSuffix = normalizedQuery ? ` matching "${searchQuery.trim()}"` : "";

  if (matches.length === 0) {
    statusEl.textContent = `No flowers found in ${categoryLabel}${searchSuffix}.`;
  } else {
    statusEl.textContent = `Showing ${matches.length} flower(s) in ${categoryLabel}${searchSuffix}.`;
  }
}

function initFiltersAndSearch() {
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosen = btn.dataset.category;
      if (!VALID_CATEGORIES.includes(chosen)) return;
      activeCategory = chosen;
      renderCatalog();
    });
  });

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderCatalog();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    searchInput.focus();
    renderCatalog();
  });
}

async function initCatalog() {
  initFiltersAndSearch();

  try {
    const response = await fetch("./flowers.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("flowers.json must contain a JSON array.");
    }
    allFlowers = data;
    renderCatalog();
  } catch (err) {
    statusEl.textContent = `Could not load flowers.json (${err.message}). If opening locally, run a local web server rather than file://.`;
    statusEl.classList.add("error-text");
  }
}

initCatalog();
