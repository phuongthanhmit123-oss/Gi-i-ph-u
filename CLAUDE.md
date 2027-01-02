# Giải phẫu 3D: hướng dẫn cho Claude của người đóng góp

Trang web học giải phẫu có mô hình 3D, tiếng Việt. Nội dung là các file JSON trong `noi-dung/`. Đẩy lên nhánh `main` là web tự cập nhật sau vài phút, nếu bước kiểm tra đạt.

## Quy trình
1. Lấy bản mới nhất của `main` trước khi sửa. Đọc file nhóm thẻ liên quan để theo đúng giọng văn và cách trình bày.
2. Sửa trong `noi-dung/`. Không sửa `web/app.js`, `web/khung3d.js`, `web/index.html`, `cong-cu/` hay `.github/` nếu người dùng của bạn chỉ xin đổi nội dung.
3. Chạy `python3 cong-cu/kiem_tra.py`. Phải ra `ĐẠT`. Có thẻ mới thì chạy thêm với `--ghi-id`.
4. Chạy `python3 cong-cu/dung.py`, rồi `python3 -m http.server -d dist 8000` để xem thử. Thẻ mới hoặc thẻ đổi `cam` thì phải nhìn mô hình: cấu trúc đang hỏi có sáng, rõ, không bị che.
5. Tóm tắt thay đổi cho người dùng của bạn và hỏi họ trước khi đẩy lên, vì lên `main` là công khai ngay.
6. Người được chủ kho mời thì đẩy thẳng lên `main`. Nếu môi trường của bạn chỉ đẩy được nhánh riêng, hoặc người dùng của bạn chưa được mời, hãy mở pull request.

Lời nhắn commit viết ngắn, nêu phần nào đổi và nguồn. Ví dụ: `Cơ mông lớn: sửa động tác theo sách YHN 2022 tr. 142`.

## Quy tắc nội dung
- **Thuật ngữ** theo thứ tự ưu tiên: Mẫu 2B (LAB 1 đến LAB 5) > Giải phẫu người, ĐH Y Hà Nội 2022 (YHN) > Trịnh Văn Minh > sách tiếng Việt khác > Netter > Gray (dịch sang tiếng Việt). Mẫu 2B có tên thì dùng tên đó và ghi tên sách YHN ở `tenKhac`, ví dụ `"ten": "Diện nguyệt", "tenKhac": "mặt nguyệt (sách YHN)"`. Mẫu 2B không có thì theo nguồn kế tiếp.
- **Đốt sống và rễ thần kinh ghi theo quốc tế**: C, T, L, S kèm số thường, ví dụ C7, T12, L4, S1. Không dùng N, TL, Cg hay số La Mã, kể cả trong dòng nguyên ủy, bám tận chép từ sách; khi đó ghi cách viết của sách ở cuối `a`. Khi chấm, trang vẫn nhận cách viết cũ.
- **Nội dung, đáp án**: nguồn chuẩn là **Giải phẫu người, ĐH Y Hà Nội 2022**. Mỗi thẻ ghi trang sách ở `s`. `kiem_tra.py` in dòng `NHẮC` khi gặp tên khác chuẩn, theo bảng `cong-cu/thuat_ngu.py`: hãy sửa, trừ khi câu đó cố ý nêu tên khác. Không có sách trong tay thì nói với người dùng, đừng bịa số trang.
- Ý suy luận hoặc ngoài sách phải kèm dấu `(†)`.
- Slide khác sách: đáp án theo sách, nêu cả hai trong `cb`.
- Giải thích đi từ chức năng: cấu trúc cần làm gì, từ đó suy ra hình dạng và vị trí, rồi nếu mất nó thì sao. Đó là trường `vs`. Trường `ls` là lâm sàng và mẹo. Thẻ nào cũng phải có cả hai.
- **Nguyên ủy, bám tận của cơ chép nguyên văn bảng cơ trong sách YHN** (cơ nào sách không có trong bảng thì chép slide), trong hai dòng `<li><i class="nu"></i>Nguyên ủy: …</li>` và `<li><i class="bt"></i>Bám tận: …</li>`. Giữ cả tên gọi cũ trong sách ở hai dòng này. Sách in khác slide hoặc in nhầm thì vẫn giữ nguyên văn, ghi chú ở `cb`. Liên kết trong hai dòng này lấy từ `cong-cu/lk_nguyen_van.json`, xem mục Liên kết.
- Không đưa lên ảnh chụp, bản quét hay đoạn chép nguyên văn dài từ sách, slide, Netter. Viết lại bằng lời của mình.
- Không đưa thông tin bệnh nhân.
- **Không đổi `id` của thẻ và sơ đồ đã có**, vì tiến độ học của mọi người lưu theo id.
- Đừng xoá phần của người khác khi chưa được yêu cầu.

