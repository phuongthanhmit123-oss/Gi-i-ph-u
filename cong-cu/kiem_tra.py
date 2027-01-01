#!/usr/bin/env python3
"""Kiểm tra nội dung trước khi lên web. Có lỗi thì trang không cập nhật.
Chạy: python3 cong-cu/kiem_tra.py
Thêm --ghi-id sau khi có thẻ mới để ghi id mới vào sổ id-da-dung.json."""
import json, re, sys, pathlib, collections
from html.parser import HTMLParser
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from thuat_ngu import sua
KHO = pathlib.Path(__file__).resolve().parent.parent
LOI, NHAC = [], []
loi = LOI.append
THE_CHO_PHEP = {'b', 'i', 'p', 'ul', 'ol', 'li', 'table', 'tr', 'td', 'th', 'br', 'button', 'sup', 'sub'}
BAN = 'sen got ghe chemt chemg chemn hop b1 b2 b3 b4 b5 g1 g2 g3 g4 g5 u2 u3 u4 u5 x1 x2 x3 x4 x5 vung ban'.split()
TRUONG = set('id n ten loai q a vs ls s cb go mau cam xuong rg lab khop mang tam tamMau co coHoi coSau mo moC mauCo hot hotSau ctx da daHoi moDa tonthuong them themHoi themSau tenKhac mauR mauDay cat xuongMo nhin dauCo ben dc'.split())
def doc(p):
    def kep(cap):
        d = {}
        for k, v in cap:
            if k in d: loi(f'{p.relative_to(KHO)}: khoá "{k}" bị lặp trong cùng một mục')
            d[k] = v
        return d
    try: return json.loads(p.read_text(encoding='utf-8'), object_pairs_hook=kep)
    except FileNotFoundError: loi(f'Thiếu file {p.relative_to(KHO)}')
    except ValueError as e: loi(f'{p.relative_to(KHO)}: không đọc được JSON, {e}')
class Doc(HTMLParser):
    def __init__(s, noi): super().__init__(); s.noi, s.mo, s.lk = noi, [], []
    def handle_starttag(s, t, at):
        if t not in THE_CHO_PHEP: loi(f'{s.noi}: không được dùng thẻ <{t}>')
        d = dict(at)
        ok = {'class': r'lk', 'data-the': r'[\w-]+'} if t == 'button' else {'class': r'nu|bt|ch|mc|mau', 'style': r'--c:#[0-9a-fA-F]{3,8}', 'rowspan': r'\d', 'colspan': r'\d'}
        for k, v in at:
            if k not in ok or not re.fullmatch(ok[k], v or ''): loi(f'{s.noi}: thuộc tính {k}="{v}" trong <{t}> không được phép')
        if t == 'button':
            s.lk.append(d.get('data-the'))
        if t != 'br': s.mo.append(t)
    def handle_startendtag(s, t, at): s.handle_starttag(t, at); s.mo and t != 'br' and s.mo.pop()
    def handle_endtag(s, t):
        if not s.mo or s.mo.pop() != t: loi(f'{s.noi}: thẻ </{t}> đóng sai chỗ')
    def handle_comment(s, d): loi(f'{s.noi}: không dùng chú thích HTML')
    def handle_decl(s, d): loi(f'{s.noi}: không dùng khai báo HTML')
LK, VUNG = [], ['']
def nhac_ten(v, noi):
    if noi.endswith(', mau'): v = re.sub(r'nguyên ủy .*', '', v)
    v = re.sub(r'<li><i class="(?:nu|bt)"></i>.*?</li>', '', v, flags=re.S)  # nguyên ủy, bám tận chép nguyên văn sách nên giữ tên trong sách
    for doan in re.split(r'<[^>]*>', v):
        # sách dùng "đốt bàn" cho chi trên (tr. 131-141), nên chữ này chỉ xét ở chi dưới
        che = doan if VUNG[0] == 'chi-duoi' else re.sub('(đ)ốt(?= bàn)', r'\1¤t', doan, flags=re.I)
        moi = sua(che, VUNG[0])
        if moi != che:
            moi = moi.replace('¤t', 'ốt')
            NHAC.append(f'{noi}: nên viết "{moi.strip()[:110]}" thay cho "{doan.strip()[:110]}" (theo bảng cong-cu/thuat_ngu.py)')
