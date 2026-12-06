// DEEP DRIFT — the rules of the Reach: state, travel, survey, refuel,
// and the moment the ship wins or goes dark. No DOM here: the render
// layer reads state, this module decides what is true.

import { SITES, siteById } from "./chart.js";
import { DEPARTURE } from "./story.js";

export const START_FUEL = 100;
export const START_CREDITS = 30;
export const SURVEY_COST = 4;
export const GOAL = 6;
export const REFUEL_CREDITS = 10;
export const REFUEL_FUEL = 25;
export const HOME = "anvil";

export function newGame() {
  return {
    started: false,
    over: null, // null | "win" | "stranded"
    at: HOME,
    fuel: START_FUEL,
    data: 0,
    credits: START_CREDITS,
    jumps: 0,
    surveyed: [], // site ids, in survey order
    log: [], // { title, text }
    message: "",
  };
}

export function begin(s) {
  s.started = true;
  s.log.push({ title: DEPARTURE.title, text: DEPARTURE.text });
}

// Flight cost between two sites: rounded distance on the chart, scaled so
// a crossing of the whole Reach costs roughly a third of a full tank.
export function travelCost(aId, bId) {
  const a = siteById(aId);
  const b = siteById(bId);
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  return Math.max(1, Math.round(d * 0.42));
}

export function isSurveyed(s, id) {
  return s.surveyed.includes(id);
}

export function discoveries(s) {
  return s.surveyed.length;
}

function cheapestFlight(s) {
  let best = Infinity;
  for (const site of SITES) {
    if (site.id !== s.at) best = Math.min(best, travelCost(s.at, site.id));
  }
  return best;
}

// Stranded: the fuel left buys no action at all — no flight out, no
// survey here — and the ship is not sitting at Port Anvil with the
// credits to refuel. Evaluated after every action.
export function evaluateStranded(s) {
  if (s.over) return;
  const here = siteById(s.at);
  let cheapest = cheapestFlight(s);
  if (here.discovery && !isSurveyed(s, s.at)) cheapest = Math.min(cheapest, SURVEY_COST);
  const canRefuel = s.at === HOME && s.credits >= REFUEL_CREDITS;
  if (s.fuel < cheapest && !canRefuel) s.over = "stranded";
}

export function flyTo(s, id) {
  if (!s.started || s.over) return;
  const dest = siteById(id);
  if (id === s.at) {
    s.message = `The Drift is already at ${dest.name}.`;
    return;
  }
  const cost = travelCost(s.at, id);
  if (s.fuel < cost) {
    s.message = `Not enough fuel for ${dest.name} — that burn takes ${cost}, the gauge reads ${s.fuel}.`;
    return;
  }
  s.fuel -= cost;
  s.jumps += 1;
  s.at = id;
  s.message = `Burned ${cost} fuel. The Drift settles into ${dest.name}'s reach. ${dest.blurb}`;
  evaluateStranded(s);
}

export function survey(s) {
  if (!s.started || s.over) return;
  const here = siteById(s.at);
  if (!here.discovery) {
    s.message = "Port Anvil is home ground — nothing here to discover, only fuel to buy.";
    return;
  }
  if (isSurveyed(s, s.at)) {
    s.message = `${here.name} is already in the log. Its entry stands.`;
    return;
  }
  if (s.fuel < SURVEY_COST) {
    s.message = `A survey burn takes ${SURVEY_COST} fuel; the gauge reads ${s.fuel}.`;
    return;
  }
  s.fuel -= SURVEY_COST;
  const d = here.discovery;
  s.data += d.data;
  s.credits += d.credits;
  s.fuel += d.fuel;
  s.surveyed.push(s.at);
  s.log.push({ title: here.name, text: d.text });
  let reward = `+${d.data} data`;
  if (d.credits > 0) reward += `, +${d.credits} credits`;
  if (d.fuel > 0) reward += `, +${d.fuel} fuel skimmed`;
  s.message = `Survey complete at ${here.name} (${reward}). Discovery ${discoveries(s)} of ${GOAL} in the log.`;
  if (discoveries(s) >= GOAL) {
    s.over = "win";
    return;
  }
  evaluateStranded(s);
}

export function refuel(s) {
  if (!s.started || s.over) return;
  if (s.at !== HOME) {
    s.message = "Only Port Anvil sells fuel. Out here, the gauge is the law.";
    return;
  }
  if (s.credits < REFUEL_CREDITS) {
    s.message = `The depot master shakes her head: fuel is ${REFUEL_CREDITS} credits a measure, and the Drift is short.`;
    return;
  }
  s.credits -= REFUEL_CREDITS;
  s.fuel += REFUEL_FUEL;
  s.message = `Tanks topped: +${REFUEL_FUEL} fuel for ${REFUEL_CREDITS} credits. The depot master wishes the Drift quiet skies.`;
}

export function nearestUnsurveyed(s) {
  let best = null;
  for (const site of SITES) {
    if (!site.discovery || isSurveyed(s, site.id)) continue;
    const cost = site.id === s.at ? 0 : travelCost(s.at, site.id);
    if (!best || cost < best.cost) best = { site, cost };
  }
  return best;
}

export function objectiveText(s) {
  if (s.over === "win") return "Objective: Done. The Reach is charted, and the log is full of wonders.";
  if (s.over === "stranded") return "Objective: None left. The Drift goes dark among the uncharted.";
  const here = siteById(s.at);
  if (here.discovery && !isSurveyed(s, s.at)) {
    return `Objective: Survey 6 sites (${discoveries(s)}/6 logged). You are at unsurveyed ${here.name} — survey it (${SURVEY_COST} fuel).`;
  }
  const near = nearestUnsurveyed(s);
  if (!near) return "Objective: Every world is in the log.";
  return `Objective: Survey 6 sites (${discoveries(s)}/6 logged). Nearest unsurveyed: ${near.site.name}, ${near.cost} fuel.`;
}

export function hintText(s) {
  if (s.over === "win") return "Nothing left to hint at. The Reach is charted.";
  if (s.over === "stranded") return "No hint can burn fuel the Drift does not have.";
  const here = siteById(s.at);
  if (here.discovery && !isSurveyed(s, s.at)) {
    return `Survey ${here.name} now — you are already here, and a survey is only ${SURVEY_COST} fuel.`;
  }
  if (s.at === HOME && s.credits >= REFUEL_CREDITS && s.fuel < 60) {
    return `Refuel at Port Anvil while you are here: ${REFUEL_CREDITS} credits buys ${REFUEL_FUEL} fuel.`;
  }
  const near = nearestUnsurveyed(s);
  if (!near) return "Every world is surveyed. Extraordinary.";
  const trip = near.cost + SURVEY_COST;
  if (s.fuel < trip && s.credits >= REFUEL_CREDITS) {
    return `Fuel is short for ${near.site.name} (${trip} for the trip and survey). Get back to Port Anvil and refuel first.`;
  }
  return `Fly to ${near.site.name} (${near.cost} fuel) and survey it. ${near.site.blurb}`;
}
