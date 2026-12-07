
let allCountries = [];
let favoriteCountries = JSON.parse(
    localStorage.getItem("favoriteCountries")
) || [];

let visibleLimit = 20;
let currentCountries = [];

const container = document.getElementById("countryContainer");
const countryList = document.querySelector(".country-list");
const statusMessage = document.getElementById("statusMessage");

const searchInput = document.getElementById("searchInput");
const regionFilter = document.getElementById("regionFilter");
const sortFilter = document.getElementById("sortFilter");

const countryDetails = document.getElementById("countryDetails");
const detailsContent = document.getElementById("detailsContent");

const compareCountry1 = document.getElementById("compareCountry1");
const compareCountry2 = document.getElementById("compareCountry2");
const compareResult = document.getElementById("compareResult");


// LOAD MORE BUTTON

const loadMoreBtn = document.createElement("button");

loadMoreBtn.textContent = "Load More Countries";
loadMoreBtn.className = "load-more-btn";
loadMoreBtn.style.display = "none";

countryList.appendChild(loadMoreBtn);


// FETCH COUNTRIES

async function getCountryData() {
    try {
        statusMessage.textContent = "Loading countries...";

        const response = await fetch(
            "https://countries.dev/countries?fields=name,capital,region,population,area,flag,alpha2Code"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch countries");
        }

        allCountries = await response.json();

        renderCountries(allCountries);
        refreshCompareOptions();

    } catch (error) {
        statusMessage.textContent = "Error: " + error.message;
        container.replaceChildren();
        loadMoreBtn.style.display = "none";
    }
}


// RENDER COUNTRY CARDS

function renderCountries(countries, reset = true) {

    if (reset) {
        visibleLimit = 20;
        currentCountries = countries;
    }

    container.replaceChildren();

    const visibleCountries = currentCountries.slice(0, visibleLimit);

    visibleCountries.forEach(function (country) {

        const card = document.createElement("div");
        card.className = "country-card";
        card.dataset.countryCode = country.alpha2Code;

        const flag = document.createElement("h1");
        flag.textContent = country.flag || "🌍";

        const name = document.createElement("h2");
        name.textContent = country.name;

        const capital = document.createElement("p");
        capital.textContent = "Capital: " + (country.capital || "N/A");

        const population = document.createElement("p");
        population.textContent =
            "Population: " + (country.population || 0).toLocaleString();

        const region = document.createElement("p");
        region.textContent = "Region: " + (country.region || "N/A");

        const favoriteBtn = document.createElement("button");
        favoriteBtn.className = "favorite-btn";
        favoriteBtn.dataset.countryName = country.name;

        favoriteBtn.textContent = favoriteCountries.includes(country.name)
            ? "❤️ Remove Favorite"
            : "🤍 Add Favorite";

        card.append(flag, name, capital, population, region, favoriteBtn);
        container.appendChild(card);

    });

    statusMessage.textContent =
        "Showing " + visibleCountries.length +
        " of " + currentCountries.length + " countries";

    loadMoreBtn.style.display =
        visibleLimit < currentCountries.length ? "block" : "none";
}


// LOAD MORE

loadMoreBtn.addEventListener("click", function () {
    visibleLimit += 20;
    renderCountries(currentCountries, false);
});


// FILTER AND SORT

function getFilteredCountries() {

    const searchText = searchInput.value.trim().toLowerCase();
    const selectedRegion = regionFilter.value;

    let filtered = allCountries.filter(function (country) {

        const matchesName = country.name.toLowerCase().includes(searchText);

        const matchesRegion =
            selectedRegion === "" || country.region === selectedRegion;

        return matchesName && matchesRegion;

    });

    if (sortFilter.value === "population") {
        filtered.sort((a, b) => (b.population || 0) - (a.population || 0));
    }

    if (sortFilter.value === "area") {
        filtered.sort((a, b) => (b.area || 0) - (a.area || 0));
    }

    return filtered;
}

searchInput.addEventListener("input", function () {
    renderCountries(getFilteredCountries());
});

regionFilter.addEventListener("change", function () {
    renderCountries(getFilteredCountries());
});

sortFilter.addEventListener("change", function () {
    renderCountries(getFilteredCountries());
});


// FAVORITES AND COUNTRY CARD CLICK

container.addEventListener("click", async function (event) {

    const favoriteBtn = event.target.closest(".favorite-btn");

    if (favoriteBtn) {

        const name = favoriteBtn.dataset.countryName;

        if (favoriteCountries.includes(name)) {
            favoriteCountries = favoriteCountries.filter(item => item !== name);
        } else {
            favoriteCountries.push(name);
        }

        localStorage.setItem(
            "favoriteCountries",
            JSON.stringify(favoriteCountries)
        );

        favoriteBtn.textContent = favoriteCountries.includes(name)
            ? "❤️ Remove Favorite"
            : "🤍 Add Favorite";

        refreshCompareOptions();
        return;
    }

    const card = event.target.closest(".country-card");

    if (card) {
        showCountryDetails(card.dataset.countryCode);
    }

});


