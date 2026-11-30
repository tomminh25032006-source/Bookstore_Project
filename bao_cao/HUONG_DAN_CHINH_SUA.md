# Hướng dẫn chỉnh sửa báo cáo

File nộp: `BaoCao_DoAn_PTTKHTTT.docx` (Times New Roman 13, A4, lề trái 3 cm – phải 2 cm – trên 2 cm – dưới 2 cm, giãn dòng 1.3).
File này được **sinh tự động** từ nội dung và sơ đồ trong thư mục này, nên muốn sửa lâu dài thì sửa ở nguồn rồi build lại.
(Sửa trực tiếp trong Word vẫn được, nhưng lần build sau sẽ bị ghi đè.)

## Cấu trúc thư mục

| Thư mục / file | Nội dung |
|---|---|
| `noi_dung/00_thong_tin.js` | Thông tin trang bìa: trường, khoa, đề tài, **số nhóm**, **giảng viên**, thành viên |
| `noi_dung/01_dau_sach.md` | Mục lục, danh mục hình, danh mục bảng, từ viết tắt, lời cảm ơn (theo đúng thứ tự này; sau đó tới kế hoạch – phân công) |
| `noi_dung/02_ke_hoach.md` | Kế hoạch làm việc, phân công theo chức năng, tự đánh giá % |
| `noi_dung/03_chuong1.md` … `07_chuong5.md` | Chương 1 – 5 |
| `noi_dung/08_tai_lieu.md` | Tài liệu tham khảo |
| `so_do/src/*.js` | Mô tả từng sơ đồ (toạ độ, ký hiệu, nhãn luồng) |
| `so_do/png/` | Ảnh sơ đồ chèn vào Word |
| `so_do/drawio/` | Cùng sơ đồ ở dạng draw.io – mở bằng https://app.diagrams.net để sửa tay nếu muốn |
| `anh_giao_dien/` | Ảnh chụp giao diện phần mềm |
| `cong_cu/` | Công cụ: vẽ sơ đồ, chụp giao diện, tạo file Word, cập nhật mục lục |

## Các lệnh (chạy trong thư mục `bao_cao`)

```
npm install              # chỉ cần chạy lần đầu
npm run so-do            # vẽ lại toàn bộ sơ đồ (hoặc: node cong_cu/ve_so_do.js 03_dfd_muc_dinh)
npm run chup-giao-dien   # chụp lại ảnh giao diện (phải đang chạy backend :8080 và frontend :5173)
npm run build            # tạo lại file Word + cập nhật mục lục, danh mục hình/bảng (cần Microsoft Word)
```

Nếu máy không có Word: chạy `node cong_cu/tao_bao_cao.js`, mở file .docx, nhấn `Ctrl + A` rồi `F9` để Word điền mục lục.

Xem trước dạng PDF: `powershell -File cong_cu/cap_nhat_muc_luc.ps1 -Pdf bao_cao.pdf`, rồi ghép nhiều trang thành một ảnh để soát nhanh:
`powershell -File cong_cu/xem_trang_pdf.ps1 -Pdf bao_cao.pdf -Out trang.png -From 15 -To 30 -Cols 6 -Scale 0.35`.

Quy ước trình bày: mọi trang đều dọc; bảng trắng đen (viền đen, không tô màu hàng tiêu đề); sơ đồ giữ màu.

## Cú pháp viết nội dung (Markdown rút gọn)

| Viết | Kết quả trong Word |
|---|---|
| `# Tên chương` | CHƯƠNG n. TÊN CHƯƠNG (tự đánh số, sang trang mới) |
| `## Tên mục`, `### Tên mục con` | n.m. / n.m.k. (tự đánh số) |
| `#### Tiêu đề nhỏ` | Tiêu đề in đậm nghiêng, không số |
| `![Chú thích](so_do/png/x.png){#nhan}` | Hình + chú thích "Hình n.k." (tự đánh số); thêm `ngang` với sơ đồ lớn: ảnh được xoay nằm ngang, đặt riêng một trang (mọi trang vẫn dọc, không có chữ nằm ngang) |
| `Bảng: Chú thích {#nhan}` (ngay trên bảng) | Chú thích "Bảng n.k." |
| `<!-- cot: 10,30,60 -->` (ngay trên bảng) | Tỉ lệ độ rộng các cột (%) |
| `[[nhan]]` | Tự thay bằng "Hình n.k" / "Bảng n.k" đúng số hiện tại |
| `- ...`, `  - ...`, `1. ...` | Gạch đầu dòng cấp 1, cấp 2, danh sách số |
| `**đậm**`, `*nghiêng*`, `` `mã` `` | Chữ đậm, nghiêng, chữ mã |
| `<!-- ngat-trang -->` | Ngắt trang |

Vì hình, bảng, mục đều **tự đánh số**, thêm/bớt nội dung không phải sửa số thủ công.

## Sửa sơ đồ

- Đổi tên chức năng trong BFD: sửa mảng `CAY` trong `so_do/src/01_bfd.js` (bố cục tự tính lại).
- Đổi nhãn luồng, thêm luồng trong DFD: sửa dòng `F(...)` / `PAIR(...)` trong file sơ đồ tương ứng. Nhớ sửa **đồng bộ** ở sơ đồ cha/con và bảng "Thành phần của các luồng dữ liệu gộp" (Chương 2) để giữ cân bằng giữa các mức.
- Mỗi file sơ đồ có ghi chú đầu file về các quy tắc đã kiểm tra.

## Nhờ Claude sửa

Chỉ cần nói rõ chỗ cần sửa, ví dụ: "đổi số nhóm thành 7, thêm tên giảng viên Nguyễn Văn A", "đổi % đóng góp của Quý thành 95%", "thêm luồng X vào DFD 6.0", "viết thêm mục ưu điểm". Claude sẽ sửa file nguồn tương ứng và build lại.
