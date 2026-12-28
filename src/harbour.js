'use strict';
function harbour(){
 const roof=(x,y,w,h,c='#fcf7e6')=>'<g transform="translate('+x+' '+y+')"><path fill="#c1cdb2" d="M0 0h'+w+'v'+(h+4)+'H0z"/><rect width="'+w+'" height="'+h+'" fill="'+c+'" rx="2" stroke="#ccd7c1"/><path fill="#172e43" opacity=".08" d="M2 '+(h/2)+'h'+(w-4)+'v'+(h/2-2)+'H2z"/></g>';
 const clump=(x,y,n)=>Array.from({length:n},(_,i)=>{
  const dx=(i*37%51),dy=(i*13%33),r=3+i%4;
  return '<g transform="translate('+(x+dx)+' '+(y+dy)+')"><circle cy="3" r="'+r+'" fill="#81b296"/><circle r="'+r+'" fill="'+['#8fc89c','#75c4a4','#a3cf92','#8ac997'][i%4]+'"/></g>';
 }).join('');
 const rd=['M-10 154 L187 152 L474 115 Q513 111 536 132 L670 226','M211 -10 L228 161 L251 251','M363 -20 L382 162','M9 288 L140 256 L256 262','M139 142 L142 263 L110 389','M322 465 L352 291 L489 194 L626 267','M334 330 L644 381','M471 453 L490 357 L493 201','M18 33 L170 39 L292 23 L491 25','M286 435 L561 422 L650 427'];
 const river='M-30 474 C196 492 260 371 291 264 S414 208 491 133 Q537 93 533 -40';
 const stroke=(d,width,color,more='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" '+more+'/>';
 let buildings='';
 const plots=[[12,54,3,1],[114,82,3,2],[10,176,2,2],[170,179,2,3],[258,48,3,1],[266,111,2,1],[401,38,3,1],[408,89,2,1],[24,308,3,1],[49,374,2,3],[156,280,2,2],[182,338,1,2],[295,418,2,1],[370,293,3,2],[426,361,2,3],[520,241,3,1],[530,316,3,2],[510,391,2,1],[578,14,2,4],[600,212,1,1]];
 for(const [x,y,n,m]of plots)for(let i=0;i<n;i++)for(let j=0;j<m;j++)buildings+=roof(x+i*30,y+j*19,14+((y+i*9+j*6)%12),8+((x+i*3+j*2)%6),['#f7efd6','#f9f3da','#f8e3c7','#f4f4e3'][(i+j+x)%4]);
 const bridge=(x,y,r)=>'<g transform="translate('+x+' '+y+') rotate('+r+')"><rect x="-87" y="-9" width="174" height="21" rx="3" fill="#416d82" opacity=".27"/><rect x="-87" y="-10" width="174" height="18" rx="2" fill="#fff9e8" stroke="#d3c59e" stroke-width="2"/><path d="M-86 0h172" stroke-dasharray="7 6" stroke="#bdae8c"/><path d="M-62 -10v18M60 -10v18" stroke="#a0a882" stroke-width="3"/></g>';
 const ferry=(x,y,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+')"><path d="M-24 -5L-36 -10 M-24 4L-36 9" stroke="#e5ffff" stroke-width="2"/><path d="M-13 -6H7L17 0L7 6H-13Z" fill="#fdfaf1" stroke="#68b7c6"/><rect x="-8" y="-4" width="10" height="8" rx="2" fill="#ec9950"/></g>';
 return '<svg viewBox="0 0 650 460" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+
 '<defs><pattern id="lawn" patternUnits="userSpaceOnUse" width="13" height="14"><circle cx="5" cy="4" r=".85" fill="#8dc48e"/></pattern><pattern id="wave" width="46" height="24" patternUnits="userSpaceOnUse"><path d="M2 12h12m7 -8h6m10 14h5" stroke="#c0ebf1" stroke-linecap="round" opacity=".7" stroke-width="2"/></pattern></defs>'+
 '<rect width="650" height="460" fill="#e3ead4"/><path fill="#cce7bc" d="M6 77h103v65H6zM152 275h115v132H151zM326 354h88v55h-90zM574 57h76v103h-76zM290 152h102v68H290z"/><rect width="650" height="460" fill="url(#lawn)" opacity=".22"/>'+
 rd.map(d=>stroke(d,15,'#d9ddc1')+stroke(d,12,'#fffcec')+stroke(d,1,'#ddd9bd','stroke-dasharray="4 7"')).join('')+buildings+
 [[11,88],[47,103],[156,311],[147,364],[302,158],[17,208],[352,359],[395,118],[589,108],[526,270],[580,266],[331,45]].map(([x,y])=>clump(x,y,10)).join('')+
 stroke(river,128,'#f6f2da')+stroke(river,110,'#91cbc8')+stroke(river,101,'#96d9e7')+stroke(river,97,'url(#wave)')+stroke(river,1.5,'#f1ffff','stroke-dasharray="2 9"')+
 bridge(273,306,21)+bridge(482,131,50)+ferry(206,407,-36)+ferry(357,193,-16)+ferry(524,44,-75)+
 '<g fill="#436758" font-size="13" letter-spacing="4" font-weight="bold"><text x="300" y="91">苇岸</text><text x="38" y="263">西堤</text><text x="502" y="370">南埠</text></g><text x="312" y="277" fill="#257297" font-weight="bold" font-size="12" transform="rotate(-64 312 277)" letter-spacing="6">岚水</text>'+
 '<g transform="translate(612 42)" stroke="#193b4d" fill="#fffdf4"><circle r="23" fill-opacity=".88"/><path d="M0 -9L-7 11L0 7L7 11Z" fill="#17445a"/><text y="-12" text-anchor="middle" font-size="9" stroke="none" fill="#173b51">N</text></g></svg>';
}
