/*
  Denne version bruger bundnavigation, så appen fungerer mere som en rigtig mobilapp.
  Brugeren ser kun én "skærm" ad gangen.
*/

const educations = [
  {
    id: 1,
    title: "HA Almen",
    area: "Økonomi",
    type: "Universitet",
    city: "København",
    description: "En bred erhvervsøkonomisk uddannelse med fokus på virksomhed, regnskab og strategi."
  },
  {
    id: 2,
    title: "Datamatiker",
    area: "IT",
    type: "Erhvervsakademi",
    city: "Aarhus",
    description: "Praktisk IT-uddannelse med fokus på programmering, systemudvikling og databaser."
  },
  {
    id: 3,
    title: "Markedsføringsøkonom",
    area: "Marketing",
    type: "Erhvervsakademi",
    city: "Odense",
    description: "Uddannelse med fokus på salg, markedsføring, kommunikation og forbrugeradfærd."
  },
  {
    id: 4,
    title: "Sygeplejerske",
    area: "Sundhed",
    type: "Professionsbachelor",
    city: "Aalborg",
    description: "Sundhedsfaglig uddannelse med fokus på omsorg, behandling og patientkontakt."
  },
  {
    id: 5,
    title: "Statskundskab",
    area: "Samfund",
    type: "Universitet",
    city: "Aarhus",
    description: "Uddannelse om politik, samfund, institutioner og internationale forhold."
  },
  {
    id: 6,
    title: "Softwareudvikling",
    area: "IT",
    type: "Professionsbachelor",
    city: "København",
    description: "Uddannelse med fokus på programmering, apps, databaser og digitale løsninger."
  },
  {
    id: 7,
    title: "International Business",
    area: "Økonomi",
    type: "Universitet",
    city: "Odense",
    description: "Uddannelse med fokus på handel, økonomi, globalisering og forretningsforståelse."
  }
];

// HTML-elementer
const educationList = document.getElementById("educationList");
const favoritesList = document.getElementById("favoritesList");
const suggestionsList = document.getElementById("suggestionsList");

const searchInput = document.getElementById("searchInput");
const areaFilter = document.getElementById("areaFilter");
const typeFilter = document.getElementById("typeFilter");
const cityFilter = document.getElementById("cityFilter");

const saveProfileBtn = document.getElementById("saveProfileBtn");
const profileMessage = document.getElementById("profileMessage");

const nameInput = document.getElementById("name");
const locationInput = document.getElementById("location");
const interestInput = document.getElementById("interest");
const gradeInput = document.getElementById("grade");

// Bundnavigation
const screens = document.querySelectorAll(".screen");
const navButtons = document.querySelectorAll(".nav-btn");

// localStorage keys
const FAVORITES_KEY = "studievejen_favorites";
const NOTES_KEY = "studievejen_notes";
const PROFILE_KEY = "studievejen_profile";

let favorites = JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
let notes = JSON.parse(localStorage.getItem(NOTES_KEY)) || {};
let profile = JSON.parse(localStorage.getItem(PROFILE_KEY)) || {};

// Skift skærm
navButtons.forEach(button => {
  button.addEventListener("click", () => {
    const targetScreen = button.dataset.screen;

    screens.forEach(screen => screen.classList.remove("active"));
    navButtons.forEach(btn => btn.classList.remove("active"));

    document.getElementById(targetScreen).classList.add("active");
    button.classList.add("active");
  });
});

// Indlæs profil
function loadProfile() {
  if (profile.name) nameInput.value = profile.name;
  if (profile.location) locationInput.value = profile.location;
  if (profile.interest) interestInput.value = profile.interest;
  if (profile.grade) gradeInput.value = profile.grade;
}

// Gem profil
saveProfileBtn.addEventListener("click", () => {
  profile = {
    name: nameInput.value.trim(),
    location: locationInput.value,
    interest: interestInput.value,
    grade: gradeInput.value
  };

  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  profileMessage.textContent = "Profilen er gemt.";
  renderSuggestions();
});

// Favorit-tjek
function isFavorite(id) {
  return favorites.includes(id);
}

// Tilføj/fjern favorit
function toggleFavorite(id) {
  if (isFavorite(id)) {
    favorites = favorites.filter(favId => favId !== id);
  } else {
    favorites.push(id);
  }

  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  renderEducations();
  renderFavorites();
  renderSuggestions();
}

