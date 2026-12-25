// Popeye: istenen yön tamponlanır, ilk uygun kavşakta döner; duvara gelince durur.

import { DX, DY, OPP, MAZE } from './config.js';
import { Actor } from './actor.js';
import { FLOOR } from './maze.js';

export class Player extends Actor {
  constructor(maze) {
    super(maze);
    this.want = -1;   // istenen yön (tampon)
    this.wantAge = 0; // tampon ne kadar süredir bekliyor
    this.chew = 0;    // ağız/pipo animasyonu
    this.reset();
  }

  reset() {
    this.place(MAZE.start.x, MAZE.start.y, 3);
    this.want = -1;
    this.chew = 0;
  }

  _open(x, y) { return this.maze.get(x, y) === FLOOR; }

  update(dt, speed, inputDir) {
    if (inputDir >= 0) { this.want = inputDir; this.wantAge = 0; }
    else if ((this.wantAge += dt) > 0.6) this.want = -1; // eski istek bir süre sonra unutulur
    // geri dönüş beklemeden
    if (this.want === OPP[this.dir]) this.dir = this.want;
    this.advance(speed * dt, (a, tx, ty) => {
      if (this.want >= 0 && this._open(tx + DX[this.want], ty + DY[this.want])) this.dir = this.want;
      return this._open(tx + DX[this.dir], ty + DY[this.dir]);
    });
    if (this.moving) this.chew += dt * 10;
  }
}
