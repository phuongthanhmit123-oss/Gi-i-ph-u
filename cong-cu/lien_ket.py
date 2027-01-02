"""Liên kết chéo. Chạy CUỐI CÙNG (sau va.py, tu.py). Gắn <a class="kk" data-xem="mã"> vào a, vs, ls, cb; dựng lq (khối Liên kết) và tl (từ khó -> thẻ)."""
import json,re,sys,collections
import pathlib
O=sys.argv[1];D=json.load(open(O))
VUNG={p['k']:{'Chi dưới':'d','Chi trên':'t'}.get(v['vung'],'c') for v in D['phan'] for p in v['ds']}
bo=lambda h:re.sub(r'<a class="kk"[^>]*>(.*?)</a>',r'\1',h)
THE={};KH={}
for k in VUNG:
    for c in D[k]['the']:
        for f in('a','vs','ls','cb'):
            if c.get(f):c[f]=bo(c[f])
        c.pop('lq',None);THE[c['id']]=c;KH[c['id']]=k
if '-go' in sys.argv:
    json.dump(D,open(O,'w'),ensure_ascii=False,separators=(',',':'));sys.exit()
XUONG=r'(?: (?:của )?xương (?:chậu|cánh chậu|đùi|chày|mác|gót|sên|ghe|thuyền|hộp|đòn|vai|cánh tay|quay|trụ|trán|thái dương|chẩm|bướm|sàng|hàm trên|hàm dưới|ức|cùng|ngồi|mu|sườn)| đùi)$'
CHUNG=re.compile(r'^(?:(?:mặt|bờ)(?: (?:trước|sau|trong|ngoài|trên|dưới|bên))*|thân|cổ|đầu(?: (?:gần|xa|ức|trên|dưới))?|nền|chỏm|góc(?: (?:trên ngoài|trên|dưới|ngoài))?|mỏm (?:trong|ngoài)|bờ trên|cánh|rãnh|mặt khớp|mặt mông.*|đường cung|mào trong|nguyên ủy|phần nhĩ|ổ|lồi củ|củ|hố|mỏm huyệt chân răng|đỉnh(?: chỏm)?|ngành|thân và ngành|chỏm con khớp.*|thân đốt|dây chằng chỏm|đường tận cùng)$')
MAY=collections.defaultdict(set)
def them(p,i,ep=False):
    p=re.sub(r'\s+',' ',p.lower().strip())
    if len(p)>3 and (ep or not CHUNG.match(p)):MAY[p].add(i)
BO={'ngoi-re','chay-co','xg-goc','xg-mao','xg-khung','xg-vsach','tx-g-nhin','x273','da-truoc','da-sau'}
for i,c in THE.items():
    if i in BO:continue
    k=KH[i];t=c['ten']
    if t.endswith('bám ở đâu') or i.startswith(('ls-','gom-')):continue
    T=[t]+([c['tenKhac'].split(' (')[0]] if c.get('tenKhac') else [])
    for n in T:
        n=re.split(r': ',n)[0] if k[:2] in('tk',) else n
        if re.search(r'[:,?]',n) or n.lower().startswith('định hướng'):continue
        m=re.match(r'(.*?) \(([IVX]+|V\d)\)$',n)
        if m:
            them(m[1],i);them(n,i)
            r=m[2];them('dây '+r,i,1);them('thần kinh '+r,i,1)
            if r[-1] in '123':MAY[r.lower()].add(i)
            continue
        them(n,i)
        s=re.sub(r'^(?:Các|Hai|Ba|Những) ','',n)
        if s!=n and not s.startswith(('đường','cơ quanh','dây','ngăn')):them(s,i)
        s=re.sub(XUONG,'',n)
        if s!=n and k.startswith('xuong'):them(s,i)
        s=n.replace(' – ',' ');them(s,i)
