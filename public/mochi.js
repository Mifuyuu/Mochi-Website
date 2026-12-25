// The mochi of the app, drawn the same. Its eyes follow the pointer, and it can be poked.
const AWAKE = "M32 10C48 10 60 21 60 37C60 50 52 54 32 54C12 54 4 50 4 37C4 21 16 10 32 10Z";
/** The same curves as in `AWAKE`, so that one can turn into the other. */
const RESTING = "M32 15C49 15 62 25 62 39C62 51 53 54 32 54C11 54 2 51 2 39C2 25 15 15 32 15Z";
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const draw = (n) => `<svg viewBox="-2 8 68 50" aria-hidden="true">
<clipPath id="body-${n}"><path class="shape"/></clipPath>
<ellipse cx="32" cy="54.5" rx="29" ry="2.6" fill="#33200f" opacity=".16"/>
<g class="body">
<g clip-path="url(#body-${n})"><path class="shape" fill="#fbdca4"/><path class="shape" fill="#fff0cf" transform="translate(-2.5 -4.5)"/></g>
<path class="shape" fill="none" stroke="#dba663" stroke-width="1.6"/>
<path class="shine" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
<g class="eyes" fill="none" stroke="#5a3820" stroke-linecap="round"><path class="lids"/><path class="mouth" stroke-width="2.2"/></g>
</g>
<g class="sleep" font-weight="600" font-size="11"><text x="52" y="14">z</text><text x="58" y="5">z</text><text x="64" y="-4">z</text></g>
</svg>`;

function wobble(mochi) {
  if (calm.matches) return;
  mochi.querySelector(".body").animate(
    ["1, 1", "1.18, .74", ".9, 1.14", "1.07, .94", ".98, 1.02", "1, 1"].map((scale) => ({ transform: `scale(${scale})` })),
    { duration: 620, easing: "ease-out" },
  );
}

/** @param {HTMLElement} mochi */
export function rest(mochi, asleep) {
  mochi.classList.toggle("asleep", asleep);
  const set = (part, d) => mochi.querySelectorAll(part).forEach((path) => path.setAttribute("d", d));
  set(".shape", asleep ? RESTING : AWAKE);
  set(".shine", asleep ? "M11.5 28.5q3.4-5.6 9.8-7.6" : "M13 24.5q3.2-6 9.5-8.3");
  set(".lids", asleep ? "M17 36.5q3.5 3 7 0M40 36.5q3.5 3 7 0" : "M20.5 33q0 .3 0 .6M43.5 33q0 .3 0 .6");
  set(".mouth", asleep ? "M29 41.5q1.5 1.8 3 0q1.5 1.8 3 0" : "M27.5 38q2.25 3 4.5 0q2.25 3 4.5 0");
}

const all = [...document.querySelectorAll(".mochi")];
all.forEach((mochi, n) => {
  mochi.innerHTML = draw(n);
  rest(mochi, mochi.classList.contains("afloat"));
  mochi.addEventListener("click", () => wobble(mochi));
  // It has just landed.
  if (mochi.classList.contains("drops")) mochi.addEventListener("animationend", () => wobble(mochi), { once: true });
});
addEventListener("pointermove", (event) => {
  for (const mochi of all) {
    const at = mochi.getBoundingClientRect();
    const x = event.clientX - (at.left + at.width / 2);
    const y = event.clientY - (at.top + at.height / 2);
    const far = Math.max(Math.hypot(x, y), 160);
    const asleep = mochi.classList.contains("asleep");
    mochi.querySelector(".eyes").style.transform = asleep ? "" : `translate(${(x / far) * 3.5}px, ${(y / far) * 3}px)`;
  }
});
