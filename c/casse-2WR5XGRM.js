import"./chunk-WOT6VMZA.js";var l=`<canvas id="toile" aria-label="Vue 3D de la casse"></canvas>
<div id="zones" hidden></div><div id="socle" hidden></div><div id="manche" hidden></div>
<div id="hud" hidden>
  <div id="haut"><button id="bplaque" aria-label="Ton argent"></button><button id="bniv" aria-label="Niveau et réputation"><span class="ecrou"><b id="niveau"></b></span><span class="xp"><i></i></span><i class="ic ic-etoile" style="--t:25px"></i><span id="rep"></span></button></div>
  <div id="delta"></div>
  <div id="but"><span class="txt"><span id="objectif"></span><span id="defi"></span></span></div>
  <div id="cote"><button class="rond" id="btel" aria-label="Téléphone"></button><button class="rond" id="bpause" aria-label="Pause"></button></div>
  <div id="bulle" hidden></div><div id="croix"></div><div id="visee"><b></b><span></span></div>
  <div id="fiche"></div><div id="outil"></div>
  <button id="act" hidden><span></span></button><button id="descendre" class="p" hidden></button>
  <div id="chrono" hidden></div><div id="metres" hidden></div><div id="compte"></div><div id="jauge" hidden><i></i></div>
</div>
<div id="horstel" hidden></div><section id="tel" hidden></section>
<div id="menu" hidden></div><div id="panneau" hidden></div><div id="bande"></div><div id="montee" hidden></div><div id="appel" hidden></div>
<div id="charge"><img src="logo.webp" alt="Casse & Cash" width="849" height="742" style="height:auto"><div class="route"><i id="prog"><span class="ic ic-camion" style="--t:64px"></span></i></div><p id="etat">Ouverture de la casse…</p></div>`,i=null,d=null,n=null,e=null;async function o(a){return i?(d.media="all",i.hidden=!1):(i=document.createElement("div"),i.id="casse",i.innerHTML=l,document.body.append(i),d=Object.assign(document.createElement("link"),{rel:"stylesheet",href:"style.css"}),await new Promise((t,s)=>{d.onload=t,d.onerror=()=>s(new Error("style.css")),document.head.append(d)})),e?(n?.revenir(a),{pret:e}):(window.arret=!1,e=import("./ui-O3BJOUVM.js").then(t=>(n=t.Appli,n.demarrer(a))),e.catch(()=>{e=null,i.remove(),d.remove(),i=null}),{pret:e})}function r(){i&&(n?n.partir():window.arret=!0,i.hidden=!0,d.media="not all")}var v=()=>n?.etat()||null;export{v as etat,r as fermer,o as ouvrir};
