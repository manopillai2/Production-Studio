param($dir, $names)
Add-Type -AssemblyName System.Drawing
foreach ($n in $names.Split(',')) {
  $files = Get-ChildItem "$dir\$n`_*.jpg" | Sort-Object Name
  if (-not $files) { continue }
  $imgs = $files | ForEach-Object { [System.Drawing.Image]::FromFile($_.FullName) }
  $w = $imgs[0].Width; $h = $imgs[0].Height; $cols = 2; $rows = [math]::Ceiling($imgs.Count / 2)
  $bmp = New-Object System.Drawing.Bitmap ($w * $cols), ($h * $rows); $g = [System.Drawing.Graphics]::FromImage($bmp)
  for ($i = 0; $i -lt $imgs.Count; $i++) { $g.DrawImage($imgs[$i], ($i % 2) * $w, [math]::Floor($i / 2) * $h, $w, $h) }
  $bmp.Save("$dir\M_$n.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg); $g.Dispose(); $bmp.Dispose(); $imgs | ForEach-Object { $_.Dispose() }
}
