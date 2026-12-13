// All drawing for Gilded Lagoon: dawn lagoon, dock, fisher, line, fish,
// HUD, catch card, day log + dock shop. Dark green and gold throughout.
import { TIER_NAMES, TIER_COLORS } from "./fish.js";
import { SHOP, DAY_SECONDS } from "./main.js";

const GOLD = "#f2c94c", CREAM = "#f7ecd2", INK = "#06231a";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(6,35,26,${alpha})`;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = "rgba(242,201,76,.75)"; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, s, x, y, size, color = CREAM, align = "left", weight = 600) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

export function drawFish(ctx, x, y, len, species, flip = 1, bend = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(flip, 1); ctx.rotate(bend);
  const h = len * 0.34;
  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -h * 0.85);
  ctx.quadraticCurveTo(-len * 0.58, 0, -len * 0.68, h * 0.85);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -h, 0, h);
  grad.addColorStop(0, species.body); grad.addColorStop(0.62, species.body); grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h, len * 0.34, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.55, 0, len * 0.34, h * 0.42);
  ctx.quadraticCurveTo(-len * 0.1, h, -len * 0.5, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.72);
  ctx.quadraticCurveTo(len * 0.02, -h * 1.35, len * 0.2, -h * 0.55);
  ctx.quadraticCurveTo(0, -h * 0.5, -len * 0.18, -h * 0.72);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(len * 0.08, h * 0.34, len * 0.13, h * 0.34, 0.7, 0, 6.29);
  ctx.fill();
  // scale arcs + gill
  ctx.strokeStyle = "rgba(6,35,26,.28)"; ctx.lineWidth = Math.max(1, len * 0.012);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(len * (0.16 - i * 0.15), 0, h * 0.62, -1.1, 1.1);
    ctx.stroke();
  }
  // eye + mouth
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.18, len * 0.045, 0, 6.29); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.18, len * 0.024, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "rgba(6,35,26,.55)"; ctx.lineWidth = Math.max(1.2, len * 0.014);
  ctx.beginPath(); ctx.arc(len * 0.47, h * 0.1, len * 0.05, 2.6, 4.4); ctx.stroke();
  ctx.restore();
}

function drawScene(ctx, G, W, H) {
  const dayK = 1 - G.dayLeft / DAY_SECONDS; // 0 dawn -> 1 dusk
  const sky = ctx.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, dayK < 0.5 ? "#123c2e" : "#2a2340");
  sky.addColorStop(0.55, dayK < 0.5 ? "#2e6b4f" : "#7a4a3a");
  sky.addColorStop(1, "#e8b45a");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 505);
  // sun low over the water
  const sunX = 240 + dayK * 800, sunY = 430 - Math.sin(dayK * Math.PI) * 240;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, "rgba(255,230,160,.95)"); glow.addColorStop(0.25, "rgba(242,201,76,.55)"); glow.addColorStop(1, "rgba(242,201,76,0)");
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 6.29); ctx.fill();
  // birds
  ctx.strokeStyle = "rgba(6,35,26,.7)"; ctx.lineWidth = 2.4;
  for (const b of G.birds) {
    const flap = Math.sin(b.ph) * 5;
    ctx.beginPath();
    ctx.moveTo(b.x - 11, b.y + flap); ctx.quadraticCurveTo(b.x, b.y - 4, b.x + 2, b.y);
    ctx.quadraticCurveTo(b.x + 5, b.y - 4, b.x + 14, b.y + flap);
    ctx.stroke();
  }
  // far hills + pines
  ctx.fillStyle = "#17452f";
  ctx.beginPath(); ctx.moveTo(0, 505);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 452 - Math.sin(x * 0.006 + 2) * 46 - Math.sin(x * 0.017) * 14);
  ctx.lineTo(W, 505); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#0d3320";
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % W, base = 492 - Math.sin(x * 0.006 + 2) * 30, hgt = 44 + ((i * 37) % 34);
    ctx.beginPath();
    ctx.moveTo(x, base - hgt); ctx.lineTo(x - 13, base); ctx.lineTo(x + 13, base); ctx.closePath(); ctx.fill();
  }
  // water
  const water = ctx.createLinearGradient(0, 500, 0, H);
  water.addColorStop(0, "#2e7d5b"); water.addColorStop(0.35, "#17573d"); water.addColorStop(1, "#082e20");
  ctx.fillStyle = water; ctx.fillRect(0, 500, W, H - 500);
  // sun glitter path
  ctx.fillStyle = "rgba(255,220,140,.35)";
  for (let i = 0; i < 46; i++) {
    const y = 508 + ((i * 53) % 200);
    const spread = 26 + (y - 500) * 0.55;
    const x = sunX + Math.sin(i * 12.9898 + G.t * 1.7) * spread;
    ctx.fillRect(x, y, 14 + (i % 5) * 7, 2.4);
  }
  // wave lines
  ctx.strokeStyle = "rgba(220,245,220,.20)"; ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y = 528 + row * 42 + Math.sin(x * 0.02 + G.t * 1.6 + row * 1.7) * 3.4;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // fish shadows under the surface
  for (const s of G.shadows) {
    ctx.save();
    ctx.globalAlpha = 0.34;
    drawFish(ctx, s.x, s.y + Math.sin(s.ph) * 3, 74 * s.s, { body: "#0a2e1f", fin: "#0a2e1f", belly: "#0a2e1f" }, s.v > 0 ? 1 : -1, Math.sin(s.ph * 2) * 0.06);
    ctx.restore();
  }
  // reeds at the edges
  ctx.strokeStyle = "#1d5c3c"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < 22; i++) {
    const x = i < 11 ? 8 + i * 13 : W - 8 - (i - 11) * 13;
    const sway = Math.sin(G.t * 1.3 + i) * 5;
    ctx.beginPath(); ctx.moveTo(x, 640); ctx.quadraticCurveTo(x + sway, 560, x + sway * 1.8, 492 + (i % 4) * 16); ctx.stroke();
  }
  // ripples + splashes
  ctx.lineWidth = 2;
  for (const r of G.ripples) {
    ctx.strokeStyle = `rgba(230,250,230,${Math.max(0, r.a)})`;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, 6.29); ctx.stroke();
  }
  ctx.fillStyle = "rgba(235,252,240,.9)";
  for (const p of G.splashes) { ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 6.29); ctx.fill(); }
}

function drawDockAndFisher(ctx, G) {
  // dock planks
  ctx.fillStyle = "#5a3d22";
  ctx.fillRect(0, 560, 330, 20);
  ctx.fillStyle = "#6e4c2a";
  for (let x = 6; x < 330; x += 46) ctx.fillRect(x, 556, 40, 10);
  ctx.fillStyle = "#3f2a16";
  ctx.fillRect(36, 580, 18, 120); ctx.fillRect(272, 580, 18, 120);
  // crate + lantern
  ctx.fillStyle = "#7a5a33"; ctx.fillRect(52, 512, 52, 46);
  ctx.strokeStyle = "#4c3519"; ctx.lineWidth = 3; ctx.strokeRect(52, 512, 52, 46);
  ctx.beginPath(); ctx.moveTo(52, 512); ctx.lineTo(104, 558); ctx.moveTo(104, 512); ctx.lineTo(52, 558); ctx.stroke();
  const flick = 0.75 + Math.sin(G.t * 9) * 0.12;
  const lg = ctx.createRadialGradient(150, 528, 4, 150, 528, 74);
  lg.addColorStop(0, `rgba(255,214,120,${0.75 * flick})`); lg.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = lg; ctx.fillRect(70, 450, 160, 160);
  ctx.fillStyle = "#2c2114"; ctx.fillRect(140, 506, 20, 30);
  ctx.fillStyle = "#ffd678"; ctx.fillRect(144, 512, 12, 17);
  // fisher silhouette with gold trim
  const fx = 238, fy = 556;
  const lean = G.state === "charging" ? -G.power * 0.16 : G.state === "reeling" ? 0.12 + Math.sin(G.t * 7) * 0.03 : Math.sin(G.t * 1.4) * 0.02;
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(lean);
  ctx.strokeStyle = "#0b2a1e"; ctx.lineCap = "round";
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(-16, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(20, 0); ctx.stroke();
  ctx.lineWidth = 21;
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(6, -118); ctx.stroke();
  ctx.fillStyle = "#0b2a1e";
  ctx.beginPath(); ctx.arc(10, -140, 17, 0, 6.29); ctx.fill();
  // hat
  ctx.fillStyle = "#c99a3a";
  ctx.beginPath(); ctx.ellipse(10, -152, 30, 7, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, -158, 16, 10, 0, 3.14, 6.29); ctx.fill();
  // arms to the rod grip
  ctx.strokeStyle = "#0b2a1e"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(6, -110); ctx.lineTo(48, -88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -104); ctx.lineTo(34, -74); ctx.stroke();
  ctx.restore();
  // rod: from grip to a bent tip
  const grip = { x: fx + 48, y: fy - 88 };
  const bendAmt = G.state === "reeling" ? 46 + G.reel.tension * 60 : G.state === "charging" ? G.power * 34 : 10;
  const tip = { x: 470, y: 300 + bendAmt };
  ctx.strokeStyle = "#3a2a16"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 16);
  ctx.quadraticCurveTo(360, 330 + bendAmt * 0.4, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 12, 9, 0, 6.29); ctx.stroke();
  return tip;
}

function drawLine(ctx, G, tip) {
  let end = null;
  if (G.state === "flying" || G.state === "waiting" || G.state === "bite") end = G.bobber;
  if (G.state === "reeling") end = { x: G.reel.fishX, y: G.reel.fishY - G.reel.jump * 74 };
  if (!end) return;
  const sag = G.state === "reeling" ? 6 : 44;
  ctx.strokeStyle = "rgba(247,236,210,.92)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
  ctx.stroke();
  if (G.state !== "reeling") {
    const bobY = end.y + (G.state === "bite" ? 9 : Math.sin(G.t * 2.6) * 3);
    ctx.fillStyle = "#d64541"; ctx.beginPath(); ctx.arc(end.x, bobY, 8, 3.14, 6.29); ctx.fill();
    ctx.fillStyle = "#fdf6e3"; ctx.beginPath(); ctx.arc(end.x, bobY, 8, 0, 3.14); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(end.x, bobY, 8, 0, 6.29); ctx.stroke();
    if (G.state === "bite") {
      text(ctx, "!", end.x, bobY - 44, 54, GOLD, "center", 800);
      ctx.strokeStyle = "rgba(255,240,200,.8)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(end.x, end.y + 6, 40 + Math.sin(G.t * 14) * 7, 12, 0, 0, 6.29); ctx.stroke();
    }
  } else {
    const r = G.reel;
    const jumpY = r.fishY - r.jump * 74;
    drawFish(ctx, r.fishX, jumpY, 92 + G.pending.kg * 9, G.pending.species, -1, -0.5 + r.jump * 0.9);
    ctx.strokeStyle = "rgba(255,240,200,.55)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.fishX, 548, 58, 13, 0, 0, 6.29); ctx.stroke();
  }
}

function drawHud(ctx, G, W) {
  panel(ctx, 18, 16, 560, 64);
  const mins = Math.floor(G.dayLeft / 60), secs = Math.floor(G.dayLeft % 60);
  text(ctx, `☀ ${mins}:${String(secs).padStart(2, "0")}`, 42, 49, 30, G.dayLeft < 30 ? "#ff9d7a" : GOLD, "left", 800);
  // day progress bar
  ctx.fillStyle = "rgba(247,236,210,.22)"; rr(ctx, 168, 42, 150, 13, 6); ctx.fill();
  ctx.fillStyle = GOLD; rr(ctx, 168, 42, 150 * (G.dayLeft / DAY_SECONDS), 13, 6); ctx.fill();
  text(ctx, `★ ${G.points} pts`, 348, 49, 26, CREAM, "left", 800);
  text(ctx, `◉ ${G.coins}`, 492, 49, 26, GOLD, "left", 800);
  panel(ctx, W - 330, 16, 312, 64);
  text(ctx, `Caught ${G.catches}   ·   Escaped ${G.escaped}`, W - 174, 49, 24, CREAM, "center", 700);
  // message ribbon
  panel(ctx, W / 2 - 430, 648, 860, 52, 0.78);
  text(ctx, G.message, W / 2, 675, 23, CREAM, "center", 600);
  text(ctx, "B — log & shop", W - 24, 104, 19, "rgba(247,236,210,.85)", "right", 600);
  if (G.toastT > 0 && G.toast) {
    panel(ctx, W / 2 - 330, 96, 660, 50, 0.9);
    text(ctx, G.toast, W / 2, 122, 23, GOLD, "center", 700);
  }
  if (G.state === "charging") {
    panel(ctx, 420, 596, 440, 40, 0.85);
    ctx.fillStyle = "rgba(247,236,210,.2)"; rr(ctx, 440, 609, 340, 14, 7); ctx.fill();
    const grad = ctx.createLinearGradient(440, 0, 780, 0);
    grad.addColorStop(0, "#7fc97f"); grad.addColorStop(0.7, GOLD); grad.addColorStop(1, "#e0653a");
    ctx.fillStyle = grad; rr(ctx, 440, 609, 340 * G.power, 14, 7); ctx.fill();
    text(ctx, "POWER", 816, 617, 17, GOLD, "left", 800);
  }
  if (G.state === "reeling") {
    const r = G.reel, zone = 0.16 + G.upgrades.line * 0.035;
    panel(ctx, 420, 120, 440, 96, 0.88);
    text(ctx, `${G.pending.species.name} · ${G.pending.kg.toFixed(1)} kg`, 640, 144, 23, TIER_COLORS[G.pending.species.tier], "center", 800);
    // tension bar with gold zone
    ctx.fillStyle = "rgba(247,236,210,.18)"; rr(ctx, 450, 162, 380, 16, 8); ctx.fill();
    ctx.fillStyle = "rgba(242,201,76,.85)";
    rr(ctx, 450 + 380 * (0.55 - zone), 162, 380 * zone * 2, 16, 8); ctx.fill();
    ctx.fillStyle = "#e0653a"; rr(ctx, 450 + 380 * 0.93, 162, 380 * 0.07, 16, 8); ctx.fill();
    const tx = 450 + 380 * Math.min(1, r.tension);
    ctx.fillStyle = "#fff"; ctx.beginPath();
    ctx.moveTo(tx, 160); ctx.lineTo(tx - 8, 148); ctx.lineTo(tx + 8, 148); ctx.closePath(); ctx.fill();
    text(ctx, "TENSION", 450, 196, 15, CREAM, "left", 700);
    ctx.fillStyle = "rgba(247,236,210,.18)"; rr(ctx, 548, 189, 282, 13, 6); ctx.fill();
    ctx.fillStyle = "#8fd0a8"; rr(ctx, 548, 189, 282 * Math.max(0, Math.min(1, r.progress)), 13, 6); ctx.fill();
  }
}

function drawTitle(ctx, G, W, H) {
  ctx.fillStyle = "rgba(4,26,18,.45)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 400, 128, 800, 400, 0.92);
  text(ctx, "GILDED LAGOON", W / 2, 205, 72, GOLD, "center", 800);
  text(ctx, "one golden day of fishing", W / 2, 258, 27, CREAM, "center", 600);
  const lines = [
    "Hold SPACE or mouse to charge the cast, release to throw.",
    "Strike the instant the bobber dives.",
    "Hold to reel — keep the tension needle in the gold zone.",
    "Sell your catch, upgrade bait, line and reel, fill the log.",
    "B opens the day log & dock shop. Dusk ends the day.",
  ];
  lines.forEach((l, i) => text(ctx, l, W / 2, 318 + i * 36, 23, CREAM, "center", 500));
  if (Math.sin(G.t * 3) > -0.2) text(ctx, "Click or press SPACE to start the day", W / 2, 512, 26, GOLD, "center", 800);
}

function drawCaught(ctx, G, W) {
  const c = G.caught;
  ctx.fillStyle = "rgba(4,26,18,.38)"; ctx.fillRect(0, 0, W, 720);
  panel(ctx, W / 2 - 330, 150, 660, 400, 0.94);
  text(ctx, c.trophy ? "★ TROPHY CATCH ★" : "CAUGHT!", W / 2, 205, 40, GOLD, "center", 800);
  drawFish(ctx, W / 2, 332, 272, c.species, 1, Math.sin(G.t * 2.4) * 0.05);
  text(ctx, c.species.name, W / 2, 418, 38, TIER_COLORS[c.species.tier], "center", 800);
  text(ctx, `${TIER_NAMES[c.species.tier]} · ${c.kg.toFixed(1)} kg · worth ${c.value} coins · +${c.points} pts`, W / 2, 462, 24, CREAM, "center", 600);
  text(ctx, `Catch #${G.catches} in today's log — B to sell at the dock shop`, W / 2, 500, 21, "rgba(247,236,210,.85)", "center", 500);
}