def chu(v, noi):
    if not isinstance(v, str): return loi(f'{noi}: phải là chữ')
    if not noi.endswith((', cb', ', s')) and not noi.startswith('tu-kho'): nhac_ten(v, noi)
    if re.search(r'<(?![a-z/])', v): loi(f'{noi}: dấu < phải viết thành &lt;')
    h = Doc(noi); h.feed(v); h.close()
    if h.mo: loi(f'{noi}: chưa đóng thẻ {h.mo}')
    LK.extend((noi, x) for x in h.lk)
def tron(v, noi):
    if not isinstance(v, str) or not v.strip() or re.search('[<>"]', v): loi(f'{noi}: phải là chữ thường, không có thẻ HTML')
def so(v, n=None): return isinstance(v, list) and (n is None or len(v) == n) and all(type(x) in (int, float) for x in v)
def mo_hinh():
    M = KHO / 'web/mo-hinh'; J = lambda f: doc(M / f) or {}
    R, X = {}, {'l5'} | set(BAN)
    for f in sorted(p.stem[6:] for p in M.glob('xuong-*.json')):
        o = J(f'xuong-{f}.json'); R[f] = set(o.get('R', {})) | set(o.get('L', {})) | {'*'}
        X |= set(o.get('G') or {f: 0})
    m = re.search(r'const NHOMX=\{(.*?)\};', (KHO / 'web/khung3d.js').read_text(encoding='utf-8'))
    X |= set(re.findall(r'(?:^|,)(\w+):', m[1])) if m else set()  # tên nhóm xương: ban, so, than...
    D = J('them/danh-muc.json')
    for k, v in D.items():
        if not re.fullmatch('[a-z0-9-]+', k): loi(f'Mô hình thêm "{k}": tên chỉ gồm chữ thường không dấu, số, gạch nối')
        if not isinstance(v, dict): loi(f'Mô hình thêm {k}: sai dạng'); continue
        for t in ('ten', 'nguon', 'giay_phep'):
            tron(v.get(t), f'Mô hình thêm {k}, mục {t}')
        if v.get('loai') not in ('xuong', 'co', 'than-kinh', 'dong-mach', 'tinh-mach', 'khac'): loi(f'Mô hình thêm {k}: loai không hợp lệ')
        o = J(f'them/{k}.json')
        if o and not {'lo', 'sc', 'v', 'f'} <= set(o): loi(f'Mô hình thêm {k}: file lưới thiếu lo, sc, v hoặc f')
    return dict(R=R, xuong=X, co={o['id'] for p in M.glob('co*.json') for o in J(p.name)}, day={k for p in M.glob('day*.json') for k in J(p.name)}, da={k for p in M.glob('da*.json') if not p.name.startswith('day') for k in J(p.name).get('g', {})},
                khop=set(J('khop.json')), tam={o['id'] for o in J('tam.json').get('tam', [])}, them=set(D))
