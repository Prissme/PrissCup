const STORAGE_KEY = "prisscup:data";

const defaults = {
  tournois: [
    {
      id: crypto.randomUUID(),
      nom: "PrissCup #1 - Nuit Rose",
      date: new Date().toISOString().slice(0, 10),
      description:
        "Un tournoi explosif en 3v3 avec phase de poules puis élimination directe.",
      capacite: 16,
      equipes: [
        {
          id: crypto.randomUUID(),
          nom: "Les Étoiles Filantes",
          capitaine: "PrissStar",
          joueurs: ["PrissStar", "Luna", "Orion"],
          checkin: true,
        },
        {
          id: crypto.randomUUID(),
          nom: "Brawlers Violets",
          capitaine: "Misty",
          joueurs: ["Misty", "Nova", "Crash"],
          checkin: false,
        },
      ],
    },
    {
      id: crypto.randomUUID(),
      nom: "PrissCup #2 - Clash Galactique",
      date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14)
        .toISOString()
        .slice(0, 10),
      description:
        "Format duo avec map pool surprise. Prêts à monter sur scène ?",
      capacite: 32,
      equipes: [],
    },
  ],
};

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaults);
    const data = JSON.parse(raw);
    data.tournois ??= [];
    data.tournois.forEach((tournoi) => {
      tournoi.equipes ??= [];
    });
    return data;
  } catch (error) {
    console.warn("Impossible de lire les données, retour aux valeurs par défaut.", error);
    return structuredClone(defaults);
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const state = loadData();
let tournoiActif = state.tournois[0]?.id ?? null;

const elements = {
  listeTournois: document.querySelector("#listeTournois"),
  listeEquipes: document.querySelector("#listeEquipes"),
  tournoiTitre: document.querySelector("#tournoiTitre"),
  tournoiDate: document.querySelector("#tournoiDate"),
  tournoiDescription: document.querySelector("#tournoiDescription"),
  statTotal: document.querySelector("#statTotal"),
  statCheckin: document.querySelector("#statCheckin"),
  statPlaces: document.querySelector("#statPlaces"),
  inscriptionForm: document.querySelector("#inscriptionForm"),
  tournoiSelect: document.querySelector("#tournoiSelect"),
  nomEquipe: document.querySelector("#nomEquipe"),
  capitaine: document.querySelector("#capitaine"),
  joueurs: document.querySelector("#joueurs"),
  creerTournoi: document.querySelector("#creerTournoi"),
  modal: document.querySelector("#tournoiModal"),
  tournoiForm: document.querySelector("#tournoiForm"),
  nouveauNom: document.querySelector("#nouveauNom"),
  nouvelleDate: document.querySelector("#nouvelleDate"),
  nouvelleDescription: document.querySelector("#nouvelleDescription"),
  nouvelleCapacite: document.querySelector("#nouvelleCapacite"),
  templateEquipe: document.querySelector("#templateEquipe"),
};

function selectTournoi(id) {
  tournoiActif = id;
  renderTournois();
  renderDetails();
  remplirSelect();
}

function renderTournois() {
  elements.listeTournois.innerHTML = "";

  if (state.tournois.length === 0) {
    elements.listeTournois.innerHTML =
      '<li class="empty-state">Crée ton premier tournoi pour commencer !</li>';
    return;
  }

  state.tournois
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach((tournoi) => {
      const item = document.createElement("li");
      item.className = `list__item ${tournoi.id === tournoiActif ? "is-active" : ""}`;
      item.innerHTML = `
        <button class="tournoi" data-id="${tournoi.id}">
          <span class="tournoi__nom">${tournoi.nom}</span>
          <span class="tournoi__date">${formatDate(tournoi.date)}</span>
          <span class="tournoi__compteur">${tournoi.equipes.length}/${tournoi.capacite}</span>
        </button>
      `;
      item
        .querySelector("button")
        .addEventListener("click", () => selectTournoi(tournoi.id));
      elements.listeTournois.appendChild(item);
    });
}

function renderDetails() {
  const tournoi = state.tournois.find((t) => t.id === tournoiActif);
  if (!tournoi) {
    elements.tournoiTitre.textContent = "Sélectionne un tournoi";
    elements.tournoiDate.textContent = "";
    elements.tournoiDescription.textContent =
      "Choisis un tournoi dans la liste pour afficher les informations.";
    elements.listeEquipes.innerHTML =
      '<li class="empty-state">Aucun tournoi sélectionné.</li>';
    elements.statTotal.textContent = "0";
    elements.statCheckin.textContent = "0";
    elements.statPlaces.textContent = "0";
    return;
  }

  elements.tournoiTitre.textContent = tournoi.nom;
  elements.tournoiDate.textContent = formatDate(tournoi.date);
  elements.tournoiDescription.textContent = tournoi.description;

  elements.listeEquipes.innerHTML = "";

  if (tournoi.equipes.length === 0) {
    elements.listeEquipes.innerHTML =
      '<li class="empty-state">Aucune équipe inscrite pour le moment.</li>';
  } else {
    tournoi.equipes.forEach((equipe) => {
      const node = elements.templateEquipe.content.firstElementChild.cloneNode(true);
      node.dataset.id = equipe.id;
      node.querySelector(".team__name").textContent = equipe.nom;
      node.querySelector(".team__players").textContent = equipe.joueurs.join(", ");
      node.querySelector(
        ".team__contact"
      ).textContent = `Capitaine · ${equipe.capitaine}`;
      const check = node.querySelector(".checkin");
      check.checked = equipe.checkin;
      check.addEventListener("change", () => toggleCheckin(tournoi.id, equipe.id, check.checked));
      node
        .querySelector(".supprimer")
        .addEventListener("click", () => supprimerEquipe(tournoi.id, equipe.id));
      elements.listeEquipes.appendChild(node);
    });
  }

  const total = tournoi.equipes.length;
  const checkins = tournoi.equipes.filter((e) => e.checkin).length;
  const libres = Math.max(0, tournoi.capacite - total);
  elements.statTotal.textContent = total;
  elements.statCheckin.textContent = checkins;
  elements.statPlaces.textContent = libres;
}

function remplirSelect() {
  elements.tournoiSelect.innerHTML = "";
  state.tournois.forEach((tournoi) => {
    const option = document.createElement("option");
    option.value = tournoi.id;
    option.textContent = `${tournoi.nom} (${tournoi.equipes.length}/${tournoi.capacite})`;
    if (tournoi.id === tournoiActif) option.selected = true;
    elements.tournoiSelect.appendChild(option);
  });
}

function ajouterEquipe(event) {
  event.preventDefault();
  if (state.tournois.length === 0) return;

  const tournoiId = elements.tournoiSelect.value;
  const tournoi = state.tournois.find((t) => t.id === tournoiId);
  if (!tournoi) return;

  const joueurs = elements.joueurs.value
    .split(",")
    .map((j) => j.trim())
    .filter(Boolean);

  if (joueurs.length === 0) {
    alert("Ajoute au moins un joueur.");
    return;
  }

  if (tournoi.equipes.length >= tournoi.capacite) {
    alert("La capacité maximale de ce tournoi est atteinte.");
    return;
  }

  const equipe = {
    id: crypto.randomUUID(),
    nom: elements.nomEquipe.value.trim(),
    capitaine: elements.capitaine.value.trim(),
    joueurs,
    checkin: false,
  };

  tournoi.equipes.push(equipe);
  saveData(state);
  renderDetails();
  renderTournois();
  remplirSelect();

  elements.inscriptionForm.reset();
  selectTournoi(tournoiId);
}

function toggleCheckin(tournoiId, equipeId, value) {
  const tournoi = state.tournois.find((t) => t.id === tournoiId);
  if (!tournoi) return;
  const equipe = tournoi.equipes.find((e) => e.id === equipeId);
  if (!equipe) return;
  equipe.checkin = value;
  saveData(state);
  renderDetails();
}

function supprimerEquipe(tournoiId, equipeId) {
  const tournoi = state.tournois.find((t) => t.id === tournoiId);
  if (!tournoi) return;
  tournoi.equipes = tournoi.equipes.filter((e) => e.id !== equipeId);
  saveData(state);
  renderDetails();
  renderTournois();
  remplirSelect();
}

function creerTournoi(event) {
  if (event.submitter?.value === "cancel") return;
  event.preventDefault();

  const nouveau = {
    id: crypto.randomUUID(),
    nom: elements.nouveauNom.value.trim(),
    date: elements.nouvelleDate.value,
    description: elements.nouvelleDescription.value.trim(),
    capacite: Number.parseInt(elements.nouvelleCapacite.value, 10) || 16,
    equipes: [],
  };

  if (!nouveau.nom || !nouveau.date || !nouveau.description) {
    alert("Tous les champs sont requis.");
    return;
  }

  state.tournois.push(nouveau);
  saveData(state);
  elements.modal.close();
  elements.tournoiForm.reset();
  selectTournoi(nouveau.id);
}

function formatDate(value) {
  if (!value) return "Date à confirmer";
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function init() {
  renderTournois();
  renderDetails();
  remplirSelect();

  elements.inscriptionForm.addEventListener("submit", ajouterEquipe);
  elements.creerTournoi.addEventListener("click", () => {
    elements.modal.showModal();
    elements.nouveauNom.focus();
  });
  elements.tournoiForm.addEventListener("submit", creerTournoi);
  elements.modal.addEventListener("close", () => elements.tournoiForm.reset());
}

init();

