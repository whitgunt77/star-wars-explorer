const BASE_URL = "https://www.swapi.tech/api";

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
const searchError = document.getElementById("searchError");
const navButtons = document.querySelectorAll(".nav-btn");
const modalOverlay = document.getElementById("modalOverlay");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModalBtn");

document.addEventListener("DOMContentLoaded", () => {
    setupEventListeners();
    loadSection("films");
});

function setupEventListeners() {
    navButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const section = button.dataset.section;
            loadSection(section);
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

        const listData = await fetchJSON(`${BASE_URL}${sectionConfig[section].endpoint}`);

        const items = listData.result || listData.results || [];
        const detailPromises = items.map((item) => fetchJSON(item.url));
        const detailResults = await Promise.all(detailPromises);

        const normalizedData = detailResults.map((detail) => detail.result);

        appState.originalData = normalizedData;
        appState.currentData = normalizedData;

        renderCards(normalizedData, section);
        statusArea.textContent = `Showing ${normalizedData.length} ${sectionConfig[section].title.toLowerCase()}.`;
    } catch (error) {
        console.error("Error loading section:", error);
        statusArea.textContent = "Something went wrong while loading data.";
        renderErrorState("Unable to load data right now. Please try again.");
    }
}

async function fetchJSON(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

function updateActiveNav(section) {
  navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.section === section);
  });
}

function updateSectionIntro(section) {
  sectionTitle.textContent = sectionConfig[section].title;
  sectionDescription.textContent = sectionConfig[section].description;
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
    const properties = item.properties;
    const card = document.createElement("article");
    card.className = "card";

    if (section === "films") {
      card.innerHTML = `
        <h3>${properties.title}</h3>
        <p><strong>Episode:</strong> ${properties.episode_id}</p>
        <p><strong>Director:</strong> ${properties.director}</p>
        <p><strong>Release Date:</strong> ${properties.release_date}</p>
        <button type="button">View Details</button>
      `;
    }

    if (section === "people") {
      card.innerHTML = `
        <h3>${properties.name}</h3>
        <p><strong>Gender:</strong> ${properties.gender}</p>
        <p><strong>Birth Year:</strong> ${properties.birth_year}</p>
        <p><strong>Height:</strong> ${properties.height}</p>
        <button type="button">View Details</button>
      `;
    }

    if (section === "planets") {
      card.innerHTML = `
        <h3>${properties.name}</h3>
        <p><strong>Climate:</strong> ${properties.climate}</p>
        <p><strong>Population:</strong> ${properties.population}</p>
        <p><strong>Terrain:</strong> ${properties.terrain}</p>
        <button type="button">View Details</button>
      `;
    }

    const detailButton = card.querySelector("button");
    detailButton.addEventListener("click", () => openDetailModal(item, section));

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
    const properties = item.properties;

    if (appState.currentSection === "films") {
      return properties.title.toLowerCase().includes(query);
    }

    return properties.name.toLowerCase().includes(query);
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
  const properties = item.properties;

  modalBody.innerHTML = `<p>Loading details...</p>`;
  modalOverlay.classList.remove("hidden");

  try {
    if (section === "films") {
      modalBody.innerHTML = `
        <h2 id="modalTitle" class="modal-section-title">${properties.title}</h2>
        <div class="detail-grid">
          <div class="detail-row"><strong>Episode:</strong> ${properties.episode_id}</div>
          <div class="detail-row"><strong>Director:</strong> ${properties.director}</div>
          <div class="detail-row"><strong>Producer:</strong> ${properties.producer}</div>
          <div class="detail-row"><strong>Release Date:</strong> ${properties.release_date}</div>
          <div class="detail-row">
            <strong>Opening Crawl:</strong>
            <p>${properties.opening_crawl}</p>
          </div>
        </div>
      `;
    }

    if (section === "people") {
      let homeworldName = "Unknown";

      if (properties.homeworld) {
        try {
          const homeworldData = await fetchJSON(properties.homeworld);
          homeworldName = homeworldData.result?.properties?.name || "Unknown";
        } catch (error) {
          console.warn("Could not load homeworld:", error);
        }
      }

      modalBody.innerHTML = `
        <h2 id="modalTitle" class="modal-section-title">${properties.name}</h2>
        <div class="detail-grid">
          <div class="detail-row"><strong>Gender:</strong> ${properties.gender}</div>
          <div class="detail-row"><strong>Birth Year:</strong> ${properties.birth_year}</div>
          <div class="detail-row"><strong>Height:</strong> ${properties.height}</div>
          <div class="detail-row"><strong>Mass:</strong> ${properties.mass}</div>
          <div class="detail-row"><strong>Hair Color:</strong> ${properties.hair_color}</div>
          <div class="detail-row"><strong>Eye Color:</strong> ${properties.eye_color}</div>
          <div class="detail-row"><strong>Homeworld:</strong> ${homeworldName}</div>
        </div>
      `;
    }

    if (section === "planets") {
      modalBody.innerHTML = `
        <h2 id="modalTitle" class="modal-section-title">${properties.name}</h2>
        <div class="detail-grid">
          <div class="detail-row"><strong>Climate:</strong> ${properties.climate}</div>
          <div class="detail-row"><strong>Terrain:</strong> ${properties.terrain}</div>
          <div class="detail-row"><strong>Population:</strong> ${properties.population}</div>
          <div class="detail-row"><strong>Diameter:</strong> ${properties.diameter}</div>
          <div class="detail-row"><strong>Gravity:</strong> ${properties.gravity}</div>
          <div class="detail-row"><strong>Orbital Period:</strong> ${properties.orbital_period}</div>
          <div class="detail-row"><strong>Rotation Period:</strong> ${properties.rotation_period}</div>
          <div class="detail-row"><strong>Surface Water:</strong> ${properties.surface_water}</div>
        </div>
      `;
    }
  } catch (error) {
    console.error("Error opening details:", error);
    modalBody.innerHTML = `
      <p>Sorry, extra details could not be loaded right now.</p>
    `;
  }
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  modalBody.innerHTML = "";
}