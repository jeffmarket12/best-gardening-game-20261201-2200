export class Input {
  constructor(canvas) {
    this.keys = {};
    this.mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };

    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
    });

    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });

    canvas.addEventListener('click', e => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.clickX = e.clientX - rect.left;
      this.mouse.clickY = e.clientY - rect.top;
      this.mouse.clicked = true;
    });
  }

  consumeClick() {
    if (this.mouse.clicked) {
      this.mouse.clicked = false;
      return { x: this.mouse.clickX, y: this.mouse.clickY };
    }
    return null;
  }
}
