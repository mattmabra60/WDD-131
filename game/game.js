
/*
========================================
BRITISH MAN SIMULATOR
========================================

CONTROLS:
SPACE / UP    = Jump
A / LEFT      = Move left
D / RIGHT     = Move right
ENTER         = Restart

IMAGES:
pixil-frame-0.png = Player
villian.png       = Villain
*/

// ========================================
// 1. CANVAS AND GAME SETTINGS
// ========================================

const canvas = document.querySelector("canvas");
canvas.width = 500;
canvas.height = 500;

const context = canvas.getContext("2d");

const groundY = 405;
const gravity = 0.55;

// Game variables
let score = 0;
let gameSpeed = 2.8;
let gameOver = false;
let frameCount = 0;

let roadOffset = 0;
let obstacleTimer = 0;
let villainCooldown = 0;

let obstacles = [];
let villains = [];

// Keyboard controls
const keys = {
    left: false,
    right: false
};

// ========================================
// 2. LOAD IMAGES
// ========================================

const characterImage = new Image();
characterImage.src = "pixil-frame-0.png";

const villainImage = new Image();
villainImage.src = "villain.png";

// ========================================
// 3. CHARACTER
// ========================================

const character = {
    x: 65,
    y: groundY - 75,

    width: 65,
    height: 75,

    velocityY: 0,
    speed: 5,

    jumping: false
};

// ========================================
// 4. BACKGROUND
// ========================================

function drawBackground() {

    // Overcast British sky
    const sky = context.createLinearGradient(
        0, 0, 0, groundY
    );

    sky.addColorStop(0, "#8999a5");
    sky.addColorStop(1, "#d5d9d8");

    context.fillStyle = sky;
    context.fillRect(0, 0, 500, 500);

    // Clouds
    drawCloud(70, 75);
    drawCloud(290, 110);
    drawCloud(440, 55);

    // Distant buildings
    drawBuildings();

    // Pavement
    context.fillStyle = "#777b7d";
    context.fillRect(0, groundY - 12, 500, 12);

    // Pavement edge
    context.fillStyle = "#b8b8b3";
    context.fillRect(0, groundY - 12, 500, 3);

    // Road
    const roadGradient = context.createLinearGradient(
        0, groundY, 0, 500
    );

    roadGradient.addColorStop(0, "#414446");
    roadGradient.addColorStop(1, "#292c2e");

    context.fillStyle = roadGradient;
    context.fillRect(0, groundY, 500, 95);

    // Road texture
    context.fillStyle = "rgba(255,255,255,0.08)";

    for (let i = 0; i < 35; i++) {

        let x = (i * 37 - roadOffset * 0.5) % 500;

        context.fillRect(
            x,
            425 + (i * 17) % 65,
            2,
            2
        );
    }

    // Road markings
    context.fillStyle = "#e6e0c9";

    for (let i = 0; i < 10; i++) {

        let x = (i * 75 - roadOffset) % 575;

        if (x < -40) {
            x += 575;
        }

        context.fillRect(x, 480, 40, 4);
    }

    roadOffset += gameSpeed;
}

// ========================================
// 5. CLOUDS
// ========================================

function drawCloud(x, y) {

    context.fillStyle = "rgba(255,255,255,0.65)";

    context.beginPath();

    context.arc(x, y, 18, 0, Math.PI * 2);
    context.arc(x + 20, y - 10, 23, 0, Math.PI * 2);
    context.arc(x + 43, y, 18, 0, Math.PI * 2);

    context.fill();
}

// ========================================
// 6. DISTANT BUILDINGS
// ========================================

function drawBuildings() {

    const buildings = [
        { x: 0, width: 75, height: 100 },
        { x: 85, width: 65, height: 125 },
        { x: 160, width: 90, height: 85 },
        { x: 260, width: 70, height: 115 },
        { x: 345, width: 85, height: 95 },
        { x: 445, width: 65, height: 120 }
    ];

    for (let building of buildings) {

        let y = groundY - building.height - 12;

        // Building body
        context.fillStyle = "#727e80";

        context.fillRect(
            building.x,
            y,
            building.width,
            building.height
        );

        // Roof
        context.fillStyle = "#515b5e";

        context.fillRect(
            building.x - 3,
            y - 6,
            building.width + 6,
            7
        );

        // Windows
        context.fillStyle = "#d6d4bb";

        for (
            let wx = building.x + 10;
            wx < building.x + building.width - 8;
            wx += 20
        ) {

            for (
                let wy = y + 15;
                wy < groundY - 35;
                wy += 25
            ) {

                context.fillRect(wx, wy, 9, 12);
            }
        }
    }
}

