import {useEffect,useRef,useState} from 'react';
import maplibregl from 'maplibre-gl';
import L from 'leaflet';
import 'maplibre-gl/dist/maplibre-gl.css';
import 'leaflet/dist/leaflet.css';
import {type Point,type View} from './model';
const ATTR='© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>';
export function MapPanel({points,stops,view,target,onView,onSelect}:{points:Point[];stops:string[];view:View;target:{view:View;nonce:number};onView:(v:View)=>void;onSelect:(q:string)=>void}){
 const host=useRef<HTMLDivElement>(null),map=useRef<maplibregl.Map|null>(null),raster=useRef<L.Map|null>(null),markers=useRef<{remove:()=>unknown}[]>([]),callback=useRef(onView);callback.current=onView;
 const [error,setError]=useState(false),[tileError,setTileError]=useState(false),[engine,setEngine]=useState<'gl'|'raster'|null>(null);
 useEffect(()=>{if(!host.current)return;const el=host.current;
 try{
 const m=new maplibregl.Map({container:el,center:[view.lng,view.lat],zoom:view.zoom,maxZoom:19,minZoom:2,dragRotate:false,pitchWithRotate:false,style:{version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19,attribution:ATTR}},layers:[{id:'osm',type:'raster',source:'osm'}]}});
 map.current=m;m.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');m.on('moveend',()=>{const c=m.getCenter();callback.current({lng:c.lng,lat:c.lat,zoom:m.getZoom()})});m.on('error',()=>setTileError(true));setEngine('gl');
 }catch{
 // MapLibre uses WebGL. Use a standard raster map on devices without it.
 try{map.current?.remove();map.current=null;el.replaceChildren();const m=L.map(el,{center:[view.lat,view.lng],zoom:view.zoom+1,minZoom:3,maxZoom:20,zoomSnap:0,zoomDelta:1,attributionControl:true});raster.current=m;
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxNativeZoom:19,maxZoom:20,attribution:ATTR}).on('tileerror',()=>setTileError(true)).addTo(m);
 m.attributionControl.setPrefix('Leaflet');m.on('moveend',()=>{const c=m.getCenter();callback.current({lng:((c.lng+180)%360+360)%360-180,lat:c.lat,zoom:m.getZoom()-1})});setEngine('raster');
 }catch{setError(true)}
 }
 return()=>{markers.current.forEach(x=>x.remove());markers.current=[];map.current?.remove();raster.current?.remove();map.current=null;raster.current=null};
 },[]);
 useEffect(()=>{if(map.current)map.current.jumpTo({center:[target.view.lng,target.view.lat],zoom:target.view.zoom});if(raster.current)raster.current.setView([target.view.lat,target.view.lng],target.view.zoom+1,{animate:false})},[target.nonce]);
 useEffect(()=>{markers.current.forEach(x=>x.remove());markers.current=[];if(!map.current&&!raster.current)return;
 markers.current=points.map(p=>{const e=document.createElement('button');const n=stops.indexOf(p.qid);e.className='pin '+p.status+(n>=0?' chosen':'');e.type='button';e.textContent=n>=0?String(n+1):p.status==='present'?'✓':p.status==='unknown'?'?':'+';e.title=p.name;e.setAttribute('aria-label',p.name+(n>=0?', stopp '+(n+1):''));e.onclick=()=>onSelect(p.qid);
 if(map.current)return new maplibregl.Marker({element:e}).setLngLat([p.lng,p.lat]).addTo(map.current);
 L.DomEvent.disableClickPropagation(e);return L.marker([p.lat,p.lng],{keyboard:false,icon:L.divIcon({html:e,className:'wc-leaflet-pin',iconSize:[34,34],iconAnchor:[17,17]})}).addTo(raster.current!);
 });return()=>{markers.current.forEach(x=>x.remove());markers.current=[]}},[points,stops,engine,onSelect]);
 return <div className="map-wrap"><div className="map" ref={host}/>{error&&<div className="map-error">Kartan kan inte visas på enheten. Använd listan nedan.</div>}{engine==='raster'&&!error&&<div className="map-engine">Rasterkarta</div>}{tileError&&!error&&<div className="tile-error">Kartbakgrund kunde inte laddas. Listan fungerar ändå.</div>}<div className="map-legend"><span className="dot red"/> Saknar P18 <span className="dot green"/> Har P18 <span className="dot grey"/> Okänt</div></div>
}
