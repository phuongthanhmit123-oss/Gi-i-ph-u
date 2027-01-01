/* Khung nhìn 3D. Dữ liệu xương, cơ, da: BodyParts3D (CC BY-SA 2.1 JP); đường đi thần kinh dựa trên Z-Anatomy (CC BY-SA). */
const $=i=>document.getElementById(i),san=$('san'),V=(x,y,z)=>new THREE.Vector3(x,y,z),tinh=matchMedia('(prefers-reduced-motion:reduce)').matches;
const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,1,4000);cam.up.set(0,0,1);
let gl;try{gl=new THREE.WebGLRenderer({canvas:$('cv'),antialias:true,alpha:true})}catch(e){}
const troi=new THREE.HemisphereLight(0xfff8ee,0x5a5552,.5),den=new THREE.DirectionalLight(0xffffff,.66);troi.position.set(0,0,1);scene.add(troi,den,den.target);
const st={c:V(-80,-50,650),z:200,y:180,p:4},Q={xuong:{},co:{},da:{},day:{},tam:{},khop:{},them:{}},bat={co:true,da:true,nhan:true};
let ban=true,bay=null,chay3=null,san3=null,sanMo=false,goc=null,ND=null;
const b64=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
function luoi(o){const q=b64(o.p||o.v,Uint16Array),p=new Float32Array(q.length),g=new THREE.BufferGeometry();for(let i=0;i<q.length;i++)p[i]=q[i]*o.sc+o.lo[i%3];g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(b64(o.f,Uint16Array),1));if(typeof o.g=='string')g.setAttribute('gan',new THREE.BufferAttribute(b64(o.g,Uint8Array),1,true));return g}
const xoa=g=>{g.computeVertexNormals();g.computeBoundingBox();return g};
const N=32;
const un=(s,n)=>{const b=b64(s,Uint8Array),o=new Int8Array(n);let i=0,k=0;const sg=x=>x>127?x-256:x;while(i<b.length){const c=b[i++];if(c<128)for(let j=0;j<=c;j++)o[k++]=sg(b[i++]);else{let m=(c-128)*256+b[i++];const v=sg(b[i++]);while(m--)o[k++]=v}}return o};
/* DON: chất liệu xương đơn giản, tự bật khi máy vẽ xương bị đen */
let DON=false,daThu=false;const MX=[];
function donGian(){DON=true;MX.forEach(m=>{m.defines={...m.defines,DON:1};m.needsUpdate=true});ban=true}
function thuXuong(){const L=Object.values(Q.xuong).filter(m=>m.visible);if(!L.length)return;daThu=true;
  try{const n=96,T=new THREE.WebGLRenderTarget(n,n),b=new Uint8Array(n*n*4),an=scene.children.filter(o=>o.visible&&!o.isLight&&!L.includes(o));an.forEach(o=>o.visible=false);
    gl.setRenderTarget(T);gl.clear();gl.render(scene,cam);gl.readRenderTargetPixels(T,0,0,n,n,b);gl.setRenderTarget(null);an.forEach(o=>o.visible=true);T.dispose();
    let c=0,toi=0;for(let i=0;i<b.length;i+=4)if(b[i+3]>200){c++;if(b[i]+b[i+1]+b[i+2]<150)toi++}
    window.__xuong=[c,toi];if(c<20){daThu=false;thuXuong.n=(thuXuong.n||0)+1;if(thuXuong.n>20)daThu=true}else if(toi/c>.35)donGian()}catch(e){console.error(e);gl.setRenderTarget(null)}}
function boneMat(A,R){
  const u=R?{hc:{value:new THREE.Color()},tint:{value:.85},sel:{value:0},cnt:{value:0},pts:{value:Array.from({length:N},()=>new THREE.Vector4())}}:{};Object.assign(u,{uC:{value:V(...A.o.ctr)},aS:{value:V(...A.o.aS)},aN:{value:V(...A.o.aN)}});
  const m=new THREE.MeshPhongMaterial({color:0xffffff,shininess:14,specular:0x3a3833,side:THREE.DoubleSide,transparent:!!R,depthWrite:!R});
  m.userData.u=R?u:{mode:{value:0}};m.userData.x=1;m.extensions={derivatives:true};m.customProgramCacheKey=()=>'xuong'+(R?1:0)+(m.defines&&m.defines.DON?'d':'');m.defines=DON?{DON:1}:{};MX.push(m);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=`attribute vec4 a1,a2;varying vec4 vA,vB;varying vec3 oP;${R?'attribute float sd;varying float vS;':''}\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvA=a1;vB=a2;oP=position;${R?'vS=sd/42.;':''}`);
    s.fragmentShader=`varying vec4 vA,vB;varying vec3 oP;uniform vec3 uC,aS,aN;${R?`varying float vS;uniform vec3 hc;uniform float tint,sel;uniform int cnt;uniform vec4 pts[${N}];`:''}
    float h1(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
        float gH=0.,gC=0.;
    #ifdef DON
    vec3 bone(float px){gC=step(.5,vB.z);return mix(vec3(.93,.895,.815),vec3(.715,.72,.75),gC);}
    #else
    vec3 bone(float px){
      vec3 q=oP-uC;float f1=1.-smoothstep(.4,1.5,px),f2=1.-smoothstep(.2,.7,px);
      gC=smoothstep(-.1-px*.5,.1+px*.5,(vB.z*254.-127.)/42.);
      if(gC>.995)return vec3(.715,.72,.75)*(.965+.05*ns(q*.5)+.05*f2*ns(q*2.6));
      vec3 a=aN;float al=dot(q,a),sl=dot(q,aS);vec3 qn=(q-a*al)*.95+a*al*.085,qs=(q-aS*sl)*1.05+aS*sl*.06;
      float gs=ns(qs)*.6+ns(qs*2.6+7.)*.4,gn=ns(qn)*.55+ns(qn*2.2+3.)*.45,gi=ns(q*.5)*.5+ns(q*1.5+5.)*.5,wS=vB.y,wN=vB.x,wI=max(0.,1.-wS-wN);
      float g=(gs*wS+gn*wN+gi*wI)/(wS+wN+wI),b=ns(q*.055+2.)*.6+ns(q*.16)*.4;
      
      float dk=clamp((vA.y-.5)*1.5,0.,1.),lt=clamp((.5-vA.y)*1.5,0.,1.);
      vec3 o=mix(vec3(.94,.912,.842),vec3(.755,.68,.54),clamp((g-.48)*1.05*f1+.3*b+dk*.8+vA.w*.2*gi-.05,0.,1.));
      o=mix(o,vec3(.98,.955,.89),lt*.55);
      gH=(1.-gC)*f1*((g-.5)*mix(.1,.2,max(vA.w,wN*.9))+(ns(q*.6)-.5)*vA.w*.42+(ns(q*1.9+4.)-.5)*vA.w*.1*f2);
      return mix(o,vec3(.715,.72,.75),gC);}
    #endif
    ${R?`float reg(){if(cnt==0)return vS;float m=-9.;for(int i=0;i<${N}-1;i++){if(i>=cnt-1)break;vec3 a=pts[i].xyz,ab=pts[i+1].xyz-a;float t=clamp(dot(oP-a,ab)/max(dot(ab,ab),1e-5),0.,1.);m=max(m,mix(pts[i].w,pts[i+1].w,t)-distance(oP,a+ab*t));}return m;}`:''}
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float px=length(fwidth(oP));${R?'float sD=reg();if(cnt>0&&sel>.5)sD+=clamp(px*1.4-.25,0.,1.6);float w_=max(px*.75,.06),rA=smoothstep(-w_,w_,sD);if(rA<.01)discard;diffuseColor.a*=rA;':''}
      vec3 bc=bone(px);${R?'float lu=dot(bc,vec3(.3,.55,.15));bc=mix(bc,hc*(.62+.48*lu),tint);if(sel>.5)bc=mix(bc,vec3(1.),(cnt>0?.75*(1.-smoothstep(.15,.4,px)):.75)*(1.-smoothstep(.12+px*.6,.35+px*1.3,sD)));':''}
      diffuseColor.rgb*=bc;`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#ifndef DON
      {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 gr=sign(dt)*(dFdx(gH)*R1+dFdy(gH)*R2);if(abs(dt)>1e-9)normal=normalize(abs(dt)*normal-gr);}
