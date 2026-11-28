// ==========================================================
// POKÉPLAZA — UTILISATEUR DE TEST
// ==========================================================

(async () => {
  const FORUM_URL = "https://themistrials.forumactif.com/";

  try {
    // > RÉCUPÉRATION DES DONNÉES DU FORUM

    const response = await fetch(FORUM_URL, {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }

    const html = await response.text();

    // > EXTRACTION DE _userdata

    const documentForum = new DOMParser().parseFromString(
      html,
      "text/html"
    );

    const script = [...documentForum.scripts].find((script) =>
      script.textContent.includes('_userdata["username"]')
    );

    if (!script) {
      throw new Error("Script utilisateur introuvable.");
    }

    const source = script.textContent;

    // > RÉCUPÉRATION DES VALEURS

    const getValue = (key) => {
      const match = source.match(
        new RegExp(`_userdata\\["${key}"\\]\\s*=\\s*(.*?);`)
      );

      if (!match) return null;

      return Function(`return (${match[1]})`)();
    };

    const keys = [
      "session_logged_in",
      "username",
      "user_id",
      "tpl_used",
      "user_level",
      "user_lang",
      "avatar",
      "avatar_link",
      "user_posts",
      "user_nb_privmsg",
      "groupcolor",
      "user_points",
      "notifications",
      "activate_toolbar",
      "fix_toolbar",
    ];

    // > INJECTION

    window._userdata = Object.fromEntries(
      keys.map((key) => [key, getValue(key)])
    );

    console.log("PokéPlaza — Utilisateur récupéré :", window._userdata);

  } catch (error) {
    console.error("PokéPlaza — Erreur userdata :", error);
  }
})();