function drawShop(ctx, G, W) {
  ctx.fillStyle = "rgba(4,26,18,.55)"; ctx.fillRect(0, 0, W, 720);
  panel(ctx, 130, 84, 1020, 552, 0.96);
  text(ctx, "DAY LOG & DOCK SHOP", 640, 132, 38, GOLD, "center", 800);
  text(ctx, `◉ ${G.coins} coins   ·   ★ ${G.points} pts   ·   caught ${G.catches}`, 640, 172, 23, CREAM, "center", 700);
  // log column
  text(ctx, "Today's catch", 330, 216, 25, GOLD, "center", 800);
  if (!G.log.length) text(ctx, "Nothing yet — the lagoon is waiting.", 330, 262, 21, CREAM, "center", 500);
  G.log.slice(0, 9).forEach((e, i) => {
    const y = 252 + i * 38;
    text(ctx, `${e.trophy ? "★ " : ""}${e.name}`, 176, y, 21, TIER_COLORS[e.tier], "left", 700);
    text(ctx, `${e.kg.toFixed(1)} kg`, 392, y, 20, CREAM, "right", 500);
    text(ctx, e.sold ? "sold" : `${e.value} ◉`, 486, y, 20, e.sold ? "rgba(247,236,210,.5)" : GOLD, "right", 700);
  });
  const unsold = G.log.filter((e) => !e.sold);
  const worth = unsold.reduce((a, e) => a + e.value, 0);
  text(ctx, `Unsold haul: ${unsold.length} fish · ${worth} coins`, 330, 606, 21, CREAM, "center", 700);
  // shop column
  text(ctx, "Upgrades  (keys 1–3)", 995, 216, 25, GOLD, "center", 800);
  SHOP.forEach((item, i) => {
    const y = 300 + i * 86, lvl = G.upgrades[item.key];
    ctx.fillStyle = "rgba(247,236,210,.08)"; rr(ctx, 860, y, 270, 64, 12); ctx.fill();
    ctx.strokeStyle = "rgba(242,201,76,.5)"; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, `${i + 1}. ${item.name} ${"★".repeat(lvl)}${"☆".repeat(3 - lvl)}`, 878, y + 20, 18, CREAM, "left", 800);
    text(ctx, item.desc, 878, y + 45, 16, "rgba(247,236,210,.8)", "left", 500);
    text(ctx, lvl >= 3 ? "MAX" : `${item.prices[lvl]} ◉`, 1114, y + 20, 21, GOLD, "right", 800);
  });
  ctx.fillStyle = GOLD; rr(ctx, 860, 560, 270, 52, 12); ctx.fill();
  text(ctx, `SELL ALL  (S)  ·  ${worth} ◉`, 995, 587, 23, INK, "center", 800);
  text(ctx, "B / Esc — back to the dock", 640, 618, 19, "rgba(247,236,210,.8)", "center", 500);
}