def the(t, noi, M):
    if not isinstance(t, dict): return loi(f'{noi}: phải là một mục {{...}}')
    noi = f'{noi}, thẻ {t.get("id", "chưa có id")}'
    for k in ('id', 'ten', 'loai', 'q', 'a', 'vs', 'ls', 's', 'cam', 'xuong'):
        if k not in t or t[k] in ('', None): loi(f'{noi}: thiếu {k}')
    for k in set(t) - TRUONG: loi(f'{noi}: không có trường "{k}"')
    if not re.fullmatch(r'[\w-]+', str(t.get('id')), re.A): loi(f'{noi}: id chỉ gồm chữ không dấu, số, gạch nối')
    if t.get('loai') not in ('hoi', 'khuyet'): loi(f'{noi}: loai phải là hoi hoặc khuyet')
    if t.get('loai') == 'khuyet' and '{{' not in str(t.get('q')): loi(f'{noi}: thẻ khuyet cần chỗ trống {{{{...}}}}')
    tron(t.get('ten'), f'{noi}, ten')
    if isinstance(t.get('ten'), str): nhac_ten(t['ten'], f'{noi}, ten')
    if 'tenKhac mauR mauDay cat' in t: tron(t['tenKhac mauR mauDay cat'], f'{noi}, tenKhac mauR mauDay cat')
    for k in ('q', 'a', 'vs', 'ls', 's', 'cb', 'mau'):
        if k in t: chu(t[k], f'{noi}, {k}')
    for g in t.get('go', []):
        if not isinstance(g, str) or g != g.lower() or not g.isascii(): loi(f'{noi}: go "{g}" phải viết thường, không dấu')
    for x in t.get('xuongMo', {}):
        if x not in M['xuong']: loi(f'{noi}: xuongMo trỏ tới "{x}" không có trong mô hình')
    for a, b in t.get('nhin', {}).items():
        if a not in ('n', 'x') or not so(b, 6): loi(f'{noi}: nhin gồm n và x, mỗi khoá 6 số như cam')
    for x in t.get('dauCo', []):
        if len(x) != 4 or x[0] not in M['co'] or not so(x[1], 4) or x[3] not in ('n', 'x'): loi(f'{noi}: dauCo {x} sai dạng hoặc trỏ tới cơ không có')
    if 'ben' in t:
        b = t['ben']
        if not (isinstance(b, list) and len(b) == 3 and b[2] in ('ngoài', 'trong') and t.get('lab')): loi(f'{noi}: ben gồm [cách đặt xương, mốc chỉ bên, "ngoài" hoặc "trong"], thẻ phải có lab')
        else: [chu(x, f'{noi}, ben') for x in b]
    if 'cat' in t and not so(t['cat'], 4): loi(f'{noi}: cat phải là 4 số')
    if not so(t.get('cam'), 6): loi(f'{noi}: cam phải là 6 số [x, y, z, yaw, pitch, nửa chiều cao]')
    for k, kho in dict(xuong='xuong', co='co', coHoi='co', coSau='co', hot='day', hotSau='day', ctx='day', da='da', khop='khop', tam='tam', them='them', themHoi='them', themSau='them').items():
        for x in t.get(k, []):
            if x not in M[kho]: loi(f'{noi}: {k} trỏ tới "{x}" không có trong mô hình')
    for r in t.get('dc', []):
        if not (isinstance(r, list) and len(r) in (2, 3) and r[1] in ('n', 'x', 'd', 'm') and (len(r) == 2 or so(r[2:]) and 0 < r[2] <= 1)): loi(f'{noi}: dc {r} phải là [khoá, "n", "x", "d" hoặc "m", độ đậm nếu cần]')
        elif r[0] != 'mang' and r[0] not in M['khop'] | M['tam'] | M['co']: loi(f'{noi}: dc trỏ tới "{r[0]}" không có trong mô hình')
    for r in t.get('rg', []):
        if len(r) != 3 or r[2] not in ('d', 'n', 'x') or r[1].split('@')[0] not in M['R'].get(r[0], ()): loi(f'{noi}: vùng tô {r} không có trong mô hình')
    for l in t.get('lab', []):
        tron(l[0], f'{noi}, nhãn')
        ok = so(l[2], 3) if l[1] == '#' else l[1][1:] in M['co'] | M['them'] if l[1][0] == '@' else l[1] in M['day']
        if not ok: loi(f'{noi}: nhãn {l} không trỏ đúng chỗ')
