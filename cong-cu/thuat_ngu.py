"""Bảng thuật ngữ chuẩn. kiem_tra.py dùng bảng này để nhắc chỗ dùng tên khác.
Thứ tự ưu tiên khi các nguồn gọi khác nhau:
  1. Mẫu 2B (LAB 1 đến LAB 5)   2. Giải phẫu người, ĐH Y Hà Nội 2022 (YHN)   3. Giải phẫu người, Trịnh Văn Minh (TVM)
  4. Sách tiếng Việt khác   5. Netter   6. Gray (dịch sang tiếng Việt)
M dùng cho mọi vùng. VUNG dùng riêng từng vùng, vì cùng một chữ có thể là cấu trúc khác:
xương thuyền ở cổ tay giữ nguyên, ở bàn chân là xương ghe; đường chéo sụn giáp không phải đường chếch xương chày.
Thêm quy tắc mới dạng (mẫu tìm, tên chuẩn)."""
import re
RM={'1':'I','2':'II','3':'III','4':'IV','5':'V'};ro=lambda m:RM[m]
W=r'(?!\w)'
# (mẫu, thay); chữ đầu giữ hoa thường
M=[
 (r'diện khớp(?! (?:đòn|mắt cá ngoài|mỏm nha|chỏm mác))','mặt khớp'),
 (r'dây chằng chéo'+W,'dây chằng bắt chéo'),(r'hố khoeo','trám khoeo'),
 (r'củ gót \(ụ gót\)','ụ gót'),(r'(mỏm (?:trong|ngoài)(?: và mỏm ngoài)?(?: của)?|đỉnh ở) củ (?:xương )?gót',r'\1 ụ gót'),(r'củ gót'+W,'ụ gót'),
 (r'thay khớp háng','thay khớp hông'),(r'đau háng','đau vùng bẹn'),(r'cơ háng','cơ khép'),
 (r'hố ngồi (trực tràng|– hậu môn|- hậu môn)','hố ngồi – hậu môn'),
 (r'bàn chân rủ','bàn chân rơi'),(r'gọng chày mác','mộng chày mác'),
 (r'(?<!xương )(?<!– )(?<!- )(?<!cổ chân )đốt bàn(?: chân)?'+W,'xương đốt bàn'),
 (r'đốt bàn ([1-5])(\s*(?:[–-]|và|,)\s*)([1-5])'+W,lambda m:'đốt bàn '+ro(m[1])+m[2]+ro(m[3])),(r'đốt bàn ([1-5])'+W,lambda m:'đốt bàn '+ro(m[1])),
 (r'ngón ([1-5])([–-])([1-5])'+W,lambda m:'ngón '+ro(m[1])+m[2]+ro(m[3])),(r'ngón ([1-5])'+W+r'(?!/)',lambda m:'ngón '+ro(m[1])),
 (r'xương đốt bàn I, II, 3'+W,'xương đốt bàn I, II, III'),
 (r'nhánh trước(?= của (?:<b>)?L[1-5])','ngành trước'),
 (r'(?<!lồi )(?<!mấu )củ ngồi'+W,'ụ ngồi'),(r'lồi củ ngồi'+W,'ụ ngồi'),
 (r'uỷ(?!u)','ủy'),(r'([hk])oá'+W,r'\1óa'),
]
# riêng từng vùng; phần tử thứ ba (nếu có): bỏ qua khi ngay trước đó là chữ này
Chung=[
 (r'(?:xương )?đốt ngón (gần|giữa|xa)'+W,r'đốt \1',r'khớp gian $'),
]
CHI_DUOI=Chung+[
 (r'(?<!hình )(?<!con )(?<!\w)thuyền'+W,'ghe'),
 (r'mặt nguyệt','diện nguyệt'),(r'mặt loa tai','diện nhĩ'),(r'(?<!\w)mặt bánh chè','diện bánh chè'),(r'(?<!\w)mặt khoeo','diện khoeo'),
 (r'lược xương mu','mào lược'),(r'lồi chậu mu','gò chậu mu'),(r'đường trên lồi cầu','mào trên lồi cầu'),(r'(?<!\w)bờ ổ cối','viền ổ cối'),
 (r'hõm chỏm(?: xương)? đùi','hố chỏm xương đùi'),(r'hõm chỏm','hố chỏm'),(r'mỏm đỡ xương sên','mỏm chân đế sên'),
 (r'mặt khớp trên của lồi cầu (trong|ngoài)',r'diện trên lồi cầu \1'),(r'đường chéo'+W,'đường chếch'),(r'đỉnh chỏm xương mác','đỉnh xương mác'),
 (r'mặt khớp mắt cá ngoài','diện khớp mắt cá ngoài'),(r'(?<!\w)mặt mắt cá (trong|ngoài)',r'diện mắt cá \1'),(r'(?<!\w)diện mu'+W,'mặt khớp dính mu'),(r'mặt khớp chỏm mác','diện khớp chỏm mác'),
 (r'đầu gần (xương (?:chày|đùi|mác)|cẳng chân)',r'đầu trên \1'),(r'đầu xa (xương (?:chày|đùi|mác))',r'đầu dưới \1'),
 (r'hình quả lê','hình lê'),(r'bì đùi sau','đùi bì sau'),(r'hố khoeo','trám khoeo'),
]
CHI_TREN=Chung+[
 (r'hàng gần'+W,'hàng trên'),(r'hàng xa'+W,'hàng dưới'),
 (r'đầu gần( <b>| |)(?=xương (?:cánh tay|quay|trụ))',r'đầu trên\1'),(r'đầu xa( <b>| |)(?=xương (?:cánh tay|quay|trụ))',r'đầu dưới\1'),
 (r'rãnh cơ dưới đòn','rãnh dưới đòn'),(r'mặt khớp đòn','diện khớp đòn'),(r'mặt sườn','mặt trước'),(r'(?<!\w)góc ngoài','góc trên ngoài'),
 (r'bờ gian cốt','mào gian cốt'),(r'gấp ngón cái ngắn','gấp ngắn ngón cái'),(r'các khoang mạc gan tay','các khoang bàn tay'),(r'khoang giữa gan tay','ô gan tay giữa'),(r'(?:khớp )?chỏm cầu','khớp xoay'),
]
DAU_CO=[
 (r'mặt loa tai','diện nhĩ'),(r'khớp thái dương hàm dưới','khớp thái dương hàm'),(r'(?:mỏm|phần) huyệt răng','mỏm huyệt chân răng'),(r'chỏm hàm dưới','chỏm lồi cầu'),
 (r'(?<!\w)góc hàm(?: dưới)?'+W,'góc xương hàm'),(r'đường khớp (vành|trai|lambda)',r'khớp \1'),(r'mặt khớp răng của đốt đội','diện khớp mỏm nha'),
 (r'răng của đốt trục','răng đốt trục'),(r'cơ thái dương(?! đỉnh| hàm)'+W,'cơ thái dương hàm'),(r'(?<!\w)lỗ ngang'+W,'lỗ mỏm ngang'),(r'^đốt đội C1$','đốt sống C1 (đốt đội)'),
]
_R=r' ?(XII|XI|IX|IV|VIII|VII|VI|V|X|III|II|I|1[0-2]|[1-9])(?!\w)'
_LM=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];so=lambda a:str(_LM.index(a)) if a in _LM else a
DS=[(re.compile(r'(?<![\w.])'+a+_R),b) for a,b in(('N','T'),('TL','L'),('Cg','S'))]
DS+=[(re.compile(r'(?<=đốt sống )'+a+_R),b) for a,b in(('cổ','C'),('ngực','T'),('thắt lưng','L'),('cùng','S'))]
VUNG={'chi-duoi':CHI_DUOI,'chi-tren':CHI_TREN,'dau-mat-co':DAU_CO}
C=[(re.compile(a,re.I),b) for a,b in M]
CV={k:[(re.compile(q[0],re.I),q[1],re.compile(q[2],re.I) if len(q)>2 else None) for q in L] for k,L in VUNG.items()}
def hoa(m,b):
    r=b(m) if callable(b) else m.expand(b)
    if not r:return r
    a=m[0]
    if callable(b) :return a[0]+r[1:]
    if a.isupper() and len(a)>3:return r.upper()
    return (r[0].upper() if a[0].isupper() else r[0])+r[1:]
def sua(s,vung=None):
    if '<b>' not in s and 'http' in s:return s
    for c,b in C:s=c.sub(lambda m:hoa(m,b),s)
    for c,b,t in CV.get(vung,[]):s=c.sub(lambda m:m[0] if t and t.search(m.string[:m.start()]) else hoa(m,b),s)
    # đốt sống và rễ thần kinh ghi theo quốc tế: C, T, L, S và số thường
    p=re.split(r'([Ss]ách viết[^.]*)',s) # câu dẫn cách viết của sách thì giữ nguyên
    for c,b in DS:p[::2]=[c.sub(lambda m:b+so(m[1]),x) for x in p[::2]]
    s=''.join(p)
    return s
