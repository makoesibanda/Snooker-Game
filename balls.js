// Function to place balls depending on the selected mode
function placeBalls(mode) {
// Remove existing balls from the world and reset arrays
  balls.forEach(b => World.remove(world, b.body));
  balls = [];
  colorBallSpots = {}; // Clear color ball positions

  let centerY = height / 2; // Vertical center of table
  startX = width / 2 + tableLength * 0.25; // Starting X position for red balls triangle
  let row = 0; // Tracks row number for triangle

  // ====== RED BALLS ======+//
  for (let i = 0; i < 15; i++) {
    let x, y;

    if (mode === 1) {
      // Red balls in triangle formation
      let col = i - (row * (row + 1)) / 2;
      x = startX + row * ballDiameter * 0.87; // Horizontal offset
      y = centerY + (col - row / 2) * ballDiameter; // Vertical offset

      if (((row + 1) * (row + 2)) / 2 <= i + 1) row++; // Move to next row
    } else {
      // Random red ball placement (for only mode 2 or 3)
      x = random(width / 2 - tableLength / 2 + ballDiameter, width / 2 + tableLength / 2 - ballDiameter);
      y = random(height / 2 - tableWidth / 2 + ballDiameter, height / 2 + tableWidth / 2 - ballDiameter);
    }

    // Create red ball body
    let redBody = Bodies.circle(x, y, ballDiameter / 2, {
      restitution: 0.9,
      frictionAir: 0.01
    });

    World.add(world, redBody);
    balls.push({ body: redBody, color: color(255, 0, 0), type: 'red' });
  }

  // === COLOR BALLS (not red balls- color balls eg pink) === //
  if (mode === 1 || mode === 3) {
    // Fixed color ball placement on spots
    placeColorBallsAtFixedSpots();
  } else if (mode === 2) {
    // Random placement of color balls
    const colors = [
      { col: color(255, 255, 0), name: "yellow" },
      { col: color(0, 255, 0), name: "green" },
      { col: color(165, 42, 42), name: "brown" },
      { col: color(0, 0, 255), name: "blue" },
      { col: color(255, 105, 180), name: "pink" },
      { col: color(0, 0, 0), name: "black" }
    ];

    colors.forEach(({ col, name }) => {
      let x = random(width / 2 - tableLength / 2 + ballDiameter, width / 2 + tableLength / 2 - ballDiameter);
      let y = random(height / 2 - tableWidth / 2 + ballDiameter, height / 2 + tableWidth / 2 - ballDiameter);

      let ball = Bodies.circle(x, y, ballDiameter / 2, {
        restitution: 0.9,
        frictionAir: 0.01
      });

      World.add(world, ball);
      balls.push({ body: ball, color: col, type: 'color', name: name });
      colorBallSpots[name] = { x: x, y: y }; // Save position
    });
  }

  // Reset cue ball state
  cueBallPlaced = false;
  awaitingCueBallPlacement = true;
  latestNotification = ("Cue ball not placed. Awaiting D zone click...");//this will be notified to the user...
                                                                         //through the latestNotification platform and console as wll
  console.log(latestNotification);
}

// Function to place color balls at fixed official snooker spots (reference: https://en.wikipedia.org/wiki/Snooker)
function placeColorBallsAtFixedSpots() {
  let cx = width / 2; // Table center X
  let cy = height / 2; // Table center Y
  let baulkX = cx - tableLength / 2 + (740 / 3569) * tableLength;
  let dRad = (290 / 1778) * tableWidth;
  let rightX = cx + tableLength / 2;

  // Helper function to create and position a color ball
  function addColorBall(x, y, col, name) {
    let ball = Bodies.circle(x, y, ballDiameter / 2, {
      restitution: 0.9,
      frictionAir: 0.01
    });
    World.add(world, ball);
    balls.push({ body: ball, color: col, type: 'color', name: name });
    colorBallSpots[name] = { x: x, y: y }; // Save spot
  }

  addColorBall(baulkX, cy + dRad, color(255, 255, 0), "yellow");
  addColorBall(baulkX, cy - dRad, color(0, 255, 0), "green");
  addColorBall(baulkX, cy, color(165, 42, 42), "brown");
  addColorBall(cx, cy, color(0, 0, 255), "blue");
  addColorBall(startX - ballDiameter, cy, color(255, 105, 180), "pink");
  addColorBall(rightX - (324 / 3569) * tableLength, cy, color(0, 0, 0), "black");
}

