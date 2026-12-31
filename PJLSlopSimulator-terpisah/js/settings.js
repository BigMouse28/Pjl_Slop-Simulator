// Nilai awal pengaturan dan penyimpanan progres lokal.
import { aI } from './audio/sound.js';
import { cz, hL } from './simulation/trains.js';

var EH=JSON.parse(localStorage.getItem(`pjl352`)||`{}`);
var eU=Object.assign({mutu:2,vol:90,nada:`ambulans`,motor:`terobos`,sens:50,kecepatanGerak:100,kecepatanKereta:100,petunjuk:!0,buka:0,nilai:{},simpanan:{}},EH);
eU.versi>=2||(eU.versi=2,eU.nada=`ambulans`),aI[eU.nada]||(eU.nada=`ambulans`),eU.coba={...cz,...eU.coba},hL[eU.coba.jenis]?.coba||(eU.coba.jenis=cz.jenis);
var tU=()=>localStorage.setItem(`pjl352`,JSON.stringify(eU));

export { eU, tU };
