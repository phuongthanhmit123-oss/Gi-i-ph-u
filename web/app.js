/* Giao diện: trang mở đầu, thẻ, sơ đồ hỏi. Danh sách phần lấy từ noi-dung/trang.json, thêm phần mới không cần sửa file này. */
let PHAN=[];
const KHO='giai-phau-3d';let luu={};try{luu=JSON.parse(localStorage.getItem(KHO))||{}}catch(e){}luu.t=luu.t||{};luu.o=luu.o||{};luu.v=luu.v||{};luu.h=luu.h||{};
const ghi=()=>{try{localStorage.setItem(KHO,JSON.stringify(luu))}catch(e){}};
/* tên khác vẫn được chấm đúng khi gõ đáp án */
const TK=[[/\btk /g,'than kinh '],[/(loi )?cu ngoi/g,'u ngoi'],[/xuong ghe/g,'xuong thuyen'],[/dien (nguyet|banh che|khoeo|khop)/g,'mat $1'],[/dien nhi/g,'mat loa tai'],[/mao luoc/g,'luoc xuong mu'],[/go chau mu/g,'loi chau mu'],[/mao tren loi cau/g,'duong tren loi cau'],[/ho chom( xuong)? dui/g,'hom chom dui'],[/mom chan de sen/g,'mom do xuong sen'],[/day chang cheo/g,'day chang bat cheo'],[/tram khoeo/g,'ho khoeo'],[/(mom (?:trong|ngoai)) cu( xuong)? got/g,'$1 u got'],[/duong chech/g,'duong cheo'],[/(?<!sun )vien o coi/g,'bo o coi'],[/lo ngoi (?=lon|be)/g,'khuyet ngoi '],[/dau tren (?=xuong)/g,'dau gan '],[/dau duoi (?=xuong)/g,'dau xa '],[/xuong dot ban/g,'dot ban'],[/dot ngon (?=gan|giua|xa)/g,'dot '],[/dot ban 5|dot ban v\b/g,'dot ban v'],[/\bs([1-5])\b/g,'cg$1'],[/(?<!t)\bl([1-5])\b/g,'tl$1']];
const khong=s=>TK.reduce((x,[a,b])=>x.replace(a,b),khong0(s)),khong0=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/\s*[–-]\s*/g,' ').toLowerCase().trim();
let phan=null,mode='lat',loc='tat',ds=[],vt=0,mo=false,kq='',sdi=0,veSd=null,tron=false;
const tenPhan=()=>phan.tieu_de,T=()=>ND[phan.k].the,moi=()=>Object.values(Object.fromEntries(PHAN.flatMap(v=>v.ds).map(p=>p.k).filter(k=>ND[k]).flatMap(k=>ND[k].the.map(t=>[t.id,[k,t]]))));
const nguon=`<details><summary>Nguồn mô hình và nội dung</summary>Xương, cơ và vùng da: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Nhật Bản; các vùng tô trên xương và nội dung mô tả mốc xương phát triển từ một trang mẫu do người lập trang cung cấp. Đường đi thần kinh và mạch: dựa trên Z-Anatomy, CC BY-SA, đã chỉnh theo Giải phẫu người, ĐH Y Hà Nội 2022. Bề rộng và bề dày dây lấy theo số đo thật: thần kinh ngồi (PMC10772174, PMC6029205), chày và mác chung (PMC11241269, PMC5895347), đùi (PMC7664720), bịt (PMC12134726), bì đùi ngoài và chậu hạ vị (PMC9239665, PMC9186473), bắp chân (PubMed 33932499), gan chân (Folia Morphologica 68575), nhánh cơ (PMC9967983). Thần kinh hiển, thẹn, sinh dục đùi và hai dây mông chưa tìm được số đo phù hợp nên ước lượng theo dây mẹ. Khi thu nhỏ, dây mảnh được vẽ dày hơn một chút để nhìn thấy. Nhánh cơ và một số nhánh nhỏ được vẽ thêm nên vị trí chỉ gần đúng. Ký hiệu (†) là phần suy luận hoặc kiến thức ngoài sách. Mô hình này chia sẻ lại theo cùng giấy phép CC BY-SA.</details>`;
/* ---- trang mở đầu ---- */
function veNha(){phan=null;document.body.className='nha';$('nha-ds').innerHTML=PHAN.map(v=>`<section><h2>${v.vung}</h2>${v.ds.length?`<div class="luoi">${v.ds.map(p=>{const L=ND[p.k].the.filter(t=>luu.t[t.id]!='x'),y=L.filter(t=>luu.t[t.id]=='y').length,S=ND.sodo.filter(s=>s.p==p.sd),o=S.flatMap(s=>s.o.filter(c=>c.q).map((c,i)=>s.id+'.'+i)),r=o.filter(k=>luu.o[k]).length;
  const h=L.filter(t=>luu.h[t.id]).length;
  return`<article><h3>${p.ten}</h3><p>${p.mt}</p><div class="cum"><h4>Học</h4><button class="chinh" data-vao="hoc" data-k="${p.k}">Mô hình 3D<small>${h?`đã xem ${h}/${L.length}`:L.length+' mục'}</small></button><button data-vao="hso" data-k="${p.k}">Sơ đồ tư duy<small>${S.length} sơ đồ</small></button></div><div class="cum"><h4>Kiểm tra</h4><button data-vao="lat" data-k="${p.k}">Lật thẻ 3D<small>${y?`đã thuộc ${y}/${L.length}`:L.length+' thẻ'}</small></button><button data-vao="so" data-k="${p.k}">Sơ đồ câu hỏi<small>${r?`đã nhớ ${r}/${o.length} ô`:o.length+' câu hỏi'}</small></button></div></article>`}).join('')}</div>`:'<p class="chua">Chưa có. Phần này sẽ được thêm vào đây khi làm tới.</p>'}</section>`).join('')+(ND.kho?`<p class="dau">Muốn sửa hoặc thêm nội dung? Mở <a href="${ND.kho}">kho nội dung</a>, hoặc gửi đường dẫn đó cho Claude của bạn.</p>`:'')}
