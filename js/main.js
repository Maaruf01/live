const body = document.body, drawer = document.querySelector(".drawer");
let opener;
function setMenu(open, search) {
  body.classList.toggle("open", open);
  if (open) setTimeout(() => drawer.querySelector(search ? "input" : ".close").focus({preventScroll:true}), 500);
  else opener?.focus({preventScroll:true});
}
document.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { opener = b; setMenu(true, b.dataset.open); });
document.querySelector(".close").onclick = document.querySelector(".shade").onclick = () => setMenu(false);
document.addEventListener("keydown", e => e.key === "Escape" && body.classList.contains("open") && setMenu(false));

/* colour rises while scrolling down, and stays out of the way while scrolling up */
const veil = document.querySelector(".veil"), slogan = document.querySelector(".slogan");
let lastScroll = scrollY, shown = 0, running = false;
const target = () => Math.max(0, Math.min(scrollY / (innerHeight * .6), 1));
function glide() {
  shown += (target() - shown) * .12;
  if (Math.abs(target() - shown) < .001) shown = target();
  veil.style.transform = `translateY(${(1 - shown) * 100 / 1.5 - (shown * 50) / 1.5}%)`;
  slogan.style.transform = `translateY(${(1 - shown) * 140}px)`;
  slogan.style.opacity = veil.style.opacity === "0" ? 0 : Math.max(0, shown * 1.6 - .6);
  running = shown !== target();
  if (running) requestAnimationFrame(glide);
}
function onScroll() {
  if (scrollY !== lastScroll) veil.style.opacity = scrollY > lastScroll ? 1 : 0;
  if (scrollY < lastScroll) slogan.style.opacity = 0;
  lastScroll = scrollY;
  if (!running) { running = true; requestAnimationFrame(glide); }
}
addEventListener("scroll", onScroll, {passive:true}); onScroll();
new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("shown")), {threshold:.15})
  .observe(document.querySelector(".reveal"));

let menuY = scrollY;
addEventListener("scroll", () => {
  if (Math.abs(scrollY - menuY) < 5 && scrollY > 0) return;
  body.classList.toggle("tabs-away", scrollY > menuY && scrollY > 0);
  menuY = scrollY;
}, {passive:true});

/* drifting technology and energy symbols behind the sections */
const shapes = [
 '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 '<path d="M12 10v12M9 22h6"/><g class="spin"><path d="M12 9V1M12 9l7 4M12 9l-7 4"/></g>',
 '<path d="M5 6h14l2 11H3zM12 6v11M4 11h16M12 17v4"/>',
 '<path d="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
 '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'];
document.querySelectorAll(".who, .services").forEach(sec => {
  sec.style.overflow = "hidden"; sec.style.position = "relative";
  for (let i = 0; i < 12; i++) sec.insertAdjacentHTML("afterbegin",
    `<svg class="fx" viewBox="0 0 24 24" aria-hidden="true" style="width:${40 + i*29%60}px;left:${i*37%96}%;top:${(i*53+7)%90}%;animation-delay:-${i}s">${shapes[i % shapes.length]}</svg>`);
});
const seenIt = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in-view"); seenIt.unobserve(e.target);
  const n = e.target.querySelector("[data-to]");
  if (n) { const t0 = performance.now(); (function up(now) { const k = Math.max(0, Math.min((now - t0) / 3200, 1)); n.textContent = Math.round(n.dataset.to * k) + n.dataset.suf; if (k < 1) requestAnimationFrame(up); })(t0); }
}), {threshold:.2});
document.querySelectorAll(".pop").forEach(el => seenIt.observe(el));
document.querySelectorAll('.drawer a[href^="#"]').forEach(a => a.addEventListener("click", () => { opener = null; setMenu(false); }));

