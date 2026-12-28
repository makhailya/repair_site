import {interval} from './assembly-timeline.js';
export function screwPhase(p,i){return interval(p,.202+i*.006,.253+i*.006);}
export function createScrewMotion(T,model){
 const group=model.parts.screws,meshes=group.children.filter(o=>o.isInstancedMesh);
 const originals=meshes.map(mesh=>Array.from({length:mesh.count},(_,i)=>{const a=new T.Matrix4();mesh.getMatrixAt(i,a);return a;}));
 const pivot=new T.Vector3(),a=new T.Matrix4(),b=new T.Matrix4(),rot=new T.Matrix4(),temp=new T.Matrix4(),axis=new T.Vector3(0,1,0);
 const states={},phases=new Array(8).fill(-1),matrix=new T.Matrix4();
 function setProgress(p,cover){
  model.screwMounts.forEach((s,i)=>{
   const t=screwPhase(p,i), lift=.021*t,angle=t*Math.PI*4;
   if(phases[i]!==t){phases[i]=t;pivot.fromArray(s.position);a.makeTranslation(-pivot.x,-pivot.y,-pivot.z);b.makeTranslation(pivot.x,pivot.y-lift,pivot.z);rot.makeRotationAxis(axis,angle);
   temp.copy(b).multiply(rot).multiply(a);
   meshes.forEach((m,j)=>{const indices=m.count===model.screwMounts.length?[i]:[i*2,i*2+1];for(const k of indices){m.setMatrixAt(k,matrix.multiplyMatrices(temp,originals[j][k]));}});for(const m of meshes)m.instanceMatrix.needsUpdate=true;}
   states['screw-'+s.id]={id:'screw-'+s.id,parent:'D-cover / captive bank',originalPosition:[...s.position],originalQuaternion:[0,0,0,1],originalScale:[1,1,1],pivot:[...s.position],direction:[...s.extraction],dependencies:[],interval:[.202+i*.006,.253+i*.006],profile:'smoothstep axial thread',seatDepth:s.seatDepth,position:[s.position[0]+cover[0],s.position[1]+cover[1]-lift,s.position[2]+cover[2]],angle,phase:t,captive:true};
  });
  for(const m of meshes)if(!m.boundingSphere)m.computeBoundingSphere();
 }
 return {setProgress,states};
}
