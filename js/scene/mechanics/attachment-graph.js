/** Semantic attachment hierarchy separate from Three scene graph. */
export const ATTACHMENTS=Object.freeze({
 bottom:[],battery:['bottom','batteryConnector','batteryScrews'],
 'ram-1':['bottom','ramLatch-1-left','ramLatch-1-right'],
 'ram-2':['bottom','ramLatch-2-left','ramLatch-2-right'],
 ssd:['bottom','ssd-screw'],wifi:['bottom','wifiAntennas','wifiScrew'],
 cooling:['bottom','coolingConnector','coolingScrews'],heatpipe:['cooling'],
 fan:['bottom','coolingConnector'],motherboard:['bottom','battery','ram-1','ram-2','ssd','wifi','cooling','fan','boardScrews','remainingCables'],
 cpu:['motherboard'],ports:['motherboard'],ram:['motherboard']
});
export const DEPENDENTS=['cpu','ports','ram'];
