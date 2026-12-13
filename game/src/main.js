// Gilded Lagoon — a fishing day on a dark-green lagoon.
// Cast with a power swing, watch the bobber, strike on the bite, then
// play the fish on a tension line. Sell the catch at the dock shop,
// upgrade bait and line, and fill the day log before dusk.
// Keyboard + mouse, offline static files, synthesized sound.
import { makeRng, range } from "./random.js";
import { rollCatch } from "./fish.js";
import { sfx } from "./audio.js";
import { draw } from "./render.js";

const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") ?? 20261213) >>> 0;
const shot = params.get("shot");
const rng = makeRng(seed);

export const DAY_SECONDS = 210;
export const SHOP = [
  { key: "bait", name: "Golden Bait", desc: "Rarer fish bite more often", prices: [60, 140, 300] },
  { key: "line", name: "Braided Line", desc: "Wider safe tension zone", prices: [50, 120, 260] },
  { key: "reel", name: "Swift Reel", desc: "Fish tire faster while reeling", prices: [50, 120, 260] },
];

export const G = {
  state: "title", // title | idle | charging | flying | waiting | bite | reeling | caught | shop | dayend
  t: 0, dayLeft: DAY_SECONDS, coins: 25, points: 0, catches: 0, escaped: 0,
  log: [], upgrades: { bait: 0, line: 0, reel: 0 },
  aim: 0.55, power: 0, powerDir: 1,
  bobber: null, biteIn: 0, biteWindow: 0, pending: null,
  reel: null, caught: null, toast: "", toastT: 0,
  mouse: { x: W / 2, y: H / 2, down: false },
  keys: new Set(), shadows: [], ripples: [], splashes: [], birds: [],
  message: "Hold SPACE or mouse to charge your cast, release to throw.",
};

for (let i = 0; i < 9; i++) {
  G.shadows.push({ x: range(rng, 430, 1220), y: range(rng, 520, 665), v: range(rng, 14, 42) * (rng() < 0.5 ? -1 : 1), s: range(rng, 0.6, 1.5), ph: range(rng, 0, 6.28) });
}
for (let i = 0; i < 5; i++) G.birds.push({ x: range(rng, 0, W), y: range(rng, 60, 170), v: range(rng, 18, 34), ph: range(rng, 0, 6.28) });

function toast(text) { G.toast = text; G.toastT = 3.2; }

function startCast() {
  if (G.state !== "idle") return;
  G.state = "charging"; G.power = 0; G.powerDir = 1;
}
function releaseCast() {
  if (G.state !== "charging") return;
  const dist = 260 + G.power * 640; // px from the rod tip
  const targetX = Math.min(1240, 330 + dist);
  G.bobber = { x: 330, y: 300, tx: targetX, ty: 512 + G.power * 60, fly: 0, fromX: 330, fromY: 300 };
  G.state = "flying";
  sfx.cast();
}
function landBobber() {
  G.state = "waiting";
  G.biteIn = range(rng, 2.2, 6.5) / (1 + G.upgrades.bait * 0.18);
  G.ripples.push({ x: G.bobber.x, y: G.bobber.y, r: 4, a: 0.8 });
  G.message = "Watch the bobber… strike the instant it dives!";
  sfx.plip();
}
function strike() {
  if (G.state === "bite") {
    const depth = (G.bobber.y - 512) / 60;
    G.pending = rollCatch(rng, G.upgrades.bait, Math.max(0, Math.min(1, depth)));
    G.reel = { tension: 0.45, progress: 0.12, pull: 0, pullT: range(rng, 0.6, 1.4), fishX: G.bobber.x, fishY: G.bobber.y + 26, jump: 0 };
    G.state = "reeling";
    G.message = "Fish on! Hold to reel — keep tension in the gold zone.";
    sfx.splash();
  } else if (G.state === "waiting") {
    toast("Too soon — you scared it off.");
    G.state = "idle"; G.bobber = null;
    G.message = "Hold SPACE or mouse to charge your cast, release to throw.";
  }
}
function landFish() {
  const c = G.pending;
  G.catches++; G.points += c.points;
  G.log.unshift({ name: c.species.name, kg: c.kg, value: c.value, tier: c.species.tier, trophy: c.trophy, sold: false });
  G.caught = c; G.state = "caught"; G.bobber = null; G.reel = null;
  sfx.catchJingle(c.species.tier);
}
function loseFish(why) {
  G.escaped++; G.state = "idle"; G.bobber = null; G.reel = null; G.pending = null;
  toast(why);
  G.message = "Hold SPACE or mouse to charge your cast, release to throw.";
  sfx.snap();
}
export function sellAll() {
  const unsold = G.log.filter((e) => !e.sold);
  if (!unsold.length) { toast("Nothing to sell yet — catch something first."); return; }
  const sum = unsold.reduce((a, e) => a + e.value, 0);
  unsold.forEach((e) => { e.sold = true; });
  G.coins += sum; G.points += Math.round(sum / 2);
  toast(`Sold ${unsold.length} fish for ${sum} coins.`);
  sfx.coin();
}
export function buy(i) {
  const item = SHOP[i], lvl = G.upgrades[item.key];
  if (lvl >= 3) { toast(`${item.name} is already maxed.`); return; }
  const price = item.prices[lvl];
  if (G.coins < price) { toast(`Need ${price} coins for ${item.name} ${"★".repeat(lvl + 1)}.`); return; }
  G.coins -= price; G.upgrades[item.key]++;
  toast(`${item.name} upgraded to ${"★".repeat(lvl + 1)}.`);
  sfx.buy();
}

