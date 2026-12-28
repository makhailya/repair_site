export const STAGES=Object.freeze(['Знакомство','Подготовка','Винты','Нижняя крышка','Внутреннее устройство','Аккумулятор','Память и накопители','Охлаждение','Материнская плата','Разобранный ноутбук']);
export const clampProgress=p=>Number.isFinite(p)?Math.min(1,Math.max(0,p)):0;
export const ease=t=>{t=clampProgress(t);return t*t*(3-2*t)};
export const interval=(p,a,b)=>ease((p-a)/(b-a));
export const stageFor=p=>Math.min(9,Math.floor(clampProgress(p)*10));
// Absolute paths: each waypoint is an offset in the original laptop's axes.
export function pathAt(p,points){
 if(p<=points[0][0])return [...points[0][1]];
 for(let i=1;i<points.length;i++){const [end,b]=points[i], [start,a]=points[i-1];if(p<=end){const t=interval(p,start,end);return a.map((v,j)=>v+(b[j]-v)*t);}}
 return [...points.at(-1)[1]];
}
const z=[0,0,0];
export const PATHS=Object.freeze({
 bottom:[[.30,z],[.325,[0,-.15,0]],[.35,[0,-.65,0]],[.40,[-1.52,-.76,3.38]]],
 battery:[[.54,z],[.565,[0,-.35,0]],[.60,[0,-.78,1.18]]],
 'ram-1':[[.615,z],[.637,[0,-.16,.06]],[.66,[.65,-.69,-.35]],[.70,[.85,-.90,-.90]]],
 'ram-2':[[.628,z],[.65,[0,-.18,.06]],[.675,[1.03,-.52,.05]],[.70,[1.35,-.84,.12]]],
 ssd:[[.646,z],[.665,[0,-.14,0]],[.68,[-.12,-.33,0]],[.70,[1.55,-.70,.57]]],
 wifi:[[.663,z],[.678,[0,-.13,0]],[.69,[.12,-.38,0]],[.70,[-1.40,-.75,.65]]],
 cooling:[[.735,z],[.766,[0,-.28,0]],[.8,[-.18,-.78,-1.14]]],
 heatpipe:[[.735,z],[.766,[0,-.28,0]],[.8,[-.18,-.78,-1.14]]],
 fan:[[.762,z],[.782,[0,-.26,0]],[.8,[-1.45,-.58,-.38]]],
 motherboard:[[.845,z],[.86,[0,0,.035]],[.88,[0,-.29,.035]],[.90,[0,-.56,.035]]],
});
export function motionFor(id,p,finalOffset){
 const points=PATHS[id];if(!points)return [0,0,0];const last=points.at(-1);
 if(!finalOffset)return pathAt(p,points);
 // Park the cover behind the battery until the final shot; lift it into
 // a clear plane before the lateral move, then settle without crossing the pack.
 if(id==='ram-1')return pathAt(p,[...points,[.90,last[1]],[.938,[last[1][0],finalOffset[1],last[1][2]]],[1,finalOffset]]);
 if(id==='bottom'){const lift=Math.min(-2.84,finalOffset[1]);return pathAt(p,[...points,[.90,last[1]],[.938,[last[1][0],lift,last[1][2]]],[.975,[finalOffset[0],lift,finalOffset[2]]],[1,finalOffset]]);}
 return pathAt(p,[...points,[.90,last[1]],[1,finalOffset]]);
}
