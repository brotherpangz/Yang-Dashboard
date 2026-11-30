/* Kota UMBID 3D v3 (ct1) - dashboard project sebagai kota kecil perumahan Jepang. Geometri dari Blender (kota_data.js), WebGL2 sendiri, tanpa library luar. */
(function(){
"use strict";
if(window.__KOTA)return;window.__KOTA=3;
var D=document,W=window,PI=Math.PI;
function $(id){return D.getElementById(id)}
function mk(tag,cls,html){var e=D.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){var a=(seed>>>0)||1;return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(x,a,b){return x<a?a:x>b?b:x}
function lerp(a,b,t){return a+(b-a)*t}
function sstep(t){t=clamp(t,0,1);return t*t*(3-2*t)}
var LC={};
function col(h){var c=LC[h];if(c)return c;c=[Math.pow((h>>16&255)/255,2.2),Math.pow((h>>8&255)/255,2.2),Math.pow((h&255)/255,2.2)];LC[h]=c;return c}
function mixc(a,b,t){return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
function scl(a,k){return[a[0]*k,a[1]*k,a[2]*k]}
function hsl(h,s,l){var a=s*Math.min(l,1-l);function f(n){var k=(n+h*12)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))}return[Math.pow(f(0),2.2),Math.pow(f(8),2.2),Math.pow(f(4),2.2)]}
function pick(r,a){return a[Math.floor(r()*a.length)]}
function todayJkt(){var d=new Date(Date.now()+7*3600e3);return d.toISOString().slice(0,10)}
function hourJkt(){var d=new Date(Date.now()+7*3600e3);return d.getUTCHours()+d.getUTCMinutes()/60}
function lsg(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}}
function lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}

/* ---------- data project ---------- */
function projects(){try{return(typeof DATA!=="undefined"&&DATA&&DATA.length!=null)?DATA:[]}catch(e){return[]}}
function pstat(p){
 var T=p.tasks||[],n=T.length,done=0,blk=0,ip=0,risk=0,late=0,sum=0,td=todayJkt();
 for(var i=0;i<n;i++){var t=T[i],st=t.st||"";sum+=(+t.p||0);
  if(st==="Completed"){done++;continue}
  if(st==="Blocked")blk++;else if(st==="In Progress")ip++;else if(st==="At Risk")risk++;
  if(t.f&&t.f<td)late++}
 var pr=n?sum/n:0,lt=late;
 try{if(typeof stat==="function"){var s=stat(p);if(s&&isFinite(s.pr))pr=s.pr;if(s&&s.late!=null&&isFinite(+s.late))lt=+s.late}}catch(e){}
 var pt=null;try{if(typeof xpd==="function"){var d=xpd(p);if(d&&isFinite(+d.pr))pt=clamp(+d.pr/100,0,1)}}catch(e){}
 return{pr:clamp(pr,0,1),n:n,done:done,blk:blk,ip:ip,risk:risk,late:lt,pt:pt}}
function stageOf(pr){return pr>=0.995?4:pr>=0.8?3:pr>=0.5?2:pr>=0.2?1:0}
var STG=["Fondasi","Lantai 1","Lantai 2","Finishing","Selesai"];
var STGD=["Lahan dipagari, fondasi dicor, crane berdiri","Lantai pertama berdiri, perancah naik","Lantai kedua berdiri, crane masih bekerja","Bangunan berdiri, finishing di balik pagar proyek","Bangunan selesai dan sudah ramai"];

/* ---------- matriks ---------- */
function persp(fy,as,n,f){var t=1/Math.tan(fy/2),nf=1/(n-f);return[t/as,0,0,0,0,t,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0]}
function ortho(l,r,b,t,n,f){var lr=1/(l-r),bt=1/(b-t),nf=1/(n-f);return[-2*lr,0,0,0,0,-2*bt,0,0,0,0,2*nf,0,(l+r)*lr,(t+b)*bt,(f+n)*nf,1]}
function lookAt(e,c,up){var z0=e[0]-c[0],z1=e[1]-c[1],z2=e[2]-c[2],l=1/Math.hypot(z0,z1,z2);z0*=l;z1*=l;z2*=l;
 var x0=up[1]*z2-up[2]*z1,x1=up[2]*z0-up[0]*z2,x2=up[0]*z1-up[1]*z0;l=1/(Math.hypot(x0,x1,x2)||1);x0*=l;x1*=l;x2*=l;
 var y0=z1*x2-z2*x1,y1=z2*x0-z0*x2,y2=z0*x1-z1*x0;
 return[x0,y0,z0,0,x1,y1,z1,0,x2,y2,z2,0,-(x0*e[0]+x1*e[1]+x2*e[2]),-(y0*e[0]+y1*e[1]+y2*e[2]),-(z0*e[0]+z1*e[1]+z2*e[2]),1]}
function mmul(a,b){var o=new Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function minv(a){var a00=a[0],a01=a[1],a02=a[2],a03=a[3],a10=a[4],a11=a[5],a12=a[6],a13=a[7],a20=a[8],a21=a[9],a22=a[10],a23=a[11],a30=a[12],a31=a[13],a32=a[14],a33=a[15],
 b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32,
 det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!det)return null;det=1/det;
 return[(a11*b11-a12*b10+a13*b09)*det,(a02*b10-a01*b11-a03*b09)*det,(a31*b05-a32*b04+a33*b03)*det,(a22*b04-a21*b05-a23*b03)*det,(a12*b08-a10*b11-a13*b07)*det,(a00*b11-a02*b08+a03*b07)*det,(a32*b02-a30*b05-a33*b01)*det,(a20*b05-a22*b02+a23*b01)*det,(a10*b10-a11*b08+a13*b06)*det,(a01*b08-a00*b10-a03*b06)*det,(a30*b04-a31*b02+a33*b00)*det,(a21*b02-a20*b04-a23*b00)*det,(a11*b07-a10*b09-a12*b06)*det,(a00*b09-a01*b07+a02*b06)*det,(a31*b01-a30*b03-a32*b00)*det,(a20*b03-a21*b01+a22*b00)*det]}
function xf(m,x,y,z,w){return[m[0]*x+m[4]*y+m[8]*z+m[12]*w,m[1]*x+m[5]*y+m[9]*z+m[13]*w,m[2]*x+m[6]*y+m[10]*z+m[14]*w,m[3]*x+m[7]*y+m[11]*z+m[15]*w]}

/* ---------- shader ---------- */
/* material: 0 polos,1 apartemen,2 kantor,3 bata,4 kaca tirai,5 tabung kaca,7 kerangka baja,8 scaffolding,9 pagar proyek,10 rumput,11 jalan,12 trotoar,13 plaza,14 pasir,15 air,16 dinding batu,17 daun,18 atap kerikil,20 panel surya,22 boulevard,23 aspal polos,24 garis bahaya,25 rangka crane */
var VS="#version 300 es\n"+
"layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec4 aX;\n"+
"layout(location=4) in vec4 iA;layout(location=5) in vec4 iB;layout(location=6) in vec4 iC;layout(location=7) in vec4 iD;\n"+
"uniform mat4 uVP;uniform float uR[64];\n"+
"out vec3 vW;out vec3 vN;out vec3 vL;out vec3 vNL;out vec3 vC;out vec3 vSc;out vec4 vX;out float vE;out float vM;out float vS;\n"+
"void main(){vec3 p=aP*iB.xyz;vL=p;vNL=aN;vSc=iB.xyz;float c=cos(iA.w),s=sin(iA.w);\n"+
"vec3 r=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);vN=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);\n"+
"vec3 w=r+iA.xyz;if(iD.x>-.5){w.y*=uR[int(iD.x+.5)];}\n"+
"vW=w;bool pk=iD.z>.5;vC=iC.rgb*(pk?pow(aC,vec3(2.2)):aC);vX=aX;vE=iB.w;vM=pk?aX.x:(aX.w>.5?aX.w:iC.a);vS=iD.y;gl_Position=uVP*vec4(w,1.);}";
var FC="#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n"+
"in vec3 vW;in vec3 vN;in vec3 vL;in vec3 vNL;in vec3 vC;in vec3 vSc;in vec4 vX;in float vE;in float vM;in float vS;\n"+
"float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n"+
"float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}\n"+
"vec2 faceUV(out float hw){if(abs(vNL.x)>.5){hw=vSc.z*.5;return vec2(vL.z,vL.y);}hw=vSc.x*.5;return vec2(vL.x,vL.y);}\n"+
"bool hole(){float m=vM;\n"+
" if(m>6.5&&m<7.5){if(abs(vNL.y)>.5)return false;float hw;vec2 uv=faceUV(hw);float n=max(1.,floor(2.*hw/1.4));float cu=fract((uv.x+hw)/(2.*hw/n));float fv=fract(uv.y/1.15);return !(cu<.07||cu>.93||fv<.12||abs(uv.x)>hw-.13);}\n"+
" if(m>7.5&&m<8.5){if(abs(vNL.y)>.5)return true;float hw;vec2 uv=faceUV(hw);float cu=fract(uv.x/1.2+.5);float fv=fract(uv.y/1.15);bool pipe=cu<.05||fv<.06||abs(fract((uv.x+uv.y)/2.3)-.5)<.025;bool net=uv.y>vSc.y*.5;return !(pipe||net);}\n"+
" if(m>24.5&&m<25.5){float hw;vec2 uv=abs(vNL.y)>.5?vec2(vL.x,vL.z):faceUV(hw);vec2 f=fract(uv/.75);return !(f.x<.13||f.x>.87||f.y<.12||abs(f.x-f.y)<.09);}\n"+
" if(m>31.5&&m<32.5){vec2 g=vec2(vW.x+vW.z,vW.y)/.28;vec2 f=fract(g);return !(f.x<.2||f.y<.2);}\n"+
" if(m>32.5&&m<33.5){vec2 fc=floor(gl_FragCoord.xy);return mod(fc.x+fc.y,2.)<.5;}\n"+
" return false;}\n";
var FS=FC+
"uniform vec3 uSun,uSunC,uSky,uGnd,uFog,uCam;uniform float uFogD,uNight,uT,uShOn,uTexOn,uAgx,uExp;uniform sampler2DShadow uSh;uniform mat4 uLVP;uniform highp sampler2DArray uTx;\n"+
"float txd(float L,float tl){vec3 a=abs(vNL);vec2 uv=(a.x>a.y&&a.x>a.z)?vec2(-vL.z,vL.y):(a.z>a.y?vec2(vL.x,vL.y):vec2(vL.x,-vL.z));return dot(texture(uTx,vec3(uv/tl,L)).rgb,vec3(.3333))*2.;}\n"+
"vec3 txc(float L,float tl){vec3 a=abs(vNL);vec2 uv=(a.x>a.y&&a.x>a.z)?vec2(-vL.z,vL.y):(a.z>a.y?vec2(vL.x,vL.y):vec2(vL.x,-vL.z));return texture(uTx,vec3(uv/tl,L)).rgb*2.;}\n"+
"vec3 agxC(vec3 x){vec3 x2=x*x,x4=x2*x2;return 15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;}\n"+
"vec3 agx(vec3 v){mat3 m=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);v=m*v;v=clamp(log2(max(v,vec3(1e-10))),-12.47393,4.026069);v=(v+12.47393)/16.500999;v=agxC(v);\n"+
" float lu=dot(v,vec3(.2126,.7152,.0722));v=lu+(pow(max(v,0.),vec3(1.25))-lu)*1.08;\n"+
" mat3 im=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return pow(max(im*v,0.),vec3(2.2));}\n"+
"out vec4 o;\n"+
"float shadow(vec3 n){if(uShOn<.5)return 1.;vec4 p=uLVP*vec4(vW+n*.1,1.);vec3 q=p.xyz/p.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;\n"+
" float b=.0009;vec2 t=vec2(1.)/vec2(textureSize(uSh,0));float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSh,vec3(q.xy+vec2(float(i),float(j))*t*1.3,q.z-b));return s/9.;}\n"+
"vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}\n"+
"void main(){if(hole())discard;\n"+
" vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=vC;float m=vM;float glass=0.,lit=0.,spec=0.,water=0.;vec3 emc=vec3(1.,.78,.45);\n"+
" bool side=abs(vNL.y)<.5;\n"+
" if(m>.5&&m<5.5){\n"+
"  if(side){float hw;vec2 uv;\n"+
"   if(m>4.5){float r=vSc.x*.5;uv=vec2(atan(vL.z,vL.x)*r,vL.y);hw=1e4;}else uv=faceUV(hw);\n"+
"   float H=vSc.y,v=uv.y;float cw0=m<1.5?1.1:m<2.5?1.35:m<3.5?1.1:m<4.5?1.2:1.5;\n"+
"   float nc=hw>1e3?1.:max(1.,floor(2.*hw/cw0));float cw=hw>1e3?cw0:2.*hw/nc;float uu=uv.x+(hw>1e3?0.:hw);\n"+
"   float cu=floor(uu/cw),fu=fract(uu/cw),fl=floor(v/1.15),fv=fract(v/1.15);\n"+
"   bool top=v>H-.32,edge=hw<1e3&&abs(uv.x)>hw-.17;\n"+
"   float x0=.2,x1=.8,y0=.27,y1=.8;\n"+
"   if(m>1.5&&m<2.5){x0=.07;x1=.93;y0=.15;y1=.9;}if(m>2.5&&m<3.5){x0=.27;x1=.73;y0=.25;y1=.82;}if(m>3.5){x0=0.;x1=1.;y0=.22;y1=.97;}\n"+
"   bool shop=fl<.5&&(m<1.5||(m>2.5&&m<3.5))&&H>2.4;if(shop){x0=.05;x1=.95;y0=.06;y1=.8;}\n"+
"   bool inW=!top&&!edge&&fu>x0&&fu<x1&&fv>y0&&fv<y1;float aa=clamp((fwidth(uu/cw)+fwidth(v/1.15))*3.2-.35,0.,1.);float cover=(x1-x0)*(y1-y0);\n"+
"   if(m>2.5&&m<3.5&&!inW){float bv=v/.17;float bu=(uv.x+mod(floor(bv),2.)*.19)/.38;float mo=max(step(.86,fract(bv)),step(.92,fract(bu)));c*=mix(.88+.18*h21(floor(vec2(bu,bv))+vS),1.28,mo);}\n"+
"   if(!inW&&!top&&!edge&&m<3.5){if(fv<y0&&fv>y0-.08&&fu>x0-.05&&fu<x1+.05)c=c*1.18+.05;if(m<1.5&&fv>.95)c*=.88;}\n"+
"   if(m>3.5&&!inW)c*=.92;if(top)c=c*1.08+.02;if(edge)c*=.95;\n"+
"   if(inW){glass=1.;float mul=(m>1.5&&m<2.5)?step(abs(fu-.5),.02):(m>3.5)?step(fract(fu*2.),.035):0.;\n"+
"    float id=h21(vec2(floor(cu/(m>4.5?5.:m>3.5?3.:1.))+vS*17.,fl+vS*5.));lit=shop?1.:step(id,vE);if(mul>.5){glass=0.;c*=.7;}\n"+
"    emc=mix(vec3(1.,.76,.42),vec3(.82,.9,1.),step(.72,h21(vec2(fl,floor(cu/3.))+3.)));}\n"+
"   if(!top&&!edge&&aa>0.){glass=mix(glass,cover,aa);lit=mix(lit,vE*cover,aa);}\n"+
"  }else if(vNL.y>.5)c*=.84+.1*vn(vW.xz*2.);}\n"+
" else if(m>9.5&&m<10.5){c*=.84+.24*vn(vW.xz*.12)+.08*vn(vW.xz*1.1);}\n"+
" else if((m>10.5&&m<11.5)||(m>21.5&&m<23.5)){c*=.9+.12*vn(vW.xz*1.4);\n"+
"  if(m<22.9){float u=vX.x,v=vX.y,len=vX.z,hw=m>21.5?3.5:2.5;bool cr=(u>.5&&u<2.4)||(len-u>.5&&len-u<2.4);float mk=0.;\n"+
"   if(cr){if(fract(v/.7)<.5&&abs(v)<hw-.25)mk=1.;}else{if(abs(abs(v)-(hw-.32))<.07)mk=1.;if(m>21.5){if(abs(abs(v)-.14)<.055)mk=2.;}else if(abs(v)<.07&&fract(u/3.2)<.5)mk=1.;}\n"+
"   if(mk>1.5)c=vec3(.72,.5,.06);else if(mk>.5)c=vec3(.78);}}\n"+
" else if(m>11.5&&m<12.5){vec2 g=vW.xz/.55;vec2 f=fract(g);c*=(.9+.12*h21(floor(g)))*(f.x<.06||f.y<.06?.86:1.);}\n"+
" else if(m>12.5&&m<13.5){vec2 g=(side?vec2(vL.x+vL.z,vL.y):vL.xz)/.9;vec2 f=fract(g);c*=(.92+.09*h21(floor(g)+vS))*(f.x<.05||f.y<.05?.86:1.);}\n"+
" else if(m>13.5&&m<14.5){c*=.9+.14*vn(vW.xz*3.);}\n"+
" else if(m>14.5&&m<15.5){water=1.;}\n"+
" else if(m<.5&&vS<-.5){c*=.9+.1*vn(vW.xz*1.6+vW.y*2.3)+.05*vn(vW.xz*9.+vW.y*7.);}\n"+
" else if(m>15.5&&m<16.5){vec2 g=vec2((vX.x+vW.x*.3)/1.4,vW.y/.45);c*=(.86+.16*h21(floor(g)))*(fract(g.y)<.07?.8:1.);}\n"+
" else if(m>16.5&&m<17.5){c*=.78+.36*vn(vW.xz*1.1+vW.y*.8);if(vS<-.5)c*=.72+.4*smoothstep(-.6,.95,n.y);}\n"+
" else if(m>17.5&&m<18.5){c*=.84+.18*vn(vW.xz*5.);}\n"+
" else if(m>19.5&&m<20.5){vec2 f=fract(vL.xz/vec2(.45,.7));c=(f.x<.07||f.y<.07)?vec3(.62):vec3(.05,.09,.22);spec=.8;}\n"+
" else if(m>7.5&&m<8.5){float hw;vec2 uv=faceUV(hw);if(uv.y>vSc.y*.5&&fract(uv.x/1.2+.5)>.05&&fract(uv.y/1.15)>.06)c=vec3(.16,.42,.3)*(.85+.15*step(.5,fract(uv.x*2.)));}\n"+
" else if(m>8.5&&m<9.5){float hw;vec2 uv=faceUV(hw);float y=uv.y/vSc.y;c=y>.84?vec3(.92):(y<.1?c*.6:c);if(y>.72&&y<.8)c=vec3(.95,.95,.9);}\n"+
" else if(m>29.5&&m<30.5){glass=1.;lit=step(h21(floor(vW.xz/1.9)+floor(vW.y/2.8)*vec2(3.1,7.7)),.45);}\n"+
" else if(m>33.5&&m<34.5){glass=.55;lit=1.;}\n"+
" else if(m>23.5&&m<24.5){float hw;vec2 uv=side?faceUV(hw):vL.xz;c=fract((uv.x+uv.y)*1.5)<.5?vec3(.82,.1,.08):vec3(.95);}\n"+
" bool txd0=false;if(m>49.5&&m<65.5&&vS<-.5){float L=m-50.,tl=2.;if(m<50.5)tl=5.;else if(m>51.5&&m<52.5)tl=3.;else if(m>53.5&&m<54.5)tl=2.4;else if((m>54.5&&m<55.5)||(m>56.5&&m<57.5)||(m>60.5&&m<61.5))tl=2.5;else if(m>59.5&&m<60.5)tl=1.6;else if(m>64.5){L=13.;tl=2.6;}\n"+
"  if(uTexOn>.5)c*=txc(L,tl);txd0=true;if(abs(vNL.y)<.6){c*=1.-.15*(1.-clamp(vW.y/1.1,0.,1.));c*=1.-.12*smoothstep(.45,.75,vn(vL.xz*.6+vL.y*.4));}}\n"+
" if(!txd0&&(m>39.5||(m>22.5&&m<23.5&&vS<-.5))){vec3 tx=abs(n.y)>.97?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),n));float u=dot(vW,tx),v=vW.y;float fw=length(fwidth(vW));\n"+
"  if(m<23.5){float g=h21(floor(vW.xz*18.));c*=.9+.14*g*(1.-smoothstep(.02,.08,fw));float pa=vn(vW.xz*.22);c*=pa>.62?.9:1.;float ck=abs(vn(vW.xz*.45+3.)-.5);c*=1.-.16*(1.-smoothstep(.005,.013,ck))*(1.-smoothstep(.05,.2,fw));}\n"+
"  else if(m<40.5){c*=.9+.12*vn(vec2(u,v)*2.5)+.05*vn(vec2(u,v)*13.)*(1.-smoothstep(.03,.1,fw));if(abs(n.y)<.5){float st=vn(vec2(u*2.2,v*.35));c*=1.-.1*smoothstep(.5,.9,st);c*=.86+.14*smoothstep(0.,.7,v);}}\n"+
"  else if(m<41.5){float p=abs(n.y)<.5?v:u,fv=fract(p/.19),k=1.-smoothstep(.03,.1,fw);c*=mix(1.,(fv<.07?.7:1.)*(.9+.14*h21(vec2(floor(p/.19),floor(u/2.3)))),k);c*=.9+.13*vn(vec2(u*.7,p*22.))*k+.05;}\n"+
"  else if(m<42.5){float row=floor(v/.105),fv=fract(v/.105),fu=fract(u/.3+row*.5),k=1.-smoothstep(.02,.08,fw);c*=mix(.93,mix(.72,1.06,smoothstep(0.,.45,fv))*(fu<.07?.84:1.)*(.92+.12*h21(vec2(floor(u/.3+row*.5),row))),k);}\n"+
"  else if(m<43.5){float k=1.-smoothstep(.015,.06,fw);c*=mix(.95,.84+.2*(.5+.5*sin(u*41.9)),k);c*=.9+.16*vn(vec2(u*.8,v*3.));}\n"+
"  else if(m<44.5){vec2 f=fract(vW.xz/.6),id=floor(vW.xz/.6);float k=1.-smoothstep(.03,.12,fw);c*=mix(1.,(f.x<.04||f.y<.04?.8:1.)*(.92+.12*h21(id)),k);c*=.94+.08*vn(vW.xz*3.);}\n"+
"  else if(m<45.5){float fv=fract(v/.21),k=1.-smoothstep(.02,.08,fw);c*=mix(1.,fv<.09?.78:.94+.08*fv,k);c*=.95+.06*vn(vec2(u*1.5,v));}\n"+
"  else if(m<46.5){float row=floor(v/.2),fu=fract(u/.4+row*.5),fv=fract(v/.2),k=1.-smoothstep(.02,.08,fw);c*=mix(1.,(fu<.05||fv<.08?.78:1.)*(.92+.1*h21(vec2(floor(u/.4+row*.5),row))),k);}\n"+
"  else if(m<47.5){c*=.82+.3*h21(floor(vW.xz*14.))*(1.-smoothstep(.03,.1,fw))+.12*vn(vW.xz*.9);}\n"+
" }\n"+
" float d=max(dot(n,uSun),0.);float sh=shadow(n);vec3 amb=mix(uGnd,uSky,n.y*.5+.5);\n"+
" if(n.y<.6)amb*=.62+.38*smoothstep(0.,5.,vW.y);\n"+
" vec3 V=normalize(uCam-vW);vec3 cl;\n"+
" cl=c*(amb+uSunC*d*sh);if(spec>0.){vec3 h=normalize(V+uSun);cl+=uSunC*pow(max(dot(n,h),0.),50.)*spec*sh;}\n"+
" if(glass>0.){float fr=pow(1.-max(dot(n,V),0.),4.);vec3 gc=mix(vec3(.04,.075,.12),uSky*1.25+vec3(.02,.04,.07),.3+.62*fr);\n"+
"  vec3 h=normalize(V+uSun);gc+=uSunC*pow(max(dot(n,h),0.),90.)*sh;gc+=c*.08*(amb+uSunC*d*sh);gc*=(1.-uNight*.55);cl=mix(cl,gc,glass);}\n"+
" if(lit>0.)cl=mix(cl,emc*(1.5+2.5*uAgx),uNight*lit);\n"+
" if(m>30.5&&m<31.5)cl=mix(cl,(c*1.3+.12)*(1.+2.*uAgx*uNight),.2+.8*uNight);\n"+
" if(water>.5){float w1=sin(vW.x*.23+uT*1.1)*sin(vW.z*.19-uT*.9),w2=sin((vW.x-vW.z)*.7+uT*1.8)*.4,w3=vn(vW.xz*.12+uT*.06);\n"+
"  vec3 nn=normalize(vec3((w1+w2)*.07,1.,(w2-w1)*.05+(w3-.5)*.08));float fr=pow(1.-max(dot(nn,V),0.),3.);\n"+
"  vec3 wc=mix(c*(amb+uSunC*.35),uFog*1.05,.15+.6*fr);vec3 h=normalize(V+uSun);wc+=uSunC*pow(max(dot(nn,h),0.),140.)*1.8*sh;cl=wc*(.6+.4*sh);}\n"+
" if(vE>1.)cl=mix(cl,c*1.7+.08,clamp(vE-1.,0.,1.));else if(vE>0.&&(m<.5||m>5.5))cl=mix(cl,mix(c,vec3(1.,.82,.55),.6)*1.4,vE*uNight);\n"+
" if(uAgx>.5){cl=agx(cl*uExp);}else{cl=aces(cl*1.04);float lu=dot(cl,vec3(.2126,.7152,.0722));cl=max(mix(vec3(lu),cl,.86),0.);cl*=mix(vec3(1.035,1.,.94),vec3(1.),uNight);cl=mix(cl,cl*cl*(3.-2.*cl),.18);}float f=1.-exp(-uFogD*length(uCam-vW));cl=mix(cl,uFog,clamp(f,0.,1.));\n"+
" o=vec4(pow(cl,vec3(1./2.2)),1.);}";
var FSH=FC+"void main(){if(hole())discard;}";

