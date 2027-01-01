// An illustration in SVG coordinates. The Python project does not supply these values.
const positions = [76, 108, 144, 180, 215, 257, 299, 354, 385, 418, 450, 484];
const line = 280;
const id = "07";

// Always replay the selected prefix. Dragging backwards undoes later crossings.
function countThrough(frame) {
  const counted = new Set();

  for (let i = 1; i < frame; i++) {
    const previousX = positions[i - 1];
    const currentX = positions[i];

    if (previousX < line &&
        currentX >= line &&
        !counted.has(id)) {
      counted.add(id);
    }
  }

  return counted.size;
}

const slider = document.querySelector("#scrub");
const parcel = document.querySelector("#parcel");
const frameText = document.querySelector("#frame");
const countText = document.querySelector("#count");
const description = document.querySelector("#belt-description");

function renderFrame() {
  const frame = slider.valueAsNumber;
  const count = countThrough(frame);
  const x = positions[frame - 1];
  parcel.setAttribute("transform", `translate(${x} 129)`);
  description.textContent = `At frame ${frame}, parcel ID ${id} is ${x < line ? "left" : "right"} of the counting line. Count ${count}.`;
  frameText.textContent = String(frame).padStart(2, "0");
  countText.textContent = count;
  slider.setAttribute("aria-valuetext", `Frame ${frame} of 12, count ${count}`);
  slider.parentElement.style.setProperty("--progress", `${100 * (frame - 1) / (positions.length - 1)}%`);
}

// Reveal the interactive control only once the static frame can be updated.
slider.addEventListener("input", renderFrame);
renderFrame();
slider.parentElement.hidden = false;
slider.labels[0].hidden = false;

// The email link works without JavaScript. Report success only after a completed copy.
const email = document.querySelector("#email");
const copyButton = document.querySelector("#copy-email");
const feedback = document.querySelector("#copy-status");
let clearFeedback;

copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  clearTimeout(clearFeedback);
  const address = email.textContent.trim();
  try {
    await navigator.clipboard.writeText(address);
    feedback.textContent = "Email copied.";
  } catch {
    // Select the address so a visitor can still copy it when access is blocked.
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Address selected. Use Copy on your device.";
  }
  clearFeedback = setTimeout(() => { feedback.textContent = ""; }, 4500);
});

// Small screens retain the full navigation with or without JavaScript.
const menu = document.querySelector(".menu");
const nav = document.querySelector("#navigation");
menu.hidden = false;
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
});
nav.addEventListener("click", () => menu.setAttribute("aria-expanded", "false"));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded")==="true") {
    menu.setAttribute("aria-expanded","false");
    menu.focus();
  }
});
const light = document.querySelector(".light");
const follow = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
document.addEventListener("pointermove", event => {
  if (follow.matches && !event.buttons)
    light.style.transform = "translate("+event.clientX+"px,"+event.clientY+"px)";
}, {passive:true});

// Keep deep links accessible even if the active filter hides their project.
const filters = document.querySelector(".filters");
const projects = [...document.querySelectorAll("article")];
function selectTrack(track) {
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", button.dataset.filter === track);
  }
  for (const project of projects) {
    project.hidden = track !== "all" && !project.dataset.track.split(" ").includes(track);
  }
  document.querySelector("#filter-status").textContent =
    projects.filter(project => !project.hidden).length + " projects shown";
}
filters.addEventListener("click", event => {
  if (event.target.dataset.filter) selectTrack(event.target.dataset.filter);
});
filters.hidden = false;
window.addEventListener("hashchange", () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.closest("article[hidden]")) {
    selectTrack("all");
    target.scrollIntoView();
  }
});

// An offline illustration of the server cache, with no API requests.
const requests = document.querySelector(".requests");
const outcome = document.querySelector(".outcome");
const responses = [
  outcome.textContent,
  "At 30 seconds, the cache still has the response. Express returns it without calling GitHub again.",
  "At 61 seconds, the cached response has expired. Express fetches fresh data from GitHub."
];
[...requests.children].forEach((button, index) => {
  button.addEventListener("click", () => {
    for (const item of requests.children) item.setAttribute("aria-pressed", item === button);
    requests.closest(".cache").classList.toggle("hit", index === 1);
    outcome.textContent = responses[index];
  });
});
requests.hidden = false;