AL={'củ gian lồi cầu':'x207','diện gian lồi cầu trước':'x184','diện gian lồi cầu sau':'x185','ngành hàm':'xs-hd','màng bịt':'x4','xương đùi':'x103','xương chậu':'x1','xương chày':'x176','xương mác':'x232','xương đòn':'tx1','xương vai':'tx24','xương cánh tay':'tx69','xương quay':'tx121','xương trụ':'tx154','xương trán':'xs-tr','xương thái dương':'xs-td','xương chẩm':'xs-ch','xương bướm':'xs-bu','xương hàm trên':'xs-ht','xương hàm dưới':'xs-hd','xương ức':'xs-uc','xương sườn':'xs-suon','sụn sườn':'xs-loais','xương cùng':'x67','xương cánh chậu':'x41','cánh chậu':'x41','xương ngồi':'x43','xương mu':'x44','cột sống':'xs-cs','đốt sống':'xs-ds','xương sàng':'xs-sang','khẩu cái cứng':'xs-kc','xương khẩu cái':'xs-kc','răng đốt trục':'xs-c2','mỏm huyệt chân răng':'xs-huyet','lỗ mỏm ngang':'xs-codien','dây chằng bên ngoài':'xs-tmjdc','đốt đội':'xs-c1','đốt sống cổ 1':'xs-c1','đốt sống c1':'xs-c1','đốt trục':'xs-c2','xương đốt bàn chân':'x273','xương đốt bàn':'x273','đốt bàn chân':'x273','xương đốt bàn tay':'tx195','đốt bàn tay':'tx195','xương cổ tay':'tx-g-cotay','xương cổ chân':'xg-7','góc xương hàm':'xs-goc','mỏm vẹt xương hàm dưới':'xs-vet','mỏm lồi cầu':'xs-loicauhd','cổ hàm dưới':'xs-loicauhd','chỏm lồi cầu':'xs-loicauhd','hố thái dương':'cd26b','mảnh ngoài mỏm chân bướm':'xs-chanb','lỗ lớn':'xs-lolon','dốc nền':'xs-doc-nen','khớp thái dương hàm':'xs-tmjbao','đường gáy trên':'xs-gay','đường gáy dưới':'xs-gay','ụ chẩm ngoài':'xs-uchng','cung gò má':'xs-gomatd','chỏm xương sườn':'xs-suon','cổ xương sườn':'xs-suon','cán ức':'xs-uc','mỏm mũi kiếm':'xs-uc','mỏm kiếm':'xs-uc','xương sườn i':'xs-suon1','sụn giáp':None,'mỏm gai':'xs-mom','mỏm ngang':'xs-mom','lỗ gian đốt sống':'xs-khuyets','lỗ gian đốt':'xs-khuyets',
'thần kinh ngồi':'ngoi-mong','thần kinh chày':'chay-mach','thần kinh mác chung':'mc','thần kinh mác nông':'mn','thần kinh mác sâu':'ms','thần kinh gan chân trong':'gct','thần kinh gan chân ngoài':'gcn','cơ tứ đầu đùi':'cg-tudau','gân bánh chè':'x423','cơ khép':None,'chân ngỗng':'cg-ngong','ống cổ tay':'ctv-hgap','đai xoay':'ctv-dai','đám rối thắt lưng':'drtl','đám rối cùng':'drc','thần kinh trụ':'tkt-tru','thần kinh giữa':'tkt-giua','thần kinh quay':'tkt-quay','dây giữa':'tkt-giua','dây trụ':'tkt-tru','dây quay':'tkt-quay','thần kinh hoành':'tkd-hoanh','thần kinh vii':'tkd-vii','thần kinh mặt':'tkd-vii','quai cổ':'tkd-quaico','thần kinh sinh ba':'tkd-v','thần kinh lang thang':'tkd-x','dây x':'tkd-x','dây ix':'tkd-ix','dây xi':'tkd-xi','dây viii':'tkd-viii','dây v':'tkd-v','thần kinh cằm':'tkd-hrd','thừng nhĩ':'tkd-viida','thần kinh đá lớn':'tkd-viida','thần kinh trên ổ mắt':'tkd-v1','thần kinh trên ròng rọc':'tkd-v1','thần kinh hàm dưới':'tkd-v3','thần kinh hàm trên':'tkd-v2','thần kinh mắt':'tkd-v1','thần kinh trên đòn':'tkd-trendon','thân giao cảm':'tkd-gc','hạch sao':'tkd-gcco','hạch cổ trên':'tkd-gcco','hội chứng horner':'tkd-gcco','thần kinh gian sườn':'tkd-gs','thần kinh dưới sườn':'tkd-gs','xoang hang':'tkd-hang','giao thoa thị giác':'tkd-giaothoa','thần kinh tạng lớn':'tkd-tang','xoang cảnh':'tkd-xoangcanh','thần kinh thanh quản quặt ngược':'tkd-tqqn','quặt ngược':'tkd-tqqn',
'cơ chẩm trán':'cdv-canso','bụng trán cơ chẩm trán':'cd2','bụng chẩm':'cd3','cơ nhai':'cdv-nhai','cơ trên móng':'cdv-tm','cơ dưới móng':'cdv-du','cơ bậc thang':'cdv-khe','cơ bậc thang trước':'cdv-khe','cơ bậc thang giữa':'cdv-khe','cân trên sọ':'cdv-canso','trụ xơ cơ':'cdv-miengnhom','trụ xơ cơ góc miệng':'cdv-miengnhom','mạc cổ':'cdv-mac','cơ mặt':'cdv-chung','cơ nét mặt':'cdv-chung'}
for p,i in AL.items():
    MAY.pop(p,None)
    if i:assert i in THE,i;MAY[p]={i}
