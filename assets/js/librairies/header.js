import { getCurrentMember } from "https://themis-trials.github.io/dashboard/assets/js/member-data.js";

// ==========================================================
// POKÉPLAZA — GÉNÉRATION HEADER
// ==========================================================

// = HEADER SIMPLE

export function creerHeaderSimple(titre) {
  const header = document.querySelector("#dashboard-header");

  if (!header) return;

  header.innerHTML = "";
  header.className = "header-simple";

  // > TITRE

  const contenu = document.createElement("div");
  contenu.className = "header__title";

  const surtitre = document.createElement("span");
  surtitre.className = "header__small";
  surtitre.textContent = "THEMIS TRIALS • DASHBOARD";

  const heading = document.createElement("h1");
  heading.className = "header__heading";
  heading.textContent = titre;

  contenu.append(surtitre, heading);
  header.append(contenu);
}

// = HEADER PROFILE

export async function creerHeaderProfile(titre) {
  const header = document.querySelector("#dashboard-header");

  if (!header) return;

  // > TITRE : CHARGEMENT IMMÉDIAT

  header.innerHTML = "";

  const contenu = document.createElement("div");
  contenu.className = "header__title";

  const surtitre = document.createElement("span");
  surtitre.className = "header__small";
  surtitre.textContent = "THEMIS TRIALS • DASHBOARD";

  const heading = document.createElement("h1");
  heading.className = "header__heading";
  heading.textContent = titre;

  contenu.append(surtitre, heading);
  header.append(contenu);

  // > PROFIL : UNIQUEMENT SI NÉCESSAIRE

if (!header.classList.contains("header-profile")) return;

// > ATTENTE DES DONNÉES UTILISATEUR

if (window.userdataReady) {
  await window.userdataReady;
}

const userdata = window._userdata;

if (!userdata || !userdata.session_logged_in) return;

  // > RÉCUPÉRATION DU MEMBRE

  const membre = await getCurrentMember();

  if (!membre) return;

  // > PROFIL

  const profil = document.createElement("div");
  profil.className = "header__profile";
  profil.dataset.userId = membre.user_id;

  // Avatar

  const avatar = document.createElement("img");
  avatar.className = "header__avatar";
  avatar.referrerPolicy = "no-referrer";
  avatar.src = membre.avatar_link;
  avatar.alt = membre.username;

  // Informations

  const nom = document.createElement("span");
  nom.className = "header__username";
  nom.textContent = membre.username;

  const rang = document.createElement("span");
  rang.className = "header__rank";

  const iconeRang = document.createElement("i");
  iconeRang.className = "fa-solid fa-medal";

  rang.append(iconeRang, ` Rang ${membre.rang}`);

  const po = document.createElement("span");
  po.className = "header__po";

  const iconePo = document.createElement("i");
  iconePo.className = "fa-solid fa-coins";

  po.append(iconePo, ` ${userdata.user_points ?? 0} PO`);

  // Couleur du groupe

  const couleur = membre.groupe?.groupcolor;

  if (couleur && /^#?[0-9a-f]{6}$/i.test(couleur)) {
    const groupColor = couleur.startsWith("#") ? couleur : `#${couleur}`;

    nom.style.color = groupColor;

    rang.querySelector("i").style.color = groupColor;
    po.querySelector("i").style.color = groupColor;
  }

  // Assemblage

  profil.append(avatar, nom, rang, po);
  header.append(profil);
}
