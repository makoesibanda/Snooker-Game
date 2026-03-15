 
let latestNotification = "";  // This will hold the latest message shown on screen

let bgImg;// this is the declaration of the wooden backgeound wallpaper image

// Loads the background image before setup starts
function preload() {
  bgImg = loadImage("assets/bg.jpg");
}

function setup() {
  createCanvas(1250, 580);  // canvas size

  // Setting up game environment
  initPhysics();     // Initialize physics engine
  initTable();       // Set up table layout and properties
  placeBalls(1);     // Place balls - tis will be on MODE1 which is the standard layout

  // Collisions detection
  Matter.Events.on(engine, "collisionStart", handleCueCollisions);
}

function draw() {
  // Drawing background image
  image(bgImg, 0, 0, width, height);

   Engine.update(engine);

  // Handle rewind action- rewind action is like an UNDO fucntionality
  if (isRewinding && lastSnapshot) {
    restoreFromSnapshot();    // Bring back previous game state
    isRewinding = false;
    rewindIndex = -1;
    latestNotification = "✅ Rewind complete."; //I got some emojis from whatsapp by copy - paste from whatsapp
    console.log(latestNotification);
  }

  // Draw game elements
  drawYellowMarkers();    // Markers on the table
  drawTable();            // Draw the table surface
  drawCushions();         // Draw cushion walls
  drawBalls();            // Draw all balls
  checkPockets();         // Check if any ball fell in pocket
  drawCueStick();         // Draw the cue stick
  drawHelpInstructions(); // Shows help instructions on screen

  // Show the latest notification message on the screeen
  push();
  noStroke();
  textSize(16);
  textAlign(LEFT, BOTTOM);
  fill(150, 75, 0);         // Brown color for the rectangle which is my notification bar
  rect(10, 0, 500, 30);     // Notification bar
  fill(255, 255, 255);      // White text
  text("Latest notification: " + latestNotification, 20, 20);
  pop();

  // If player is aiming, show the power bar
  if (isAiming) drawPowerBar();

  // this actually shows if the DEBUG MODE is ON/OFF
  drawDebugUI();
}

// Function to show help instructions on screen, this is helpful especially to cue interaction and how to use it
function drawHelpInstructions() {
  let helpText = [
    "🎱 CONTROLS:",//ball emoji copied from whatsapp and paste here
    "1: standard layout",
    "2: random all balls",
    "3: random reds only",
    "=====================",
    "Click inside D-zone ",
    "to place cue ball",
    "=====================",
    "Click on the cue ball",
    "Hold the left mouse",
    "button and drag to aim",
    "=====================",
    "use ⬆️/ ⬇️to adjust  ",
    "powerlevel While  ",
    "holding the left mouse ",
    "button",
    "=====================",
    "Release mouse to shoot",
    "=====================",
    "R- rewind last move",
    "=====================",
    "D- toggle debug mode",
    "where you can manually ",
    "move any ball by",
    "dragging"
  ];
  //these helps positioning the help instruction box
  let x = 10;
  let y = 45;
  let padding = 10;
  let lineHeight = 20;
  let boxWidth = 200;
  let boxHeight = helpText.length * lineHeight + padding * 2;

  push();
  // Draw help box background (semi-transparent black)
  fill(0, 0, 0, 200);
  noStroke();
  rect(x - padding, y - padding, boxWidth, boxHeight, 10);  // Rounded rectangle

  // Set text style for help text
  fill(255, 255, 255);      
  textFont("Courier New");
  textSize(14);
  textAlign(LEFT, TOP);

  // Draw each line of help text
  helpText.forEach((line, i) => {
    text(line, x, y + i * lineHeight);
  });

  pop();
}


/*
COMMENTARY
-----------------------------------------
Snooker App Commentary – CM2030 Module
========================================
Before diving into full development, I started off by using the Week 5 starter template provided in the course.
It included the required libraries like p5.js and matter.js, and the project originally ran from sketch.js.
I renamed this file to main.js for clarity and began building everything in one place. At one point, 
the code grew to around 1200 lines- which became difficult to manage- so I took the decision to modularise
the code using object-oriented programming (OOP) principles amd came up with 5 .js files. 
This helped make the structure cleaner and easier to extend. 

App Design:

The design combines mouse and keyboard interaction for a realistic and controllable snooker experience.
The user starts cue interaction by clicking on the cue ball. While holding the left mouse button, they can aim the shot. 
Power control is managed through the keyboard’s UP and DOWN arrows, providing tactile control. This setup gives players precision 
with the mouse for angle and power adjustment with the keys. It reflects the real-world challenges of snooker.

The cue ball is not placed automatically. Instead, the "D" zone flashes visually, prompting the user to click within that 
zone to place the cue ball. Placement is blocked if the user clicks outside the D zone, following proper snooker rules.

The table is built to real-life dimensions and includes realistic features like colored felt, wooden rails, six pockets, and cushion 
geometry. The visuals are generated programmatically in `drawTable()`, ensuring colors and spacing match the official snooker layout
Physics & Collision:
All balls and cushions are built with `Matter.js` bodies. Balls have a `restitution` of 0.9 for realistic bouncing 
and "frictionAir"(frictionAir is not air-ball friction but it represents the ball- ground friction) of 0.01 to slow down. 
Cushions have different restitution for varied collision responses. The cue stick uses force calculated from the aim angle 
and power level, ensuring that the cue does not act like an elastic band.

When balls fall into a pocket, they are detected based on their distance from pocket centers. Red balls are removed from the world 
and array, while colored balls are automatically re-spotted in their original positions. Potting the cue ball triggers a 
reset prompt, asking the player to place it again in the D zone.
An error message appears if two colored balls are potted consecutively, following game rules.
Collision detection checks if the cue hits a red ball, a colored ball, or a cushion, and logs messages like "cue-red" or "cue-cushion" 
to the console and also to the screen using the latestNotification feature I implemented. 

My extension- Rewind System
That you can activate by pressing “R”. This feature lets the user undo the last move and return the game to its exact state. After each 
shot, I save a snapshot of all the balls, including their positions, type (red, colour, cue), colour, and name. This snapshot is stored 
in a lightweight format that can recreate the game state.
When you rewind, the system removes all current balls from the Matter.js world. Then, it rebuilds them from the snapshot, accurately 
restoring gameplay. The status of the cue placement is also restored.
This feature is rarely found in snooker games and is especially helpful for learners or testers. It was technically challenging and 
required careful management of the game state beyond just visuals. It adds real value and uniqueness to the game.
Additional mini-feature: 
- Debug mode (key “D”): allows players to drag balls manually, which is great for testing or exploration.

Overall, the app showcases strong interaction, realistic physics, and an innovative gameplay extension, all 
implemented with clean object logic and scoped state management.

*/
