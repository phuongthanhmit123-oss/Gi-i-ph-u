#!/usr/bin/env python3
"""Đổi một file .obj thành lưới dùng được trong trang và khai vào danh mục.
Chạy: python3 cong-cu/doi_obj.py xuong.obj canh-tay --ten "Xương cánh tay" --loai xuong --nguon "BodyParts3D, © DBCLS" --giay-phep "CC BY 4.0"
Toạ độ phải cùng hệ với trang: đơn vị mm, x âm ra ngoài (bên phải cơ thể), y âm ra trước, z lên trên.
Lưới tối đa 65.535 đỉnh, lớn hơn thì giảm lưới (ví dụ bằng Blender, Decimate) trước."""
import argparse, base64, json, pathlib, re, struct
M = pathlib.Path(__file__).resolve().parent.parent / 'web/mo-hinh/them'
a = argparse.ArgumentParser(); a.add_argument('obj'); a.add_argument('khoa')
for x in ('ten', 'nguon', 'giay-phep'): a.add_argument('--' + x, required=True)
a.add_argument('--loai', required=True, choices=['xuong', 'co', 'than-kinh', 'dong-mach', 'tinh-mach', 'khac'])
a = a.parse_args()
if not re.fullmatch('[a-z0-9-]+', a.khoa) or a.khoa == 'danh-muc': raise SystemExit('Khoá chỉ gồm chữ thường không dấu, số, gạch nối')
V, F = [], []
for l in open(a.obj, encoding='utf-8', errors='replace'):
    p = l.split()
    if not p: continue
    if p[0] == 'v': V.append([float(x) for x in p[1:4]])
    elif p[0] == 'f':
        q = [int(x.split('/')[0]) for x in p[1:]]; q = [x - 1 if x > 0 else len(V) + x for x in q]
        F += [(q[0], q[i], q[i + 1]) for i in range(1, len(q) - 1)]
if not V or not F: raise SystemExit('File .obj không có đỉnh hoặc mặt')
if len(V) > 65535: raise SystemExit(f'Lưới có {len(V)} đỉnh, tối đa 65535')
lo = [min(v[i] for v in V) for i in range(3)]; sc = max(max(v[i] for v in V) - lo[i] for i in range(3)) / 65535
b = lambda L: base64.b64encode(struct.pack(f'<{len(L)}H', *L)).decode()
(M / f'{a.khoa}.json').write_text(json.dumps({'id': a.khoa, 'lo': lo, 'sc': sc, 'v': b([min(65535, round((v[i] - lo[i]) / sc)) for v in V for i in range(3)]), 'f': b([x for f in F for x in f])}))
p = M / 'danh-muc.json'; D = json.loads(p.read_text(encoding='utf-8')); D[a.khoa] = {'ten': a.ten, 'loai': a.loai, 'nguon': a.nguon, 'giay_phep': a.giay_phep}
p.write_text(json.dumps(D, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
hi = [max(v[i] for v in V) for i in range(3)]
print(f'Đã thêm {a.khoa}: {len(V)} đỉnh, {len(F)} mặt. Tâm {[round((lo[i] + hi[i]) / 2, 1) for i in range(3)]}, nửa chiều cao {round((hi[2] - lo[2]) / 2, 1)} mm (dùng cho cam)')
