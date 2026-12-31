#!/usr/bin/env python3
"""Gộp nội dung và mô hình thành trang chạy được trong thư mục dist/.
Chạy: python3 cong-cu/dung.py     Xem thử: python3 -m http.server -d dist 8000"""
import json, pathlib, shutil, subprocess, sys
KHO = pathlib.Path(__file__).resolve().parent.parent
def doc(p): return json.loads(p.read_text(encoding='utf-8'))
def gop(goc=KHO / 'noi-dung'):
    trang = doc(goc / 'trang.json'); D = {'kho': trang.get('kho', ''), 'phan': [], 'sodo': []}
    for v in trang['vung']:
        ds = []
        for k in v['phan']:
            f = goc / v['thu_muc'] / k; P = doc(f / 'phan.json')
            ds.append({'k': k, **{a: P[a] for a in ('ten', 'mt', 'sd', 'tieu_de')}})
            D[k] = {'nhom': P['nhom'], 'the': [{'n': n, **t} for n in P['nhom'] for t in doc(f / 'the' / f'{n}.json')]}
            D['sodo'] += [{'p': P['sd'], **s} for s in doc(f / 'so-do.json')]
        D['phan'].append({'vung': v['ten'], 'ds': ds})
    D['tu'] = [[t['dang'], t['nghia'], t['loai']] for t in doc(goc / 'tu-kho.json')]
    return {**D, **doc(goc / 'ten-chung.json'), 'them': doc(KHO / 'web/mo-hinh/them/danh-muc.json')}
if __name__ == '__main__':
    D = gop(); out = KHO / 'dist'
    if out.exists(): shutil.rmtree(out)
    shutil.copytree(KHO / 'web', out)
    (out / 'noi-dung.json').write_text(json.dumps(D, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    # liên kết chéo giữa các thẻ sinh tự động, không ghi trong noi-dung/
    subprocess.run([sys.executable, KHO / 'cong-cu/lien_ket.py', out / 'noi-dung.json'], check=True)
    (out / '.nojekyll').touch()
    n = sum(len(D[p['k']]['the']) for v in D['phan'] for p in v['ds'])
    print(f'Đã dựng dist/: {n} thẻ, {len(D["sodo"])} sơ đồ')