/* ---------- warna ---------- */
var K={asph:col(0x4c5159),asph2:col(0x40454c),walk:col(0xd9d5cc),curb:col(0xbab6ad),grass:col(0x8fbf5a),grass2:col(0x7fb04e),dirt:col(0xa9825a),dirt2:col(0x8a6643),plaza:col(0xe6dfd2),sea:col(0x1f7fb0),wall:col(0xb5ada0),sand:col(0xeedcae),
 steel:col(0x8c98a5),primer:col(0xc9653a),hoard:col(0x2f6db3),crane:col(0xf2b92b),glassD:col(0x263646),pole:col(0x4b5563),lamp:col(0xffd58a),white:col(0xf7f6f2),red:col(0xe5484d),amber:col(0xffb020),
 trunk:col(0x8a6a48),bench:col(0x9a6b44),skin:col(0xf0c8a0),skin2:col(0xc89670),helmet:col(0xffcf26),vest:col(0xff7a1a),jeans:col(0x3b5b8c),dark:col(0x2a2f36),hl:col(0xfff6d8),tl:col(0xff3b30),cloud:col(0xffffff),cloudD:col(0x8a929c),rain:col(0xc6d6e6),
 rim:col(0xeef1f4),shibaO:col(0xd98a3d),shibaW:col(0xfaf3e6),shibaD:col(0x5a3a22),roofG:col(0x9a9890),water2:col(0x56b7e0)};
var FOL=[0x5f9e3a,0x6fae42,0x4f8f34,0x7dba4c,0x8cc152,0x5a9440];
var FILL=[0xf2e6d0,0xe8b89a,0xd9826a,0xcfdcea,0xf4d58d,0xece7de,0xbfd0ad,0xdcaaa2,0xa9c1d6,0xd6b088,0xf0c9a8,0xe3d3ec];
var ROOF=[0xc0563b,0x7d8b8c,0x5d6d7e,0xa0522d,0x2e6f9e,0x8e5a3c,0xb5483a];
var OFF=[0x9dbbd4,0x86a9c4,0xb3cadb,0x7f9fb7,0xa6c3c8,0xc7d4de];
var PRJ=[0xf4f6f9,0xe4ebf2,0xd6e4f0,0xf1ece4,0xdbeae6,0xeae6f2];
var CARC=[0xe8edf2,0x2b2f36,0xc7342f,0x3d6fb6,0x9aa3ad,0xf1c232,0x2f8f6b,0x7a4fb0,0xf08a3c,0xffffff,0x55606e];

/* ---------- state ---------- */
var S={open:false,built:false,cv:null,root:null,raf:0,t:0,last:0,lots:[],sel:-1,hov:-1,
 cam:{tx:0,tz:0,ty:0,yaw:-0.62,pitch:0.72,dist:190,gtx:0,gtz:0,gyaw:-0.62,gpitch:0.72,gdist:190},
 auto:lsg("kt_auto","1")==="1",dens:+lsg("kt_dens","1"),labels:lsg("kt_lbl","1")==="1",tmode:lsg("kt_tm","auto"),
 cars:[],peds:[],trucks:[],bcars:[],boats:[],birds:[],clouds:[],rain:[],fw:[],shiba:null,wheel:0,idle:0,snap:null,rise:new Float32Array(64),riseV:new Float32Array(64),weather:0,lay:null};
for(var _i=0;_i<64;_i++)S.rise[_i]=1;

/* ---------- WebGL ---------- */
var gl,PR,PS,U={},US={},MESH={},MN=["box","cyl","sph","gab","cone"],SC,PB,DY,CL,TER=null,SHF=null,SHT=null,SHN=2048;
function prog(vs,fs){function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
 var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p}
function initGL(cv){
 gl=cv.getContext("webgl2",{antialias:true,alpha:true,premultipliedAlpha:false,powerPreference:"high-performance"});if(!gl)return false;
 PR=prog(VS,FS);PS=prog(VS,FSH);
 ["uVP","uR","uSun","uSunC","uSky","uGnd","uFog","uCam","uFogD","uNight","uT","uShOn","uSh","uLVP","uTx","uTexOn","uAgx","uExp"].forEach(function(n){U[n]=gl.getUniformLocation(PR,n==="uR"?"uR[0]":n)});
 ["uVP","uR"].forEach(function(n){US[n]=gl.getUniformLocation(PS,n==="uR"?"uR[0]":n)});
 geoms();DY=new Layer(2048);CL=new Layer(256);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 try{SHT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,SHT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SHN,SHN);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  SHF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,SHF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,SHT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)SHF=null;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}catch(e){SHF=null}
 return true}
function geoms(){
 function put(name,P,N,I){var m={n:I.length};m.pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(P),gl.STATIC_DRAW);
  m.nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(N),gl.STATIC_DRAW);
  m.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);MESH[name]=m}
 var P=[],N=[],I=[];
 [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(function(n){var u=n[0]?[0,1,0]:n[1]?[0,0,1]:[1,0,0],v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],b=P.length/3;
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){P.push(n[0]*.5+u[0]*q[0]*.5+v[0]*q[1]*.5,n[1]*.5+u[1]*q[0]*.5+v[1]*q[1]*.5+.5,n[2]*.5+u[2]*q[0]*.5+v[2]*q[1]*.5);N.push(n[0],n[1],n[2])});I.push(b,b+1,b+2,b,b+2,b+3)});
 put("box",P,N,I);
 P=[];N=[];I=[];var sg=20,i,a;
 for(i=0;i<=sg;i++){a=i/sg*PI*2;var c=Math.cos(a),s=Math.sin(a);P.push(c*.5,0,s*.5,c*.5,1,s*.5);N.push(c,0,s,c,0,s)}
 for(i=0;i<sg;i++){var b=i*2;I.push(b,b+1,b+3,b,b+3,b+2)}
 var tb=P.length/3;P.push(0,1,0);N.push(0,1,0);for(i=0;i<=sg;i++){a=i/sg*PI*2;P.push(Math.cos(a)*.5,1,Math.sin(a)*.5);N.push(0,1,0)}for(i=0;i<sg;i++)I.push(tb,tb+1+i,tb+2+i);
 var bb=P.length/3;P.push(0,0,0);N.push(0,-1,0);for(i=0;i<=sg;i++){a=i/sg*PI*2;P.push(Math.cos(a)*.5,0,Math.sin(a)*.5);N.push(0,-1,0)}for(i=0;i<sg;i++)I.push(bb,bb+2+i,bb+1+i);
 put("cyl",P,N,I);
 P=[];N=[];I=[];var la=9,lo=14,j;
 for(i=0;i<=la;i++){var th=i/la*PI;for(j=0;j<=lo;j++){var ph=j/lo*PI*2,x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);P.push(x*.5,y*.5+.5,z*.5);N.push(x,y,z)}}
 for(i=0;i<la;i++)for(j=0;j<lo;j++){var q=i*(lo+1)+j;I.push(q,q+lo+1,q+1,q+1,q+lo+1,q+lo+2)}
 put("sph",P,N,I);
 P=[];N=[];I=[];function quad(p,n){var b=P.length/3;p.forEach(function(v){P.push(v[0],v[1],v[2]);N.push(n[0],n[1],n[2])});I.push(b,b+1,b+2,b,b+2,b+3)}
 function tri(p,n){var b=P.length/3;p.forEach(function(v){P.push(v[0],v[1],v[2]);N.push(n[0],n[1],n[2])});I.push(b,b+1,b+2)}
 var sl=1/Math.hypot(1,.5);quad([[-.5,0,-.5],[-.5,0,.5],[0,1,.5],[0,1,-.5]],[-sl,.5*sl,0]);
 quad([[.5,0,.5],[.5,0,-.5],[0,1,-.5],[0,1,.5]],[sl,.5*sl,0]);tri([[-.5,0,.5],[.5,0,.5],[0,1,.5]],[0,0,1]);tri([[.5,0,-.5],[-.5,0,-.5],[0,1,-.5]],[0,0,-1]);quad([[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5]],[0,-1,0]);
 put("gab",P,N,I);
 P=[];N=[];I=[];sg=14;for(i=0;i<sg;i++){var a0=i/sg*PI*2,a1=(i+1)/sg*PI*2,am=(a0+a1)/2,nl=1/Math.hypot(1,.5);tri([[Math.cos(a0)*.5,0,Math.sin(a0)*.5],[0,1,0],[Math.cos(a1)*.5,0,Math.sin(a1)*.5]],[Math.cos(am)*nl,.5*nl,Math.sin(am)*nl]);tri([[0,0,0],[Math.cos(a0)*.5,0,Math.sin(a0)*.5],[Math.cos(a1)*.5,0,Math.sin(a1)*.5]],[0,-1,0])}
 put("cone",P,N,I)}
function Batch(m,cap){this.m=m;this.cap=cap;this.a=new Float32Array(cap*16);this.n=0;this.dirty=true;
 this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,m.pb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,m.nb);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);
 gl.disableVertexAttribArray(2);gl.disableVertexAttribArray(3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);
 this.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,this.a.byteLength,gl.DYNAMIC_DRAW);
 for(var i=0;i<4;i++){gl.enableVertexAttribArray(4+i);gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(4+i,1)}
 gl.bindVertexArray(null)}
