import { PlayerActions } from './world/player-actions.js';
import { PosLighting } from './world/pos-lighting.js';
import { LanternSignals } from './simulation/lantern-signals.js';
import { DayCycle } from './simulation/day-cycle.js';
import { ObjectInteractions } from './world/object-interactions.js';
// Kontrol pemain, penyiapan game, dan siklus frame.
import { Cy, Ty, vy, wy, xy } from './engine/renderer.js';
import { TH, wH } from './ui/dom.js';
import { ir, z } from './engine/core.js';
import { tm } from './engine/scene.js';
import { SP, rF, wP, xP } from './world/crossing.js';
import { ED, _D } from './world/scenery.js';
import { eU, tU } from './settings.js';
import { SB, _B, aV, cV, fB, gB, hB, oV, pB, uV } from './ui/menu.js';
import { oB } from './ui/components.js';
import { Cz, Tz, dz, eB, ez, hL, tB, tz, wz } from './simulation/trains.js';
import { $, bM, bN, oN } from './world/resources.js';
import { EV, eH, mV, pV } from './graphics/sky.js';
import { iH } from './graphics/rendering.js';
import { CH } from './world/traffic.js';
import { _I } from './audio/sound.js';
import { rB } from './simulation/shift.js';
import { C2, Ey } from './world/props.js';

