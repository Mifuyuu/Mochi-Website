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

const DURATION = 1400;
/** The colors of mochi fillings: strawberry, yuzu, matcha, soda and taro. */
const COLORS = [
  [255, 176, 192],
  [255, 221, 140],
  [196, 226, 170],
  [166, 214, 236],
  [206, 182, 242],
];
/** The band is so soft that few pixels do. The browser smooths them when it makes them larger. */
const WIDTH = 160;
const HEIGHT = 100;

/** Paints the band where its edge is `front` window heights from where it came. `time` goes from 0 to 1. */
function paint(canvas, dark, front, time) {
  const image = canvas.createImageData(WIDTH, HEIGHT);
  const strength = 0.88 * Math.min(1, time / 0.1, (1 - time) / 0.2);
  for (let y = 0, at = 0; y < HEIGHT; y++) {
    const way = dark ? 1 - y / (HEIGHT - 1) : y / (HEIGHT - 1);
    for (let x = 0; x < WIDTH; x++, at += 4) {
      const across = x / (WIDTH - 1);
      const waves = 0.05 * Math.sin(across * 5 + time * 5) + 0.03 * Math.sin(across * 11 - time * 7 + 1);
      const behind = front * Math.sqrt(1 - ((across - 0.5) / 1.2) ** 2) + waves - way;
      const flow = 0.16 * Math.sin(way * 5 + across * 4 + time * 4) + 0.1 * Math.sin(across * 9 - way * 3 - time * 5);
      const hue = (behind * 1.1 + across * 0.45 + flow + time + 9) * COLORS.length * 0.7;
      const from = COLORS[Math.floor(hue) % COLORS.length];
      const to = COLORS[Math.ceil(hue) % COLORS.length];
      for (let i = 0; i < 3; i++) image.data[at + i] = from[i] + (to[i] - from[i]) * (hue % 1);
      image.data[at + 3] = 255 * strength * Math.exp(-((behind / (behind > 0 ? 0.36 : 0.17)) ** 2));
    }
  }
  canvas.putImageData(image, 0, 0);
}

/**
 * Lets a band of light go over the page while `change` is made: up into the dark, down into the
 * light. Fails if `change` does.
 */
async function sweep(dark, change) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Safari has transitions since 18.
  if (still || !document.startViewTransition || document.querySelector(".sweep")) return change();
  const band = document.createElement("canvas");
  band.className = "sweep";
  band.width = WIDTH;
  band.height = HEIGHT;
  const canvas = band.getContext("2d");
  const move = (time) => {
    // From just outside the window until all of the band has left it.
    const front = -0.35 + 2.3 * (0.5 - Math.cos(Math.PI * time) / 2);
    root.style.setProperty("--front", String(Math.max(front, 0.001)));
    root.style.setProperty("--clear", `${Math.max(0, 1 - 0.3 / Math.max(front, 0.001)) * 100}%`);
    paint(canvas, dark, front, time);
  };
  root.style.setProperty("--from", dark ? "100%" : "0%");
  move(0);
  root.classList.add("sweeping");
  const transition = document.startViewTransition(async () => {
    await change();
    document.body.append(band);
  });
  let going = true;
  transition.ready.then(
    () => {
      const start = performance.now();
      const next = () => {
        if (!going) return;
        move(Math.min(1, (performance.now() - start) / DURATION));
        requestAnimationFrame(next);
      };
      next();
    },
    // Such as in a hidden window. The theme changes all the same.
    () => {},
  );
  try {
    await transition.finished;
  } finally {
    going = false;
    band.remove();
    root.classList.remove("sweeping");
  }
}

const inView = () =>
  [...document.images].filter((image) => {
    const { top, bottom } = image.getBoundingClientRect();
    return bottom > 0 && top < innerHeight;
  });
/** When all are done or failed, or after a second. */
const soon = (all) => Promise.race([Promise.allSettled(all), new Promise((done) => setTimeout(done, 1000))]);
/** Gets the pictures in view for the other theme. */
const load = (dark) =>
  soon(
    inView().map((image) => {
      const next = new Image();
      next.src = dark ? image.previousElementSibling.srcset : image.src;
      return next.decode();
    }),
  );

if (localStorage.theme) root.dataset.theme = localStorage.theme;
addEventListener("DOMContentLoaded", () => {
  apply(isDark());
  system.addEventListener("change", () => localStorage.theme || apply(system.matches));
  const button = document.querySelector(".theme");
  button.addEventListener("pointerenter", () => void load(!isDark()));
  button.addEventListener("click", async () => {
    const dark = !isDark();
    localStorage.theme = dark ? "dark" : "light";
    // First, as the page stands still while its pictures change.
    await load(dark);
    void sweep(dark, () => {
      apply(dark);
      return soon(inView().map((image) => image.decode()));
    });
  });
});
