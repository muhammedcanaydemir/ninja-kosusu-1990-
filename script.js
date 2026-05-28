const ninja = document.getElementById("ninja");
const obstacle = document.getElementById("obstacle");
const topObstacle = document.getElementById("top-obstacle");
const shuriken = document.getElementById("shuriken");
const ground = document.getElementById("ground");
const scoreDisplay = document.getElementById("score");
const highscoreDisplay = document.getElementById("highscore");
const storyScreen = document.getElementById("story-screen");
const continueBtn = document.getElementById("continue-btn");
const startScreen = document.getElementById("start-screen");
const startBtn = document.getElementById("start-btn");
const jumpBtn = document.getElementById("jump-btn");
const crouchBtn = document.getElementById("crouch-btn");
const fullscreenBtn = document.getElementById("fullscreen-btn");

/* =========================
   SESLER
========================= */
const jumpSound = new Audio("ziplama.mp3");
const gameOverSound = new Audio("yanma.mp3");

function playSound(sound) {
    if (!sound) return;
    sound.pause();
    sound.currentTime = 0;
    sound.play().catch(() => {});

    setTimeout(() => {
        sound.pause();
        sound.currentTime = 0;
    }, 1000);
}

/* =========================
   GAME STATE
========================= */
let isGameRunning = false;
let isJumping = false;
let isCrouching = false;
let score = 0;
let speed = 2.2;
let gameLoop;
let flyingType = "plane";

let highScore = localStorage.getItem("ninjaHighScore") || 0;
highscoreDisplay.innerText = highScore;

/* =========================
   STORY SCREEN
========================= */
continueBtn?.addEventListener("click", () => {
    storyScreen.style.display = "none";
    startScreen.style.display = "flex";
});

/* =========================
   DRONE / UÇAK SEÇİMİ
========================= */
function spawnFlying() {
    shuriken.style.display = "none";
    flyingType = Math.random() < 0.5 ? "plane" : "drone";

    if (flyingType === "plane") {
        topObstacle.style.backgroundImage = "url('img/ucak.png')";
        topObstacle.style.bottom = "48%"; 
        shuriken.style.display = "none";
    } else {
        topObstacle.style.backgroundImage = "url('img/drone.png')";
        topObstacle.style.bottom = "42%"; 
        shuriken.style.display = "block";
    }
}

/* =========================
   START GAME
========================= */
function startGame() {
    clearInterval(gameLoop);
    isGameRunning = true;
    score = 0;
    speed = 2.2;
    scoreDisplay.innerText = 0;

    startScreen.style.display = "none";
    obstacle.style.display = "block";
    topObstacle.style.display = "block";

    obstacle.classList.add("obstacle-moving");
    topObstacle.classList.add("top-obstacle-moving");
    ground.classList.add("ground-moving");

    obstacle.style.animationDuration = speed + "s";
    topObstacle.style.animationDuration = speed + "s";

    obstacle.style.animationDelay = "0s";
    topObstacle.style.animationDelay = "1.5s";

    spawnFlying();
    gameLoop = setInterval(checkCollision, 10);
}

startBtn?.addEventListener("click", startGame);

/* =========================
   ZIPLAMA MEKANİĞİ
========================= */
function jump() {
    if (!isGameRunning || isJumping || isCrouching) return;

    isJumping = true;
    playSound(jumpSound);

    ninja.classList.remove("jump-anim");
    void ninja.offsetWidth; 
    ninja.classList.add("jump-anim");
}

ninja?.addEventListener("animationend", () => {
    isJumping = false;
    ninja.classList.remove("jump-anim");
});

/* =========================
   EĞİLME MEKANİĞİ
========================= */
function crouch(state) {
    if (!isGameRunning || isJumping) return;

    isCrouching = state;
    if (state) {
        ninja.classList.add("crouch");
    } else {
        ninja.classList.remove("crouch");
    }
}

/* =========================
   KLAVYE DİNLEYİCİLERİ (İSTEK ÜZERİNE SPACE KALDIRILDI)
========================= */
document.addEventListener("keydown", (e) => {
    // Sadece W tuşu zıplatır
    if (e.key.toLowerCase() === "w") {
        jump();
    }
    // Sadece S tuşu eğiltir
    if (e.key.toLowerCase() === "s") {
        crouch(true);
    }
});

document.addEventListener("keyup", (e) => {
    if (e.key.toLowerCase() === "s") {
        crouch(false);
    }
});

