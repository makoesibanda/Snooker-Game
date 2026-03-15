// Initialize table components: cushions, rails, yellow markers, and ball size
function initTable() {
  // Table dimensions and ball diameter based on table width(2:1 ratio)
  tableLength = 800;
  tableWidth = 400;
  ballDiameter = tableWidth / 36; // Diameter relative to table size

  // Cushion dimensions and geometry
  let cushionHeight = ballDiameter * 0.57;
  let cushionAngle = 0.05;  // Small angle for trapezoid cushions  
  let pocketGap = ballDiameter * 3; // Gap where pockets are positioned
  let halfLength = (tableLength - pocketGap) / 2; 
  let cx = width / 2; // Center X of canvas
  let cy = height / 2; // Center Y of canvas
  let sideTrim = 20; // Padding from table edge for cushions
  let cushionShortLength = halfLength - sideTrim;  

  // --- Create top cushions as trapezoids ---
  cushions.push(
    Bodies.trapezoid(
      cx - (pocketGap / 2 + halfLength / 2) + sideTrim / 2,
      cy - 6 - tableWidth / 2 - cushionHeight / 2 + ballDiameter,
      cushionShortLength,
      cushionHeight,
      -cushionAngle,
      { isStatic: true, restitution: 1 }
    )
  );
  cushions.push(
    Bodies.trapezoid(
      cx + (pocketGap / 2 + halfLength / 2) - sideTrim / 2,
      cy - 6 - tableWidth / 2 - cushionHeight / 2 + ballDiameter,
      cushionShortLength,
      cushionHeight,
      -cushionAngle,
      { isStatic: true, restitution: 1 }
    )
  );

  // --- Create vertical cushions along sides ---
  let verticalCushionLength = tableWidth - ballDiameter * 1.5;
  let trimmedVerticalLength = verticalCushionLength - sideTrim;
  let pushDown = 15; // adjusted this value by trial and error till the cushions are correctly placed
  cushions.push(
    Bodies.trapezoid(
      cx - tableLength / 2 + cushionHeight / 2,
      cy,
      verticalCushionLength,
      cushionHeight,
      cushionAngle,
      { isStatic: true, angle: HALF_PI, restitution: 1 }
    )
  );
  cushions.push(
    Bodies.trapezoid(
      cx + tableLength / 2 - cushionHeight / 2,
      cy - 5 - sideTrim / 2 + pushDown,
      trimmedVerticalLength,
      cushionHeight,
      -cushionAngle,
      { isStatic: true, angle: HALF_PI, restitution: 1 }
    )
  );

  // --- Create bottom cushions ---
  let bottomY = cy + tableWidth / 2 + cushionHeight / 2 - ballDiameter;
  let reducedBottomWidth = halfLength - 5;
  let cushionOffset = 7.5;  
  cushions.push(
    Bodies.trapezoid(
      cx - (pocketGap / 2 + halfLength / 2) + cushionOffset,
      bottomY + 6,
      reducedBottomWidth,
      cushionHeight,
      cushionAngle,
      { isStatic: true, restitution: 1 }
    )
  );
  cushions.push(
    Bodies.trapezoid(
      cx + (pocketGap / 2 + halfLength / 2) - cushionOffset,
      bottomY + 6,
      reducedBottomWidth,
      cushionHeight,
      cushionAngle,
      { isStatic: true, restitution: 1 }
    )
  );

  // Add all cushions to physics world
  cushions.forEach(cushion => World.add(world, cushion));

  // --- Create wooden rails around the table ---
  //--- And I am not adding them to the world because of the way I created them, 
  // if added to the world, they will block the balls from sinking into the pockets
  let railThickness = 15;
  let railInset = railThickness / 2; //to position rails outside table edges

  // Left rail
  woodenRails.push(
    Bodies.rectangle(
      cx - tableLength / 2 - railInset,
      cy,
      railThickness,
      tableWidth,
      { isStatic: true, restitution: 1 }
    )
  );
  // Right rail
  woodenRails.push(
    Bodies.rectangle(
      cx + tableLength / 2 + railInset,
      cy,
      railThickness,
      tableWidth,
      { isStatic: true, restitution: 1 }
    )
  );
  // Top rail
  woodenRails.push(
    Bodies.rectangle(
      cx,
      cy - tableWidth / 2 - railInset,
      tableLength,
      railThickness,
      { isStatic: true, restitution: 1 }
    )
  );
  // Bottom rail
  woodenRails.push(
    Bodies.rectangle(
      cx,
      cy + tableWidth / 2 + railInset,
      tableLength,
      railThickness,
      { isStatic: true, restitution: 1 }
    )
  );


  // ----- Function to create yellow markers at specified positions ---
  function createYellowMarker(x, y, w, h) {
    return Bodies.rectangle(x + w / 2, y + h / 2, w, h, {
      isStatic: true,
      restitution: 1,
      label: "yellowMarker",
    });
  }

  // Define marker sizes for different marker shapes
  let markerSize = 25;
  let markerOffset = 15;
  let shortMarkerW = 24;
  let shortMarkerH = 15;

  // Central position variables
  let cxm = cx;
  let cym = cy;

  // Create array of yellow markers positioned around the table edges
  let markers = [
    createYellowMarker(
      cxm - tableLength / 2 - markerOffset,
      cym - tableWidth / 2 - markerOffset,
      markerSize,
      markerSize
    ),
    createYellowMarker(cxm - 12, cym - tableWidth / 2 - markerOffset, shortMarkerW, shortMarkerH),
    createYellowMarker(
      cxm + tableLength / 2 - 10,
      cym - tableWidth / 2 - markerOffset,
      markerSize,
      markerSize
    ),
    createYellowMarker(
      cxm - tableLength / 2 - markerOffset,
      cym + tableWidth / 2 - 10,
      markerSize,
      markerSize
    ),
    createYellowMarker(cxm - 12, cym + tableWidth / 2, shortMarkerW, shortMarkerH),
    createYellowMarker(
      cxm + tableLength / 2 - 10,
      cym + tableWidth / 2 - 10,
      markerSize,
      markerSize
    ),
  ];

  // Add all yellow markers to array for later use
  yellowMarkers.push(...markers);
}

