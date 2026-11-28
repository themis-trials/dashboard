import { Dropdown } from "https://themis-trials.github.io/dashboard/assets/js/librairies/dropdown.js";
import { Filters } from "https://themis-trials.github.io/dashboard/assets/js/librairies/filters.js";
import { Tooltip } from "https://themis-trials.github.io/dashboard/assets/js/librairies/tooltip.js";

// ==========================================================
// POKÉPLAZA — POKÉDEX
// ==========================================================

// = CONFIGURATION

const POKEDEX_SHEETS = ["https://opensheet.elk.sh/1MVWTjX6bKpFbxi9wcDWNlwmLTWL-P1wXSk-aHHpXhAY/pokedexSansMega", "https://opensheet.elk.sh/1MVWTjX6bKpFbxi9wcDWNlwmLTWL-P1wXSk-aHHpXhAY/legendaires"];

const MEMBERS_URL = "https://7gr.sixtine-rpg.fr/themis-trials/dashboard/membres.php";
const EVOLUTION_ITEMS_URL = "https://opensheet.elk.sh/1fe7PDfHyIdCNn4zq34xA8pwcjlwnhq-Fx1VnoBgkykg/evolution";

// = CACHE

const CACHE_VERSION = "v1";

const CACHE_DURATION = {
  pokedex: 12 * 60 * 60 * 1000,
  membres: 5 * 60 * 1000,
};

// = MAPPINGS

const ZONE_MAPPING = {
  "Abbaye de Noircastel": "",
  "Baie des Coquillages": "",
  "Bois Sacrés": "",
  "Canyon du Minotaure": "",
  "Cascade Combat": "",
  "Centre d'Egos": "",
  "Centre de Recyclage": "",
  "Cimes Hurlantes": "",
  "Clairière des Monolithes": "",
  "Collines Viticoles": "f72",
  "Docks Oubliés": "",
  "Faille Sigma": "",
  "Falaises Blanches": "",
  "Forêt Méditerranéenne": "",
  "Forêt Pétrifiée": "",
  "Grotte de Verre": "",
  "Îlots Cendre-Noire": "",
  "Jardin Botanique": "",
  "Lac Opalin": "",
  "Le Belvédère": "",
  "Méga-Tortank": "",
  "Mer Intérieure Évaporée": "",
  "Mine Gelée": "",
  "Montagne Chevroum": "",
  "Palestre Ancienne": "",
  Paradoxe: "",
  "Parc Naturel": "",
  "Parc Technologique Extérieur": "",
  "Plaines de Valoria": "",
  "Plateau des Éclairs": "",
  "Prairie Fleurie": "",
  "Ruines envahies": "",
  "Sanctuaire Souterrain": "",
  "Sentier des Cendres": "",
  "Sources Cristallines": "",
  "Terres agricoles": "",
  "Tombeaux Mycéniens": "",
  "Usines Abandonnées": "",
  "Vallée des Miels": "",
  Wonderland: "",
};

// = OPTIONS

const RARETE_OPTIONS = [
  { id: "Commun", nom: "Commun" },
  { id: "Peu commun", nom: "Peu commun" },
  { id: "Rare", nom: "Rare" },
];

const TYPE_OPTIONS = ["Plante", "Poison", "Feu", "Vol", "Eau", "Insecte", "Ténèbres", "Normal", "Électrik", "Psy", "Sol", "Glace", "Acier", "Combat", "Roche", "Dragon", "Fée", "Spectre"].map(
  (type) => ({
    id: type,
    nom: type,
  }),
);

const STATUT_OPTIONS = [
  { id: "capturable", nom: "Capturable" },
  { id: "stade 1", nom: "Stade 1" },
  { id: "stade final", nom: "Stade final" },
  { id: "légendaire", nom: "Légendaire" },
  { id: "fossile", nom: "Fossile" },
  { id: "paradoxe", nom: "Paradoxe" },
];

const GEN_OPTIONS = [
  ...Array.from({ length: 9 }, (_, index) => ({
    id: String(index + 1),
    nom: `Génération ${index + 1}`,
  })),
  { id: "régionales", nom: "Régionales" },
];

const POSSESSION_OPTIONS = [
  { id: "possede", nom: "Possédé par un joueur" },
  { id: "non-possede", nom: "Non possédé" },
];

// ==========================================================
// POKÉPLAZA — DONNÉES
// ==========================================================

let pokedexData = [];

let pokedexById = new Map();
let pokedexIndex = new Map();

let pokedexOwners = new Map();
let membresData = [];

let evolutionItems = [];
let evolutionItemsByName = new Map();

const filtresActifs = {
  recherche: "",
  type: [],
  rarete: [],
  categorie: [],
  zone: [],
  statut: [],
  gen: [],
  ecurie: [],
  possession: [],
};

// ==========================================================
// POKÉPLAZA — UTILITAIRES
// ==========================================================

