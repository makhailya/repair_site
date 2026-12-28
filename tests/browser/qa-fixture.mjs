// Playwright-only source instrumentation. The static package is never changed;
// only a browser context explicitly opting in receives this response.
// Keep the original module's lexical scope so tests can inspect its single scene.
import assert from 'node:assert/strict';

const insertionPoint = ' if(restoreProgress!==null)schedule({immediate:true});';
const diagnostic = ` window.__repairCinematic={getState:()=>({progress,active,visible,loading,failure,selected,currentWorld,wantedWorld,worldProgress:secondaryByName.has(currentWorld)?worldProgress(secondaryByName.get(currentWorld)):progress,length:length(),assembly:configuredAssembly(),director:configuredDirector(),app:app?.getState()||null}),getApp:()=>app,setProgress:p=>{if(active){const top=scrollY+story.getBoundingClientRect().top;window.scrollTo({top:top-stickyTop+range()*clamp(p),behavior:'instant'});update();}},boot,setWorldProgress:(name,p)=>{const w=secondaryByName.get(name);if(!w)return;if(name==='finale')directContact=false;if(name==='coverage'&&coverageDetails)coverageDetails.open=true;const track=media.matches?w.story.querySelector('.world-visual-story'):w.story,sticky=media.matches?(w.name==='finale'?w.story.querySelector('.finale-sticky'):w.viewport):w.story.querySelector('.world-stage');const top=Number.parseFloat(getComputedStyle(sticky).top)||stickyTop||76;scrollTo({top:scrollY+track.getBoundingClientRect().top-top+Math.max(0,track.offsetHeight-sticky.offsetHeight)*clamp(p),behavior:'instant'});scheduleWorld();}};`;

export async function installCinematicQA(context, base) {
  const url = new URL('js/site-cinematic.js', base);
  assert.equal(url.hostname, '127.0.0.1', 'QA instrumentation is local-only');
  await context.route(url.href, async route => {
    const response = await route.fetch();
    assert.equal(response.status(), 200);
    const source = await response.text();
    assert.equal(source.includes('__repairCinematic'), false, 'Production module already contains the QA interface');
    assert.equal(source.split(insertionPoint).length, 2, 'Expected one QA insertion point');
    await route.fulfill({
      response,
      body: source.replace(insertionPoint, () => diagnostic + '\n' + insertionPoint),
    });
  });
}
