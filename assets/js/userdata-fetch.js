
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

     // > EXTRACTION DES DONNÉES

     const source = script.textContent;
     const userdata = {};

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

     keys.forEach((key) => {
       const expression = new RegExp(
         `(?:_userdata\\["${key}"\\]|_userdata\\.${key})\\s*=\\s*("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\\d+|true|false|null)\\s*;`
       );

       const match = source.match(expression);

       if (!match) return;

       const value = match[1];

       userdata[key] = value.startsWith("'")
         ? value.slice(1, -1).replace(/\\'/g, "'").replace(/\\\\/g, "\\")
         : JSON.parse(value);
     });

     // > VÉRIFICATION

     if (!userdata.username || !userdata.user_id) {
       throw new Error(
         "Données utilisateur incomplètes : " +
         JSON.stringify(userdata)
       );
     }

     // > INJECTION

     window._userdata = userdata;
    return userdata;

     console.log(
       "PokéPlaza — Utilisateur récupéré :",
       window._userdata
     );

   } catch (error) {
     console.error("PokéPlaza — Erreur userdata :", error);
   }
 }

 // = INITIALISATION

window.userdataReady = recupererUserdata();
