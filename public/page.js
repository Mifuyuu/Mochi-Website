import { rest } from "./mochi.js";

// Where there is room and a mouse, Mochi itself takes the place of its first picture.
const room = matchMedia("(min-width: 48rem) and (any-hover: hover)");
function open() {
  const seat = document.querySelector(".hero .seat");
  if (!room.matches || seat.querySelector("iframe")) return;
  const frame = document.createElement("iframe");
  frame.title = "Mochi to try, with made-up mail";
  frame.src = "demo/index.html";
  // The size that the picture was taken at.
  new ResizeObserver(() => frame.style.setProperty("--scale", seat.clientWidth / 1100)).observe(seat);
  frame.addEventListener("ready", () => {
    seat.classList.add("live");
    seat.querySelector("img").alt = "";
  });
  seat.append(frame);
}
open();
room.addEventListener("change", open);

// The window changes with the words beside it.
const tour = document.querySelector(".tour");
const watch = new IntersectionObserver(
  (steps) => {
    for (const { isIntersecting, target } of steps) {
      if (!isIntersecting) continue;
      tour.dataset.step = target.dataset.step;
      rest(tour.querySelector(".mochi"), target.dataset.step === "nap");
    }
  },
  // On a phone the window covers the upper half.
  { rootMargin: matchMedia("(max-width: 56rem)").matches ? "-65% 0px -35%" : "-50% 0px" },
);
for (const step of tour.querySelectorAll("[data-step]")) watch.observe(step);

// The keys do here what they say.
const keys = document.querySelector(".keyboard");
const said = document.querySelector(".said");
const START = said.textContent;
function press(key) {
  keys.querySelector(".down")?.classList.remove("down");
  key?.classList.add("down");
  said.textContent = key ? key.dataset.does : START;
}
for (const key of keys.querySelectorAll("button")) {
  key.addEventListener("click", () => press(key));
  key.addEventListener("pointerenter", () => press(key));
}
addEventListener("keydown", (event) => {
  const busy = event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.("input");
  // By its place, for keyboards that type another script.
  if (!busy) press(keys.querySelector(`[data-code="${event.code}"]`) ?? keys.querySelector(".down"));
});

const form = document.querySelector("form");
const status = form.querySelector("[role=status]");
const field = form.elements.email;
const buttons = form.querySelectorAll("button");
async function send(method, done) {
  const tell = (words, failed) => {
    status.textContent = words;
    form.classList.toggle("failed", failed);
    field.setAttribute("aria-invalid", failed);
  };
  if (!field.value.trim() || !field.checkValidity()) {
    tell("Enter a full email address, such as name@gmail.com.", true);
    return field.focus();
  }
  buttons.forEach((button) => (button.disabled = true));
  tell("Sending…", false);
  try {
    const answer = await fetch("/api/request", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: field.value, website: form.elements.website.value }),
    });
    if (answer.ok) {
      tell(done, false);
      field.value = "";
      document.querySelector(".afloat").click();
    } else {
      const { message } = await answer.json().catch(() => ({}));
      tell(answer.status === 429 ? "That was a lot of requests. Wait a minute and try again." : (message ?? "Your request could not be sent. Try again in a few minutes."), true);
    }
  } catch {
    tell("Could not reach the website. Check your connection and try again.", true);
  }
  buttons.forEach((button) => (button.disabled = false));
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  void send("POST", "Request received. The invitation will come to this address.");
});
form.querySelector(".leave").addEventListener("click", () => void send("DELETE", "This address is not on the list any more."));