for a,b in list(MAY.items()):
    if a.startswith('thần kinh '):MAY['tk '+a[10:]]|=b
# tên cùng dạng ở vùng khác
for p in('xương đốt bàn','dây quay','quặt ngược'):MAY[p]=MAY[p]
CO={i for i in THE if i[-1]=='a' and re.match(r'c[td]?\d+a$',i)} | {i for i in THE if re.match(r'cd\d+$',i)}
CHAN0=['động mạch đốt sống','tĩnh mạch đốt sống','khớp gian đốt ngón gần','khớp gian đốt ngón xa','khớp gian đốt gần','khớp gian đốt xa','nhiều xương cùng lúc','hai mỏm ngang nhau','nên lỗ lớn','hai bó trong','ba cơ gan chân','khớp quay trụ xa']
P=sorted([*MAY,*CHAN0],key=len,reverse=True)
RE=re.compile(r'(?<![\w-])('+'|'.join(map(re.escape,P))+r')(?![\w-])',re.I)
XG={'xương đùi':'dui','xương chày':'chay','xương mác':'mac','xương chậu':'chau','xương đòn':'don','xương vai':'vai','xương cánh tay':'ctay','xương quay':'quay','xương trụ':'tru'}
LOG=collections.Counter()
QUA=re.compile(r'^(?:các )?(?:(?:cơ|thần kinh|tk|đám rối|dây) .+|xương (?:đùi|chậu|chày|mác|đòn|vai|cánh tay|quay|trụ|trán|thái dương|chẩm|bướm|hàm trên|hàm dưới|ức|sườn|sườn i|cùng|cánh chậu|ngồi|mu|bánh chè|móng|gò má)|sụn (?:chêm|khớp|sườn|giáp)|cột sống|đốt sống|thân đốt sống|mỏm (?:gai|ngang|quạ|chũm)|mào chậu|cán ức|khớp vai|tam giác cổ sau|đường gáy trên|ụ chẩm ngoài|cánh xương cùng|bờ trên xương vai|mỏm cùng vai|vách gian cơ ngoài|ổ cối|dây chằng .*(?:đùi|gối))$')
RIENG={'t':{'xương đốt bàn':'tx195','các xương đốt bàn':'tx195','đốt bàn':'tx195','đốt gần':'tx196','đốt giữa':'tx197','đốt xa':'tx198','nền xương đốt bàn':'tx200','thân xương đốt bàn':'tx201','chỏm xương đốt bàn':'tx202','nền đốt gần ngón cái':'tx203','nền đốt xa ngón cái':'tx203','thân đốt ngón':'tx204','màng gian cốt':'tx-kk-mgc','lồi củ đốt xa':'tx198','củ mu':None,'vách gian cơ ngoài':'ctv-vn','cơ giạng ngón cái':None,'xương thuyền':'tx187'},'d':{'xương ghe':'x268','góc trên ngoài':None},'c':{'bó ngoài':None,'bó trong':None}}
# chỗ sửa sau vòng dùng thử: lk_sua.json
SUA={};LNU=set();LBT=set();TNU=[('ct3a','x','tx46'),('cd17','n','xs-ht'),('cd20','n','xs-ht')];_g=lambda i:i[:-1]+'a' if i[-1] in 'ab' and i[:-1]+'a' in THE else i
for v in json.load(open(pathlib.Path(__file__).with_name('lk_sua.json'),encoding='utf-8'))['lk']:
    if v['truong'] in('a','vs','ls','cb'):SUA[v['the'],v['cum'].lower(),v['dang']]=v['nen']
    elif v['truong']=='lq' and KH[v['the']][:2]=='co' and v['cum'].startswith('Xương'):
        n='nguyên' in v['cum']
        if v['dang']:(LNU if n else LBT).add((_g(v['the']),v['dang']))
        if v['nen']:TNU.append((_g(v['the']),'n' if n else 'x',v['nen']))
