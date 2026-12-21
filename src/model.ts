import quest from '../quests/WC-001.json';
import snapshot from './visby.json';
export const VERSION='0.1.2';
export type View={lng:number;lat:number;zoom:number};
export type Point={qid:string;name:string;lng:number;lat:number;status:'missing'|'present'|'unknown';image?:string;source:'snapshot'|'live';date:string};
export type Round={v:1;quest:'WC-001';qv:1;stops:string[];view:View;route:number|null;radius:number;mode:'snapshot'|'live'};
export type Review={quest:'WC-001';version:1;qid:string;answer:'possible'|'photo'|'unsure';date:string;source:string;file?:string};
export const QUEST=quest;
export const PRESETS:Record<string,View>={Visby:{lng:18.2944,lat:57.6397,zoom:15.5},Stockholm:{lng:18.0686,lat:59.3293,zoom:15},SAT:{lng:18.557,lat:59.409,zoom:14.5}};
export const SAMPLE:Point[]=snapshot.features.map((f:any)=>({qid:f.properties.qid,name:f.properties.name,lng:f.geometry.coordinates[0],lat:f.geometry.coordinates[1],status:'missing',source:'snapshot',date:snapshot.snapshotDate}));
export const validQ=(q:unknown):q is string=>typeof q==='string'&&/^Q[1-9]\d{0,14}$/.test(q);
export const initialRound=():Round=>({v:1,quest:'WC-001',qv:1,stops:[],view:{...PRESETS.Visby},route:166847,radius:250,mode:'snapshot'});
export function parseRound(s:string):Round{
 const x=JSON.parse(s); if(!x||x.v!==1||x.quest!=='WC-001'||x.qv!==1||!Array.isArray(x.stops)||x.stops.length>30||!x.stops.every(validQ)||new Set(x.stops).size!==x.stops.length)throw Error('Okänt eller ogiltigt uppdragsformat.');
 const view=x.view;if(!view||![view.lng,view.lat,view.zoom].every(Number.isFinite)||Math.abs(view.lng)>180||Math.abs(view.lat)>85||view.zoom<2||view.zoom>19)throw Error('Ogiltigt kartutsnitt.');
 if(!(x.route===null||Number.isSafeInteger(x.route)&&x.route>0)||![250,500,1000,2000].includes(x.radius)||!['snapshot','live'].includes(x.mode))throw Error('Ogiltiga sökinställningar.');
 if(x.mode==='snapshot'&&(x.route!==166847||x.radius!==250))throw Error('Ogiltiga inställningar för sparat exempel.');
 return {v:1,quest:'WC-001',qv:1,stops:[...x.stops],view:{lng:view.lng,lat:view.lat,zoom:view.zoom},route:x.route,radius:x.radius,mode:x.mode};
}
export function encodeRound(r:Round):string{
 return encodeURIComponent(JSON.stringify(parseRound(JSON.stringify({...r,view:{lng:+r.view.lng.toFixed(5),lat:+r.view.lat.toFixed(5),zoom:+r.view.zoom.toFixed(2)}}))));
}
export function decodeRound(hash:string):Round{return parseRound(decodeURIComponent(hash.replace(/^#round=/,'')))}
export function shareUrl(r:Round,base:string){return base.split('#')[0]+'#round='+encodeRound(r)}
export function moveStop(a:string[],index:number,delta:number){const b=[...a],j=index+delta;if(index>=0&&j>=0&&index<b.length&&j<b.length){[b[index],b[j]]=[b[j],b[index]]}return b}
export function distance(a:{lng:number;lat:number},b:{lng:number;lat:number}){const rad=Math.PI/180;const h=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lng-a.lng)*rad/2)**2;return 6371000*2*Math.asin(Math.min(1,Math.sqrt(h)))}
// A field task is eligible only when Wikidata reports missing P18 and no local review exists.
export function fieldTasks(points:Point[],reviews:Record<string,Review>,center:{lng:number;lat:number},onlyOpen=false):Point[]{
 const eligible=(p:Point)=>p.status==='missing'&&!reviews[p.qid];
 return points.filter(p=>!onlyOpen||eligible(p)).slice().sort((a,b)=>Number(eligible(b))-Number(eligible(a))||distance(center,a)-distance(center,b)||a.qid.localeCompare(b.qid));
}
export function searchCenter(v:View):View{
 return {...v,lng:Number(v.lng.toFixed(3)),lat:Number(v.lat.toFixed(3))};
}
export function readLocal<T>(key:string,fallback:T):T{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
export function saveLocal(key:string,data:unknown){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}}
