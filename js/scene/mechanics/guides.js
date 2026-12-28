import {PATHS} from './assembly-timeline.js';
export function createGuides(T,root,assembly){
 const g=new T.Group();g.name='mechanical path guides';root.add(g);const material=new T.LineBasicMaterial({color:'#53cfff',transparent:true,opacity:.65,depthTest:false});
 for(const [id,path] of Object.entries(PATHS)){const state=assembly.getComponentState(id);if(!state)continue;const origin=new T.Vector3(...state.originalPosition);const points=path.map(([,p])=>new T.Vector3(...p).add(origin));const l=new T.Line(new T.BufferGeometry().setFromPoints(points),material);l.name=id+' path';l.renderOrder=10;g.add(l);}
 g.visible=false;
 return {setVisible:v=>g.visible=!!v,dispose(){g.removeFromParent();g.traverse(o=>o.geometry?.dispose());material.dispose();}};
}