function press() {
  if (G.state === "title") { G.state = "idle"; return; }
  if (G.state === "caught") { G.state = "idle"; G.caught = null; G.message = "Hold SPACE or mouse to charge your cast, release to throw."; return; }
  if (G.state === "dayend") { location.search = `?seed=${(seed + 1) >>> 0}`; return; }
  if (G.state === "idle") startCast();
  else if (G.state === "waiting" || G.state === "bite") strike();
}
function release() { if (G.state === "charging") releaseCast(); }

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  G.mouse.x = (e.clientX - r.left) * (W / r.width);
  G.mouse.y = (e.clientY - r.top) * (H / r.height);
  G.aim = Math.max(0.15, Math.min(1, (G.mouse.x - 330) / 900));
});
canvas.addEventListener("pointerdown", (e) => {
  G.mouse.down = true;
  if (G.state === "shop") { shopClick(); return; }
  press();
});
window.addEventListener("pointerup", () => { G.mouse.down = false; release(); });
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  G.keys.add(k);
  if (k === " " || k === "enter") { e.preventDefault(); if (G.state === "shop") return; press(); }
  if (k === "b" || k === "l") {
    if (G.state === "shop") G.state = G.shopReturn ?? "idle";
    else if (["idle", "title", "caught"].includes(G.state)) { G.shopReturn = G.state === "title" ? "idle" : G.state; G.state = "shop"; }
  }
  if (G.state === "shop") {
    if (k === "s") sellAll();
    if (["1", "2", "3"].includes(k)) buy(Number(k) - 1);
    if (k === "escape") G.state = G.shopReturn ?? "idle";
  }
  if (k === "arrowleft") G.aim = Math.max(0.15, G.aim - 0.06);
  if (k === "arrowright") G.aim = Math.min(1, G.aim + 0.06);
});
window.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  G.keys.delete(k);
  if (k === " " || k === "enter") release();
});
function shopClick() {
  const { x, y } = G.mouse;
  if (x > 860 && x < 1130 && y > 560 && y < 612) { sellAll(); return; }
  for (let i = 0; i < 3; i++) {
    const by = 300 + i * 86;
    if (x > 860 && x < 1130 && y > by && y < by + 64) { buy(i); return; }
  }
  if (x > 1080 && y < 120) G.state = G.shopReturn ?? "idle";
}

