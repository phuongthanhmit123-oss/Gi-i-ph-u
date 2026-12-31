"""Bảng thuật ngữ chuẩn theo sách YHN 2022 (Bài 3, tr. 63-85). kiem_tra.py dùng bảng này để nhắc chỗ dùng tên khác.
Thêm quy tắc mới vào M dạng (mẫu tìm, tên chuẩn)."""
import re
RM={'1':'I','2':'II','3':'III','4':'IV','5':'V'};ro=lambda m:RM[m]
W=r'(?!\w)'
# (mẫu, thay); chữ đầu giữ hoa thường
M=[
 (r'xương ghe \(sách gọi là xương thuyền\)','xương thuyền'),(r'ghe \(sách gọi là thuyền\)','thuyền'),
 (r'sách gọi là xương thuyền\. (?=Xương này)',''),
 (r'xương ghe'+W,'xương thuyền'),(r'gót ghe'+W,'gót thuyền'),(r'(gót|sên) – ghe'+W,r'\1 – thuyền'),(r'sên ghe'+W,'sên thuyền'),(r'khớp ghe chêm'+W,'khớp thuyền chêm'),(r'diện khớp ghe'+W,'mặt khớp thuyền'),(r'(?<![A-Za-zÀ-ỹ])ghe'+W,'thuyền'),
 (r'diện nguyệt','mặt nguyệt'),(r'diện nhĩ','mặt loa tai'),(r'diện khớp','mặt khớp'),
 (r'diện (bánh chè|khoeo|mắt cá trong|mắt cá ngoài)',r'mặt \1'),
 (r'diện trên lồi cầu (trong|ngoài)',r'mặt khớp trên của lồi cầu \1'),
 (r'mào lược','lược xương mu'),(r'gò chậu mu','lồi chậu mu'),(r'mào trên lồi cầu','đường trên lồi cầu'),
 (r'hố chỏm xương đùi','hõm chỏm đùi'),(r'hố chỏm(?= đùi|,|\.|;|\)|$)','hõm chỏm'),
 (r'(?<!sụn )viền ổ cối','bờ ổ cối'),
 (r'mỏm chân đế sên','mỏm đỡ xương sên'),
 (r'dây chằng chéo'+W,'dây chằng bắt chéo'),(r'trám khoeo','hố khoeo'),
 (r'củ gót \(ụ gót\)','ụ gót'),(r'(mỏm (?:trong|ngoài)(?: và mỏm ngoài)?(?: của)?|đỉnh ở) củ (?:xương )?gót',r'\1 ụ gót'),(r'củ gót'+W,'ụ gót'),
 (r'(?<!quả )hình lê'+W,'hình quả lê'),(r'thay khớp háng','thay khớp hông'),(r'đau háng','đau vùng bẹn'),(r'cơ háng','cơ khép'),
 (r'đường chếch'+W,'đường chéo'),(r'đỉnh xương mác','đỉnh chỏm xương mác'),
 (r'hố ngồi (trực tràng|– hậu môn|- hậu môn)','hố ngồi – hậu môn'),
 (r'bàn chân rủ','bàn chân rơi'),(r'gọng chày mác','mộng chày mác'),
 (r'đầu trên (xương (?:chày|đùi|mác)|cẳng chân)',r'đầu gần \1'),(r'đầu dưới (xương (?:chày|đùi|mác))',r'đầu xa \1'),
 (r'đốt (gần|giữa|xa)(?=(?:</b>)?(?:[.,;:]|$|<| không| có| dẹt| khớp| là| lệch| nhưng| ra| duỗi| và(?! đốt (?:gần|giữa|xa) (?:ngón|của|bốn|4))))',r'đốt ngón \1'),
 (r'(?<!xương )(?<!– )(?<!- )(?<!cổ chân )đốt bàn(?: chân)?'+W,'xương đốt bàn'),
 (r'đốt bàn ([1-5])(\s*(?:[–-]|và|,)\s*)([1-5])'+W,lambda m:'đốt bàn '+ro(m[1])+m[2]+ro(m[3])),(r'đốt bàn ([1-5])'+W,lambda m:'đốt bàn '+ro(m[1])),
 (r'ngón ([1-5])([–-])([1-5])'+W,lambda m:'ngón '+ro(m[1])+m[2]+ro(m[3])),(r'ngón ([1-5])'+W+r'(?!/)',lambda m:'ngón '+ro(m[1])),
 (r'xương đốt bàn I, II, 3'+W,'xương đốt bàn I, II, III'),(r'lược xương mu(</b>)? \(lược xương mu\)',r'lược xương mu\1'),(r'Tên theo Mẫu LAB 2\. Sách gọi là xương thuyền, Sách của trường Y khác dùng cả hai tên\.','Mẫu LAB 2 gọi là xương ghe. Đó là cùng một xương.'),
 (r'nhánh trước(?= của (?:<b>)?TL)','ngành trước'),
 (r'(?<!lồi )(?<!mấu )củ ngồi'+W,'ụ ngồi'),(r'lồi củ ngồi'+W,'ụ ngồi'),
 (r'uỷ(?!u)','ủy'),(r'([hk])oá'+W,r'\1óa'),
]
C=[(re.compile(a,re.I),b) for a,b in M]
def hoa(m,b):
    r=b(m) if callable(b) else m.expand(b)
    if not r:return r
    a=m[0]
    if callable(b) :return a[0]+r[1:]
    if a.isupper() and len(a)>3:return r.upper()
    return (r[0].upper() if a[0].isupper() else r[0])+r[1:]
def sua(s):
    if '<b>' not in s and 'http' in s:return s
    for c,b in C:s=c.sub(lambda m:hoa(m,b),s)
    # rễ và đốt sống theo cách ghi của sách: TL, Cg
    s=re.sub(r'(?<![A-Za-z])L([1-5])(?![\w])',r'TL\1',s);s=re.sub(r'(?<![A-Za-z])S([1-5])(?![\w])',r'Cg\1',s)
    return s
