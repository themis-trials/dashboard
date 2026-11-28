// ==========================================================
// POKÉPLAZA — CONFIGURATION NAVIGATION
// ==========================================================

const RUBRIQUES = [
  {
    titre: "Pokémon",
    liens: [
      { nom: "Pokédex", icone: "fa-solid fa-book-open", url: "pokedex.html" },
      { nom: "Pokémon d'Eleftheria", icone: "fa-solid fa-heart", url: "pokemon-eleftheria.html" },
    ],
  },
  {
    titre: "Social",
    liens: [
      { nom: "Défi des écuries", icone: "fa-solid fa-trophy", url: "defi-ecuries.html" },
      { nom: "Marché noir", icone: "fa-solid fa-store", url: "marche-noir.html" },
      { nom: "Brocante", icone: "fa-solid fa-box-open", url: "brocante.html" },
      { nom: "Échanges", icone: "fa-solid fa-right-left", url: "echanges.html" },
      { nom: "Wishlist", icone: "fa-solid fa-star", url: "wishlist.html" },
    ],
  },
  {
    titre: "Mes outils",
    liens: [
      { nom: "Gestion des RPs", icone: "fa-solid fa-book", url: "gestion-rps.html" },
      { nom: "Éditeur de texte", icone: "fa-solid fa-pen", url: "editeur-texte.html" },
      { nom: "Liste des CTs", icone: "fa-solid fa-star", url: "liste-ct.html" },
    ],
  },
];

// ==========================================================
// POKÉPLAZA — RÉCUPÉRATION PAGE ACTUELLE
// ==========================================================

export function getPageActuelle() {
  const pageActuelle = window.location.pathname.split("/").pop();

  for (const rubrique of RUBRIQUES) {
    const lien = rubrique.liens.find((lien) => lien.url === pageActuelle);

    if (lien) return lien.nom;
  }

  return "Accueil";
}

// ==========================================================
// POKÉPLAZA — GÉNÉRATION NAVIGATION
// ==========================================================

export function creerNavigation() {
  // = CONTENEUR

  const nav = document.querySelector("#dashboard-sidebar");

  if (!nav) return;

  nav.innerHTML = "";

  // = LOGO

  const brand = document.createElement("div");
  brand.className = "sidebar__brand";

  const logo = document.createElement("a");
  logo.className = "sidebar__logo";
  logo.href = "home.html";
  logo.textContent = "T";
  logo.setAttribute("aria-label", "Poképlaza - Accueil");

  brand.append(logo);
  nav.append(brand);

  // = MENU

  const menu = document.createElement("div");
  menu.className = "sidebar__menu";

  const pageActuelle = window.location.pathname.split("/").pop();

  RUBRIQUES.forEach((rubrique) => {
    const groupe = document.createElement("div");
    groupe.className = "sidebar__group";

    // > TITRE

    const titre = document.createElement("p");
    titre.className = "sidebar__heading";
    titre.textContent = rubrique.titre;

    groupe.append(titre);

    // > LIENS

    rubrique.liens.forEach((lien) => {
      const item = document.createElement("a");

      item.className = "sidebar__link";
      item.href = lien.url;
      item.title = lien.nom;

      // Page active

      if (pageActuelle === lien.url) {
        item.classList.add("is-active");
        item.setAttribute("aria-current", "page");
      }

      // Icône

      const icone = document.createElement("i");
      icone.className = `sidebar__icon ${lien.icone}`;
      icone.setAttribute("aria-hidden", "true");

      // Nom

      const label = document.createElement("span");
      label.className = "sidebar__label";
      label.textContent = lien.nom;

      item.append(icone, label);
      groupe.append(item);
    });

    menu.append(groupe);
  });

  nav.append(menu);

  // = BOUTON DE RÉDUCTION

  const footer = document.createElement("div");
  footer.className = "sidebar__footer";

  const toggle = document.createElement("button");
  toggle.className = "sidebar__toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-label", "Réduire la navigation");
  toggle.setAttribute("aria-expanded", "true");
  toggle.setAttribute("aria-controls", "dashboard-sidebar");

  const toggleIcon = document.createElement("i");
  toggleIcon.className = "sidebar__toggle-icon fa-solid fa-chevron-left";
  toggleIcon.setAttribute("aria-hidden", "true");

  const toggleLabel = document.createElement("span");
  toggleLabel.className = "sidebar__label";
  toggleLabel.textContent = "Réduire";

  toggle.append(toggleIcon, toggleLabel);
  footer.append(toggle);
  nav.append(footer);

  // = INTERACTION

  toggle.addEventListener("click", () => {
    const reduite = nav.classList.toggle("is-collapsed");

    // État de la grille
    document.body.classList.toggle("sidebar-collapsed", reduite);

    // Accessibilité
    toggle.setAttribute("aria-expanded", String(!reduite));
    toggle.setAttribute("aria-label", reduite ? "Développer la navigation" : "Réduire la navigation");

    // Texte
    toggleLabel.textContent = reduite ? "Développer" : "Réduire";

    // Icône
    toggleIcon.className = reduite ? "sidebar__toggle-icon fa-solid fa-chevron-right" : "sidebar__toggle-icon fa-solid fa-chevron-left";
  });
}
