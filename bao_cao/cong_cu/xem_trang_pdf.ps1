# Render các trang PDF thành ảnh rồi ghép thành bảng (contact sheet) để xem nhanh.
# Dùng: cong_cu/xem_trang_pdf.ps1 -Pdf a.pdf -Out sheet.png -From 10 -To 21 -Cols 6 -Scale 0.5
param([string]$Pdf, [string]$Out, [int]$From = 1, [int]$To = 1, [int]$Cols = 4, [double]$Scale = 0.5)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -AssemblyName System.Drawing
$asTaskOp = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asTaskAct = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' })[0]
function Wait-Op($op, [type]$t) { $task = $asTaskOp.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result }
function Wait-Act($act) { $task = $asTaskAct.Invoke($null, @($act)); $task.Wait(-1) | Out-Null }
[Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime] | Out-Null
[Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null
$file = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Resolve-Path $Pdf).Path)) ([Windows.Storage.StorageFile])
$doc = Wait-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
if ($To -gt $doc.PageCount) { $To = [int]$doc.PageCount }
$imgs = @()
for ($p = $From; $p -le $To; $p++) {
  $page = $doc.GetPage($p - 1)
  $s = [Windows.Storage.Streams.InMemoryRandomAccessStream]::new()
  Wait-Act ($page.RenderToStreamAsync($s))
  $ns = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($s.GetInputStreamAt(0))
  $imgs += [System.Drawing.Image]::FromStream($ns)
}
$w = [int]($imgs[0].Width * $Scale); $h = [int]($imgs[0].Height * $Scale)
$rows = [math]::Ceiling($imgs.Count / $Cols)
$bmp = New-Object System.Drawing.Bitmap ($w * $Cols + 10 * ($Cols + 1)), ($rows * ($h + 30) + 10)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::DimGray)
$g.InterpolationMode = 'HighQualityBicubic'
$font = New-Object System.Drawing.Font 'Arial', 12
for ($k = 0; $k -lt $imgs.Count; $k++) {
  $x = 10 + ($k % $Cols) * ($w + 10); $y = 10 + [math]::Floor($k / $Cols) * ($h + 30)
  $g.DrawImage($imgs[$k], $x, $y + 18, $w, $h)
  $g.DrawString("PDF trang " + ($From + $k), $font, [System.Drawing.Brushes]::White, $x, $y)
}
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
"Da ghep " + $imgs.Count + " trang / tong " + $doc.PageCount
