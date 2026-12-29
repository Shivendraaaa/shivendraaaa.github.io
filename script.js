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
