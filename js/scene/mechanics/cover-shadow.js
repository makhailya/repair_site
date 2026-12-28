import {canvasMap} from '../world/laptop-shapes.js';
import {interval} from './assembly-timeline.js';
export function createCoverShadow(T,root){
 const map=canvasMap(T,128,128,(c,w,h)=>{const grad=c.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);grad.addColorStop(0,'rgba(0,0,0,.8)');grad.addColorStop(.7,'rgba(0,0,0,.48)');grad.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=grad;c.fillRect(0,0,w,h);});
 const shadow=new T.Mesh(new T.PlaneGeometry(3.12,2.0),new T.MeshBasicMaterial({map,transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide}));shadow.rotation.x=Math.PI/2;shadow.position.y=.050;shadow.visible=false;root.add(shadow);shadow.name='D-cover soft contact shadow';
 return {setProgress(p){shadow.visible=p>.30&&p<.37;shadow.material.opacity=(1-interval(p,.302,.37))*.55;},dispose(){shadow.removeFromParent();shadow.geometry.dispose();shadow.material.dispose();map.dispose();}};
}
