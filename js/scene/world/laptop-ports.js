import {outline} from './laptop-shapes.js';
// Profiles are physical openings: the body has no outer sidewall behind this
// face. The inner ceramic/plastic tongue sits behind, not on, the chamfer.
export const PORT_LAYOUT=[
  {side:-1,z:-.71,type:'DC',w:.089,h:.089},
  {side:-1,z:-.44,type:'HDMI',w:.183,h:.067},
  {side:-1,z:-.12,type:'USB-A',w:.171,h:.073},
  {side:-1,z:.19,type:'USB-C',w:.124,h:.044},
  {side:1,z:-.61,type:'USB-A',w:.171,h:.073},
  {side:1,z:-.34,type:'USB-C',w:.124,h:.044},
  {side:1,z:.17,type:'AUDIO',w:.065,h:.065}
];
function pathFrom(T,xy){const p=new T.Path();xy.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;}
function profile(type,w,h){if(type==='AUDIO'||type==='DC')return Array.from({length:24},(_,i)=>[Math.cos(i*Math.PI/12)*w*.5,Math.sin(i*Math.PI/12)*h*.5]);
  if(type==='HDMI')return [[-w/2,-h*.19],[-w*.38,-h/2],[w*.38,-h/2],[w/2,-h*.19],[w/2,h/2],[-w/2,h/2]];
  return outline(w,h,type==='USB-C'?h*.48:.009,4);
}
export function sideWalls(T,parent,mats,w,d,y,h,r,bevel) {
 // The deep wall of a sub-millimetre socket cannot see an unobstructed
 // studio environment. Bake its cavity falloff per vertex; the top lip stays
 // connected to the lit metal deck instead of reading as a painted rectangle.
 const sleeve=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const portParts=[];const half=d/2-r,hh=h/2-bevel,depth=.065;
 for(const side of [-1,1]){
  const face=new T.Shape();face.moveTo(-half,-hh);face.lineTo(half,-hh);face.lineTo(half,hh);face.lineTo(-half,hh);face.closePath();
  const wall=new T.Group();wall.position.set(side*w/2,y,0);wall.rotation.y=side*Math.PI/2;wall.name=side===1?'right machined I/O wall':'left machined I/O wall';parent.add(wall);
  for(const port of PORT_LAYOUT.filter(p=>p.side===side)){
   const u=-side*port.z,xy=profile(port.type,port.w,port.h);face.holes.push(pathFrom(T,xy.map(([x,v])=>[x+u,v]).reverse()));
   const assembly=new T.Group();assembly.position.x=u;assembly.name=port.type+' receptacle';wall.add(assembly);portParts.push(assembly);
   const p=[],indices=[],colors=[];for(let i=0;i<xy.length;i++){const [x,v]=xy[i],[xx,vv]=xy[(i+1)%xy.length],a=p.length/3;p.push(x,v,.0002,xx,vv,.0002,x*.95,v*.95,-depth,xx*.95,vv*.95,-depth);indices.push(a,a+1,a+2,a+2,a+1,a+3);
    const k=.029+.078*(.5-(v+vv)/(2*port.h));colors.push(k,k*1.03,k*1.10,k,k*1.03,k*1.10,.004,.006,.010,.004,.006,.010);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();assembly.add(new T.Mesh(g,sleeve));
   const backShape=new T.Shape(xy.map(([x,v])=>new T.Vector2(x,v)));const back=new T.Mesh(new T.ShapeGeometry(backShape),mats.void);back.position.z=-depth;assembly.add(back);
   if(port.type==='USB-A'||port.type==='USB-C'||port.type==='HDMI'){
    const tongue=new T.Mesh(new T.BoxGeometry(port.w*.8,port.h*.18,.032),port.type==='USB-A'?mats.portInsert:mats.key);tongue.position.set(0,port.type==='USB-A'?port.h*.14:0,-.025);assembly.add(tongue);
    const count=port.type==='HDMI'?10:port.type==='USB-C'?8:4;const pins=new T.InstancedMesh(new T.BoxGeometry(.004,.002,.013),mats.gold,count),mt=new T.Matrix4();for(let i=0;i<count;i++)pins.setMatrixAt(i,mt.makeTranslation((i-(count-1)/2)*(port.w*.67/count),tongue.position.y+port.h*.09+.001,-.017));assembly.add(pins);
   }else if(port.type==='DC'){const pin=new T.Mesh(new T.CylinderGeometry(.009,.009,.038,10),mats.gold);pin.rotation.x=Math.PI/2;pin.position.z=-.03;assembly.add(pin);}
  }
  wall.add(new T.Mesh(new T.ShapeGeometry(face),mats.shell));
 }
 return portParts;
}
