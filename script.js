const BASE_URL = "https://swapi.info/api";

const appState = {
  currentSection: "films",
  currentData: [],
  originalData: []
};

const sectionConfig = {
  films: {
    title: "Films",
    description: "Browse Star Wars films and view details about each movie.",
    endpoint: "/films",
    searchPlaceholder: "Search films by title..."
  },
  people: {
    title: "Characters",
    description: "Explore important Star Wars characters and their basic details.",
    endpoint: "/people",
    searchPlaceholder: "Search characters by name..."
  },
  planets: {
    title: "Planets",
    description: "Discover planets across the Star Wars galaxy.",
    endpoint: "/planets",
    searchPlaceholder: "Search planets by name..."
  }
};

const sectionTitle = document.getElementById("sectionTitle");
const sectionDescription = document.getElementById("sectionDescription");
const cardGrid = document.getElementById("cardGrid");
const statusArea = document.getElementById("statusArea");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");
const searchError = document.getElementById("searchError");
const navButtons = document.querySelectorAll(".nav-btn");
const modalOverlay = document.getElementById("modalOverlay");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModalBtn");
const themeSelect = document.getElementById("themeSelect");

document.addEventListener("DOMContentLoaded", () => {
  setupTheme();
  setupEventListeners();
  loadSection("films");
});

function setupTheme() {
    const savedTheme = localStorage.getItem("swde-theme") || "hybrid";

    applyTheme(savedTheme);

    if (themeSelect) {
        themeSelect.value = savedTheme;

        themeSelect.addEventListener("change", (event) => {
            const selectedTheme = event.target.value;
            applyTheme(selectedTheme);
            localStorage.setItem("swde-theme", selectedTheme);
        });
    }
}

function applyTheme(themeName) {
    document.body.classList.remove("rebel-theme");

    if (themeName === "rebel") {
        document.body.classList.add("rebel-theme");
    }
}

function setupEventListeners() {
  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      loadSection(button.dataset.section);
    });
  });

  searchBtn.addEventListener("click", handleSearch);

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  });

  resetBtn.addEventListener("click", resetSearch);
  closeModalBtn.addEventListener("click", closeModal);

  modalOverlay.addEventListener("click", (event) => {
    if (event.target === modalOverlay) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalOverlay.classList.contains("hidden")) {
      closeModal();
    }
  });
}

