/* Maskot 3D (sh3d) - shiba dari Blender menggantikan maskot SVG. Membaca shiba_web.glb (glTF), animasi: jalan, garuk telinga, excited. */
(function(){
"use strict";
if(window.__SH3D)return;window.__SH3D=1;
var D=document,W=window,FPS=24;
var SEG={walk:[1,49],scratch:[60,182],excited:[190,266],sit:[74,74],rest:[55,55]};
var css=D.createElement("style");
css.textContent=".sh3d-host{position:relative}.sh3d-host>svg{visibility:hidden!important}.sh3d-cv{position:absolute;pointer-events:none;image-rendering:auto}"+
"html[data-th=dark] .sh3d-cv{filter:invert(1) hue-rotate(180deg)}#bp.min .sh3d-cv{transform:scale(1.25);transform-origin:50% 60%}";
D.head.appendChild(css);

/* ---------- glTF (GLB) ---------- */
function parseGLB(buf){var dv=new DataView(buf);if(dv.getUint32(0,true)!==0x46546C67)throw new Error("bukan GLB");
 var off=12,json=null,bin=null;while(off<buf.byteLength){var len=dv.getUint32(off,true),type=dv.getUint32(off+4,true);
  if(type===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off+8,len)));else if(type===0x004E4942)bin=buf.slice(off+8,off+8+len);off+=8+len}
 var J=json;function acc(i){var a=J.accessors[i],bv=J.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],o=(bv.byteOffset||0)+(a.byteOffset||0),
  T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType];return new T(bin,o,a.count*n)}
 return{J:J,acc:acc}}
/* ---------- matriks ---------- */
function m4(){return[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
function mul(a,b){var o=new Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function trs(t,r,s){var x=r[0],y=r[1],z=r[2],w=r[3],x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;
 return[(1-(yy+zz))*s[0],(xy+wz)*s[0],(xz-wy)*s[0],0,(xy-wz)*s[1],(1-(xx+zz))*s[1],(yz+wx)*s[1],0,(xz+wy)*s[2],(yz-wx)*s[2],(1-(xx+yy))*s[2],0,t[0],t[1],t[2],1]}
function persp(fy,as,n,f){var t=1/Math.tan(fy/2),nf=1/(n-f);return[t/as,0,0,0,0,t,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0]}
function lookAt(e,c,u){var z0=e[0]-c[0],z1=e[1]-c[1],z2=e[2]-c[2],l=1/Math.hypot(z0,z1,z2);z0*=l;z1*=l;z2*=l;var x0=u[1]*z2-u[2]*z1,x1=u[2]*z0-u[0]*z2,x2=u[0]*z1-u[1]*z0;l=1/Math.hypot(x0,x1,x2);x0*=l;x1*=l;x2*=l;var y0=z1*x2-z2*x1,y1=z2*x0-z0*x2,y2=z0*x1-z1*x0;
 return[x0,y0,z0,0,x1,y1,z1,0,x2,y2,z2,0,-(x0*e[0]+x1*e[1]+x2*e[2]),-(y0*e[0]+y1*e[1]+y2*e[2]),-(z0*e[0]+z1*e[1]+z2*e[2]),1]}
function rotY(a){var c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]}
function nlerp(a,b,t){var d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1,o=[a[0]+(b[0]*s-a[0])*t,a[1]+(b[1]*s-a[1])*t,a[2]+(b[2]*s-a[2])*t,a[3]+(b[3]*s-a[3])*t],l=Math.hypot(o[0],o[1],o[2],o[3]);return[o[0]/l,o[1]/l,o[2]/l,o[3]/l]}

/* ---------- renderer ---------- */
var VS="attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform mat4 uVP;varying vec3 vN;varying vec3 vW;void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;gl_Position=uVP*w;}";
var FS="precision mediump float;varying vec3 vN;varying vec3 vW;uniform vec3 uC;uniform float uR;uniform vec3 uE;"+
"void main(){vec3 n=normalize(vN);vec3 L=normalize(vec3(.55,.85,.6));vec3 V=normalize(uE-vW);float d=max(dot(n,L),0.);d=smoothstep(0.,1.,d)*.85+d*.15;"+
"vec3 amb=mix(vec3(.42,.38,.36),vec3(.78,.84,.95),n.y*.5+.5)*.55;vec3 col=uC*(amb+vec3(1.,.96,.9)*d*.95);"+
"float rim=pow(1.-max(dot(n,V),0.),2.5);col+=vec3(1.,.95,.9)*rim*.18;vec3 h=normalize(L+V);col+=vec3(1.)*pow(max(dot(n,h),0.),mix(8.,90.,1.-uR))*(1.-uR)*.9;"+
"col=col*1.02;gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}";
var R={gl:null,cv:null,prog:null,u:{},meshes:[],nodes:[],anims:[],ok:false,size:256};
function initGL(G){var cv=D.createElement("canvas");cv.width=cv.height=R.size;var gl=cv.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)return false;
 function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
 var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);
 ["uM","uVP","uC","uR","uE"].forEach(function(n){R.u[n]=gl.getUniformLocation(p,n)});R.aP=gl.getAttribLocation(p,"aP");R.aN=gl.getAttribLocation(p,"aN");
 var u32=gl.getExtension("OES_element_index_uint");
 var J=G.J;
 R.meshes=J.meshes.map(function(m){return m.primitives.map(function(pr){var P=G.acc(pr.attributes.POSITION),N=G.acc(pr.attributes.NORMAL),I=G.acc(pr.indices);
  if(I instanceof Uint32Array&&!u32){I=new Uint16Array(I)}var o={n:I.length,t:I instanceof Uint32Array?gl.UNSIGNED_INT:I instanceof Uint8Array?gl.UNSIGNED_BYTE:gl.UNSIGNED_SHORT};
  o.pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,o.pb);gl.bufferData(gl.ARRAY_BUFFER,P,gl.STATIC_DRAW);o.nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,o.nb);gl.bufferData(gl.ARRAY_BUFFER,N,gl.STATIC_DRAW);
  o.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
  var mt=pr.material!=null?J.materials[pr.material]:{},pb=mt.pbrMetallicRoughness||{},bc=pb.baseColorFactor||[1,1,1,1];o.c=[bc[0],bc[1],bc[2]];o.r=pb.roughnessFactor!=null?pb.roughnessFactor:0.6;return o})});
 R.nodes=J.nodes.map(function(n,i){return{i:i,name:n.name,mesh:n.mesh,ch:n.children||[],t0:n.translation||[0,0,0],r0:n.rotation||[0,0,0,1],s0:n.scale||[1,1,1]}});
 var isChild={};R.nodes.forEach(function(n){n.ch.forEach(function(c){isChild[c]=1})});R.roots=R.nodes.filter(function(n){return!isChild[n.i]});
 R.byName={};R.nodes.forEach(function(n){R.byName[n.name]=n});
 R.ch=[];(J.animations||[]).forEach(function(a){a.channels.forEach(function(c){var s=a.samplers[c.sampler];R.ch.push({node:c.target.node,path:c.target.path,t:G.acc(s.input),v:G.acc(s.output),k:c.target.path==="rotation"?4:3})})});
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);R.gl=gl;R.cv=cv;R.prog=p;return true}
function sample(ch,time){var t=ch.t,n=t.length,k=ch.k,v=ch.v;if(time<=t[0])return Array.prototype.slice.call(v,0,k);if(time>=t[n-1])return Array.prototype.slice.call(v,(n-1)*k,n*k);
 var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(t[m]<=time)lo=m;else hi=m}var f=(time-t[lo])/(t[hi]-t[lo]),a=Array.prototype.slice.call(v,lo*k,lo*k+k),b=Array.prototype.slice.call(v,hi*k,hi*k+k);
 if(k===4)return nlerp(a,b,f);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}