## Cấu trúc
```
noi-dung/trang.json              vùng cơ thể và các phần trong từng vùng
noi-dung/<vùng>/<phần>/phan.json   tên phần, mô tả, danh sách nhóm thẻ
noi-dung/<vùng>/<phần>/the/<nhóm>.json   thẻ của một nhóm
noi-dung/<vùng>/<phần>/so-do.json  sơ đồ tư duy
noi-dung/tu-kho.json             giải thích từ khó, dùng chung cho mọi thẻ và sơ đồ
noi-dung/ten-chung.json          tên và màu hiện khi chạm vào vùng da, cơ
web/                             mã trang và mô hình 3D
cong-cu/                         kiem_tra.py, thuat_ngu.py, dung.py, lien_ket.py, doi_obj.py, tach.py
```

## Thẻ
```json
{
  "id": "ct-canh-tay-1",
  "ten": "Tên cấu trúc (chữ thường, không có thẻ HTML)",
  "loai": "hoi",
  "q": "Câu hỏi đầy đủ, không lộ đáp án",
  "a": "<p><b>Tên</b></p><ul><li>Ý phải nhớ in <b>đậm</b></li></ul>",
  "vs": "Vì sao như vậy, nếu mất thì sao",
  "ls": "Lâm sàng và mẹo",
  "s": "Sách YHN 2022 tr. 142",
  "go": ["tu khoa khong dau, viet thuong"],
  "mau": "Đáp án mẫu ngắn, hiện khi gõ chưa đủ ý",
  "cam": [-72.3, -36.4, 804.4, 150, 3, 174.1],
  "xuong": ["chau", "dui"]
}
```
- `loai: "khuyet"`: `q` chứa chỗ trống dạng `{{đáp án}}`.
- HTML chỉ gồm b, i, p, ul, ol, li, table, tr, td, th, br, sup, sub. Dấu < viết là `&lt;`.
- `tenKhac`: tên khác hay gặp trong slide hoặc sách khác (không bắt buộc).
- `cb`: chỗ slide và sách khác nhau (không bắt buộc).
- Toạ độ tính bằng mm, bên phải cơ thể: x âm ra ngoài, y âm ra trước, z lên trên. `cam` = [x, y, z, yaw, pitch, nửa chiều cao khung nhìn]. yaw 0 nhìn từ trước, 180 từ sau, 75 từ trong, -75 từ ngoài.

Phần hiển thị trên mô hình, đều không bắt buộc:

| Trường | Ý nghĩa |
|---|---|
| `xuong` | Xương hiện ra. Bắt buộc có, để `[]` nếu chỉ dùng mô hình thêm |
| `rg` | Vùng tô trên xương: `[tệp xương, vùng, màu]`, màu `d` đỏ (đang hỏi), `n` cam (nguyên ủy), `x` xanh (bám tận). `*` là cả xương, `*@sen` là riêng xương sên |
| `co`, `coHoi`, `coSau` | Cơ: hiện sẵn, đang hỏi, chỉ hiện ở mặt sau |
| `hot`, `hotSau`, `ctx` | Thần kinh, mạch: sáng, chỉ sáng ở mặt sau, làm nền |
| `da`, `daHoi`, `moDa` | Vùng da ở mặt sau, bản đồ da ở mặt hỏi, độ mờ |
| `them`, `themHoi`, `themSau` | Mô hình thêm: hiện sẵn, đỏ (đang hỏi), chỉ hiện ở mặt sau |
| `mo`, `moC` | Độ mờ từng cấu trúc, độ mờ chung của cơ |
| `cat` | Mặt cắt để nhìn vào trong: `[hướng x, y, z, khoảng cách]`, phần nằm phía âm bị ẩn |
| `xuongMo` | Làm mờ xương che cơ sâu: `{"khoá xương": độ đậm từ 0 tới 1}` |
| `nhin` | Thẻ chỗ bám của cơ: góc nhìn hai khung phóng to, `{"n": [6 số như cam], "x": [...]}` cho nguyên ủy và bám tận |
| `dauCo` | Tô màu một đầu cơ khi chỗ bám là da hoặc cân, không phải xương. Chép từ thẻ có sẵn rồi chỉnh |
| `mauDay` | Màu riêng cho từng dây thần kinh |
| `dc` | Dây chằng, màng, sụn mà cơ bám vào: `[khoá, "n", "x", "d" hoặc "m", độ đậm]`, n cam là nguyên ủy, x xanh là bám tận, d đỏ là đang hỏi, m màu mạc là chỉ để nhìn, độ đậm từ 0 tới 1 (không bắt buộc). Khoá lấy trong `khop.json`, `tam.json`, tệp cơ, hoặc `mang` (màng bịt) |
| `ben` | Thẻ hỏi xương bên trái hay phải: `["cách đặt xương", "mốc chỉ bên", "ngoài" hoặc "trong"]`. Trang tự lấy ngẫu nhiên bên và góc nhìn, hiện hai nút chọn và cách suy ra. `cam` nên đặt tâm ở giữa xương |
| `lab` | Nhãn mặt sau: `["Tên", "#", [x,y,z]]`, `["Tên", "@khoá cơ hoặc mô hình thêm"]`, `["Tên", "khoá dây", 0.5]` (vị trí dọc dây từ 0 tới 1) |