Batch.prototype.add=function(x,y,z,ry,sx,sy,sz,c,em,mat,lot,seed){if(this.n>=this.cap)this.grow();var a=this.a,o=this.n++*16;
 a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=ry||0;a[o+4]=sx;a[o+5]=sy;a[o+6]=sz;a[o+7]=em||0;a[o+8]=c[0];a[o+9]=c[1];a[o+10]=c[2];a[o+11]=mat||0;a[o+12]=lot==null?-1:lot;a[o+13]=seed||0;a[o+14]=0;a[o+15]=0;this.dirty=true};
Batch.prototype.grow=function(){var na=new Float32Array(this.cap*32);na.set(this.a);this.a=na;this.cap*=2;gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,na.byteLength,gl.DYNAMIC_DRAW)};
Batch.prototype.draw=function(){if(!this.n)return;gl.bindVertexArray(this.vao);
 if(this.dirty){gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.a,0,this.n*16);this.dirty=false}
 gl.drawElementsInstanced(gl.TRIANGLES,this.m.n,gl.UNSIGNED_SHORT,0,this.n)};
function Layer(cap){var b=this.b={};MN.forEach(function(n){b[n]=new Batch(MESH[n],n==="box"?cap:Math.max(256,cap>>2))})}
Layer.prototype.clear=function(){for(var k in this.b){this.b[k].n=0;this.b[k].dirty=true}};
Layer.prototype.add=function(m,x,y,z,ry,sx,sy,sz,c,em,mat,lot,seed){this.b[m].add(x,y,z,ry,sx,sy,sz,c,em,mat,lot,seed)};
Layer.prototype.draw=function(){for(var k in this.b)this.b[k].draw()};
Layer.prototype.count=function(){var n=0;for(var k in this.b)n+=this.b[k].n;return n};
/* tambah objek dengan offset lokal yang ikut rotasi */
function addR(L,m,px,py,pz,ry,lx,ly,lz,lr,sx,sy,sz,c,em,mat,lot,seed){var cs=Math.cos(ry),sn=Math.sin(ry);L.add(m,px+cs*lx+sn*lz,py+ly,pz-sn*lx+cs*lz,ry+(lr||0),sx,sy,sz,c,em,mat,lot,seed)}

/* terrain mesh (jalan, pulau) */
function TMesh(){this.p=[];this.n=[];this.c=[];this.x=[];this.i=[]}
TMesh.prototype.v=function(x,y,z,nx,ny,nz,c,u,v,len,mat){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(c[0],c[1],c[2]);this.x.push(u||0,v||0,len||0,mat||0);return this.p.length/3-1};
TMesh.prototype.q=function(a,b,c,d){this.i.push(a,b,c,a,c,d)};
TMesh.prototype.upload=function(){var t=this;if(t.vao)return;t.vao=gl.createVertexArray();gl.bindVertexArray(t.vao);
 [[t.p,3],[t.n,3],[t.c,3],[t.x,4]].forEach(function(q,k){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q[0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,q[1],gl.FLOAT,false,0,0)});
 for(var k=4;k<8;k++)gl.disableVertexAttribArray(k);var ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(t.i),gl.STATIC_DRAW);t.cnt=t.i.length;gl.bindVertexArray(null)};
TMesh.prototype.draw=function(){if(!this.vao)return;gl.bindVertexArray(this.vao);gl.vertexAttrib4f(4,0,0,0,0);gl.vertexAttrib4f(5,1,1,1,0);gl.vertexAttrib4f(6,1,1,1,0);gl.vertexAttrib4f(7,-1,0,0,0);gl.drawElements(gl.TRIANGLES,this.cnt,gl.UNSIGNED_INT,0)};

/* ---------- tata kota ---------- */
function sup(t,a,b,n){var c=Math.cos(t),s=Math.sin(t);return[a*Math.sign(c)*Math.pow(Math.abs(c),2/n),b*Math.sign(s)*Math.pow(Math.abs(s),2/n)]}
function insideSup(x,z,a,b,n){return Math.pow(Math.abs(x/a),n)+Math.pow(Math.abs(z/b),n)}
function plLen(pts){var c=[0];for(var i=1;i<pts.length;i++)c.push(c[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return c}
function plAt(e,s){var c=e.cum,p=e.pts;s=clamp(s,0,e.len);var lo=0,hi=c.length-1;while(hi-lo>1){var mid=(lo+hi)>>1;if(c[mid]<=s)lo=mid;else hi=mid}
 var seg=c[hi]-c[lo]||1,t=(s-c[lo])/seg,a=p[lo],b=p[hi],dx=(b[0]-a[0])/seg,dz=(b[1]-a[1])/seg;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,dx,dz]}
/* ---------- data kota Jepang (geometri hasil ekspor Blender) ---------- */
function txLoad(){S._txL=1;var A=W.__KOTA_TEX;if(!A){var sc=D.createElement("script");sc.src="tex_data.js";sc.async=true;sc.onload=function(){if(W.__KOTA_TEX){S._txL=0}};D.head.appendChild(sc);return}var n=A.length,done=0,ims=[];A.forEach(function(b,i){var im=new Image();im.onload=function(){ims[i]=im;if(++done===n){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.SRGB8_ALPHA8,512,512,n);
 ims.forEach(function(m,k){gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,m)});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 var ex=gl.getExtension("EXT_texture_filter_anisotropic");if(ex)gl.texParameterf(gl.TEXTURE_2D_ARRAY,ex.TEXTURE_MAX_ANISOTROPY_EXT,8);S.tx=t}};im.src="data:image/webp;base64,"+b})}
var KJ=null;
function kjLoad(cb){if(KJ||S.kjErr){cb();return}(S._kjCb||(S._kjCb=[])).push(cb);if(S._kjL)return;S._kjL=1;
 function done(buf){try{if(!buf)throw S.kjErr||new Error("Data kota kosong");kjInit(buf)}catch(e){S.kjErr=e}var a=S._kjCb||[];S._kjCb=[];a.forEach(function(f){f()})}
 function dec(){var b64=W.__KOTA_JP_GZ;if(!b64){S.kjErr=new Error("Data kota tidak ditemukan");done(null);return}
  if(typeof DecompressionStream==="undefined"){S.kjErr=new Error("Browser ini belum mendukung DecompressionStream");done(null);return}
  try{var bin=atob(b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
   new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer().then(done,function(e){S.kjErr=e;done(null)})}catch(e){S.kjErr=e;done(null)}}
 if(W.__KOTA_JP_GZ)dec();else{var sc=D.createElement("script");sc.src="kota_data.js";sc.async=true;sc.onload=dec;sc.onerror=function(){S.kjErr=new Error("kota_data.js gagal dimuat");done(null)};D.head.appendChild(sc)}}
function kjInit(buf){var dv=new DataView(buf),hl=dv.getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl))),base=(8+hl+3)&~3,M={};
 Object.keys(H.mesh).forEach(function(nm){M[nm]=H.mesh[nm].map(function(ch){var o={n:ch.ni};o.vao=gl.createVertexArray();gl.bindVertexArray(o.vao);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(buf,base+ch.p,ch.nv*3),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0);
  b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Int8Array(buf,base+ch.n,ch.nv*4),gl.STATIC_DRAW);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,4,0);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.BYTE,false,4,3);
  b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,base+ch.c,ch.nv*4),gl.STATIC_DRAW);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.UNSIGNED_BYTE,true,4,0);
  for(var q=4;q<8;q++)gl.disableVertexAttribArray(q);
  b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(buf,base+ch.i,ch.ni),gl.STATIC_DRAW);gl.bindVertexArray(null);return o})});
 KJ={H:H,M:M,q:1/H.q}}
function kjDraw(nm,x,y,z,ry,lot){var L=KJ&&KJ.M[nm];if(!L)return;var q=(KJ.H.qm&&KJ.H.qm[nm])?1/KJ.H.qm[nm]:KJ.q;gl.vertexAttrib4f(4,x,y,z,ry);gl.vertexAttrib4f(5,q,q,q,0);gl.vertexAttrib4f(6,1,1,1,0);gl.vertexAttrib4f(7,lot==null?-1:lot,-1,1,0);
 for(var i=0;i<L.length;i++){gl.bindVertexArray(L[i].vao);gl.drawElements(gl.TRIANGLES,L[i].n,gl.UNSIGNED_SHORT,0)}}
function kjDrawAll(){if(!KJ)return;kjDraw("static",0,0,0,0,null);
 S.lots.forEach(function(L){var lid=Math.min(L.k,63);if(L.p&&L.stage<3)kjDraw("kon"+L.stage,L.x,0,L.z,L.ry,lid);else kjDraw(L.mesh,L.x,0,L.z,L.ry,lid);if(L.p&&L.stage===3)kjDraw("pagar",L.x,0,L.z,L.ry,lid)});
 var T=S.train;if(T)kjDraw("kereta",T.x,0.18,-28.7,0,null);
 for(var ai=0;ai<ACT.length;ai++){var a=ACT[ai];kjDraw(a[0],a[1],a[2],a[3],a[4],null)}}
var ACT=[];function act(nm,x,y,z,ry){ACT.push([nm,x,y,z,ry])}
function hasAct(){return !!(KJ&&KJ.M.p0a&&KJ.M.car0)}

/* ---------- tata kota: jalan (koordinat web: x, z = -y Blender) ---------- */
function layout(){if(S.lay)return S.lay;var Y={a:54,b:54,nodes:[],edges:[]};
 /* KOMOREBI: polyline jalan dari Blender (x,y) -> web (x,-y) */
 function node(x,by,r){Y.nodes.push({x:x,z:-by,r:r||1.5,e:[]});return Y.nodes.length-1}
 function edge(a,b,hw,mid){var A=Y.nodes[a],B=Y.nodes[b],pts=[[A.x,A.z]];(mid||[]).forEach(function(m){pts.push([m[0],-m[1]])});pts.push([B.x,B.z]);var e={a:a,b:b,pts:pts,hw:hw,cum:plLen(pts)};e.len=e.cum[e.cum.length-1];e.id=Y.edges.length;Y.edges.push(e);A.e.push(e.id);B.e.push(e.id);return e}
 var Mw=node(-50,-6),J=node(-22,-1.68,3),X=node(12.05,1.84,3.5),Me=node(50,-4.5),Ss=node(8.5,-50),Sa=node(12.63,19.8,2.2),Sn=node(11.5,50),Ls=node(-29.5,-50),Aw=node(-28,18);
 edge(Mw,J,3,[[-30,-3.2]]);edge(J,X,3,[[-10,0.6],[10,2]]);edge(X,Me,3,[[30,0.4]]);
 edge(Ss,X,2.5,[[10.5,-25],[12,0]]);edge(X,Sa,2.5);edge(Sa,Sn,2.5,[[12.8,25]]);
 edge(J,Ls,2,[[-22,-3],[-22.8,-18],[-25.5,-34]]);edge(Aw,Sa,1.25,[[-10,19],[10.2,19.8]]);
 Y.entry=Me;Y.plaza=[20,9.5];
 Y.vend=[[15.7,-5.6],[15.7,-6.65],[15.7,-7.7]].map(function(v){return[v[0],-v[1]]});
 Y.seats=[[16.3,-11.8],[16.3,-12.6]].map(function(v){return[v[0],0.1,-v[1],PI]});
 Y.cross=[];
 return S.lay=Y}

/* ---------- kavling project ---------- */
function buildProjects(){var Y=layout(),A0=projects(),SL=KJ.H.slots;S.lots=[];
 var PORD=[3,21,19,16,14,1,20,10,11,6,17,13,9,15,18,4,12,8,0,2,5,7],RK={};PORD.forEach(function(si,r){RK[si]=r});
 SL.forEach(function(sl,k){var p=(RK[k]!=null?A0[RK[k]]:null)||null,cs=Math.cos(sl.ry),sn=Math.sin(sl.ry),L={k:k,x:sl.x,z:sl.z,ry:sl.ry,kind:sl.kind,mesh:"slot"+(k<10?"0":"")+k,p:p,hx:sl.hx,hz:sl.hz,cs:cs,sn:sn};
  L.W=function(lx,ly){var X=lx,Zl=-ly;return[sl.x+cs*X+sn*Zl,sl.z-sn*X+cs*Zl]};
  var f=L.W(0,-7.5),best=null;Y.edges.forEach(function(e){for(var g=0;g<e.pts.length-1;g++){var A=e.pts[g],B=e.pts[g+1],dx=B[0]-A[0],dz=B[1]-A[1],l2=dx*dx+dz*dz,t=clamp(((f[0]-A[0])*dx+(f[1]-A[1])*dz)/l2,0,1),d=Math.hypot(A[0]+dx*t-f[0],A[1]+dz*t-f[1]),sv=clamp(e.cum[g]+t*Math.sqrt(l2),e.len*0.04,e.len*0.96);if(!best||d<best.d)best={d:d,e:e.id,s:sv}}});
  L.e=best.e;L.s=best.s;
  if(p){L.st=pstat(p);L.stage=stageOf(L.st.pr)}else{L.st=null;L.stage=4}
  var con=L.p&&L.stage<3;L.top=con?0.35+Math.max(L.stage,1)*2.8+1:sl.top;L.hitH=con?L.top+4:L.top;S.lots.push(L)})}

/* ---------- kendaraan & warga ---------- */
var CARK=[0xf2f2ee,0xf2f2ee,0xdfe3e6,0x9db8d2,0xb7c9a8,0xc96a5a,0xe9d9a8,0x3a3f46,0xc8cdd2];
var SHIRT=[0xe9e4da,0x6f8fb5,0xc96a5a,0x8aa577,0xe3c07a,0x7b6a8e,0xd9a0a8,0x4f6d7a,0xffffff];
var HAIR=[0x26221f,0x3a2c22,0x4a3a2c,0x1d1d20,0x6b5544,0x8c8c8c];
function nextEdgeCar(nodeId,fromEdge){var Y=S.lay,nd=Y.nodes[nodeId],opts=nd.e.filter(function(e){return e!==fromEdge&&Y.edges[e].hw>=1.5});if(!opts.length)return fromEdge;return opts[Math.floor(Math.random()*opts.length)]}
function nextEdge(nodeId,fromEdge){var Y=S.lay,nd=Y.nodes[nodeId],opts=nd.e.filter(function(e){return e!==fromEdge});if(!opts.length)opts=nd.e;return opts[Math.floor(Math.random()*opts.length)]}
function carPose(c){var Y=S.lay,e=Y.edges[c.e],s=c.dir>0?c.s:e.len-c.s,q=plAt(e,s),dx=q[2]*c.dir,dz=q[3]*c.dir,lx=dz,lz=-dx,off=e.hw*0.5;return{x:q[0]+lx*off,z:q[1]+lz*off,ry:Math.atan2(-dz,dx)}}
function bfsNodes(a,b){var Y=S.lay,prev={},q=[a],seen={};seen[a]=1;while(q.length){var c=q.shift();if(c===b)break;Y.nodes[c].e.forEach(function(eid){var e=Y.edges[eid],o=e.a===c?e.b:e.a;if(!seen[o]){seen[o]=1;prev[o]=[c,eid];q.push(o)}})}
 var path=[],c2=b;while(c2!==a&&prev[c2]){path.unshift(prev[c2][1]);c2=prev[c2][0]}return path}
function mkCar(e,dir,s,kind,c){return{e:e,dir:dir,s:s,v:0,max:kind==="bus"?5:5+Math.random()*2.5,kind:kind,c:c,x:0,z:0,ry:0,init:false,park:0,life:-1,route:null,stopAt:-1}}
function spawnLife(){var Y=S.lay,r=rng(1234),i,e;S.cars=[];var nC=10;
 for(i=0;i<nC;i++){do{e=Math.floor(r()*Y.edges.length)}while(Y.edges[e].hw<1.5);var kind=r()<0.12?"van":"car";S.cars.push(mkCar(e,r()<0.5?1:-1,r()*Y.edges[e].len,kind,col(kind==="van"?0xf2f2ee:pick(r,CARK))))}
 S.peds=[];var nP=S.lowq?24:36;
 for(i=0;i<nP;i++){e=Math.floor(r()*Y.edges.length);var ty=r(),kind=ty<0.3?"pelajar":ty<0.55?"pekerja":"warga";
  S.peds.push({e:e,sd:r()<0.5?1:-1,s:2+r()*(Y.edges[e].len-4),dir:r()<0.5?1:-1,sp:1.1+r()*0.4,ph:r()*6,kind:kind,rr:r(),
   c:col(kind==="pelajar"?0x2b3a55:kind==="pekerja"?0xf4f4f0:pick(r,SHIRT)),leg:col(kind==="pelajar"?(r()<0.5?0x2b3a55:0x3d4048):kind==="pekerja"?0x3a3f46:pick(r,[0x3b5b8c,0x3a3f46,0x8a7a62,0x5a5048])),
   k:col(r()<0.5?0xf0c8a0:0xdcae86),hair:col(pick(r,HAIR)),bag:kind==="pelajar",stop:0,vend:-1})}
 S.bikes=[];var nB=7;for(i=0;i<nB;i++){e=Math.floor(r()*Y.edges.length);var tb=r();S.bikes.push({e:e,dir:r()<0.5?1:-1,s:r()*Y.edges[e].len,sp:3.2+r()*1.4,ph:r()*6,rr:r(),kind:tb<0.4?"pelajar":"warga",
  c:col(pick(r,[0xc0392b,0x2f6db5,0xf2f2ee,0x3f9a5c,0xe8c547,0x26282b])),sh:col(tb<0.4?0x2b3a55:pick(r,SHIRT)),k:col(r()<0.5?0xf0c8a0:0xdcae86),hair:col(pick(r,HAIR)),x:0,z:0,ry:0,init:false})}
 S.lots.forEach(function(L){L.wk=[];if(!L.p||L.stage>=3)return;var n=clamp(L.st.ip*2+2,2,7);for(var j=0;j<n;j++)L.wk.push({lx:(r()-0.5)*7,lz:(r()-0.5)*6+1,tx:0,tz:1,w:r()*2,ph:r()*6,ry:0,sit:L.st.blk>0})});
 S.birds=[];for(i=0;i<14;i++)S.birds.push({a:r()*6.28,rad:20+r()*40,y:16+r()*12,sp:0.12+r()*0.1,cx:(r()-0.5)*60,cz:(r()-0.5)*40,ph:r()*6});
 S.clouds=[];for(i=0;i<12;i++){var parts=[];for(var j=0;j<5;j++)parts.push([(r()-0.5)*12,r()*2.5,(r()-0.5)*7,6+r()*6,4+r()*3,5+r()*5]);S.clouds.push({x:(r()-0.5)*400,z:(r()-0.5)*260,y:52+r()*18,p:parts,sp:1.2+r()*1.5})}
 S.rain=[];for(i=0;i<300;i++)S.rain.push({x:(r()-0.5)*150,y:r()*50,z:(r()-0.5)*120,v:26+r()*8});
 S.train=null;
 S.shiba={x:Y.plaza[0]+3,z:Y.plaza[1],ry:0,path:[],hop:0,ph:0,mode:"wander",wait:2,walk:0};S.trucks=[]}
