// ==========================================================
// POKÉPLAZA — GÉNÉRATION CARDS
// ==========================================================

// = CONFIGURATION

const SELECTORS = {
  data: "#cards-data",
  container: "#cards-container",
};

// = RÉCUPÉRATION DES DONNÉES

function getCardsData() {
  const script = document.querySelector(SELECTORS.data);

  if (!script) {
    console.error("POKÉPLAZA — Données des cards introuvables.");
    return null;
  }

  try {
    return JSON.parse(script.textContent);
  } catch (error) {
    console.error("POKÉPLAZA — JSON des cards invalide :", error);
    return null;
  }
}

// = CRÉATION D'UNE CARD

function creerCard(card) {
  const element = document.createElement("a");
  element.className = "cards__item";
  element.href = card.url;

  // > TAG

  if (card.category) {
    const tag = document.createElement("span");
    tag.className = "cards__tag";
    tag.textContent = card.category;

    element.append(tag);
  }

  // > ICÔNE

  if (card.icon) {
    const icone = document.createElement("i");
    icone.className = `cards__icon ${card.icon}`;
    icone.setAttribute("aria-hidden", "true");

    element.append(icone);
  }

  // > TITRE

  const titre = document.createElement("h3");
  titre.className = "cards__title";
  titre.textContent = card.title;

  element.append(titre);

  // > DESCRIPTION

  if (card.description) {
    const description = document.createElement("p");
    description.className = "cards__description";
    description.textContent = card.description;

    element.append(description);
  }

  return element;
}

// = CRÉATION DES SECTIONS

function creerSection(categorie, cards, index) {
  const section = document.createElement("section");
  section.className = "cards__section";
  section.dataset.category = categorie.id;

  // > TITRE DE SECTION

  if (index !== 0) {
    const separateur = document.createElement("hr");
    separateur.className = "cards__divider";

    section.append(separateur);
  }

  // > LISTE DES CARDS

  const liste = document.createElement("div");
  liste.className = "cards__list";

  cards.forEach((card) => {
    liste.append(creerCard(card));
  });

  section.append(liste);

  return section;
}

// = GÉNÉRATION

export function creerCards() {
  const container = document.querySelector(SELECTORS.container);

  if (!container) return;

  const data = getCardsData();

  if (!data || !Array.isArray(data.categories) || !Array.isArray(data.cards)) {
    return;
  }

  container.innerHTML = "";

  // > REGROUPEMENT PAR CATÉGORIE

  data.categories.forEach((categorie, index) => {
    const cards = data.cards.filter((card) => card.category === categorie.id);

    if (cards.length === 0) return;

    container.append(creerSection(categorie, cards, index));
  });
}
