// In the head, so that the page never shows in the wrong theme first.
const root = document.documentElement;
const system = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : system.matches);

function apply(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  for (const source of document.querySelectorAll("source")) source.media = dark ? "all" : "not all";
  const button = document.querySelector(".theme");
  if (button) button.ariaLabel = button.title = dark ? "Light theme" : "Dark theme";
}

/** Lets the band of light in `sweep.css` go over the page while `change` is made: up into the dark, down into the light. */
async function sweep(dark, change) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition || document.querySelector(".sweep")) return change();
  const band = document.createElement("div");
  band.className = "sweep";
  root.style.setProperty("--from", dark ? "110%" : "-10%");
  root.classList.add("sweeping");
  const transition = document.startViewTransition(async () => {
    await change();
    document.body.append(band);
  });
  let moving;
  try {
    await transition.ready;
    moving = root.animate({ "--sweep": [0, 160] }, { duration: 1500, easing: "ease-in-out", fill: "forwards" });
    await transition.finished;
  } catch {
    // Such as in a hidden tab. The theme changes all the same.
  }
  moving?.cancel();
  band.remove();
  root.classList.remove("sweeping");
}

if (localStorage.theme) root.dataset.theme = localStorage.theme;
addEventListener("DOMContentLoaded", () => {
  apply(isDark());
  system.addEventListener("change", () => localStorage.theme || apply(system.matches));
  document.querySelector(".theme").addEventListener("click", () => {
    const dark = !isDark();
    localStorage.theme = dark ? "dark" : "light";
    void sweep(dark, () => {
      apply(dark);
      return Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
    });
  });
});
