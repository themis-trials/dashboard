
// ==========================================================
// POKÉPLAZA — RÉCUPÉRATION DES DONNÉES UTILISATEUR
// ==========================================================

// = CONFIGURATION

const FORUM_URL = "https://themistrials.forumactif.com/";

// = RÉCUPÉRATION

async function recupererUserdata() {
  try {
    // > CHARGEMENT DE LA PAGE D'ACCUEIL

    const response = await fetch(FORUM_URL, {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }

    const html = await response.text();

    // > ANALYSE DU HTML

    const documentForum = new DOMParser().parseFromString(
      html,
      "text/html"
    );

    // > RECHERCHE DU SCRIPT UTILISATEUR

    const scripts = [...documentForum.querySelectorAll("script")];

    const script = scripts.find((element) =>
      element.textContent.includes('_userdata["username"]')
    );

    if (!script) {
      throw new Error("Script utilisateur introuvable.");
    }

    // > EXTRACTION DANS UN CONTEXTE ISOLÉ

    const iframe = document.createElement("iframe");

    iframe.style.display = "none";
    document.body.appendChild(iframe);

    try {
      iframe.contentWindow.eval(script.textContent);

      const userdata = iframe.contentWindow._userdata;

      if (!userdata || !userdata.username) {
        throw new Error("Données utilisateur introuvables.");
      }

      // > INJECTION

      window._userdata = {
        session_logged_in: userdata.session_logged_in,
        username: userdata.username,
        user_id: userdata.user_id,
        tpl_used: userdata.tpl_used,
        user_level: userdata.user_level,
        user_lang: userdata.user_lang,

        avatar: userdata.avatar,
        avatar_link: userdata.avatar_link,

        user_posts: userdata.user_posts,
        user_nb_privmsg: userdata.user_nb_privmsg,
        groupcolor: userdata.groupcolor,
        user_points: userdata.user_points,

        notifications: userdata.notifications,
        activate_toolbar: userdata.activate_toolbar,
        fix_toolbar: userdata.fix_toolbar,
      };

      console.log(
        "PokéPlaza — Utilisateur récupéré :",
        window._userdata
      );

    } finally {
      iframe.remove();
    }

  } catch (error) {
    console.error("PokéPlaza — Erreur userdata :", error);
  }
}

// = INITIALISATION

recupererUserdata();
