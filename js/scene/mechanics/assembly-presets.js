// Final offsets are relative to the original mount, NOT accumulated transforms.
// After the X half turn local -Y reads as lift, and local +Z points away.
// Each composition is blocked independently for landscape and portrait.
const tables={
 orbital:[
  {"bottom":[-3.13,-1.06,2.65],"motherboard":[-0.01,-1.4,1.25],"battery":[2.86,-1.18,3.48],"ram-1":[1.97,-1.77,1.12],"ram-2":[1.97,-1.42,0.26],"ssd":[1.57,-1.01,-0.92],"wifi":[-1.03,-0.82,-1.53],"cooling":[0.14,-1.74,3.54],"fan":[-1.7,-1.07,-0.2]},
  {"bottom":[-0.24,-4.74,3.01],"motherboard":[0.05,-3.35,0.99],"battery":[0.08,-3.61,1.7],"ram-1":[0.24,-3.57,-1.05],"ram-2":[0.23,-2.11,-0.95],"ssd":[-0.26,-1.58,-1.78],"wifi":[-0.13,-2.21,-1.79],"cooling":[-0.45,-1.79,1.47],"fan":[-0.21,-2.42,-0.56]}
 ],
 stack:[
  {"bottom":[-0.06,-2.6,1.39],"motherboard":[-0.13,-0.86,0.79],"battery":[0.68,-1.49,2.53],"ram-1":[0.06,-1.82,0.38],"ram-2":[-0.48,-1.85,-1.03],"ssd":[-0.2,-1.43,-1.15],"wifi":[-0.72,-1.76,1.82],"cooling":[0.01,-1.67,1.38],"fan":[-0.39,-1.39,0.84]},
  {"bottom":[0.08,-4.76,2.28],"motherboard":[-0.05,-1.38,0.14],"battery":[0.19,-3.53,1.39],"ram-1":[-0.27,-3.67,0.1],"ram-2":[-0.28,-3.02,-0.09],"ssd":[-0.25,-2.4,-0.59],"wifi":[-0.64,-3.5,-0.38],"cooling":[0.2,-2.61,0.78],"fan":[-0.08,-2.22,-0.04]}
 ],
 diagonal:[
  {"bottom":[3.79,-2.15,1.77],"motherboard":[1.08,-1.15,1.28],"battery":[3.49,-1.46,0.84],"ram-1":[1.49,-1.62,0.64],"ram-2":[1.7,-1.21,0.15],"ssd":[0.63,-1.08,-0.63],"wifi":[0.49,-1.01,-0.79],"cooling":[0.3,-1.42,1.94],"fan":[-0.15,-1.21,1.3]},
  {"bottom":[0.5,-4.74,2.47],"motherboard":[0.12,-1.29,0.81],"battery":[0.58,-3.5,1.52],"ram-1":[-0.01,-3.78,0.58],"ram-2":[0.23,-2.98,0.43],"ssd":[-0.08,-2.6,-0.61],"wifi":[1.09,-1.46,-1],"cooling":[0.09,-2.53,1.1],"fan":[-0.15,-2.53,-0.44]}
 ]
};
for(const pair of Object.values(tables))for(const map of pair){
 for(let i=1;i<=8;i++)map['screw-D'+String(i).padStart(2,'0')]=[map.bottom[0],map.bottom[1]-.021,map.bottom[2]];
 map['ssd-screw']=[map.motherboard[0],map.motherboard[1]-.045,map.motherboard[2]];
 for(const offset of Object.values(map))Object.freeze(offset);Object.freeze(map);
}
export function getPreset(name='stack',mobile=false){return (Object.hasOwn(tables,name)?tables[name]:tables.stack)[mobile?1:0];}
