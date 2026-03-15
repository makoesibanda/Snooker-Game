// Function to draw the cue stick when aiming
function drawCueStick() {
  // Skip if cue ball isn't placed or not in aiming state
  if (!cueBallPlaced || !isAiming || !aimStart || !aimEnd) return;

  // Find cue ball
  let cue = balls.find(b => b.type === 'cue');
  if (!cue) return;

  // If cue ball is moving, don't show stick
  let speed = Math.hypot(cue.body.velocity.x, cue.body.velocity.y);
  if (speed >= 0.05) return;

  // Calculate angle between start and end of aim
  let dx = aimEnd.x - aimStart.x;
  let dy = aimEnd.y - aimStart.y;
  let angle = atan2(dy, dx);

  // Cue stick length and offset based on power level
  let cueLength = 0.79 * tableWidth; 
  let offset = map(powerLevel, 0, powerSteps, 0, powerLevel * 20);

  // Calculate start and end positions of the cue stick line
  let stickStartX = aimStart.x - cos(angle) * offset;
  let stickStartY = aimStart.y - sin(angle) * offset;
  let stickEndX = stickStartX - cos(angle) * cueLength;
  let stickEndY = stickStartY - sin(angle) * cueLength;

  // Draw the cue stick and power level
  push();
  stroke(200, 150, 100); // Light brown cue stick
  strokeWeight(ballDiameter * 0.25);
  line(stickStartX, stickStartY, stickEndX, stickEndY);
}

// Draw power bar UI at bottom of screen with 6 bars
function drawPowerBar() {
  const barWidth = 120;
  const barHeight = 20;
  const segmentWidth = barWidth / powerSteps;
  const xStart = 300;
  const yStart = height -35;

  push();
  //a rectangle to act at the background for the power bar
  fill(0);
  rect(xStart-10, yStart- 40, barWidth+10, barHeight+ 50)
  pop();

  push();
  textAlign(LEFT, CENTER);
  textSize(16);
  fill(255, 255, 255); // White label text
  noStroke();
  text("Power", xStart, yStart - 25);

  // Draw each segment of the bar
  for (let i = 1; i <= powerSteps; i++) {
    if (i <= powerLevel) fill(200, 100, 50); // Filled segment (orange)
    else fill(80); // Empty segment (grey)
    rect(xStart + (i - 1) * segmentWidth, yStart, segmentWidth - 4, barHeight, 4);
  }
  pop();

}

// Shoot the cue ball with calculated force
// youtube videos helped with the idea
function shootCueBall() {
  if (!isAiming || !aimStart || !aimEnd) return;

  let cue = balls.find(b => b.type === 'cue');
  if (!cue) return;

  let dx = aimEnd.x - aimStart.x;
  let dy = aimEnd.y - aimStart.y;
  let magnitude = sqrt(dx * dx + dy * dy);
  if (magnitude === 0) return;

  let force = (powerLevel / powerSteps) * maxPower;

  // Apply force to cue ball
  Body.applyForce(cue.body, cue.body.position, {
    x: (dx / magnitude) * force,
    y: (dy / magnitude) * force
  });

  // Reset aim state
  isAiming = false;
  aimStart = null;
  aimEnd = null;
  powerLevel = 0;

  // Save current ball states for rewind
  lastSnapshot = balls.map(b => ({
    x: b.body.position.x,
    y: b.body.position.y,
    type: b.type,
    color: b.color,
    name: b.name || null
  }));
}

// Handle key press inputs
function keyPressed() {
  if (isAiming) {
    if (keyCode === UP_ARROW) {
      powerLevel = min(powerLevel + 1, powerSteps); // Increase power
    } else if (keyCode === DOWN_ARROW) {
      powerLevel = max(powerLevel - 1, 0); // Decrease power
    }
  }

  // Place ball formations
  if (key === '1') placeBalls(1);
  if (key === '2') placeBalls(2);
  if (key === '3') placeBalls(3);

  // Shoot ball with spacebar
  if (key === ' ' && isAiming) shootCueBall();

  // Toggle debug mode
  if (key === 'd' || key === 'D') {
    debugMode = !debugMode;
    selectedBall = null;
    console.log("Debug mode:", debugMode ? "ON" : "OFF");
  }

  // Rewind logic
  if (key === 'r' || key === 'R') {
    if (!allBallsStationary()) {
      latestNotification = ("Cannot rewind — balls still moving");
      console.log(latestNotification);
      return;
    }
    if (lastSnapshot && !isRewinding) {
      isRewinding = true;
      rewindIndex = 0;
      latestNotification = ("Rewinding last move...");
      console.log(latestNotification);
    } else {
      latestNotification = ("No previous snapshot to rewind to.");
      console.log(latestNotification);
    }
  }
}

// Check if all balls have stopped moving
function allBallsStationary() {
  return balls.every(b => {
    let v = b.body.velocity;
    return abs(v.x) < 0.05 && abs(v.y) < 0.05;
  });
}

// Handle mouse click
function mousePressed() {
  if (mouseButton !== LEFT) return;

  // Handle placing cue ball inside D zone
  if (awaitingCueBallPlacement) {
    let cx = width / 2;
    let cy = height / 2;
    let baulkX = cx - tableLength / 2 + (740 / 3569) * tableLength;
    let dRad = (290 / 1778) * tableWidth;
    let distanceFromD = dist(mouseX, mouseY, baulkX, cy);

    if (distanceFromD <= dRad && mouseX <= baulkX) //this ensures that the cue ball is placed in the D ZONE not any point in the same radius
    if (distanceFromD <= dRad && mouseX <= baulkX) //this ensures that the cue ball is placed in the D ZONE not any point in the same radius
      {
      let cueBody = Bodies.circle(mouseX, mouseY, ballDiameter / 2, {
        restitution: 0.9,
        frictionAir: 0.01
      });

      World.add(world, cueBody);
      balls.push({ body: cueBody, color: color(255, 255, 255), type: 'cue' });

      cueBallPlaced = true;
      awaitingCueBallPlacement = false;
      latestNotification = ("Cue ball placed inside the D.");
      console.log(latestNotification);
    } else {
      latestNotification = ("Click inside the D zone to place the cue ball.");
      console.log(latestNotification);
    }
    return;
  }

  // Debug mode lets you click and drag balls
  if (debugMode) {
    selectedBall = balls.find(b => {
      let d = dist(mouseX, mouseY, b.body.position.x, b.body.position.y);
      return d < ballDiameter;
    });
    return;
  }

  // Begin aiming if cue is clicked
  let cue = balls.find(b => b.type === 'cue');
  if (!cue) return;

  let speed = Math.hypot(cue.body.velocity.x, cue.body.velocity.y);
  let distToCue = dist(mouseX, mouseY, cue.body.position.x, cue.body.position.y);

  if (speed < 0.05 && distToCue < ballDiameter * 2) {
    isAiming = true;
    aimStart = { x: cue.body.position.x, y: cue.body.position.y };
    aimEnd = { x: mouseX, y: mouseY };
    powerLevel = 0;
  }
}

// Handle mouse drag for aiming or dragging
function mouseDragged() {
  if (debugMode && selectedBall) {
    Body.setPosition(selectedBall.body, { x: mouseX, y: mouseY });
    return;
  }

  if (isAiming && mouseButton === LEFT) {
    aimEnd = { x: mouseX, y: mouseY };
  }
}

// Release mouse - confirm aiming or deselect
function mouseReleased() {
  if (mouseButton !== LEFT) return;

  if (debugMode) {
    selectedBall = null;
    return;
  }

  if (isAiming) {
    shootCueBall();
  }
}
