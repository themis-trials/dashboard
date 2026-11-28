// ==========================================================
// POKÉPLAZA — EXPORT DATA
// ==========================================================

const MEMBERS_URL = "https://7gr.sixtine-rpg.fr/themis-trials/dashboard/membres.php";

// = UTILISATEUR CONNECTÉ

export function getUserData(cle = null) {
  const userdata = window._userdata;

  if (!userdata) return null;

  return cle ? (userdata[cle] ?? null) : userdata;
}

// = DONNÉES MEMBRES

let membersCache = null;
let membersPromise = null;

export async function getMembers() {
  // > Cache

  if (membersCache) return membersCache;

  // > Requête déjà en cours

  if (membersPromise) return membersPromise;

  // > Récupération

  membersPromise = (async () => {
    try {
      const response = await fetch(MEMBERS_URL);

      if (!response.ok) {
        throw new Error(`Erreur HTTP : ${response.status}`);
      }

      const data = await response.json();

      if (!data.success || !Array.isArray(data.posts)) {
        throw new Error("Format des données membres invalide.");
      }

      membersCache = data.posts;

      return membersCache;
    } catch (error) {
      console.error("POKÉPLAZA — Erreur de récupération des membres :", error);
      return [];
    } finally {
      membersPromise = null;
    }
  })();

  return membersPromise;
}

// = MEMBRE PAR IDENTIFIANT

const memberCache = new Map();
const memberPromises = new Map();

export async function getMember(userId) {
  if (userId === null || userId === undefined) return null;

  const id = Number(userId);

  if (!Number.isInteger(id) || id < 1) return null;

  // > Cache

  if (memberCache.has(id)) {
    return memberCache.get(id);
  }

  // > Requête déjà en cours

  if (memberPromises.has(id)) {
    return memberPromises.get(id);
  }

  // > Récupération ciblée

  const promise = (async () => {
    try {
      const url = `${MEMBERS_URL}?user_id=${encodeURIComponent(id)}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Erreur HTTP : ${response.status}`);
      }

      const data = await response.json();

      if (!data.success || !Array.isArray(data.posts)) {
        throw new Error("Format des données membres invalide.");
      }

      const membre = data.posts.find((member) => Number(member.user_id) === id) ?? null;

      if (membre) {
        memberCache.set(id, membre);
      }

      return membre;
    } catch (error) {
      console.error(`POKÉPLAZA — Erreur de récupération du membre ${id} :`, error);
      return null;
    } finally {
      memberPromises.delete(id);
    }
  })();

  memberPromises.set(id, promise);

  return promise;
}

// = MEMBRE CONNECTÉ — FICHE COMPLÈTE

export async function getCurrentMember() {
  const userId = getUserData("user_id");

  if (userId === null) return null;

  return getMember(userId);
}
