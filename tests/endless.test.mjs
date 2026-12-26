import test from 'node:test';import assert from 'node:assert/strict';
import {MAZE,levelSpec,WORLDS,AUTHORED_COUNT} from '../js/config.js';
import {Maze,FLOOR} from '../js/maze.js';
import {Game} from '../js/game.js';
import {Economy,economyState} from '../js/economy.js';
const no=()=>{},stub=()=>new Proxy({},{get:()=>no});
function check(s){
 const m=new Maze(s.world.seed,s.world.open),q=[[MAZE.start.x,MAZE.start.y]],seen=new Set();
 while(q.length){const [x,y]=q.pop(),k=y*m.W+x;if(seen.has(k)||m.get(x,y)!==FLOOR)continue;seen.add(k);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])q.push([m.wrapX(x+dx),y+dy]);}
 assert.equal(seen.size,m.tiles.filter(v=>v===FLOOR).length,'disconnected '+s.n);
 for(const [x,y] of [...MAZE.powerSpots,[MAZE.bonus.x,MAZE.bonus.y],[MAZE.exit.x,MAZE.exit.y]])assert.ok(seen.has(y*m.W+x));
 for(const k of seen){const x=k%m.W,y=Math.floor(k/m.W);const deg=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>m.get(x+dx,y+dy)===FLOOR).length;assert.ok(deg>=2);}
 return m;
}
test('48 initial mazes unchanged; 540+ seeded mazes fully traversable, no dead ends, safe spots and capped pacing',()=>{
 const unique=new Set();
 for(const n of [...Array.from({length:540},(_,i)=>i+1),1000,10000,777777,Number.MAX_SAFE_INTEGER-2]){
  const s=levelSpec(n),m=check(s);if(n<=AUTHORED_COUNT)assert.equal(s.world,WORLDS[Math.floor((n-1)/6)]);
  else unique.add(m.toText());
  assert.deepEqual(m.tiles,new Maze(s.world.seed,s.world.open).tiles);
  assert.ok(s.enemy<s.player);
 }
 assert.ok(unique.size>400);
});
test('actual Maze completion and checkpoint are endless; coins are awarded and can be doubled once',()=>{
 const econ=new Economy(economyState(),no);let cp;
 const g=new Game({save:{economy:econ,setCheckpoint:c=>cp=c,setHiScore:no,levelDone:no},audio:stub(),input:{dir:-1},render:stub(),ui:stub()});
 g.startRun(48);assert.equal(g.levelNo,48);
 // Reachability has been verified independently above: collect every accessible leaf
 // through the real scoring/eating routine and complete via the real stage-end path.
 for(let i=0;i<g.leaves.length;i++)if(g.leaves[i]===1)g._eatAt(i%g.maze.W,Math.floor(i/g.maze.W));
 assert.equal(g.leavesLeft,0);g._finishLevel();assert.equal(cp.level,49);
 const coins=econ.coins;assert.ok(coins>0);assert.ok(g.doubleStageScore());assert.equal(econ.coins,coins*2);assert.equal(g.doubleStageScore(),false);
 g.nextLevel();assert.equal(g.levelNo,49);assert.ok(g.leavesLeft>0);
});