// Gem note
function saveNote(id, text) {
  notes[id] = text;
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

// Kort til uddannelse
function createEducationCard(education) {
  const card = document.createElement("div");
  card.className = "education-card";

  const savedNote = notes[education.id] || "";

  card.innerHTML = `
    <h3>${education.title}</h3>
    <p class="education-meta">
      Område: ${education.area} | Type: ${education.type} | By: ${education.city}
    </p>
    <p>${education.description}</p>

    <div class="card-buttons">
      <button class="favorite-btn">
        ${isFavorite(education.id) ? "Fjern favorit" : "Gem som favorit"}
      </button>
    </div>

    <div class="note-box">
      <label>Personlige noter</label>
      <textarea placeholder="Skriv en note om uddannelsen...">${savedNote}</textarea>
      <button class="save-note-btn">Gem note</button>
    </div>
  `;

  const favoriteBtn = card.querySelector(".favorite-btn");
  const textarea = card.querySelector("textarea");
  const saveNoteBtn = card.querySelector(".save-note-btn");

  favoriteBtn.addEventListener("click", () => {
    toggleFavorite(education.id);
  });

  saveNoteBtn.addEventListener("click", () => {
    saveNote(education.id, textarea.value);
    alert("Noten er gemt.");
  });

  return card;
}

// Filtrering
function getFilteredEducations() {
  const searchValue = searchInput.value.toLowerCase();
  const selectedArea = areaFilter.value;
  const selectedType = typeFilter.value;
  const selectedCity = cityFilter.value;

  return educations.filter(education => {
    const matchesSearch =
      education.title.toLowerCase().includes(searchValue) ||
      education.description.toLowerCase().includes(searchValue);

    const matchesArea = selectedArea === "" || education.area === selectedArea;
    const matchesType = selectedType === "" || education.type === selectedType;
    const matchesCity = selectedCity === "" || education.city === selectedCity;

    return matchesSearch && matchesArea && matchesType && matchesCity;
  });
}

// Vis uddannelser
function renderEducations() {
  educationList.innerHTML = "";
  const filteredEducations = getFilteredEducations();

  if (filteredEducations.length === 0) {
    educationList.innerHTML = "<p>Ingen uddannelser matcher dine filtre.</p>";
    return;
  }

  filteredEducations.forEach(education => {
    educationList.appendChild(createEducationCard(education));
  });
}

// Vis favoritter
function renderFavorites() {
  favoritesList.innerHTML = "";

  const favoriteEducations = educations.filter(education =>
    favorites.includes(education.id)
  );

  if (favoriteEducations.length === 0) {
    favoritesList.innerHTML = "<p>Du har endnu ikke gemt nogen favoritter.</p>";
    return;
  }

  favoriteEducations.forEach(education => {
    favoritesList.appendChild(createEducationCard(education));
  });
}

// Personlige forslag
function renderSuggestions() {
  suggestionsList.innerHTML = "";

  if (!profile.interest && favorites.length === 0) {
    suggestionsList.innerHTML =
      "<p>Gem din profil eller nogle favoritter for at få personlige forslag.</p>";
    return;
  }

  const favoriteAreas = educations
    .filter(education => favorites.includes(education.id))
    .map(education => education.area);

  const suggestedEducations = educations.filter(education => {
    const matchesInterest = profile.interest && education.area === profile.interest;
    const matchesFavoriteArea = favoriteAreas.includes(education.area);
    return matchesInterest || matchesFavoriteArea;
  });

  const uniqueSuggestions = suggestedEducations.filter(
    (education, index, self) =>
      index === self.findIndex(e => e.id === education.id)
  );

  if (uniqueSuggestions.length === 0) {
    suggestionsList.innerHTML = "<p>Ingen forslag endnu.</p>";
    return;
  }

  uniqueSuggestions.forEach(education => {
    suggestionsList.appendChild(createEducationCard(education));
  });
}

// Event listeners
searchInput.addEventListener("input", renderEducations);
areaFilter.addEventListener("change", renderEducations);
typeFilter.addEventListener("change", renderEducations);
cityFilter.addEventListener("change", renderEducations);

// Start app
loadProfile();
renderEducations();
renderFavorites();
renderSuggestions();