function drawDayEnd(ctx, G, W) {
  ctx.fillStyle = "rgba(4,20,16,.6)"; ctx.fillRect(0, 0, W, 720);
  panel(ctx, W / 2 - 380, 140, 760, 430, 0.95);
  text(ctx, "DUSK ON THE LAGOON", W / 2, 205, 46, GOLD, "center", 800);
  const totalKg = G.log.reduce((a, e) => a + e.kg, 0);
  const best = G.log.slice().sort((a, b) => b.value - a.value)[0];
  const lines = [
    `Fish caught: ${G.catches}   ·   escaped: ${G.escaped}`,
    `Total weight: ${totalKg.toFixed(1)} kg`,
    best ? `Best catch: ${best.name} (${best.kg.toFixed(1)} kg, ${best.value} coins)` : "Best catch: the one that got away",
    `Coins in pocket: ${G.coins}   ·   unsold haul: ${G.log.filter((e) => !e.sold).reduce((a, e) => a + e.value, 0)} coins`,
    `FINAL SCORE: ${G.points} pts`,
  ];
  lines.forEach((l, i) => text(ctx, l, W / 2, 278 + i * 44, i === 4 ? 32 : 25, i === 4 ? GOLD : CREAM, "center", i === 4 ? 800 : 600));
  text(ctx, "Click or press SPACE for a new day", W / 2, 528, 24, GOLD, "center", 700);
}

export function draw(ctx, G, W, H) {
  drawScene(ctx, G, W, H);
  const tip = drawDockAndFisher(ctx, G);
  drawLine(ctx, G, tip);
  drawHud(ctx, G, W);
  if (G.state === "title") drawTitle(ctx, G, W, H);
  if (G.state === "caught") drawCaught(ctx, G, W);
  if (G.state === "shop") drawShop(ctx, G, W);
  if (G.state === "dayend") drawDayEnd(ctx, G, W);
}