#endif
`)
     .replace('#include <lights_phong_fragment>','#include <lights_phong_fragment>\nmaterial.specularShininess=mix(12.,260.,gC);material.specularStrength=mix(.4,1.25,gC);')
     .replace('#include <aomap_fragment>','float ao_=pow(vA.x,1.5);reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,vec3(dot(reflectedLight.indirectDiffuse,vec3(.333))),.25)*ao_*1.38;reflectedLight.directDiffuse*=mix(1.,ao_,.55)*.93;reflectedLight.directSpecular*=ao_;\n');};
  return m}


const AS={},BO={};/* AS: tệp xương; BO: tên xương -> tệp chứa nó */
const TEP={chau:'chau',dui:'dui',chay:'chay',mac:'mac',cung:'phu',bche:'phu',n12:'phu',l1:'phu',l2:'phu',l3:'phu',l4:'phu',don:'don',vai:'vai',ctay:'ctay',quay:'quay',tru:'tru',tay:'tay',than:'than',so:'so'};
const BAN='sen got ghe chemt chemg chemn hop b1 b2 b3 b4 b5 g1 g2 g3 g4 g5 u2 u3 u4 u5 x1 x2 x3 x4 x5 vung'.split(' ');BAN.forEach(k=>TEP[k]='ban');
const SO='s_hamduoi s_rangd s_giap s_mong s_rangt s_htp s_htt s_kcp s_kct s_gmp s_lamia s_xmp s_xmt s_muip s_muit s_lep s_sang s_let s_tdp s_buom s_tran s_dinhp s_gmt s_tdt s_dinht s_cham'.split(' '),THAN='d_chau d_cung d_dia d_l5 d_l4 d_l3 d_s9 d_s11 d_s10 d_s12 d_l2 d_l1 d_n12 d_sun d_s8 d_s7 d_s6 d_n11 d_n10 d_s5 d_s4 d_than d_kiem d_n9 d_n8 d_n7 d_n6 d_s3 d_s2 d_can d_n5 d_n4 d_s1 d_n2 d_n3 d_c7 d_c6 d_n1 d_c5 d_c4 d_c3 d_c2 d_c1'.split(' ');SO.forEach(k=>TEP[k]='so');THAN.forEach(k=>TEP[k]='than');
const NHOMX={ban:BAN,so:SO,than:THAN,cs:THAN.filter(k=>/^d_([cnl]\d+|dia)$/.test(k)),suon:THAN.filter(k=>/^d_s\d+$/.test(k))};
const moRong=L=>L.flatMap(k=>NHOMX[k]||[k]);
function docXuong(o){const n=o.n,Z=b64(o.v,Uint8Array),p=new Float32Array(n*3),m=n*3;
  for(let c=0,k=0;c<3;c++){let s=0;for(let i=0;i<n;i++,k++){const z=Z[k]|Z[k+m]<<8;s+=(z>>1)^-(z&1);p[i*3+c]=s*o.sc+o.lo[c]}}
  const B=b64(o.f,Uint8Array),x=new Uint16Array(o.t*3);for(let i=0,j=0,h=0;i<x.length;i++){let v=0,s=0,b;do{b=B[j++];v|=(b&127)<<s;s+=7}while(b>127);x[i]=h-v;if(!v)h++}
  const g=new THREE.BufferGeometry(),u=k=>b64(o[k],Uint8Array),a1=new Uint8Array(n*4),a2=new Uint8Array(n*4),Q4=['ao','tn','po','ro'].map(u),B2=[u('nk'),u('sh'),un(o.ct,n)];
  for(let i=0;i<n;i++){for(let k=0;k<4;k++)a1[i*4+k]=Q4[k][i];a2[i*4]=B2[0][i];a2[i*4+1]=B2[1][i];a2[i*4+2]=B2[2][i]+127}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(x,1));g.computeVertexNormals();g.setAttribute('a1',new THREE.BufferAttribute(a1,4,true));g.setAttribute('a2',new THREE.BufferAttribute(a2,4,true));
  const A={o,g,x,p,n,nr:g.attributes.normal.array,G:o.G||{[o.id]:[0,n,0,x.length]},rg:{}};AS[o.id]=A;
  for(const k in A.G){const q=new THREE.BufferGeometry();for(const t of['position','normal','a1','a2'])q.setAttribute(t,g.attributes[t]);q.setIndex(new THREE.BufferAttribute(x.subarray(A.G[k][2],A.G[k][3]),1));
    const b=new THREE.Box3(),w=V(0,0,0);for(let i=A.G[k][0];i<A.G[k][1];i++)b.expandByPoint(w.set(p[i*3],p[i*3+1],p[i*3+2]));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new THREE.Sphere());them('xuong',k,new THREE.Mesh(q,boneMat(A)))}}
/* L5 lấy từ bộ xương gốc, vẽ cùng chất liệu với các xương khác */
function docL5(o){const g=xoa(luoi(o)),n=g.attributes.position.count,a1=new Uint8Array(n*4),a2=new Uint8Array(n*4),c=g.boundingBox.getCenter(V(0,0,0));for(let i=0;i<n;i++){a1.set([235,128,20,70],i*4)}g.setAttribute('a1',new THREE.BufferAttribute(a1,4,true));g.setAttribute('a2',new THREE.BufferAttribute(a2,4,true));them('xuong','l5',new THREE.Mesh(g,boneMat({o:{ctr:c.toArray(),aS:[0,0,1],aN:[0,0,1]}})))}
/* ---- vùng tô trên xương ---- */
const lopRg=[];let rk=0,mauRg={};
const cap=(x,y,z,L,w)=>{let m=-9;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],u=b[0]-a[0],v=b[1]-a[1],w_=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v+(z-a[2])*w_)/Math.max(u*u+v*v+w_*w_,1e-5))),d=a[3]+(b[3]-a[3])*t-Math.hypot(x-a[0]-u*t,y-a[1]-v*t,z-a[2]-w_*t);if(d>m){m=d;if(w)w[0]=t>.5?i+1:i}}return m};
function vung(A,r){if(A.rg[r])return A.rg[r];const out=[],mk=(sd,L,bo)=>{for(const k in A.G){if(bo&&k!=bo)continue;const[,,s,e]=A.G[k],x=[],I=A.x;for(let i=s;i<e;i+=3)if(Math.max(sd[I[i]],sd[I[i+1]],sd[I[i+2]])>-15)x.push(I[i],I[i+1],I[i+2]);if(!x.length)continue;
    const g=new THREE.BufferGeometry();for(const t of['position','normal','a1','a2'])g.setAttribute(t,A.g.attributes[t]);g.setAttribute('sd',new THREE.BufferAttribute(sd,1));g.setIndex(x);g.boundingSphere=Q.xuong[k].geometry.boundingSphere;
    const m=new THREE.Mesh(g,boneMat(A,1)),U=m.material.userData.u;if(L){U.cnt.value=L.length;L.forEach((q,i)=>U.pts.value[i].set(...q))}m.visible=false;m.userData={line:!!L,b:k};scene.add(m);lopRg.push(m);out.push(m)}};
  if(r=='*')mk(new Int8Array(A.n).fill(120));else if(A.o.R[r])mk(un(A.o.R[r],A.n));
  (A.o.L[r]||[]).map(L=>typeof L[L.length-1]=='string'?[L.slice(0,-1),L[L.length-1]]:[L,null]).forEach(([L,bo])=>{const s=new Int8Array(A.n).fill(-127),p=A.p,N3=A.nr,[a,b]=bo?A.G[bo]:[0,A.n],w=[0],M=Math.max(...L.map(q=>q[3]))+1.5,lo=[0,1,2].map(c=>Math.min(...L.map(q=>q[c]))-M),hi=[0,1,2].map(c=>Math.max(...L.map(q=>q[c]))+M),nq=L.map(()=>[1e9,0]),C=[];
    for(let i=a;i<b;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];if(x<lo[0]||y<lo[1]||z<lo[2]||x>hi[0]||y>hi[1]||z>hi[2])continue;C.push(i);L.forEach((q,j)=>{const d=(x-q[0])**2+(y-q[1])**2+(z-q[2])**2;if(d<nq[j][0])nq[j]=[d,i]})}
    for(const i of C){const d=cap(p[i*3],p[i*3+1],p[i*3+2],L,w)+.9,j=nq[w[0]][1];if(d>-.4&&N3[i*3]*N3[j*3]+N3[i*3+1]*N3[j*3+1]+N3[i*3+2]*N3[j*3+2]>-.1)s[i]=Math.max(-127,Math.min(120,d*42))}
    mk(s,L,bo)});
  return A.rg[r]=out}
const MRG={d:[.93,.2,.1],n:[1,.62,.02],x:[.13,.47,.95],m:[.9,.86,.74]};
function to(a,r,c){const A=AS[a];if(!A)return;const[n,f]=r.split('@'),F=f&&f.split(',');vung(A,n).forEach(m=>{const b=m.userData.b;if(!Q.xuong[b].visible||F&&!F.includes(b))return;const M=m.material,U=M.userData.u,k=++rk+(m.userData.line?90:0);m.visible=true;(mauRg[c]=mauRg[c]||[]).push(m);m.renderOrder=k*.001;M.polygonOffset=true;M.polygonOffsetFactor=0;M.polygonOffsetUnits=-Math.min(k,160)*2;U.hc.value.setRGB(...MRG[c]);U.tint.value=.88;U.sel.value=c=='d'?1:0})}
function ong({p:P,w:W,t:D,a,b},mach){const n=P.length,K=mach?12:24,p=[],x=[],m=[],R0=[],c=P.map(a=>V(...a)),A=V(...a),B0=V(...b);
  for(let i=0;i<n;i++){const T=c[Math.min(n-1,i+1)].clone().sub(c[Math.max(0,i-1)]).normalize();let N=A.clone().lerp(B0,i/(n-1));N.sub(T.clone().multiplyScalar(N.dot(T)));if(N.lengthSq()<.02)N=V(T.y,-T.x,.01).cross(T);N.normalize();const B=T.clone().cross(N);
    for(let k=0;k<K;k++){const a=k/K*6.28319,g=mach?0:Math.cos(a*8+Math.sin(i*.05)*1.4),R=1+.045*g,v=c[i].clone().addScaledVector(N,Math.cos(a)*R*D[i]/2).addScaledVector(B,Math.sin(a)*R*W[i]/2),s=mach?1:.88+.12*g;p.push(v.x,v.y,v.z);m.push(s,s,s);R0.push(D[i]/2);if(i<n-1){const u=i*K+k,q=i*K+(k+1)%K;x.push(u,q,u+K,q,q+K,u+K)}}}
  const t=x.length;for(const[i,d]of[[0,-1],[n-1,1]]){const j=p.length/3,T=c[Math.max(1,i)].clone().sub(c[Math.max(1,i)-1]).normalize(),v=c[i].clone().addScaledVector(T,d*D[i]*.3);p.push(v.x,v.y,v.z);m.push(1,1,1);R0.push(D[i]/2);for(let k=0;k<K;k++){const a=i*K+k,b=i*K+(k+1)%K;d<0?x.push(j,b,a):x.push(j,a,b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(m,3));g.setAttribute('bk',new THREE.Float32BufferAttribute(R0,1));g.setIndex(x);g.userData={n:x.length,t};return xoa(g)}
const phong=o=>new THREE.MeshPhongMaterial({side:THREE.DoubleSide,...o});
/* khi thu nhỏ, dây mảnh vẫn được vẽ tối thiểu khoảng 1,6 điểm ảnh để nhìn thấy */
const PX={value:.1};function matDay(m){const x=phong({vertexColors:true,shininess:m?50:38,specular:m?0x552222:0x4a3e1c});x.customProgramCacheKey=()=>'day';x.onBeforeCompile=s=>{s.uniforms.px=PX;s.vertexShader='uniform float px;attribute float bk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*max(0.,px*1.0-bk);')};return x}

function them(l,k,m,r=0){m.visible=false;m.renderOrder=r;m.userData.l=l;m.userData.k=k;scene.add(m);Q[l][k]=m}
/* ---- nạp dữ liệu khi cần ---- */
const NAP={};let dangNap=0;
const lay=(f,xu)=>NAP[f]||(NAP[f]=(dangNap++,baoNap(),fetch('mo-hinh/'+f+'.json').then(r=>{if(!r.ok)throw Error('Không tải được '+f);return r.json()}).then(xu).catch(e=>{delete NAP[f];console.error(e);throw e}).finally(()=>{dangNap--;baoNap()})));
const baoNap=()=>{$('tai').hidden=!dangNap||!san3||nhinDu(san3)};
const napXuong=k=>k=='l5'?napTam():lay('xuong-'+TEP[k],docXuong);
const napTam=()=>lay('tam',d=>{d.tam.forEach(o=>them('tam',o.id,new THREE.Mesh(xoa(luoi(o)),phong({color:0xe9dfc8,transparent:true,opacity:.8,shininess:10,specular:0x222222})),2));docL5(d.l5)});
/* cơ: thuộc tính gan (0–1) là phần gân, tô trắng ngà. Tô đầu bám ngay trên cơ: bd = (hướng, ngưỡng) nếu bk=0, (tâm, bán kính) nếu bk=1 */
function matCo(){const m=phong({color:0xb5483f,shininess:18,specular:0x331c1a,transparent:true,depthWrite:false}),u=m.userData.u={bd:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector4())},bc:{value:[0,1,2,3,4,5].map(()=>V(0,0,0))},bk:{value:[-1,-1,-1,-1,-1,-1]}};
  m.customProgramCacheKey=()=>'co';m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 wB;attribute float gan;varying float vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwB=position;vG=gan;');
    s.fragmentShader='varying vec3 wB;varying float vG;uniform vec4 bd[6];uniform vec3 bc[6];uniform float bk[6];\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.85,.80)*(.72+.28*vG),smoothstep(.12,.7,vG));diffuseColor.a=mix(diffuseColor.a,min(1.,max(diffuseColor.a,min(.9,diffuseColor.a+.48))),vG);if(!gl_FrontFacing&&vG>.35)discard;\nfor(int i=0;i<6;i++){if(bk[i]<-.5)continue;float e=bk[i]<.5?dot(wB,bd[i].xyz)-bd[i].w:bd[i].w-distance(wB,bd[i].xyz);float k=smoothstep(-.25,.25,e);diffuseColor.rgb=mix(diffuseColor.rgb,bc[i],k*.92);diffuseColor.a=max(diffuseColor.a,k*.96);}')};return m}
const napCo=tep=>lay(tep,d=>d.forEach(o=>them('co',o.id,new THREE.Mesh(xoa(luoi(o)),matCo()),5)));
const napDa=(f='da')=>lay(f,d=>{const D=luoi({...d,f:d.g.mn||d.g.u_k});for(const k in d.g){const g=new THREE.BufferGeometry();g.setAttribute('position',D.attributes.position);g.setIndex(new THREE.BufferAttribute(b64(d.g[k],Uint16Array),1));them('da',k,new THREE.Mesh(xoa(g),phong({color:ND.mda[k]||'#cdbba6',shininess:8,specular:0x111111,transparent:true})),6)}});
const napDay=(f='day')=>lay(f,d=>{for(const k in d){const m=/^(a_|vk_)/.test(k);them('day',k,new THREE.Mesh(ong(d[k],m),matDay(m)));Q.day[k].userData.P=d[k].p.map(a=>V(...a))}});
let KH=null;const napKhop=()=>lay('khop',d=>{KH=d});
/* dải dây chằng (k:'d'): rows là các thớ xếp cạnh nhau, mỗi thớ là dãy điểm từ nguyên ủy tới bám tận, t là bề dày (mm). Vẽ thành một phiến có vân sợi */
function daiSoi(e){const nL=Math.max(24,e.rows[0].length*5),C=e.rows.map(r=>new THREE.CatmullRomCurve3(r.map(a=>V(...a)),false,'centripetal').getPoints(nL-1)),nW=Math.max(16,Math.min(72,(C.length-1)*6)),G=[];
  for(let i=0;i<nL;i++)G.push(new THREE.CatmullRomCurve3(C.map(c=>c[i]),false,'centripetal').getPoints(nW-1));
  let be=0;for(const g of G)for(let j=1;j<nW;j++)be+=g[j].distanceTo(g[j-1]);const nf=Math.max(3,Math.min(nW/3.2,be/nL/1.5)),p=[],c=[],x=[],M=2*nW;
  for(let i=0;i<nL;i++){const A=[],D=Math.min(i,nL-1-i)/nL,d=.55+.45*Math.min(1,D*9);
    for(let j=0;j<nW;j++){const a=G[Math.min(nL-1,i+1)][j].clone().sub(G[Math.max(0,i-1)][j]),b=G[i][Math.min(nW-1,j+1)].clone().sub(G[i][Math.max(0,j-1)]),n=a.cross(b).normalize(),u=j/(nW-1),g=.5+.3*Math.cos(6.2832*u*nf+.5*Math.sin(i*.17+u*9))+.2*Math.cos(6.2832*u*nf*.37+1+.4*Math.sin(i*.11+u*5)),h=e.t/2*d*(.3+.7*Math.pow(Math.max(0,1-Math.pow(2*u-1,4)),.5))*(.84+.16*g);A.push([G[i][j].clone().addScaledVector(n,h),G[i][j].clone().addScaledVector(n,-h),.84+.16*g])}
    for(let j=0;j<nW;j++){p.push(...A[j][0].toArray());c.push(A[j][2],A[j][2],A[j][2])}for(let j=nW-1;j>=0;j--){p.push(...A[j][1].toArray());c.push(A[j][2],A[j][2],A[j][2])}
    if(i<nL-1)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;x.push(a,a+M,b,b,a+M,b+M)}}
  for(const i of[0,nL-1])for(let j=0;j<nW-1;j++){const o=i*M,a=o+j,b=o+j+1,a2=o+M-1-j,b2=o+M-2-j;x.push(a,b,a2,b,b2,a2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(x);g.computeVertexNormals();return g}
function hinhKhop(id,mau,o=1){const G=hinhKhop0(id),M=G.userData.M;M.forEach(m=>mau?m.color.setRGB(...MRG[mau]):m.color.set(0xee3a1e));for(const m of[M[0],M[2]])if(m.opacity!=o){m.opacity=o;m.transparent=o<1;m.depthWrite=o>=1;m.needsUpdate=true}G.children.forEach(q=>{if(q.material!=M[1])q.renderOrder=o<1?4:0});return G}
function hinhKhop0(id){if(Q.khop[id])return Q.khop[id];const G=new THREE.Group(),m=phong({color:0xee3a1e,shininess:25}),mo=phong({color:0xee3a1e,transparent:true,opacity:.5,depthWrite:false}),ms=phong({color:0xee3a1e,vertexColors:true,shininess:30,specular:0x333333});G.userData.M=[m,mo,ms];
  for(const e of KH[id]){if(e.k=='d')G.add(new THREE.Mesh(daiSoi(e),ms));else if(e.k=='t')for(const s of e.s)G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s.map(a=>V(...a)),!!e.c),60,e.r,10,!!e.c),m));
    else if(e.k=='l'){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(e.p.flat(),3));g.setIndex(e.x);g.computeVertexNormals();const q=new THREE.Mesh(g,e.m?mo:m);if(e.m)q.renderOrder=4;G.add(q)}
    else{const R=e.rows,n=R[0].length,p=[],x=[];R.forEach(r=>r.forEach(q=>p.push(...q)));for(let i=0;i<R.length-1;i++)for(let j=0;j<n-(e.o||0);j++){const a=i*n+j,b=i*n+(j+1)%n;x.push(a,b,a+n,b,b+n,a+n)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(x);g.computeVertexNormals();const q=new THREE.Mesh(g,e.o?m:mo);if(!e.o)q.renderOrder=4;G.add(q)}}
  G.visible=false;scene.add(G);return Q.khop[id]=G}
function hinhMang(c){let m=Q.khop._mang;if(!m){const P=AS.chau.o.mang,n=P.length,o=[0,1,2].map(i=>P.reduce((s,q)=>s+q[i],0)/n),p=[...o,...P.flat()],x=[];for(let i=0;i<n;i++)x.push(0,1+i,1+(i+1)%n);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.map(Number),3));g.setIndex(x);g.computeVertexNormals();m=Q.khop._mang=new THREE.Mesh(g,phong({transparent:true,opacity:.7,depthWrite:false}));m.renderOrder=3;scene.add(m)}m.material.color.setRGB(...MRG[c]);m.visible=true}
const tren=k=>/^(u_|a_u)/.test(k),dayDau=k=>/^(k_|a_k|vk_)/.test(k),day=t=>[...new Set([...(t.hot||[]),...(t.ctx||[]),...(t.hotSau||[])].map(k=>tren(k)?'day-tren':dayDau(k)?'day-dau':'day'))],teDa=t=>[...new Set([...(t.da||[]).map(k=>tren(k)?'da-tren':'da'),...(t.daHoi?[t.daHoi=='t'?'da-tren':'da']:[])])],coCo=t=>[...new Set([...(t.co||[]),...(t.coHoi||[]),...(t.coSau||[]),...(t.dc||[]).map(x=>x[0]).filter(k=>/^(c\d|t_|h_)/.test(k))].map(k=>k.startsWith('t_')?'co-tren':k.startsWith('h_')?'co-dau':'co'))],MAUCO={co:'c22328','co-tren':'t_nl_don','co-dau':'h_tran'};
/* cấu trúc bổ sung (web/mo-hinh/them/): them hiện sẵn, themHoi sáng ở mặt hỏi, themSau chỉ hiện ở mặt sau */
const MTHEM={xuong:0xe9dfc8,co:0xb5483f,'than-kinh':0xffd23f,'dong-mach':0xd8332a,'tinh-mach':0x3f6fd0,khac:0xcdbba6};
const cacThem=t=>[...(t.them||[]),...(t.themHoi||[]),...(t.themSau||[])];
const napThem=k=>lay('them/'+k,o=>them('them',k,new THREE.Mesh(xoa(luoi(o)),phong({color:MTHEM[ND.them[k].loai],shininess:16,specular:0x222222,transparent:true})),3));
/* dc: dây chằng, màng, sụn mà cơ bám vào: [khoá, 'n' nguyên ủy | 'x' bám tận | 'd' đang hỏi | 'm' màu mạc, chỉ để nhìn, độ đậm 0–1 nếu muốn nhìn xuyên]; khoá lấy trong khop.json, tam.json, tệp cơ, hoặc 'mang' (màng bịt) */
const dcCo=k=>/^(c\d|t_|h_)/.test(k),dcTam=k=>k=='itb'||k=='mgc',cacDc=t=>(t.dc||[]).map(x=>x[0]),canKhop=t=>t.khop||cacDc(t).some(k=>!dcCo(k)&&!dcTam(k)&&k!='mang'),canTam=t=>t.tam||cacDc(t).some(dcTam);
const nhinDu=t=>moRong(t.xuong).every(k=>Q.xuong[k])&&coCo(t).every(k=>Q.co[MAUCO[k]])&&day(t).every(f=>f=='day'?Q.day.chay:f=='day-dau'?Q.day.k_x:Q.day.u_giua)&&teDa(t).every(f=>f=='da'?Q.da.mn:Q.da.u_k)&&(!canKhop(t)||KH)&&(!canTam(t)||Q.tam.itb)&&cacThem(t).every(k=>Q.them[k]);
function nap(t){const L=[];moRong(t.xuong).forEach(k=>L.push(napXuong(k)));coCo(t).forEach(k=>L.push(napCo(k)));day(t).forEach(f=>L.push(napDay(f)));teDa(t).forEach(f=>L.push(napDa(f)));if(canKhop(t))L.push(napKhop());if(canTam(t))L.push(napTam());cacThem(t).forEach(k=>L.push(napThem(k)));return Promise.all([...new Set(L)])}
let nhan=[];const giua=m=>m.geometry.boundingBox.getCenter(V(0,0,0));
function canh(t,m,doi){san3=t;sanMo=m;if(!gl)return;$('loi3d').hidden=true;
  if(!nhinDu(t)){nap(t).then(()=>san3==t&&canh(t,sanMo,false)).catch(()=>{if(san3==t)$('loi3d').hidden=false});baoNap()}else $('tai').hidden=true;
  dungChay();rk=0;mauRg={};lopRg.forEach(m=>m.visible=false);for(const l in Q)for(const k in Q[l])Q[l][k].visible=false;
  gl.clippingPlanes=t.cat?[new THREE.Plane(V(t.cat[0],t.cat[1],t.cat[2]),t.cat[3])]:[];/* cat: mặt cắt để nhìn vào trong */
  /* trai: lật thành xương bên trái, mặt gương đi qua tâm nhìn */const gx=t.trai?2*t.cam[0]:0;scene.scale.x=t.trai?-1:1;scene.position.x=gx;
  const xu=moRong(t.xuong);xu.forEach(k=>{if(Q.xuong[k])Q.xuong[k].visible=true});
  /* xuongMo: xương để mờ cho thấy cơ nằm sâu */for(const k in Q.xuong){const x=Q.xuong[k],M=x.material,o=t.xuongMo?.[k]??1,mo=o<1;if(!M||Array.isArray(M)||M.transparent==mo&&M.opacity==o)continue;M.transparent=mo;M.opacity=o;M.depthWrite=!mo;M.needsUpdate=true;x.renderOrder=mo?6:0}
  (t.rg||[]).forEach(([a,r,c])=>to(a,r,c));(t.khop||[]).forEach(k=>{if(KH)hinhKhop(k).visible=true});if(t.mang&&AS.chau)hinhMang(t.mang==1?'d':t.mang);
  (t.tam||[]).forEach(k=>{const x=Q.tam[k];if(x){x.visible=true;x.material.color.setRGB(...MRG[t.tamMau||'d']);x.material.opacity=.75}});
  const hienThem=(k,sang)=>{const x=Q.them[k];if(!x)return;const M=x.material,o=t.mo?.[k]??1;x.visible=true;M.color.set(sang?0xee3a1e:MTHEM[ND.them[k].loai]);M.opacity=o;M.transparent=o<1;M.depthWrite=o>=.85;M.needsUpdate=true};
  (t.them||[]).forEach(k=>hienThem(k,0));if(m)(t.themSau||[]).forEach(k=>hienThem(k,0));(t.themHoi||[]).forEach(k=>hienThem(k,1));
  const hien=(k,mac,c)=>{const x=Q.co[k];if(!x)return;const o=t.mo?.[k]??t.moC??mac,M=x.material,dac=o>=.85;x.visible=bat.co;if(M.transparent!=!dac){M.transparent=!dac;M.needsUpdate=true}M.opacity=dac?1:o;M.depthWrite=dac;x.renderOrder=dac?0:5;M.color.set(t.mauCo?.[k]||(k=='c21964'||k=='c258847'?'#e6dcc4':c))};
  /* dauCo: [cơ, [4 số], 0 lát | 1 cầu, 'n'|'x'] */
  for(const k in Q.co)Q.co[k].material.userData.u.bk.value.fill(-1);const dem={};(t.dauCo||[]).forEach(([k,v,l,c])=>{const x=Q.co[k];if(!x)return;const u=x.material.userData.u,i=dem[k]=(dem[k]??-1)+1;u.bd.value[i].set(...v);u.bc.value[i].set(...MRG[c]);u.bk.value[i]=l});
  (t.co||[]).forEach(k=>hien(k,.42,'#a8504a'));(t.coHoi||[]).forEach(k=>hien(k,.5,'#d0564a'));if(m)(t.coSau||[]).forEach(k=>hien(k,.5,'#c2584c'));
  (t.dc||[]).forEach(([k,c,o=1])=>{if(k=='mang'){if(AS.chau)hinhMang(c);return}if(dcTam(k)){const x=Q.tam[k];if(x){x.visible=true;x.material.color.setRGB(...MRG[c]);x.material.opacity=.85}return}
    if(dcCo(k)){const x=Q.co[k];if(x){const M=x.material;x.visible=true;if(M.transparent!=o<1){M.transparent=o<1;M.needsUpdate=true}M.opacity=o;M.depthWrite=o>=1;x.renderOrder=o<1?4:0;M.color.setRGB(...MRG[c])}return}if(KH)hinhKhop(k,c,o).visible=true});
  const sang=(k,h)=>{const x=Q.day[k];if(!x)return;const a=/^(a_|vk_)/.test(k),v=x.material,cam_=k=='ng_mc'||k=='mc';x.visible=true;v.color.set(k.startsWith('vk_')?0x3f74c9:a?0xd8332a:k.startsWith('v_')?0xffe89a:h?(cam_?0xff9a3c:0xffd23f):0xb9ad84);v.emissive.set(h&&!a?(cam_?0x5a2400:0x5a4000):0);const md=h&&t.mauDay?.[k];if(md){v.color.set(md);v.emissive.set(md).multiplyScalar(.3)}};
  (t.ctx||[]).forEach(k=>sang(k,0));(t.hot||[]).forEach(k=>sang(k,1));if(m)(t.hotSau||[]).forEach(k=>sang(k,1));
  const da=(k,o)=>{const x=Q.da[k];if(!x)return;x.visible=bat.da||!!t.daHoi;const M=x.material;M.opacity=o;M.transparent=o<1;M.depthWrite=o>.9;M.clippingPlanes=k=='bap'&&!t.daHoi?[new THREE.Plane(V(0,0,-1),172)]:null;M.needsUpdate=true};
  if(t.daHoi)for(const k in Q.da){if(tren(k)==(t.daHoi=='t'))da(k,1)}else if(m)(t.da||[]).forEach(k=>da(k,t.moDa??.4));
  if(!Q.tt){Q.tt={v:new THREE.Mesh(new THREE.TorusGeometry(11,1.6,12,40),phong({color:0xff4b3a,emissive:0x8a1408}))};scene.add(Q.tt.v);gl.localClippingEnabled=true}
  Q.tt.v.visible=!!t.tonthuong&&m;if(t.tonthuong)Q.tt.v.position.set(...t.tonthuong);
  nhan=[];if(m&&bat.nhan)for(const[s,k,f,cl]of t.lab||[]){let p,c=cl||'';if(k=='#')p=V(...f);else if(k[0]=='@'){const x=Q.co[k.slice(1)]||Q.them[k.slice(1)];if(!x)continue;p=f?V(...f):giua(x)}else{const x=Q.day[k];if(!x)continue;const P=x.userData.P;p=P[Math.round(f*(P.length-1))];c=k.startsWith('a_')?'m':'d'}nhan.push([s,t.trai?V(gx-p.x,p.y,p.z):p,c])}
  $('nhan').innerHTML='<svg></svg>'+nhan.map(n=>`<span class="${n[2]}">${n[0]}</span>`).join('');
  $('b-da').hidden=!(m&&t.da);$('b-co').hidden=!(t.co||t.coHoi||m&&t.coSau);$('b-nhan').hidden=!m||!(t.lab||[]).length;$('b-duong').hidden=!(t.hot||[]).length;const coBam=c=>!t.mauR&&((t.rg||[]).some(r=>r[2]==c)||(t.dauCo||[]).some(r=>r[3]==c)||m&&(t.lab||[]).some(r=>r[3]==c));$('b-n').hidden=!coBam('n');$('b-x').hidden=!coBam('x');$('bao').style.display='none';
  if(doi)veGoc(t);ban=true}
/* bay tới vùng cam (n) hoặc xanh (x), nhìn thẳng vào mặt xương có vùng đó */
function toiVung(c){if(san3.nhin&&san3.nhin[c])return veGoc({cam:san3.nhin[c]});const L=mauRg[c];if(!L){/* không có vùng trên xương: bay tới nhãn cùng màu trên cơ */const P=(san3.lab||[]).filter(l=>l[3]==c&&l[1]=='#').map(l=>V(...l[2]));if(!P.length)return;const b=new THREE.Box3().setFromPoints(P),o=b.getCenter(V(0,0,0));return veGoc({cam:[o.x,o.y,o.z,san3.cam[3],san3.cam[4],Math.min(san3.cam[5],Math.max(30,b.getSize(V(0,0,0)).length()*.62+18))]})}
  const b=new THREE.Box3(),nn=V(0,0,0),w=V(0,0,0);for(const m of L){const g=m.geometry,p=g.attributes.position,q=g.attributes.normal,s=g.attributes.sd,I=g.index;for(let i=0;i<I.count;i++){const j=I.getX(i);if(s.getX(j)>0){b.expandByPoint(w.fromBufferAttribute(p,j));nn.add(w.fromBufferAttribute(q,j))}}}
  if(b.isEmpty())return;const o=b.getCenter(V(0,0,0)),d=b.getSize(V(0,0,0)).length();if(nn.lengthSq()<1e-6)nn.set(0,-1,0);nn.normalize();veGoc({cam:[o.x,o.y,o.z,Math.atan2(nn.x,-nn.y)*180/Math.PI,Math.max(-75,Math.min(75,Math.asin(nn.z)*180/Math.PI)),Math.max(32,d*.62)]})}
function veGoc(t=san3){if(!t)return;const[x,y,z,yw,p,h]=t.cam,b={c:V(x,y,z),y:yw,p,z:h};let d=((b.y-st.y)%360+540)%360-180;b.y=st.y+d;if(tinh||!goc){Object.assign(st,b);st.c=b.c.clone();goc=1;ban=true;return}
  bay={a:{c:st.c.clone(),y:st.y,p:st.p,z:st.z},b,t:performance.now()}}
function dungChay(){if(!chay3)return;chay3.L.forEach(g=>g.setDrawRange(0,Infinity));chay3=null;$('b-duong').textContent='▶ Đường đi'}
function duong(){if(chay3)return dungChay();const K=san3.hot.filter(k=>Q.day[k]),cuoi={},L=[];let het=0;
  for(const k of K){const P=Q.day[k].userData.P;let d=0;for(const j in cuoi)if(j!=k){const R=Q.day[j].userData.P;let b=9,i0=-1;R.forEach((q,i)=>{const e=q.distanceTo(P[0]);if(e<b){b=e;i0=i}});if(i0>=0)d=Math.max(d,cuoi[j][0]+(cuoi[j][1])*i0/R.length)}const dai=P.length;cuoi[k]=[d,dai];het=Math.max(het,d+dai);L.push([Q.day[k].geometry,d,dai])}
  chay3={L:L.map(l=>l[0]),S:L,het,t:performance.now(),ms:tinh?1:Math.min(6500,1800+het*14)};$('b-duong').textContent='■ Dừng';ban=true}
/* hai khung nhỏ bên phải: phóng thẳng vào nguyên ủy (cam) và bám tận (xanh); thẻ có trường nhin */
const cam2=new THREE.OrthographicCamera(-1,1,1,-1,1,4000),OPH={};
for(const[c,ten,mau]of[['n','Nguyên ủy','#ff9e05'],['x','Bám tận','#3f8cff']]){const d=document.createElement('div');d.hidden=true;d.style.cssText=`position:absolute;right:6px;border:2px solid ${mau};border-radius:8px;pointer-events:none;box-sizing:border-box`;d.innerHTML=`<b style="position:absolute;left:0;top:0;background:${mau};color:#10201f;font-size:12px;line-height:1.3;padding:1px 6px;border-radius:0 0 7px 0">${ten}</b><span style="position:absolute;right:4px;bottom:4px;background:#10201fcc;color:#fff;font-size:11px;line-height:1.3;padding:1px 6px;border-radius:6px">chạm để tới</span>`;san.insertBefore(d,$('bao'));OPH[c]=d}
const coKho=()=>san3&&san3.nhin?['n','x'].filter(c=>san3.nhin[c]):[];
const rongKho=w=>coKho().length?Math.round(Math.min(w*.32,300)):0;
function huong(c,cm,yw,pt,z,as){const y=yw*Math.PI/180,p=pt*Math.PI/180,d=V(Math.sin(y)*Math.cos(p),-Math.cos(y)*Math.cos(p),Math.sin(p));cm.left=-z*as;cm.right=z*as;cm.top=z;cm.bottom=-z;cm.position.copy(c).addScaledVector(d,1500);if(Math.abs(pt)>80)cm.up.set(-Math.sin(y)*Math.sign(pt),Math.cos(y)*Math.sign(pt),0);else cm.up.set(0,0,1);cm.lookAt(c);cm.updateProjectionMatrix();cm.updateMatrixWorld();
  den.position.copy(cm.position).add(V(-500,0,700).applyQuaternion(cm.quaternion));den.target.position.copy(c);/* đèn nằm trong cảnh: khi cảnh bị lật thì đổi toạ độ để sáng vẫn từ phía cũ */if(scene.scale.x<0)for(const o of[den.position,den.target.position])o.x=scene.position.x-o.x;scene.updateMatrixWorld()}
function veKho(w,h){const C=coKho();for(const c in OPH)OPH[c].hidden=!C.includes(c);if(!C.length)return;const cw=rongKho(w)-12,ch=Math.floor((h-6*(C.length+1))/C.length),x=w-cw-6;
  gl.setScissorTest(true);gl.autoClear=false;C.forEach((c,i)=>{const t=6+i*(ch+6),D=OPH[c].style;D.top=t+'px';D.width=cw+'px';D.height=ch+'px';gl.setViewport(x,h-t-ch,cw,ch);gl.setScissor(x,h-t-ch,cw,ch);
    const q=san3.nhin[c],as=cw/ch,z=as<1?q[5]/as:q[5];huong(V(q[0],q[1],q[2]),cam2,q[3],q[4],z,as);PX.value=2*z/ch;
    /* vùng bám nằm trên xương thì tạm ẩn cơ cho thấy rõ */const trenCo=(san3.dauCo||[]).some(e=>e[3]==c),an=[];if(!trenCo&&!san3.giuCo)for(const k in Q.co)if(Q.co[k].visible){Q.co[k].visible=false;an.push(Q.co[k])}
    const mo=trenCo&&[...new Set(san3.dauCo.map(e=>e[0]))].map(k=>Q.co[k]).filter(Boolean),o0=mo&&mo.map(m=>m.material.opacity);if(mo)mo.forEach(m=>m.material.opacity=Math.max(.75,m.material.opacity));
    gl.render(scene,cam2);an.forEach(m=>m.visible=true);if(mo)mo.forEach((m,i)=>m.material.opacity=o0[i])});
  gl.setScissorTest(false);gl.autoClear=true;gl.setViewport(0,0,w,h)}
function co(){const w=san.clientWidth,h=san.clientHeight;if(!w||!h)return;gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.setSize(w,h,false);ban=true}
const pr=V(0,0,0);
function khung(now){requestAnimationFrame(khung);
  if(bay){let k=Math.min(1,(now-bay.t)/650);const e=k<.5?4*k*k*k:1-((2-2*k)**3)/2,{a,b}=bay;st.c.lerpVectors(a.c,b.c,e);for(const q of['y','p','z'])st[q]=a[q]+(b[q]-a[q])*e;if(k==1)bay=null;ban=true}
  if(chay3){const s=(now-chay3.t)/chay3.ms*chay3.het;for(const[g,d,n]of chay3.S)g.setDrawRange(0,Math.floor(Math.max(0,Math.min(1,(s-d)/n))*g.userData.t/6)*6);if(s>chay3.het)dungChay();ban=true}
  if(!ban)return;ban=false;const w0=san.clientWidth,h=san.clientHeight,w=w0-rongKho(w0),as=w/h,z=as<.85?st.z*.85/as:st.z;
  PX.value=2*z/h;huong(st.c,cam,st.y,st.p,z,as);if(Q.tt)Q.tt.v.quaternion.copy(cam.quaternion);
  if(w<w0)gl.setViewport(0,0,w,h);gl.render(scene,cam);if(w<w0){gl.setViewport(0,0,w0,h)}veKho(w0,h);$('cong').style.right=w<w0?(w0-w+4)+'px':'';if(!daThu)thuXuong();datNhan(w,h)}
function datNhan(w,h){const E=[...$('nhan').querySelectorAll('span')];if(!E.length)return;const L=nhan.map((n,i)=>{pr.copy(n[1]).project(cam);return{e:E[i],x:(pr.x+1)*w/2,y:(1-pr.y)*h/2,w:E[i].offsetWidth,h:E[i].offsetHeight}});
  const G=[[],[]];L.slice().sort((a,b)=>a.x-b.x).forEach((l,i)=>G[i<L.length/2?0:1].push(l));let svg='';
  const day=h-($('cong').offsetHeight+18);G.forEach((g,s)=>{g.sort((a,b)=>a.y-b.y);const x0=s?Math.min(w-8,Math.max(...g.map(l=>l.x+l.w))+46):Math.max(8,Math.min(...g.map(l=>l.x-l.w))-46);let y=8;
    g.forEach(l=>{l.t=Math.max(y,l.y-l.h/2);y=l.t+l.h+5});let b=day;for(let i=g.length-1;i>=0;i--){g[i].t=Math.min(g[i].t,b-g[i].h);b=g[i].t-5}
    g.forEach(l=>{const an=l.x<-5||l.x>w+5||l.y<-5||l.y>h+5;l.e.style.visibility=an?'hidden':'visible';const X=s?x0-l.w:x0;l.e.style.left=X+'px';l.e.style.top=l.t+'px';if(!an){const c=s?X:X+l.w;svg+=`<path d="M${c} ${l.t+l.h/2}L${l.x} ${l.y}" stroke="#fff" stroke-opacity=".75" fill="none"/><circle cx="${l.x}" cy="${l.y}" r="3" fill="#fff" stroke="#0b2427"/>`}})});
  $('nhan').firstChild.innerHTML=svg}

/* tên khi chạm */
const TENU={"r_c4":"Nhánh từ C4","r_c5":"Rễ C5","r_c6":"Rễ C6","r_c7":"Rễ C7","r_c8":"Rễ C8","r_n1":"Rễ N1","th_tren":"Thân trên","th_giua":"Thân giữa","th_duoi":"Thân dưới","nt":"Phần trước của thân","ns":"Phần sau của thân","bo_ngoai":"Bó ngoài","bo_trong":"Bó trong","bo_sau":"Bó sau","b_bt":"Nhánh tới cơ bậc thang","lungvai":"TK lưng vai","ngucdai":"TK ngực dài","trenvai":"TK trên vai","duoidon":"TK cơ dưới đòn","ngucngoai":"TK ngực ngoài","nn":"TK ngực ngoài","nguctrong":"TK ngực trong","quainguc":"Quai ngực","duoivaitren":"TK dưới vai trên","nguclung":"TK ngực lưng","duoivaiduoi":"TK dưới vai dưới","g_ngoai":"Rễ ngoài TK giữa","g_trong":"Rễ trong TK giữa","giua":"TK giữa","gct":"TK gian cốt trước","noi":"Nhánh nối giữa và trụ","g_gan":"Nhánh gan tay TK giữa","g_cai":"Nhánh cơ mô cái","tc":"TK gan ngón cái riêng","tr":"TK gan ngón trỏ riêng","tg":"TK gan ngón tay chung","tu":"TK gan ngón út riêng","tru":"TK trụ","t_mu":"Nhánh mu tay TK trụ","t_gan":"Nhánh gan tay TK trụ","t_nong":"Nhánh nông TK trụ","t_ngt":"Nhánh cơ gan tay ngắn","t_sau":"Nhánh sâu TK trụ","quay":"TK quay","q_nong":"Nhánh nông TK quay","qn":"TK mu ngón tay (quay)","q_sau":"Nhánh sâu TK quay","q_gcs":"TK gian cốt sau","b_cts":"TK bì cánh tay sau","b_ctnd":"TK bì cánh tay dưới ngoài","b_ctays":"TK bì cẳng tay sau","b_cy":"TK bì cẳng tay sau","nachtk":"TK nách","n_truoc":"Nhánh trước TK nách","n_sau":"Nhánh sau TK nách","b_ctnt":"TK bì cánh tay trên ngoài","cobi":"TK cơ bì","b_ctayn":"TK bì cẳng tay ngoài","b_ctn_t":"TK bì cẳng tay ngoài","b_ctn_s":"TK bì cẳng tay ngoài","b_ctt":"TK bì cánh tay trong","b_ctt_n":"Nhánh cho da vùng cơ nhị đầu","b_ctayt":"TK bì cẳng tay trong","b_ctay_t":"TK bì cẳng tay trong","b_ctay_s":"TK bì cẳng tay trong","b_ct_t":"TK bì cẳng tay trong","b_ct_s":"TK bì cẳng tay trong","vd":"Nhánh cơ","a_unach":"ĐM nách","a_ucanhtay":"ĐM cánh tay","a_uquay":"ĐM quay","a_utru":"ĐM trụ","a_ucungnong":"Cung ĐM gan tay nông","a_ugct":"ĐM gian cốt trước","a_uctsau":"ĐM cánh tay sâu","a_ubentru":"ĐM bên trụ trên","a_umucts":"ĐM mũ cánh tay sau"};
const tenTren=k=>{let x=k.replace(/^u_/,'');for(;x;x=x.slice(0,-1))if(TENU[x])return TENU[x];return''};
const TEN={ng_ch:'TK ngồi, phần chày',ng_mc:'TK ngồi, phần mác chung',ttlc:'Thân thắt lưng – cùng',bds:'TK bì đùi sau',chay:'TK chày',mc:'TK mác chung',mn:'TK mác nông',ms:'TK mác sâu',mt:'TK bì mu chân trong',mg:'TK bì mu chân trung gian',mu:'TK mu ngón chân',gct:'TK gan chân trong',gcn:'TK gan chân ngoài',gn:'TK gan ngón chân riêng',bbct:'TK bì bắp chân trong',noi:'Nhánh nối mác',bap:'TK bắp chân',bbcn:'TK bì bắp chân ngoài',v:'Nhánh cơ',vd:'Nhánh cơ của TK đùi',bdt1:'Nhánh bì trước TK đùi',bdt2:'Nhánh bì trước TK đùi',bdtr:'Nhánh bì trước TK đùi',a_kheo:'ĐM khoeo',a_cs:'ĐM chày sau',a_ct:'ĐM chày trước',a_md:'ĐM mông dưới',a_md1:'ĐM mông dưới',a_md2:'ĐM mông dưới',a_mtr:'ĐM mông trên',a_mtr2:'ĐM mông trên',a_mtr3:'ĐM mông trên',a_then:'ĐM thẹn trong',a_dui:'ĐM đùi',a_gct:'ĐM gan chân trong',a_gcn:'ĐM gan chân ngoài',r_t12:'Nhánh từ N12',r_l1:'Rễ L1',r_l2:'Rễ L2',r_l3:'Rễ L3',r_l4:'Rễ L4',r_l5:'Rễ L5',r_s1:'Rễ S1',r_s2:'Rễ S2',r_s3:'Rễ S3',r_s4:'Rễ S4',chv:'TK chậu – hạ vị',cb:'TK chậu – bẹn',sdd:'TK sinh dục – đùi',bdn:'TK bì đùi ngoài',dui:'TK đùi',hien:'TK hiển',bit:'TK bịt',mtr:'TK mông trên',md:'TK mông dưới',then:'TK thẹn'};
const TX={chau:'Xương chậu',dui:'Xương đùi',chay:'Xương chày',mac:'Xương mác',cung:'Xương cùng',bche:'Xương bánh chè',n12:'Đốt sống ngực XII',l1:'Đốt sống thắt lưng I',l2:'Đốt sống thắt lưng II',l3:'Đốt sống thắt lưng III',l4:'Đốt sống thắt lưng IV',l5:'Đốt sống thắt lưng V',sen:'Xương sên',got:'Xương gót',ghe:'Xương ghe (xương thuyền)',chemt:'Xương chêm trong',chemg:'Xương chêm giữa',chemn:'Xương chêm ngoài',hop:'Xương hộp',vung:'Xương vừng',don:'Xương đòn',vai:'Xương vai',ctay:'Xương cánh tay',quay:'Xương quay',tru:'Xương trụ',tay:'Xương bàn tay',than:'Xương thân mình',so:'Xương sọ'};
Object.assign(TX,{s_hamduoi:'Xương hàm dưới',s_rangd:'Răng hàm dưới',s_rangt:'Răng hàm trên',s_giap:'Sụn giáp',s_mong:'Xương móng',s_htp:'Xương hàm trên',s_kcp:'Xương khẩu cái',s_gmp:'Xương gò má',s_lamia:'Xương lá mía',s_xmp:'Xương xoăn mũi dưới',s_muip:'Xương mũi',s_lep:'Xương lệ',s_sang:'Xương sàng',s_tdp:'Xương thái dương',s_buom:'Xương bướm',s_tran:'Xương trán',s_dinhp:'Xương đỉnh',s_cham:'Xương chẩm',d_dia:'Đĩa gian đốt sống',d_cung:'Xương cùng',d_chau:'Xương chậu',d_sun:'Sụn sườn',d_can:'Cán ức',d_than:'Thân ức',d_kiem:'Mỏm mũi kiếm'});for(const k in TX)if(/^s_.*p$/.test(k)&&k!='s_giap')TX[k.slice(0,-1)+'t']=TX[k];
{const LM=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];for(let i=1;i<13;i++){TX['d_s'+i]='Xương sườn '+LM[i];TX['d_n'+i]='Đốt sống ngực '+LM[i];if(i<8)TX['d_c'+i]=i==1?'Đốt đội (C1)':i==2?'Đốt trục (C2)':'Đốt sống cổ '+LM[i];if(i<6)TX['d_l'+i]='Đốt sống thắt lưng '+LM[i]}}
for(let i=1;i<6;i++){TX['b'+i]='Xương đốt bàn '+i;TX['g'+i]='Đốt gần ngón '+i;TX['u'+i]='Đốt giữa ngón '+i;TX['x'+i]='Đốt xa ngón '+i}
function cham3(x,y){const r=new THREE.Raycaster(),b=san.getBoundingClientRect(),rw=b.width-rongKho(b.width);if(x-b.left>rw){const C=coKho();return void toiVung(C[C.length>1&&(y-b.top)>b.height/2?1:0])}r.setFromCamera({x:(x-b.left)/rw*2-1,y:1-(y-b.top)/b.height*2},cam);const L=[];for(const l of['day','co','da','them','xuong'])for(const k in Q[l])if(Q[l][k].visible&&!(l=='da'&&!san3.daHoi))L.push(Q[l][k]);
  const H=r.intersectObjects(L);if(!H.length)return;const h=H.find(q=>q.object.userData.l=='day'&&q.distance-H[0].distance<25)||H.find(q=>q.object.userData.l!='co'||q.object.material.opacity>.3)||H[0],{k,l}=h.object.userData;
  const hoi=!sanMo&&(l=='them'&&(san3.themHoi||[]).includes(k)||l=='day'&&(san3.hot||[]).includes(k)||l=='co'&&(san3.coHoi||[]).includes(k)||l=='da'||l=='xuong'&&(san3.rg||[]).some(z=>z[1]=='*@'+k));
  const T=$('bao');T.textContent=hoi?'Đây là phần đang hỏi, lật thẻ để xem tên':l=='day'?(tren(k)?tenTren(k):dayDau(k)?ND.tenDay?.[k]||'':TEN[k]||TEN[k.split('_')[0]]||''):l=='co'?ND.tenCo[k]||'':l=='da'?ND.tda[k]||'Vùng da khác':l=='them'?ND.them[k].ten:TX[k]||'';if(!T.textContent)return;T.style.display='block';clearTimeout(T._);T._=setTimeout(()=>T.style.display='none',3000)}
/* thao tác */
const cv=$('cv'),ng=new Map();let keo=0,cach=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ng.set(e.pointerId,[e.clientX,e.clientY]);keo=ng.size>1?99:0;bay=null;cach=0});
cv.addEventListener('pointermove',e=>{const a=ng.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];ng.set(e.pointerId,[e.clientX,e.clientY]);keo+=Math.abs(dx)+Math.abs(dy);
  if(ng.size==2){const[p,q]=[...ng.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(cach)st.z=Math.max(12,Math.min(700,st.z*cach/d));cach=d;doiCho(dx/2,dy/2)}else if(e.shiftKey||e.buttons==2)doiCho(dx,dy);else{st.y-=dx*.4;st.p=Math.max(-89,Math.min(89,st.p+dy*.4))}ban=true});
const doiCho=(dx,dy)=>{const s=(cam.top-cam.bottom)/san.clientHeight;st.c.add(V(-dx*s,dy*s,0).applyQuaternion(cam.quaternion))};
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{if(t=='pointerup'&&keo<6&&san3)cham3(e.clientX,e.clientY);ng.delete(e.pointerId);cach=0});
cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{e.preventDefault();bay=null;st.z=Math.max(12,Math.min(700,st.z*Math.exp(e.deltaY*.0012)));ban=true},{passive:false});