CHAN={'động mạch đốt sống','tĩnh mạch đốt sống','khớp gian đốt ngón gần','khớp gian đốt ngón xa','khớp gian đốt gần','khớp gian đốt xa','nhiều xương cùng lúc','hai mỏm ngang nhau','nên lỗ lớn','hai bó trong','ba cơ gan chân','khớp quay trụ xa'}
def chon(p,c,cau):
    i=chon0(p,c,cau);return SUA.get((c['id'],p.lower(),i),i)
def chon0(p,c,cau):
    if p.lower() in CHAN:return None
    M=MAY[p.lower()];v=VUNG[KH[c['id']]]
    q=p.lower()
    if q in RIENG[v]:return RIENG[v][q]
    if c['id'] in M:return None
    if not QUA.match(q):
        M={i for i in M if VUNG[KH[i]]==v}
        if not M:return None
    if len(M)==1:
        i=next(iter(M));
        # tên chung nằm ở vùng khác thì bỏ (ví dụ xương thuyền ở tay và chân đã có hai mã)
        return i
    N={i for i in M if VUNG[KH[i]]==v} or M
    for loc in(lambda i:any(b in THE[i]['xuong'] for w,b in XG.items() if w in cau.lower()),lambda i:set(THE[i]['xuong'])<=set(c['xuong']),lambda i:set(THE[i]['xuong'])&set(c['xuong']),lambda i:THE[i]['n']==c['n'],lambda i:khop(THE[i]['ten'],p)):
        if len(N)>1:N={i for i in N if loc(i)} or N
    if len(N)==1:return next(iter(N))
    LOG[(p.lower(),tuple(sorted(N)))]+=1
def khop(t,p):return t.lower()==p.lower()
def goc(i):return i[:-1] if re.match(r'c[td]?\d+[ab]$',i) else i
def gan(h,c,da):
    ra=[];M=re.split(r'(<[^>]+>)',h);sau=0
    # câu/ô chứa đoạn chữ, để hiểu tên mốc đi kèm xương nào
    for j,s in enumerate(M):
        if s.startswith('<') or not s.strip():
            if s.startswith('<button'):sau+=1
            if s.startswith('</button'):sau-=1
            ra.append(s);continue
        if sau or 'data-the' in s:ra.append(s);continue
        L=j;R=j
        while L>0 and not re.match(r'</?(li|td|p|tr|ul)',M[L]):L-=1
        while R<len(M)-1 and not re.match(r'</?(li|td|p|tr|ul)',M[R]):R+=1
        cau=''.join(x for x in M[L:R+1] if not x.startswith('<'))
        def f(m):
            i=chon(m[1],c,cau)
            if not i or goc(i)==goc(c['id']) or i in da:return m[0]
            da.add(i);return f'<a class="kk" data-xem="{i}">{m[1]}</a>'
        ra.append(RE.sub(f,s))
    return ''.join(ra)