// Parametric drawing. Each curve is swept with a circular cross-section.
// Precompute positions once per shape. A depth-sorted wire surface redraws
// only after an input or resize, so there's no idle animation.
function mountSculpture() {
  const canvas = document.querySelector("#knot");
  const context = canvas.getContext("2d");
  if (!context) return;
  const {sin, cos, PI, hypot} = Math;
  const shapes = [
    ["Trefoil knot", t => [sin(t)+2*sin(2*t), cos(t)-2*cos(2*t), -1.18*sin(3*t)], .66],
    ["Figure eight", t => [(2+cos(2*t))*cos(3*t), (2+cos(2*t))*sin(3*t), 1.25*sin(4*t)], .45],
    ["Twisted ring", t => [2.38*cos(t), 2.38*sin(t), 1.28*cos(3*t)], .83]
  ];
  const count = 340, sides = 72;
  let shape = 0, angle = 0, tilt = 0, start, scheduled = false;
  const points = [], slices = [];
  const unit = v => v.map(a => a / hypot(...v));
  const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];

  function build() {
    points.length = slices.length = 0;
    const [name, curve, radius] = shapes[shape];
    document.querySelector("#shape").textContent = name;
    for (let i = 0; i < count; i++) {
      const t = i*2*PI/count;
      const center = curve(t), ahead = curve(t+.0001);
      const tangent = unit(ahead.map((v,j) => v-center[j]));
      const normal = unit(cross(tangent, [0,0,1]));
      const binormal = cross(tangent,normal);
      slices.push({i,center});
      for (let j = 0; j < sides; j++) {
        const p = 2*PI*j/sides + t;
        const n = normal.map((v,k) => v*cos(p)+binormal[k]*sin(p));
        const [x,y,z] = center.map((v,k) => v+radius*n[k]);
        points.push({x,y,z,n});
      }
    }
    angle = tilt = 0;
    draw();
  }

  function draw() {
    scheduled = false;
    const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
    if (!size) return;
    if (canvas.width !== size) canvas.width = canvas.height = size;
    const g = context;
    g.setTransform(size/620,0,0,size/620,0,0);
    g.clearRect(0,0,620,620);
    const a = angle*PI/180 + .28, b = tilt*PI/180 + .26;
    const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
    const roll = -.30, cr = cos(roll), sr = sin(roll);
    const depth = (x,y,z) => (z*ca - x*sa)*cb+y*sb;
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const p of points) {
      const x = p.x*ca+p.z*sa, y = p.y*cb-(p.z*ca-p.x*sa)*sb;
      p.u = x*cr-y*sr;
      p.v = x*sr+y*cr;
      p.front = depth(...p.n);
      p.light = .5-.22*p.n[0]-.28*p.n[1]+.08*p.z;
      left = Math.min(left,p.u);
      right = Math.max(right,p.u);
      top = Math.min(top,p.v);
      bottom = Math.max(bottom,p.v);
    }
    const scale = Math.min(89, 532/Math.max(right-left,bottom-top));
    for (const p of points) {
      p.u = 310 + (p.u-(left+right)/2)*scale;
      p.v = 310 + (p.v-(bottom+top)/2)*scale;
    }
    for (const slice of slices) slice.z = depth(...slice.center);
    slices.sort((s,t) => s.z-t.z);
    // Faint guide orbits and evenly seeded dust around the surface.
    g.strokeStyle = "rgba(131,218,201,.24)";
    g.lineWidth = .7;
    g.beginPath();
    g.arc(310,310,278,0,2*PI);
    g.stroke();
    g.setLineDash([1,6]);
    g.beginPath();
    g.arc(310,310,289,0,2*PI);
    g.stroke();
    g.setLineDash([]);
    for (let i=0;i<120;i++) {
      const theta = i*PI/60, r = i%10 ? 274 : 268;
      g.beginPath();
      g.moveTo(310+r*cos(theta),310+r*sin(theta));
      g.lineTo(310+278*cos(theta),310+278*sin(theta));
      g.stroke();
    }
    for (let i=0;i<480;i++) {
      const r = 300*Math.sqrt((i*137%499)/499);
      const size = i%17 ? 1.2 : 2.6;
      g.fillStyle = i%17 ? "#8ed7c66b" : "#acf8debb";
      g.fillRect(310+r*cos(i*2.4),310+r*sin(i*2.4),size,size);
    }
    for (const {i,z} of slices) {
      const row = i*sides, next = (i+1)%count*sides;
      const fade = Math.max(.18,Math.min(1,.67+z*.19));
      g.beginPath();
      for (let j=0;j<sides;j++) {
        const p = points[row+j], q = points[next+j], k = (j+1)%sides;
        if (p.front < -.08) continue;
        g.moveTo(p.u,p.v);
        g.lineTo(q.u,q.v);
        g.lineTo(points[next+k].u,points[next+k].v);
        g.lineTo(points[row+k].u,points[row+k].v);
        g.closePath();
      }
      g.fillStyle="#092122";
      g.strokeStyle="#092122";
      g.lineWidth=1;
      g.fill();
      g.stroke();
      for (let j=0;j<sides;j+=start ? 2 : 1) {
        const p = points[row+j], q = points[next+j], other = points[row+(j+(start ? 2 : 1))%sides];
        if (p.front < -.05) continue;
        const rim = (1-p.front)**3;
        const light = Math.max(.14,Math.min(1,p.light*.94+rim*.65));
        g.globalAlpha = Math.min(1,(.34+.72*light)*fade);
        g.strokeStyle = light>.75 ? "#b5ffe8" : light>.43 ? "#6deac6" : "#37b7a9";
        g.lineWidth = .45+light*.66;
        g.beginPath();
        g.moveTo(p.u,p.v);
        g.lineTo(q.u,q.v);
        g.stroke();
        if (i%2 === 0) {
          g.globalAlpha *= .55;
          g.lineWidth = .65;
          g.beginPath();
          g.moveTo(p.u,p.v);
          g.lineTo(other.u,other.v);
          g.stroke();
          g.fillStyle = "#e0fff5";
          const w = i%8===0 && j%4===0 ? 2.2 : 1.25;
          g.globalAlpha = Math.min(1,light*fade*1.5);
          g.fillRect(p.u-w/2,p.v-w/2,w,w);
        }
      }
      g.globalAlpha=1;
    }
    canvas.setAttribute("aria-valuenow",Math.round(angle));
    canvas.setAttribute("aria-valuetext",shapes[shape][0]+", "+Math.round(angle)+" degrees");
  }
  function requestDraw() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(draw);
    }
  }
  function rotate(degrees) {
    angle = ((degrees + 180) % 360 + 360) % 360 - 180;
    requestDraw();
  }
  canvas.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    start = {x:e.clientX, y:e.clientY, angle, tilt};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    if (!start || !canvas.hasPointerCapture(e.pointerId)) return;
    const speed = 250/canvas.clientWidth;
    if (e.pointerType !== "touch") tilt = start.tilt+(e.clientY-start.y)*speed;
    rotate(start.angle+(e.clientX-start.x)*speed);
  });
  canvas.addEventListener("lostpointercapture", () => {
    start = null;
    requestDraw();
  });
  canvas.addEventListener("keydown", e => {
    if (!["Home","End","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    if (e.key==="Home") {angle=tilt=0;requestDraw();}
    else if (e.key==="End") {angle=180;requestDraw();}
    else rotate(angle+(/Right|Up/.test(e.key) ? 10 : -10));
  });
  for (const [selector,step] of [["#prev-shape",-1],["#next-shape",1]]) {
    document.querySelector(selector).addEventListener("click", () => {
      shape = (shape+step+shapes.length)%shapes.length;
      build();
    });
  }
  canvas.parentElement.hidden=false;
  build();
  if (window.ResizeObserver) new ResizeObserver(requestDraw).observe(canvas);
  else window.addEventListener("resize",requestDraw);
}
mountSculpture();
