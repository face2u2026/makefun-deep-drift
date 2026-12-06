// DEEP DRIFT — the drawing: star map, planets, the ship, the bars and
// the log. Reads state from engine.js, owns no rules; every click is
// handed back to main.js through the acts callbacks.

import { SITES } from "./chart.js";
import {
  GOAL,
  REFUEL_CREDITS,
  REFUEL_FUEL,
  SURVEY_COST,
  discoveries,
  isSurveyed,
  objectiveText,
  travelCost,
} from "./engine.js";
import { HOWTO, LOSE_AGAIN, LOSE_TEXT, LOSE_TITLE, PITCH, TITLE, WIN_AGAIN, WIN_TEXT, WIN_TITLE, BEGIN_LABEL } from "./story.js";

// A fixed starfield: a tiny seeded LCG, so the sky is identical on every
// load and in every screenshot.
function starfield() {
  let seed = 20261204;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  let html = "";
  for (let i = 0; i < 110; i++) {
    const x = (next() * 100).toFixed(2);
    const y = (next() * 100).toFixed(2);
    const s = (next() * 1.6 + 0.6).toFixed(1);
    const o = (next() * 0.55 + 0.25).toFixed(2);
    html += `<span class="star" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;opacity:${o}"></span>`;
  }
  return html;
}

function planetBody(site) {
  const style = `--base:${site.base};--glow:${site.glow}`;
  if (site.kind === "cluster") {
    const rocks = [
      [30, 40, 34], [58, 26, 24], [70, 52, 28], [44, 62, 20],
      [22, 66, 16], [64, 74, 15], [50, 44, 18],
    ];
    const dots = rocks
      .map(([x, y, s]) => `<span class="rock" style="left:${x}%;top:${y}%;width:${s}%;height:${s}%"></span>`)
      .join("");
    return `<span class="planet cluster" style="${style}">${dots}</span>`;
  }
  if (site.kind === "station") {
    return `<span class="planet station" style="${style}"><span class="station-core"></span><span class="station-arm a"></span><span class="station-arm b"></span></span>`;
  }
  if (site.kind === "ringed") {
    return `<span class="planet ringed" style="${style}"><span class="ring"></span><span class="sphere"></span></span>`;
  }
  if (site.kind === "star") {
    return `<span class="planet hollowstar" style="${style}"></span>`;
  }
  if (site.kind === "depot") {
    return `<span class="planet depot" style="${style}"><span class="sphere"></span><span class="dock"></span></span>`;
  }
  return `<span class="planet world" style="${style}"><span class="sphere"></span></span>`;
}

function siteHtml(s, ui, site) {
  const here = s.at === site.id;
  const done = isSurveyed(s, site.id);
  const cls = ["site", here ? "here" : "", done ? "surveyed" : "", ui.hovered === site.id ? "hovered" : ""]
    .filter(Boolean)
    .join(" ");
  const size = (site.r * 2).toFixed(1);
  return `
  <button class="${cls}" data-site="${site.id}" style="left:${site.x}%;top:${site.y}%;width:${size}%" aria-label="${site.name}">
    ${planetBody(site)}
    ${done ? '<span class="check">✓</span>' : ""}
    <span class="sitename">${site.name}</span>
  </button>`;
}

function routeLine(s, ui) {
  if (!ui.hovered || ui.hovered === s.at || s.over) return "";
  const a = SITES.find((x) => x.id === s.at);
  const b = SITES.find((x) => x.id === ui.hovered);
  // The map is 16:10, so the SVG viewBox squashes y by 0.625.
  return `<line x1="${a.x}" y1="${(a.y * 0.625).toFixed(2)}" x2="${b.x}" y2="${(b.y * 0.625).toFixed(2)}" />`;
}

function hoverChip(s, ui) {
  if (!ui.hovered || s.over) return "";
  const site = SITES.find((x) => x.id === ui.hovered);
  let note;
  if (site.id === s.at) note = isSurveyed(s, site.id) || !site.discovery ? "You are here" : `Survey — ${SURVEY_COST} fuel`;
  else if (isSurveyed(s, site.id)) note = `Surveyed ✓ · ${travelCost(s.at, site.id)} fuel to fly`;
  else note = `${travelCost(s.at, site.id)} fuel to fly`;
  const flip = site.x > 72 ? "flip" : "";
  const low = site.y < 16 ? "low" : "";
  return `<div class="chip ${flip} ${low}" style="left:${site.x}%;top:${site.y}%"><b>${site.name}</b><span>${note}</span><em>${site.blurb}</em></div>`;
}