var nU=new vy({canvas:wH(`#k`),powerPreference:`high-performance`,antialias:!1});
nU.toneMapping=0,nU.shadowMap.enabled=!0,nU.shadowMap.type=1,nU.info.autoReset=!1;
var rU=new ir;
var iU=new tm(66,1,.06,2600);
iU.layers.enable(1),iU.rotation.order=`YXZ`,rU.add(iU);
var aU={p:new z,yaw:0,pitch:0,lihat:new z,semboyan:0,tahanE:!1,pegang:!1,awal(e){e?this.p.set(14,-.41,-6.2):this.p.set(xP.x+.45,SP,xP.z+.3),this.yaw=Math.PI*(1-.2*(e||0)),this.pitch=e?0:-.18,this.pegang=!1,this.y=SP}};
Object.defineProperty(aU,"dalam",{get(){return Math.abs(this.p.x-xP.x)<1.7&&Math.abs(this.p.z-xP.z)<1.5}});
var oU=(e,t)=>{let n=e-xP.x,r=t-xP.z;return Math.abs(n)<1.95&&Math.abs(r)<1.75?SP:r>1.5&&r<wP.z&&n<wP.x1&&n>wP.x0-.56?SP-(n>wP.x0?0:n>wP.x0-.28?.17:.34):null};
var sU=(e,t)=>{let n=Math.abs(e),r=Math.abs(t);return n>4&&r<5.6&&oU(e,t)===null&&!(e*t<0&&n<5.2&&r>5.25)?`balas`:`x`};
var cU={};
var lU=(e,t)=>{let n=dW?.masjid.tinggi(e,t)??null;if(n!==null)return n;let r=oU(e,t);if(r!==null)return r;if(Math.abs(e)<4)return 0;let i=ED(e,t);return Math.abs(t)<6.35?Math.max(i,_D(e,t)+.01,Math.abs(t)<3&&Math.abs(t)>1?-.18:-9):Math.abs(t)<11.4&&e*t>0?Math.max(i,-.35):Math.abs(t)>11.4&&Math.abs(e)<6?.13:Math.abs(t)>15&&Math.abs(e)<8.4?.14:Math.abs(e)<11?-.05:-.33};
function uU(e,t,n){if(interactions?.seat){iU.rotation.set(aU.pitch,aU.yaw,0);interactions.update();iU.updateMatrixWorld();iU.getWorldDirection(aU.lihat);return;}let r=aU,i=(cU.KeyW||cU.ArrowUp?1:0)-(cU.KeyS||cU.ArrowDown?1:0),a=(cU.KeyD||cU.ArrowRight?1:0)-(cU.KeyA||cU.ArrowLeft?1:0),o=r.tuas?.k?r.tuas:null,s=Math.hypot(i,a)||1,c=o?(o.k>1?4.4:2.1*o.k)*e:(cU.ShiftLeft||actions?.sprinting?4.4:2.1)*(eU.kecepatanGerak/100)*e/s,l=Math.sin(r.yaw),u=Math.cos(r.yaw),d=o?(l*o.y+u*o.x)*c:(-l*i+u*a)*c,f=o?(u*o.y-l*o.x)*c:(-u*i-l*a)*c,p=.21,m=(e,n)=>t.tabrak.some(([t,r,i,a])=>e>t-p&&e<r+p&&n>i-p&&n<a+p)||(Math.abs(e)>60||Math.abs(n)>60)&&!(e>43&&e<67.6&&n<-44.6&&n>-68.4);m(r.p.x+d,r.p.z)?d=0:r.p.x+=d,m(r.p.x,r.p.z+f)?f=0:r.p.z+=f,r.p.y+=(lU(r.p.x,r.p.z)-r.p.y)*Math.min(1,e*11);let h=Math.hypot(d,f);r.jl=(r.jl||0)+h,r.jl>.74&&(r.jl=0,n.langkah(sU(r.p.x,r.p.z))),r.ay=(r.ay||0)+h*4.25,iU.position.set(r.p.x,r.p.y+1.62+Math.sin(r.ay*2)*.012+(actions?.jumpOffset||0),r.p.z),iU.rotation.set(r.pitch,r.yaw,0),iU.updateMatrixWorld(),iU.getWorldDirection(r.lihat)}
var actions;
var interactions;
var dayCycle;
var posLighting;
var signalColor = 0xff2020;
var signalHeld = false;
var dU;
var fU;
var pU;
var mU=!1;
var hU=`muat`;
var gU=!1;
var _U=wH(`#hud`);
var vU=wH(`#menu`);
var yU={pesan(e,t=4,n=``){let r=TH(`<div class="psn ${n}"></div>`);for(r.textContent=uV(e),wH(`#pesan`).append(r);wH(`#pesan`).children.length>3;)wH(`#pesan`).firstChild.remove();setTimeout(()=>r.remove(),t*1e3)},radio(e){let t=wH(`#radio`);t.textContent=e,t.hidden=!1,clearTimeout(this.tr),this.tr=setTimeout(()=>t.hidden=!0,2500+e.length*70)},simpan(e,t){eU.simpanan[e]=t,tU()},hukum(e,t,n){let r=eU.simpanan[e];r&&(r.skor.potong+=t,r.skor.catatan.push(`-${t}  ${n}`),tU())},redup(e){xU=e},kartuJam(e,t){wH(`#lompat`).innerHTML=e?`<b>${e}</b><span>${t}</span><i>Kemajuan tersimpan</i>`:``,_U.classList.toggle(`lompat`,!!e)},gagal(e,t){xU=1;let n=eU.simpanan[dU.i];setTimeout(()=>SU(oB(e,`<p>${t}</p>${n?`<p>Anda bisa melanjutkan dari titik simpan terakhir. Nilai dikurangi.</p>`:``}`,{atas:dU.S.nama,kembali:``,aksi:`${n?`<button data-lanjut="${dU.i}">Lanjutkan dari pukul ${tB(n.jam)}</button>`:``}<button ${n?`class="tipis"`:``} data-a="ulang">Ulangi dinas</button><button class="tipis" data-a="menu">Menu utama</button>`}),`gagal`),1500)},hasil({i:e,nilai:t,baris:n,catatan:r,lulus:i}){if(eU.nilai[e]=Math.max(eU.nilai[e]||0,t),delete eU.simpanan[e],wz[e]){let e=new Map;for(let t of r){let n=t.replace(/^-\d+\s+/,``).replace(/KA \d+/,`Kereta`);e.set(n,(e.get(n)||0)+1)}r=[...e].map(([e,t])=>t>1?`${e} (${t} kali)`:e)}else i&&(eU.buka=Math.max(eU.buka,Math.min(Cz.length-1,e+1)));tU(),SU(oB(`Dinas selesai`,`<div class="nilai"><div class="skor"><b>${t}</b><span>${t>=90?`Petugas teladan`:t>=75?`Dinas baik`:i?`Cukup`:`Perlu mengulang`}</span>${i?``:`<small>Nilai minimal untuk lanjut adalah 60.</small>`}</div><table>${n.map(([e,t])=>`<tr><td>${e}<td>${t}`).join(``)}</table></div>${r.length?`<h3>Catatan</h3><ul class="catatan">${r.map(e=>`<li>${e}`).join(``)}</ul>`:``}`,{atas:Tz(e).nama,kembali:``,aksi:`${i&&e<Cz.length-1?`<button data-a="lanjut">Dinas berikutnya</button>`:``}${wz[e]?.lanjut?`<button data-d="${wz[e].lanjut}">Lanjut ${wz[wz[e].lanjut].judul}</button>`:``}<button class="${i&&e<Cz.length-1||wz[e]?.lanjut?`tipis`:``}" data-a="ulang">Ulangi dinas</button><button class="tipis" data-a="menu">Menu utama</button>`}))}};
var bU=0;
var xU=0;
function SU(e,t=``){aV(),hU=`menu`,document.exitPointerLock?.(),vU.className=t,vU.innerHTML=`<div class="kartu">${e}</div>`,vU.hidden=!1,_U.hidden=!0}
function CU(){actions?.reset();interactions?.reset();SU(fB(eU),`utama`),gU=!1}
var wU=()=>(eU.detail||eU.dipakai)===eU.dipakai?`Detail penuh memakai model dan tekstur asli, untuk PC dengan kartu grafis.`:`<button data-a="muatulang">Muat ulang untuk menerapkan</button>`;
var TU=()=>SU(pB(eU,{sentuh:Ty.sentuh,detail:``}));
var EU=()=>SU(hB(Ty.sentuh),`lebar`);
var eW=e=>SU(gB({...wz[e],kunci:e},eU.simpanan[e]));
var tW=null;
var nW=()=>{hU===`main`&&(tW?.lepas(),pU.batal(),gU=!0,fU.c?.suspend(),SU(_B(dU.S.coba?hL[dU.S.coba.jenis].coba.nama:dU.S.nama,tB(dU.jam),dU.S.panjang?eU.simpanan[dU.i]?`Kemajuan tersimpan sampai pukul ${tB(eU.simpanan[dU.i].jam)}. Anda boleh berhenti dan melanjutkannya nanti.`:`Kemajuan disimpan otomatis setelah kereta pertama lewat.`:``,!!dU.S.coba),`sempit`))};
var rW=()=>{if(aV(),hU=`main`,gU=!1,vU.hidden=!0,_U.hidden=!1,xU=0,fU.c?.resume(),!Ty.sentuh)try{nU.domElement.requestPointerLock()?.catch?.(()=>{})}catch{}};
var iW=0;
async function aW(e,t){actions?.reset();interactions?.reset();signalHeld=false;await fU.mulai(),fU.log={},fU.nada=eU.nada,fU.volume(eU.vol/100),yU.kartuJam(null),wz[e]&&!t&&(delete eU.simpanan[e],tU()),pU.ulang(),dU.mulai(e,t&&eU.simpanan[e]?JSON.parse(JSON.stringify(eU.simpanan[e])):null),dayCycle.start(t?eU.simpanan[e]:null),Ty.sentuh&&(aU.pitch-=.1),bU=1,iW=2,rW()}
vU.addEventListener(`click`,async e=>{let t=e.target.closest(`button`);if(!t)return;let n=t.dataset.a;if(t.dataset.s)return aW(+t.dataset.s);let r=t.dataset;if(r.d)return eU.simpanan[r.d]?eW(r.d):aW(r.d);if(r.baru)return aW(r.baru);if(r.lanjut)return aW(r.lanjut,!0);if(n===`cobakereta`)return SU(dz(eU.coba));if(n===`mulaicoba`)return eB(eU.coba),aW(`coba`);n===`ulang`&&aW(dU.i),n===`lanjut`&&aW(dU.i+1),n===`menu`&&(dU.bersih(),dU.jalan=!1,dU.tr=null,xU=0,yU.kartuJam(null),mW(),CU()),n===`atur`&&TU(),n===`bantu`&&EU(),n===`suara`&&SU(cV(gU?fU.lalu():null),`lebar`),n===`kredit`&&SU(SB()),t.dataset.bunyi&&(fU.nada=eU.nada,oV(t.dataset.bunyi,t,fU,eU.vol/100)),n===`muatulang`&&location.reload(),n===`terus`&&rW(),n===`kembali`&&(fU.sirine(!1),gU?(hU=`main`,nW()):CU()),n===`cobaklakson`&&(await fU.mulai(),fU.sirine(!1),fU.volume(eU.vol/100),fU.cobaKlakson()),n===`coba`&&(await fU.mulai(),fU.sirine(!1),fU.nada=eU.nada,fU.sirine(!0),clearTimeout(yU.ts),yU.ts=setTimeout(()=>fU.sirine(!1),4e3))}),vU.addEventListener(`input`,e=>{if(e.target.dataset.c)return eU.coba[e.target.dataset.c]=e.target.value,tU();let t=e.target.dataset.k;t&&(e.target.type===`range`&&(e.target.nextElementSibling.textContent=e.target.value),eU[t]=e.target.type===`checkbox`?e.target.checked:t===`nada`||t===`detail`||t===`motor`?e.target.value:+e.target.value,tU(),t===`vol`&&fU.volume(eU.vol/100),t===`nada`&&(fU.nada=eU.nada),t===`motor`&&(fW.motor=eU.motor),t===`mutu`&&pW(),t===`detail`&&(wH(`#ketdetail`).innerHTML=wU()))});
var oW=!1;
var sW=null;
var cW=()=>sW?.f?.();
addEventListener('keydown', event => {
    if (hU !== 'main' || event.repeat) return;
    actions.keyDown(event);
    if(event.code==='KeyV'&&!interactions.held) {
        if(pU.pegang)pU.ganti();
        aU.pegang=false;
        actions.setPunch(!actions.punchMode);
        yU.pesan(actions.punchMode?'Mode pukul: tahan klik kiri untuk bersiap, lepas untuk memukul. V untuk menyimpan.':'Tangan disimpan.');
    }
    if(actions.drink && event.code==='KeyX')return;
    if (event.code === 'KeyX') {
        actions.setPunch(false);
        if(pU.pegang)pU.ganti();
        pU.batal(); aU.pegang = false; signalHeld = false;
        if(event.shiftKey && interactions.held) interactions.drop(false,true);
        else interactions.pickup();
    }
    if(event.code === 'BracketLeft') interactions.rotateHeld(-Math.PI/12);
    if(event.code === 'BracketRight') interactions.rotateHeld(Math.PI/12);
    if (event.code === 'KeyC') interactions.sit();
    if (event.code === 'KeyQ' && interactions.isLightSource) interactions.toggleLamp();
    if (['Digit1', 'Digit2', 'Digit3'].includes(event.code)) {
        signalColor = {Digit1:0xff2020, Digit2:0xffcc00, Digit3:0x20ff55}[event.code];
        interactions.setSignalColor(signalColor);
    }
    if (event.code === 'Minus' || event.code === 'Equal') {
        eU.kecepatanKereta = Math.max(10, Math.min(150, (eU.kecepatanKereta || 100) + (event.code === 'Equal' ? 10 : -10)));
        tU(); yU.pesan('Kecepatan kereta ' + eU.kecepatanKereta + '%');
    }
});
addEventListener(`keydown`,e=>{e.code===`Tab`&&hU===`main`&&(e.preventDefault(),wH(`#jadwal`).hidden=!1);let t=/^Numpad[4679]$/.test(e.code);t&&hU===`main`&&e.preventDefault(),e.repeat||(cU[e.code]=!0,hU===`menu`&&e.code===`Escape`&&vU.querySelector(`header [data-a]`)?.click(),hU===`main`&&(t&&!aU.dalam&&dU.jalan&&yU.pesan(`Palang hanya bisa digerakkan dari dalam pos.`,3),e.code===`KeyE`&&(aU.tahanE=!0,cW()),dU.coba&&dU.jalan&&(e.code===`KeyF`&&dU.coba.henti(),e.code===`KeyG`&&dU.coba.maju(),e.code===`KeyR`&&dU.coba.lagi()),e.code===`KeyQ`&&!interactions.held&&(actions.setPunch(false),aU.pegang=!aU.pegang),e.code===`KeyK`&&!interactions.held&&(actions.setPunch(false),pU.ganti()),e.code===`KeyP`||e.code===`Escape`&&!mU)&&nW())}),addEventListener(`keyup`,e=>{actions?.keyUp(e);cU[e.code]=!1,e.code===`Tab`&&(wH(`#jadwal`).hidden=!0),e.code===`KeyE`&&(aU.tahanE=!1)}),addEventListener(`blur`,()=>{for(let e in cU)cU[e]=!1;aU.tahanE=oW=!1}),nU.domElement.addEventListener(`mousedown`,e=>{if(hU===`main`){
if(actions?.drink)return;
if(actions?.punchMode){
    if(e.button===0){actions.pressPunch(true);e.preventDefault();}
    return;
}
if(interactions?.held){
    if(e.button===2){e.preventDefault();interactions.cancelPlacement();return;}
    if(e.button===0){e.preventDefault();if(interactions.placement.active)interactions.confirmPlacement();else interactions.beginPlacement();return;}
}
if(!mU)try{nU.domElement.requestPointerLock()?.catch?.(()=>{})}catch{}e.button===0&&(oW=!0,pU.pegang&&!sW?.f?pU.tekan(!0):aU.pegang||cW())}}),addEventListener(`mouseup`,()=>{if(hU===`main`&&actions?.punchMode)actions.pressPunch(false);oW=!1,pU?.tekan(!1)}),addEventListener(`mousemove`,e=>{if(interactions?.placement.active&&!mU)return;if(hU!==`main`||!(mU||e.buttons))return;let t=35e-5+eU.sens*36e-6;aU.yaw-=e.movementX*t,aU.pitch=Math.max(-1.45,Math.min(1.45,aU.pitch-e.movementY*t))}),document.addEventListener(`pointerlockchange`,()=>{let e=document.pointerLockElement===nU.domElement;mU&&!e&&(mU=!1,nW()),mU=e}),document.addEventListener(`visibilitychange`,()=>{document.hidden&&nW()});
nU.domElement.addEventListener('contextmenu',event=>{
    if(hU==='main')event.preventDefault();
});
nU.domElement.addEventListener('wheel',event=>{
    if(hU!=='main'||!interactions?.placement.active)return;
    event.preventDefault();
    const scale=event.deltaMode===1?16:event.deltaMode===2?innerHeight:1;
    interactions.placement.rotate(event.deltaY*scale,event.shiftKey);
},{passive:false});
addEventListener('mousemove',event=>{
    if(hU==='main'&&interactions?.placement.active)interactions.placement.movePointer(event);
});
var lW;
var uW;
var dW;
var fW;
var pW=()=>{lW.mutu=eU.mutu,dW?.mutuBatu(eU.mutu);let e=Ty.w||1280,t=Ty.h||720;iU.aspect=e/t,iU.updateProjectionMatrix();let n=[1024,2048,4096][eU.mutu];uW.surya.shadow.mapSize.x!==n&&(uW.surya.shadow.mapSize.set(n,n),uW.surya.shadow.map?.dispose(),uW.surya.shadow.map=null),lW.ukur(e,t,[.75,1,Math.min(devicePixelRatio,1.5)][eU.mutu])};
var mW=()=>{dW.saklar.menu(),dW.larut=fW.larut=0,fW.pejalan=1,fW.aturPejalan(),fW.tetap.forEach(e=>e.g.visible=!0),dW.pajangBakso(!0),dW.ruko.waktu(null,!0),fW.tunda={1:1,"-1":2},uW.atur(17.05,`cerah`),fW.padat=.9};
(async()=>{try{await oN(e=>wH(`#bar`).style.width=e*60+`%`)}catch(e){throw wH(`#muat`).textContent=`Gagal memuat aset: ${e.message}. Buka game melalui server lokal.`,e}performance.mark(`dunia`),await xy(),uW=new pV(rU,nU),lW=new iH(nU,rU,iU),await xy(),dW=new rF(rU),await wy(dW.bangun()),dW.lukisSiluet?.(nU),await xy(),fW=new CH(rU),fW.pos=dW.g.position,fW.motor=eU.motor,fU=new _I;{let e=dW.kampung.H;fU.tempat={ayam:e.map(([e,t])=>[e+3.5,.3,t+4]),tekukur:dW.dahan.filter(e=>e[3]>2).map(([e,t,n])=>[e,5.5,n]),tokek:[[-8.7,2.5,9.4],[7.8,2.8,-7.2],...e.map(([e,t])=>[e,3,t])]}}dU=new rB({scene:rU,pasca:lW,langit:uW,dunia:dW,lalin:fW,suara:fU,ui:yU,pemain:aU,lk:$.lmp_kiri,ln:$.lmp_kanan,pal:[[$.pal_a,$.pal_a_led],[$.pal_b,$.pal_b_led]]});for(let e in hL)await xy(),ez(e);dayCycle=new DayCycle(dU);interactions=new ObjectInteractions({scene:rU,camera:iU,player:aU,world:dW,canvas:nU.domElement,notify:message=>yU.pesan(message)});
dU.lanternController=new LanternSignals(interactions,iU,aU,fU);
posLighting=new PosLighting(rU,dW.saklar);
actions=new PlayerActions({camera:iU,player:aU,interactions,traffic:fW,sound:fU,notify:message=>yU.pesan(message)});
let e=new C2(iU,rU),t=mV(nU,rU,uW.surya);pU=new EV({cam:iU,dunia:dW,suara:fU,pemain:aU,lalin:fW,tinggi:lU});let n=object=>{
    const position=object.getWorldPosition(new z);
    position.source=object;
    return position;
},r=[],i={tutup:`TUTUP palang`,stop:`STOP palang`,buka:`BUKA palang`,sirine:`SIRINE`};rU.updateMatrixWorld(!0);for(let e in i)r.push({p:n(dW.tombol[e]),r:.05,t:i[e],f:()=>dU.tekan(e)});r.push({p:n(dW.telepon).add(new z(0,.07,0)),r:.13,t:`Angkat telepon`,f:()=>dU.angkat()},{p:n(dW.buku),r:.17,t:`Catat kereta di buku dinas`,f:()=>dU.catat()},{p:n(dW.ht).add(new z(0,.09,0)),r:.09,t:`Tahan E: minta henti darurat lewat HT`,tahan:1.1,f(){},sesudah:()=>dU.darurat()},{p:pU.letak(),r:.045,get t(){return pU.pegang?`Simpan karet gelang`:`Ambil karet gelang`},f:()=>pU.ganti()}),dW.saklar.tombol.forEach((e,t)=>r.push({p:n(e),r:.022,dalam:!0,get t(){return`${dW.saklar.nyala[t]?`Matikan`:`Nyalakan`} lampu ${[`ruang pos`,`teras dan papan JPL`][t]}`},f:()=>fU.klik(dW.saklar.tekan(t)?1.7:1.4)})),r.forEach(item=>{
    if(item.p.source){
        item.source=item.p.source;
        item.offset=item.p.clone().sub(item.source.getWorldPosition(new z));
    }
}),mW(),pW(),addEventListener(`resize`,pW);let a=wH(`#jam`),o=wH(`#bidik`),s=wH(`#label`),c=wH(`#petunjuk`),l=performance.now(),u=0,d=0,f=60,p=0,m=new z;function h(t){actions.updateMotion(t,hU===`main`);for(const train of dU.R||[])if(train.k)train.k.speedScale=(eU.kecepatanKereta||100)/100;bM.waktu.value+=t;let n=hU===`menu`&&!gU&&!dU.jalan&&!dU.S?17.05:dU.S&&(dU.jalan||dU.akhir===null)?dU.jam:17.05;hU===`main`?(uU(t,dW,fU),aU.semboyan=aU.pegang&&oW?aU.semboyan+t:0):gU||(d+=t*.02,iU.position.set(-3.2+Math.sin(d)*1.2,2.1,-15.5),iU.rotation.set(-.01,Math.PI-.12+Math.sin(d*.7)*.12,0),iU.updateMatrixWorld());let i=(e,t)=>+!!cU[`Numpad`+e]-!!cU[`Numpad`+t];dU.tuas=hU===`main`&&aU.dalam?{1:i(7,4),"-1":i(9,6)}:null,dU.S&&!gU?dU.detak(t):gU||fW.detak(t,{sirine:!1,palang:dW.palang,kereta:[]}),hU===`main`&&dayCycle.update(),uW.detak(t,n,iU),uW.guntur&&hU===`main`&&fU.guntur(),dW.paparan=uW.paparan,dW.detak(t,uW.lampu,n),posLighting.update(uW.lampu),dW.aturBatu(iU),dW.ruko.atur(iU),dW.rumput.atur(iU),dW.kampung.atur(iU),dW.masjid.atur(iU),fW.lampu(uW.lampu),fU.telinga(iU),hU===`main`&&fU.detak(t,{jam:n,hujan:uW.hujan,lalin:fW,tel:iU.position,dalam:aU.dalam,larut:dW.larut});let l=signalHeld||uW.lampu>.5||uW.hujan>.2;if(e.detak(t,{aktif:hU===`main`&&aU.pegang,malam:l,lambai:aU.semboyan>0,dalam:aU.dalam,paparan:uW.paparan,lampu:uW.lampu}),(signalHeld&&(e.sorot.color.setHex(signalColor),e.kotak.traverse(object=>{if(object.isMesh&&object.material.emissive){if(!object.userData.signalMaterial){object.material=object.material.clone();object.userData.signalMaterial=true;}object.material.emissive.setHex(signalColor);object.material.emissiveIntensity=2;}}))),dW.benderaRak.visible=!(e.g.visible&&!e.malam),dW.lenteraRak.visible=!(e.g.visible&&e.malam),gU||pU.detak(t,hU===`main`),actions.updateTools(t,hU===`main`),hU===`main`){interactions.placement.update();
const objectTarget=interactions.target();
const controls=wH('#kontrol-benda');
controls.textContent=actions.punchMode
    ? `Pukul • tahan klik kiri ${Math.round(actions.charge*100)}% • lepas untuk memukul • V simpan`
    : interactions.placement.active
    ? (interactions.placement.valid?'Hijau: boleh diletakkan':'Merah: lokasi terhalang atau permukaan tidak valid')+' • kisi 5 cm • scroll putar • Shift+scroll 90° • klik kiri taruh • klik kanan batal'
    : interactions.held
    ? interactions.held.name+' • X / klik kiri mode tata • Shift+X tempat semula'+(/kopi|cangkir|gelas/.test(interactions.held.name)?' • H minum':'')+(interactions.isLightSource?' • Q nyala/padam':'')+(interactions.isLantern?' • 1/2/3 warna':'')
    : interactions.seat ? 'C berdiri' : objectTarget ? objectTarget.name+' • X ambil'+(objectTarget.chair?' • C duduk':'') : 'X ambil • C duduk • W dua kali lari • Spasi lompat • H minum • V pukul';
sW=null;let e=1;for(let t of r){if(t.source)t.p.copy(t.source.getWorldPosition(new z)).add(t.offset);if(t.dalam&&!aU.dalam)continue;m.copy(t.p).sub(iU.position);let n=m.length();if(n>1.9)continue;let r=Math.acos(Math.min(1,m.dot(aU.lihat)/n))/(Math.atan(t.r/n)+.012);r<e&&(e=r,sW=t)}let i=dU.mg?.find(e=>e.st===2&&e.dekat);!sW&&i&&(sW={dorong:i.j!==`truk`,t:i.j===`truk`?`Truk terlalu berat untuk didorong`:`Tahan E: dorong kendaraan`}),sW?.tahan&&(aU.tahanE||oW)?(u+=t)>sW.tahan&&(sW.sesudah(),u=-99):u=0,tW?.atur({pegang:aU.pegang,karet:pU.pegang,luar:!aU.dalam&&!!fW.sesi&&!dU.coba,benda:sW&&!sW.dorong&&sW.f,dorong:sW?.dorong}),s.textContent=uV(sW&&!aU.pegang?sW.t:aU.pegang?`Semboyan 3: tahan klik kiri untuk melambai, Q untuk menyimpan`:pU.pegang?pU.label:``),o.className=sW?`ada`:pU.pegang?pU.bidikan(o):``,a.textContent=tB(n),(p-=t)<0&&(p=.3,c.textContent=dU.coba&&dU.jalan?[!dU.S.oto&&uV(dU.langkah()),dU.coba.petunjuk()].filter(Boolean).join(`
`):uV(eU.petunjuk||dU.S.latih?dU.langkah():``),tW?.coba(dU.coba&&dU.jalan?dU.coba.dekat?.k??{}:null),c.hidden=!c.textContent,wH(`#jadwal`).hidden||(wH(`#jadwal`).innerHTML=`<h3>Jadwal JPL 352</h3><table><tr><th>Jam<th>Kereta<th>Dari<th>${dU.jendela().map(e=>`<tr class="${e.f.lewat?`sdh`:``}"><td>${e.jamTulis}<td>${e.no} ${e.nama}<td>${bN(e.arah)}<td>${e.f.lewat?`lewat`:e.f.telat?`telat `+tB(dU.jamDari(e.t)):``}`).join(``)}</table>`))}bU+=(xU-bU)*Math.min(1,t*2.2)}let g=()=>{nU.info.reset(),lW.gambar(uW.paparan,bU)},_=0,v=e=>{(e=Math.floor(e*2)/2)!==_&&(wH(`#bar`).style.width=(_=e)+`%`)},y=function*(){for(let e of Object.keys(hL))for(let t of[1,-1])yield new tz(rU,{id:`panas`,jenis:e,arah:t},20)},b=t=>(t.forEach(e=>e.g.traverse(e=>{e.frustumCulled=!1})),e.contoh(!0),pU.contoh(!0),dU.lampuKereta.mulai(),t.forEach(e=>dU.lampuKereta.atur(e,uW,!0)),()=>{g(),dU.lampuKereta.mulai(),e.contoh(!1),pU.contoh(!1),t.forEach(e=>e.buang())}),x=()=>b([...y()])(),S=async(e=()=>{})=>{let n=[];for(let e of y())n.push(e),await Cy();let r=b(n);await eH(nU,rU,iU,lW,t,t=>e(t)),r()},C=wH(`#fps`),w=0,T=0,E=e=>{!eU.fps||hU!==`main`?(T=0,C.hidden=!0):T?(w++,e-T>=500&&(C.textContent=`${Math.round(w*1e3/(e-T))} FPS`,T=e,w=0)):(T=e,w=0,C.textContent=``,C.hidden=!1)};function D(e){requestAnimationFrame(D);let t=(e-l)/1e3,n=Math.min(.05,t);f+=(1e3/Math.max(1,e-l)-f)*.05,l=e,window.UJI?.tahan||tW?.tegak(hU===`main`,!vU.hidden&&vU.className===`utama`)||(h(n),iW&&!--iW&&x(),g(),E(e))}window.UJI={actions,posLighting,interactions,hemat:Ey,smb:e,karet:pU,byg:t,game:dU,pemain:aU,langit:uW,dunia:dW,lalin:fW,suara:fU,pasca:lW,cam:iU,r:nU,scene:rU,mulaiShift:aW,bingkai:g,A:eU,get fps(){return f},maju(e){for(let t=0;t<e*30;t++)h(1/30)},tahan:!1},wH(`#muat p`).textContent=`Menyiapkan kartu grafis`,await new Promise(e=>setTimeout(e,30)),performance.mark(`susun`),h(1/30),await xy(),await S(e=>v(60+39*e)),performance.mark(`gambar`),wH(`#muat`).remove(),hU===`muat`&&CU(),requestAnimationFrame(D)})();