function stepCars(dt){var Y=S.lay,cars=S.cars.concat(S.trucks);
 for(var i=0;i<cars.length;i++){var c=cars[i],e=Y.edges[c.e],rem=e.len-c.s,want=c.max;if(c.park>0){c.park-=dt;want=0}
  else{if(c.stopAt>=0){var dd=c.stopAt-c.s;if(dd<6)want=Math.max(0,dd*1.2);if(dd<0.3){c.mission=0;c.park=6;c.stopAt=-1;c.life=40;var Lt=S.lots[c.target];if(Lt){sparkle(Lt.x,1.5,Lt.z,0xffd24a,30)}}}
   for(var j=0;j<cars.length;j++){if(i===j)continue;var o=cars[j];if(o.off)continue;if(o.e===c.e&&o.dir===c.dir&&o.s>c.s&&o.s-c.s<5.5){want=Math.min(want,Math.max(0,(o.s-c.s-4.2)*2))}
    else if(c.init&&o.init){var ox=o.x-c.x,oz=o.z-c.z,od=Math.hypot(ox,oz);if(od<6.5){var hx=Math.cos(c.ry),hz=-Math.sin(c.ry),fw=ox*hx+oz*hz,lat=Math.abs(-ox*hz+oz*hx);if(fw>0.5&&lat<2.4)want=Math.min(want,Math.max(0,(fw-4.8)*2))}}}
   if(rem<5)want=Math.min(want,3)}
  c.v+=(want-c.v)*Math.min(1,dt*(want<c.v?5:1.4));c.s+=c.v*dt;
  if(c.s>=e.len){var nodeId=c.dir>0?e.b:e.a,ne;if(c.route&&c.route.length)ne=c.route.shift();else ne=c.mission||c.kind==="truck"?nextEdge(nodeId,c.e):nextEdgeCar(nodeId,c.e);
   var E2=Y.edges[ne];c.s=Math.max(0,c.s-e.len);c.e=ne;c.dir=E2.a===nodeId?1:-1;if(c.mission&&c.target!=null&&(!c.route||!c.route.length)&&S.lots[c.target]&&ne===S.lots[c.target].e){var Lz=S.lots[c.target];c.stopAt=c.dir>0?Lz.s:E2.len-Lz.s}}
  if(c.life>0){c.life-=dt;if(c.life<=0)c.dead=1}
  var q=carPose(c);if(!c.init){c.x=q.x;c.z=q.z;c.ry=q.ry;c.init=true}var k=Math.min(1,dt*9);c.x+=(q.x-c.x)*k;c.z+=(q.z-c.z)*k;var dr=q.ry-c.ry;while(dr>PI)dr-=2*PI;while(dr<-PI)dr+=2*PI;c.ry+=dr*Math.min(1,dt*8)}
 S.trucks=S.trucks.filter(function(t){return!t.dead})}
function sendTruck(k){var Y=S.lay,L=S.lots[k];if(!L)return;var e0=Y.nodes[Y.entry].e[0],E0=Y.edges[e0],dir=E0.a===Y.entry?1:-1,from=dir>0?E0.b:E0.a,LE=Y.edges[L.e];
 var tr=mkCar(e0,dir,0,"truck",col(0xf08a3c));tr.max=7;tr.target=k;tr.mission=1;
 if(e0===L.e){tr.stopAt=dir>0?L.s:E0.len-L.s;tr.route=[]}else{var pa=bfsNodes(from,LE.a),pb=bfsNodes(from,LE.b);if(pb.length<pa.length)tr.route=pb.concat([L.e]);else tr.route=pa.concat([L.e])}
 S.trucks.push(tr)}
function drawCar(L,c,night,y){y=(y||0)+0.05;var x=c.x,z=c.z,ry=c.ry,kd=c.kind,cc=c.c,hl=night>0.3?2:0;function q(m,lx,ly,lz,sx,sy,sz,cl,em){addR(L,m,x,y,z,ry,lx,ly,lz,0,sx,sy,sz,cl,em)}
 q("box",1.05,0.08,0.52,0.56,0.5,0.22,K.dark);q("box",1.05,0.08,-0.52,0.56,0.5,0.22,K.dark);q("box",-1.05,0.08,0.52,0.56,0.5,0.22,K.dark);q("box",-1.05,0.08,-0.52,0.56,0.5,0.22,K.dark);
 if(kd==="truck"){q("box",1.1,0.3,0,1.2,1.45,1.46,cc);q("box",1.18,1.0,0,1.06,0.52,1.48,K.glassD);q("box",-0.62,0.3,0,2.15,0.5,1.46,col(0xd9dcdf));q("box",-0.62,0.8,0,1.95,0.62,1.3,col(0x9a7a52));
  q("box",-0.62,1.42,0,1.8,0.08,1.2,col(0x6f8a5a));q("box",1.71,0.55,0.45,0.04,0.16,0.26,K.hl,hl);q("box",1.71,0.55,-0.45,0.04,0.16,0.26,K.hl,hl);return}
 if(kd==="van"){q("box",0,0.3,0,3.38,1.55,1.46,cc);q("box",0.2,1.05,0,3.0,0.55,1.48,K.glassD);q("box",1.6,1.05,0,0.22,0.55,1.3,K.glassD)}
 else{q("box",0,0.3,0,3.38,0.72,1.46,cc);q("box",-0.25,1.02,0,2.55,0.68,1.4,cc);q("box",-0.25,1.06,0,2.6,0.5,1.42,K.glassD);q("box",1.0,1.0,0,0.18,0.5,1.3,K.glassD)}
 q("box",1.7,0.62,0.48,0.04,0.14,0.28,K.hl,hl);q("box",1.7,0.62,-0.48,0.04,0.14,0.28,K.hl,hl);q("box",-1.7,0.66,0.52,0.04,0.2,0.18,K.tl,hl?1.7:0.4);q("box",-1.7,0.66,-0.52,0.04,0.2,0.18,K.tl,hl?1.7:0.4)}
function drawPerson(L,x,y,z,ry,ph,shirt,skin,leg,helm,sit,hair,bag){var s=Math.sin(ph)*0.17,a=Math.sin(ph)*0.22;function q(lx,ly,lz,sx,sy,sz,c){addR(L,"box",x,y,z,ry,lx,ly,lz,0,sx,sy,sz,c)}hair=hair||K.dark;
 if(sit){q(0.2,0.42,0.1,0.44,0.15,0.15,leg);q(0.2,0.42,-0.1,0.44,0.15,0.15,leg);q(0.42,0,0.1,0.13,0.45,0.13,leg);q(0.42,0,-0.1,0.13,0.45,0.13,leg);q(0,0.45,0,0.26,0.6,0.42,shirt);
  addR(L,"sph",x,y,z,ry,0,1.03,0,0,0.28,0.28,0.28,skin);addR(L,"sph",x,y,z,ry,-0.02,1.13,0,0,0.29,0.19,0.29,helm?K.helmet:hair);return}
 q(s,0,0.1,0.15,0.8,0.15,leg);q(-s,0,-0.1,0.15,0.8,0.15,leg);q(0,0.78,0,0.26,0.6,0.42,shirt);q(-a,0.82,0.26,0.11,0.52,0.1,shirt);q(a,0.82,-0.26,0.11,0.52,0.1,shirt);
 if(bag)q(-0.2,0.9,0,0.16,0.38,0.34,col(0x3a2c22));
 addR(L,"sph",x,y,z,ry,0,1.36,0,0,0.29,0.29,0.29,skin);addR(L,"sph",x,y,z,ry,-0.02,1.47,0,0,0.3,0.19,0.3,helm?K.helmet:hair)}
function drawBike(L,b,night){var x=b.x,z=b.z,ry=b.ry,y=0.05,s=Math.sin(b.ph)*0.12,hl=night>0.3?2:0;function q(m,lx,ly,lz,sx,sy,sz,c,em){addR(L,m,x,y,z,ry,lx,ly,lz,0,sx,sy,sz,c,em)}
 q("sph",0.52,0,0,0.64,0.64,0.05,K.dark);q("sph",-0.52,0,0,0.64,0.64,0.05,K.dark);q("box",0,0.42,0,1.0,0.05,0.05,b.c);q("box",-0.12,0.42,0,0.05,0.42,0.05,b.c);q("box",0.45,0.42,0,0.05,0.5,0.05,b.c);
 q("box",0.62,0.68,0,0.32,0.24,0.36,K.steel);q("box",0.79,0.72,0,0.04,0.08,0.1,K.hl,hl);
 q("box",-0.02+s,0.35,0.12,0.13,0.55,0.13,col(0x3a3f46));q("box",-0.02-s,0.35,-0.12,0.13,0.55,0.13,col(0x3a3f46));
 q("box",-0.08,0.85,0,0.34,0.58,0.42,b.sh);q("box",0.25,1.08,0.24,0.42,0.1,0.1,b.sh);q("box",0.25,1.08,-0.24,0.42,0.1,0.1,b.sh);
 addR(L,"sph",x,y,z,ry,0.0,1.43,0,0,0.29,0.29,0.29,b.k);addR(L,"sph",x,y,z,ry,-0.03,1.54,0,0,0.3,0.19,0.3,b.hair)}
function popFrac(h,kind){var base=h<5?0.08:h<6.5?0.25:h<9?0.85:h<12?0.6:h<14?0.75:h<17.5?0.85:h<20?0.65:h<22.5?0.35:0.12;
 if(kind==="pelajar"){if((h>6.5&&h<8.8)||(h>15&&h<17.8))return 1;if(h>8.8&&h<15)return 0.08;if(h>20)return 0.03}
 if(kind==="pekerja"){if((h>6.8&&h<9.5)||(h>17&&h<19.5))return 1;if(h>22)return 0.05}return base}
var TSEQ=[37,0,-29.5,0];
function stepTrain(dt){var T=S.train;if(!T)return;if(T.st==="stop"){T.t-=dt;T.v=0;if(T.t<=0){T.tgt=TSEQ[T.i%4];T.i++;T.dir=T.tgt>T.x?1:-1;T.st="go"}return}
 var d=T.tgt-T.x,ad=Math.abs(d),want=Math.min(10,Math.sqrt(ad*1.4)+0.15);T.v+=(want-T.v)*Math.min(1,dt*0.7);T.x+=Math.sign(d)*Math.min(ad,T.v*dt);
 if(ad<0.03){T.x=T.tgt;T.st="stop";T.t=Math.abs(T.tgt)<1?16:7}}
var DENS=[{c:0,f:0},{c:3,f:0.4},{c:6,f:0.75}];
function updateDynamic(dt,E){var L=DY,night=E.night,Y=S.lay,h=E.h,DN=DENS[S.dens]||DENS[1],HA=hasAct();L.clear();ACT.length=0;
 var nc=Math.round(DN.c*(h<5.5||h>22.5?0.35:1));stepCars(dt);S.cars.forEach(function(c,i){c.off=i>=nc;if(c.off)return;if(HA){if(c.am==null)c.am=c.kind==="van"?4:[0,1,2,3,5,6,0,2][i%8];act("car"+c.am,c.x,0.05,c.z,c.ry)}else drawCar(L,c,night)});S.trucks.forEach(function(c){if(HA&&KJ.M.truk)act("truk",c.x,0.05,c.z,c.ry);else drawCar(L,c,night)});
 /* warga berjalan */
 S.peds.forEach(function(p){if(p.rr>popFrac(h,p.kind)*DN.f)return;var e=Y.edges[p.e],a=Y.nodes[e.a].r+0.5,b=e.len-Y.nodes[e.b].r-0.5;
  if(p.stop>0){p.stop-=dt}else{p.s+=p.dir*p.sp*dt;p.ph+=dt*7.5}
  if(p.s>b){if(Math.random()<0.6){var nd=Y.nodes[e.b],ne=nextEdge(e.b,p.e),E2=Y.edges[ne];p.e=ne;p.dir=E2.a===e.b?1:-1;p.s=p.dir>0?Y.nodes[E2.a].r+0.6:E2.len-Y.nodes[E2.b].r-0.6;e=E2}else{p.s=b;p.dir=-1}}
  if(p.s<a){if(Math.random()<0.6){var ne2=nextEdge(e.a,p.e),E3=Y.edges[ne2];p.e=ne2;p.dir=E3.a===e.a?1:-1;p.s=p.dir>0?Y.nodes[E3.a].r+0.6:E3.len-Y.nodes[E3.b].r-0.6;e=E3}else{p.s=a;p.dir=1}}
  var q=plAt(e,p.s),lx=q[3],lz=-q[2],off=(e.hw+0.55)*p.sd,dx=q[2]*p.dir,dz=q[3]*p.dir,px=q[0]+lx*off,pz=q[1]+lz*off,ry=Math.atan2(-dz,dx);
  if(p.stop<=0&&p.vend<0){for(var v=0;v<Y.vend.length;v++){var vd=Math.hypot(Y.vend[v][0]-px,Y.vend[v][1]-pz);if(vd<1.6&&Math.random()<0.012){p.stop=4+Math.random()*3;p.vend=v;break}}}
  if(p.vend>=0){var vv=Y.vend[p.vend];ry=Math.atan2(-(vv[1]-pz),vv[0]-px);if(p.stop<=0)p.vend=-1}
  if(HA){if(p.av==null)p.av=p.kind==="pelajar"?0:p.kind==="pekerja"?1:2+Math.floor(Math.random()*4);var sp=Math.sin(p.ph);act("p"+p.av+(p.stop>0?"s":sp>0.35?"a":sp<-0.35?"b":"s"),px,0.06,pz,ry);return}
  drawPerson(L,px,0.06,pz,ry,p.stop>0?0:p.ph,p.c,p.k,p.leg,false,false,p.hair,p.bag)});
 /* sepeda */
 S.bikes.forEach(function(b){if(b.rr>popFrac(h,b.kind)*DN.f)return;var e=Y.edges[b.e];b.s+=b.sp*dt;b.ph+=dt*5;
  if(b.s>=e.len){var nid=b.dir>0?e.b:e.a,ne=nextEdge(nid,b.e),E2=Y.edges[ne];b.s-=e.len;b.e=ne;b.dir=E2.a===nid?1:-1;e=E2}
  var s=b.dir>0?b.s:e.len-b.s,q=plAt(e,s),dx=q[2]*b.dir,dz=q[3]*b.dir,off=Math.max(0.6,e.hw-0.45),tx=q[0]+dz*off,tz=q[1]-dx*off,try_=Math.atan2(-dz,dx);
  if(!b.init){b.x=tx;b.z=tz;b.ry=try_;b.init=true}var k=Math.min(1,dt*8);b.x+=(tx-b.x)*k;b.z+=(tz-b.z)*k;var dr=try_-b.ry;while(dr>PI)dr-=2*PI;while(dr<-PI)dr+=2*PI;b.ry+=dr*Math.min(1,dt*7);if(HA){if(b.av==null)b.av=b.kind==="pelajar"?1:(Math.random()<0.5?0:2);act("cy"+b.av,b.x,0.05,b.z,b.ry)}else drawBike(L,b,night)});
 /* duduk di bangku taman & plaza (siang) */
 if(DN.f>0&&h>8&&h<19)Y.seats.forEach(function(s,i){if((i%2||S.dens<2)&&h>16)return;if(S.dens<2&&i%2)return;if(HA){act("pd"+(i%3),s[0],s[1],s[2],s[3]);return}drawPerson(L,s[0]+(i%2?0.3:-0.3),s[1],s[2],s[3],0,col(pick(rng(i+7),SHIRT)),K.skin,col(0x3a3f46),false,true,col(HAIR[i%HAIR.length]))});
 /* antre di kedai ramen & restoran saat jam makan */
 S.lots.forEach(function(Lt){if(Lt.stage!==4||(Lt.kind!=="ramen"&&Lt.kind!=="kissa"))return;if(!DN.f||!((h>11.3&&h<13.5)||(h>18&&h<21.5)))return;
  for(var j=0;j<(S.dens>1?3:2);j++){var w=Lt.W(-1.2-j*0.75,-6.2);if(HA){act("p"+[2,3,5,4][(j+Lt.k)%4]+"s",w[0],0.06,w[1],Lt.ry+PI/2);continue}drawPerson(L,w[0],0.06,w[1],Lt.ry+PI/2,Math.sin(S.t*0.5+j)*0.3,col(SHIRT[(j*3+Lt.k)%SHIRT.length]),K.skin,col(0x3a3f46),false,false,col(HAIR[j%HAIR.length]))}});
 /* kereta & palang pintu */
 stepTrain(dt);var T=S.train,near=T&&Math.abs(T.x+(T.dir>0?18:-18)-31.25)<26&&T.st==="go";
 Y.cross.forEach(function(c){var s2=c[2]?-1:1;for(var sx=-1;sx<=1;sx+=2)for(var j=-1;j<=1;j+=2){var on=near&&((Math.floor(S.t*2.6)+(j>0?1:0))%2===0);L.add("sph",c[0]+sx*2.4*s2+j*0.3*s2,2.5,c[1]+0.16*s2,0,0.24,0.24,0.08,on?col(0xff3b30):col(0x5a1d1a),on?2:0)}});
 /* lokasi proyek: pekerja, blocked, telat */
 S.lots.forEach(function(Lt){if(!Lt.p)return;var st=Lt.st,blk=st.blk>0,rs=S.rise[Math.min(Lt.k,63)];
  if(blk)[-2.6,0,2.6].forEach(function(x,i){var w=Lt.W(x,-5.5);L.add("sph",w[0],1.9,w[1],0,0.32,0.32,0.32,K.amber,Math.sin(S.t*7+i)>0?2:0.2)});
  if(Lt.wk)Lt.wk.forEach(function(w,wi){var p=Lt.W(w.lx,w.lz),wv=(wi+Lt.k)%2;if(w.sit){if(HA){act("w"+wv+"p",p[0],0.08,p[1],Lt.ry+w.ph);return}drawPerson(L,p[0],0.06,p[1],Lt.ry+w.ph,0,K.vest,K.skin,K.jeans,true,true);return}
   var dx=w.tx-w.lx,dz=w.tz-w.lz,d=Math.hypot(dx,dz);if(d<0.2){w.w-=dt;if(w.w<0){w.tx=(Math.random()-0.5)*7;w.tz=(Math.random()-0.5)*6+1;w.w=1+Math.random()*3}}else{w.lx+=dx/d*dt*1.1;w.lz+=dz/d*dt*1.1;w.ry=Math.atan2(dz,dx);w.ph+=dt*8}
   if(HA){var wp=Math.sin(w.ph);act("w"+wv+(d<0.2?"s":wp>0.35?"a":wp<-0.35?"b":"s"),p[0],0.08,p[1],Lt.ry+(w.ry||0));return}
   drawPerson(L,p[0],0.08,p[1],Lt.ry+(w.ry||0),d<0.2?0:w.ph,K.vest,K.skin,K.jeans,true,false)});
  if(st.late>0){var cy=Lt.top*rs+8+Math.sin(S.t*0.6+Lt.k)*0.4,cx=Lt.x+Math.sin(S.t*0.3+Lt.k)*0.6,cz=Lt.z;[[0,0,0,5.5,2.2,4.2],[2,0.7,0.4,3.6,2,3],[-2.2,0.4,-0.3,3.2,1.8,3]].forEach(function(q){L.add("sph",cx+q[0],cy+q[1],cz+q[2],0,q[3],q[4],q[5],K.cloudD)});
   for(var dd=0;dd<12;dd++){var ry=((S.t*9+dd*1.37)%6);L.add("box",cx+((dd*2.17)%5)-2.5,cy-ry,cz+((dd*1.31)%3.4)-1.7,0,0.05,0.55,0.05,K.rain)}}});
 S.birds.forEach(function(o){o.a+=o.sp*dt;var x=o.cx+Math.cos(o.a)*o.rad,z=o.cz+Math.sin(o.a)*o.rad,y=o.y+Math.sin(S.t+o.ph)*1.5,ry=-o.a,fl=Math.sin(S.t*10+o.ph)*0.25;if(night>0.6)return;addR(L,"box",x,y,z,ry,0,0,0,0,0.2,0.15,0.55,K.white);addR(L,"box",x,y+fl,z,ry,0,0.05,0.45,0,0.18,0.04,0.5,K.white);addR(L,"box",x,y+fl,z,ry,0,0.05,-0.45,0,0.18,0.04,0.5,K.white)});
 CL.clear();S.clouds.forEach(function(c){c.x+=c.sp*dt;if(c.x>230)c.x=-230;var cc=S.weather>0?mixc(K.cloud,K.cloudD,S.weather*0.5):K.cloud;c.p.forEach(function(p){CL.add("sph",c.x+p[0],c.y+p[1],c.z+p[2],0,p[3],p[4],p[5],cc,0,0)})});
 if(S.weather>=2){var cm=S.cam;S.rain.forEach(function(d){d.y-=d.v*dt;if(d.y<0){d.y=50;d.x=cm.tx+(Math.random()-0.5)*150;d.z=cm.tz+(Math.random()-0.5)*120}L.add("box",d.x,d.y,d.z,0,0.05,0.9,0.05,K.rain)})}
 S.fw=S.fw.filter(function(f){f.life-=dt;if(f.life<=0)return false;f.vy-=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vx*=0.985;f.vz*=0.985;var s=0.12+0.16*Math.min(1,f.life);L.add("sph",f.x,f.y,f.z,0,s,s,s,f.c,2);return true});if(S.fw.length>1500)S.fw.splice(0,S.fw.length-1500);
 stepShiba(dt);drawShiba(L)}

