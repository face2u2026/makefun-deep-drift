// DEEP DRIFT — boot: build the state (or a deterministic shot state),
// wire the clicks, and keep the screen honest after every action.

import { siteById } from "./chart.js";
import { DEPARTURE, MSG_PLAY_PRESET, MSG_START } from "./story.js";
import {
  begin,
  flyTo,
  hintText,
  newGame,
  refuel,
  survey,
} from "./engine.js";
import { renderApp } from "./render.js";

const root = document.getElementById("app");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const ui = { hovered: null };
let state = newGame();

function logEntry(siteId) {
  const site = siteById(siteId);
  return { title: site.name, text: site.discovery.text };
}

function applyShot(name) {
  if (name === "play") {
    // Mid-survey: three worlds logged, the Drift at Kharun, eyeing the
    // Glassfields next. Numbers match the discoveries in the log.
    state = newGame();
    state.started = true;
    state.at = "kharun";
    state.fuel = 46;
    state.data = 120; // Vesper 40 + Ossuary Drift 45 + Kharun 35
    state.credits = 45; // 30 start + Kharun salvage 15
    state.jumps = 4;
    state.surveyed = ["vesper", "ossuary", "kharun"];
    state.log = [
      { title: DEPARTURE.title, text: DEPARTURE.text },
      logEntry("vesper"),
      logEntry("ossuary"),
      logEntry("kharun"),
    ];
    state.message = MSG_PLAY_PRESET;
    ui.hovered = "glassfields";
  } else if (name === "end") {
    // The win: six discoveries, the Reach charted, tanks nearly dry.
    state = newGame();
    state.started = true;
    state.over = "win";
    state.at = "hollow";
    state.fuel = 9;
    state.data = 275; // 40 + 35 + 50 + 45 + 25 + 80
    state.credits = 75; // 30 + Kharun 15 + Saint Corvo 30
    state.jumps = 8;
    state.surveyed = ["vesper", "kharun", "mirrorsands", "ossuary", "corvo", "hollow"];
    state.log = [
      { title: DEPARTURE.title, text: DEPARTURE.text },
      ...state.surveyed.map(logEntry),
    ];
    state.message = "The Reach is charted.";
  }
  // "start" (and no shot at all) is simply a fresh, unbegun game:
  // the title overlay over the untouched chart.
}

if (shot) applyShot(shot);

function render() {
  renderApp(root, state, ui, acts);
}

const acts = {
  onSite(id) {
    if (!state.started || state.over) return;
    if (id === state.at) survey(state);
    else flyTo(state, id);
    render();
  },
  onAct(act) {
    if (act === "begin") {
      begin(state);
      state.message = MSG_START;
    } else if (act === "again") {
      state = newGame();
      begin(state);
      state.message = MSG_START;
      ui.hovered = null;
    } else if (act === "survey") {
      survey(state);
    } else if (act === "refuel") {
      refuel(state);
    } else if (act === "hint") {
      state.message = hintText(state);
    }
    render();
  },
  onHover(id) {
    if (ui.hovered === id) return;
    ui.hovered = id;
    render();
  },
};

render();