// ========================================
// 7. ROADBLOCK CREATION
// ========================================

function createObstacle() {

    const height = 48;
    const width = 30;

    obstacles.push({

        x: 530,
        y: groundY - height,

        width: width,
        height: height
    });
}

// ========================================
// 8. VILLAIN CREATION
// ========================================

function createVillain() {

    villains.push({

        x: 530,
        y: groundY - 75,

        width: 65,
        height: 75
    });
}

// ========================================
// 9. DRAW ROADBLOCKS
// ========================================

function drawObstacle(obstacle) {

    const x = obstacle.x;
    const y = obstacle.y;
    const w = obstacle.width;
    const h = obstacle.height;

    // Ground shadow
    context.fillStyle = "rgba(0,0,0,0.35)";

    context.beginPath();

    context.ellipse(
        x + w / 2,
        groundY - 2,
        w / 2 + 8,
        7,
        0,
        0,
        Math.PI * 2
    );

    context.fill();

    // Barrier body gradient
    const barrierGradient = context.createLinearGradient(
        x, y, x, y + h
    );

    barrierGradient.addColorStop(0, "#f4f0dc");
    barrierGradient.addColorStop(0.5, "#d6d0b9");
    barrierGradient.addColorStop(1, "#8c8a7e");

    context.fillStyle = barrierGradient;

    context.fillRect(x, y, w, h);

    // Diagonal red stripes
    context.save();

    context.beginPath();
    context.rect(x + 3, y + 3, w - 6, h - 6);
    context.clip();

    context.strokeStyle = "#c63832";
    context.lineWidth = 10;

    for (let i = -h; i < w + h; i += 24) {

        context.beginPath();

        context.moveTo(x + i, y + h);
        context.lineTo(x + i + h, y);

        context.stroke();
    }

    context.restore();

    // Top highlight
    context.fillStyle = "#fff9e9";
    context.fillRect(x, y, w, 5);

    // Bottom shadow
    context.fillStyle = "#55534c";
    context.fillRect(x, y + h - 4, w, 4);

    // Barrier support legs
    context.fillStyle = "#555653";

    context.fillRect(x + 9, y + h - 2, 9, 8);
    context.fillRect(x + w - 18, y + h - 2, 9, 8);

    // Narrow construction sign pole
    context.fillStyle = "#333";

    context.fillRect(
        x + w / 2 - 1,
        y - 21,
        2,
        21
    );

    // Small construction sign
    context.fillStyle = "#f4c542";

    context.fillRect(
        x + w / 2 - 10,
        y - 35,
        20,
        14
    );

    // Sign border
    context.strokeStyle = "#292929";
    context.lineWidth = 2;

    context.strokeRect(
        x + w / 2 - 10,
        y - 35,
        20,
        14
    );

    // Exclamation mark
    context.fillStyle = "#292929";
    context.font = "bold 11px Arial";
    context.textAlign = "center";

    context.fillText(
        "!",
        x + w / 2,
        y - 24
    );

    context.textAlign = "left";
}

// ========================================
// 10. DRAW VILLAIN
// ========================================

function drawVillain(villain) {

    // Shadow
    context.fillStyle = "rgba(0,0,0,0.3)";

    context.beginPath();

    context.ellipse(
        villain.x + villain.width / 2,
        groundY - 2,
        30,
        7,
        0,
        0,
        Math.PI * 2
    );

    context.fill();

    // Draw villain image
    if (
        villainImage.complete &&
        villainImage.naturalWidth > 0
    ) {

        context.drawImage(
            villainImage,
            villain.x,
            villain.y,
            villain.width,
            villain.height
        );

    } else {

        // Fallback if image fails to load
        context.fillStyle = "#54245e";

        context.fillRect(
            villain.x,
            villain.y,
            villain.width,
            villain.height
        );

        context.fillStyle = "white";
        context.font = "12px Arial";

        context.fillText(
            "VILLAIN",
            villain.x - 2,
            villain.y - 5
        );
    }
}

// ========================================
// 11. DRAW CHARACTER
// ========================================