function sparkle(x,y,z,c,n){for(var i=0;i<n;i++){var a=Math.random()*6.28,e=Math.random()*1.2+0.3,v=3+Math.random()*4;S.fw.push({x:x,y:y,z:z,vx:Math.cos(a)*Math.cos(e)*v,vy:Math.sin(e)*v+2,vz:Math.sin(a)*Math.cos(e)*v,life:1.1+Math.random()*0.6,c:col(c),g:6})}}
function fireworks(L,n){n=n||5;for(var i=0;i<n;i++)(function(i){setTimeout(function(){if(!S.open)return;var x=L.x+(Math.random()-0.5)*5,z=L.z+(Math.random()-0.5)*5,y=L.top+10+Math.random()*9,cc=hsl(Math.random(),0.9,0.62);
  for(var j=0;j<80;j++){var a=Math.random()*6.28,e=Math.acos(2*Math.random()-1),v=6+Math.random()*3;S.fw.push({x:x,y:y,z:z,vx:Math.sin(e)*Math.cos(a)*v,vy:Math.cos(e)*v,vz:Math.sin(e)*Math.sin(a)*v,life:1.3+Math.random()*0.7,c:j%5?cc:col(0xffffff),g:3})}},i*420)})(i)}

/* ---------- lingkungan ---------- */
function env(){if(S.rl)return S.rl.env;var h=S.tmode==="auto"?hourJkt():S.tmode==="day"?10.5:S.tmode==="dusk"?17.9:21.5;
 var keys=[[0,0x0b1430,0x1c2a4a,0x7f93c8,0.16,1],[5,0x1b2a55,0x5a5f8a,0x9aa8d8,0.22,0.9],[6.3,0x6a8fd0,0xf6b38a,0xffc79a,0.8,0.25],[8,0x4f9fe4,0xcde6f5,0xfff1d8,1.05,0],[16,0x4f9fe4,0xd4ebf6,0xffefd2,1.05,0],[17.6,0x5a7fc4,0xf6b48a,0xffc290,0.7,0.3],[18.8,0x2c3a70,0xc77a8c,0xff9f80,0.35,0.75],[19.8,0x0b1430,0x1c2a4a,0x7f93c8,0.16,1],[24,0x0b1430,0x1c2a4a,0x7f93c8,0.16,1]];
 var a=keys[0],b=keys[1];for(var i=0;i<keys.length-1;i++)if(h>=keys[i][0]&&h<keys[i+1][0]){a=keys[i];b=keys[i+1];break}var t=sstep((h-a[0])/(b[0]-a[0]||1));
 var top=mixc(col(a[1]),col(b[1]),t),hor=mixc(col(a[2]),col(b[2]),t),sunc=mixc(col(a[3]),col(b[3]),t),si=lerp(a[4],b[4],t),night=lerp(a[5],b[5],t);
 var w=S.weather,gray=col(0xa3abb5);if(w>0){top=mixc(top,mixc(gray,top,night*0.7),w*0.2);hor=mixc(hor,mixc(gray,hor,night*0.7),w*0.2);si*=1-w*0.15}
 var el=clamp(Math.sin(clamp((h-6)/12.5,0,1)*PI)*0.95,0.36,0.72),az=0.85+(h-12)/12*PI*0.45;if(night>0.8){el=0.75;az=0.6}
 var sun=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],l=Math.hypot(sun[0],sun[1],sun[2]);sun=[sun[0]/l,sun[1]/l,sun[2]/l];
 var AG=S.ag||{s:3.2,a:8,g:4,n:0.2},nb=1+(AG.n-1)*night;return{top:top,hor:hor,sun:sun,sunC:scl(sunc,si*1.75*AG.s*nb),sky:scl(mixc(top,col(0xffffff),0.35),(0.3+0.16*(1-night))*AG.a*nb),gnd:scl(mixc(col(0x9a8f78),hor,0.3),(0.26+0.14*(1-night))*AG.g*nb),night:night,h:h}}
function css(c){return"rgb("+Math.round(Math.pow(c[0],1/2.2)*255)+","+Math.round(Math.pow(c[1],1/2.2)*255)+","+Math.round(Math.pow(c[2],1/2.2)*255)+")"}

/* ---------- frame ---------- */
function frame(now){if(!S.open||S.galOn){S.raf=0;return}S.raf=requestAnimationFrame(frame);
 var dt=Math.min(0.05,(now-(S.last||now))/1000);S.last=now;S.t+=dt;S.idle+=dt;S._dt=dt;
 var cv=S.cv,dpr=Math.min(W.devicePixelRatio||1,S.lowq?1.25:1.75),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 var E=S.env=env();var bk=E.h.toFixed(2)+S.weather;if(S.bgk!==bk){S.bgk=bk;S.root.style.setProperty("--kt-top",css(E.top));S.root.style.setProperty("--kt-hor",css(E.hor));S.root.classList.toggle("kt-night",E.night>0.5)}
 var cm=S.cam;if(S.auto&&S.idle>8&&S.sel<0)cm.gyaw+=dt*0.04;
 var k=Math.min(1,dt*5);cm.tx+=(cm.gtx-cm.tx)*k;cm.tz+=(cm.gtz-cm.tz)*k;cm.yaw+=(cm.gyaw-cm.yaw)*k;cm.pitch+=(cm.gpitch-cm.pitch)*k;cm.dist+=(cm.gdist-cm.dist)*k;
 var cp=Math.cos(cm.pitch),eye=[cm.tx+Math.sin(cm.yaw)*cp*cm.dist,Math.sin(cm.pitch)*cm.dist,cm.tz+Math.cos(cm.yaw)*cp*cm.dist];S.eye=eye;
 var tg=[cm.tx,1.5,cm.tz],fy=0.62;if(S.camOv){eye=S.camOv.e;tg=S.camOv.t;var ar=w/h,hl=18/(S.camOv.lens||35);fy=S.camOv.f||(ar>=1?2*Math.atan(hl/ar):2*Math.atan(hl));S.eye=eye}
 var pm=persp(fy,w/h,1,2200),vm=lookAt(eye,tg,[0,1,0]),vp=mmul(pm,vm);S.vp=vp;S.ivp=minv(vp);
 for(var i=0;i<64;i++){var rv=S.riseV[i],rs=S.rise[i];if(rs!==1||rv!==0){var acc=(1-rs)*80-rv*10;rv+=acc*dt;rs+=rv*dt;if(Math.abs(1-rs)<0.002&&Math.abs(rv)<0.01){rs=1;rv=0}S.rise[i]=Math.max(0.001,rs);S.riseV[i]=rv}}
 updateDynamic(dt,E);
 /* bayangan */
 var lvp=null;if(SHF&&!S.noShadow){var R=clamp(cm.dist*0.75,45,120),c0=[cm.tx,0,cm.tz],lp=[c0[0]+E.sun[0]*300,E.sun[1]*300,c0[2]+E.sun[2]*300];
  lvp=mmul(ortho(-R,R,-R,R,10,700),lookAt(lp,c0,Math.abs(E.sun[1])>0.98?[0,0,1]:[0,1,0]));
  gl.bindFramebuffer(gl.FRAMEBUFFER,SHF);gl.viewport(0,0,SHN,SHN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PS);gl.uniformMatrix4fv(US.uVP,false,new Float32Array(lvp));gl.uniform1fv(US.uR,S.rise);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);kjDrawAll();gl.vertexAttrib3f(2,1,1,1);gl.vertexAttrib4f(3,0,0,0,0);gl.vertexAttrib4f(7,-1,0,0,0);DY.draw();smDraw();gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.useProgram(PR);gl.uniformMatrix4fv(U.uVP,false,new Float32Array(vp));gl.uniform1fv(U.uR,S.rise);gl.uniform3fv(U.uSun,E.sun);gl.uniform3fv(U.uSunC,E.sunC);gl.uniform3fv(U.uSky,E.sky);gl.uniform3fv(U.uGnd,E.gnd);gl.uniform3fv(U.uFog,E.hor);gl.uniform3fv(U.uCam,eye);
 gl.uniform1f(U.uFogD,S.rl?S.rl.fogD:0.001+S.weather*0.0004);if(!S._txL)txLoad();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,S.tx||null);gl.uniform1i(U.uTx,2);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(U.uTexOn,S.tx&&S.texOn!==false?1:0);gl.uniform1f(U.uAgx,1);gl.uniform1f(U.uExp,S.rl?S.rl.exp:1);gl.uniform1f(U.uNight,E.night);gl.uniform1f(U.uT,S.t);gl.uniform1f(U.uShOn,lvp?1:0);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,lvp?SHT:null);gl.uniform1i(U.uSh,0);if(lvp)gl.uniformMatrix4fv(U.uLVP,false,new Float32Array(lvp));
 kjDrawAll();gl.vertexAttrib3f(2,1,1,1);gl.vertexAttrib4f(3,0,0,0,0);gl.vertexAttrib4f(7,-1,0,0,0);DY.draw();CL.draw();smDraw();gl.bindVertexArray(null);
 updateLabels(w,h)}
/* ---------- shiba 3D ---------- */
function stepShiba(dt){var s=S.shiba;if(!s)return;s.ph+=dt;if(s.hop>0)s.hop-=dt;
 if(s.path.length){var t=s.path[0],dx=t[0]-s.x,dz=t[1]-s.z,d=Math.hypot(dx,dz);if(d<0.3){s.path.shift();if(!s.path.length&&s.onArrive){var f=s.onArrive;s.onArrive=null;f()}}
  else{var v=Math.min(d,(s.mode==="go"?4.2:1.4)*dt);s.x+=dx/d*v;s.z+=dz/d*v;var ry=Math.atan2(-dz,dx),dr=ry-s.ry;while(dr>PI)dr-=2*PI;while(dr<-PI)dr+=2*PI;s.ry+=dr*Math.min(1,dt*10);s.walk=1}}
 else{s.walk=0;s.wait-=dt;if(s.wait<0&&s.mode==="wander"){s.wait=4+Math.random()*6;var a=Math.random()*PI*2,rr=2+Math.random()*4,pz=S.lay.plaza;s.path=[[pz[0]+Math.cos(a)*rr*1.6,pz[1]+Math.sin(a)*rr*0.6]]}}}
function nearNode(x,z){var Y=S.lay,best=0,bd=1e9;Y.nodes.forEach(function(n,i){var d=Math.hypot(n.x-x,n.z-z);if(d<bd){bd=d;best=i}});return best}
function shibaGo(L){var s=S.shiba,Y=S.lay;if(!s)return;var a=nearNode(s.x,s.z),e=Y.edges[L.e],b=e.a,path=bfsNodes(a,b),pts=[],cur=a;
 path.forEach(function(eid){var E2=Y.edges[eid];cur=E2.a===cur?E2.b:E2.a;pts.push([Y.nodes[cur].x+1.2,Y.nodes[cur].z+1.2])});
 var fr=L.W(0,-5.6);pts.push(fr);s.path=[[Y.nodes[a].x+1.2,Y.nodes[a].z+1.2]].concat(pts);s.mode="go";s.onArrive=function(){s.hop=0.9;s.mode="wander";s.wait=8}}
function drawShiba(L){var s=S.shiba;if(!s)return;if(SM&&SM.ready){smStep(S._dt||0.016);return}var x=s.x,z=s.z,ry=s.ry,y=0.06+(s.hop>0?Math.abs(Math.sin(s.hop*PI*2.2))*0.6:0)+(s.walk?Math.abs(Math.sin(s.ph*12))*0.07:0),ls=s.walk?Math.sin(s.ph*12)*0.13:0,O=K.shibaO,Wc=K.shibaW,sc=0.6;
 function q(m,lx,ly,lz,sx,sy,sz,c){addR(L,m,x,y,z,ry,lx*sc,ly*sc,lz*sc,0,sx*sc,sy*sc,sz*sc,c)}
 q("box",ls,0,0.17,0.13,0.3,0.12,O);q("box",-ls,0,-0.17,0.13,0.3,0.12,O);q("box",-0.5-ls,0,0.17,0.13,0.3,0.12,O);q("box",-0.5+ls,0,-0.17,0.13,0.3,0.12,O);
 q("sph",-0.25,0.24,0,0.95,0.48,0.5,O);q("sph",-0.02,0.24,0,0.42,0.36,0.42,Wc);q("sph",0.32,0.46,0,0.5,0.46,0.48,O);q("sph",0.55,0.5,0,0.24,0.2,0.28,Wc);q("sph",0.67,0.6,0,0.08,0.08,0.09,K.shibaD);
 q("cone",0.28,0.86,0.14,0.16,0.22,0.12,O);q("cone",0.28,0.86,-0.14,0.16,0.22,0.12,O);q("sph",0.5,0.7,0.13,0.06,0.07,0.06,K.shibaD);q("sph",0.5,0.7,-0.13,0.06,0.07,0.06,K.shibaD);
 q("sph",-0.72,0.55+Math.sin(s.ph*8)*0.03,0,0.3,0.3,0.26,Wc)}