// = ÉCHAPPEMENT HTML

function echapperHTML(value = "") {
  const caracteres = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return String(value ?? "").replace(/[&<>"']/g, (char) => caracteres[char]);
}

// = NORMALISATION

function normaliserTexte(value = "") {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr")
    .trim();
}

// > Clé de comparaison des écuries

function normaliserCleEcurie(value = "") {
  return normaliserTexte(value)
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]/g, "");
}

// = VALEURS RENSEIGNÉES

function estRenseigne(value) {
  return value != null && !["", "/"].includes(String(value).trim());
}

// = CACHE LOCALSTORAGE

function obtenirCache(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function enregistrerCache(key, data) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        timestamp: Date.now(),
        data,
      }),
    );
  } catch (error) {
    console.warn("Poképlaza : impossible d'enregistrer le cache.", error);
  }
}

// = RÉCUPÉRATION JSON

async function recupererJSON(url, dureeCache = CACHE_DURATION.pokedex) {
  const cacheKey = `pokep-plaza:${CACHE_VERSION}:${url}`;
  const cache = obtenirCache(cacheKey);

  const cacheDisponible = cache?.data != null;
  const cacheValide = cacheDisponible && Date.now() - cache.timestamp < dureeCache;

  if (cacheValide) return cache.data;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status} : ${url}`);
    }

    const data = await response.json();

    enregistrerCache(cacheKey, data);

    return data;
  } catch (error) {
    if (cacheDisponible) {
      console.warn("Poképlaza : utilisation des données en cache.", error);
      return cache.data;
    }

    throw error;
  }
}

// = VALEURS UNIQUES

function obtenirValeursUniques(data, propriete) {
  return [...new Set(data.map((item) => String(item[propriete] ?? "").trim()).filter(estRenseigne))].sort((a, b) => a.localeCompare(b, "fr"));
}

// = GÉNÉRATION DES OPTIONS

function genererOptions(mapping, valeurs) {
  return valeurs.map((valeur) => ({
    id: valeur,
    nom: mapping[valeur] || valeur,
  }));
}

// = EXTRACTION DES VALEURS SÉLECTIONNÉES

function extraireValeursFiltre(value, selected) {
  const source = Array.isArray(value) ? value : Array.isArray(selected) ? selected : value == null ? [] : [value];

  return source
    .map((item) => (item && typeof item === "object" ? (item.id ?? item.value ?? "") : item))
    .filter(estRenseigne)
    .map(String);
}

// = GÉNÉRATION D'INFORMATIONS HTML

function genererInformations(informations, classe) {
  return informations
    .filter(([, value]) => estRenseigne(value))
    .map(
      ([, value, sousClasse]) => `
      <div
        class="${classe}__${sousClasse}"
        ${sousClasse === "rarete" ? `data-rarete="${echapperHTML(value)}"` : ""}
      >
        ${echapperHTML(value)}
      </div>
    `,
    )
    .join("");
}

// ==========================================================
// POKÉPLAZA — ÉCURIES
// ==========================================================

// = CONSTRUCTION DES ÉCURIES

function construireEcuries(membres) {
  const groupes = new Map();

  membres.forEach((member) => {
    const nom = String(member.ecurie ?? "").trim();

    if (!estRenseigne(nom)) return;

    const cle = normaliserCleEcurie(nom);

    if (!cle) return;

    if (!groupes.has(cle)) {
      groupes.set(cle, []);
    }

    const variantes = groupes.get(cle);

    if (!variantes.includes(nom)) {
      variantes.push(nom);
    }
  });

  return new Map(
    [...groupes.entries()].map(([cle, variantes]) => {
      const nom = variantes.sort((a, b) => {
        const aAmpersand = a.includes("&");
        const bAmpersand = b.includes("&");

        if (aAmpersand !== bAmpersand) {
          return aAmpersand ? -1 : 1;
        }

        return a.localeCompare(b, "fr");
      })[0];

      return [cle, nom];
    }),
  );
}

// = OPTIONS DU FILTRE

function obtenirOptionsEcuries() {
  return [...construireEcuries(membresData)]
    .filter(([, nom]) => normaliserTexte(nom) !== "aucune")
    .map(([id, nom]) => ({ id, nom }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

// ==========================================================
// POKÉPLAZA — TYPES
// ==========================================================

// = GÉNÉRATION

function genererTypes(pokemon, classe = "pokedex__types") {
  const types = ["type 1", "type 2"].map((key) => pokemon[key]).filter(estRenseigne);

  if (!types.length) return "";

  return `
    <div class="${classe}">
      ${types
        .map(
          (type) => `
        <span class="pokedex__type" data-type="${echapperHTML(type)}">
          ${echapperHTML(type)}
        </span>
      `,
        )
        .join("")}
    </div>
  `;
}

// ==========================================================
// POKÉPLAZA — DONNÉES POKÉDEX
// ==========================================================

// = RÉCUPÉRATION DES OBJETS D'ÉVOLUTION

async function recupererObjetsEvolution() {
  try {
    const data = await recupererJSON(EVOLUTION_ITEMS_URL);

    evolutionItems = Array.isArray(data) ? data : [];

    evolutionItemsByName = new Map(evolutionItems.filter((item) => estRenseigne(item.nom_fr)).map((item) => [normaliserTexte(item.nom_fr), item]));

    return evolutionItems;
  } catch (error) {
    console.warn("Poképlaza : impossible de récupérer les objets d'évolution.", error);

    evolutionItems = [];
    evolutionItemsByName = new Map();

    return [];
  }
}

// = RÉCUPÉRATION DES POKÉMON

async function recupererPokemon() {
  const resultats = await Promise.all(POKEDEX_SHEETS.map((url) => recupererJSON(url, CACHE_DURATION.pokedex)));

  return resultats.flat().sort((a, b) => String(a.id).localeCompare(String(b.id), "fr", { numeric: true }));
}

// = INDEXATION

function indexerPokemon(pokemon) {
  pokedexById = new Map();
  pokedexIndex = new Map();

  pokemon.forEach((item) => {
    const id = String(item.id);

    pokedexById.set(id, item);

    pokedexIndex.set(id, {
      recherche: normaliserTexte(`${item.nom ?? ""} ${item.nom_en ?? ""}`),
      types: ["type 1", "type 2"]
        .map((key) => item[key])
        .filter(estRenseigne)
        .map(normaliserTexte),
    });
  });
}

// ==========================================================
// POKÉPLAZA — CARTES
// ==========================================================

// = GÉNÉRATION

function creerCardPokemon(pokemon) {
  const card = document.createElement("article");
  const nom = pokemon.nom || pokemon.nom_en || "Pokémon";

  card.className = "pokedex__card";

  card.dataset.id = pokemon.id;
  card.dataset.statut = pokemon.statut || "";
  card.dataset.gen = pokemon.gen || "";
  card.dataset.categorie = pokemon.categorie || "";
  card.dataset.zone = pokemon.zone || "";

  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Voir la fiche de ${nom}`);

  card.innerHTML = `
    ${
      estRenseigne(pokemon.id)
        ? `
      <span class="pokedex__id">
        #${String(pokemon.id).padStart(3, "0")}
      </span>
    `
        : ""
    }

    ${
      estRenseigne(pokemon.sprite)
        ? `
      <img
        class="pokedex__sprite-card"
        src="${echapperHTML(pokemon.sprite)}"
        alt="${echapperHTML(nom)}"
        loading="lazy"
      >
    `
        : ""
    }

    ${
      estRenseigne(pokemon.nom)
        ? `
      <h3 class="pokedex__name_fr">
        ${echapperHTML(pokemon.nom)}
      </h3>
    `
        : ""
    }

    ${
      estRenseigne(pokemon.nom_en)
        ? `
      <h3 class="pokedex__name_en">
        ${echapperHTML(pokemon.nom_en)}
      </h3>
    `
        : ""
    }

    ${genererTypes(pokemon)}
  `;

  return card;
}