function drawCharacter() {

    // Character shadow
    context.fillStyle = "rgba(0,0,0,0.25)";

    context.beginPath();

    context.ellipse(
        character.x + character.width / 2,
        groundY - 2,
        25,
        6,
        0,
        0,
        Math.PI * 2
    );

    context.fill();

    // Draw character image
    if (
        characterImage.complete &&
        characterImage.naturalWidth > 0
    ) {

        context.drawImage(
            characterImage,
            character.x,
            character.y,
            character.width,
            character.height
        );

    } else {

        // Fallback if image fails to load
        context.fillStyle = "#244f91";

        context.fillRect(
            character.x,
            character.y,
            character.width,
            character.height
        );
    }
}

// ========================================
// 12. CHARACTER MOVEMENT
// ========================================

function moveCharacter() {

    // Move left
    if (keys.left) {
        character.x -= character.speed;
    }

    // Move right
    if (keys.right) {
        character.x += character.speed;
    }

    // Keep character inside canvas
    character.x = Math.max(
        0,
        Math.min(
            canvas.width - character.width,
            character.x
        )
    );

    // Apply gravity
    character.velocityY += gravity;
    character.y += character.velocityY;

    // Ground collision
    if (character.y + character.height >= groundY) {

        character.y = groundY - character.height;
        character.velocityY = 0;

        character.jumping = false;
    }
}

// ========================================
// 13. JUMPING
// ========================================

function jump() {

    if (!character.jumping && !gameOver) {

        character.velocityY = -15;
        character.jumping = true;
    }
}

// ========================================
// 14. UPDATE OBSTACLES AND VILLAINS
// ========================================

function updateEnemies() {

    // Move roadblocks
    for (let i = obstacles.length - 1; i >= 0; i--) {

        obstacles[i].x -= gameSpeed;

        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
        }
    }

    // Move villains
    for (let i = villains.length - 1; i >= 0; i--) {

        villains[i].x -= gameSpeed * 1.1;

        if (villains[i].x + villains[i].width < 0) {
            villains.splice(i, 1);
        }
    }

    // Spawn roadblocks at reasonable intervals
    obstacleTimer++;

    if (obstacleTimer > 130 + Math.random() * 50) {

        createObstacle();
        obstacleTimer = 0;
    }

    // Villain cooldown
    if (villainCooldown > 0) {
        villainCooldown--;
    }

    // Check if a villain is already on screen
    const villainOnScreen = villains.length > 0;

    // Check if the player is on the ground
    const playerOnGround = !character.jumping;

    // Check for upcoming roadblocks
    const upcomingObstacle = obstacles.some(obstacle => {

        return (
            obstacle.x > character.x + character.width &&
            obstacle.x < character.x + character.width + 250
        );
    });

    // Only spawn a villain when:
    // 1. Cooldown has finished.
    // 2. No other villain is active.
    // 3. Player has landed.
    // 4. No roadblock is immediately ahead.
    // 5. Random spawn chance succeeds.

    if (
        villainCooldown <= 0 &&
        !villainOnScreen &&
        playerOnGround &&
        !upcomingObstacle &&
        Math.random() < 0.003
    ) {

        createVillain();

        // Wait before another villain can appear
        villainCooldown = 500;
    }
}

// ========================================
// 15. COLLISION DETECTION
// ========================================

function isColliding(a, b, padding = 8) {

    return (

        a.x + padding < b.x + b.width - padding &&

        a.x + a.width - padding > b.x + padding &&

        a.y + padding < b.y + b.height - padding &&

        a.y + a.height - padding > b.y + padding
    );
}

function checkCollisions() {

    // Roadblock collision
    for (let obstacle of obstacles) {

        if (isColliding(character, obstacle, 8)) {

            gameOver = true;
        }
    }

    // Villain collision
    for (let villain of villains) {

        if (isColliding(character, villain, 10)) {

            gameOver = true;
        }
    }
}

// ========================================
// 16. SCORE DISPLAY
// ========================================

function drawScore() {

    // Score panel
    context.fillStyle = "rgba(35,40,42,0.85)";

    context.fillRect(10, 10, 155, 62);

    context.fillStyle = "#ffffff";
    context.font = "bold 19px Arial";

    context.fillText(
        "Score: " + Math.floor(score),
        20,
        36
    );

    context.font = "13px Arial";

    context.fillText(
        "Speed: " + gameSpeed.toFixed(1),
        20,
        57
    );
}

// ========================================
// 17. BRITISH ROAD SIGN
// ========================================

