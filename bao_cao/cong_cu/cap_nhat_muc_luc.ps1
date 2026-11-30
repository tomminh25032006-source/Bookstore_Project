# Mở file Word bằng Microsoft Word, cập nhật Mục lục / Danh mục hình / Danh mục bảng, lưu lại
# và (tùy chọn) xuất PDF để xem trước.
# Dùng: powershell -ExecutionPolicy Bypass -File cong_cu/cap_nhat_muc_luc.ps1 -Docx <file.docx> [-Pdf <file.pdf>]
param(
  [string]$Docx,
  [string]$Pdf
)
# không truyền -Docx thì lấy file vừa tạo bởi tao_bao_cao.js
if (-not $Docx) { $Docx = (Get-Content (Join-Path $PSScriptRoot '.file_vua_tao') -Encoding UTF8 -Raw).Trim() }
$Docx = (Resolve-Path $Docx).Path
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  $doc = $word.Documents.Open($Docx, $false, $false)
  # cập nhật 2 lần: lần đầu số trang có thể lệch vì mục lục làm thay đổi độ dài phần đầu
  for ($k = 0; $k -lt 2; $k++) {
    foreach ($toc in $doc.TablesOfContents) { $toc.Update() | Out-Null }
    $doc.Fields.Update() | Out-Null
  }
  $doc.Save()
  if ($Pdf) {
    $doc.ExportAsFixedFormat($Pdf, 17)   # 17 = wdExportFormatPDF
  }
  Write-Output ("So trang: " + $doc.ComputeStatistics(2))
  $doc.Close($false)
}
finally {
  $word.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
}