Khoá hợp lệ nằm trong `web/mo-hinh/`. Cách nhanh nhất là chép phần hiển thị của một thẻ gần đó rồi chỉnh. `kiem_tra.py` báo mọi khoá không tồn tại.

## Từ khó
Trang tự tìm các từ có trong `noi-dung/tu-kho.json` ở mọi thẻ và sơ đồ, rồi hiện mục "Từ khó: nó là gì, ở đâu". Mỗi từ là `{"dang": ["từ", "cách viết khác"], "nghia": "một hai câu dễ hiểu", "loai": 0}`. `loai` 0 là từ khó, 1 là từ cơ bản, 2 là tên cơ. `dang` viết thường. Thẻ mới có từ khó chưa có trong file thì thêm vào.

## Liên kết giữa các thẻ
Khi dựng trang, `cong-cu/lien_ket.py` tự biến tên cấu trúc trong thẻ thành chữ bấm được và thêm khối "Liên kết". Đừng viết thẻ `<a>` hay trường `lq` trong `noi-dung/`. Liên kết nào trỏ sai thì thêm vào `cong-cu/lk_sua.json`.

Riêng hai dòng nguyên ủy, bám tận chép nguyên văn: `cong-cu/lk_nguyen_van.json` ghi `"id thẻ": {"nu": [["chữ trong câu", "id thẻ đích"]], "bt": [...]}`, theo đúng thứ tự chữ xuất hiện. Chỉ nối chữ có thẻ xương hoặc có thẻ khác nói tới. Sửa câu thì sửa cả bảng này, không thì lệnh dựng báo lỗi.

## Sơ đồ tư duy
Mỗi sơ đồ có `id`, `t` tên, `s` một câu tóm tắt, `cot` tên các cột, `o` các ô theo từng hàng từ trái sang phải, `meo` mẹo nhớ. Ô là `{"v": "tên nhánh hiện sẵn"}` hoặc `{"q": "câu hỏi", "a": "trả lời ngắn"}`. Số ô phải chia hết cho số cột. Cột thường dùng: Chức năng cần gì, Vì sao phải như vậy, Cấu trúc cần nhớ, Nếu không có hoặc bị hỏng. Nối tới thẻ 3D bằng `<button class="lk" data-the="id thẻ">chữ</button>`.

## Thêm một phần mới, ví dụ Cơ chi trên
1. Tạo `noi-dung/chi-tren/co-tay/` gồm `phan.json`, `so-do.json` và `the/<nhóm>.json`. Xem `noi-dung/chi-duoi/co/` làm mẫu.
2. Khoá phần (`co-tay`), `sd` và mọi `id` không được trùng phần khác. Nên đặt tiền tố riêng cho id, ví dụ `ct-`.
3. Thêm khoá phần vào đúng vùng trong `noi-dung/trang.json`. Không cần sửa mã trang.

## Thêm mô hình 3D
Trang có sẵn mô hình trong `web/mo-hinh/`, đều là bên phải cơ thể. Cấu trúc mới thêm từ file `.obj`:
```
python3 cong-cu/doi_obj.py canh-tay.obj canh-tay --ten "Xương cánh tay" --loai xuong --nguon "BodyParts3D, © The Database Center for Life Science" --giay-phep "CC BY 4.0"
```
Lệnh in ra tâm và nửa chiều cao để đặt `cam`. Mô hình thêm được tô sáng nguyên cả cấu trúc. Muốn hỏi một mốc nhỏ trên xương thì tách mốc đó thành một file riêng.

Mỗi cơ trong `co.json`, `co-tren.json`, `co-dau.json` có thêm trường `g`: độ trắng của từng đỉnh (0 là thịt, 255 là gân). Đoạn cuối cơ đã được dựng liền vào vùng bám tô trên xương. Đổi vùng bám trong `xuong-*.json` thì phải dựng lại đầu cơ tương ứng, không thì cơ lệch khỏi vùng tô.

Dây chằng, cân tự vẽ nằm trong `web/mo-hinh/khop.json`. Kiểu `{"k": "d", "t": bề dày, "rows": [các thớ]}` vẽ một phiến có vân sợi, mỗi thớ là dãy điểm từ nguyên ủy tới bám tận. Điểm đầu, điểm cuối lấy trên mặt xương, điểm giữa không được chìm vào xương.

Chỉ dùng mô hình có giấy phép cho chia sẻ lại và ghi đủ nguồn. Nguồn gợi ý: BodyParts3D, Z-Anatomy. Không dùng mô hình lấy từ Complete Anatomy, Visible Body, Sketchfab bản thu phí hay phần mềm thương mại khác. Giữ mỗi file vừa phải, giảm lưới trước khi đổi.

## Khi `kiem_tra.py` đạt mà web chưa đổi
Xem thẻ Actions của kho. Bước đỏ cho biết lỗi. Sửa rồi đẩy lại, không tắt bước kiểm tra.