// = AFFICHAGE PROGRESSIF

async function afficherCardsProgressivement(container, pokemon, tailleLot = 60) {
  container.replaceChildren();

  for (let index = 0; index < pokemon.length; index += tailleLot) {
    const fragment = document.createDocumentFragment();

    pokemon.slice(index, index + tailleLot).forEach((item) => {
      fragment.appendChild(creerCardPokemon(item));
    });

    container.appendChild(fragment);

    if (index + tailleLot < pokemon.length) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  }
}

// = AFFICHAGE DU POKÉDEX

async function afficherPokedex() {
  const container = document.querySelector("#pokedex-container");

  if (!container) return;

  container.setAttribute("aria-busy", "true");
  container.innerHTML = '<p class="pokedex__loading">Chargement du Pokédex...</p>';

  try {
    const [pokemon] = await Promise.all([recupererPokemon(), recupererObjetsEvolution()]);

    pokedexData = pokemon;

    indexerPokemon(pokedexData);

    // > PROPRIÉTAIRES

    const chargementProprietaires = chargerProprietairesPokemon();

    // > CARTES

    await afficherCardsProgressivement(container, pokedexData);

    await chargementProprietaires;

    // > FILTRES

    await initialiserFiltresPokemon();

    filtrerPokemon();
  } catch (error) {
    console.error("Erreur Pokédex :", error);

    container.innerHTML = `
      <p class="pokedex__error">
        Impossible de charger le Pokédex.
      </p>
    `;
  } finally {
    container.setAttribute("aria-busy", "false");
  }
}

// ==========================================================
// POKÉPLAZA — RECHERCHE
// ==========================================================

// = INITIALISATION

