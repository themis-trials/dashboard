export const Filters = {
  // ==========================================================
  // CONFIGURATION
  // ==========================================================

  defaults: {
    source: null,
    options: null,

    mode: "multiple",
    display: "buttons",

    title: "",
    search: false,

    searchPlaceholder: "Rechercher...",
    emptyMessage: "Aucun résultat",

    valueKey: "id",
    labelKey: "nom",
    searchKeys: null,

    defaultValue: null,
    disabled: false,

    selectAll: false,
    clear: false,

    renderOption: null,

    onChange: null,
  },

  // = Instances actives.

  instances: new Set(),

  // ==========================================================
  // CRÉATION
  // ==========================================================

  async create(options = {}) {
    const config = {
      ...this.defaults,
      ...options,
    };

    const container = typeof config.container === "string" ? document.querySelector(config.container) : config.container;

    if (!container) {
      console.error("[Filters] Conteneur introuvable.");
      return null;
    }

    if (!["single", "multiple"].includes(config.mode)) {
      console.error("[Filters] Mode invalide.");
      return null;
    }

    if (!["buttons", "checkboxes"].includes(config.display)) {
      console.error("[Filters] Affichage invalide.");
      return null;
    }

    try {
      let data = config.options;

      // = Chargement depuis une URL.

      if (config.source) {
        const response = await fetch(config.source);

        if (!response.ok) {
          throw new Error(`Erreur HTTP ${response.status}`);
        }

        const json = await response.json();

        data = Array.isArray(json) ? json : json.members;
      }

      if (!Array.isArray(data)) {
        throw new Error("Aucune donnée valide trouvée.");
      }

      // = Création de l'instance.

      const instance = {
        ...config,
        container,
        options: data,
        selected: config.mode === "multiple" ? [] : null,
        searchQuery: "",
      };

      this.initialize(instance);
      this.instances.add(instance);

      return instance;
    } catch (error) {
      console.error("[Filters] Erreur de chargement :", error);
      container.innerHTML = "";
      return null;
    }
  },

  // ==========================================================
  // INITIALISATION
  // ==========================================================

  initialize(instance) {
    const { container, display, mode } = instance;

    container.innerHTML = "";
    container.classList.add("filters");

    container.dataset.display = display;
    container.dataset.mode = mode;

    // = Structure principale.

    const wrapper = document.createElement("div");
    wrapper.className = "filters__wrapper";

    // = En-tête.

    let titleElement = null;

    if (instance.title) {
      titleElement = document.createElement("h3");
      titleElement.className = "filters__title";
      titleElement.textContent = instance.title;

      wrapper.appendChild(titleElement);
    }

    // = Recherche.

    let searchInput = null;

    if (instance.search) {
      searchInput = document.createElement("input");

      searchInput.type = "search";
      searchInput.className = "filters__search";
      searchInput.placeholder = instance.searchPlaceholder;
      searchInput.autocomplete = "off";

      searchInput.setAttribute("aria-label", instance.searchPlaceholder);

      wrapper.appendChild(searchInput);
    }

    // = Actions.

    let actionsWrapper = null;

    if (mode === "multiple" && (instance.selectAll || instance.clear)) {
      actionsWrapper = document.createElement("div");
      actionsWrapper.className = "filters__actions";

      if (instance.selectAll) {
        const selectAllButton = document.createElement("button");

        selectAllButton.type = "button";
        selectAllButton.className = "filters__action";
        selectAllButton.textContent = "Tout sélectionner";

        selectAllButton.addEventListener("click", () => {
          this.selectAll(instance);
        });

        actionsWrapper.appendChild(selectAllButton);
      }

      if (instance.clear) {
        const clearButton = document.createElement("button");

        clearButton.type = "button";
        clearButton.className = "filters__action";
        clearButton.textContent = "Tout désélectionner";

        clearButton.addEventListener("click", () => {
          this.clear(instance);
        });

        actionsWrapper.appendChild(clearButton);
      }

      wrapper.appendChild(actionsWrapper);
    }

    // = Options.

    const optionsElement = document.createElement("div");

    optionsElement.className = "filters__options";
    optionsElement.setAttribute("role", display === "buttons" ? "group" : "group");

    if (instance.title) {
      optionsElement.setAttribute("aria-label", instance.title);
    }

    const emptyElement = document.createElement("p");

    emptyElement.className = "filters__empty";
    emptyElement.textContent = instance.emptyMessage;
    emptyElement.hidden = true;

    wrapper.append(optionsElement, emptyElement);
    container.appendChild(wrapper);

    // = Références.

    Object.assign(instance, {
      wrapper,
      titleElement,
      searchInput,
      actionsWrapper,
      optionsElement,
      emptyElement,
    });

    // = Valeur par défaut.

    if (instance.defaultValue !== null) {
      this.setSelected(instance, instance.defaultValue, true);
    }

    this.bindEvents(instance);
    this.render(instance);
  },

  // ==========================================================
  // ÉVÉNEMENTS
  // ==========================================================

  bindEvents(instance) {
    const { searchInput } = instance;

    // = Recherche.

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        instance.searchQuery = searchInput.value;
        this.renderOptions(instance);
      });
    }
  },

  // ==========================================================
  // RECHERCHE
  // ==========================================================

  normaliserTexte(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase()
      .trim();
  },

  getFilteredOptions(instance) {
    const query = this.normaliserTexte(instance.searchQuery);

    if (!query) return instance.options;

    const keys = instance.searchKeys || [instance.labelKey];

    return instance.options.filter((option) => keys.some((key) => this.normaliserTexte(option[key]).includes(query)));
  },

  // ==========================================================
  // AFFICHAGE GÉNÉRAL
  // ==========================================================

  render(instance) {
    this.renderOptions(instance);
  },

  // ==========================================================
  // AFFICHAGE DES OPTIONS
  // ==========================================================

  renderOptions(instance) {
    const { optionsElement, emptyElement, display, mode, selected, valueKey, labelKey, renderOption, disabled } = instance;

    const scrollPosition = optionsElement.scrollTop;
    const filteredOptions = this.getFilteredOptions(instance);

    optionsElement.innerHTML = "";
    emptyElement.hidden = filteredOptions.length > 0;

    filteredOptions.forEach((option, index) => {
      const value = option[valueKey];
      const isSelected = mode === "multiple" ? selected.some((item) => String(item[valueKey]) === String(value)) : selected !== null && String(selected[valueKey]) === String(value);

      const isDisabled = disabled || option.disabled === true;

      // = Création de l'option.

      const element = document.createElement(display === "checkboxes" ? "label" : "button");

      element.className = "filters__option";

      // = ATTRIBUTS PERSONNALISÉS

      if (instance.container.id === "pokedex-filter-type") {
        element.dataset.type = option[valueKey];
      }

      if (instance.container.id === "pokedex-filter-rarete") {
        element.dataset.rarete = option[valueKey];
      }

      element.classList.toggle("is-selected", isSelected);
      element.classList.toggle("is-disabled", isDisabled);

      if (display === "buttons") {
        element.type = "button";
        element.disabled = isDisabled;
        element.setAttribute("aria-pressed", String(isSelected));
      }

      // = Cases à cocher.

      if (display === "checkboxes") {
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "filters__checkbox";
        checkbox.checked = isSelected;
        checkbox.disabled = isDisabled;

        checkbox.addEventListener("change", () => {
          this.select(instance, option);
        });

        element.appendChild(checkbox);
      }

      // = Contenu personnalisé.

      const content = document.createElement("span");
      content.className = "filters__option-label";

      if (typeof renderOption === "function") {
        const result = renderOption(option, {
          selected: isSelected,
          index,
        });

        if (result instanceof Node) {
          content.appendChild(result);
        } else if (result !== null && result !== undefined) {
          content.textContent = String(result);
        }
      } else {
        content.textContent = option[labelKey] ?? "";
      }

      element.appendChild(content);

      // = Sélection par bouton.

      if (display === "buttons") {
        element.addEventListener("click", () => {
          this.select(instance, option);
        });
      }

      optionsElement.appendChild(element);
    });

    instance.visibleOptions = filteredOptions;

    optionsElement.scrollTop = scrollPosition;
  },

  // ==========================================================
  // SÉLECTION
  // ==========================================================

  select(instance, option) {
    if (!instance || instance.disabled || option.disabled === true) return;

    const { mode, valueKey } = instance;

    if (mode === "multiple") {
      const index = instance.selected.findIndex((item) => String(item[valueKey]) === String(option[valueKey]));

      if (index >= 0) {
        instance.selected.splice(index, 1);
      } else {
        instance.selected.push(option);
      }
    } else {
      const isSelected = instance.selected && String(instance.selected[valueKey]) === String(option[valueKey]);

      instance.selected = isSelected ? null : option;
    }

    this.render(instance);
    this.notify(instance);
  },

  // ==========================================================
  // VALEURS SÉLECTIONNÉES
  // ==========================================================

  getValue(instance) {
    const { mode, selected, valueKey } = instance;

    return mode === "multiple" ? selected.map((option) => option[valueKey]) : (selected?.[valueKey] ?? null);
  },

  // = Définir une sélection.

  setSelected(instance, values, silent = false) {
    if (!instance) return;

    const source = Array.isArray(values) ? values : [values];

    if (instance.mode === "multiple") {
      instance.selected = instance.options.filter((option) => source.some((value) => String(option[instance.valueKey]) === String(value)));
    } else {
      instance.selected = instance.options.find((option) => String(option[instance.valueKey]) === String(values)) || null;
    }

    this.render(instance);

    if (!silent) {
      this.notify(instance);
    }
  },

  // = Transmettre la sélection.

  notify(instance) {
    if (typeof instance.onChange !== "function") return;

    instance.onChange(this.getValue(instance), instance.selected);
  },

  // ==========================================================
  // TOUT SÉLECTIONNER
  // ==========================================================

  selectAll(instance) {
    if (!instance || instance.mode !== "multiple" || instance.disabled) return;

    instance.selected = instance.options.filter((option) => option.disabled !== true);

    this.render(instance);
    this.notify(instance);
  },

  // ==========================================================
  // RÉINITIALISATION
  // ==========================================================

  clear(instance) {
    if (!instance || instance.disabled) return;

    instance.selected = instance.mode === "multiple" ? [] : null;

    this.render(instance);
    this.notify(instance);
  },

  // ==========================================================
  // MISE À JOUR DES OPTIONS
  // ==========================================================

  setOptions(instance, options) {
    if (!instance || !Array.isArray(options)) return;

    instance.options = options;

    const selectedValues = this.getValue(instance);

    this.setSelected(instance, selectedValues, true);
  },

  // ==========================================================
  // DESTRUCTION
  // ==========================================================

  destroy(instance) {
    if (!instance) return;

    instance.container.innerHTML = "";
    instance.container.classList.remove("filters");

    delete instance.container.dataset.display;
    delete instance.container.dataset.mode;

    this.instances.delete(instance);
  },
};
