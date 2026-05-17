let buttons = [];

// SYNTH
let polySynth;

let filter;
let reverb;

// FUENTES
let glassFont;

const COLORS = {
  background: "#F9ECE5",
  inactive: "#D73220",
  active: "#FF6B5E",
  text: "#AD281A"
};

let audioStarted = false;

// escala cromática
const CHROMATIC_SCALE = [
  "C", "C#", "D", "D#", "E", "F",
  "F#", "G", "G#", "A", "A#", "B"
];

// ---------------------------------
// PRELOAD
// ---------------------------------

function preload() {

  glassFont = loadFont(
    "Glass.ttf"
  );
}

function setup() {

  // -------------------------
  // CANVAS RESPONSIVE
  // -------------------------

  createCanvas(
    windowWidth,
    windowHeight
  );

  smooth();

  frameRate(30);

  // -------------------------
  // FILTRO RESONANTE
  // -------------------------

  filter = new Tone.Filter({
    type: "lowpass",
    frequency: 1200,
    Q: 8
  });

  // -------------------------
  // REVERB
  // -------------------------

  reverb = new Tone.Reverb({
    decay: 10,
    wet: 0.25
  }).toDestination();

  // -------------------------
  // SYNTH
  // -------------------------

  polySynth = new Tone.PolySynth(
    Tone.FMSynth,
    {
      maxPolyphony: 32,

      envelope: {
        attack: 0.2,
        decay: 0.4,
        sustain: 0.8,
        release: 2.5
      }
    }
  );

  polySynth.volume.value = -6;

  // -------------------------
  // CADENA DE AUDIO
  // -------------------------

  polySynth.connect(filter);

  filter.connect(reverb);

  filter.toDestination();

  // -------------------------
  // DISTRIBUCIÓN CIRCULAR
  // -------------------------

  let centerX = width * 0.72;
  let centerY = height / 2;

  let rings = 5;

  let ringSpacing = 58;

  let circleSize = 48;

  let totalIndex = 0;

  // -------------------------
  // CÍRCULO CENTRAL
  // -------------------------

  buttons.push({

    x: centerX,
    y: centerY,

    size: circleSize * 1.15,

    active: false,

    alreadyTriggered: false,

    frequency:
      Tone.Frequency("C2")
      .toFrequency(),

    energy: 0
  });

  // -------------------------
  // CREAR ANILLOS
  // -------------------------

  for (let r = 1; r <= rings; r++) {

    let radius =
      r * ringSpacing;

    let circumference =
      TWO_PI * radius;

    let desiredSpacing = 58;

    let numPoints =
      round(
        circumference /
        desiredSpacing
      );

    for (let i = 0; i < numPoints; i++) {

      let angle = map(
        i,
        0,
        numPoints,
        0,
        TWO_PI
      );

      let x =
        centerX +
        cos(angle) * radius;

      let y =
        centerY +
        sin(angle) * radius;

      // -------------------------
      // SISTEMA MUSICAL
      // -------------------------

      let tonalIndex =
        totalIndex * 2 + r;

      let noteName =
        CHROMATIC_SCALE[
          tonalIndex % 12
        ];

      let octave =
        (floor(tonalIndex / 12) % 4) + 2;

      let note =
        noteName + octave;

      let frequency =
        Tone.Frequency(note)
        .toFrequency();

      while (frequency > 18000) {

        frequency /= 2;
      }

      buttons.push({

        x: x,
        y: y,

        size: circleSize,

        active: false,

        alreadyTriggered: false,

        frequency: frequency,

        energy: 0
      });

      totalIndex++;
    }
  }
}

function draw() {

  background(COLORS.background);

  noStroke();

  // ---------------------------------
  // altura total aproximada del bloque
  // ---------------------------------

  let totalTextHeight = 350;
  
  // posición vertical centrada
  let textBlockY =
      (height / 2) -
      (totalTextHeight / 2);

  // ---------------------------------
  // TÍTULO
  // ---------------------------------

  fill(COLORS.text);

  textFont(glassFont);

  textSize(80);

  textAlign(LEFT);

  text(
    "AMARCHY",
    90,
    textBlockY
  );

  // ---------------------------------
  // DESCRIPCIÓN
  // ---------------------------------

  textFont("Courier New");

  textSize(22);

  textLeading(30);

  text(
    "Prototipo digital de anarquía relacional.\nMuévete libremente y colabora para crear\nuna nueva melodía.",
    95,
    textBlockY + 60
  );

  // ---------------------------------
  // CITA
  // ---------------------------------

  push();

  textStyle(ITALIC);

  textSize(20);

  textLeading(30);

  fill(215, 50, 32, 180);

  text(
    "“Mientras las personas se mueven,\nse reconocen mutuamente, se ven\na los ojos a veces, pero reconocen\nlos límites y capacidades de sus cuerpos.\nTodxs están en el mismo nivel.”",
    95,
    textBlockY + 205
  );

  pop();

  // ---------------------------------
  // INTERACCIÓN
  // ---------------------------------

  for (let b of buttons) {

    let d = dist(
      mouseX,
      mouseY,
      b.x,
      b.y
    );

    let radius = b.size / 2;

    // ---------------------------------
    // HOVER
    // ---------------------------------

    if (d < radius) {

      b.active = true;

      let targetEnergy = map(
        d,
        radius,
        0,
        0,
        1
      );

      b.energy = lerp(
        b.energy,
        targetEnergy,
        0.08
      );

      if (
        !b.alreadyTriggered &&
        audioStarted
      ) {

        let velocity = map(
          d,
          radius,
          0,
          1,
          0.3
        );

        polySynth.triggerAttack(
          b.frequency,
          undefined,
          velocity
        );

        b.alreadyTriggered = true;
      }

    } else {

      b.active = false;

      b.energy = lerp(
        b.energy,
        0,
        0.05
      );

      if (
        b.alreadyTriggered &&
        audioStarted
      ) {

        polySynth.triggerRelease(
          b.frequency
        );
      }

      b.alreadyTriggered = false;
    }

    // ---------------------------------
    // VISUALES
    // ---------------------------------

    if (b.active) {

      fill(COLORS.active);

    } else {

      fill(COLORS.inactive);
    }

    let pulse =
      sin(frameCount * 0.08) *
      5 *
      b.energy;

    let currentSize =
      b.size +
      pulse +
      (b.energy * 10);

    // círculo principal

    circle(
      b.x,
      b.y,
      currentSize
    );

    // aura

    noFill();

    stroke(
      215,
      50,
      32,
      70 * b.energy
    );

    strokeWeight(1.5);

    circle(
      b.x,
      b.y,
      currentSize +
      10 * b.energy
    );

    noStroke();
  }
}

// ---------------------------------
// INICIAR AUDIO
// ---------------------------------

async function mousePressed() {

  if (!audioStarted) {

    await Tone.start();

    console.log(
      "Audio iniciado"
    );

    audioStarted = true;
  }
}

// ---------------------------------
// RESIZE RESPONSIVE
// ---------------------------------

function windowResized() {

  resizeCanvas(
    windowWidth,
    windowHeight
  );
}