function vao(k,m){phan=PHAN.flatMap(v=>v.ds).find(p=>p.k==k);loc='tat';tron=false;$('ten').textContent=tenPhan();mode=m;mo=false;veSd=null;ds=[];lap();const i=ds.findIndex(t=>t.id==luu.v[k]);vt=i<0?0:i;sdi=Math.max(0,Math.min(luu.v['s'+k]||0,ND.sodo.filter(s=>s.p==phan.sd).length-1));ve();requestAnimationFrame(co)}
/* ---- thẻ ---- */
function lap(){const o=ds[vt],L=T();ds=L.filter(t=>loc=='bo'?luu.t[t.id]=='x':luu.t[t.id]!='x'&&(loc=='tat'||(loc=='chua'?luu.t[t.id]!='y':t.n==loc)));if(tron)ds=ds.map(t=>[Math.random(),t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);vt=Math.max(0,o?ds.indexOf(o):0);
  const dem=f=>L.filter(t=>luu.t[t.id]!='x'&&f(t)).length,bo=L.filter(t=>luu.t[t.id]=='x').length;
  $('loc').innerHTML=`<option value="tat">Tất cả (${dem(()=>1)})</option>`+Object.entries(ND[phan.k].nhom).map(([k,v])=>`<option value="${k}">${v} (${dem(t=>t.n==k)})</option>`).join('')+`<option value="chua">Chỉ thẻ chưa thuộc (${dem(t=>luu.t[t.id]!='y')})</option>`+(bo?`<option value="bo">Thẻ đã bỏ (${bo})</option>`:'');$('loc').value=loc}
const laSo=()=>mode=='so'||mode=='hso',laHoc=()=>mode=='hoc'||mode=='hso';
function ve(doi=true){const t=ds[vt],so=laSo(),H=laHoc();if(H)mo=true;document.body.className=(so?'so':mo?'hoc mo-the':'hoc')+(H?' xem':'');for(const m of['hoc','hso','lat','go','so']){$('m-'+m).setAttribute('aria-pressed',m==mode);$('m-'+m).hidden=H!=(m=='hoc'||m=='hso')}$('p-hoc').setAttribute('aria-pressed',H);$('p-kt').setAttribute('aria-pressed',!H);if(so){veSo();return}
  $('ve-so').hidden=!veSd;$('hang1').hidden=!t;$('cham').hidden=!t||H;$('kt-nhom').hidden=!H||!t;$('sau').hidden=H;$('chon').hidden=!H;$('loc').hidden=$('tron').hidden=H;
  const y=ds.filter(x=>luu.t[x.id]=='y').length,n=ds.filter(x=>luu.t[x.id]=='n').length;$('do').innerHTML=ds.length?`<i class="y" style="width:${y/ds.length*100}%"></i><i class="n" style="width:${n/ds.length*100}%"></i>`:'';
  if(!t){$('than').innerHTML='<h2>Không còn thẻ nào trong nhóm này.</h2><p>Chọn nhóm khác ở trên.</p>';return}
  luu.v[phan.k]=t.id;if(H)luu.h[t.id]=1;ghi();if(H){veHoc(t,doi);return}
  const q=t.q.replace(/\{\{(.+?)\}\}/g,(m,a)=>`<u class="${mo?'lo':''}" ${mo?'':'aria-label="chỗ trống"'}>${mo?a:'&nbsp;'}</u>`);
  $('than').innerHTML=`<p class="dau">Thẻ ${vt+1}/${ds.length}, ${ND[phan.k].nhom[t.n]}${mo?': <b>'+t.ten+'</b>':''}</p><h2 class="${t.q.length>150?'dai':''}">${q}</h2>`+
   (mode=='go'&&!mo&&(t.loai=='khuyet'||t.go)?`<form id="go"><input id="o" autocomplete="off" placeholder="${t.loai=='khuyet'?'Các chỗ trống, cách nhau bằng dấu phẩy':'Gõ các ý, không cần dấu'}" aria-label="Đáp án của bạn"><button>Chấm</button></form>`:mode=='go'&&!mo?'<p class="dau">Thẻ này là bảng so sánh, hãy tự nói ra rồi lật để đối chiếu.</p>':'')+(mode=='go'&&mo&&kq?`<div id="kq">${kq}</div>`:'')+
   (mo?`<div class="da">${t.a}</div>${phu(t)}`:'');
  $('lat').textContent=mo?'Úp thẻ':'Lật thẻ';$('c-x').textContent=luu.t[t.id]=='x'?'↩ Học lại':'⊘ Không học';
  if($('go'))$('go').addEventListener('submit',e=>{e.preventDefault();cham($('o').value)});
  $('than').scrollTop=0;canh(t,mo,doi);if(!mo)setTimeout(()=>{const s=ds[vt+1];if(s&&phan)nap(s).catch(()=>{})},900)}
const phu=t=>(t.tenKhac?`<p class="phu">Tên khác trong slide, bài LAB hoặc sách khác: <b>${t.tenKhac}</b></p>`:'')+(t.cb?`<section class="cb"><h3>⚠ Chỗ slide và sách khác nhau</h3>${t.cb}</section>`:'')+(t.vs?`<section><h3>${phan.k.startsWith('xuong')?'Vì sao có':'Vì sao như vậy, nếu mất thì sao'}</h3>${t.vs}</section>`:'')+(t.ls?`<section><h3>${phan.k.startsWith('xuong')?'Nếu hỏng, lâm sàng và mẹo':'Lâm sàng và mẹo'}</h3>${t.ls}</section>`:'')+`<p class="ng">${t.s}</p>${nguon}`;
/* ---- học: mọi thứ hiện sẵn ---- */
function veHoc(t,doi){const N=ND[phan.k].nhom,cung=ds.filter(x=>x.n==t.n);
  $('chon').innerHTML=Object.entries(N).map(([k,v])=>{const L=ds.filter(x=>x.n==k);return L.length?`<optgroup label="${v}">${L.map(x=>`<option value="${x.id}">${x.ten}</option>`).join('')}</optgroup>`:''}).join('');$('chon').value=t.id;
  $('do').innerHTML=`<i class="y" style="width:${ds.filter(x=>luu.h[x.id]).length/ds.length*100}%"></i>`;
  const a=t.a.startsWith(`<p><b>${t.ten}</b></p>`)?t.a.slice(`<p><b>${t.ten}</b></p>`.length):t.a;
  $('than').innerHTML=`<p class="dau">${N[t.n]}, mục ${cung.indexOf(t)+1}/${cung.length}</p><h2>${t.ten}</h2>${t.loai=='khuyet'?`<p>${t.q.replace(/\{\{(.+?)\}\}/g,'<b>$1</b>')}</p>`:t.id.startsWith('ls-')?`<p class="phu">${t.q}</p>`:''}<div class="da">${a}</div>${phu(t)}`;
  $('lat').textContent='Mục tiếp theo';$('kt-nhom').textContent=`Kiểm tra nhóm này (${cung.length} thẻ)`;
  $('than').scrollTop=0;canh(t,true,doi);setTimeout(()=>{const s=ds[vt+1];if(s&&phan)nap(s).catch(()=>{})},900)}
function doiMode(m){const cu=laSo(),t=ds[vt];if(veSd&&m==veSd.m)return veLaiSo();const H=m=='hoc';if((m=='so'||m=='hso')!=cu||m=='so'||m=='hso'){veSd=null;hien.clear()}
  mode=m;mo=false;kq='';if(H){loc='tat';tron=false;$('tron').setAttribute('aria-pressed',false);ds=t?[t]:[];vt=0;lap()}ve();$('than').scrollTop=0;requestAnimationFrame(co)}
function ktNhom(){const n=ds[vt].n;veSd=null;mode='lat';loc=n;ds=[];vt=0;lap();mo=false;kq='';ve()}
function cham(s){const t=ds[vt],kh=t.loai=='khuyet',k=kh?[...t.q.matchAll(/\{\{(.+?)\}\}/g)].map(m=>m[1]):t.go,g=khong(s);
  let r;if(kh){const p=g.split(',').map(x=>x.trim());r=k.map((a,i)=>{const e=khong(a);return[a,e.includes(',')?g.includes(e):p[i]===e]})}else r=k.map(a=>[a,g.includes(khong(a))]);
  const d=r.filter(x=>x[1]).length;kq=`<b>Đúng ${d}/${r.length} ý.</b>`+(kh?' '+r.map(x=>(x[1]?'✓ ':'✗ ')+x[0]).join(', '):d<r.length?(t.mau?' Đáp án: '+t.mau+'.':' Xem đáp án bên dưới.'):'');mo=true;ve(false)}
function lat(){if(mode=='hoc'&&phan)return di(1);if(!phan||laSo()||!ds[vt])return;mo=!mo;kq='';ve(false)}
function di(d){if(!phan)return;if(laSo())return doiSd(d);if(!ds.length)return;vt=(vt+d+ds.length)%ds.length;mo=false;kq='';ve()}
function dau(k){const t=ds[vt];if(!phan||!t||laSo()||laHoc())return;if(k=='x'&&luu.t[t.id]=='x')delete luu.t[t.id];else luu.t[t.id]=k;ghi();const i=vt,giu=ds,cu=tron;tron=false;lap();if(cu){tron=true;const S=new Set(ds);ds=giu.filter(x=>S.has(x))}vt=ds.includes(t)?(ds.indexOf(t)+1)%ds.length:Math.min(i,Math.max(0,ds.length-1));mo=false;kq='';ve()}
/* ---- sơ đồ hỏi ---- */
const SD=()=>ND.sodo.filter(s=>s.p==phan.sd);let hien=new Set();
function veSo(){const L=SD(),s=L[sdi],n=s.cot.length;luu.v['s'+phan.k]=sdi;ghi();$('do').innerHTML='';const H=mode=='hso';let i=-1;const cau=s.o.map(c=>c.q?s.id+'.'+ ++i:null),nho=cau.filter(k=>k&&luu.o[k]).length;
  $('than').innerHTML=`<div class="sdau"><button class="n" data-sd="-1" aria-label="Sơ đồ trước">‹</button><select id="chon-sd" aria-label="Chọn sơ đồ">${L.map((x,j)=>`<option value="${j}" ${j==sdi?'selected':''}>${j+1}. ${x.t}</option>`).join('')}</select><button class="n" data-sd="1" aria-label="Sơ đồ sau">›</button></div>
  <h2>${s.t}</h2><p class="phu">${s.s}</p>${H?`<p class="dau">Đọc theo hàng từ trái sang phải. Bấm chữ gạch chân để xem trên mô hình 3D.</p><div class="nut2"><button data-kt="1">Kiểm tra sơ đồ này</button></div>`:`<p class="dau">Đọc ô câu hỏi, tự trả lời rồi bấm để mở. <span id="dem">Đã nhớ ${nho}/${cau.filter(Boolean).length} ô.</span></p><div class="nut2"><button data-tat="1">Mở hết</button><button data-tat="0">Úp hết</button><button data-tat="2">Xoá dấu đã nhớ</button></div>`}
  <div class="sd" style="--n:${n}">${s.cot.map(c=>`<div class="ct">${c}</div>`).join('')}${s.o.map((c,j)=>{const k=cau[j],cot=s.cot[j%n];return(j%n==0?'<div class="hg">':'')+(c.v?`<div class="o v">${c.v}</div>`:H?`<div class="o hoi mo doc"><span class="cn">${cot}</span><p class="q">${c.q}</p><div class="a">${c.a}</div></div>`:oHoi(k,c,cot))+(j%n==n-1?'</div>':'')}).join('')}</div>${s.meo.map(m=>`<p class="meo"><b>Mẹo.</b> ${m}</p>`).join('')}`}
const oHoi=(k,c,cot)=>`<div class="o hoi ${hien.has(k)?'mo':''} ${luu.o[k]?'nho':''}" data-o="${k}"><span class="cn">${cot}</span><button class="q" aria-expanded="${hien.has(k)}">${c.q}</button><div class="a" ${hien.has(k)?'':'hidden'}>${c.a}<div class="nn"><button data-nho="${k}">${luu.o[k]?'✓ Đã nhớ':'Đánh dấu đã nhớ'}</button></div></div></div>`;
function doiSd(d){const n=SD().length;sdi=(sdi+d+n)%n;hien.clear();veSo();$('than').scrollTop=0}
function moThe(id){const x=moi().find(([k,t])=>t.id==id);if(!x)return;const tu=veSd||{m:mode,k:phan.k,i:sdi,y:$('than').scrollTop,h:new Set(hien)};phan=PHAN.flatMap(v=>v.ds).find(p=>p.k==x[0]);$('ten').textContent=tenPhan();loc='tat';tron=false;mode=laHoc()?'hoc':'lat';ds=[];lap();if(!ds.includes(x[1]))ds=[x[1],...ds];vt=ds.indexOf(x[1]);mo=true;kq='';veSd=tu;ve();requestAnimationFrame(co)}
function veLaiSo(){const v=veSd;veSd=null;phan=PHAN.flatMap(q=>q.ds).find(p=>p.k==v.k);$('ten').textContent=tenPhan();loc='tat';ds=[];lap();sdi=v.i;hien=v.h;mode=v.m;ve();$('than').scrollTop=v.y}
/* ---- nút ---- */
$('lat').onclick=lat;$('truoc').onclick=()=>di(-1);$('sau').onclick=()=>di(1);$('c-n').onclick=()=>dau('n');$('c-y').onclick=()=>dau('y');$('c-x').onclick=()=>dau('x');$('b-goc').onclick=()=>veGoc();$('b-duong').onclick=duong;$('b-n').onclick=()=>toiVung('n');$('b-x').onclick=()=>toiVung('x');$('ve-nha').onclick=veNha;$('ve-so').onclick=veLaiSo;
$('tron').onclick=e=>{tron=!tron;e.currentTarget.setAttribute('aria-pressed',tron);ds=[];lap();vt=0;mo=false;kq='';ve()};
for(const k of['co','da','nhan'])$('b-'+k).onclick=e=>{bat[k]=!bat[k];e.currentTarget.setAttribute('aria-pressed',bat[k]);if(san3)canh(san3,sanMo,false)};
for(const m of['hoc','hso','lat','go','so'])$('m-'+m).onclick=()=>doiMode(m);
$('p-hoc').onclick=()=>laHoc()||doiMode(laSo()?'hso':'hoc');$('p-kt').onclick=()=>laHoc()&&doiMode(laSo()?'so':'lat');$('kt-nhom').onclick=ktNhom;
$('chon').onchange=e=>{vt=ds.findIndex(t=>t.id==e.target.value);veSd=null;ve()};
$('loc').onchange=e=>{loc=e.target.value;vt=0;ds=[];lap();mo=false;kq='';ve()};
$('thu-lai').onclick=()=>san3&&canh(san3,sanMo,false);
$('nha-ds').addEventListener('click',e=>{const b=e.target.closest('button');if(b)vao(b.dataset.k,b.dataset.vao)});
$('than').addEventListener('change',e=>{if(e.target.id=='chon-sd'){sdi=+e.target.value;hien.clear();veSo()}});
$('than').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.the)return moThe(D.the);if(D.sd)return doiSd(+D.sd);if(D.kt)return doiMode('so');
  if(D.tat){const s=SD()[sdi],K=s.o.filter(c=>c.q).map((c,i)=>s.id+'.'+i);if(D.tat=='2'){K.forEach(k=>delete luu.o[k]);ghi()}else{hien.clear();if(D.tat=='1')K.forEach(k=>hien.add(k))}const y=$('than').scrollTop;veSo();$('than').scrollTop=y;return}
  const o=b.closest('.o');if(!o)return;const k=o.dataset.o;
  if(D.nho){luu.o[k]?delete luu.o[k]:luu.o[k]=1;ghi();o.classList.toggle('nho',!!luu.o[k]);b.textContent=luu.o[k]?'✓ Đã nhớ':'Đánh dấu đã nhớ';const s=SD()[sdi],K=s.o.filter(c=>c.q).map((c,i)=>s.id+'.'+i);$('dem').textContent=`Đã nhớ ${K.filter(x=>luu.o[x]).length}/${K.length} ô.`;return}
  if(b.className=='q'){hien.has(k)?hien.delete(k):hien.add(k);const m=hien.has(k);o.classList.toggle('mo',m);b.setAttribute('aria-expanded',m);o.querySelector('.a').hidden=!m}});
addEventListener('keydown',e=>{if(!phan||e.target.matches('input,select')||e.metaKey||e.ctrlKey||e.altKey)return;const f={' ':lat,ArrowRight:()=>di(1),ArrowLeft:()=>di(-1),1:()=>dau('n'),2:()=>dau('y'),3:()=>dau('x')}[e.key];if(f&&!(e.key==' '&&(laSo()||e.target.matches('button,summary')))){e.preventDefault();f()}});
/* ---- khởi động ---- */
fetch('noi-dung.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{ND=d;PHAN=d.phan;veNha();if(gl){new ResizeObserver(co).observe(san);co();requestAnimationFrame(khung)}else $('loi3d').hidden=false;window.__san=1}).catch(e=>{console.error(e);$('nha-ds').textContent='Không tải được nội dung. Tải lại trang để thử lại.'});
