import {type Point, type View,validQ,searchCenter} from './model';
const WD='https://www.wikidata.org/w/api.php';
const COMMONS='https://commons.wikimedia.org/w/api.php';
export type Candidate={id:number;title:string;url:string;thumb?:string};
async function json(url:string,signal:AbortSignal){const r=await fetch(url,{signal,headers:{Accept:'application/json'}});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(j.error)throw Error(j.error.info||'API-fel');return j}
function url(base:string,p:Record<string,string>){return base+'?'+new URLSearchParams({format:'json',origin:'*',...p})}
export async function nearby(v:View,radius:number,signal:AbortSignal):Promise<Point[]>{
 const center=searchCenter(v),lat=center.lat.toFixed(3),lng=center.lng.toFixed(3),km=Math.min(2,Math.max(.25,radius/1000));
 const query=`SELECT DISTINCT ?item ?itemLabel ?location WHERE { SERVICE wikibase:around { ?item wdt:P625 ?location . bd:serviceParam wikibase:center "Point(${lng} ${lat})"^^geo:wktLiteral ; wikibase:radius "${km}" . } FILTER NOT EXISTS { ?item p:P18 ?statement . ?statement wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank) } SERVICE wikibase:label { bd:serviceParam wikibase:language "sv,en,mul" . } } LIMIT 100`;
 const j=await json('https://query.wikidata.org/sparql?'+new URLSearchParams({query,format:'json'}),signal);
 if(!Array.isArray(j.results?.bindings))throw Error('Oväntat svar från Wikidata');
 const map=new Map<string,Point>();for(const row of j.results.bindings){const qid=row.item?.value?.split('/').pop();const coord=/^Point\((-?[\d.]+) (-?[\d.]+)\)$/.exec(row.location?.value||'');if(!validQ(qid)||!coord)continue;const lng=+coord[1],lat=+coord[2];if(!Number.isFinite(lng)||!Number.isFinite(lat))continue;map.set(qid,{qid,name:row.itemLabel?.value||qid,lng,lat,status:'missing',source:'live',date:new Date().toISOString()})}return [...map.values()];
}
export async function entities(ids:string[],signal:AbortSignal):Promise<Point[]>{
 if(!ids.length)return [];
 const j=await json(url(WD,{action:'wbgetentities',ids:ids.join('|'),props:'labels|claims',languages:'sv|en|mul'}),signal);const out:Point[]=[];
 for(const qid of ids){const e=j.entities?.[qid];if(!e||e.missing!==undefined)continue;const c=e.claims?.P625?.find((x:any)=>x.rank!=='deprecated'&&x.mainsnak?.datavalue?.value?.globe?.endsWith('/Q2'))?.mainsnak?.datavalue?.value;if(!c||!Number.isFinite(c.longitude)||!Number.isFinite(c.latitude))continue;
 const images=e.claims?.P18?.filter((x:any)=>x.rank!=='deprecated')||[],image=images.find((x:any)=>x.mainsnak?.snaktype==='value')?.mainsnak?.datavalue?.value;
 out.push({qid,name:e.labels?.sv?.value||e.labels?.en?.value||e.labels?.mul?.value||qid,lng:c.longitude,lat:c.latitude,status:image?'present':images.length?'unknown':'missing',image,source:'live',date:new Date().toISOString()})}
 return out;
}
export async function commons(p:Point,radius:number,byName:boolean,signal:AbortSignal):Promise<Candidate[]>{
 const generator:Record<string,string>=byName?{generator:'search',gsrsearch:p.name,gsrnamespace:'6',gsrlimit:'20'}:{generator:'geosearch',ggscoord:`${p.lat}|${p.lng}`,ggsradius:String(Math.min(10000,radius)),ggsnamespace:'6',ggslimit:'20'};
 const j=await json(url(COMMONS,{action:'query',prop:'imageinfo',iiprop:'url|mime',iiurlwidth:'320',...generator}),signal);
 return Object.values(j.query?.pages||{}).flatMap((page:any)=>{const i=page.imageinfo?.[0];return i?.mime?.startsWith('image/')?[{id:page.pageid,title:page.title.replace(/^File:/,''),url:'https://commons.wikimedia.org/wiki/'+encodeURIComponent(page.title.replaceAll(' ','_')),thumb:i.thumburl}]:[]});
}
