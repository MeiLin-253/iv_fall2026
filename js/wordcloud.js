const container = document.querySelector(".cover .genre-cloud");
const cloud = container?.querySelector(".genre-tags");

if (container && cloud) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const verticalLabels = new Set(["rock", "pop", "soul", "rap", "funk", "disco", "r&b", "trap", "folk", "lounge"]);
  const familyColors = {
    "Rock": "#ecff3b", "R&B/Soul": "#ff795e", "Country": "#f2b764",
    "Pop": "#81adff", "Electronic/Dance": "#a385ec", "Hip-Hop/Rap": "#5dc8c2",
    "Latin": "#efce66", "Other": "#dd8daa", "Unknown": "#afbdd1"
  };
  function colorForGenre(label) {
    const tag = label.toLowerCase();
    if (tag.includes("hip hop") || tag.includes("hip-hop") || tag.includes("rap") || tag === "trap") return familyColors["Hip-Hop/Rap"];
    if (tag.includes("r&b") || tag.includes("rhythm and blues") || tag.includes("soul") || tag.includes("motown") || tag.includes("funk") || tag.includes("quiet storm") || tag.includes("new jack swing")) return familyColors["R&B/Soul"];
    if (tag.includes("country")) return familyColors.Country;
    if (tag.includes("disco") || tag.includes("dance") || tag.includes("new wave")) return familyColors["Electronic/Dance"];
    if (tag.includes("rock") || tag === "merseybeat") return familyColors.Rock;
    if (tag.includes("pop")) return familyColors.Pop;
    return familyColors.Other;
  }
  const words = [...cloud.querySelectorAll(".genre-tag")].map((el) => {
    const label = el.textContent.trim();
    return { el, count: Number(el.dataset.count) || 1, label, vertical: verticalLabels.has(label), color: colorForGenre(label) };
  }).sort((a, b) => b.count - a.count);

  const taggedSongs = 25346;
  const overlaps = (a, b) =>
    a.left < b.right && a.right > b.left &&
    a.top < b.bottom && a.bottom > b.top;

  function layout() {
    const bounds = cloud.getBoundingClientRect();
    const width = bounds.width;
    const height = bounds.height;
    if (!width || !height || !context) return;

    const maxCount = Math.max(...words.map((word) => word.count));
    const sizeScale = Math.min(1, width / 500);
    const placed = [];
    let shrink = 1;

    for (let attempt = 0; attempt < 12; attempt += 1) {
      placed.length = 0;
      words.forEach((word) => { word.el.style.visibility = "hidden"; });
      let failed = false;

      for (const word of words) {
        const size = (13 + 64 * Math.pow(word.count / maxCount, 0.75)) * sizeScale * shrink;
        context.font = `600 ${size}px Inter, "DM Sans", sans-serif`;
        const measured = context.measureText(word.label);
        const boxWidth = measured.width + 2;
        const boxHeight = size * 1.08;
        const visualWidth = word.vertical ? boxHeight : boxWidth;
        const visualHeight = word.vertical ? boxWidth : boxHeight;
        const maxRadius = Math.hypot(width, height) / 2;
        let position = null;

        for (let step = 0; step < 50000; step += 1) {
          const angle = step * 0.17;
          const radius = 1.55 * Math.sqrt(step);
          if (radius > maxRadius) break;
          const centerX = width / 2 + Math.cos(angle) * radius;
          const centerY = height / 2 + Math.sin(angle) * radius;
          const candidate = {
            left: centerX - visualWidth / 2,
            right: centerX + visualWidth / 2,
            top: centerY - visualHeight / 2,
            bottom: centerY + visualHeight / 2
          };
          if (candidate.left < 2 || candidate.right > width - 2 ||
              candidate.top < 2 || candidate.bottom > height - 2) continue;
          if (!placed.some((other) => overlaps(candidate, other))) {
            position = candidate;
            break;
          }
        }

        if (!position) {
          failed = true;
          break;
        }
        placed.push(position);
        word.el.style.setProperty("--tag-color", word.color);\n        word.el.style.setProperty("--tag-color", word.color);
        word.el.style.position = "absolute";
        word.el.style.display = "block";
        const centerX = (position.left + position.right) / 2;
        const centerY = (position.top + position.bottom) / 2;
        word.el.style.left = `${centerX - boxWidth / 2}px`;
        word.el.style.top = `${centerY - boxHeight / 2}px`;
        word.el.style.width = "max-content";
        word.el.style.maxWidth = "none";
        word.el.style.padding = "0";
        word.el.style.border = "0";
        word.el.style.background = "transparent";
        word.el.style.whiteSpace = "nowrap";
        word.el.style.fontSize = `${size}px`;
        word.el.style.lineHeight = "1.05";
        word.el.style.transform = word.vertical ? "rotate(-90deg)" : "none";
        word.el.style.transformOrigin = "center center";
        word.el.style.visibility = "visible";

        const share = (word.count / taggedSongs * 100).toFixed(1);
        word.el.title = `${word.label}: ${word.count.toLocaleString()} of ${taggedSongs.toLocaleString()} tagged songs (${share}%). Songs can have multiple genre tags.`;
        word.el.setAttribute("aria-label", `${word.label}, ${share}% of tagged songs`);
      }

      if (!failed) break;
      shrink *= 0.88;
    }
  }

  const observer = new ResizeObserver(layout);
  observer.observe(container);
  window.addEventListener("load", layout, { once: true });
  document.fonts?.ready.then(layout);
  layout();
}
