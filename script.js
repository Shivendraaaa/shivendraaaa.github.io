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

// Compute a Sobel gradient once on demand. Subsequent sweeps are compositor effects.
const robot = document.querySelector("#robot");
const edges = document.querySelector("#edges");
const scan = document.querySelector("#scan");
const vision = document.querySelector(".vision");
const context = edges.getContext("2d");
let built = false;
function detectEdges() {
  const w = edges.width = edges.height = Math.min(1024,robot.naturalWidth);
  context.drawImage(robot,0,0,w,w);
  const pixels = context.getImageData(0,0,w,w);
  const data = pixels.data;
  const luma = new Uint8Array(w*w);
  for (let i=0; i<luma.length; i++) {
    const j = i*4;
    luma[i] = .299*data[j] + .587*data[j+1] + .114*data[j+2];
  }
  data.fill(0);
  for (let y=1; y<w-1; y++) {
    for (let x=1; x<w-1; x++) {
      const i=y*w+x, a=i-w, b=i+w;
      const gx=luma[a+1]-luma[a-1]+2*(luma[i+1]-luma[i-1])+luma[b+1]-luma[b-1];
      const gy=luma[b+1]-luma[a+1]+2*(luma[b]-luma[a])+luma[b-1]-luma[a-1];
      const edge = Math.sqrt(gx*gx+gy*gy);
      const j=i*4;
      data[j]=9+edge*1.9;
      data[j+1]=7+edge*.86;
      data[j+2]=6+edge*.40;
      data[j+3]=255;
    }
  }
  context.putImageData(pixels,0,0);
  built=true;
}
if (context) {
  const ready = () => { scan.parentElement.hidden=false; };
  if (robot.complete && robot.naturalWidth) ready();
  else robot.addEventListener("load",ready,{once:true});
  scan.addEventListener("click", () => {
    if (!built) detectEdges();
    const active = vision.classList.toggle("scanned");
    scan.setAttribute("aria-pressed",active);
    document.querySelector("#scan-help").textContent=active
      ? "Showing orange edges where image brightness changes. Toggle to restore the original."
      : "Toggle a Sobel filter to highlight changes in brightness across the illustration.";
  });
}

// Move only on deliberate pointer input, without a continuous render loop.
const portrait = vision.querySelector(".portrait");
vision.addEventListener("pointermove",event=>{
  if (!follow.matches || event.pointerType!=="mouse") return;
  const rect=vision.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width-.5;
  const y=(event.clientY-rect.top)/rect.height-.5;
  portrait.style.transform="translate3d("+x*16+"px,"+y*10+"px,0)";
});
vision.addEventListener("pointerleave",()=>portrait.style.removeProperty("transform"));