function pose(frame,mods){var time=frame/FPS;R.nodes.forEach(function(n){n.t=n.t0;n.r=n.r0;n.s=n.s0});
 R.ch.forEach(function(c){var nd=R.nodes[c.node],v=sample(c,time);if(c.path==="translation")nd.t=v;else if(c.path==="rotation")nd.r=v;else nd.s=v});
 if(mods&&mods.eyes!=null)["Mata_K","Mata_N","Kilau_K","Kilau_N"].forEach(function(nm){var n=R.byName[nm];if(n)n.s=[n.s[0],n.s[1]*mods.eyes,n.s[2]]});
 if(mods&&mods.tail&&R.byName.P_Ekor){var n=R.byName.P_Ekor,a=mods.tail;n.r=nlerp(n.r,[0,Math.sin(a),0,Math.cos(a)],1)}}
function draw(root,eyeAng){var gl=R.gl;gl.viewport(0,0,R.size,R.size);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(R.prog);
 var e=[3.05*Math.sin(0.62),1.75,3.05*Math.cos(0.62)],vp=mul(persp(0.62,1,0.1,20),lookAt(e,[0.02,0.8,0.02],[0,1,0]));gl.uniformMatrix4fv(R.u.uVP,false,vp);gl.uniform3fv(R.u.uE,e);
 function walk(n,parent){var M=mul(parent,trs(n.t,n.r,n.s));if(n.mesh!=null)R.meshes[n.mesh].forEach(function(o){gl.uniformMatrix4fv(R.u.uM,false,M);gl.uniform3fv(R.u.uC,o.c);gl.uniform1f(R.u.uR,o.r);
  gl.bindBuffer(gl.ARRAY_BUFFER,o.pb);gl.enableVertexAttribArray(R.aP);gl.vertexAttribPointer(R.aP,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,o.nb);gl.enableVertexAttribArray(R.aN);gl.vertexAttribPointer(R.aN,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.ib);gl.drawElements(gl.TRIANGLES,o.n,o.t,0)});n.ch.forEach(function(c){walk(R.nodes[c],M)})}
 R.roots.forEach(function(n){walk(n,root)})}