function initialiserRecherchePokemon() {
  const input = document.querySelector("#pokedex-search");

  if (!input) return;

  input.addEventListener("input", () => {
    filtresActifs.recherche = input.value;
    programmerFiltrage();
  });
}

// ==========================================================
// POKÉPLAZA — FILTRES
// ==========================================================

// = CONFIGURATIONS

function obtenirConfigurationsFiltres() {
  return [
    {
      key: "type",
      title: "Types",
      options: TYPE_OPTIONS,
      display: "buttons",
    },
    {
      key: "rarete",
      title: "Rareté",
      options: RARETE_OPTIONS,
      display: "buttons",
    },
    {
      key: "categorie",
      title: "Catégorie",
      options: genererOptions({}, obtenirValeursUniques(pokedexData, "categorie")),
      type: "dropdown",
    },
    {
      key: "zone",
      title: "Zone",
      options: genererOptions(ZONE_MAPPING, obtenirValeursUniques(pokedexData, "zone")),
      type: "dropdown",
    },
    {
      key: "statut",
      title: "Statut",
      options: STATUT_OPTIONS,
      display: "buttons",
    },
    {
      key: "gen",
      title: "Génération",
      options: GEN_OPTIONS,
      display: "buttons",
    },
    {
      key: "ecurie",
      title: "Écurie",
      options: obtenirOptionsEcuries(),
      display: "buttons",
    },
    {
      key: "possession",
      title: "Possession",
      options: POSSESSION_OPTIONS,
      display: "buttons",
    },
  ].map((config) => ({
    ...config,
    selector: `#pokedex-filter-${config.key}`,
  }));
}

// = INITIALISATION

async function initialiserFiltresPokemon() {
  const configurations = obtenirConfigurationsFiltres();

  await Promise.all(
    configurations.map((config) => {
      if (!document.querySelector(config.selector)) return;

      const options = {
        container: config.selector,
        mode: "multiple",
        options: config.options,

        onChange: (value, selected) => {
          filtresActifs[config.key] = extraireValeursFiltre(value, selected);
          programmerFiltrage();
        },
      };

      if (config.type === "dropdown") {
        const libelle = config.key === "categorie" ? "catégories" : "zones";

        return Dropdown.create({
          ...options,
          type: "filter",
          search: true,
          placeholder: `Toutes les ${libelle}`,
        });
      }

      return Filters.create({
        ...options,
        title: config.title,
        display: config.display,
        search: config.search ?? false,
        selectAll: config.selectAll ?? false,
        clear: config.clear ?? false,
      });
    }),
  );
}

// = COMPARAISON DES FILTRES

function correspondFiltre(valeur, selections) {
  if (!selections.length) return true;

  const valeurNormalisee = normaliserTexte(valeur);

  return selections.some((selection) => normaliserTexte(selection) === valeurNormalisee);
}

// = FILTRAGE PROGRAMMÉ

let filtrageEnAttente = false;

function programmerFiltrage() {
  if (filtrageEnAttente) return;

  filtrageEnAttente = true;

  requestAnimationFrame(() => {
    filtrageEnAttente = false;
    filtrerPokemon();
  });
}

// = FILTRAGE

function filtrerPokemon() {
  const cards = document.querySelectorAll("#pokedex-container .pokedex__card");

  const recherche = normaliserTexte(filtresActifs.recherche);
  const typesSelectionnes = filtresActifs.type.map(normaliserTexte);

  cards.forEach((card) => {
    const id = String(card.dataset.id);
    const pokemon = pokedexById.get(id);
    const index = pokedexIndex.get(id);

    if (!pokemon || !index) {
      card.hidden = true;
      return;
    }

    // > RECHERCHE

    const correspondRecherche = !recherche || index.recherche.includes(recherche);

    // > TYPES

    const correspondType = !typesSelectionnes.length || typesSelectionnes.some((type) => index.types.includes(type));

    // > FILTRES SIMPLES

    const correspondRarete = correspondFiltre(pokemon.rare, filtresActifs.rarete);
    const correspondCategorie = correspondFiltre(pokemon.categorie, filtresActifs.categorie);
    const correspondZone = correspondFiltre(pokemon.zone, filtresActifs.zone);
    const correspondStatut = correspondFiltre(pokemon.statut, filtresActifs.statut);
    const correspondGen = correspondFiltre(pokemon.gen, filtresActifs.gen);

    // > FILTRE ÉCURIE

    const proprietaires = pokedexOwners.get(id) || [];

    const correspondEcurie = !filtresActifs.ecurie.length || proprietaires.some((owner) => filtresActifs.ecurie.includes(owner.ecurieKey));

    // > FILTRE POSSESSION

    const possede = proprietaires.length > 0;

    const correspondPossession = !filtresActifs.possession.length || filtresActifs.possession.some((valeur) => (valeur === "possede" ? possede : !possede));

    // > RÉSULTAT

    card.hidden = !(
      correspondRecherche &&
      correspondType &&
      correspondRarete &&
      correspondCategorie &&
      correspondZone &&
      correspondStatut &&
      correspondGen &&
      correspondEcurie &&
      correspondPossession
    );
  });
}

