import {useEffect,useRef,useState} from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {type Point,type View} from './model';
export function MapPanel({points,stops,view,target,onView,onSelect}:{points:Point[];stops:string[];view:View;target:{view:View;nonce:number};onView:(v:View)=>void;onSelect:(q:string)=>void}){
 const host=useRef<HTMLDivElement>(null),map=useRef<maplibregl.Map|null>(null),markers=useRef<maplibregl.Marker[]>([]),callback=useRef(onView);callback.current=onView;
 const [error,setError]=useState(false),[tileError,setTileError]=useState(false),[ready,setReady]=useState(false);
 useEffect(()=>{if(!host.current)return;try{
 const m=new maplibregl.Map({container:host.current,center:[view.lng,view.lat],zoom:view.zoom,maxZoom:19,minZoom:2,dragRotate:false,pitchWithRotate:false,style:{version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'}},layers:[{id:'osm',type:'raster',source:'osm'}]}});
 map.current=m;m.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');m.on('moveend',()=>{const c=m.getCenter();callback.current({lng:c.lng,lat:c.lat,zoom:m.getZoom()})});m.on('error',()=>setTileError(true));setReady(true);
 return()=>{markers.current.forEach(x=>x.remove());m.remove();map.current=null};
 }catch{setError(true)}},[]);
 useEffect(()=>{if(map.current){map.current.jumpTo({center:[target.view.lng,target.view.lat],zoom:target.view.zoom})}},[target.nonce]);
 useEffect(()=>{if(!map.current)return;markers.current.forEach(x=>x.remove());markers.current=points.map(p=>{const e=document.createElement('button');const n=stops.indexOf(p.qid);e.className='pin '+p.status+(n>=0?' chosen':'');e.type='button';e.textContent=n>=0?String(n+1):p.status==='present'?'✓':p.status==='unknown'?'?':'+';e.title=p.name;e.setAttribute('aria-label',p.name+(n>=0?', stopp '+(n+1):''));e.onclick=()=>onSelect(p.qid);return new maplibregl.Marker({element:e}).setLngLat([p.lng,p.lat]).addTo(map.current!)});return()=>{markers.current.forEach(x=>x.remove());markers.current=[]}},[points,stops,ready,onSelect]);
 return <div className="map-wrap"><div className="map" ref={host}/>{error&&<div className="map-error">Kartan kan inte visas på enheten. Använd listan nedan.</div>}{tileError&&!error&&<div className="tile-error">Kartbakgrund kunde inte laddas. Listan fungerar ändå.</div>}<div className="map-legend"><span className="dot red"/> Saknar P18 <span className="dot green"/> Har P18 <span className="dot grey"/> Okänt</div></div>
}
