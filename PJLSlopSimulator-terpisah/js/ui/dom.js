// Akses elemen halaman.
var wH=e=>document.querySelector(e);
var TH=e=>{let t=document.createElement(`template`);return t.innerHTML=e.trim(),t.content.firstChild};

export { TH, wH };