# nguyên ủy, bám tận chép nguyên văn sách: gắn đúng những chỗ ghi trong lk_nguyen_van.json, không tự dò
NV={k:v for k,v in json.load(open(pathlib.Path(__file__).with_name('lk_nguyen_van.json'),encoding='utf-8')).items() if k!='_'};CAX=re.compile(r'xương (?:đùi|chày|mác|đòn|vai|cánh tay|quay|trụ|hàm trên|hàm dưới|thái dương|chẩm|bướm|cùng)(?!\w)',re.I);DN=re.compile(r'<li><i class="(nu|bt)"></i>.*?</li>',re.S)
def nguyen_van(h,c,da):
    if c['id'] not in NV:return h,[]
    T=NV[c['id']];giu=[];con={k:list(T[k]) for k in('nu','bt')}
    def f(m):
        h=m[0];k=m[1];vt=0;q=[]
        for p,i in con[k]:
            j=h.find(p,vt)
            if j<0:q.append([p,i]);continue
            assert i in THE,(c['id'],i);a=f'<a class="kk" data-xem="{i}">{p}</a>';h=h[:j]+a+h[j+len(p):];vt=j+len(a);da.add(i)
        # tên cả xương còn lại thì nối tới thẻ của xương đó
        P=re.split(r'(<a .*?</a>|<[^>]+>)',h)
        def ca(m):
            i=AL.get(m[0].lower())
            if not i or i in da:return m[0]
            da.add(i);return f'<a class="kk" data-xem="{i}">{m[0]}</a>'
        h=''.join(x if x.startswith('<') else CAX.sub(ca,x) for x in P)
        con[k]=q;giu.append(h);return f'<hr{len(giu)-1}>'
    h=DN.sub(f,h)
    if con['nu'] or con['bt']:sys.exit(f"lk_nguyen_van.json: {c['id']} không có chữ {con}")
    return h,giu
SO=0;KHONG=[]
for i,c in THE.items():
    da=set()
    ten=f"<p><b>{c['ten']}</b></p>";a=c['a'];dau=''
    if a.startswith(ten):dau,a=ten,a[len(ten):]
    a,giu=nguyen_van(a,c,da);a=gan(a,c,da)
    for j,x in enumerate(giu):a=a.replace(f'<hr{j}>',x)
    c['a']=dau+a;n=len(da)
    for f in('vs','ls','cb'):
        if c.get(f):c[f]=gan(c[f],c,da)
    SO+=len(da)
    if not da:KHONG.append(i)
# khối Liên kết
xem=lambda h:re.findall(r'data-xem="([^"]+)"',h)
NU,BT,TK,TKN=[collections.defaultdict(list) for _ in range(4)]
def them2(d,k,v):
    if v not in d[k]:d[k].append(v)
LQ=collections.defaultdict(list)
for i,c in THE.items():
    if KH[i] not in('co','cot','cod'):continue
    m=re.match(r'(c[td]?\d+)([ab]?)$',i)
    if not m:continue
    g=m[1]+'a' if m[1]+'a' in THE else m[1]
    for li in re.findall(r'<li>.*?</li>|<tr>.*?</tr>',c['a'],re.S):
        if 'class="nu"' in li:[them2(NU,x,g) for x in xem(li) if KH[x].startswith('xuong')]
        elif 'class="bt"' in li:[them2(BT,x,g) for x in xem(li) if KH[x].startswith('xuong')]
        elif re.search(r'<li>Thần kinh',li):[(them2(TK,x,g),them2(TKN,g,x)) for x in xem(li) if KH[x].startswith('tk')]
CB={re.sub(r'b$','a',k) for k in NV}
for d,B in((NU,LNU),(BT,LBT)):
    for g,x in B:
        if g in d[x] and g not in CB:d[x].remove(g)
for g,l,x in TNU:
    if g not in CB:them2(NU if l=='n' else BT,x,g)
for x in('tkt-dam','tkt-botrong','tkt-bosau','tkt-bongoai'):
    for g in TK.pop(x,[]):TKN[g].remove(x)
them2(TK,'tkt-nguclung','ct5a');them2(TKN,'ct5a','tkt-nguclung')
co_nu=collections.defaultdict(list);co_bt=collections.defaultdict(list)
for x,L in NU.items():
    for g in L:them2(co_nu,g,x)
for x,L in BT.items():
    for g in L:them2(co_bt,g,x)
# thẻ cả xương gom cơ của mọi mốc trên xương đó
LON={'dui':'x103','chay':'x176','mac':'x232','chau':'x1','don':'tx1','vai':'tx24','ctay':'tx69','quay':'tx121','tru':'tx154'}
for d in(NU,BT):
    for x in list(d):
        b=THE[x]['xuong']
        m=re.search(r'(xương \w+(?: tay)?)$',THE[x]['ten']);b=[XG[m[1]]] if m and m[1] in XG else b
        if len(b)==1 and b[0] in LON:
            for g in d[x]:them2(d,LON[b[0]],g)
    for x in LON.values():d[x].sort(key=lambda g:int(re.search(r'\d+',g)[0]))