function update(dt) {
  G.t += dt;
  if (G.toastT > 0) G.toastT -= dt;
  for (const s of G.shadows) {
    s.x += s.v * dt; s.ph += dt * 3;
    if (s.x < 400) s.v = Math.abs(s.v);
    if (s.x > 1245) s.v = -Math.abs(s.v);
  }
  for (const b of G.birds) { b.x += b.v * dt; b.ph += dt * 6; if (b.x > W + 40) b.x = -40; }
  G.ripples = G.ripples.filter((r) => (r.r += dt * 46, r.a -= dt * 0.55, r.a > 0));
  G.splashes = G.splashes.filter((p) => (p.x += p.vx * dt, p.y += p.vy * dt, p.vy += 620 * dt, p.life -= dt, p.life > 0));

  if (!["title", "dayend"].includes(G.state) && !shot) {
    G.dayLeft -= dt;
    if (G.dayLeft <= 0) { G.dayLeft = 0; G.state = "dayend"; }
  }

  if (G.state === "charging") {
    G.power += G.powerDir * dt * 1.15;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
  } else if (G.state === "flying") {
    const b = G.bobber;
    b.fly += dt * 1.7;
    const k = Math.min(1, b.fly);
    b.x = b.fromX + (b.tx - b.fromX) * k;
    b.y = b.fromY + (b.ty - b.fromY) * k - Math.sin(k * Math.PI) * 190;
    if (k >= 1) { b.y = b.ty; landBobber(); }
  } else if (G.state === "waiting") {
    G.biteIn -= dt;
    if (rng() < dt * 0.7) G.ripples.push({ x: G.bobber.x + range(rng, -26, 26), y: G.bobber.y + range(rng, -4, 8), r: 3, a: 0.5 });
    if (G.biteIn <= 0) {
      G.state = "bite"; G.biteWindow = 0.85;
      G.message = "BITE! Strike now — SPACE or click!";
      sfx.bite();
      for (let i = 0; i < 14; i++) G.splashes.push({ x: G.bobber.x, y: G.bobber.y, vx: range(rng, -90, 90), vy: range(rng, -190, -60), life: range(rng, 0.3, 0.6) });
    }
  } else if (G.state === "bite") {
    G.biteWindow -= dt;
    if (G.biteWindow <= 0) loseFish("It spat the hook and slipped away.");
  } else if (G.state === "reeling") {
    const r = G.reel, fight = G.pending.species.fight;
    const holding = G.mouse.down || G.keys.has(" ");
    r.pullT -= dt;
    if (r.pullT <= 0) { r.pull = rng() < 0.62 ? range(rng, 0.5, 1) * fight : -0.25; r.pullT = range(rng, 0.7, 1.6); }
    r.tension += ((holding ? 0.42 : -0.34) + r.pull * 0.30) * dt;
    r.tension = Math.max(0, Math.min(1.15, r.tension));
    const zone = 0.16 + G.upgrades.line * 0.035;
    const inZone = Math.abs(r.tension - 0.55) <= zone;
    if (holding && inZone) r.progress += dt * (0.16 + G.upgrades.reel * 0.035) / (0.7 + fight * 0.5);
    else if (r.tension > 0.55 + zone) r.progress -= dt * 0.05;
    if (holding && rng() < dt * 9) sfx.click();
    r.fishX += (330 + (1 - r.progress) * 620 - r.fishX) * dt * 2.2;
    r.fishY = 548 + Math.sin(G.t * 5) * 16;
    r.jump = Math.max(0, r.jump - dt * 1.6);
    if (rng() < dt * (0.5 + fight) && r.jump === 0) {
      r.jump = 1; sfx.splash();
      for (let i = 0; i < 16; i++) G.splashes.push({ x: r.fishX, y: 540, vx: range(rng, -110, 110), vy: range(rng, -260, -80), life: range(rng, 0.35, 0.7) });
    }
    if (r.tension >= 1.12) loseFish("The line snapped! Ease off when it surges.");
    else if (r.progress >= 1) landFish();
    else if (r.progress <= -0.05) loseFish("It shook free at the dock.");
  }
}

// Deterministic staging for screenshots: ?shot=cast|reel|catch|shop
function stageShot(name) {
  G.dayLeft = 142; G.coins = 186; G.points = 1240; G.catches = 5; G.escaped = 1;
  G.upgrades = { bait: 1, line: 1, reel: 0 };
  const demo = [
    ["Gilded Koi", 3.2, 118, 2, true], ["Reed Pike", 1.6, 26, 1, false],
    ["Amber Perch", 0.7, 11, 0, false], ["Velvet Catfish", 2.4, 41, 1, false],
    ["Moss Minnow", 0.3, 5, 0, false],
  ];
  G.log = demo.map(([name, kg, value, tier, trophy]) => ({ name, kg, value, tier, trophy, sold: false }));
  if (name === "cast") {
    G.state = "waiting";
    G.bobber = { x: 940, y: 556, tx: 940, ty: 556, fly: 1, fromX: 330, fromY: 300 };
    G.ripples.push({ x: 940, y: 556, r: 26, a: 0.55 }, { x: 940, y: 556, r: 52, a: 0.3 });
    G.message = "Watch the bobber… strike the instant it dives!";
  } else if (name === "reel") {
    G.state = "reeling";
    G.pending = rollCatch(makeRng(7), 3, 0.9);
    G.pending = { ...G.pending, species: { name: "Gilded Koi", tier: 2, weight: [1.5, 4], price: 85, fight: 0.85, body: "#e8b93c", fin: "#c47f1e", belly: "#fff3cf" }, kg: 3.2, value: 118, points: 308, trophy: true };
    G.reel = { tension: 0.58, progress: 0.62, pull: 0.7, pullT: 1, fishX: 760, fishY: 532, jump: 0.75 };
    G.bobber = { x: 760, y: 540 };
    for (let i = 0; i < 22; i++) G.splashes.push({ x: 760 + range(rng, -40, 40), y: 538, vx: range(rng, -120, 120), vy: range(rng, -280, -90), life: range(rng, 0.3, 0.65) });
    G.message = "Fish on! Hold to reel — keep tension in the gold zone.";
  } else if (name === "catch") {
    G.state = "caught"; G.catches = 6;
    G.caught = { species: { name: "Gilded Koi", tier: 2, weight: [1.5, 4], price: 85, fight: 0.85, body: "#e8b93c", fin: "#c47f1e", belly: "#fff3cf" }, kg: 3.2, value: 118, points: 308, trophy: true };
    G.log.unshift({ name: "Gilded Koi", kg: 3.2, value: 118, tier: 2, trophy: true, sold: false });
  } else if (name === "shop") {
    G.state = "shop"; G.shopReturn = "idle";
  }
}
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt); else { G.t += dt; }
  draw(ctx, G, W, H);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
