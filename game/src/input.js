// Keyboard and mouse input, kept in one place: the game reads this state
// every frame instead of listening to events itself. Supports WASD and
// arrow keys to move, Space to use the hatchet, Q to eat, 1/2/3 to craft,
// P to pause, M to mute, Enter to start, and mouse click / click-to-move.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    // Mouse position in canvas (logical) coordinates.
    mouseX: 0,
    mouseY: 0,
    mouseDown: false,
    // True for exactly one frame after a click (consumed by the game).
    clicked: false,
    clickX: 0,
    clickY: 0,
    // True for exactly one frame after a key is pressed.
    pressed: new Set(),
    moveTarget: null, // { x, y } in world coordinates, or null
  };

  function canvasPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) input.pressed.add(event.key.toLowerCase());
    input.keys.add(event.key.toLowerCase());
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(event.clientX, event.clientY);
    input.mouseX = p.x;
    input.mouseY = p.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = canvasPoint(event.clientX, event.clientY);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.mouseDown = true;
    input.clicked = true;
    input.clickX = p.x;
    input.clickY = p.y;
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });
  // Keep the game from losing keys when the window blurs mid-press.
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.mouseDown = false;
  });

  // The game calls this once per frame, after reading the state.
  input.endFrame = () => {
    input.clicked = false;
    input.pressed.clear();
  };

  input.isDown = (key) => input.keys.has(key);
  input.wasPressed = (key) => input.pressed.has(key);

  // The four-direction movement vector from the held keys, normalised.
  input.moveVector = () => {
    let x = 0;
    let y = 0;
    if (input.isDown('a') || input.isDown('arrowleft')) x -= 1;
    if (input.isDown('d') || input.isDown('arrowright')) x += 1;
    if (input.isDown('w') || input.isDown('arrowup')) y -= 1;
    if (input.isDown('s') || input.isDown('arrowdown')) y += 1;
    if (x !== 0 && y !== 0) {
      const len = Math.hypot(x, y);
      x /= len;
      y /= len;
    }
    return { x, y };
  };

  return input;
}
