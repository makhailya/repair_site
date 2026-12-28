import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../js/vendor/three/three.module.js';
import {createAssemblyController} from '../js/scene/mechanics/assembly-controller.js';
import {createDirector} from '../js/scene/mechanics/director.js';
import {getPreset} from '../js/scene/mechanics/assembly-presets.js';
import {PATHS,stageFor,clampProgress} from '../js/scene/mechanics/assembly-timeline.js';
import {SERVICE_SCREWS} from '../js/scene/world/mechanical-spec.js';
import {sanitizeSettings} from '../js/scene/config.js';
function fixture(){
 const root=new T.Group(),model={group:new T.Group(),parts:{},screwMounts:SERVICE_SCREWS};
 root.add(model.group);
 const make=(key,parent)=>{const a=new T.Group();a.name=key;parent.add(a);return a;};
 for(const n of ['bottom','feet','screws','vents','display'])model.parts[n]=make(n,model.group);
 make('underside louvres',model.parts.vents);
 model.parts.display.position.set(0,.218,-.993);
 model.setLidAngle=deg=>model.parts.display.rotation.x=-deg*Math.PI/180;
 const geo=new T.BoxGeometry(.02,.003,.02),mat=new T.MeshBasicMaterial();
 for(const multiple of [1,2]){const mesh=new T.InstancedMesh(geo,mat,8*multiple);for(let i=0;i<8;i++)for(let j=0;j<multiple;j++)mesh.setMatrixAt(i*multiple+j,new T.Matrix4().makeTranslation(...SERVICE_SCREWS[i].position));model.parts.screws.add(mesh);}
 const internal={group:new T.Group(),parts:{},serviceParts:{}};
 root.add(internal.group);
 for(const id of ['battery','ram','ssd','wifi','cooling','heatpipe','fan','motherboard','cpu','ports','fasteners','cables'])internal.parts[id]=make(id,internal.group);
 for(const [id,parent] of [['ram-1','ram'],['ram-2','ram'],['ssdScrew','fasteners'],['batteryConnector','cables'],['batteryHarness','cables'],['batteryScrews','battery'],['wifiAntennas','cables'],['wifiScrew','fasteners'],['wifiSocket','motherboard'],['coolingConnector','cooling'],['coolingScrews','heatpipe'],['boardScrews','fasteners'],['remainingCables','cables'],['ramLatch-1-left','ram'],['ramLatch-1-right','ram'],['ramLatch-2-left','ram'],['ramLatch-2-right','ram']])internal.serviceParts[id]=make(id,internal.parts[parent]);
 internal.serviceParts['ram-1'].position.set(.66,.101,-.791);internal.serviceParts['ram-2'].position.set(.66,.101,-.444);
 model.setLidAngle(108);
 const ctrl=createAssemblyController(T,root,model,internal);return {ctrl,root,model,internal};
}
const finite=s=>JSON.stringify(s).includes('null')===false||Object.values(s.components).every(c=>['position','quaternion','scale'].every(k=>!c[k]||c[k].every(Number.isFinite)));
test('007 deterministic absolute mechanics: 100 full reversals, 1000 random samples, all presets',()=>{
 const {ctrl,root,model}=fixture(),opt={preset:'stack',mobile:false,lid:108};const at=(p,op=opt)=>{ctrl.setProgress(p,op);const state=ctrl.getAssemblyState();assert.ok(finite(state));return state;};
 const initial=at(0),final=at(1);
 assert.equal(root.rotation.x,Math.PI);assert.equal(Math.abs(model.parts.display.rotation.x),0);assert.notDeepEqual(initial,final);
 for(let i=0;i<100;i++){assert.deepEqual(at(i%2?.2:.8),at(i%2?.2:.8));assert.deepEqual(at(1),final);assert.deepEqual(at(0),initial);}
 let seed=1278;for(let i=0;i<1000;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;const p=(seed>>>0)/4294967296,op={...opt,preset:['stack','orbital','diagonal'][i%3],mobile:i%2===0};const first=at(p,op);at(i%2?0:1,op);assert.deepEqual(at(p,op),first);}
 for(const p of [0,.9,.1,.3,.85,.2,.49,.51,.49,1,0])at(p);
 for(let i=0;i<=10;i++){at(i/10);assert.ok(stageFor(i/10)>=0);}
 assert.ok(Object.keys(PATHS).length>=8);assert.equal(clampProgress(NaN),0);
});
test('007 screw seat, RAM mounts, attached ports and CPU return exactly',()=>{
 const {ctrl,root,internal,model}=fixture();ctrl.setProgress(0);const orig=ctrl.getAssemblyState();const matrix=new T.Matrix4(),before=[];for(const m of model.parts.screws.children)for(let i=0;i<m.count;i++){m.getMatrixAt(i,matrix);before.push(matrix.toArray());}
 ctrl.setProgress(.28);const s=ctrl.getComponentState('screw-D01');assert.ok(s.phase===1&&s.captive);assert.ok(s.position[1]<SERVICE_SCREWS[0].position[1]);ctrl.setProgress(1);assert.deepEqual(ctrl.getComponentState('ports').position,ctrl.getComponentState('motherboard').position);assert.deepEqual(ctrl.getComponentState('cpu').position,ctrl.getComponentState('motherboard').position);
 ctrl.reset();assert.deepEqual(ctrl.getAssemblyState(),orig);const after=[];for(const m of model.parts.screws.children)for(let i=0;i<m.count;i++){m.getMatrixAt(i,matrix);after.push(matrix.toArray());}assert.deepEqual(after,before);assert.equal(Math.abs(root.rotation.x),0);assert.equal(internal.serviceParts['ram-1'].position.x,.66);
});
test('008 camera deterministic, normalized quaternions 2 styles × 3 presets × 9 ratios',()=>{
 const c=new T.PerspectiveCamera(),d=createDirector(T,c);
 const shot=(p,style,preset,ratio)=>{d.apply(p,style,preset,ratio);return [...c.position.toArray(),...c.quaternion.toArray(),c.fov];};
 for(const ratio of [.38,.44,.47,.51,.85,1.14,1.42,1.6,2.13])for(const style of ['product','engineering'])for(const preset of ['stack','orbital','diagonal']){assert.notEqual(getPreset(preset,false),getPreset(preset,true));for(let i=0;i<=100;i++){const p=i/100,a=shot(p,style,preset,ratio);assert.ok(a.every(Number.isFinite));assert.ok(Math.abs(c.quaternion.length()-1)<1e-10);shot(1-p,style,preset,ratio);assert.deepEqual(shot(p,style,preset,ratio),a);}}
 assert.equal(sanitizeSettings({mechanics:true,progress:99}).progress,1);
});