const tabsWhy = [...document.querySelectorAll(".wtabs button")], panelsWhy = document.querySelectorAll(".panel-why");
tabsWhy.forEach((b, i) => b.onclick = () => {
  tabsWhy.forEach((t, j) => t.setAttribute("aria-selected", i === j));
  panelsWhy.forEach((q, j) => q.hidden = i !== j);
});

/* spider-web network behind "Why choose us" */
(() => {
  const c = document.querySelector(".web"), g = c.getContext("2d"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const dots = Array.from({length: innerWidth < 700 ? 34 : 70}, () => ({x:Math.random(), y:Math.random(), vx:(Math.random()-.5)*.0007, vy:(Math.random()-.5)*.0007}));
  let mouse = null, seen = false, id = 0;
  c.parentElement.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; });
  c.parentElement.addEventListener("pointerleave", () => mouse = null);
  function line(a, b, max) {
    const d = Math.hypot(a[0]-b[0], a[1]-b[1]);
    if (d > max) return;
    g.strokeStyle = `rgba(23,51,86,${(1 - d/max) * .35})`; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
  }
  function draw() {
    const W = c.clientWidth, H = c.clientHeight;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    g.clearRect(0, 0, W, H);
    const pts = dots.map(d => { if (!calm) { d.x += d.vx; d.y += d.vy; if (d.x < 0 || d.x > 1) d.vx *= -1; if (d.y < 0 || d.y > 1) d.vy *= -1; } return [d.x*W, d.y*H]; });
    pts.forEach((a, i) => {
      g.fillStyle = "#17335666"; g.beginPath(); g.arc(a[0], a[1], 2.2, 0, 7); g.fill();
      for (let j = i + 1; j < pts.length; j++) line(a, pts[j], 140);
      if (mouse) line(a, mouse, 180);
    });
    id = seen && !calm ? requestAnimationFrame(draw) : 0;
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !id) id = requestAnimationFrame(draw); }).observe(c);
})();

/* MAP: edit these [longitude, latitude] points */
const nigeria = [8.7,9.2], hub = [7.49,9.06];
const sources = [["China",[114,22.5]],["Europe",[4.5,51.9]],["Dubai",[55.3,25.2]],["USA",[-74,40.7]]];
const points = [
  [3.35,6.6],[3.9,7.39],[3.35,7.15],[4.56,7.48],[4.55,7.77],[5.2,7.25],[5.22,7.62],[4.55,8.5],          // west
  [5.63,6.34],[6.73,6.2],[7.07,6.21],[7.5,6.45],[7.4,6.86],[7.03,5.48],[7,4.82],[6.26,4.92],[7.93,5.04],[8.33,4.96],[8.1,6.32], // south
  [12.46,9.21],[13.27,10.27],          // Adamawa
  [8.52,12],[8.83,11.8],               // Kano
  [6.55,9.61],[6.01,9.08],             // Niger
  [8.52,8.49],[7.87,8.85],[7.71,8.54], // Nasarawa
  [11.17,10.29],[11.2,10.6],           // Gombe
  [9.84,10.31],[10.18,11.68],          // Bauchi
  [5.25,13.06],[7.7,11.1],[7.6,12.99],[11.96,11.75],[13.16,11.83],[10.97,7.86],[8.52,7.73],[11.36,8.9]
];

const canvas = document.getElementById("map"), ctx = canvas.getContext("2d");
const icons = [
  "M4 5h16v11H4zM2 19h20",                                            // computer
  "M5 9h14l2 10H3zM12 9v10M4 14h16M12 2v3M5 4l2 2M19 4l-2 2",        // solar
  "M9 4a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4", // studio microphone
  "M8 7l-5 5 5 5M16 7l5 5-5 5"                                        // software
].map(d => new Path2D(d));
let rough, fine;
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => v * v * (3 - 2 * v);

function dot(x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); }

