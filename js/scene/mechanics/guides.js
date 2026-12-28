import {canvasMap} from '../world/laptop-shapes.js';
import {PATHS,interval} from './assembly-timeline.js';
export function createGuides(T,root,assembly){
 const g=new T.Group();g.name='mechanical path guides';root.add(g);const material=new T.LineBasicMaterial({color:'#53cfff',transparent:true,opacity:.65,depthTest:false});
 for(const [id,path] of Object.entries(PATHS)){const state=assembly.getComponentState(id);if(!state)continue;const origin=new T.Vector3(...state.originalPosition);const points=path.map(([,p])=>new T.Vector3(...p).add(origin));const l=new T.Line(new T.BufferGeometry().setFromPoints(points),material);l.name=id+' path';l.renderOrder=10;g.add(l);}
 g.visible=false;
 const shadowMap=canvasMap(T,128,128,(c,w,h)=>{const grad=c.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);grad.addColorStop(0,'rgba(0,0,0,.8)');grad.addColorStop(.7,'rgba(0,0,0,.48)');grad.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=grad;c.fillRect(0,0,w,h);});
 const shadow=new T.Mesh(new T.PlaneGeometry(3.12,2.0),new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide}));shadow.rotation.x=Math.PI/2;shadow.position.y=.050;shadow.visible=false;root.add(shadow);shadow.name='D-cover soft contact shadow';
 return {setVisible:v=>g.visible=!!v,setCoverShadow(p){shadow.visible=p>.30&&p<.37;shadow.material.opacity=(1-interval(p,.302,.37))*.55;},dispose(){g.removeFromParent();g.traverse(o=>o.geometry?.dispose());material.dispose();shadow.removeFromParent();shadow.geometry.dispose();shadow.material.dispose();shadowMap.dispose();}};
}