/* ---------- shiba model Blender (glTF) ---------- */
var SM=null,SMSEG={walk:[1,49],scratch:[60,182],excited:[190,266],rest:[55,55]};
function smLoad(){if(SM||S._smL)return;S._smL=1;function go(){try{var b=atob(W.__SHIBA_GLB),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);smInit(u.buffer)}catch(e){try{console.warn("Shiba 3D kota:",e)}catch(_){}}}
 if(W.__SHIBA_GLB)go();else{var sc=D.createElement("script");sc.src="shiba_model.js";sc.async=true;sc.onload=function(){if(W.__SHIBA_GLB)go()};D.head.appendChild(sc)}}
function smInit(buf){var dv=new DataView(buf),off=12,J=null,bin=null;while(off<buf.byteLength){var len=dv.getUint32(off,true),ty=dv.getUint32(off+4,true);if(ty===0x4E4F534A)J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off+8,len)));else if(ty===0x004E4942)bin=buf.slice(off+8,off+8+len);off+=8+len}
 function acc(i){var a=J.accessors[i],bv=J.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4,VEC2:2}[a.type],o=(bv.byteOffset||0)+(a.byteOffset||0),T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType];return new T(bin,o,a.count*n)}
 var nodes=J.nodes.map(function(n,i){return{i:i,name:n.name,mesh:n.mesh,ch:n.children||[],t0:n.translation||[0,0,0],r0:n.rotation||[0,0,0,1],s0:n.scale||[1,1,1]}}),isC={};nodes.forEach(function(n){n.ch.forEach(function(c){isC[c]=1})});
 var parts=[],nv=0,ni=0;nodes.forEach(function(n){if(n.mesh==null)return;J.meshes[n.mesh].primitives.forEach(function(pr){var P=acc(pr.attributes.POSITION),Nn=acc(pr.attributes.NORMAL),I=acc(pr.indices),mt=pr.material!=null?J.materials[pr.material]:{},bc=((mt.pbrMetallicRoughness||{}).baseColorFactor)||[1,1,1,1];
  parts.push({node:n.i,P:P,N:Nn,I:I,c:[bc[0],bc[1],bc[2]],vo:nv});nv+=P.length/3;ni+=I.length})});
 var C=new Float32Array(nv*3),X=new Float32Array(nv*4),IX=new Uint32Array(ni),k=0;parts.forEach(function(pt){for(var i=0;i<pt.P.length/3;i++){C[(pt.vo+i)*3]=pt.c[0];C[(pt.vo+i)*3+1]=pt.c[1];C[(pt.vo+i)*3+2]=pt.c[2]}for(var j=0;j<pt.I.length;j++)IX[k++]=pt.I[j]+pt.vo});
 var ch=[];(J.animations||[]).forEach(function(a){a.channels.forEach(function(c){var sm=a.samplers[c.sampler];ch.push({node:c.target.node,path:c.target.path,t:acc(sm.input),v:acc(sm.output),k:c.target.path==="rotation"?4:3})})});
 SM={nodes:nodes,roots:nodes.filter(function(n){return!isC[n.i]}),parts:parts,ch:ch,nv:nv,n:ni,oP:new Float32Array(nv*3),oN:new Float32Array(nv*3),byName:{}};nodes.forEach(function(n){SM.byName[n.name]=n});
 SM.vao=gl.createVertexArray();gl.bindVertexArray(SM.vao);
 SM.pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,SM.pb);gl.bufferData(gl.ARRAY_BUFFER,SM.oP.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 SM.nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,SM.nb);gl.bufferData(gl.ARRAY_BUFFER,SM.oN.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);
 var cb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.bufferData(gl.ARRAY_BUFFER,C,gl.STATIC_DRAW);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,0,0);
 var xb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,xb);gl.bufferData(gl.ARRAY_BUFFER,X,gl.STATIC_DRAW);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,0,0);
 for(var q=4;q<8;q++)gl.disableVertexAttribArray(q);var ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,IX,gl.STATIC_DRAW);gl.bindVertexArray(null);SM.ready=true}
function smSample(c,time){var t=c.t,n=t.length,k=c.k,v=c.v;if(time<=t[0])return Array.prototype.slice.call(v,0,k);if(time>=t[n-1])return Array.prototype.slice.call(v,(n-1)*k,n*k);var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(t[m]<=time)lo=m;else hi=m}
 var f=(time-t[lo])/(t[hi]-t[lo]),a=Array.prototype.slice.call(v,lo*k,lo*k+k),b=Array.prototype.slice.call(v,hi*k,hi*k+k);if(k===4){var d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],sg=d<0?-1:1,o=[0,0,0,0];for(var i=0;i<4;i++)o[i]=a[i]+(b[i]*sg-a[i])*f;var l=Math.hypot(o[0],o[1],o[2],o[3]);return[o[0]/l,o[1]/l,o[2]/l,o[3]/l]}return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}
function smTRS(t,r,s){var x=r[0],y=r[1],z=r[2],w=r[3],x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;return[(1-(yy+zz))*s[0],(xy+wz)*s[0],(xz-wy)*s[0],0,(xy-wz)*s[1],(1-(xx+zz))*s[1],(yz+wx)*s[1],0,(xz+wy)*s[2],(yz-wx)*s[2],(1-(xx+yy))*s[2],0,t[0],t[1],t[2],1]}
function smPose(frame,tail){var time=frame/24,N=SM.nodes;N.forEach(function(n){n.t=n.t0;n.r=n.r0;n.s=n.s0});SM.ch.forEach(function(c){var nd=N[c.node],v=smSample(c,time);if(c.path==="translation")nd.t=v;else if(c.path==="rotation")nd.r=v;else nd.s=v});
 if(tail&&SM.byName.P_Ekor){var e=SM.byName.P_Ekor,a=tail,q=[0,Math.sin(a),0,Math.cos(a)],r=e.r;e.r=[q[3]*r[0]+q[0]*r[3]+q[1]*r[2]-q[2]*r[1],q[3]*r[1]-q[0]*r[2]+q[1]*r[3]+q[2]*r[0],q[3]*r[2]+q[0]*r[1]-q[1]*r[0]+q[2]*r[3],q[3]*r[3]-q[0]*r[0]-q[1]*r[1]-q[2]*r[2]]}
 var WM=[];function walk(n,P){var M=mmul(P,smTRS(n.t,n.r,n.s));WM[n.i]=M;n.ch.forEach(function(c){walk(N[c],M)})}SM.roots.forEach(function(n){walk(n,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])});
 var oP=SM.oP,oN=SM.oN;SM.parts.forEach(function(pt){var M=WM[pt.node],P=pt.P,Nn=pt.N,o=pt.vo*3;for(var i=0;i<P.length;i+=3){var x=P[i],y=P[i+1],z=P[i+2],wx=M[0]*x+M[4]*y+M[8]*z+M[12],wy=M[1]*x+M[5]*y+M[9]*z+M[13],wz=M[2]*x+M[6]*y+M[10]*z+M[14];
  oP[o+i]=wz;oP[o+i+1]=wy;oP[o+i+2]=-wx;var a=Nn[i],b=Nn[i+1],c=Nn[i+2],nx=M[0]*a+M[4]*b+M[8]*c,ny=M[1]*a+M[5]*b+M[9]*c,nz=M[2]*a+M[6]*b+M[10]*c,l=Math.hypot(nx,ny,nz)||1;oN[o+i]=nz/l;oN[o+i+1]=ny/l;oN[o+i+2]=-nx/l}});
 gl.bindBuffer(gl.ARRAY_BUFFER,SM.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,oP);gl.bindBuffer(gl.ARRAY_BUFFER,SM.nb);gl.bufferSubData(gl.ARRAY_BUFFER,0,oN)}
function smStep(dt){var s=S.shiba;if(!SM||!SM.ready||!s)return;if(!s.seg){s.seg="rest";s.af=0;s.idleT=6}
 var want=s.hop>0?"excited":s.walk?"walk":"rest";
 if(want==="excited"&&s.seg!=="excited"){s.seg="excited";s.af=0;s.once=true}
 else if(!s.once){if(want==="walk"&&s.seg!=="walk"){s.seg="walk";s.af=0}else if(want==="rest"&&s.seg==="walk"){s.seg="rest";s.af=0}
  if(s.seg==="rest"){s.idleT-=dt;if(s.idleT<0){s.seg=Math.random()<0.6?"scratch":"excited";s.af=0;s.once=true;s.idleT=12+Math.random()*12}}}
 var r=SMSEG[s.seg],len=r[1]-r[0],sp=s.seg==="walk"?(s.mode==="go"?1.7:1.0):1;s.af+=dt*24*sp;
 if(s.once&&s.af>=len){s.once=false;s.seg=s.walk?"walk":"rest";s.af=0;r=SMSEG[s.seg];len=r[1]-r[0]}
 var fr=len>0?r[0]+(s.once?Math.min(s.af,len):s.af%len):r[0];smPose(fr,s.seg==="rest"?Math.sin(S.t*5)*0.22:0)}
function smDraw(){var s=S.shiba;if(!SM||!SM.ready||!s)return;gl.bindVertexArray(SM.vao);gl.vertexAttrib4f(4,s.x,0.06,s.z,s.ry);gl.vertexAttrib4f(5,0.62,0.62,0.62,0);gl.vertexAttrib4f(6,1,1,1,0);gl.vertexAttrib4f(7,-1,0,0,0);gl.drawElements(gl.TRIANGLES,SM.n,gl.UNSIGNED_INT,0)}
/* ---------- label & UI ---------- */
function updateLabels(w,h){var vp=S.vp,placed=[];S.lots.forEach(function(L){var e=L.lb;if(!e)return;if(!S.labels&&S.sel!==L.k&&S.hov!==L.k){if(e.style.display!=="none")e.style.display="none";return}
 var c=xf(vp,L.x,L.top*S.rise[Math.min(L.k,63)]+2.2,L.z,1);if(c[3]<=0){e.style.display="none";return}var sx=(c[0]/c[3]+1)/2*w,sy=(1-c[1]/c[3])/2*h;if(sx<-90||sx>w+90||sy<-40||sy>h+40){e.style.display="none";return}
 e.style.display="";e.style.transform="translate("+sx.toFixed(1)+"px,"+sy.toFixed(1)+"px) translate(-50%,-100%)";e.style.zIndex=String(1000-Math.round(c[3]));e.classList.toggle("on",S.sel===L.k);L._sx=sx;L._sy=sy;L._d=c[3]});
 var vis=S.lots.filter(function(L){return L.lb&&L.lb.style.display!=="none"}).sort(function(a,b){return((a.k===S.sel||a.k===S.hov)?-1:0)-((b.k===S.sel||b.k===S.hov)?-1:0)||a._d-b._d});
 vis.forEach(function(L){var bw=L.lb._w||(L.lb._w=L.lb.offsetWidth||150),x0=L._sx-bw/2,x1=L._sx+bw/2,y0=L._sy-30,y1=L._sy,hit=placed.some(function(r){return x0<r[2]&&x1>r[0]&&y0<r[3]&&y1>r[1]});
  var mini=hit&&L.k!==S.sel&&L.k!==S.hov;if(L.lb.classList.contains("mini")!==mini)L.lb.classList.toggle("mini",mini);if(mini){x0=L._sx-16;x1=L._sx+16}placed.push([x0,y0,x1,y1])})}
function statusOf(L){var st=L.st;return st.blk>0?"bad":st.late>0||st.risk>0?"wa":L.stage===4?"done":"ok"}
function initials(n){var w=String(n||"?").replace(/[^A-Za-z0-9 ]/g," ").trim().split(/\s+/);return((w[0]||"?")[0]+((w[1]||"")[0]||"")).toUpperCase()}
function makeLabels(){var box=S.root.querySelector(".kt-lbs");box.innerHTML="";S.lots.forEach(function(L){if(!L.p){L.lb=null;return}
 var e=mk("button","kt-lb kt-"+statusOf(L));e.type="button";var nm=L.p.name||"Project";
 e.innerHTML='<i>'+esc(initials(nm))+'</i><span><b>'+Math.round(L.st.pr*100)+'%</b> '+esc(nm.length>24?nm.slice(0,23)+"\u2026":nm)+'</span>';
 e.addEventListener("click",function(ev){ev.stopPropagation();select(L.k,true)});box.appendChild(e);L.lb=e})}
function summary(){var A=S.lots.filter(function(L){return L.p}),n=A.length,done=0,blk=0,late=0,con=0;A.forEach(function(L){if(L.stage===4)done++;else con++;if(L.st.blk>0)blk++;if(L.st.late>0)late++});
 S.weather=blk>=2||late>=5?2:blk>=1||late>=2?1:0;var wt=["Cerah","Berawan","Gerimis"][S.weather];
 S.root.querySelector(".kt-st").innerHTML='<span><b>'+done+'</b>/'+n+' gedung selesai</span><span><b>'+con+'</b> dibangun</span><span class="'+(blk?"bad":"")+'"><b>'+blk+'</b> blocked</span><span class="'+(late?"wa":"")+'"><b>'+late+'</b> telat</span><span>Cuaca <b>'+wt+'</b></span>'}
function fmtD(s){if(!s)return"-";var m=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"],p=String(s).split("-");return p.length===3?(+p[2])+" "+m[+p[1]-1]+" "+p[0]:s}
function select(k,fly){var L=S.lots[k];if(!L||!L.p){closePanel();return}S.sel=k;S.idle=0;
 if(fly){var cm=S.cam;cm.gtx=L.x;cm.gtz=L.z;cm.gdist=clamp(L.hitH*2.2+22,30,55);cm.gpitch=0.55}
 var p=L.p,st=L.st,pr=Math.round(st.pr*100),T=p.tasks||[],td=todayJkt();
 var open=T.filter(function(t){return t.st!=="Completed"}).sort(function(a,b){var o={"Blocked":0,"At Risk":1,"In Progress":2};var x=(o[a.st]!=null?o[a.st]:3)-(o[b.st]!=null?o[b.st]:3);return x||String(a.f||"9").localeCompare(String(b.f||"9"))}).slice(0,6);
 var dots="";for(var i=0;i<5;i++)dots+='<i class="'+(i<L.stage||L.stage===4?"on":i===L.stage?"cur":"")+'"></i>';
 var pn=S.root.querySelector(".kt-pn");
 pn.innerHTML='<button class="kt-x" type="button" aria-label="Tutup">\u2715</button><div class="kt-pg">'+esc(p.g||p.cat||"Project")+'</div><h3>'+esc(p.name)+'</h3>'+
  '<div class="kt-hd"><div class="kt-ring" style="--p:'+pr+'"><b>'+pr+'%</b></div><div><small>Tahap gedung</small><b>'+STG[L.stage]+'</b><span>'+STGD[L.stage]+'</span><div class="kt-sd">'+dots+'</div></div></div>'+
  '<div class="kt-gr"><div><small>Selesai</small><b>'+st.done+'/'+st.n+'</b></div><div><small>Dikerjakan</small><b>'+st.ip+'</b></div><div class="'+(st.blk?"bad":"")+'"><small>Blocked</small><b>'+st.blk+'</b></div><div class="'+(st.late?"wa":"")+'"><small>Telat</small><b>'+st.late+'</b></div></div>'+
  '<div class="kt-mt"><span>Go-live <b>'+esc(fmtD(p.go))+'</b></span>'+(p.pic?'<span>PIC <b>'+esc(p.pic)+'</b></span>':'')+(st.pt!=null?'<span>Partner <b>'+Math.round(st.pt*100)+'%</b></span>':'')+'</div>'+
  (open.length?'<div class="kt-tl"><small>Task berikutnya</small>'+open.map(function(t){var lt=t.f&&t.f<td;var c=t.st==="Blocked"?"bad":t.st==="At Risk"||lt?"wa":t.st==="In Progress"?"ip":"";return'<div class="kt-tk"><i class="'+c+'"></i><span>'+esc(t.n)+'<small>'+esc(t.st||"")+(t.f?" \u00b7 "+esc(fmtD(t.f)):"")+(lt?" \u00b7 telat":"")+'</small></span></div>'}).join("")+'</div>':'<div class="kt-tl"><small>Semua task selesai. Gedung ini sudah berdiri penuh.</small></div>')+
  '<div class="kt-ac"><button type="button" class="kt-b kt-pri" data-a="open">Buka di dashboard</button><button type="button" class="kt-b" data-a="shiba">Panggil shiba</button>'+(L.stage===4?'<button type="button" class="kt-b" data-a="fw">Rayakan</button>':'')+'</div>';
 pn.hidden=false;pn.querySelector(".kt-x").onclick=closePanel;pn.querySelector('[data-a="open"]').onclick=function(){openDash(k)};
 pn.querySelector('[data-a="shiba"]').onclick=function(){shibaGo(L);toast("Shiba berlari ke "+p.name)};var fb=pn.querySelector('[data-a="fw"]');if(fb)fb.onclick=function(){fireworks(L,6)}}
function closePanel(){S.sel=-1;var pn=S.root&&S.root.querySelector(".kt-pn");if(pn)pn.hidden=true}
function openDash(k){close();setTimeout(function(){var mn=D.querySelector("main"),vis=mn&&!mn.hidden&&getComputedStyle(mn).display!=="none";
 if(!vis){var nav=Array.prototype.slice.call(D.querySelectorAll("#sbm .ni")),m=null;["project","dashboard","timeline","gantt"].some(function(w){m=nav.filter(function(n){return n.id!=="kt-nav"&&n.textContent.toLowerCase().indexOf(w)>=0})[0];return!!m});if(m)m.click()}
 setTimeout(function(){var c=D.querySelector('.cards .card[data-i="'+k+'"]');if(c){c.click();c.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}},160)},60)}
function toast(t){if(!S.root)return;var box=S.root.querySelector(".kt-ts"),e=mk("div","kt-t",esc(t));box.appendChild(e);setTimeout(function(){e.classList.add("out")},4200);setTimeout(function(){e.remove()},4700)}

/* ---------- input ---------- */
function pickLot(mx,my){if(!S.ivp)return-1;var cv=S.cv,w=cv.clientWidth,h=cv.clientHeight,nx=mx/w*2-1,ny=1-my/h*2;
 var a=xf(S.ivp,nx,ny,-1,1),b=xf(S.ivp,nx,ny,1,1);a=[a[0]/a[3],a[1]/a[3],a[2]/a[3]];b=[b[0]/b[3],b[1]/b[3],b[2]/b[3]];var d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],best=-1,bt=1e9;
 S.lots.forEach(function(L){if(!L.p)return;var R=Math.max(L.hx||5,L.hz||5),mn=[L.x-R,0,L.z-R],mx2=[L.x+R,L.hitH*S.rise[Math.min(L.k,63)],L.z+R],t0=-1e9,t1=1e9;
  for(var i=0;i<3;i++){if(Math.abs(d[i])<1e-9){if(a[i]<mn[i]||a[i]>mx2[i])return;continue}var u=(mn[i]-a[i])/d[i],v=(mx2[i]-a[i])/d[i];if(u>v){var q=u;u=v;v=q}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return}
  if(t0>0&&t0<bt){bt=t0;best=L.k}});return best}