/* =========================
   MOBİL DİNLEYİCİLER
========================= */
jumpBtn?.addEventListener("touchstart", (e) => { e.preventDefault(); jump(); });
crouchBtn?.addEventListener("touchstart", (e) => { e.preventDefault(); crouch(true); });
crouchBtn?.addEventListener("touchend", (e) => { e.preventDefault(); crouch(false); });

/* =========================
   MATEMATİKSEL ÇARPIŞMA SİSTEMİ
========================= */
function checkCollision() {
    if (!isGameRunning) return;

    const ninjaRect = ninja.getBoundingClientRect();
    const fireRect = obstacle.getBoundingClientRect();
    const topRect = topObstacle.getBoundingClientRect();

    // NİNJANIN GERÇEK HITBOX ALANI
    const ninjaHitbox = {
        left: ninjaRect.left + (ninjaRect.width * 0.35),
        right: ninjaRect.right - (ninjaRect.width * 0.25),
        top: isCrouching ? ninjaRect.top + (ninjaRect.height * 0.35) : ninjaRect.top + (ninjaRect.height * 0.15),
        bottom: ninjaRect.bottom - 5
    };

    /* 1. ATEŞ TUZAĞI KONTROLÜ */
    const fireHit = (
        ninjaHitbox.right > fireRect.left + 15 &&
        ninjaHitbox.left < fireRect.right - 15 &&
        ninjaHitbox.bottom > fireRect.top + 10 &&
        ninjaHitbox.top < fireRect.bottom - 5
    );

    /* 2. SAVAŞ UÇAĞI KONTROLÜ */
    let planeHit = false;
    if (flyingType === "plane" && isJumping) {
        planeHit = (
            ninjaHitbox.right > topRect.left + 25 &&
            ninjaHitbox.left < topRect.right - 25 &&
            ninjaHitbox.bottom > topRect.top + 15 &&
            ninjaHitbox.top < topRect.bottom - 15
        );
    }

    /* 3. DRONE VE SHURIKEN KONTROLÜ */
    let topHit = false;
    if (flyingType === "drone") {
        
        const droneLeft = topRect.left;
        const droneRight = topRect.right;

        // Drone ana gövdesinin vurma kontrolü
        const droneGövdeHit = (
            ninjaHitbox.right > droneLeft + 20 &&
            ninjaHitbox.left < droneRight - 20 &&
            ninjaHitbox.bottom > topRect.top + 20 &&
            ninjaHitbox.top < topRect.bottom - 10
        );

        // SHURIKEN KONTROLÜ
        let shurikenHit = false;
        
        const shurikenLeft = droneLeft - 50;
        const shurikenRight = shurikenLeft + 32; 
        const shurikenTop = topRect.top + (topRect.height * 1.3);
        const shurikenBottom = shurikenTop + 32;

        const isShurikenOnNinjaX = (shurikenRight > ninjaHitbox.left && shurikenLeft < ninjaHitbox.right);

        if (isShurikenOnNinjaX) {
            if (isCrouching) {
                shurikenHit = false;
            } else {
                shurikenHit = (
                    ninjaHitbox.bottom > shurikenTop &&
                    ninjaHitbox.top < shurikenBottom
                );
            }
        }

        topHit = droneGövdeHit || shurikenHit;
    }

    /* ÖLÜM TETİKLEMESİ */
    if (fireHit || planeHit || topHit) {
        endGame();
        return;
    }

    /* SKOR SİSTEMİ */
    score++;
    scoreDisplay.innerText = Math.floor(score / 100);

    /* HIZLANMA SİSTEMİ */
    if (score % 800 === 0) {
        if (speed > 1) {
            speed -= 0.1;
            obstacle.style.animationDuration = speed + "s";
            topObstacle.style.animationDuration = speed + "s";
        }
        spawnFlying();
    }
}

/* =========================
   GAME OVER
========================= */
function endGame() {
    isGameRunning = false;
    clearInterval(gameLoop);
    playSound(gameOverSound);

    obstacle.classList.remove("obstacle-moving");
    topObstacle.classList.remove("top-obstacle-moving");
    ground.classList.remove("ground-moving");

    obstacle.style.display = "none";
    topObstacle.style.display = "none";

    const finalScore = Math.floor(score / 100);

    if (finalScore > highScore) {
        highScore = finalScore;
        localStorage.setItem("ninjaHighScore", highScore);
        highscoreDisplay.innerText = highScore;
        alert("🎉 Yeni Rekor: " + finalScore);
    } else {
        alert("Oyun Bitti! Skor: " + finalScore);
    }

    startScreen.style.display = "flex";
}

/* =========================
   TAM EKRAN
========================= */
fullscreenBtn?.addEventListener("click", () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
    } else {
        document.exitFullscreen();
    }
});