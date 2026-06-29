const DATA_URL = "data/countries.json";

function getFlagUrl(cca2) {
  if (!cca2) return "";
  return `https://flagcdn.com/w640/${cca2.toLowerCase()}.png`;
}

const searchInput = document.getElementById("search-input");
const regionButtons = document.querySelectorAll(".region-btn");
const countryGrid = document.getElementById("country-grid");
const loadingEl = document.getElementById("loading");
const errorState = document.getElementById("error-state");
const errorMessage = document.getElementById("error-message");
const emptyState = document.getElementById("empty-state");
const statusBar = document.getElementById("status-bar");
const retryBtn = document.getElementById("retry-btn");

let allCountries = [];
let activeRegion = "all";
let searchQuery = "";

function formatPopulation(num) {
  if (num == null) return "N/A";
  return new Intl.NumberFormat("en-US").format(num);
}

function formatCurrencies(currencies) {
  if (!currencies) return "N/A";
  return Object.values(currencies)
    .map((c) => `${c.name} (${c.symbol || "—"})`)
    .join(", ");
}

function formatLanguages(languages) {
  if (!languages) return "N/A";
  return Object.values(languages).join(", ");
}

function formatCapitals(capital) {
  if (!capital || capital.length === 0) return "N/A";
  return capital.join(", ");
}

function createCountryCard(country) {
  const card = document.createElement("article");
  card.className = "country-card";
  card.setAttribute("role", "listitem");

  const flagUrl = getFlagUrl(country.cca2);
  const flagAlt = `Flag of ${country.name.common}`;

  card.innerHTML = `
    <img
      class="country-card__flag"
      src="${flagUrl}"
      alt="${flagAlt}"
      loading="lazy"
      width="320"
      height="160"
      onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
    />
    <div class="country-card__flag-fallback" style="display:none" aria-hidden="true">${country.flag || "🏳️"}</div>
    <div class="country-card__body">
      <h2 class="country-card__name">${country.name.common}</h2>
      ${
        country.name.official !== country.name.common
          ? `<p class="country-card__official">${country.name.official}</p>`
          : ""
      }
      <div class="country-card__details">
        <div class="country-card__row">
          <span class="country-card__label">Capital</span>
          <span class="country-card__value">${formatCapitals(country.capital)}</span>
        </div>
        <div class="country-card__row">
          <span class="country-card__label">Population</span>
          <span class="country-card__value">${formatPopulation(country.population)}</span>
        </div>
        <div class="country-card__row">
          <span class="country-card__label">Currency</span>
          <span class="country-card__value">${formatCurrencies(country.currencies)}</span>
        </div>
        <div class="country-card__row">
          <span class="country-card__label">Languages</span>
          <span class="country-card__value">${formatLanguages(country.languages)}</span>
        </div>
        <div class="country-card__row">
          <span class="country-card__label">Region</span>
          <span class="country-card__value">
            <span class="country-card__badge">${country.region || "N/A"}</span>
          </span>
        </div>
      </div>
    </div>
  `;

  return card;
}

function getFilteredCountries() {
  let filtered = allCountries;

  if (activeRegion !== "all") {
    filtered = filtered.filter((c) => c.region === activeRegion);
  }

  if (searchQuery.trim()) {
    const query = searchQuery.trim().toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.name.common.toLowerCase().includes(query) ||
        c.name.official.toLowerCase().includes(query) ||
        (c.cca2 && c.cca2.toLowerCase() === query) ||
        (c.capital && c.capital.some((cap) => cap.toLowerCase().includes(query)))
    );
  }

  return filtered.sort((a, b) => a.name.common.localeCompare(b.name.common));
}

function updateStatusBar(count) {
  if (allCountries.length === 0) {
    statusBar.textContent = "";
    return;
  }

  const parts = [];
  if (searchQuery.trim()) parts.push(`"${searchQuery.trim()}"`);
  if (activeRegion !== "all") parts.push(activeRegion);

  if (parts.length > 0) {
    statusBar.textContent = `Showing ${count} ${count === 1 ? "country" : "countries"} for ${parts.join(" · ")}`;
  } else {
    statusBar.textContent = `Showing all ${count} countries`;
  }
}

function renderCountries() {
  const filtered = getFilteredCountries();
  countryGrid.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.hidden = false;
    countryGrid.hidden = true;
  } else {
    emptyState.hidden = true;
    countryGrid.hidden = false;

    const fragment = document.createDocumentFragment();
    filtered.forEach((country) => {
      fragment.appendChild(createCountryCard(country));
    });
    countryGrid.appendChild(fragment);
  }

  updateStatusBar(filtered.length);
}

function showLoading() {
  loadingEl.hidden = false;
  errorState.hidden = true;
  emptyState.hidden = true;
  countryGrid.hidden = true;
  statusBar.textContent = "";
}

function showError(message) {
  loadingEl.hidden = true;
  errorState.hidden = false;
  emptyState.hidden = true;
  countryGrid.hidden = true;
  errorMessage.textContent = message;
  statusBar.textContent = "";
}

function showContent() {
  loadingEl.hidden = true;
  errorState.hidden = true;
  renderCountries();
}

async function fetchCountries() {
  showLoading();

  try {
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`Could not load country data (status ${response.status}).`);
    }

    const data = await response.json();
    allCountries = data;
    showContent();
  } catch (err) {
    showError(
      err.message === "Failed to fetch"
        ? "Could not load country data. Make sure you are running a local server."
        : err.message
    );
  }
}

function handleSearch(e) {
  searchQuery = e.target.value;
  renderCountries();
}

function handleRegionClick(e) {
  const btn = e.target.closest(".region-btn");
  if (!btn) return;

  regionButtons.forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  activeRegion = btn.dataset.region;
  renderCountries();
}

searchInput.addEventListener("input", handleSearch);
regionButtons.forEach((btn) => btn.addEventListener("click", handleRegionClick));
retryBtn.addEventListener("click", fetchCountries);

fetchCountries();