function bindInput(cv){var pts={},drag=null,moved=0,pinch=0;
 cv.addEventListener("contextmenu",function(e){e.preventDefault()});
 cv.addEventListener("pointerdown",function(e){camOvOff();cv.setPointerCapture(e.pointerId);pts[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;S.idle=0;var ids=Object.keys(pts);if(ids.length===2){var A=pts[ids[0]],B=pts[ids[1]];pinch=Math.hypot(A.x-B.x,A.y-B.y)}drag={pan:e.button===2||e.shiftKey||e.button===1}});
 cv.addEventListener("pointermove",function(e){var r=cv.getBoundingClientRect();
  if(!drag){var k=pickLot(e.clientX-r.left,e.clientY-r.top);if(k!==S.hov){S.hov=k;cv.style.cursor=k>=0?"pointer":"grab"}tip(k,e.clientX-r.left,e.clientY-r.top);return}
  var p=pts[e.pointerId];if(!p)return;var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);S.idle=0;var cm=S.cam,ids=Object.keys(pts);
  if(ids.length===2){var A=pts[ids[0]],B=pts[ids[1]],d=Math.hypot(A.x-B.x,A.y-B.y);if(pinch)cm.gdist=clamp(cm.gdist*pinch/d,14,260);pinch=d;var s=cm.dist*0.0012;cm.gtx-=(Math.cos(cm.yaw)*dx/2+Math.sin(cm.yaw)*dy/2)*s;cm.gtz-=(-Math.sin(cm.yaw)*dx/2+Math.cos(cm.yaw)*dy/2)*s;return}
  if(drag.pan){var s2=cm.dist*0.0018;cm.gtx-=(Math.cos(cm.yaw)*dx+Math.sin(cm.yaw)*dy)*s2;cm.gtz-=(-Math.sin(cm.yaw)*dx+Math.cos(cm.yaw)*dy)*s2}else{cm.gyaw-=dx*0.006;cm.gpitch=clamp(cm.gpitch+dy*0.005,0.18,1.38)}
  var Y=S.lay;cm.gtx=clamp(cm.gtx,-Y.a,Y.a);cm.gtz=clamp(cm.gtz,-Y.b,Y.b)});
 function up(e){delete pts[e.pointerId];if(Object.keys(pts).length<2)pinch=0;if(!drag)return;var r=cv.getBoundingClientRect();
  if(moved<6&&Object.keys(pts).length===0){var k=pickLot(e.clientX-r.left,e.clientY-r.top);if(k>=0)select(k,true);else closePanel()}if(!Object.keys(pts).length)drag=null}
 cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);cv.addEventListener("pointerleave",function(){if(!drag){S.hov=-1;tip(-1)}});
 cv.addEventListener("wheel",function(e){e.preventDefault();S.idle=0;camOvOff();S.cam.gdist=clamp(S.cam.gdist*Math.exp(e.deltaY*0.0012),14,260)},{passive:false})}
function tip(k,x,y){var t=S.root.querySelector(".kt-tip");if(k<0||!S.lots[k]||!S.lots[k].p){t.hidden=true;return}var L=S.lots[k];
 t.innerHTML='<b>'+esc(L.p.name)+'</b><span>'+STG[L.stage]+' \u00b7 '+Math.round(L.st.pr*100)+'%'+(L.st.blk?' \u00b7 '+L.st.blk+' blocked':'')+(L.st.late?' \u00b7 '+L.st.late+' telat':'')+'</span>';t.hidden=false;t.style.transform="translate("+(x+14)+"px,"+(y+14)+"px)"}

/* ---------- snapshot & event ---------- */
function snap(){var A=projects(),o={n:A.length,p:[]};A.forEach(function(p){var s=pstat(p);o.p.push({id:p._i||p.name,pr:Math.round(s.pr*1000),st:(p.tasks||[]).map(function(t){return t.st}),nm:(p.tasks||[]).map(function(t){return t.n}),name:p.name,blk:s.blk,late:s.late,pt:s.pt})});return o}
function poll(){if(!S.open||!S.built)return;var n=snap(),o=S.snap;S.snap=n;if(!o)return;var changed=n.n!==o.n,ev=[];
 if(!changed)n.p.forEach(function(p,i){var q=o.p[i];if(!q||q.id!==p.id){changed=true;return}if(p.pr!==q.pr||p.blk!==q.blk||p.late!==q.late||p.pt!==q.pt||p.name!==q.name)changed=true;
  p.st.forEach(function(s,j){if(q.st[j]!==s){changed=true;ev.push({k:i,s:s,t:p.nm[j],old:q.st[j]})}});if(p.st.length!==q.st.length)changed=true});
 if(!changed)return;var oldTop=S.lots.map(function(L){return L.top||1}),oldStage=S.lots.map(function(L){return L.stage}),relay=n.n!==o.n;
 rebuild(relay);
 S.lots.forEach(function(L,k){if(!L.p)return;var ot=oldTop[k]||1;if(!relay&&Math.abs(ot-L.top)>0.3&&k<64){S.rise[k]=clamp(ot/Math.max(1,L.top),0.05,1.6);S.riseV[k]=0;sparkle(L.x,0.5,L.z,0xd8c7a8,30)}
  if(oldStage[k]!==4&&L.stage===4){fireworks(L,7);toast(L.p.name+" selesai! Gedungnya berdiri penuh.");shibaGo(L)}else if(oldStage[k]!=null&&L.stage>oldStage[k])toast(L.p.name+" naik ke tahap "+STG[L.stage])});
 ev.forEach(function(e){var L=S.lots[e.k];if(!L||!L.p)return;if(e.s==="Completed"){sendTruck(e.k);toast("Truk material berangkat ke "+L.p.name+": "+e.t+" selesai")}else if(e.s==="Blocked")toast("Blocked di "+L.p.name+": "+e.t+". Crane berhenti.");else if(e.s==="In Progress"&&e.old!=="Completed")toast("Pekerja mulai di "+L.p.name+": "+e.t)});
 if(S.sel>=0)select(S.sel,false)}
function rebuild(full){layout();buildProjects();summary();
 var keepS=S.shiba,keepT=S.trucks;if(full||!S.cars.length){spawnLife()}else{var r=rng(55);S.lots.forEach(function(L){L.wk=[];if(!L.p||L.stage>=3)return;var n=clamp(L.st.ip*2+2,2,7);for(var j=0;j<n;j++)L.wk.push({lx:(r()-0.5)*7,lz:(r()-0.5)*6+1,tx:0,tz:1,w:r()*2,ph:r()*6,ry:0,sit:L.st.blk>0})});S.shiba=keepS;S.trucks=keepT||[]}
 makeLabels()}

/* ---------- galeri render Blender (hybrid) ---------- */
var GAL=[{f:"hero_golden",t:"Golden hour",d:"Jalan toko sore hari: kafe, ramen, toko sayur, dan tiga lokasi proyek yang sedang dibangun."},
 {f:"overview_day",t:"Overview",d:"Seluruh blok KOMOREBI di siang hari: hunian, jalan toko, taman, kebun warga, dan kuil kecil."},
 {f:"mainstreet_golden",t:"Jalan utama",d:"Dari trotoar: tiang listrik, kabel, kafe 木漏れ日, dan warga yang lewat."},
 {f:"commercial_golden",t:"Komersial",d:"Deretan toko: kissa, ramen 小春, dan antrean pelanggan."},
 {f:"residential_overcast",t:"Hunian",d:"Jalan lingkungan saat mendung: rumah Showa, rumah kayu tua, rumah modern, dan proyek baru."},
 {f:"park_day",t:"Taman",d:"Taman mini: perosotan, ayunan, sakura, dan orang tua di bangku."},
 {f:"night",t:"Malam",d:"Lampu jendela, lampion ramen, etalase toko sayur, dan lampu jalan."},
 {f:"overview_golden",t:"Overview senja",d:"Seluruh blok saat golden hour."}];
var GCAM={"hero_golden": {"e": [32.0, 24.0, 34.0], "t": [13.808, 12.306, 13.21], "lens": 35, "tm": "dusk"}, "overview_day": {"e": [78.0, 66.0, 86.0], "t": [60.309, 51.03, 66.947], "lens": 40, "tm": "day"}, "mainstreet_golden": {"e": [9.0, 1.8, 3.6], "t": [-20.475, 3.051, -1.848], "lens": 26, "tm": "dusk"}, "commercial_golden": {"e": [2.5, 2.3, 1.2], "t": [-19.718, 4.109, -18.879], "lens": 24, "tm": "dusk"}, "residential_overcast": {"e": [-18.0, 7.5, 42.0], "t": [-23.79, 2.193, 13.047], "lens": 30, "tm": "day"}, "park_day": {"e": [44.5, 7.5, 3.5], "t": [24.22, -2.865, 23.027], "lens": 28, "tm": "day"}, "night": {"e": [32.0, 24.0, 34.0], "t": [13.808, 12.306, 13.21], "lens": 35, "tm": "night"}, "overview_golden": {"e": [78.0, 66.0, 86.0], "t": [60.309, 51.03, 66.947], "lens": 40, "tm": "dusk"}};
function camOvOff(){var o=S.camOv;if(!o)return;S.camOv=null;var cm=S.cam,dx=o.e[0]-o.t[0],dy=o.e[1]-o.t[1],dz=o.e[2]-o.t[2],k=o.e[1]>1.6?(o.e[1]-1.5)/Math.max(0.3,o.e[1]-o.t[1]):0.5,tx=o.e[0]-dx*k,tz=o.e[2]-dz*k,dd=Math.hypot(o.e[0]-tx,o.e[1]-1.5,o.e[2]-tz);
 cm.tx=cm.gtx=clamp(tx,-S.lay.a,S.lay.a);cm.tz=cm.gtz=clamp(tz,-S.lay.b,S.lay.b);cm.dist=cm.gdist=clamp(dd,14,260);cm.pitch=cm.gpitch=clamp(Math.asin(clamp((o.e[1]-1.5)/dd,-1,1)),0.18,1.38);cm.yaw=cm.gyaw=Math.atan2(o.e[0]-cm.tx,o.e[2]-cm.tz)}
function galGo(i){var v=GAL[i],c=GCAM[v.f];if(!c)return;gallery(false);S.camOv={e:c.e,t:c.t,lens:c.lens};S.auto=false;S.tmode=c.tm;S.idle=0;if(S.root)syncBtns();var cm=S.cam;cm.tx=cm.gtx=c.t[0];cm.tz=cm.gtz=c.t[2]}
var GCSS=".kt-gal .gc .go{margin-top:8px;display:inline-block;border:0;border-radius:10px;padding:7px 12px;background:#fff;color:#17365d;font-weight:700;cursor:pointer}.kt-gal{position:absolute;inset:0;z-index:20;background:#0e1116;display:flex;flex-direction:column}.kt-gal[hidden]{display:none}"+
".kt-gal .gi{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden}"+
".kt-gal img{max-width:100%;max-height:100%;object-fit:contain;display:block;transition:opacity .35s}.kt-gal img.ld{opacity:.25}"+
".kt-gal .gc{position:absolute;left:16px;bottom:14px;max-width:min(560px,calc(100% - 32px));background:rgba(14,17,22,.78);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#eef1f5;border-radius:12px;padding:10px 13px;font-size:13px;line-height:1.45}"+
".kt-gal .gc b{display:block;font:700 15px var(--fd,system-ui);margin-bottom:2px}.kt-gal .gc small{display:block;color:#9aa6b6;font-size:11px;margin-top:4px}"+
".kt-gal .gb{display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px;background:#161a21;border-top:1px solid #232a35;align-items:center}"+
".kt-gal .gb button{font:600 12.5px var(--fb,system-ui);border:1px solid #2c3542;background:#1d232c;color:#d6dde7;border-radius:10px;padding:7px 11px;cursor:pointer}"+
".kt-gal .gb button.on{background:#e9e4d8;color:#17202b;border-color:#e9e4d8}.kt-gal .gb .sp{flex:1}.kt-gal .gb .x{background:#e9e4d8;color:#17202b}"+
".kt-gal .nv{position:absolute;top:50%;transform:translateY(-50%);border:0;background:rgba(14,17,22,.55);color:#fff;width:40px;height:56px;border-radius:10px;font-size:22px;cursor:pointer}.kt-gal .nv.l{left:10px}.kt-gal .nv.r{right:10px}"+
"html[data-th=dark] .kt-gal{filter:invert(1) hue-rotate(180deg)}html[data-th=dark] .kt-gal img{filter:invert(1) hue-rotate(180deg)}"+
"@media(max-width:860px){.kt-gal .gb{overflow-x:auto;flex-wrap:nowrap}.kt-gal .gc{font-size:12px}}";
function gallery(on){var r=S.root;if(!r)return;var g=r.querySelector(".kt-gal");
 if(!g){var st=mk("style");st.textContent=GCSS;D.head.appendChild(st);g=mk("div","kt-gal");g.hidden=true;
  g.innerHTML='<div class="gi"><img alt=""><button class="nv l" type="button" aria-label="Sebelumnya">\u2039</button><button class="nv r" type="button" aria-label="Berikutnya">\u203a</button><div class="gc"></div></div><div class="gb"></div>';
  var bar=g.querySelector(".gb");GAL.forEach(function(v,i){var b=mk("button");b.type="button";b.textContent=v.t;b.onclick=function(){galShow(i)};bar.appendChild(b)});
  bar.appendChild(mk("span","sp"));var x=mk("button","x");x.type="button";x.textContent="Kembali ke kota 3D";x.onclick=function(){gallery(false)};bar.appendChild(x);
  g.querySelector(".nv.l").onclick=function(){galShow((S.gi+GAL.length-1)%GAL.length)};g.querySelector(".nv.r").onclick=function(){galShow((S.gi+1)%GAL.length)};
  r.appendChild(g)}
 g.hidden=!on;S.galOn=on;if(on){galShow(S.gi||0);if(S.raf){cancelAnimationFrame(S.raf);S.raf=0}}else if(S.open&&!S.raf){S.last=0;S.raf=requestAnimationFrame(frame)}}
function galShow(i){S.gi=i;var g=S.root.querySelector(".kt-gal"),v=GAL[i],img=g.querySelector("img");img.classList.add("ld");
 img.onload=function(){img.classList.remove("ld")};img.src="komorebi/"+v.f+".webp";img.alt="Render KOMOREBI: "+v.t;
 g.querySelector(".gc").innerHTML="<b>"+esc(v.t)+"</b>"+esc(v.d)+"<small>Render Blender (Cycles), suburb KOMOREBI \u00b7 "+(i+1)+"/"+GAL.length+"</small><button class=\"go\" type=\"button\">Lihat sudut ini di Kota 3D</button>";g.querySelector(".gc .go").onclick=function(){galGo(i)};
 g.querySelectorAll(".gb button").forEach(function(b,k){b.classList.toggle("on",k===i)});
 var n=new Image();n.src="komorebi/"+GAL[(i+1)%GAL.length].f+".webp"}

