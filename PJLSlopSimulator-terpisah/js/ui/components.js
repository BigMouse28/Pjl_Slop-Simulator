// Komponen bersama untuk tampilan menu.
var iB=`1.2.0`.replace(/\.0$/,``);
var aB=`<svg viewBox="0 0 16 16" width="14" height="14" aria-label="Terkunci"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2h1v7h-9V7zm1.6 0h3.8V5a1.9 1.9 0 0 0-3.8 0z" fill="currentColor"/></svg>`;
var oB=(e,t,{aksi:n=``,kembali:r=`kembali`,atas:i=``}={})=>`<header><div>${i?`<p class="kecil">${i}</p>`:``}<h2>${e}</h2></div>${r?`<button class="tipis" data-a="${r}">Kembali</button>`:``}</header><div class="isi">${t}</div>${n?`<footer class="brs">${n}</footer>`:``}`;
var sB=(e,t,n=``)=>`<div class="baris"><span>${e}${n?`<small>${n}</small>`:``}</span><div class="kendali">${t}</div></div>`;
var cB=(e,t,n,r)=>`<div class="pil" role="radiogroup">${r.map(([r,i])=>`<label><input type="radio" name="p_${t}" data-${e}="${t}" value="${r}" ${String(n)===String(r)?`checked`:``}><span>${i}</span></label>`).join(``)}</div>`;
var lB=(e,t,n,r)=>`<select data-${e}="${t}" aria-label="${t}">${r.map(([e,t])=>`<option value="${e}" ${String(n)===String(e)?`selected`:``}>${t}</option>`).join(``)}</select>`;
var uB=(e,t,n,max=100,label=e)=>`<input type="range" min="${n}" max="${max}" value="${t}" data-k="${e}" aria-label="${label}"><output>${t}</output>`;
var dB=(e,t)=>`<input type="checkbox" class="sakelar" data-k="${e}" ${t?`checked`:``}>`;

export { aB, cB, dB, iB, lB, oB, sB, uB };
