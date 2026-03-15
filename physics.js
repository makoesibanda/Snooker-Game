// matter.js
var Engine = Matter.Engine;
var World = Matter.World;
var Bodies = Matter.Bodies;
var Body = Matter.Body;

//Core physics engine and world
var engine, world;

//Arrays to hold all physical objects on the table
var balls = [], cushions = [], yellowMarkers = [], woodenRails = [];
let colorBallSpots = {}; // Store positions of color balls

let startX; // Used in ball placements
let debugMode = false; // For debugging 
let selectedBall = null; // Ball being dragged in debug mode

//Game state tracking
let lastPottedBallType = null; // Type of ball last potted (red/color/cue)
let mistakeMessage = ""; // Message for wrong play, specifically potting 2 colored ball consecutive
let mistakeTimer = 0; // Duration to show mistake
let cueBallPlaced = true; // Has cue ball been placed?
let awaitingCueBallPlacement = false; // Is user supposed to place cue?

// This is the snapshot system for rewinding
let lastSnapshot = null;
const maxHistoryLength = 300; // Max frames saved
let isRewinding = false;
let rewindIndex = 0;

//Table dimensions and ball size 
let tableLength, tableWidth;
let ballDiameter;

// Cue control and aiming variables
let isAiming = false; // Are we aiming right now?
let aimStart = null; // Starting point of aim
let aimEnd = null;   // End point of aim (follows mouse)
let powerSteps = 6;  // Levels of power
let powerLevel = 0;  // Current power selected
const maxPower = 0.003; // Max power applied when shooting

//Function to initialize the physics engine
function initPhysics() {
  engine = Engine.create(); // Create physics engine
  world = engine.world;     // Get world from engine
  world.gravity.y = 0;      // No gravity- if there is gravity, balls will be falling towards the bottom cushions
}

// Detect collisions involving the cue ball
function handleCueCollisions(event) {
  // Loop through all collision pairs that occurred
  event.pairs.forEach(pair => {
    let bodyA = pair.bodyA;
    let bodyB = pair.bodyB;

    // Find the cue ball
    let cueBall = balls.find(b => b.type === 'cue');
    if (!cueBall) return; // No cue ball present

    let cueID = cueBall.body.id; // Cue ball ID
    let isCueA = bodyA.id === cueID;
    let isCueB = bodyB.id === cueID;

    // Check if one of the bodies is the cue ball
    if (isCueA || isCueB) {
      let other = isCueA ? bodyB : bodyA; // Get the object hit by cue
      let hitType = null;

      // Check if cue hit a red or color ball
      for (let b of balls) {
        if (b.body.id === other.id) {
          if (b.type === 'red') hitType = 'cue-red';
          else if (b.type === 'color') hitType = 'cue-colour';
        }
      }

      // If not a ball, maybe cue hit a cushion
      if (!hitType) {
        for (let c of cushions) {
          if (c.id === other.id) {
            hitType = 'cue-cushion';
            break;
          }
        }
      }

      // Show a message for feedback
      if (hitType) {
        latestNotification = ("Impact detected: " + hitType);
        console.log(latestNotification); // Optional for feedback
      }
    }
  });
}
