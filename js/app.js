(function(){
"use strict";
var M=window.MUSEUM, EX=M.exhibits, BY={}; EX.forEach(function(e){BY[e.id]=e});
var app=document.getElementById("app"), live=document.getElementById("live");
var ROOMS=M.rooms;
var CONF={"certain":["Certain: astronomy","certain"],"company target":["Company target","target"],"planned":["Planned: agency commitment","planned"],"planned (proposal)":["Planned (proposal, still being validated)","planned"],"planned, shifting":["Planned, dates keep shifting","shift"]};

function h(tag,attrs){
  var n=document.createElement(tag);
  if(attrs)for(var k in attrs){var v=attrs[k]; if(v==null||v===false)continue;
    if(k==="class")n.className=v; else if(k==="text")n.textContent=v; else if(k.slice(0,2)==="on")n.addEventListener(k.slice(2),v); else n.setAttribute(k,v===true?"":v);}
  for(var i=2;i<arguments.length;i++){var c=arguments[i]; if(c==null)continue; n.appendChild(typeof c==="string"?document.createTextNode(c):c);}
  return n;
}
function link(href,text,cls){return h("a",{href:href,class:cls,text:text})}
function ext(href,text){return h("a",{href:href,target:"_blank",rel:"noopener noreferrer",text:text+" (opens in a new tab)"})}

function badges(e){
  var s=h("span");
  s.appendChild(h("span",{class:"badge room",text:e.wing==="future"?"Future wing":ROOMS[e.room]}));
  if(e.confidence){var c=CONF[e.confidence]||[e.confidence,"planned"]; s.appendChild(h("span",{class:"badge "+c[1],text:c[0]}));}
  return s;
}
var HL="h2"; /* card heading level: h2 under the page title, h3 where a section h2 precedes (home) */
function card(e){
  var im=e.images[0];
  var media=im?h("img",{src:im.file,alt:"",loading:"lazy",decoding:"async"}):h("div",{class:"noimg",text:"No open-licensed image"});
  return h("li",null,h("article",{class:"card"},
    h("a",{class:"stretch",href:"#/exhibit/"+e.id},media,
      h("div",{class:"body"},h("div",{class:"meta",text:String(e.year)}),h(HL,{text:e.title}),badges(e)))));
}
function cards(list){var u=h("ul",{class:"grid"});list.forEach(function(e){u.appendChild(card(e))});return u}
function page(title,nodes){
  app.textContent="";
  var h1=h("h1",{text:title,tabindex:"-1",id:"page-title"});
  app.appendChild(h1);
  nodes.forEach(function(n){if(n)app.appendChild(n)});
  document.title=title==="Museum of the Future"?title:title+" | Museum of the Future";
  live.textContent="Page: "+title;
  return h1;
}

/* ---- views ---- */
function roomCard(k){
  var n=EX.filter(function(e){return e.room===k}).length;
  return h("li",null,h("article",{class:"card"},h("a",{class:"stretch",href:"#/room/"+k},h("div",{class:"body"},h(HL,{text:ROOMS[k]}),h("p",{class:"meta",text:n+" exhibits"})))));
}
function home(){
  var past=EX.filter(function(e){return e.wing==="past"}).length, fut=EX.length-past;
  var rooms=h("ul",{class:"grid"});
  HL="h3";
  Object.keys(ROOMS).forEach(function(k){rooms.appendChild(roomCard(k))});
  HL="h2";
  return page("Museum of the Future",[
    h("div",{class:"hero"},
      h("p",{class:"lead",text:"What humanity actually achieved between 2006 and 2026, and what is scheduled for the next twenty years. "+past+" real exhibits and "+fut+" sourced forecasts, with real photographs and official video."}),
      h("div",{class:"actions"},link("#/tour/0","Start the guided tour","btn primary"),link("#/timeline","Browse the timeline","btn"),link("#/nobel","Nobel Prizes by year","btn"))),
    h("h2",{text:"Rooms"}),rooms,
    h("div",{class:"wing"},h("strong",{text:"Future wing, 2027 to 2045. "}),"Eclipses and asteroid flybys are certain. Missions and machines are plans that have slipped before, so each one carries a label. ",link("#/future","Enter the future wing"))
  ]);
}
function timeline(){
  var rooms=h("div",{class:"chips",role:"group","aria-label":"Filter by room"});
  var ul=h("ul",{class:"timeline"}), cur="all";
  function draw(){
    ul.textContent="";
    EX.filter(function(e){return cur==="all"||e.room===cur}).forEach(function(e){
      ul.appendChild(h("li",{class:e.wing==="future"?"future":""},h("div",{class:"yr",text:String(e.year)}),
        link("#/exhibit/"+e.id,e.title),h("div",null,badges(e))));
    });
  }
  [["all","All"]].concat(Object.keys(ROOMS).map(function(k){return[k,ROOMS[k]]})).concat([["future","Future wing"]]).forEach(function(p){
    var b=h("button",{type:"button","aria-pressed":p[0]==="all"?"true":"false",text:p[1],onclick:function(){
      cur=p[0];Array.prototype.forEach.call(rooms.children,function(x){x.setAttribute("aria-pressed","false")});b.setAttribute("aria-pressed","true");draw();live.textContent="Showing "+p[1];}});
    rooms.appendChild(b);
  });
  draw();
  return page("Timeline, 2006 to 2045",[h("p",{class:"lead",text:"Every exhibit in order. Dates after 2026 are forecasts."}),rooms,ul]);
}
function roomsIndex(){
  var u=h("ul",{class:"grid"});
  Object.keys(ROOMS).forEach(function(k){u.appendChild(roomCard(k))});
  return page("Rooms",[u]);
}
function room(k){
  if(!ROOMS[k])return notFound();
  return page(ROOMS[k],[cards(EX.filter(function(e){return e.room===k}))]);
}
function future(){
  var list=EX.filter(function(e){return e.wing==="future"});
  return page("Future wing, 2027 to 2045",[
    h("div",{class:"wing"},h("strong",{text:"These are not facts. "}),"Astronomy gives certain dates. Everything else is a plan from an agency or a company, and plans change: NASA's first landing moved to Artemis IV in 2026 and fusion first-plasma targets have slipped. Images are of related hardware or artist's impressions, and say so."),
    cards(list)]);
}
function year(y){
  var list=EX.filter(function(e){return String(e.year)===y}), nodes=[];
  if(list.length)nodes.push(cards(list)); else nodes.push(h("p",{text:"No exhibit for this year yet."}));
  if(M.nobel[y]){
    nodes.push(h("h2",{text:"Nobel Prizes "+y}));
    M.nobel[y].forEach(function(p){
      var d=h("div");p.laureates.forEach(function(l){d.appendChild(h("p",{class:"laur"},h("strong",{text:l.name}),l.motivation?" "+l.motivation:""))});
      nodes.push(h("details",null,h("summary",{text:p.category}),d));
    });
    nodes.push(h("p",{class:"note",text:"Source: nobelprize.org API."}));
  }
  var prev=Number(y)-1,next=Number(y)+1;
  nodes.push(h("p",null,prev>=2006?link("#/year/"+prev,"← "+prev,"btn"):null," ",next<=2045?link("#/year/"+next,next+" →","btn"):null));
  return page("Year "+y,nodes);
}
function nobel(){
  var nodes=[h("p",{class:"lead",text:"All Nobel Prizes from 2006 to 2025, from the official open data. Pick a year to see its prizes and the museum exhibits from that year."})];
  var u=h("ul",{class:"chips",style:"list-style:none;padding:0"});
  Object.keys(M.nobel).sort().forEach(function(y){u.appendChild(h("li",null,link("#/year/"+y,y,"btn")))});
  nodes.push(u);
  return page("Nobel Prizes by year",nodes);
}
function playBox(v){
  var box=h("div",{class:"video"});
  var note=h("p",{class:"note",text:"Nothing loads from YouTube until you press play. Captions are requested when available."});
  var btn=h("button",{type:"button",text:"Play video from "+v.channel,onclick:function(){
    var f=h("iframe",{src:"https://www.youtube-nocookie.com/embed/"+encodeURIComponent(v.youtubeId)+"?autoplay=1&cc_load_policy=1&rel=0",title:"Video from "+v.channel,allow:"autoplay; encrypted-media; picture-in-picture",allowfullscreen:true});
    btn.remove();note.remove();box.insertBefore(f,box.firstChild);f.focus();}});
  box.appendChild(btn);box.appendChild(note);
  box.appendChild(h("p",{class:"note"},ext("https://www.youtube.com/watch?v="+v.youtubeId,"Watch on YouTube")));
  return box;
}
function exhibitBody(e){
  var left=h("div"),right=h("div");
  e.images.forEach(function(im){
    var cap=h("figcaption",null,"Credit: "+(im.author||"unknown")+" · "+im.license+" · ",ext(im.sourcePage,"source page"));
    left.appendChild(h("figure",null,h("img",{src:im.file,alt:e.title+". "+(im.title||"").replace("File:","").replace(/\.\w+$/,""),loading:"lazy",decoding:"async"}),cap));
  });
  if(!e.images.length)left.appendChild(h("p",{class:"note",text:"No open-licensed image was found for this exhibit."}));
  right.appendChild(h("p",null,badges(e)));
  right.appendChild(h("p",{class:"meta",text:String(e.year)}));
  right.appendChild(h("p",{text:e.summary}));
  if(e.wing==="future")right.appendChild(h("p",{class:"note",text:"Forecast: check the sources below before relying on this date."}));
  if(e.videos.length){right.appendChild(h("h2",{text:"Watch"}));e.videos.forEach(function(v){right.appendChild(playBox(v))});}
  else right.appendChild(h("p",{class:"note",text:"No verified official video for this exhibit yet."}));
  if(e.credit)right.appendChild(h("p",{class:"note",text:"Basis: "+e.credit}));
  right.appendChild(h("h2",{text:"Sources"}));
  var ul=h("ul",{class:"links"});e.links.forEach(function(l){ul.appendChild(h("li",null,ext(l.url,l.label)))});
  right.appendChild(ul);
  return h("div",{class:"exhibit"},left,right);
}
function exhibit(id){
  var e=BY[id];if(!e)return notFound();
  var i=EX.indexOf(e),prev=EX[i-1],next=EX[i+1];
  return page(e.title,[exhibitBody(e),
    h("p",null,link("#/year/"+e.year,"All of "+e.year,"btn")," ",prev?link("#/exhibit/"+prev.id,"← "+prev.title,"btn"):null," ",next?link("#/exhibit/"+next.id,next.title+" →","btn"):null)]);
}
function tour(n){
  var T=M.tour,i=Math.max(0,Math.min(T.length-1,parseInt(n,10)||0)),e=BY[T[i]];
  var bar=h("div",{class:"tourbar"},h("span",{text:"Stop "+(i+1)+" of "+T.length}),
    h("progress",{max:String(T.length),value:String(i+1),"aria-label":"Tour progress"}));
  var nav=h("p",null,
    i>0?link("#/tour/"+(i-1),"← Previous stop","btn"):null," ",
    i<T.length-1?link("#/tour/"+(i+1),"Next stop →","btn primary"):link("#/","Finish the tour","btn primary")," ",
    link("#/","Leave the tour","btn"));
  var intro=i===0?h("p",{class:"lead",text:"Thirteen stops, from 2012 to 2034: discoveries, machines, and what is still to come."}):null;
  return page(e.title,[intro,bar,exhibitBody(e),nav]);
}
function notFound(){return page("Room not found",[h("p",null,"That page does not exist. ",link("#/","Back to the lobby"))])}

/* ---- router ---- */
function route(){
  var p=(location.hash||"#/").slice(2).split("/"),v=p[0],a=decodeURIComponent(p[1]||""),h1;
  if(v==="")h1=home();else if(v==="timeline")h1=timeline();else if(v==="rooms")h1=roomsIndex();
  else if(v==="room")h1=room(a);else if(v==="future")h1=future();else if(v==="year")h1=year(a);
  else if(v==="nobel")h1=nobel();else if(v==="exhibit")h1=exhibit(a);else if(v==="tour")h1=tour(a);else h1=notFound();
  Array.prototype.forEach.call(document.querySelectorAll("header nav a"),function(x){
    var on=x.getAttribute("href").split("/")[1]===v&&v!=="";
    if(on)x.setAttribute("aria-current","page");else x.removeAttribute("aria-current");});
  window.scrollTo(0,0);
  if(h1)h1.focus({preventScroll:true});
}
window.addEventListener("hashchange",route);

/* ---- display settings ---- */
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(x){return null}}
var fs=parseInt(store("fs"),10)||100,root=document.documentElement,cb=document.getElementById("contrast");
function applyFs(){root.style.setProperty("--fs",fs+"%");store("fs",String(fs))}
function applyContrast(on){if(on)root.setAttribute("data-contrast","");else root.removeAttribute("data-contrast");cb.setAttribute("aria-pressed",on?"true":"false");store("contrast",on?"1":"0")}
document.getElementById("txt-up").addEventListener("click",function(){fs=Math.min(150,fs+10);applyFs()});
document.getElementById("txt-down").addEventListener("click",function(){fs=Math.max(80,fs-10);applyFs()});
cb.addEventListener("click",function(){applyContrast(cb.getAttribute("aria-pressed")!=="true")});
applyFs();applyContrast(store("contrast")==="1");
route();
})();
