$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$data=Get-Content -Raw 'work/sprint7/simulation.json' | ConvertFrom-Json
$cols=@('Backlog','In Development','Code Review','Integration Test','Done')
$colors=@('#e8edf2','#d8eaff','#e8e0ff','#d4f1f1','#d8f1df')
function Draw-Text($text,$x,$y,$size,$color,$bold=$false) {
 $style=if($bold){[Drawing.FontStyle]::Bold}else{[Drawing.FontStyle]::Regular}
 $font=[Drawing.Font]::new('Segoe UI',$size,$style,[Drawing.GraphicsUnit]::Pixel)
 $brush=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($color))
 $g.DrawString([string]$text,$font,$brush,[single]$x,[single]$y)
 $font.Dispose(); $brush.Dispose()
}
function Draw-Box($x,$y,$w,$h,$color) {
 $brush=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($color))
 $g.FillRectangle($brush,[single]$x,[single]$y,[single]$w,[single]$h); $brush.Dispose()
}
foreach($board in $data.boards) {
 $bmp=[Drawing.Bitmap]::new(1200,420)
 $g=[Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode='AntiAlias'; $g.TextRenderingHint='AntiAliasGridFit'
 $g.Clear([Drawing.ColorTranslator]::FromHtml('#f5f7fa'))
 Draw-Box 0 0 1200 70 '#15364a'
 Draw-Text 'SPRINT 1  /  LOCAL BOARD SIMULATION' 22 12 23 '#ffffff' $true
 Draw-Text ("{0}  |  DAY {1}" -f $board.id,$board.day) 990 15 22 '#ffffff' $true
 Draw-Text 'Omnichannel Order Fulfilment Platform' 24 42 15 '#d2e5ed'
 for($c=0;$c -lt 5;$c++){
  $x=12+$c*237
  Draw-Box $x 82 229 305 '#e4e9ef'
  Draw-Box $x 82 229 38 $colors[$c]
  Draw-Text $cols[$c] ($x+8) 90 18 '#183449' $true
  $row=0
  foreach($s in $board.stories | Where-Object {$_.status -eq $cols[$c]}){
   $y=128+$row*49
   Draw-Box ($x+5) $y 219 44 '#ffffff'
   Draw-Text ("{0}  |  {1} SP" -f $s.id,$s.sp) ($x+11) ($y+2) 14 '#24617c' $true
   Draw-Text $s.name ($x+11) ($y+21) 14 '#193545'
   if($s.blocked){Draw-Box ($x+169) ($y+3) 50 18 '#ffe2bd'; Draw-Text 'WAIT' ($x+173) ($y+3) 12 '#8a4200' $true}
   $row++
  }
 }
 Draw-Text 'Evidence: simulated state after event; WAIT indicates a blocker or reviewer wait.' 20 391 15 '#435b6a'
 $bmp.Save((Join-Path (Resolve-Path 'work/sprint7') ("board-{0:D2}.jpg" -f [int]$board.day)),[Drawing.Imaging.ImageFormat]::Jpeg)
 $g.Dispose(); $bmp.Dispose()
}
