import { creerNavigation, getPageActuelle } from "https://themis-trials.github.io/dashboard/assets/js/librairies/navigation.js";
import { creerHeaderProfile } from "https://themis-trials.github.io/dashboard/assets/js/librairies/header.js?v=1";
import { creerCards } from "https://themis-trials.github.io/dashboard/assets/js/librairies/cards.js";
// ==========================================================
// POKÉPLAZA — INITIALISATION
// ==========================================================

document.addEventListener("DOMContentLoaded", () => {
  // = NAVIGATION

  creerNavigation();

  // = HEADER

  creerHeaderProfile(getPageActuelle());

  // = CARDS

  creerCards();
});
