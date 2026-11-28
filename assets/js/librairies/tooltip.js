export class Tooltip {
  // = CONFIGURATION

  static positions = ["top", "bottom", "left", "right"];

  static gap = 12;
  static margin = 8;

  // = INITIALISATION

  static init({ selector = ".themis-tooltip" } = {}) {
    // > APPARITION

    document.addEventListener("pointerover", (event) => {
      const tooltip = event.target.closest(selector);

      if (!tooltip || tooltip.contains(event.relatedTarget)) return;

      this.afficher(tooltip);
    });

    // > DISPARITION

    document.addEventListener("pointerout", (event) => {
      const tooltip = event.target.closest(selector);

      if (!tooltip || tooltip.contains(event.relatedTarget)) return;
      if (tooltip.classList.contains("is-pinned")) return;

      this.masquer(tooltip);
    });

    // > ÉPINGLAGE AU CLIC

    document.addEventListener("click", (event) => {
      const tooltip = event.target.closest(selector);

      // > CLIC AILLEURS : FERMETURE

      if (!tooltip) {
        document.querySelectorAll(`${selector}.is-pinned`).forEach((element) => {
          element.classList.remove("is-pinned");
          this.masquer(element);
        });

        return;
      }

      // > FERMETURE DES AUTRES

      document.querySelectorAll(`${selector}.is-pinned`).forEach((element) => {
        if (element === tooltip) return;

        element.classList.remove("is-pinned");
        this.masquer(element);
      });

      // > BASCULEMENT

      const estEpinglee = tooltip.classList.toggle("is-pinned");

      if (estEpinglee) {
        this.afficher(tooltip);
      } else {
        this.masquer(tooltip);
      }
    });

    // > CLAVIER

    document.addEventListener("focusin", (event) => {
      const tooltip = event.target.closest(selector);

      if (tooltip) this.afficher(tooltip);
    });

    document.addEventListener("focusout", (event) => {
      const tooltip = event.target.closest(selector);

      if (!tooltip || tooltip.contains(event.relatedTarget)) return;
      if (tooltip.classList.contains("is-pinned")) return;

      this.masquer(tooltip);
    });

    // > FERMETURE ESCAPE

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;

      document.querySelectorAll(`${selector}.is-pinned`).forEach((tooltip) => {
        tooltip.classList.remove("is-pinned");
        this.masquer(tooltip);
      });
    });

    // > ACTUALISATION

    window.addEventListener("scroll", () => this.actualiser(selector), true);
    window.addEventListener("resize", () => this.actualiser(selector));
  }

  // = AFFICHAGE

  static afficher(tooltip) {
    const content = tooltip.querySelector(".themis-tooltip__content");

    if (!content) return;

    tooltip.classList.add("is-visible");

    // > POSITIONNEMENT

    requestAnimationFrame(() => {
      this.positionner(tooltip);
    });
  }

  // = MASQUAGE

  static masquer(tooltip) {
    tooltip.classList.remove("is-visible");
  }

  // = POSITIONNEMENT

  static positionner(tooltip) {
    const trigger = tooltip.querySelector(".themis-tooltip__trigger");
    const content = tooltip.querySelector(".themis-tooltip__content");

    if (!trigger || !content || !tooltip.classList.contains("is-visible")) return;

    const position = this.positions.includes(tooltip.dataset.position) ? tooltip.dataset.position : "right";

    const rect = trigger.getBoundingClientRect();

    // > MESURES

    const width = content.offsetWidth;
    const height = content.offsetHeight;

    if (!width || !height) return;

    let top;
    let left;

    // > POSITIONS

    switch (position) {
      case "top":
        top = rect.top - height - this.gap;
        left = rect.left + rect.width / 2 - width / 2;
        break;

      case "bottom":
        top = rect.bottom + this.gap;
        left = rect.left + rect.width / 2 - width / 2;
        break;

      case "left":
        top = rect.top + rect.height / 2 - height / 2;
        left = rect.left - width - this.gap;
        break;

      case "right":
      default:
        top = rect.top + rect.height / 2 - height / 2;
        left = rect.right + this.gap;
        break;
    }

    // > LIMITES DE LA FENÊTRE

    left = Math.max(this.margin, Math.min(left, window.innerWidth - width - this.margin));
    top = Math.max(this.margin, Math.min(top, window.innerHeight - height - this.margin));

    // > APPLICATION

    content.style.left = `${left}px`;
    content.style.top = `${top}px`;
  }

  // = ACTUALISATION

  static actualiser(selector) {
    document.querySelectorAll(`${selector}.is-visible`).forEach((tooltip) => {
      this.positionner(tooltip);
    });
  }
}