// Draw the full table with felt, rails, pockets, and markings
function drawTable() {
  let cx = width / 2;
  let cy = height / 2;
  let pocketR = ballDiameter * 1.5; // Radius of pockets relative to ball diameter

  // Draw green felt surface as rectangle centered on canvas
  push();
  fill(78, 136, 52); // Dark green 
  noStroke();
  rectMode(CENTER);
  rect(cx, cy, tableLength, tableWidth);
  pop();

  // Draw wooden rails with yellow markers, yellow markers for the middle pockets
  push();
  noStroke();
  rectMode(CENTER);

  // Left rail
  fill(64, 35, 13); // Brown color for wood
  rect(cx - tableLength / 2 - 7.5, cy, 15, tableWidth);

  // Right rail
  fill(64, 35, 13);
  rect(cx + tableLength / 2 + 7.5, cy, 15, tableWidth);

  // Top rail
  fill(64, 35, 13);
  rect(cx, cy - tableWidth / 2 - 7.5, tableLength, 15);

  // Yellow marker on top rail center
  fill(255, 255, 0);  //yellow
  rect(cx, cy - tableWidth / 2 - 7.5, 15, 15);

  // Bottom rail
  fill(64, 35, 13);
  rect(cx, cy + tableWidth / 2 + 7.5, tableLength, 15);

  // Yellow marker on bottom rail center
  fill(255, 255, 0);
  rect(cx, cy + tableWidth / 2 + 7.5, 15, 15);
  pop();

  // Draw pockets as black circles at table corners and sides
  push();
  fill(0, 0, 0);  
  noStroke();
  ellipse(cx - tableLength / 2, cy - tableWidth / 2, pocketR);
  ellipse(cx, cy - tableWidth / 2, pocketR);
  ellipse(cx + tableLength / 2, cy - tableWidth / 2, pocketR);
  ellipse(cx - tableLength / 2, cy + tableWidth / 2, pocketR);
  ellipse(cx, cy + tableWidth / 2, pocketR);
  ellipse(cx + tableLength / 2, cy + tableWidth / 2, pocketR);
  pop();

  // Draw baulk line and D semicircle on the table
  push();
  stroke(255, 255, 255);  
  strokeWeight(2);
  noFill();
  let baulkX = cx - tableLength / 2 + (740 / 3569) * tableLength; // Position baulk line from left edge
  let dRadius = (290 / 1778) * tableWidth; // Radius of D arc proportional to table width
  line(baulkX, cy - tableWidth / 2, baulkX, cy + tableWidth / 2); // Vertical baulk line
  arc(baulkX, cy, dRadius * 2, dRadius * 2, HALF_PI, -HALF_PI, OPEN); // D semicircle
  pop();

  // Flashing yellow D zone if cue ball placement is awaited
  if (awaitingCueBallPlacement) {
    push();
    // I used alpha values for the flashing effect
    let alpha = map(sin(frameCount * 0.15), -1, 1, 50, 180);
    fill(255, 255, 0, alpha); // Yellow  
    noStroke();
    arc(baulkX, cy, dRadius * 2, dRadius * 2, HALF_PI, -HALF_PI, PIE);
    pop();
  }
}

// Drawing cushions as green trapezoid shapes using their vertices
function drawCushions() {
  push();
  fill(52, 100, 27); // Dark green for cushions
  noStroke();
  cushions.forEach(cushion => {
    beginShape();
    cushion.vertices.forEach(v => vertex(v.x, v.y));
    endShape(CLOSE);
  });
  pop();
}

// Draw yellow markers as rounded rectangles
function drawYellowMarkers() {
  push();
  fill(255, 255, 0); // Yellow
  noStroke();
  yellowMarkers.forEach(marker => {
    let pos = marker.position;
    let angle = marker.angle;
    let w = marker.bounds.max.x - marker.bounds.min.x;
    let h = marker.bounds.max.y - marker.bounds.min.y;

    push();
    translate(pos.x, pos.y);
    rotate(angle);
    rectMode(CENTER);
    rect(0, 0, w, h, 10); // Rounded corners with radius 10
    pop();
  });
  pop();
}

//function for debug UI to display debug messages and mode
function drawDebugUI() {
  if (!debugMode) return; // Only show if debug mode enabled

  push();
  fill(255, 255, 255); // White text
  textSize(18);
  textAlign(LEFT, TOP);
  text("DEBUG MODE ACTIVE", width / 2.5, height / 10);
  pop();

  if (mistakeTimer > 0) {
    push();
    fill(255, 100, 100); 
    textSize(20);
    textAlign(CENTER, CENTER);
    text(mistakeMessage, width / 2, 40);
    pop();
    mistakeTimer--;
  }
}