// = MODAL DES FILTRES

function initialiserFiltresModal() {
  const button = document.querySelector("#pokedex-filter-toggle");
  const modal = document.querySelector("#pokedex-filter-panel");

  if (!button || !modal) return;

  const panel = modal.querySelector(".pokedex-filter-modal__panel");
  const closeButtons = modal.querySelectorAll("[data-close-filters]");

  if (!panel) return;

  let previousOverflow = "";

  // > OUVERTURE

  function ouvrirFiltres() {
    if (!modal.hidden) return;

    previousOverflow = document.body.style.overflow;

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");

    button.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      modal.classList.add("is-open");
    });

    modal.querySelector(".pokedex-filter-modal__close")?.focus();
  }

  // > FERMETURE

  function fermerFiltres() {
    if (modal.hidden) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    button.setAttribute("aria-expanded", "false");
    document.body.style.overflow = previousOverflow;

    // > FIN DE L'ANIMATION

    setTimeout(() => {
      if (!modal.classList.contains("is-open")) {
        modal.hidden = true;
        button.focus();
      }
    }, 300);
  }

  // > ÉVÉNEMENTS

  button.addEventListener("click", ouvrirFiltres);

  closeButtons.forEach((element) => {
    element.addEventListener("click", fermerFiltres);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      fermerFiltres();
    }
  });
}

// ==========================================================
// POKÉPLAZA — PROPRIÉTAIRES
// ==========================================================

// = RÉCUPÉRATION

async function recupererProprietairesPokemon() {
  const data = await recupererJSON(MEMBERS_URL, CACHE_DURATION.membres);

  if (!data.success || !Array.isArray(data.posts)) {
    throw new Error("Impossible de récupérer les propriétaires.");
  }

  membresData = data.posts.filter((member) => member?.username);

  const ecuries = construireEcuries(membresData);
  const proprietaires = new Map();

  membresData.forEach((member) => {
    const pokemonList = member?.trainer_card?.pokemon;

    if (!Array.isArray(pokemonList)) return;

    // > INFORMATIONS DU MEMBRE

    const ecurie = String(member.ecurie ?? "").trim();
    const ecurieKey = normaliserCleEcurie(ecurie);

    const ownerId = String(member.user_id ?? `${member.username}-${member.joueur ?? ""}`);

    const owner = {
      userId: member.user_id,
      joueur: estRenseigne(member.joueur) ? member.joueur : "",
      personnage: member.username,
      avatar: member.avatar_link || "",
      couleur: member.groupe?.groupcolor || "#808080",
      ecurie: ecuries.get(ecurieKey) || ecurie,
      ecurieKey,
      origine: member.origine || "",
      occupation: member.occupation || "",
      surnoms: [],
    };

    // > POKÉMON DU MEMBRE

    pokemonList.forEach((pokemon) => {
      const pokemonId = String(pokemon.d ?? "").trim();

      if (!pokemonId) return;

      if (!proprietaires.has(pokemonId)) {
        proprietaires.set(pokemonId, new Map());
      }

      const liste = proprietaires.get(pokemonId);

      if (!liste.has(ownerId)) {
        liste.set(ownerId, {
          ...owner,
          surnoms: [],
        });
      }

      const proprietaire = liste.get(ownerId);
      const surnom = String(pokemon.n ?? "").trim();

      if (surnom && !proprietaire.surnoms.includes(surnom)) {
        proprietaire.surnoms.push(surnom);
      }
    });
  });

  return new Map([...proprietaires].map(([id, owners]) => [id, [...owners.values()]]));
}

// = CHARGEMENT

async function chargerProprietairesPokemon() {
  try {
    pokedexOwners = await recupererProprietairesPokemon();

    console.info(`Poképlaza : ${pokedexOwners.size} espèces possédées.`);

    // > ACTUALISATION DE LA MODAL

    const modal = document.querySelector("#pokedex-modal");

    if (modal?.classList.contains("is-open")) {
      ouvrirModalPokemon(modal.dataset.pokemonId, { focus: false });
    }

    // > ACTUALISATION DES FILTRES

    programmerFiltrage();
  } catch (error) {
    console.error("Erreur propriétaires Pokémon :", error);

    pokedexOwners = new Map();
    membresData = [];
  }
}

// = GÉNÉRATION D'UN PROPRIÉTAIRE

