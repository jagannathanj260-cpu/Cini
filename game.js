const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score-value");
const startScreen = document.getElementById("start-screen");
const pauseScreen = document.getElementById("pause-screen");
const gameoverScreen = document.getElementById("gameover-screen");

let score = 0, running = false, paused = false;
let player = { x: 0, y: 0 }, bullets = [], enemies = [];

function resize() {
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  player.x = canvas.width / 2;
  player.y = canvas.height - 65;
}
window.addEventListener("resize", resize);
resize();

function startGame() {
  score = 0; bullets = []; enemies = [];
  scoreEl.textContent = score;
  player.x = canvas.width / 2;
  running = true; paused = false;
  startScreen.classList.add("hidden");
  pauseScreen.classList.add("hidden");
  gameoverScreen.classList.add("hidden");
  requestAnimationFrame(loop);
}

function shoot() { bullets.push({ x: player.x, y: player.y - 15 }); }

function loop() {
  if (!running || paused) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#00f3ff";
  ctx.shadowBlur = 20; ctx.shadowColor = "#00f3ff";
  ctx.beginPath();
  ctx.moveTo(player.x, player.y - 20);
  ctx.lineTo(player.x - 15, player.y + 15);
  ctx.lineTo(player.x + 15, player.y + 15);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#ffd700";
  bullets.forEach(b => { b.y -= 7; ctx.fillRect(b.x - 2, b.y, 4, 12); });
  bullets = bullets.filter(b => b.y > 0);

  if (Math.random() < 0.025) enemies.push({ x: Math.random() * canvas.width, y: -20, size: 14 });
  enemies.forEach(e => {
    e.y += 2;
    ctx.fillStyle = "#ff007f";
    ctx.beginPath(); ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2); ctx.fill();
    bullets.forEach(b => {
      if (Math.hypot(b.x - e.x, b.y - e.y) < e.size) {
        e.dead = true; b.dead = true; score += 10; scoreEl.textContent = score;
      }
    });
    if (Math.hypot(player.x - e.x, player.y - e.y) < e.size + 12) {
      running = false;
      gameoverScreen.classList.remove("hidden");
    }
  });
  bullets = bullets.filter(b => !b.dead && b.y > 0);
  enemies = enemies.filter(e => !e.dead && e.y < canvas.height + 20);
  ctx.shadowBlur = 0;
  if (running && !paused) requestAnimationFrame(loop);
}

document.getElementById("start-btn").onclick = startGame;
document.getElementById("pause-btn").onclick = () => {
  if (!running) return;
  paused = true; pauseScreen.classList.remove("hidden");
};
document.getElementById("resume-btn").onclick = () => {
  if (!running) return;
  paused = false; pauseScreen.classList.add("hidden"); requestAnimationFrame(loop);
};
document.getElementById("restart-btn").onclick = startGame;

canvas.addEventListener("pointermove", e => {
  if (!running || paused) return;
  const rect = canvas.getBoundingClientRect();
  player.x = Math.max(16, Math.min(canvas.width - 16, e.clientX - rect.left));
});
canvas.addEventListener("pointerdown", () => { if (running && !paused) shoot(); });
document.addEventListener("keydown", e => {
  if (e.code === "Space" && running && !paused) shoot();
  if (e.code === "ArrowLeft") player.x = Math.max(16, player.x - 20);
  if (e.code === "ArrowRight") player.x = Math.min(canvas.width - 16, player.x + 20);
});
