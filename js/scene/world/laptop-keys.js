import {slab,canvasMap} from './laptop-shapes.js';
const rows=[
  [['esc',1.22],...Array.from({length:12},(_,i)=>'F'+(i+1)),['◉',1.15]],
  ['~','1 !','2 @','3 #','4 $','5 %','6 ^','7 &','8 *','9 (','0 )','− _','= +',['delete',1.65]],
  [['tab',1.45],'Q Й','W Ц','E У','R К','T Е','Y Н','U Г','I Ш','O Щ','P З','[ Х','] Ъ',['\\',1.23]],
  [['caps',1.64],'A Ф','S Ы','D В','F А','G П','H Р','J О','K Л','L Д','; Ж',"' Э",['return',1.94]],
  [['shift',2.08],'Z Я','X Ч','C С','V М','B И','N Т','M Ь',', Б','. Ю','/ ?', ['shift',2.41]],
  ['fn','ctrl','alt',['meta',1.25],['',5.38],['meta',1.25],'alt','←','↑','→']
];
export function keyboard(T,parent,materials) {
  const keys=[];const width=2.66;
  rows.forEach((row,j)=>{const a=row.map(x=>typeof x==='string'?[x,1]:x),q=width/a.reduce((s,x)=>s+x[1],0);let x=-width/2;
    a.forEach(([label,u])=>{const kx=x+q*u*.5,kz=-.65+j*.164,kw=q*u-.016;
      if(j===5 && label==='↑'){for(const [sym,dz] of [['↑',-.037],['↓',.037]])keys.push({label:sym,x:kx,z:kz+dz,w:kw,d:.064});}
      else keys.push({label,x:kx,z:kz,w:kw,d:j===0?.116:.141});x+=q*u;});});
  const base=slab(T,1,1,1,.108,.075,3);
  // Real moulded keycaps taper toward the top, rather than tiny vertical blocks.
  const bp=base.getAttribute('position');for(let i=0;i<bp.count;i++){const y=bp.getY(i),f=1-(y+.5)*.084;bp.setXYZ(i,bp.getX(i)*f,y,bp.getZ(i)*f);}bp.needsUpdate=true;base.computeVertexNormals();const mesh=new T.InstancedMesh(base,materials.key,keys.length);mesh.name='individually sculpted keycaps';const m=new T.Matrix4(),v=new T.Vector3(),s=new T.Vector3(),r=new T.Quaternion();
  const tile=96,columns=16,R=Math.ceil(keys.length/columns);
  const texture=canvasMap(T,columns*tile,R*tile,(c)=>{c.textBaseline='middle';keys.forEach(({label},i)=>{
    const x=(i%columns)*tile,y=Math.floor(i/columns)*tile,parts=label.split(' ');
    c.font=label.length>3&&!label.includes(' ')?'600 21px sans-serif':'600 31px sans-serif';c.fillStyle='#e3e7ed';c.fillText(parts[0],x+13,y+31);
    if(parts[1]){c.font='500 19px sans-serif';c.fillStyle='#abb7c8';c.fillText(parts[1],x+54,y+64);}
  });});
  const pos=[],uv=[],ix=[];
  keys.forEach(({x,z,w,d},i)=>{
    mesh.setMatrixAt(i,m.compose(v.set(x,.173,z),r,s.set(w,.024,d)));
    const k=pos.length/3,h=.1853;const tw=Math.min(w,.183);
    const l=x-w*.5+.002,rr=l+tw-.004;pos.push(l,h,z+d*.49,rr,h,z+d*.49,rr,h,z-d*.49,l,h,z-d*.49);const u=i%columns/columns,V=1-Math.floor(i/columns)/R;
    uv.push(u,V-1/R,u+1/columns,V-1/R,u+1/columns,V,u,V);ix.push(k,k+1,k+2,k,k+2,k+3);
  });
  mesh.instanceMatrix.needsUpdate=true;parent.add(mesh);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const legends=new T.Mesh(g,new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false,opacity:.88}));legends.name='laser-etched bilingual key legends';parent.add(legends);
  return {count:keys.length,legends};
}