for i,c in THE.items():
    k=KH[i];L=[]
    if k.startswith('xuong'):
        if NU[i]:L.append(['n','Cơ có nguyên ủy ở đây',NU[i]])
        if BT[i]:L.append(['x','Cơ bám tận ở đây',BT[i]])
    elif k.startswith('tk'):
        if TK[i]:L.append(['c','Cơ do dây này chi phối',TK[i]])
    else:
        m=re.match(r'(c[td]?\d+)([ab]?)$',i)
        if m:
            g=m[1]+'a' if m[1]+'a' in THE else m[1]
            if co_nu[g]:L.append(['n','Xương ở nguyên ủy',co_nu[g]])
            if co_bt[g]:L.append(['x','Xương ở bám tận',co_bt[g]])
            if TKN[g]:
                L.append(['t','Thần kinh',TKN[g]]);B=[]
                for x in TKN[g]:
                    if len(TK[x])<=14:B+=[y for y in TK[x] if y!=g and y not in B]
                if B:L.append(['c','Cơ cùng thần kinh',B[:14]])
    # nhắc qua lại: thẻ khác nói tới thẻ này
    if L:c['lq']=L
NGUOC=collections.defaultdict(list)
for i,c in THE.items():
    for x in xem(c['a']):them2(NGUOC,x,i)
for i,c in THE.items():
    co={y for g in c.get('lq',[]) for y in g[2]}|set(xem(c['a']))
    N=[y for y in NGUOC[i] if y not in co and goc(y)!=goc(i) and not(goc(y)+'a' in co)]
    N=list(dict.fromkeys((goc(y)+'a') if goc(y)+'a' in THE else y for y in N))
    N=[y for y in N if y not in co]
    if N:c.setdefault('lq',[]).append(['l','Nhắc tới trong các thẻ',N[:12]])
# từ khó -> thẻ 3D
TL={}
for e in D['tu']:
    s=set()
    for f in e[0]:s|=MAY.get(f.lower(),set())
    if s and len(s)<=6:
        for f in e[0]:
            if f in CHAN:continue
            x=MAY.get(f.lower());TL[f.lower()]=sorted(x or s)
TL['màng gian cốt']=['x217','tx-kk-mgc'];TL['màng gian cốt cẳng tay']=['tx-kk-mgc']
D['tl']=TL
TN={i:p[0].upper()+p[1:] for p,i in AL.items() if i and p.startswith('xương ') and p not in('xương đốt bàn chân','xương sàng','xương khẩu cái') and not p.startswith('xương đốt bàn')}
TN|={'ngoi-re':'Nguyên ủy thần kinh ngồi','ngoi-mong':'Thần kinh ngồi ở mông','ngoi-dui':'Thần kinh ngồi ở đùi sau','chay-mach':'Thần kinh chày','chay-co':'Cơ do thần kinh chày chi phối','gct':'Thần kinh gan chân trong','gcn':'Thần kinh gan chân ngoài','mc':'Thần kinh mác chung','mn':'Thần kinh mác nông','ms':'Thần kinh mác sâu','xs-suon':'Xương sườn: chỏm, cổ, củ','x67':'Xương cùng','tkd-vii':'Thần kinh mặt (VII)','tkd-x':'Thần kinh lang thang (X)','tx-g-cotay':'Tám xương cổ tay','xg-7':'Bảy xương cổ chân','x273':'Các xương đốt bàn chân','tx195':'Các xương đốt bàn tay'}
D['tn']=TN
json.dump(D,open(O,'w'),ensure_ascii=False,separators=(',',':'))
print('liên kết',SO,'thẻ',len(THE),'không có liên kết',len(KHONG),'có khối',sum('lq' in c for c in THE.values()),'từ khó có thẻ',len(TL))
if '-v' in sys.argv:
    print(KHONG)
    for (p,N),n in LOG.most_common(60):print(n,p,N)