def chinh():
    G = KHO / 'noi-dung'; M = mo_hinh(); T = doc(G / 'trang.json'); IDS, SDI, DEM = {}, {}, collections.Counter()
    if T is None: return
    if T.get('kho') and not re.fullmatch(r'https://github\.com/[\w.-]+/[\w.-]+', T['kho']): loi('trang.json: kho phải là địa chỉ https://github.com/...')
    dung, sd = set(), set()
    for v in T['vung']:
        tron(v['ten'], 'trang.json, tên vùng')
        for k in v['phan']:
            if not re.fullmatch('[a-z0-9-]+', k): loi(f'trang.json: khoá phần "{k}" chỉ gồm chữ thường không dấu, số, gạch nối')
            if k in dung or k in ('kho', 'phan', 'sodo', 'mda', 'tda', 'tenCo', 'tenDay', 'them', 'tu', 'tl', 'tn'): loi(f'Khoá phần "{k}" bị trùng, hãy đặt khoá khác')
            VUNG[0] = v['thu_muc']; dung.add(k); f = G / v['thu_muc'] / k; P = doc(f / 'phan.json')
            if P is None: continue
            for a in ('ten', 'tieu_de', 'mt', 'sd'): tron(P.get(a), f'{k}/phan.json, {a}')
            if P.get('sd') in sd: loi(f'{k}/phan.json: sd "{P["sd"]}" đã có phần khác dùng')
            sd.add(P.get('sd'))
            co_file = {p.stem for p in (f / 'the').glob('*.json')}
            for n in co_file - set(P['nhom']): loi(f'{k}/the/{n}.json chưa được khai trong nhom của phan.json')
            for n, ten in P['nhom'].items():
                tron(ten, f'{k}/phan.json, nhóm {n}')
                for t in doc(f / 'the' / f'{n}.json') or []:
                    the(t, f'{k}/the/{n}.json', M); i = t.get('id') if isinstance(t, dict) else None
                    if i in IDS: loi(f'id thẻ "{i}" bị trùng ({IDS[i]} và {k}/{n})')
                    IDS[i] = f'{k}/{n}'; DEM[k] += 1
            if not DEM[k]: loi(f'{k}: phần này chưa có thẻ nào')
            S = doc(f / 'so-do.json')
            if S == []: loi(f'{k}: cần ít nhất một sơ đồ trong so-do.json')
            for s in S or []:
                noi = f'{k}/so-do.json, sơ đồ {s.get("id")}'
                for a in ('id', 't', 's', 'cot', 'o', 'meo'):
                    if a not in s: loi(f'{noi}: thiếu {a}')
                if s.get('id') in SDI: loi(f'{noi}: id bị trùng')
                SDI[s.get('id')] = 1; o, c = s.get('o', []), s.get('cot', [])
                if not c or len(o) % len(c): loi(f'{noi}: {len(o)} ô không chia hết cho {len(c)} cột')
                for a in ('t', 's'): chu(s.get(a, ''), noi)
                for x in c + s.get('meo', []): chu(x, noi)
                for j, x in enumerate(o):
                    if set(x) not in ({'v'}, {'q', 'a'}): loi(f'{noi}, ô {j + 1}: chỉ gồm v, hoặc q và a')
                    for y in x.values(): chu(y, f'{noi}, ô {j + 1}')
    da_co = {}; VUNG[0] = ''
    for t in doc(G / 'tu-kho.json') or []:
        noi = f'tu-kho.json, từ {t.get("dang")}'
        if set(t) != {'dang', 'nghia', 'loai'} or t['loai'] not in (0, 1, 2) or not isinstance(t['dang'], list) or not t['dang']: loi(f'{noi}: cần dang (mảng), nghia, loai 0, 1 hoặc 2'); continue
        chu(t['nghia'], noi)
        for x in t['dang']:
            tron(x, noi)
            if x != str(x).lower(): loi(f'{noi}: dang phải viết thường')
            if x in da_co: loi(f'{noi}: "{x}" đã có ở từ {da_co[x]}')
            da_co[x] = t['dang'][0]
    TC = doc(G / 'ten-chung.json') or {}
    for a in ('mda', 'tda', 'tenCo', 'tenDay'):
        for k, v in TC.get(a, {}).items(): tron(v, f'ten-chung.json, {a}.{k}')
    for noi, i in LK:
        if i not in IDS: loi(f'{noi}: liên kết tới thẻ "{i}" không tồn tại')
    cu = doc(G / 'id-da-dung.json') or []
    if '--ghi-id' in sys.argv and not LOI:
        (G / 'id-da-dung.json').write_text(json.dumps(sorted(set(cu) | set(IDS)), ensure_ascii=False, indent=0) + '\n', encoding='utf-8'); cu = []
    for i in set(cu) - set(IDS): NHAC.append(f'Thẻ "{i}" đã có trước đây nay không còn. Đổi hoặc xoá id làm người học mất tiến độ của thẻ đó.')
    return DEM, SDI
if __name__ == '__main__':
    kq = None
    try: kq = chinh()
    except Exception as e: loi(f'File sai cấu trúc, công cụ kiểm tra dừng giữa chừng: {type(e).__name__}: {e}')
    for x in NHAC: print('NHẮC:', x)
    for x in LOI: print('LỖI:', x)
    if LOI: print(f'\n{len(LOI)} lỗi. Trang sẽ không cập nhật cho tới khi sửa xong.'); sys.exit(1)
    print('ĐẠT:', ', '.join(f'{k} {n} thẻ' for k, n in kq[0].items()), f'và {len(kq[1])} sơ đồ')