function genererProprietaire(owner) {
  const avatar = owner.avatar
    ? `
      <img
        class="themis-tooltip__avatar"
        src="${echapperHTML(owner.avatar)}"
        alt="${echapperHTML(owner.joueur || owner.personnage)}"
        loading="lazy"
      >
    `
    : `
      <span class="themis-tooltip__avatar--empty">
        <i class="fa-solid fa-user"></i>
      </span>
    `;

  const userId = Number.parseInt(owner.userId, 10);
  const profilUrl = `https://themistrials.forumactif.com/u${Number.isFinite(userId) ? userId : 0}`;

  return `
    <span
      class="themis-tooltip"
      data-position="top"
      data-tooltip-toggle
      style="--member-color: ${echapperHTML(owner.couleur)}"
    >
      <a
        class="themis-tooltip__trigger"
        href="${profilUrl}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Voir le profil de ${echapperHTML(owner.joueur || owner.personnage)}"
      >
        ${avatar}
      </a>

      <span class="themis-tooltip__content">
        <span
          class="themis-tooltip__owner-character"
          style="--member-color: ${echapperHTML(owner.couleur)}"
        >
          ${echapperHTML(owner.personnage)}
        </span>

        ${
          estRenseigne(owner.ecurie)
            ? `
          <span class="themis-tooltip__owner-ecurie">
            ${echapperHTML(owner.ecurie)}
          </span>
        `
            : ""
        }
      </span>
    </span>
  `;
}

// = AFFICHAGE DES PROPRIÉTAIRES

function genererProprietaires(pokemon) {
  const proprietaires = pokedexOwners.get(String(pokemon.id)) || [];

  const contenu = proprietaires.length ? proprietaires.map(genererProprietaire).join("") : "<p>Aucun propriétaire recensé.</p>";

  return `
    <section class="themis-tooltip__owners">
      <h3>Propriétaires</h3>

      <div class="themis-tooltip__owners-list">
        ${contenu}
      </div>
    </section>
  `;
}

// ==========================================================
// POKÉPLAZA — ÉVOLUTION
// ==========================================================

// = GÉNÉRATION D'UN POKÉMON

function genererPokemonEvolution(pokemon, classe = "", cliquable = true) {
  if (!pokemon) return "";

  const balise = cliquable ? "button" : "div";

  const attributs = cliquable
    ? `
      type="button"
      data-pokemon-id="${echapperHTML(pokemon.id)}"
      aria-label="Voir la fiche de ${echapperHTML(pokemon.nom)}"
    `
    : 'tabindex="-1"';

  return `
    <${balise}
      class="pokedex-modal__evolution-item ${classe}"
      ${attributs}
    >
      <div class="pokedex-modal__evolution-content">
        ${
          estRenseigne(pokemon.sprite)
            ? `
          <img
            src="${echapperHTML(pokemon.sprite)}"
            alt=""
            loading="lazy"
          >
        `
            : ""
        }

        <strong>${echapperHTML(pokemon.nom)}</strong>
      </div>
    </${balise}>
  `;
}

// = GÉNÉRATION D'UNE FLÈCHE

function genererFlecheEvolution(orientation = "next") {
  const icone = orientation === "previous" ? "fa-arrow-left" : "fa-arrow-right";

  return `
    <span
      class="pokedex-modal__evolution-arrow ${orientation}"
      aria-hidden="true"
    >
      <i class="fa-solid ${icone}"></i>
    </span>
  `;
}

// = GÉNÉRATION DE LA CONDITION D'ÉVOLUTION

function genererConditionEvolution(condition) {
  if (!estRenseigne(condition)) return "";

  const texte = condition.replace(/^rang\s*/i, "").trim();
  const conditionNormalisee = normaliserTexte(texte);

  // > CONDITIONS AVEC TITLE

  const genererConditionTitle = (contenu) => `
    <span
      class="pokedex-modal__evolution-condition"
      title="${echapperHTML(texte)}"
    >
      ${contenu}
    </span>
  `;

  // > BONHEUR

  if (conditionNormalisee === "bonheur") {
    return genererConditionTitle('<i class="fa-solid fa-heart" aria-hidden="true"></i>');
  }

  // > LIEU

  if (/^rp\s+à\s+/i.test(texte)) {
    return `
      <span
        class="pokedex-modal__evolution-condition themis-tooltip"
        data-position="left"
        style="--member-color: var(--color-primary, #808080)"
      >
        <span class="themis-tooltip__trigger">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
        </span>

        <span class="themis-tooltip__content">
          ${echapperHTML(texte)}
        </span>
      </span>
    `;
  }

  // > OBJET

  const objet = evolutionItemsByName.get(conditionNormalisee);

  if (objet && estRenseigne(objet.img)) {
    return genererConditionTitle(`
      <img
        src="${echapperHTML(objet.img)}"
        alt="${echapperHTML(texte)}"
        loading="lazy"
      >
    `);
  }

  // > TEXTE PAR DÉFAUT

  return genererConditionTitle(echapperHTML(texte));
}

// = GÉNÉRATION D'UNE ÉVOLUTION FUTURE