/* curved route drawn up to progress t, with an icon travelling at its tip */
function shipment(a, b, t, icon, size) {
  if (t <= 0) return;
  const c = [(a[0]+b[0])/2, (a[1]+b[1])/2 - Math.hypot(b[0]-a[0], b[1]-a[1]) * .22];
  const at = u => [0,1].map(k => (1-u)*(1-u)*a[k] + 2*(1-u)*u*c[k] + u*u*b[k]);
  ctx.beginPath(); ctx.moveTo(...a);
  for (let u = .04; u < t; u += .04) ctx.lineTo(...at(u));
  ctx.lineTo(...at(t));
  ctx.strokeStyle = "#ffb02099"; ctx.lineWidth = 1.5; ctx.stroke();
  if (t >= 1) return;
  const [x, y] = at(t);
  dot(x, y, size, "#ffb020");
  ctx.save(); ctx.translate(x, y); ctx.scale(size/15, size/15); ctx.translate(-12, -12);
  ctx.strokeStyle = "#0b1622"; ctx.lineWidth = 2.4; ctx.stroke(icon); ctx.restore();
}

const mix = (a, b, k) => a + (b - a) * k;
function frame(ms) {
  const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(W*dpr) || canvas.height !== Math.round(H*dpr)) { canvas.width = W*dpr; canvas.height = H*dpr; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);

  /* 0-3.5s east side, 3.5-5s spin west, 5-8s west side, 8-10.5s zoom in, 10.5-16.5s delivery, 16.5-19s zoom out */
  const t = still ? 16 : (ms / 1000) % 19;
  const z = ease(t < 8 ? 0 : t < 10.5 ? (t-8)/2.5 : t < 16.5 ? 1 : 1 - (t-16.5)/2.5);
  const spinLon = t < 16.5 ? mix(58, -28, ease(clamp((t-3.5)/1.8))) : mix(-28, 58, ease((t-16.5)/2.5));
  const wide = W > 980, rad = Math.PI/180;
  const about = document.querySelector(".about");
  const top = about.offsetTop + about.offsetHeight + 8, bottom = H - 138;
  const far = wide ? Math.min(W*.3, H*.42) : Math.max(70, Math.min(W*.44, (bottom - top) / 2));
  const near = Math.min(W*(wide ? .55 : .92)/(12.5*rad), H*(wide ? .72 : .55)/(10.5*rad));
  const scale = far * Math.pow(near/far, z);
  const view = [mix(spinLon, nigeria[0], z), mix(20, nigeria[1], z)];
  const cx = W * .5, cy = wide ? H * .5 : (top + bottom) / 2;
  const projection = d3.geoOrthographic().rotate([-view[0], -view[1]]).scale(scale).translate([cx, cy]).clipAngle(90);
  const path = d3.geoPath(projection, ctx);
  const seen = c => d3.geoDistance(c, view) < 1.55;

  /* ocean with light from the upper left, and a soft atmosphere */
  const glow = ctx.createRadialGradient(cx, cy, scale*.96, cx, cy, scale*1.14);
  glow.addColorStop(0, "#5fb4ff55"); glow.addColorStop(1, "#5fb4ff00");
  if (z < .5) dot(cx, cy, scale*1.14, glow);
  const sea = ctx.createRadialGradient(cx - scale*.4, cy - scale*.45, scale*.05, cx, cy, scale);
  sea.addColorStop(0, "#2a5f94"); sea.addColorStop(.65, "#143458"); sea.addColorStop(1, "#081a30");
  ctx.beginPath(); path({type:"Sphere"}); ctx.fillStyle = sea; ctx.fill();
  ctx.beginPath(); path(d3.geoGraticule10()); ctx.strokeStyle = "#8cc4ff22"; ctx.lineWidth = .7; ctx.stroke();

  const land = z === 1 ? fine || rough : rough;
  if (land) land.forEach(f => {
    const home = f.id === "566";
    ctx.beginPath(); path(f);
    ctx.fillStyle = home ? "#22917c" : "#3b6a78"; ctx.fill();
    ctx.strokeStyle = home ? "#7fffe0" : "#7fb3c966"; ctx.lineWidth = home ? 1.5 : .6; ctx.stroke();
  });
  if (z < .5) {                     // shadow towards the edge makes it look round
    const shade = ctx.createRadialGradient(cx - scale*.3, cy - scale*.35, scale*.3, cx, cy, scale);
    shade.addColorStop(0, "#00000000"); shade.addColorStop(1, "#000a18aa");
    ctx.beginPath(); path({type:"Sphere"}); ctx.fillStyle = shade; ctx.fill();
  }

  const size = wide ? 13 : 9, pulse = (ms/1400) % 1;
  const ring = ([x,y]) => { ctx.beginPath(); ctx.arc(x, y, 4 + pulse*12, 0, 7); ctx.strokeStyle = `rgba(52,211,180,${1-pulse})`; ctx.lineWidth = 1.5; ctx.stroke(); dot(x, y, 4, "#34d3b4"); };

  if (z < 1) {                       // sources fly over the globe into Nigeria
    ctx.globalAlpha = 1 - z;
    ctx.font = `600 ${wide ? 13 : 11}px Sora, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    sources.forEach(([name, c], i) => {
      const along = d3.geoInterpolate(c, nigeria);
      const lifted = u => { const g = along(u), [x,y] = projection(g) || [cx,cy], k = 1 + .18*Math.sin(Math.PI*u); return [cx + (x-cx)*k, cy + (y-cy)*k, seen(g)]; };
      const q = t > 16.5 ? 0 : name === "USA" ? clamp((t-4.6)/3) : clamp((t - i*.35)/3.2);
      ctx.strokeStyle = "#ffb020cc"; ctx.lineWidth = 1.6; ctx.beginPath();
      let pen = false;
      for (let k = 0; k <= 40; k++) {
        const [x,y,v] = lifted(q*k/40);
        if (!v) { pen = false; continue; }
        pen ? ctx.lineTo(x,y) : ctx.moveTo(x,y); pen = true;
      }
      if (q > 0) ctx.stroke();
      const [x,y,v] = lifted(q);
      if (q > 0 && q < 1 && v) {
        dot(x, y, size, "#ffb020");
        ctx.save(); ctx.translate(x, y); ctx.scale(size/15, size/15); ctx.translate(-12, -12);
        ctx.strokeStyle = "#0b1622"; ctx.lineWidth = 2.4; ctx.stroke(icons[i]); ctx.restore();
      }
      if (seen(c)) { const a = projection(c); ring(a); ctx.fillStyle = "#fff"; ctx.fillText(name, a[0], a[1] - 16); }
    });
    if (seen(nigeria)) ring(projection(nigeria));
    ctx.globalAlpha = 1;
  }

  if (z > 0 && t > 8 && t < 19) {    // hub to institutions
    ctx.globalAlpha = z;
    const from = projection(hub);
    points.forEach((c, i) => {
      const b = projection(c), q = clamp((t - 10.5 - (i*7 % points.length) * .08) / 2);
      dot(b[0], b[1], 3, "#a9c4de");
      shipment(from, b, q, icons[i % 4], size * .9);
      if (q >= 1) ring(b);
    });
    ring(from); ctx.globalAlpha = 1;
  }
  if (!still) requestAnimationFrame(frame);
}

if (window.d3) {
  requestAnimationFrame(frame);
  addEventListener("resize", () => still && requestAnimationFrame(frame));
  /* country outlines need an internet connection */
  const atlas = size => d3.json(`https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-${size}.json`)
    .then(d => topojson.feature(d, d.objects.countries).features.filter(f => f.id !== "010"));
  const redraw = () => still && requestAnimationFrame(frame);
  atlas("110m").then(f => { rough = f; redraw(); }).catch(() => {});
  atlas("50m").then(f => { fine = f; redraw(); }).catch(() => {});
}
