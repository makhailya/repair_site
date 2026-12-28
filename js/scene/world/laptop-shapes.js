// Centimetre-scaled hard-surface profiles. Geometry is indexed and groups retain
// their mechanical pivots. A wall may be omitted and replaced by a perforated face.
export function outline(w,d,r,steps=6) {
  r=Math.min(w/2-.0001,d/2-.0001,Math.max(.0005,r));const p=[];
  for(const [x,z,start] of [[w/2-r,d/2-r,0],[-w/2+r,d/2-r,90],[-w/2+r,-d/2+r,180],[w/2-r,-d/2+r,270]]) {
    for(let i=0;i<=steps;i++){const a=(start+i*90/steps)*Math.PI/180;p.push([x+r*Math.cos(a),z+r*Math.sin(a)]);}
  }
  return p;
}
export function slab(T,w,d,h,r,bevel=.004,steps=6,openSides=false,openBottom=false) {
  const geo=new T.BufferGeometry(),pts=[],idx=[];bevel=Math.min(bevel,h*.48);
  const levels=[[bevel,-h/2],[bevel*.293,-h/2+bevel*.293],[0,-h/2+bevel],[0,h/2-bevel],[bevel*.293,h/2-bevel*.293],[bevel,h/2]];
  const n=4*(steps+1);
  // x-z counterclockwise projects to a DOWN-facing normal; wind walls accordingly.
  for(const [inset,y] of levels){for(const [x,z] of outline(w-2*inset,d-2*inset,Math.max(.001,r-inset),steps))pts.push(x,y,z);}
  for(let l=0;l<levels.length-1;l++)for(let i=0;i<n;i++) {
    if(openSides&&l===2&&(i===2*(steps+1)-1||i===n-1))continue;
    const a=l*n+i,b=l*n+(i+1)%n,c=b+n,e=a+n;idx.push(a,e,b,b,e,c);
  }
  for(const [l,sign] of [[0,-1],[levels.length-1,1]]){
    if(openBottom&&sign<0)continue;
    const c=pts.length/3, y=levels[l][1];pts.push(0,y,0);
    // Duplicate perimeter so bevel normals never smear over the deck/cover.
    for(let i=0;i<n;i++)pts.push(...pts.slice((l*n+i)*3,(l*n+i)*3+3));
    for(let i=0;i<n;i++){const a=c+1+i,b=c+1+(i+1)%n;if(sign<0)idx.push(c,a,b);else idx.push(c,b,a);}
  }
  const uv=[];for(let i=0;i<pts.length;i+=3)uv.push(pts[i]/w+.5,pts[i+2]/d+.5);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
export function capPlane(T,w,h,r=0.005) {
  const p=outline(w,h,r,8);const xyz=[0,0,0],uv=[.5,.5],ix=[];
  for(const [x,y] of p){xyz.push(x,y,0);uv.push(x/w+.5,y/h+.5);}
  for(let i=0;i<p.length;i++)ix.push(0,1+i,1+(i+1)%p.length);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function canvasMap(T,w,h,paint,colour=true) {
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace;map.anisotropy=4;return map;
}
export function displayArt(T,variant,{compact=false}={}) {
  // Parametric light study: three nested sheets of anodised foil. Extend the
  // strips far beyond the display so neither end can look like a clipped tile.
  const pal={
    graphite:{base:'#071325',shadow:'#0e2339',metal:[133,186,225],rim:[230,245,251]},
    titanium:{base:'#0d1b25',shadow:'#293c45',metal:[182,194,194],rim:[249,238,215]},
    midnight:{base:'#050b1b',shadow:'#10234a',metal:[73,134,233],rim:[149,235,255]},
    'titanium-midnight':{base:'#080e20',shadow:'#172b45',metal:[127,174,225],rim:[221,242,250]}
  }[variant];
  const rgb=(a)=>'rgb('+a.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join(',')+')';
  return canvasMap(T,compact?768:1024,compact?480:640,(c,W,H)=>{
    const glow=c.createRadialGradient(W*.81,H*.22,0,W*.68,H*.36,W*.88);glow.addColorStop(0,pal.shadow);glow.addColorStop(1,pal.base);c.fillStyle=glow;c.fillRect(0,0,W,H);
    // Each strip independently twists. Its bright rolled upper edge is a
    // continuous silhouette, not an emissive line pasted on top of a gradient.
    const draw=(mid,phase,scale,gain)=>{
      const Y=(x,v)=>{const t=x/W;
        const arc=mid+.143*Math.cos(t*7.9+phase)-.39*t+.055*Math.sin(t*3.1+phase);
        const sweep=(.096+.26*(.5+.5*Math.cos(t*5.25+phase+v*.78)))*scale;
        return H*(arc+v*sweep+.032*Math.sin(Math.PI*v)*Math.sin(t*7+phase));};
      const bands=compact?44:82,seg=compact?64:108,X=i=>-48+(W+96)*i/seg;
      for(let j=bands-1;j>=0;j--){const v=j/bands,vl=(j+1.25)/bands;
        const val=(.38+.96*Math.exp(-Math.pow((v-.15)/.19,2))+.22*Math.pow(v,3))*gain;
        const mix=Math.exp(-Math.pow((v-.04)/.065,2))*.72;
        const base=pal.metal.map((n,k)=>n*(1-mix)+pal.rim[k]*mix);
        const g=c.createLinearGradient(0,0,W,0);
        [[0,.40],[.19,.67],[.36,.34],[.51,.56],[.68,1.10],[.83,.89],[1,.55]].forEach(([t,f])=>g.addColorStop(t,rgb(base.map(n=>n*val*f))));
        c.fillStyle=g;c.beginPath();for(let i=0;i<=seg;i++){const x=X(i);i?c.lineTo(x,Y(x,v)):c.moveTo(x,Y(x,v));}for(let i=seg;i>=0;i--){const x=X(i);c.lineTo(x,Y(x,vl));}c.closePath();c.fill();
      }
    };
    draw(.68,.95,.90,.62);draw(.68,.09,.94,.89);draw(.635,-.60,1.16,1.18);
  });
}
export function disposeTree(root,extras=[]) {
  const geometries=new Set(),mats=new Set(),maps=new Set(extras);
  root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of (Array.isArray(o.material)?o.material:[o.material]))mats.add(m);if(o.isInstancedMesh)o.dispose();});
  for(const m of mats){for(const v of Object.values(m))if(v?.isTexture)maps.add(v);m.dispose();}for(const m of maps)m?.dispose();for(const g of geometries)g.dispose();root.removeFromParent();
}