function genererEvolutionNext(pokemon) {
  if (!pokemon) return "";

  return `
    <div class="pokedex-modal__evolution-next">
      ${genererConditionEvolution(pokemon.evolution_condition || "Évolution")}
      ${genererPokemonEvolution(pokemon)}
    </div>
  `;
}

// = GÉNÉRATION DE LA CHAÎNE D'ÉVOLUTION

function genererEvolution(pokemon) {
  const nomActuel = normaliserTexte(pokemon.nom);

  // > ÉVOLUTION PRÉCÉDENTE

  const precedente = estRenseigne(pokemon.evolves_from_species) ? pokedexData.find((item) => normaliserTexte(item.nom) === normaliserTexte(pokemon.evolves_from_species)) : null;

  // > ÉVOLUTIONS SUIVANTES

  const suivantes = pokedexData.filter((item) => estRenseigne(item.evolves_from_species) && normaliserTexte(item.evolves_from_species) === nomActuel);

  if (!precedente && !suivantes.length) return "";

  // > POKÉMON PRÉCÉDENT

  const evolutionPrevious = precedente
    ? `
      <div class="pokedex-modal__evolution-previous">
        ${genererPokemonEvolution(precedente)}
      </div>
    `
    : "";

  // > POKÉMON ACTUEL

  const evolutionCurrent = `
    <div
      class="pokedex-modal__evolution-current"
      tabindex="-1"
    >
      ${precedente ? genererFlecheEvolution("previous") : ""}
      ${genererPokemonEvolution(pokemon, "", false)}
      ${suivantes.length ? genererFlecheEvolution("next") : ""}
    </div>
  `;

  // > ÉVOLUTIONS FUTURES

  const evolutionsNext = suivantes.map(genererEvolutionNext).join("");

  const evolutionNext =
    suivantes.length > 1
      ? `
      <div class="pokedex-modal__evolution-next-mutiple${suivantes.length > 4 ? "-grid" : ""}">
        ${evolutionsNext}
      </div>
    `
      : evolutionsNext;

  // > AFFICHAGE

  return `
    <section class="pokedex-modal__evolution">
      <h3>Évolution</h3>

      <div class="pokedex-modal__evolution-chain">
        ${evolutionPrevious}
        ${evolutionCurrent}
        ${evolutionNext}
      </div>
    </section>
  `;
}

// ==========================================================
// POKÉPLAZA — MODAL
// ==========================================================

// = DESCRIPTION

function genererDescription(pokemon) {
  if (!estRenseigne(pokemon.flavor_text)) return "";

  const auteur =
    estRenseigne(pokemon.description_author) && estRenseigne(pokemon.description_user_id)
      ? `
        <a
          href="https://themistrials.forumactif.com/u${encodeURIComponent(pokemon.description_user_id)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          ${echapperHTML(pokemon.description_author)}
        </a>
      `
      : "";

  return `
    <div class="pokedex-modal__description">
      <p>
        ${echapperHTML(pokemon.flavor_text)}
      </p>

      ${
        auteur
          ? `
        <span class="pokedex-modal__description-author">
          Description rédigée par ${auteur}
        </span>
      `
          : ""
      }
    </div>
  `;
}

// = LIEUX

function genererLieux(pokemon) {
  const categorie = estRenseigne(pokemon.categorie)
    ? `
      <div class="pokedex-modal__category">
        ${echapperHTML(pokemon.categorie)}
      </div>
    `
    : "";

  const zone = estRenseigne(pokemon.zone)
    ? `
      <div class="pokedex-modal__zone">
        ${echapperHTML(pokemon.zone)}
      </div>
    `
    : "";

  if (!categorie && !zone) return "";

  const contenu = `${categorie}${zone}`;
  const forumId = ZONE_MAPPING[pokemon.zone];

  return forumId
    ? `
      <a
        class="pokedex-modal__lieu"
        href="https://themistrials.forumactif.com/${echapperHTML(forumId)}-"
        target="_blank"
        rel="noopener noreferrer"
        title="Accéder à ${echapperHTML(pokemon.zone)}"
      >
        ${contenu}
      </a>
    `
    : `
      <div class="pokedex-modal__lieu">
        ${contenu}
      </div>
    `;
}

// = CONTENU DE LA MODAL

