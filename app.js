let flowers = [];

async function initCatalog() {
  const res = await fetch("./flowers.json");
  flowers = await res.json();
  renderFlowers("All");
}

function renderFlowers(selectedCategory) {
  const grid = document.getElementById("flower-grid");
  const filtered =
    selectedCategory === "All"
      ? flowers
      : flowers.filter((f) => f.categories.includes(selectedCategory));

  grid.innerHTML = filtered
    .map(
      (flower) => `
      <article class="flower-card">
        <h2>${flower.name}</h2>
        <p class="categories">${flower.categories.join(" · ")}</p>
        <p><strong>Sun:</strong> ${flower.sun}</p>
        <p><strong>Water:</strong> ${flower.water}</p>
        <p><strong>Blooms:</strong> ${flower.bloomTime}</p>
        <p>${flower.notes}</p>
      </article>
    `
    )
    .join("");
}

initCatalog();