/* ---------- UI shell ---------- */
var CSS=
"#kt{position:fixed;left:var(--sbw,0px);top:0;right:0;bottom:0;z-index:48;overflow:hidden;background:linear-gradient(180deg,var(--kt-top,#4f9fe4),var(--kt-hor,#cde6f5) 58%);font-family:var(--fb,system-ui,sans-serif);color:#14202e;user-select:none;-webkit-user-select:none}"+
"#kt[hidden]{display:none}#kt canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none}"+
"#kt:after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(10,25,45,.22) 100%)}"+
"html[data-th=dark] #kt{filter:invert(1) hue-rotate(180deg)}@media(max-width:860px){#kt{top:46px;left:0}}"+
".kt-tl0{position:absolute;left:16px;top:14px;display:flex;flex-direction:column;gap:8px;max-width:calc(100% - 32px);pointer-events:none;z-index:3}"+
".kt-tt{display:flex;align-items:center;gap:10px}.kt-tt h2{margin:0;font:800 22px var(--fd,system-ui);letter-spacing:-.01em;color:#fff;text-shadow:0 2px 0 rgba(20,40,70,.35),0 2px 12px rgba(10,30,60,.45)}"+
".kt-tt small{font:700 11px var(--fb,system-ui);color:#14202e;background:rgba(255,255,255,.85);padding:3px 9px;border-radius:10px}"+
".kt-st{display:flex;flex-wrap:wrap;gap:6px;pointer-events:auto}.kt-st span{background:rgba(255,255,255,.88);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-radius:12px;padding:5px 11px;font-size:12px;color:#425066;box-shadow:0 3px 12px rgba(10,30,60,.14)}"+
".kt-st b{color:#14202e;font-size:13.5px;margin-right:2px}.kt-st .bad b{color:#c0261f}.kt-st .wa b{color:#a35f00}"+
".kt-tr{position:absolute;right:14px;top:14px;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:60%;z-index:3}"+
".kt-b{font:700 12.5px var(--fb,system-ui);border:0;border-radius:12px;padding:8px 13px;background:rgba(255,255,255,.9);color:#17365d;cursor:pointer;box-shadow:0 3px 12px rgba(10,30,60,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);white-space:nowrap}"+
".kt-b:hover{background:#fff}.kt-b:active{transform:scale(.96)}.kt-b.on{background:#17365d;color:#fff}.kt-pri{background:#17365d;color:#fff}.kt-pri:hover{background:#204a7c}"+
".kt-lbs{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}"+
".kt-lb{position:absolute;left:0;top:0;display:flex;align-items:center;gap:7px;pointer-events:auto;border:0;cursor:pointer;background:none;padding:0;color:#fff;font:800 12.5px var(--fd,system-ui);letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;text-shadow:0 1px 0 #1b2a3a,1px 0 0 #1b2a3a,-1px 0 0 #1b2a3a,0 -1px 0 #1b2a3a,0 2px 6px rgba(0,0,0,.45)}"+
".kt-lb i{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:800 11px var(--fd,system-ui);font-style:normal;color:#fff;background:#1b9e57;border:2.5px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.35);text-shadow:none}"+
".kt-lb span{max-width:200px;overflow:hidden;text-overflow:ellipsis}.kt-lb span b{color:#b9f5d8}"+
".kt-lb.kt-wa i{background:#e8a317}.kt-lb.kt-wa span b{color:#ffe08a}.kt-lb.kt-bad i{background:#e5484d;animation:ktPulse 1.4s infinite}.kt-lb.kt-bad span b{color:#ffb3b0}.kt-lb.kt-done i{background:#2f7be0}.kt-lb.kt-done span b{color:#b8d8ff}"+
"@keyframes ktPulse{50%{box-shadow:0 0 0 6px rgba(229,72,77,.35),0 3px 8px rgba(0,0,0,.35)}}"+
".kt-lb.mini span{display:none}.kt-lb.mini i{width:24px;height:24px;font-size:9.5px}"+
".kt-lb.on span{background:#17365d;padding:3px 9px;border-radius:10px;text-shadow:none;box-shadow:0 0 0 2px #14d29a}.kt-lb.on i{box-shadow:0 0 0 3px #14d29a,0 3px 8px rgba(0,0,0,.35)}"+
".kt-tip{position:absolute;left:0;top:0;pointer-events:none;background:rgba(20,32,46,.92);color:#fff;border-radius:10px;padding:7px 10px;font-size:12px;display:flex;flex-direction:column;gap:2px;max-width:260px;z-index:5}.kt-tip[hidden]{display:none}.kt-tip span{color:#c9d4e3}"+
".kt-pn{position:absolute;right:14px;top:64px;bottom:14px;width:min(340px,calc(100% - 28px));overflow:auto;background:rgba(255,255,255,.96);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-radius:18px;padding:16px 16px 14px;box-shadow:0 12px 40px rgba(10,30,60,.28);animation:ktIn .3s cubic-bezier(.2,.8,.2,1);z-index:6;user-select:text;-webkit-user-select:text}.kt-pn[hidden]{display:none}"+
"@keyframes ktIn{from{opacity:0;transform:translateX(16px)}}"+
".kt-pn h3{margin:2px 28px 10px 0;font:700 18px/1.25 var(--fd,system-ui);color:#14202e}.kt-pg{display:inline-block;font-size:11px;font-weight:700;color:#17365d;background:rgba(23,54,93,.1);border-radius:8px;padding:1px 8px}"+
".kt-x{position:absolute;right:10px;top:10px;border:0;background:transparent;font-size:15px;color:#586478;cursor:pointer;border-radius:8px;padding:4px 8px}.kt-x:hover{background:#eef2f7}"+
".kt-hd{display:flex;gap:14px;align-items:center;background:#f1f5fa;border-radius:12px;padding:12px;margin-bottom:10px}.kt-hd small{display:block;font-size:11px;color:#586478}.kt-hd b{display:block;font:700 15px var(--fd,system-ui)}.kt-hd span{display:block;font-size:12px;color:#586478;margin-top:2px}"+
".kt-ring{--p:0;flex:none;width:64px;height:64px;border-radius:50%;background:conic-gradient(#14b885 calc(var(--p)*1%),#dde4ee 0);display:grid;place-items:center;position:relative}.kt-ring:before{content:'';position:absolute;inset:6px;border-radius:50%;background:#f1f5fa}.kt-ring b{position:relative;font:700 15px var(--fd,system-ui)!important}"+
".kt-sd{display:flex;gap:4px;margin-top:7px}.kt-sd i{width:22px;height:5px;border-radius:3px;background:#d6deea}.kt-sd i.on{background:#14b885}.kt-sd i.cur{background:#f2c230}"+
".kt-gr{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px}.kt-gr div{background:#f6f8fb;border-radius:10px;padding:7px 8px}.kt-gr small{display:block;font-size:10.5px;color:#586478}.kt-gr b{font:700 17px var(--fd,system-ui)}.kt-gr .bad b{color:#c0261f}.kt-gr .wa b{color:#a35f00}"+
".kt-mt{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:#586478;margin-bottom:10px}.kt-mt b{color:#14202e}"+
".kt-tl>small{display:block;font-size:11.5px;font-weight:600;color:#586478;margin-bottom:4px}.kt-tk{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-top:1px solid #e6ebf2;font-size:13px}.kt-tk i{flex:none;width:8px;height:8px;border-radius:50%;background:#aab4c3;margin-top:5px}.kt-tk i.ip{background:#3b82f6}.kt-tk i.wa{background:#e8a317}.kt-tk i.bad{background:#e5484d}.kt-tk small{display:block;font-size:11px;color:#7a8698}"+
".kt-ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}.kt-ac .kt-b{box-shadow:none;border:1px solid #d5dde8}.kt-ac .kt-pri{border-color:#17365d}"+
".kt-ts{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;z-index:7;width:max-content;max-width:90%}"+
".kt-t{background:rgba(20,32,46,.92);color:#fff;font-size:13px;font-weight:600;padding:9px 14px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);animation:ktUp .3s ease;transition:opacity .4s,transform .4s;text-align:center}.kt-t.out{opacity:0;transform:translateY(8px)}@keyframes ktUp{from{opacity:0;transform:translateY(10px)}}"+
".kt-lg{position:absolute;left:16px;bottom:14px;display:flex;gap:4px;flex-wrap:wrap;align-items:center;background:rgba(255,255,255,.88);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-radius:12px;padding:6px 10px;font-size:11.5px;color:#425066;box-shadow:0 3px 12px rgba(10,30,60,.14);max-width:calc(100% - 32px);z-index:3}"+
".kt-lg span{display:flex;align-items:center;gap:5px;margin-right:8px}.kt-lg i{width:9px;height:9px;border-radius:50%}"+
".kt-hint{position:absolute;left:50%;top:14px;transform:translateX(-50%);background:rgba(20,32,46,.8);color:#fff;font-size:12px;padding:6px 12px;border-radius:10px;pointer-events:none;transition:opacity .8s;white-space:nowrap;z-index:3}"+
".kt-err{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;text-align:center;padding:20px;font-size:14px}"+
"@media(max-width:860px){.kt-tr{top:auto;bottom:62px;right:10px;max-width:calc(100% - 20px)}.kt-pn{top:auto;bottom:0;right:0;left:0;width:auto;max-height:58%;border-radius:18px 18px 0 0}.kt-lg{display:none}.kt-hint{display:none}.kt-st span{font-size:11px;padding:4px 8px}.kt-lb span{max-width:120px}.kt-lb{font-size:11px}}";
function shell(){if(S.root)return S.root;var st=mk("style");st.id="kt-css";st.textContent=CSS;D.head.appendChild(st);
 var r=mk("div");r.id="kt";r.hidden=true;r.setAttribute("role","region");r.setAttribute("aria-label","Kota 3D project");
 r.innerHTML='<canvas aria-label="Kota 3D. Drag untuk memutar, scroll untuk zoom, klik gedung untuk detail."></canvas><div class="kt-lbs"></div>'+
 '<div class="kt-tl0"><div class="kt-tt"><h2>Kota UMBID</h2><small id="kt-clk"></small></div><div class="kt-st"></div></div>'+
 '<div class="kt-tr"><button class="kt-b" data-k="gal" type="button">Visual KOMOREBI</button><button class="kt-b" data-k="time" type="button"></button><button class="kt-b" data-k="dens" type="button"></button><button class="kt-b" data-k="lbl" type="button">Label</button><button class="kt-b" data-k="auto" type="button">Putar otomatis</button><button class="kt-b" data-k="home" type="button">Tengah</button><button class="kt-b kt-pri" data-k="close" type="button">Kembali</button></div>'+
 '<div class="kt-tip" hidden></div><aside class="kt-pn" hidden></aside><div class="kt-ts"></div>'+
 '<div class="kt-lg"><span><i style="background:#1b9e57"></i>On track</span><span><i style="background:#e8a317"></i>Telat / at risk</span><span><i style="background:#e5484d"></i>Blocked</span><span><i style="background:#2f7be0"></i>Selesai</span><span>Bangunan tumbuh sesuai progres</span></div>'+
 '<div class="kt-hint">Drag untuk memutar, klik kanan atau shift-drag untuk geser, scroll untuk zoom, klik bangunan untuk detail</div>';
 D.body.appendChild(r);S.root=r;S.cv=r.querySelector("canvas");
 r.querySelector(".kt-tr").addEventListener("click",function(e){var b=e.target.closest("[data-k]");if(!b)return;var k=b.getAttribute("data-k");
  if(k==="gal")gallery(true);else if(k==="close")close();else if(k==="lbl"){S.labels=!S.labels;lss("kt_lbl",S.labels?"1":"0")}else if(k==="auto"){S.auto=!S.auto;lss("kt_auto",S.auto?"1":"0")}else if(k==="home"){S.camOv=null;home();closePanel()}
  else if(k==="dens"){S.dens=(S.dens+1)%3;lss("kt_dens",String(S.dens))}else if(k==="time"){var o=["auto","day","dusk","night"];S.tmode=o[(o.indexOf(S.tmode)+1)%4];lss("kt_tm",S.tmode)}syncBtns()});
 return r}
function syncBtns(){var r=S.root;r.querySelector('[data-k="dens"]').textContent="Keramaian: "+["Tanpa","Sepi","Sedang"][S.dens];r.querySelector('[data-k="lbl"]').classList.toggle("on",S.labels);r.querySelector('[data-k="auto"]').classList.toggle("on",S.auto);r.querySelector('[data-k="time"]').textContent={auto:"Waktu: Otomatis",day:"Waktu: Siang",dusk:"Waktu: Senja",night:"Waktu: Malam"}[S.tmode]}
function home(){var cm=S.cam,as=S.cv&&S.cv.clientHeight?S.cv.clientWidth/S.cv.clientHeight:1.6;cm.gtx=2;cm.gtz=-1;cm.gyaw=0.67;cm.gpitch=0.68;cm.gdist=118*(as<1?1.9:as<1.3?1.3:1)}
function clock(){var e=$("kt-clk");if(!e)return;var h=hourJkt(),hh=Math.floor(h),mm=Math.floor((h-hh)*60);e.textContent=(hh<10?"0":"")+hh+"."+(mm<10?"0":"")+mm+" WIB"}
function open(){shell();var r=S.root;S.lowq=(W.innerWidth<700)||(navigator.hardwareConcurrency||8)<4;
 if(!S.gl){try{if(S.lowq)SHN=1024;if(!initGL(S.cv))throw new Error("WebGL2 tidak tersedia");S.gl=gl;bindInput(S.cv)}catch(err){r.hidden=false;S.open=true;r.querySelector(".kt-lbs").innerHTML='<div class="kt-err"><b>Kota 3D belum bisa dibuka di browser ini.</b><span>'+esc(err.message||err)+'</span></div>';setNav(true);return}}
 r.hidden=false;S.open=true;setNav(true);smLoad();
 if(!KJ){var lb=r.querySelector(".kt-lbs");if(!S.kjErr)lb.innerHTML='<div class="kt-err"><b>Memuat kota\u2026</b></div>';kjLoad(function(){if(S.kjErr){lb.innerHTML='<div class="kt-err"><b>Kota 3D gagal dimuat.</b><span>'+esc(S.kjErr.message||S.kjErr)+'</span></div>';return}lb.innerHTML="";if(S.open)open2()});return}
 open2()}
function open2(){var r=S.root;
 rebuild(true);S.snap=snap();S.built=true;syncBtns();home();var cm=S.cam;cm.tx=cm.gtx;cm.tz=cm.gtz;cm.yaw=cm.gyaw+0.7;cm.pitch=1.0;cm.dist=cm.gdist*1.4;
 for(var k=0;k<64;k++){if(!S.lots[k]||!S.lots[k].p){S.rise[k]=1;S.riseV[k]=0}}holdRise();
 S.lots.forEach(function(L){if(L.p&&L.stage===4)setTimeout(function(){if(S.open)fireworks(L,2)},2200+L.k*90)});
 clock();if(!S.clk)S.clk=setInterval(function(){clock();if(S.open)summary()},30000);if(!S.pl)S.pl=setInterval(poll,1200);
 var hint=r.querySelector(".kt-hint");hint.style.opacity="1";setTimeout(function(){hint.style.opacity="0"},6000);
 S.last=0;if(!S.raf)S.raf=requestAnimationFrame(frame)}
function holdRise(){var t0=performance.now();S.lots.forEach(function(L,k){if(k>=64||!L.p)return;S.riseV[k]=0;S.rise[k]=0.02;L._at=t0+300+k*90});
 function chk(){var n=performance.now(),pend=false;S.lots.forEach(function(L,k){if(L._at){if(n<L._at){S.rise[k]=0.02;S.riseV[k]=0;pend=true}else{L._at=0;S.riseV[k]=2}}});if(pend&&S.open)requestAnimationFrame(chk)}chk()}
function close(){if(!S.root)return;if(S.galOn){var gg=S.root.querySelector(".kt-gal");if(gg)gg.hidden=true;S.galOn=false}S.root.hidden=true;S.open=false;setNav(false);closePanel();if(S.raf){cancelAnimationFrame(S.raf);S.raf=0}}
function setNav(on){var b=$("kt-nav");if(b)b.classList.toggle("on",on);D.querySelectorAll("#sbm .ni").forEach(function(n){if(n.id==="kt-nav")return;if(on){if(n.classList.contains("on")){n.dataset.ktOn="1";n.classList.remove("on")}}else if(n.dataset.ktOn){n.classList.add("on");delete n.dataset.ktOn}})}

/* ---------- tombol navigasi ---------- */
var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V10l4-2v13"/><path d="M9 21V5l6-2v18"/><path d="M15 21v-9l4 2v7"/><path d="M11.5 8h1M11.5 11h1M11.5 14h1"/></svg>';
function ensureNav(){var box=D.querySelector("#sb .sbb");if(!box)return;var b=$("kt-nav"),th=$("thm");
 if(b&&b.parentNode===box&&(!th||b.nextSibling===th))return;
 if(!b){b=mk("button","ni");b.type="button";b.id="kt-nav";b.title="Kota 3D";b.innerHTML=ICON+"<span>Kota 3D</span>";
  b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();var sb=$("sb");if(sb&&sb.classList.contains("open")){var o=$("sbo");if(o)o.click()}if(S.open)close();else open()})}
 if(th&&th.parentNode===box)box.insertBefore(b,th);else box.appendChild(b)}
D.addEventListener("click",function(e){if(!S.open)return;var n=e.target.closest&&e.target.closest("#sbm .ni");if(n)close()},true);
D.addEventListener("keydown",function(e){if(!S.open)return;if(S.galOn){if(e.key==="Escape")gallery(false);else if(e.key==="ArrowRight")galShow((S.gi+1)%GAL.length);else if(e.key==="ArrowLeft")galShow((S.gi+GAL.length-1)%GAL.length);return}if(e.key==="Escape"){if(S.sel>=0)closePanel();else close()}});
D.addEventListener("visibilitychange",function(){if(D.hidden&&S.raf){cancelAnimationFrame(S.raf);S.raf=0}else if(!D.hidden&&S.open&&!S.raf){S.last=0;S.raf=requestAnimationFrame(frame)}});
function boot(){ensureNav();var m=D.querySelector("#sb .sbb");if(m&&W.MutationObserver)new MutationObserver(function(){ensureNav()}).observe(m,{childList:true})}
setInterval(ensureNav,1500);if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",function(){setTimeout(boot,300)});else setTimeout(boot,300);
if(!D.getElementById("sh3d-js")){var _m=D.createElement("script");_m.id="sh3d-js";_m.src="maskot3d.js";_m.async=true;D.head.appendChild(_m)}
W.KotaUMBID={open:open,close:close,_S:S,_step:function(n,dt){for(var i=0;i<n;i++){S.t+=dt;stepCars(dt)}}};
})();
