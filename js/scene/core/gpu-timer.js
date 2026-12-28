/** Non-blocking GPU queries; never use wall-clock submission time as GPU time. */
export class GpuTimer {
  constructor(renderer) { this.gl=renderer.getContext();this.ext=this.gl.getExtension('EXT_disjoint_timer_query_webgl2');this.pending=[];this.samples=[];this.active=null;this.frame=0; }
  begin() { if(!this.ext||this.active||this.pending.length>4||this.frame++%5!==0)return;const gl=this.gl;this.active=gl.createQuery();if(this.active)gl.beginQuery(this.ext.TIME_ELAPSED_EXT,this.active); }
  end() { if(!this.active)return;this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);this.pending.push(this.active);this.active=null; }
  poll() { if(!this.ext)return;const gl=this.gl;const disjoint=gl.getParameter(this.ext.GPU_DISJOINT_EXT);this.pending=this.pending.filter(q=>{if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)&&!disjoint)return true;if(!disjoint){const n=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;if(Number.isFinite(n))this.samples.push(n);if(this.samples.length>60)this.samples.shift();}gl.deleteQuery(q);return false;});if(disjoint)this.samples=[]; }
  getStats(){const a=[...this.samples].sort((a,b)=>a-b);return {available:Boolean(this.ext),count:a.length,median:a.length?a[Math.floor(a.length/2)]:null,p95:a.length?a[Math.ceil(a.length*.95)-1]:null};}
  reset(){this.samples=[];}
  dispose(){if(this.active){try{this.end();}catch{}this.active=null;}for(const q of this.pending)this.gl.deleteQuery(q);this.pending=[];this.samples=[];}
}