function genererContenuModal(pokemon) {
  const infos = [["Rareté", pokemon.rare, "rarete"]];

  return `
    ${
      estRenseigne(pokemon.sprite)
        ? `
      <div class="pokedex-modal__sprite">
        <img
          class="pokedex-modal__image"
          src="${echapperHTML(pokemon.sprite)}"
          data-normal-src="${echapperHTML(pokemon.sprite)}"
          data-shiny-src="${echapperHTML(pokemon.shiny || "")}"
          alt="${echapperHTML(pokemon.nom || "Pokémon")}"
          loading="lazy"
        >

        ${
          estRenseigne(pokemon.shiny)
            ? `
          <button
            class="pokedex-modal__shiny"
            type="button"
            aria-label="Afficher le sprite shiny"
            aria-pressed="false"
            title="Afficher le shiny"
          >
            ✨
          </button>
        `
            : ""
        }
      </div>
    `
        : ""
    }

    <header class="pokedex-modal__header">
      ${
        estRenseigne(pokemon.id)
          ? `
        <div class="pokedex-modal__number">
          #${String(pokemon.id).padStart(3, "0")}
        </div>
      `
          : ""
      }

      ${
        estRenseigne(pokemon.nom)
          ? `
        <h2 class="pokedex-modal__name">
          ${echapperHTML(pokemon.nom)}
        </h2>
      `
          : ""
      }

      ${
        estRenseigne(pokemon.nom_en)
          ? `
        <div class="pokedex-modal__english">
          ${echapperHTML(pokemon.nom_en)}
        </div>
      `
          : ""
      }
    </header>

    ${genererTypes(pokemon, "pokedex-modal__types")}

    <div class="pokedex-modal__infos">
      ${genererInformations(infos, "pokedex-modal")}
      ${genererLieux(pokemon)}
    </div>

    ${genererDescription(pokemon)}
    ${genererEvolution(pokemon)}
    ${genererProprietaires(pokemon)}
  `;
}

// = OUVERTURE

function ouvrirModalPokemon(id, { focus = true } = {}) {
  const pokemon = pokedexById.get(String(id));
  const modal = document.querySelector("#pokedex-modal");

  if (!pokemon || !modal) return;

  const content = modal.querySelector(".pokedex-modal__content");

  if (!content) return;

  // > CONTENU

  content.innerHTML = genererContenuModal(pokemon);

  // > OUVERTURE

  modal.dataset.pokemonId = pokemon.id;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");

  document.body.style.overflow = "hidden";

  // > SCROLL

  const scroll = modal.querySelector(".pokedex-modal__scroll");

  if (focus && scroll) {
    scroll.scrollTop = 0;
  }

  // > FOCUS

  if (focus) {
    modal.querySelector(".pokedex-modal__close")?.focus();
  } else if (!modal.contains(document.activeElement)) {
    content.querySelector(".pokedex-modal__evolution-current")?.focus();
  }
}

// = FERMETURE

function fermerModalPokemon() {
  const modal = document.querySelector("#pokedex-modal");

  if (!modal?.classList.contains("is-open")) return;

  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");

  delete modal.dataset.pokemonId;

  document.body.style.overflow = "";
}

// ==========================================================
// POKÉPLAZA — ÉVÉNEMENTS
// ==========================================================

// = INITIALISATION MODAL

function initialiserModalPokemon() {
  const container = document.querySelector("#pokedex-container");
  const modal = document.querySelector("#pokedex-modal");

  if (!container || !modal) return;

  // > OUVERTURE DES FICHES

  container.addEventListener("click", (event) => {
    const card = event.target.closest(".pokedex__card");

    if (!card || !container.contains(card)) return;

    ouvrirModalPokemon(card.dataset.id);
  });

  // > NAVIGATION CLAVIER

  container.addEventListener("keydown", (event) => {
    const card = event.target.closest(".pokedex__card");

    if (!card || !container.contains(card)) return;
    if (!["Enter", " "].includes(event.key)) return;

    event.preventDefault();

    ouvrirModalPokemon(card.dataset.id);
  });

  // > INTERACTIONS DE LA MODAL

  modal.addEventListener("click", (event) => {
    // > ÉVOLUTION

    const evolution = event.target.closest(".pokedex-modal__evolution-item[data-pokemon-id]");

    if (evolution && modal.contains(evolution)) {
      ouvrirModalPokemon(evolution.dataset.pokemonId, {
        focus: false,
      });

      return;
    }

    // > SHINY

    const button = event.target.closest(".pokedex-modal__shiny");

    if (!button || !modal.contains(button)) return;

    const image = modal.querySelector(".pokedex-modal__image");

    if (!image) return;

    const shiny = button.getAttribute("aria-pressed") !== "true";

    image.src = shiny ? image.dataset.shinySrc : image.dataset.normalSrc;

    button.setAttribute("aria-pressed", String(shiny));

    const label = shiny ? "Afficher le sprite normal" : "Afficher le sprite shiny";

    button.setAttribute("aria-label", label);
    button.title = label;
  });

  // > FERMETURE

  modal.querySelector(".pokedex-modal__close")?.addEventListener("click", fermerModalPokemon);

  // > ÉCHAP

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      fermerModalPokemon();
    }
  });
}

// ==========================================================
// POKÉPLAZA — INITIALISATION
// ==========================================================

document.addEventListener("DOMContentLoaded", () => {
  Tooltip.init();

  initialiserModalPokemon();
  initialiserRecherchePokemon();
  initialiserFiltresModal();

  afficherPokedex();
});