function drawRoadSign() {

    // Sign pole
    context.fillStyle = "#555";

    context.fillRect(445, 260, 5, 145);

    // Sign board
    context.fillStyle = "#24563d";

    context.fillRect(405, 235, 85, 35);

    // Sign border
    context.strokeStyle = "#ffffff";
    context.lineWidth = 2;

    context.strokeRect(405, 235, 85, 35);

    // Sign text
    context.fillStyle = "#ffffff";
    context.font = "bold 11px Arial";
    context.textAlign = "center";

    context.fillText(
        "ROAD WORKS",
        447,
        250
    );

    context.font = "9px Arial";

    context.fillText(
        "AHEAD",
        447,
        262
    );

    context.textAlign = "left";
}

// ========================================
// 18. GAME OVER SCREEN
// ========================================

function drawGameOver() {

    // Dark overlay
    context.fillStyle = "rgba(20,20,20,0.8)";

    context.fillRect(0, 0, 500, 500);

    context.textAlign = "center";

    context.fillStyle = "#ffffff";
    context.font = "bold 35px Arial";

    context.fillText(
        "CHEERIO!",
        250,
        195
    );

    context.font = "19px Arial";

    context.fillText(
        "You have been defeated.",
        250,
        235
    );

    context.fillText(
        "Final Score: " + Math.floor(score),
        250,
        275
    );

    context.fillStyle = "#f3cf69";
    context.font = "16px Arial";

    context.fillText(
        "Press ENTER to try again",
        250,
        325
    );

    context.textAlign = "left";
}

// ========================================
// 19. RESTART GAME
// ========================================

function restartGame() {

    score = 0;
    gameSpeed = 2.8;

    frameCount = 0;

    gameOver = false;

    obstacles = [];
    villains = [];

    obstacleTimer = 0;
    villainCooldown = 0;

    character.x = 65;
    character.y = groundY - character.height;

    character.velocityY = 0;
    character.jumping = false;

    roadOffset = 0;

    keys.left = false;
    keys.right = false;
}

// ========================================
// 20. MAIN GAME LOOP
// ========================================

function update() {

    // Keep animation running
    requestAnimationFrame(update);

    // Draw background
    drawBackground();

    // Draw road sign
    drawRoadSign();

    // Draw character
    drawCharacter();

    // Draw roadblocks
    for (let obstacle of obstacles) {
        drawObstacle(obstacle);
    }

    // Draw villains
    for (let villain of villains) {
        drawVillain(villain);
    }

    // Draw score
    drawScore();

    // Stop game updates after losing
    if (gameOver) {

        drawGameOver();
        return;
    }

    // Update game logic
    frameCount++;

    moveCharacter();

    updateEnemies();

    checkCollisions();

    // Increase score
    score += 0.1;

    // Gradually increase difficulty
    if (frameCount % 900 === 0) {

        gameSpeed += 0.2;
    }

    // Maximum game speed
    gameSpeed = Math.min(gameSpeed, 5);
}

// ========================================
// 21. KEYBOARD CONTROLS
// ========================================

window.addEventListener("keydown", function(event) {

    // Prevent browser scrolling
    if ([
        "Space",
        "ArrowUp",
        "ArrowLeft",
        "ArrowRight"
    ].includes(event.code)) {

        event.preventDefault();
    }

    // Jump
    if (
        event.code === "Space" ||
        event.code === "ArrowUp"
    ) {

        if (!event.repeat) {
            jump();
        }
    }

    // Move left
    if (
        event.code === "ArrowLeft" ||
        event.code === "KeyA"
    ) {

        keys.left = true;
    }

    // Move right
    if (
        event.code === "ArrowRight" ||
        event.code === "KeyD"
    ) {

        keys.right = true;
    }

    // Restart
    if (
        event.code === "Enter" &&
        gameOver
    ) {

        restartGame();
    }
});

// Stop movement when keys are released
window.addEventListener("keyup", function(event) {

    if (
        event.code === "ArrowLeft" ||
        event.code === "KeyA"
    ) {

        keys.left = false;
    }

    if (
        event.code === "ArrowRight" ||
        event.code === "KeyD"
    ) {

        keys.right = false;
    }
});

// Prevent stuck movement if browser loses focus
window.addEventListener("blur", function() {

    keys.left = false;
    keys.right = false;
});

// ========================================
// 22. START GAME
// ========================================

update();
