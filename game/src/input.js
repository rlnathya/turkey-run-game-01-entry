// Turkey Run — keyboard and mouse input, kept apart from game logic.
// One clear job: turn key presses and clicks into named actions the game
// loop can ask about once per frame.
//
// Note the shared click: a click is both "jump" while running and
// "confirm" on the menus, so each game state decides which meaning it
// wants — the intro screen reads the click position itself instead,
// because there a click can also mean "pick this costume".

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.clickX = -1;
    this.clickY = -1;
    this.clicked = false;
    this.anyKey = false;

    window.addEventListener('keydown', (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) {
        this.pressed.add(event.code);
        this.anyKey = true;
      }
      this.keys.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.clickX = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.clickY = (event.clientY - rect.top) * (canvas.height / rect.height);
      this.clicked = true;
      this.anyKey = true;
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  jumpPressed() {
    return this.pressed.has('Space') || this.pressed.has('ArrowUp') || this.pressed.has('KeyW') || this.clicked;
  }

  duckHeld() {
    return this.keys.has('ArrowDown') || this.keys.has('KeyS');
  }

  hidePressed() {
    return this.pressed.has('KeyE');
  }

  dashPressed() {
    return this.pressed.has('ShiftLeft') || this.pressed.has('ShiftRight') || this.pressed.has('KeyJ');
  }

  costumePrevPressed() {
    return this.pressed.has('ArrowLeft') || this.pressed.has('KeyA');
  }

  costumeNextPressed() {
    return this.pressed.has('ArrowRight') || this.pressed.has('KeyD');
  }

  // Direct costume pick: keys 1-4 on the story screen.
  costumeDigitPressed() {
    for (let i = 0; i < 4; i++) {
      if (this.pressed.has(`Digit${i + 1}`)) return i;
    }
    return -1;
  }

  confirmPressed() {
    return this.pressed.has('Enter') || this.pressed.has('Space') || this.clicked;
  }

  pausePressed() {
    return this.pressed.has('KeyP') || this.pressed.has('Escape');
  }

  mutePressed() {
    return this.pressed.has('KeyM');
  }

  clickAt() {
    if (!this.clicked) return null;
    return { x: this.clickX, y: this.clickY };
  }

  endFrame() {
    this.pressed.clear();
    this.clicked = false;
    this.anyKey = false;
  }
}