// Function to draw all balls on the canvas
function drawBalls() {
  balls.forEach(ball => {
    push();
    fill(ball.color); // Use stored color
    noStroke();
    ellipse(ball.body.position.x, ball.body.position.y, ballDiameter);
    pop();
  });
}

// Check if any ball is pocketed (falls into a pocket/ some call it  ball sinking)
function checkPockets() {
  let cx = width / 2;
  let cy = height / 2;

  // Define 6 pocket center points
  let pocketCenters = [
    { x: cx - tableLength / 2, y: cy - tableWidth / 2 },
    { x: cx, y: cy - tableWidth / 2 },
    { x: cx + tableLength / 2, y: cy - tableWidth / 2 },
    { x: cx - tableLength / 2, y: cy + tableWidth / 2 },
    { x: cx, y: cy + tableWidth / 2 },
    { x: cx + tableLength / 2, y: cy + tableWidth / 2 },
  ];

  let toRemove = [];

  balls.forEach((ball, i) => {
    for (let pocket of pocketCenters) {
      let d = dist(ball.body.position.x, ball.body.position.y, pocket.x, pocket.y);
      if (d < ballDiameter * 0.75) {
        if (ball.type === 'color') {
          // Check if two colors in a row were potted
          if (lastPottedBallType === 'color') {
            mistakeMessage = "Mistake: Two consecutive coloured balls potted!";
            mistakeTimer = 180;//it has to disappear 
          }
          lastPottedBallType = 'color';
          reSpotColorBall(ball.color);
        } else if (ball.type === 'red') {
          lastPottedBallType = 'red';
        } else if (ball.type === 'cue') {
          lastPottedBallType = 'cue';
          cueBallPlaced = false;
          awaitingCueBallPlacement = true;
          latestNotification = ("Cue ball potted. Awaiting D zone click...");
          console.log(latestNotification);
        }

       World.remove(world, ball.body); //removes the potted ball from the world
        toRemove.push(i);
        break; // Skip checking other pockets
      }
    }
  });

  // Remove potted balls from the array (starting from the end)
  toRemove.reverse().forEach(i => balls.splice(i, 1));
}

// Re-spot a color ball back to its designated location as the instruction says
function reSpotColorBall(ballColor) {
  let cx = width / 2;
  let cy = height / 2;
  let baulkX = cx - tableLength / 2 + (740 / 3569) * tableLength;
  let dRad = (290 / 1778) * tableWidth;
  let rightX = cx + tableLength / 2;

  // Determine which spot to use based on color
  let spot = null;
  if (ballColor.toString() === color(255, 255, 0).toString())       spot = { x: baulkX, y: cy + dRad };
  else if (ballColor.toString() === color(0, 255, 0).toString())    spot = { x: baulkX, y: cy - dRad };
  else if (ballColor.toString() === color(165, 42, 42).toString())  spot = { x: baulkX, y: cy };
  else if (ballColor.toString() === color(0, 0, 255).toString())    spot = { x: cx, y: cy };
  else if (ballColor.toString() === color(255, 105, 180).toString())spot = { x: startX - ballDiameter, y: cy };
  else if (ballColor.toString() === color(0, 0, 0).toString())      spot = { x: rightX - (324 / 3569) * tableLength, y: cy };

  // Recreate the ball at the correct spot
  if (spot) {
    let newBall = Bodies.circle(spot.x, spot.y, ballDiameter / 2, {
      restitution: 0.9,
      frictionAir: 0.01
    });
    World.add(world, newBall);
    balls.push({ body: newBall, color: ballColor, type: 'color' });
  }
}

// Restore balls from saved snapshot
function restoreFromSnapshot() {
  balls.forEach(b => World.remove(world, b.body));
  balls = [];

  lastSnapshot.forEach(snap => {
    let ball = Bodies.circle(snap.x, snap.y, ballDiameter / 2, {
      restitution: 0.9,
      frictionAir: 0.01
    });
    World.add(world, ball);
    balls.push({
      body: ball,
      color: snap.color,
      type: snap.type,
      name: snap.name || null
    });
  });

  // Check if cue ball exists
  cueBallPlaced = balls.some(b => b.type === 'cue');
  awaitingCueBallPlacement = !cueBallPlaced;
}
