const openLetter = document.getElementById("openLetter");
const celebrateButton = document.getElementById("celebrate");
const main = document.querySelector("main");
const closing = document.querySelector(".closing");
const memories = document.querySelector(".memories");
const wishes = document.querySelector(".wishes");
const letter = document.querySelector(".letter");
const hero = document.querySelector(".hero");
[closing, letter, wishes, memories, hero].forEach((panel, index) => {
  main.appendChild(panel);
  panel.dataset.panel = String(index);
  panel.classList.toggle("active", index === 0);
});
const panels = [closing, letter, wishes, memories, hero];
const previousPanel = document.getElementById("previousPanel");
const panelCounter = document.getElementById("panelCounter");
let currentPanel = 0;
const canvas = document.getElementById("confetti");
const context = canvas.getContext("2d");
let pieces = [];
let animationId;
let musicPlaying = false;

const musicToggle = document.getElementById("musicToggle");
const birthdayMusic = document.getElementById("birthdayMusic");
let localAudioUrl = null;
let audioReadyPromise = null;
if (birthdayMusic) {
  audioReadyPromise = fetch(birthdayMusic.currentSrc || "Lilin%20Kecil%20-%20Monica%20Christiana.mp3")
    .then((response) => {
      if (!response.ok) throw new Error("Audio file could not be loaded");
      return response.blob();
    })
    .then((blob) => {
      localAudioUrl = URL.createObjectURL(blob);
      birthdayMusic.src = localAudioUrl;
      birthdayMusic.load();
    })
    .catch(() => {
      birthdayMusic.load();
    });
}
const memorySlides = Array.from(document.querySelectorAll(".memory-slide"));
const slideDots = document.querySelector(".letter-slide-dots");
const memoryDots = document.querySelector(".memory-dots");
let memoryIndex = 0;

memorySlides.forEach((slide) => {
  const image = slide.querySelector("img");
  if (!image) return;
  const preloadImage = new Image();
  preloadImage.src = image.src;
});

function showMemory(index) {
  if (!memorySlides.length) return;
  memoryIndex = (index + memorySlides.length) % memorySlides.length;
  memorySlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === memoryIndex);
  });
  Array.from(memoryDots?.children || []).forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === memoryIndex);
  });
}

memorySlides.forEach((_, index) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label", `Tampilkan foto kenangan ${index + 1}`);
  dot.addEventListener("click", () => showMemory(index));
  memoryDots?.appendChild(dot);
});

panels.forEach((_, index) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label", `Buka slide ${index + 1}`);
  dot.addEventListener("click", () => showPanel(index));
  slideDots?.appendChild(dot);
});

document.querySelector(".memory-prev")?.addEventListener("click", () => showMemory(memoryIndex - 1));
document.querySelector(".memory-next")?.addEventListener("click", () => showMemory(memoryIndex + 1));
showMemory(0);

async function startMusic() {
  birthdayMusic.playbackRate = 1;
  birthdayMusic.volume = 0.85;
  if (birthdayMusic.readyState < 2 && audioReadyPromise) await audioReadyPromise;
  birthdayMusic.currentTime = 76;
  birthdayMusic?.play().then(() => {
    musicPlaying = true;
    musicToggle.setAttribute("aria-pressed", "true");
    musicToggle.textContent = "♫ Putar musik";
  }).catch(() => {
    musicPlaying = false;
  });
}

function stopMusic() {
  birthdayMusic?.pause();
  musicPlaying = false;
  musicToggle.setAttribute("aria-pressed", "false");
  musicToggle.textContent = "♫ Putar musik";
}

birthdayMusic?.addEventListener("ended", () => {
  if (!birthdayMusic.loop) {
    birthdayMusic.currentTime = 0;
    birthdayMusic.play().catch(() => {});
  }
});

musicToggle?.addEventListener("click", () => {
  if (musicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
});

function sizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function makeConfetti(amount = 140) {
  const colors = ["#f3a6b7", "#fff0e6", "#ffd46b", "#b85d74", "#9da98f"];
  return Array.from({ length: amount }, () => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * window.innerHeight * 0.35,
    size: 5 + Math.random() * 8,
    speed: 7 + Math.random() * 7,
    drift: -1.5 + Math.random() * 3,
    rotation: Math.random() * Math.PI,
    spin: -0.12 + Math.random() * 0.24,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
}

function drawConfetti() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  pieces.forEach((piece) => {
    piece.y += piece.speed;
    piece.x += piece.drift;
    piece.rotation += piece.spin;
    context.save();
    context.translate(piece.x, piece.y);
    context.rotate(piece.rotation);
    context.fillStyle = piece.color;
    context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
    context.restore();
  });

  pieces = pieces.filter((piece) => piece.y < window.innerHeight + 30);
  if (pieces.length) {
    animationId = requestAnimationFrame(drawConfetti);
  } else {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function celebrate() {
  cancelAnimationFrame(animationId);
  pieces = makeConfetti();
  drawConfetti();
}

function showPanel(index) {
  currentPanel = Math.max(0, Math.min(panels.length - 1, index));
  panels.forEach((panel, panelIndex) => {
    panel.classList.toggle("active", panelIndex === currentPanel);
  });
  panelCounter.textContent = `${currentPanel + 1} / ${panels.length}`;
  const showBackButton = currentPanel === 0 || currentPanel === panels.length - 1;
  previousPanel.hidden = !showBackButton;
  previousPanel.disabled = !showBackButton;
  Array.from(slideDots?.children || []).forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === currentPanel);
  });
  if (currentPanel === panels.length - 1 && musicPlaying) {
    stopMusic();
    musicPlaying = false;
    musicToggle.setAttribute("aria-pressed", "false");
    musicToggle.textContent = "♫ Putar musik";
  }
}

openLetter.addEventListener("click", () => showPanel(1));
previousPanel.addEventListener("click", () => showPanel(currentPanel - 1));
document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  showPanel(4);
});

celebrateButton.addEventListener("click", celebrate);
window.addEventListener("resize", sizeCanvas);

let swipeStartX = 0;
let swipeStartY = 0;
let swipeStartTime = 0;

main.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  swipeStartX = touch.clientX;
  swipeStartY = touch.clientY;
  swipeStartTime = Date.now();
}, { passive: true });

main.addEventListener("touchend", (event) => {
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - swipeStartX;
  const deltaY = touch.clientY - swipeStartY;
  const elapsed = Date.now() - swipeStartTime;

  if (elapsed > 700 || Math.abs(deltaX) < 55 || Math.abs(deltaX) < Math.abs(deltaY)) return;
  if (deltaX < 0) showPanel(currentPanel + 1);
  if (deltaX > 0) showPanel(currentPanel - 1);
}, { passive: true });

main.addEventListener("click", (event) => {
  if (event.target.closest("button, a, input, audio")) return;
  const onRightSide = event.clientX > window.innerWidth / 2;
  showPanel(onRightSide ? currentPanel + 1 : currentPanel - 1);
});

sizeCanvas();
showPanel(0);