/* ---------- state animasi per host ---------- */
var hosts=[],clock=0,last=0;
function Host(btn,isMain){this.btn=btn;this.main=isMain;this.cv=D.createElement("canvas");this.cv.className="sh3d-cv";this.ctx=this.cv.getContext("2d");btn.classList.add("sh3d-host");btn.appendChild(this.cv);
 this.seg="rest";this.t=0;this.once=null;this.idleT=8+Math.random()*10;this.spin=0;this.mood="";this.fit()}
Host.prototype.fit=function(){var svg=this.btn.querySelector("svg");if(!svg)return;var br=this.btn.getBoundingClientRect(),sr=svg.getBoundingClientRect();if(!sr.width)return;
 var s=Math.max(sr.width,sr.height)*1.42,x=sr.left-br.left+sr.width/2-s/2,y=sr.top-br.top+sr.height-s*0.9;var st=this.cv.style;st.left=x+"px";st.top=y+"px";st.width=s+"px";st.height=s+"px";
 var px=Math.round(s*Math.min(2,W.devicePixelRatio||1));if(this.cv.width!==px){this.cv.width=this.cv.height=px}};
Host.prototype.play=function(seg,once){if(once){this.once=seg;this.t=0}else if(this.seg!==seg){this.seg=seg;this.t=0}};
Host.prototype.step=function(dt){var host=this.btn.closest("#bp,#bph")||this.btn,m=host.getAttribute("data-m")||"",walking=host.classList.contains("walk");
 if(host.classList.contains("spin")&&this.spin<=0)this.spin=0.9;if(this.spin>0)this.spin-=dt;
 if(m!==this.mood){this.mood=m;if(m==="wow"||m==="cheer")this.play("excited",true)}
 var base=walking?"walk":m==="cheer"||m==="happy"?"excited":m==="worry"?"scratch":m==="sleep"||m==="focus"?"sit":"rest";
 if(base!=="rest")this.idleT=10+Math.random()*12;else{this.idleT-=dt;if(this.idleT<0&&!this.once){this.play(Math.random()<0.55?"scratch":"excited",true);this.idleT=18+Math.random()*16}}
 var seg=this.once||base,sp=seg==="excited"&&m==="happy"&&!this.once?0.7:1;this.t+=dt*FPS*sp;var r=SEG[seg],len=r[1]-r[0],fr;
 if(this.once){if(this.t>=len){this.once=null;this.t=0;seg=base;r=SEG[seg];len=r[1]-r[0]}}
 fr=len>0?r[0]+(this.t%len):r[0];if(this.once)fr=r[0]+Math.min(this.t,len);
 var mods={};if(m==="sleep")mods.eyes=0.15;if(seg==="rest"||seg==="sit")mods.tail=Math.sin(clock*(m==="sleep"?1.2:5))*(m==="sleep"?0.05:0.22);
 this.frame=fr;this.mods=mods;this.bob=seg==="rest"||seg==="sit"?Math.sin(clock*2.2)*0.012:0;this.yaw=(this.spin>0?(1-this.spin/0.9)*Math.PI*2:0)+(seg==="rest"?Math.sin(clock*0.5)*0.12:0)};
Host.prototype.render=function(){if(!this.btn.isConnected)return false;var r=this.btn.getBoundingClientRect();if(!r.width)return true;
 pose(this.frame,this.mods);var root=mul(rotY(this.yaw),trs([0,this.bob,0],[0,0,0,1],[1,1+this.bob*2,1]));draw(root);
 var c=this.ctx;c.clearRect(0,0,this.cv.width,this.cv.height);c.drawImage(R.cv,0,0,this.cv.width,this.cv.height);return true};
function scan(){if(!R.ok)return;D.querySelectorAll("#bp .bps0,#bph .bps0").forEach(function(b){if(!b.querySelector(".sh3d-cv")&&b.querySelector("svg"))hosts.push(new Host(b,!!b.closest("#bp")))});
 hosts=hosts.filter(function(h){return h.btn.isConnected})}
function loop(now){requestAnimationFrame(loop);if(!R.ok||D.hidden)return;var dt=Math.min(0.1,(now-(last||now))/1000);if(dt<1/40&&last)return;last=now;clock+=dt;
 hosts.forEach(function(h){h.fit();h.step(dt);h.render()})}
function getModel(){return new Promise(function(res,rej){function dec(){var s=atob(W.__SHIBA_GLB),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);res(u.buffer)}
 if(W.__SHIBA_GLB)return dec();var sc=D.createElement("script");sc.src="shiba_model.js";sc.async=true;sc.onload=function(){W.__SHIBA_GLB?dec():rej(new Error("model kosong"))};sc.onerror=function(){rej(new Error("model tidak ditemukan"))};D.head.appendChild(sc)})}
function start(){getModel().then(function(b){var G=parseGLB(b);if(!initGL(G))return;R.ok=true;scan();
  if(W.MutationObserver)new MutationObserver(function(){scan()}).observe(D.body,{childList:true,subtree:true});setInterval(scan,2000);requestAnimationFrame(loop)}).catch(function(e){try{console.warn("Maskot 3D tidak dimuat:",e)}catch(_){}})}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",start);else start();
W.Maskot3D={hosts:function(){return hosts},R:R};
})();
