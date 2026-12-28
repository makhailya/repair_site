import {canvasMap} from './laptop-shapes.js';
// An original stylized FR4 outline with blower cutout and small I/O wings.
export const BOARD=[[-1.535,-.865],[-1.235,-.865],[-1.235,-.21],[-.48,-.21],[-.48,-.885],[1.505,-.885],[1.535,-.83],[1.535,.242],[1.23,.292],[-1.48,.292],[-1.535,.21]];
// Selected service-diagram trace bundles are painted into the mask and
// exported as exactly the same world-coordinate centre lines for overlays.
export const SELECTED_TRACES=[
 [[-.39,-.54],[-.35,-.49],[-.35,-.24],[-.30,-.19],[-.05,-.19],[.04,-.10],[.04,.04]],
 [[-.34,-.53],[-.30,-.48],[-.30,-.245],[-.255,-.205],[-.035,-.205],[.055,-.115],[.055,.046]],
 [[.25,-.68],[.17,-.68],[.135,-.64],[.135,-.30],[.18,-.255],[.26,-.255]],
 [[.25,-.59],[.186,-.59],[.155,-.56],[.155,-.327],[.208,-.275],[.26,-.275]],
 [[.37,-.185],[.60,-.185],[.68,-.105],[1.08,-.105],[1.16,-.025],[1.16,.025]],
 [[.37,-.172],[.59,-.172],[.666,-.091],[1.065,-.091],[1.143,-.015],[1.143,.025]],
 [[-.98,.057],[-.98,.14],[-.90,.22],[-.465,.22],[-.402,.157]],
 [[-.98,.084],[-.996,.149],[-.911,.238],[-.467,.238],[-.383,.157]]
];
export const BOARD_Y=.126;
export function boardShape(T,points=BOARD,holes=[]){
 const p=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z)));for(const [x,z,r=.026] of holes){const h=new T.Path();h.absarc(x,z,r,0,Math.PI*2,true);p.holes.push(h);}
 const g=new T.ExtrudeGeometry(p,{depth:.012,bevelEnabled:false,curveSegments:12});g.rotateX(Math.PI/2);return g;
}
export function seeded(seed=73912){return()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296}}
export function boardArtwork(T,id){
 return canvasMap(T,1536,768,(c,W,H)=>{
  const X=x=>(x+1.55)/3.1*W,Z=z=>(.30-z)/1.20*H;
  const rand=seeded(5002);c.save();c.beginPath();BOARD.forEach(([x,z],i)=>i?c.lineTo(X(x),Z(z)):c.moveTo(X(x),Z(z)));c.closePath();c.clip();
  const blue=id==='deepblue';c.fillStyle=blue?'#194463':'#363d40';c.fillRect(0,0,W,H);
  // Fine solder-mask shading and eighteen differential-style trace bundles.
  for(let n=0;n<28;n++){const x=-1.52+rand()*2.9,z=-.85+rand()*1.08;const len=.14+rand()*.32;
   for(let j=0;j<4+Math.floor(rand()*4);j++){const dx=j*.009,dy=j*.009;c.strokeStyle=blue?'rgba(108,158,174,.52)':'rgba(148,162,143,.41)';c.lineWidth=1.6;
    c.beginPath();c.moveTo(X(x+dx),Z(z));c.lineTo(X(x+dx),Z(z+.045+dy));c.lineTo(X(x+dx+len*.25),Z(z+.045+dy+len*.25));c.lineTo(X(x+dx+len),Z(z+.045+dy+len*.25));c.stroke();
    c.fillStyle=blue?'#668c8d':'#7b8276';c.beginPath();c.arc(X(x+dx+len),Z(z+.045+dy+len*.25),2.3,0,Math.PI*2);c.fill();}
  }
  for(let i=0;i<1800;i++){const x=rand()*W,y=rand()*H;c.fillStyle=rand()<.5?'rgba(188,203,185,.07)':'rgba(0,0,0,.12)';c.fillRect(x,y,1+rand()*2,1.3);}
  c.strokeStyle=blue?'#6599a2':'#758c76';c.lineWidth=2.1;
  for(const trace of SELECTED_TRACES){c.beginPath();trace.forEach(([x,z],i)=>i?c.lineTo(X(x),Z(z)):c.moveTo(X(x),Z(z)));c.stroke();for(const [x,z] of [trace[0],trace.at(-1)]){c.beginPath();c.arc(X(x),Z(z),3.7,0,Math.PI*2);c.fillStyle='#a5a58b';c.fill();}}
  // Local solder-mask value and baked *contact* penumbrae, only for the
  // permanently soldered hardware. Removable modules never leave ghost AO.
  const tone=c.createLinearGradient(0,H,W,0);tone.addColorStop(0,'rgba(2,10,19,.17)');tone.addColorStop(.55,'rgba(11,31,42,.02)');tone.addColorStop(1,'rgba(61,98,109,.075)');c.fillStyle=tone;c.fillRect(0,0,W,H);
  const fixed=[[-.94,.07],[-.68,.06],[.20,-.73],[.20,-.48],[1.25,-.15],[-1.36,-.26],...Array.from({length:7},(_,i)=>[.067,-.827+i*.069])];
  for(const [x,z] of fixed){const xx=X(x),yy=Z(z);c.save();c.translate(xx+1,yy+1);c.scale(1,.79);const g=c.createRadialGradient(0,0,10,0,0,38);g.addColorStop(0,'rgba(3,10,12,.42)');g.addColorStop(.62,'rgba(5,12,16,.22)');g.addColorStop(1,'rgba(5,12,16,0)');c.fillStyle=g;c.fillRect(-39,-39,78,78);c.restore();}
  // Copper pads, test points and component outlines are deliberately diagrammatic.
  const markers=[[-.42,-.57,'U01'],[.46,-.81,'JMEM'],[.64,.21,'JSSD'],[-.26,.17,'JWLAN'],[-1.49,-.42,'JIO1'],[1.28,-.48,'JIO2'],[-.11,.25,'JBAT'],[.26,-.32,'TP 04'],[1.02,-.75,'TP 08']];
  c.strokeStyle='rgba(218,228,218,.58)';c.fillStyle='#b8c5bd';c.font='500 13px monospace';
  for(const [x,z,label] of markers){const xx=X(x),yy=Z(z);c.strokeRect(xx,yy,40,17);c.save();c.translate(xx+20,yy-5);c.rotate(Math.PI);c.textAlign='center';c.fillText(label,0,0);c.restore();}
  c.font='600 18px monospace';c.save();c.translate(X(.25),Z(.265));c.rotate(Math.PI);c.textAlign='center';c.fillText('TP-14  /  MAINBOARD  REV 01',0,0);c.restore();c.save();c.translate(X(.76),Z(-.85));c.rotate(Math.PI);c.font='12px monospace';c.textAlign='center';c.fillText('MODEL STUDY  •  SERVICE SERIES',0,0);c.restore();c.restore();
 });
}

// A single, linear-data texture carries mask relief in red and roughness in
// green. Woven laminate is deliberately lower contrast than plated traces;
// neither pass changes a mesh, its bounds or the position of a solder joint.
export function boardFinish(T) {
 return canvasMap(T,768,384,(c,W,H)=>{
  const X=x=>(x+1.55)/3.1*W,Z=z=>(.30-z)/1.20*H;
  c.fillStyle='rgb(120,196,128)';c.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=4){c.fillStyle=y%8?'rgb(122,194,128)':'rgb(117,199,128)';c.fillRect(0,y,W,1);}
  for(let x=0;x<W;x+=5){c.fillStyle='rgba(137,201,128,.38)';c.fillRect(x,0,1,H);}
  c.strokeStyle='rgb(173,146,128)';c.fillStyle='rgb(187,112,128)';c.lineWidth=1.5;
  for(const path of SELECTED_TRACES){c.beginPath();path.forEach(([x,z],i)=>i?c.lineTo(X(x),Z(z)):c.moveTo(X(x),Z(z)));c.stroke();for(const [x,z] of [path[0],path.at(-1)]){c.beginPath();c.arc(X(x),Z(z),2.1,0,Math.PI*2);c.fill();}}
 },false);
}