async function fetchJSON(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status} for ${url}`);
  }

  return response.json();
}

async function loadSection(section) {
  try {
    appState.currentSection = section;
    updateActiveNav(section);
    updateSectionIntro(section);
    clearSearchMessages();

    searchInput.value = "";
    searchInput.placeholder = sectionConfig[section].searchPlaceholder;

    renderLoading();
    statusArea.textContent = `Loading ${sectionConfig[section].title.toLowerCase()}...`;

    const data = await fetchJSON(`${BASE_URL}${sectionConfig[section].endpoint}`);

    // swapi.info returns arrays for collection endpoints
    const normalizedData = Array.isArray(data) ? data : [];

    appState.originalData = normalizedData;
    appState.currentData = normalizedData;

    renderCards(normalizedData, section);
    renderStats(normalizedData, section);
    statusArea.textContent = `Showing ${normalizedData.length} ${sectionConfig[section].title.toLowerCase()}.`;
  } catch (error) {
    console.error("Error loading section:", error);
    statusArea.textContent = "Something went wrong while loading data.";
    renderErrorState("Unable to load data right now. Please try again.");
  }
}

function renderStats(data, section) {
    const statsRow = document.getElementById("statsRow");

    let labelOne = "Items";
    let labelTwo = "Category";
    let valueTwo = sectionConfig[section].title;

    if (section === "films") {
        labelOne = "Films";
    }

    if (section === "people") {
        labelOne = "Characters";
    }

    if (section === "planets") {
        labelOne = "Planets";
    }

    statsRow.innerHTML = `
      <article class="stat-box">
        <span>${labelOne}</span>
        <strong>${data.length}</strong>
      </article>
      <article class="stat-box">
        <span>Category</span>
        <strong>${valueTwo}</strong>
      </article>
      <article class="stat-box">
        <span>Status</span>
        <strong>Live Data</strong>
      </article>
    `;
}

function updateActiveNav(section) {
  navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.section === section);
  });
}

function updateSectionIntro(section) {
  sectionTitle.textContent = sectionConfig[section].title;
  sectionDescription.textContent = sectionConfig[section].description;

  const introPanel = document.querySelector(".intro-panel");
  introPanel.classList.remove("films-theme", "people-theme", "planets-theme");
  introPanel.classList.add(`${section}-theme`);
}

function renderLoading() {
  cardGrid.innerHTML = `
    <div class="loader">
      <p>Loading galactic records...</p>
    </div>
  `;
}

function renderErrorState(message) {
  cardGrid.innerHTML = `
    <div class="empty-state">
      <p>${message}</p>
    </div>
  `;
}

function renderCards(data, section) {
  if (!data.length) {
    cardGrid.innerHTML = `
      <div class="empty-state">
        <p>No items found for this section.</p>
      </div>
    `;
    return;
  }

  cardGrid.innerHTML = "";

  data.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";

    if (section === "films") {
      card.innerHTML = `
        <div class="card-badge">🎬 Films</div>
        <h3>${item.title}</h3>
        <p><strong>Episode:</strong> ${item.episode_id ?? "Unknown"}</p>
        <p><strong>Director:</strong> ${item.director ?? "Unknown"}</p>
        <p><strong>Release Date:</strong> ${item.release_date ?? "Unknown"}</p>
        <button type="button">View Details</button>
      `;
    }

    if (section === "people") {
      card.innerHTML = `
        <div class="card-badge">🧍🏼‍♀️ Characters</div>
        <h3>${item.name}</h3>
        <p><strong>Gender:</strong> ${item.gender ?? "Unknown"}</p>
        <p><strong>Birth Year:</strong> ${item.birth_year ?? "Unknown"}</p>
        <p><strong>Height:</strong> ${item.height ?? "Unknown"}</p>
        <button type="button">View Details</button>
      `;
    }

    if (section === "planets") {
      card.innerHTML = `
        <div class="card-badge">🪐 Planets</div>
        <h3>${item.name}</h3>
        <p><strong>Climate:</strong> ${item.climate ?? "Unknown"}</p>
        <p><strong>Population:</strong> ${item.population ?? "Unknown"}</p>
        <p><strong>Terrain:</strong> ${item.terrain ?? "Unknown"}</p>
        <button type="button">View Details</button>
      `;
    }

    card.querySelector("button").addEventListener("click", () => {
      openDetailModal(item, section);
    });

    cardGrid.appendChild(card);
  });
}

function handleSearch() {
  clearSearchMessages();

  const query = searchInput.value.trim().toLowerCase();

  if (!query) {
    searchError.textContent = "Please enter a search term before searching.";
    return;
  }

  if (query.length < 2) {
    searchError.textContent = "Please enter at least 2 characters.";
    return;
  }

  const filteredData = appState.originalData.filter((item) => {
    if (appState.currentSection === "films") {
      return item.title?.toLowerCase().includes(query);
    }

    return item.name?.toLowerCase().includes(query);
  });

  if (!filteredData.length) {
    searchError.textContent = `No ${sectionConfig[appState.currentSection].title.toLowerCase()} matched "${query}".`;
    renderCards([], appState.currentSection);
    statusArea.textContent = "Search completed with no matches.";
    return;
  }

  appState.currentData = filteredData;
  renderCards(filteredData, appState.currentSection);
  statusArea.textContent = `Showing ${filteredData.length} search result(s).`;
}

function resetSearch() {
  clearSearchMessages();
  searchInput.value = "";
  appState.currentData = appState.originalData;
  renderCards(appState.originalData, appState.currentSection);
  statusArea.textContent = `Showing ${appState.originalData.length} ${sectionConfig[appState.currentSection].title.toLowerCase()}.`;
}

function clearSearchMessages() {
  searchError.textContent = "";
}

async function openDetailModal(item, section) {
  modalBody.innerHTML = `<p>Loading details...</p>`;
  modalOverlay.classList.remove("hidden");

  try {
    if (section === "films") {
      modalBody.innerHTML = `
        <h2 id="modalTitle" class="modal-section-title">${item.title}</h2>
        <p class="modal-subtitle">Detailed galactic record</p>
        <div class="detail-grid">
          <div class="detail-row"><strong>Episode:</strong> ${item.episode_id ?? "Unknown"}</div>
          <div class="detail-row"><strong>Director:</strong> ${item.director ?? "Unknown"}</div>
          <div class="detail-row"><strong>Producer:</strong> ${item.producer ?? "Unknown"}</div>
          <div class="detail-row"><strong>Release Date:</strong> ${item.release_date ?? "Unknown"}</div>
          <div class="detail-row">
            <strong>Opening Crawl:</strong>
            <p>${item.opening_crawl ?? "No opening crawl available."}</p>
          </div>
        </div>
      `;
    }

    if (section === "people") {
      let homeworldName = "Unknown";

      if (item.homeworld) {
        try {
          const homeworldData = await fetchJSON(item.homeworld);
          homeworldName = homeworldData.name ?? "Unknown";
        } catch (error) {
          console.warn("Could not load homeworld:", error);
        }
      }

      modalBody.innerHTML = `
        <h2 id="modalTitle" class="modal-section-title">${item.name}</h2>
        <p class="modal-subtitle">Detailed galactic record</p>
        <div class="detail-grid">
          <div class="detail-row"><strong>Gender:</strong> ${item.gender ?? "Unknown"}</div>
          <div class="detail-row"><strong>Birth Year:</strong> ${item.birth_year ?? "Unknown"}</div>
          <div class="detail-row"><strong>Height:</strong> ${item.height ?? "Unknown"}</div>
          <div class="detail-row"><strong>Mass:</strong> ${item.mass ?? "Unknown"}</div>
          <div class="detail-row"><strong>Hair Color:</strong> ${item.hair_color ?? "Unknown"}</div>
          <div class="detail-row"><strong>Eye Color:</strong> ${item.eye_color ?? "Unknown"}</div>
          <div class="detail-row"><strong>Homeworld:</strong> ${homeworldName}</div>
        </div>
      `;
    }

    if (section === "planets") {
      modalBody.innerHTML = `
        <h2 id="modalTitle" class="modal-section-title">${item.name}</h2>
        <p class="modal-subtitle">Detailed galactic record</p>
        <div class="detail-grid">
          <div class="detail-row"><strong>Climate:</strong> ${item.climate ?? "Unknown"}</div>
          <div class="detail-row"><strong>Terrain:</strong> ${item.terrain ?? "Unknown"}</div>
          <div class="detail-row"><strong>Population:</strong> ${item.population ?? "Unknown"}</div>
          <div class="detail-row"><strong>Diameter:</strong> ${item.diameter ?? "Unknown"}</div>
          <div class="detail-row"><strong>Gravity:</strong> ${item.gravity ?? "Unknown"}</div>
          <div class="detail-row"><strong>Orbital Period:</strong> ${item.orbital_period ?? "Unknown"}</div>
          <div class="detail-row"><strong>Rotation Period:</strong> ${item.rotation_period ?? "Unknown"}</div>
          <div class="detail-row"><strong>Surface Water:</strong> ${item.surface_water ?? "Unknown"}</div>
        </div>
      `;
    }
  } catch (error) {
    console.error("Error opening details:", error);
    modalBody.innerHTML = `<p>Sorry, extra details could not be loaded right now.</p>`;
  }
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  modalBody.innerHTML = "";
}