// SHOW FAVORITES AND ALL

function showFavorites() {

    const favorites = allCountries.filter(country =>
        favoriteCountries.includes(country.name)
    );

    renderCountries(favorites);
}

document.getElementById("showFavoritesBtn").addEventListener("click", showFavorites);
document.getElementById("navFavorites").addEventListener("click", showFavorites);

document.getElementById("showAllBtn").addEventListener("click", function () {
    searchInput.value = "";
    regionFilter.value = "";
    sortFilter.value = "";
    renderCountries(allCountries);
});




async function showCountryDetails(code) {

    countryDetails.hidden = false;
    detailsContent.textContent = "Loading country details...";

    try {

        const response = await fetch(
            "https://countries.dev/alpha/" + code
        );

        if (!response.ok) {
            throw new Error("Could not load country details");
        }

        const country = await response.json();

        detailsContent.replaceChildren();

        const name = document.createElement("h2");
        name.textContent = country.name;

        const flag = document.createElement("img");
        flag.src = country.flags?.svg || country.flags?.png || "";
        flag.alt = country.name + " flag";

        const capital = document.createElement("p");
        capital.textContent = "Capital: " + (country.capital || "N/A");

        const population = document.createElement("p");
        population.textContent =
            "Population: " + (country.population || 0).toLocaleString();

        const area = document.createElement("p");
        area.textContent =
            "Area: " + (country.area || 0).toLocaleString() + " km²";

        const languages = document.createElement("p");
        languages.textContent =
            "Languages: " +
            (country.languages
                ? Object.values(country.languages).map(item =>
                    typeof item === "string" ? item : item.name || "Unknown"
                ).join(", ")
                : "N/A");

        const currencies = document.createElement("p");
        currencies.textContent =
            "Currencies: " +
            (country.currencies
                ? Object.values(country.currencies).map(item =>
                    typeof item === "string" ? item : item.name || "Unknown"
                ).join(", ")
                : "N/A");

        const bordersTitle = document.createElement("h3");
        bordersTitle.textContent = "Border Countries";

        const borders = document.createElement("div");

        if (country.borders?.length) {

            country.borders.forEach(function (code) {
                const button = document.createElement("button");
                button.className = "border-chip";
                button.textContent = code;
                button.dataset.borderCode = code;
                borders.appendChild(button);
            });

        } else {
            borders.textContent = "No land borders";
        }

        const mapLink = document.createElement("a");
        mapLink.href = country.maps?.googleMaps ||
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(country.name);

        mapLink.textContent = "View on Google Maps";
        mapLink.target = "_blank";
        mapLink.rel = "noopener noreferrer";

        detailsContent.append(
            name, flag, capital, population, area,
            languages, currencies, bordersTitle, borders, mapLink
        );

    } catch (error) {
        detailsContent.textContent = "Error: " + error.message;
    }
}




detailsContent.addEventListener("click", function (event) {

    const button = event.target.closest(".border-chip");

    if (button) {
        showCountryDetails(button.dataset.borderCode);
    }

});




document.getElementById("closeDetailsBtn").addEventListener("click", function () {
    countryDetails.hidden = true;
});




function refreshCompareOptions() {

    [compareCountry1, compareCountry2].forEach(function (select) {

        const previousValue = select.value;
        select.replaceChildren();

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Select a country";
        select.appendChild(defaultOption);

        const favorites = allCountries.filter(country =>
            favoriteCountries.includes(country.name)
        );

        favorites.forEach(function (country) {
            const option = document.createElement("option");
            option.value = country.name;
            option.textContent = country.name;
            select.appendChild(option);
        });

        select.value = favoriteCountries.includes(previousValue)
            ? previousValue
            : "";

    });

}




function createCompareCard(country) {

    const card = document.createElement("div");
    card.className = "compare-card";

    const name = document.createElement("h3");
    name.textContent = country.name;

    const capital = document.createElement("p");
    capital.textContent = "Capital: " + (country.capital || "N/A");

    const region = document.createElement("p");
    region.textContent = "Region: " + (country.region || "N/A");

    const population = document.createElement("p");
    population.textContent =
        "Population: " + (country.population || 0).toLocaleString();

    const area = document.createElement("p");
    area.textContent =
        "Area: " + (country.area || 0).toLocaleString() + " km²";

    card.append(name, capital, region, population, area);

    return card;
}

document.getElementById("compareBtn").addEventListener("click", function () {

    const first = allCountries.find(country =>
        country.name === compareCountry1.value
    );

    const second = allCountries.find(country =>
        country.name === compareCountry2.value
    );

    compareResult.replaceChildren();

    if (!first || !second) {
        compareResult.textContent = "Please select two favourite countries.";
        return;
    }

    if (first.name === second.name) {
        compareResult.textContent = "Select two different countries.";
        return;
    }

    compareResult.append(
        createCompareCard(first),
        createCompareCard(second)
    );

});




document.getElementById("refreshBtn").addEventListener("click", function () {
    getCountryData();
});




getCountryData();
