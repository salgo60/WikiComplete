import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialRound,encodeRound,decodeRound,moveStop,parseRound,SAMPLE,shareUrl,distance,QUEST,fieldTasks,searchCenter,type Review,type Point} from '../src/model';
import {readFileSync} from 'node:fs';
test('exactly three fixture points and correct saved radius',()=>{assert.equal(SAMPLE.length,3);assert.deepEqual(SAMPLE.map(x=>x.qid),['Q10570878','Q30315936','Q30316085']);assert.equal(initialRound().radius,250);assert.equal(QUEST.radiusMeters,500)});
test('share round retains order and explicit settings only',()=>{const r={...initialRound(),stops:SAMPLE.map(x=>x.qid),gps:[1,2],note:'private',review:{secret:'x'}};const decoded=decodeRound('#round='+encodeRound(r));assert.deepEqual(decoded.stops,r.stops);assert.equal(decoded.route,166847);assert.deepEqual(decoded.view,r.view);assert.equal('gps' in decoded,false);assert.equal('review' in decoded,false);assert.equal('note' in decoded,false);assert.ok(shareUrl(r,'https://example.org/#old').startsWith('https://example.org/#round='))});
test('reversed and reordered rounds',()=>{const stops=SAMPLE.map(x=>x.qid);assert.deepEqual(moveStop(stops,0,1),[stops[1],stops[0],stops[2]]);assert.deepEqual(moveStop(stops,0,-1),stops);assert.deepEqual(decodeRound(encodeRound({...initialRound(),stops:[...stops].reverse()})).stops,[...stops].reverse())});
test('reject invalid and unknown data',()=>{for(const bad of [{v:2},{stops:['Q1','Q1']},{stops:['javascript:bad']},{view:{lng:200,lat:0,zoom:15}},{radius:500},{qv:2}])assert.throws(()=>parseRound(JSON.stringify({...initialRound(),...bad})));assert.throws(()=>decodeRound('#round=broken'))});
test('fixture mirror equals repository fixture',()=>{assert.deepEqual(JSON.parse(readFileSync('src/visby.json','utf8')),JSON.parse(readFileSync('examples/visby.geojson','utf8')))});
test('distance is in meters',()=>{assert.equal(distance(SAMPLE[0],SAMPLE[0]),0);assert.ok(distance(SAMPLE[0],SAMPLE[1])>50)});

test('field queue puts nearest eligible unreviewed task first and preserves source array',()=>{
 const points=[...SAMPLE].reverse();
 const center=SAMPLE[0];const ordered=fieldTasks(points,{},center,true);
 assert.equal(ordered[0].qid,center.qid);assert.deepEqual(points,[...SAMPLE].reverse());
});
test('reviewed, present and unknown candidates are not open tasks',()=>{
 const reviewed:Review={quest:'WC-001',version:1,qid:SAMPLE[0].qid,answer:'unsure',date:'2026-12-21',source:'https://www.wikidata.org/wiki/'+SAMPLE[0].qid};
 const points:Point[]=[SAMPLE[0],{...SAMPLE[1],status:'present'},{...SAMPLE[2],status:'unknown'}];
 assert.equal(fieldTasks(points,{[reviewed.qid]:reviewed},SAMPLE[0],true).length,0);
 assert.equal(fieldTasks(points,{[reviewed.qid]:reviewed},SAMPLE[0],false).length,3);
});
test('unreviewed missing P18 precedes other candidates, even when farther away',()=>{
 const reviewed:Review={quest:'WC-001',version:1,qid:SAMPLE[0].qid,answer:'photo',date:'2026-12-21',source:'https://www.wikidata.org/wiki/'+SAMPLE[0].qid};
 assert.notEqual(fieldTasks(SAMPLE,{[reviewed.qid]:reviewed},SAMPLE[0])[0].qid,SAMPLE[0].qid);
});
test('search center is rounded to three decimals without mutating actual local position',()=>{
 const view={lng:18.06863,lat:59.32934,zoom:15};
 assert.deepEqual(searchCenter(view),{lng:18.069,lat:59.329,zoom:15});
 assert.equal(view.lng,18.06863);
});
