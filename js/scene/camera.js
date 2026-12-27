/** Camera poses fit both landscape and portrait. No camera state accumulated from scroll. */
const poses={
 CINEMATIC:{pos:[-4.8,3.55,5.75],target:[0,.8,-.22],fov:36},
 FRONT:{pos:[0,2.1,6.6],target:[0,.85,-.1],fov:36},
 REAR:{pos:[-3.5,2.8,-6.5],target:[0,.75,-.24],fov:36},
 SIDE:{pos:[6.5,1.65,.2],target:[0,.65,0],fov:35},
 TOP:{pos:[0,7.2,.001],target:[0,.25,0],fov:36},
 BOTTOM:{pos:[3.0,-5.9,3.6],target:[0,.1,0],fov:36},
 ORBIT:{pos:[4.9,3.55,5.8],target:[0,.75,-.1],fov:36},
 MACRO:{pos:[1.1,2.8,2.75],target:[0,.19,.05],fov:35},
 PORTS:{pos:[-3.35,.8,.42],target:[-1.56,.18,-.05],fov:43},
 EXPLODED:{pos:[4.8,4.2,5.9],target:[0,.65,-.1],fov:36},
 MOBILE:{pos:[-3.4,2.75,5.95],target:[0,.72,-.16],fov:38},
};
export function poseFor(mode,aspect=1.5){const p=poses[mode]||poses.CINEMATIC;const target=p.target;const portrait=mode==='MOBILE'&&aspect<.85;const fov=portrait?52:p.fov;const scale=Math.max(1,Math.min(portrait?1.62:2.15,(portrait ? .82 : 1.12)/Math.max(.46,aspect)));return {pos:p.pos.map((v,i)=>target[i]+(v-target[i])*scale),target:[...target],fov};}