function shipHtml(s) {
  const site = SITES.find((x) => x.id === s.at);
  return `<div class="ship" style="left:${site.x}%;top:${site.y}%" title="The Drift"><span class="ship-body"></span><span class="ship-tag">DRIFT</span></div>`;
}

function logHtml(s) {
  if (s.log.length === 0) return `<p class="log-empty">The log is empty. It will not stay that way.</p>`;
  return s.log
    .map((e, i) => `<li><span class="log-no">${String(i + 1).padStart(2, "0")}</span><div><b>${e.title}</b><p>${e.text}</p></div></li>`)
    .join("");
}

function overlayHtml(s) {
  if (!s.started) {
    return `
    <div class="overlay">
      <div class="card">
        <h1>${TITLE}</h1>
        <p class="pitch">${PITCH}</p>
        <ul class="howto">${HOWTO.map((h) => `<li>${h}</li>`).join("")}</ul>
        <button class="big" data-act="begin">${BEGIN_LABEL}</button>
      </div>
    </div>`;
  }
  if (s.over) {
    const win = s.over === "win";
    return `
    <div class="overlay">
      <div class="card">
        <h1 class="${win ? "win" : "lose"}">${win ? WIN_TITLE : LOSE_TITLE}</h1>
        <p class="pitch">${win ? WIN_TEXT : LOSE_TEXT}</p>
        <p class="stats">Data gathered: <b>${s.data}</b> · Fuel remaining: <b>${s.fuel}</b> · Jumps made: <b>${s.jumps}</b> · Discoveries: <b>${discoveries(s)}/${GOAL}</b></p>
        <button class="big" data-act="again">${win ? WIN_AGAIN : LOSE_AGAIN}</button>
      </div>
    </div>`;
  }
  return "";
}

export function renderApp(root, s, ui, acts) {
  const here = SITES.find((x) => x.id === s.at);
  const surveyLabel =
    here.discovery && !isSurveyed(s, s.at)
      ? `Survey ${here.name} (${SURVEY_COST} fuel)`
      : `Survey (nothing new here)`;
  root.innerHTML = `
  <div class="app">
    <header class="topbar">
      <span class="brand">${TITLE}</span>
      <div class="stats">
        <span class="stat">FUEL <b class="${s.fuel < 20 ? "low" : ""}">${s.fuel}</b></span>
        <span class="stat">DATA <b>${s.data}</b></span>
        <span class="stat">CREDITS <b>${s.credits}</b></span>
        <span class="stat">DISCOVERIES <b>${discoveries(s)}/${GOAL}</b></span>
      </div>
    </header>
    <div class="objective">${objectiveText(s)}</div>
    <div class="layout">
      <section class="mapwrap">
        <div class="map">
          ${starfield()}
          <svg class="routes" viewBox="0 0 100 62.5" preserveAspectRatio="none">${routeLine(s, ui)}</svg>
          ${SITES.map((site) => siteHtml(s, ui, site)).join("")}
          ${shipHtml(s)}
          ${hoverChip(s, ui)}
        </div>
        <p class="message">${s.message}</p>
        <div class="actions">
          <button class="act" data-act="survey">${surveyLabel}</button>
          <button class="act" data-act="refuel">Refuel at Port Anvil (${REFUEL_CREDITS} credits → ${REFUEL_FUEL} fuel)</button>
          <button class="act" data-act="hint">Hint</button>
        </div>
      </section>
      <aside class="logpanel">
        <h2>SHIP'S LOG</h2>
        <ol class="log">${logHtml(s)}</ol>
      </aside>
    </div>
    ${overlayHtml(s)}
  </div>`;

  root.querySelectorAll("[data-site]").forEach((el) => {
    el.addEventListener("click", () => acts.onSite(el.dataset.site));
    el.addEventListener("mouseenter", () => acts.onHover(el.dataset.site));
  });
  const map = root.querySelector(".map");
  if (map) map.addEventListener("mouseleave", () => acts.onHover(null));
  root.querySelectorAll("[data-act]").forEach((el) => {
    el.addEventListener("click", () => acts.onAct(el.dataset.act));
  });
}
