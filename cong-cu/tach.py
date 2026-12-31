#!/usr/bin/env python3
"""Tách một file noi-dung.json (bản gộp của trang) thành các file nhỏ trong noi-dung/.
Dùng khi cần nhập nội dung từ trang Claude cũ. Ghi đè thẻ và sơ đồ của các phần có trong file đó.
Chạy: python3 cong-cu/tach.py duong-dan/noi-dung.json"""
import json, re, sys, pathlib
GOC = pathlib.Path(__file__).resolve().parent.parent / 'noi-dung'
def ghi(p, d):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
def gon(ds):
    """Mỗi trường một dòng, mảng số nằm gọn trên một dòng để dễ đọc và dễ so sánh."""
    J = lambda v: json.dumps(v, ensure_ascii=False)
    return '[\n' + ',\n'.join(' {\n' + ',\n'.join(f'  {J(k)}: {J(v)}' for k, v in t.items()) + '\n }' for t in ds) + '\n]\n'
def sach(t):
    """Bỏ liên kết chéo: dung.py tự sinh lại lúc dựng trang."""
    return {k: re.sub(r'<a class="kk"[^>]*>(.*?)</a>', r'\1', v) if isinstance(v, str) else v for k, v in t.items() if k != 'lq'}
if __name__ == '__main__':
    d = json.load(open(sys.argv[1], encoding='utf-8'))
    trang = json.load(open(GOC / 'trang.json', encoding='utf-8'))
    for v in trang['vung']:
        for k in v['phan']:
            if k not in d: continue
            f = GOC / v['thu_muc'] / k
            P = json.load(open(f / 'phan.json', encoding='utf-8'))
            P['nhom'] = d[k]['nhom']; ghi(f / 'phan.json', P)
            for n in P['nhom']:
                p = f / 'the' / f'{n}.json'; p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text(gon([{a: b for a, b in sach(t).items() if a != 'n'} for t in d[k]['the'] if t['n'] == n]), encoding='utf-8')
            S = [{a: b for a, b in s.items() if a != 'p'} for s in d['sodo'] if s['p'] == P['sd']]
            ghi(f / 'so-do.json', S)
    if 'tu' in d:
        (GOC / 'tu-kho.json').write_text('[\n' + ',\n'.join(' ' + json.dumps({'dang': a, 'nghia': b, 'loai': c}, ensure_ascii=False) for a, b, c in d['tu']) + '\n]\n', encoding='utf-8')
    ghi(GOC / 'ten-chung.json', {k: d[k] for k in ('mda', 'tda', 'tenCo', 'tenDay')})
