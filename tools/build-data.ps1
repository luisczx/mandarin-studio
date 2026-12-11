# Baut die Datendateien der App aus den Rohquellen.
# Aufruf: powershell -ExecutionPolicy Bypass -File tools\build-data.ps1 -Src <Ordner mit Rohdaten>
# Erwartete Rohdaten im Src-Ordner (siehe README.md, Abschnitt "Daten neu erzeugen"):
#   hsk-n1.json, hsk-n2.json, hsk-n3.json   (drkameleon/complete-hsk-vocabulary, wordlists/exclusive/new)
#   cedict\cedict_ts.u8                       (CC-CEDICT)
#   mmh-dictionary.txt                        (Make Me a Hanzi dictionary.txt)
#   mmah.json                                 (HanziLookupJS dist/mmah.json)
#   hwd\<Zeichen>.json                        (hanzi-writer-data 2.0.1)
param([Parameter(Mandatory=$true)][string]$Src)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Out = Join-Path $Root 'data'
New-Item -ItemType Directory -Force $Out | Out-Null
New-Item -ItemType Directory -Force (Join-Path $Out 'strokes') | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding($false)

function J([string]$s) {
  if ($null -eq $s) { return 'null' }
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.Append('"')
  foreach ($ch in $s.ToCharArray()) {
    switch ($ch) {
      '"' { [void]$sb.Append('\"') }
      '\' { [void]$sb.Append('\\') }
      "`n" { [void]$sb.Append('\n') }
      "`r" { }
      "`t" { [void]$sb.Append(' ') }
      default { if ([int]$ch -lt 32) { } else { [void]$sb.Append($ch) } }
    }
  }
  [void]$sb.Append('"')
  return $sb.ToString()
}

# ---------- Pinyin: Ziffern -> Tonzeichen ----------
$ToneLow = @{
  'a' = @([char]0x0101, [char]0x00E1, [char]0x01CE, [char]0x00E0)
  'e' = @([char]0x0113, [char]0x00E9, [char]0x011B, [char]0x00E8)
  'i' = @([char]0x012B, [char]0x00ED, [char]0x01D0, [char]0x00EC)
  'o' = @([char]0x014D, [char]0x00F3, [char]0x01D2, [char]0x00F2)
  'u' = @([char]0x016B, [char]0x00FA, [char]0x01D4, [char]0x00F9)
  'v' = @([char]0x01D6, [char]0x01D8, [char]0x01DA, [char]0x01DC)
}
$ToneUp = @{
  'a' = @([char]0x0100, [char]0x00C1, [char]0x01CD, [char]0x00C0)
  'e' = @([char]0x0112, [char]0x00C9, [char]0x011A, [char]0x00C8)
  'o' = @([char]0x014C, [char]0x00D3, [char]0x01D1, [char]0x00D2)
}
$uUml = [string][char]0x00FC
function Convert-Syl([string]$s) {
  if ($s -cnotmatch '^([A-Za-z:]+)([1-5])$') { return $s }
  $base = $Matches[1] -replace 'u:', 'v' -replace 'U:', 'V'
  $tone = [int]$Matches[2]
  if ($tone -eq 5) { return ($base -replace 'v', $uUml) }
  $low = $base.ToLower()
  $idx = -1
  if ($low.Contains('a')) { $idx = $low.IndexOf('a') }
  elseif ($low.Contains('e')) { $idx = $low.IndexOf('e') }
  elseif ($low.Contains('ou')) { $idx = $low.IndexOf('o') }
  else { for ($k = $low.Length - 1; $k -ge 0; $k--) { if ('iouv'.Contains([string]$low[$k])) { $idx = $k; break } } }
  if ($idx -lt 0) { return $base }
  $c = [string]$base[$idx]
  $lc = $c.ToLower()
  if ($c -cne $lc -and $ToneUp.ContainsKey($lc)) { $rep = [string]$ToneUp[$lc][$tone - 1] } else { $rep = [string]$ToneLow[$lc][$tone - 1] }
  $r = $base.Substring(0, $idx) + $rep + $base.Substring($idx + 1)
  return ($r -replace 'v', $uUml)
}
$vowelStart = '^[aoeAOEāáǎàēéěèōóǒò]'
function Join-Pinyin([string]$spaced) {
  $syl = $spaced.Trim() -split '\s+'
  $res = ''
  for ($k = 0; $k -lt $syl.Count; $k++) {
    $s = $syl[$k]
    if ($k -gt 0 -and $s -ne 'r' -and $s -match $vowelStart) { $res += "'" }
    $res += $s
  }
  return $res
}
$badMeaning = '^(surname|old variant|variant of|used in|abbr\. for|erhua variant|Japanese variant|see |\(archaic\)|archaic|\(Tw\)|\(old\))'

# ---------- Kuratierte Daten ----------
$curated = @{}
foreach ($lvl in 1..3) {
  foreach ($f in (Get-ChildItem (Join-Path $PSScriptRoot 'curated') -Filter "level-$lvl*.tsv" | Sort-Object Name | ForEach-Object FullName)) {
    foreach ($line in [IO.File]::ReadAllLines($f, [Text.Encoding]::UTF8)) {
      if (-not $line -or $line.StartsWith('#')) { continue }
      $p = $line.Split("`t")
      $curated["$lvl|$($p[0])"] = $p
    }
  }
}

# ---------- Wörter ----------
$sb = New-Object System.Text.StringBuilder
[void]$sb.Append('{"source":"HSK 3.0 (GF0025-2021), Stufen 1-3; Wortliste: drkameleon/complete-hsk-vocabulary (MIT); englische Bedeutungen: CC-CEDICT (CC BY-SA 4.0)","levels":{')
$charOrder = New-Object System.Collections.Generic.List[string]
$charLevel = @{}
foreach ($lvl in 1..3) {
  $words = Get-Content (Join-Path $Src "hsk-n$lvl.json") -Raw -Encoding UTF8 | ConvertFrom-Json
  $words = $words | Sort-Object { [int]$_.frequency }
  if ($lvl -gt 1) { [void]$sb.Append(',') }
  [void]$sb.Append("""$lvl"":[")
  $first = $true
  foreach ($w in $words) {
    $h = $w.simplified
    # beste Lesart wählen
    $form = $null
    foreach ($fm in $w.forms) {
      $m0 = if ($fm.meanings.Count) { $fm.meanings[0] } else { '' }
      if ($m0 -match $badMeaning) { continue }
      if ($fm.transcriptions.pinyin -cmatch '^[A-Z]' -and $w.forms.Count -gt 1) { continue }
      $form = $fm; break
    }
    if (-not $form) { $form = $w.forms[0] }
    $py = Join-Pinyin $form.transcriptions.pinyin
    $en = @()
    foreach ($fm in $w.forms) { if ($fm.transcriptions.pinyin -eq $form.transcriptions.pinyin) { foreach ($mm in $fm.meanings) { if ($mm -notmatch $badMeaning) { $en += $mm } } } }
    $en = ($en | Select-Object -First 3) -join '; '
    $de = ''; $note = ''; $cur = 0
    $key = "$lvl|$h"
    if ($curated.ContainsKey($key)) { $c = $curated[$key]; $py = $c[1]; $de = $c[2]; if ($c.Count -gt 3) { $note = $c[3] }; $cur = 1 }
    $pos = ($w.pos -join ',')
    if (-not $first) { [void]$sb.Append(',') }
    $first = $false
    [void]$sb.Append("{""h"":$(J $h),""p"":$(J $py),""de"":$(J $de),""en"":$(J $en),""n"":$(J $note),""pos"":$(J $pos),""f"":$([int]$w.frequency),""c"":$cur}")
    foreach ($ch in $h.ToCharArray()) {
      $s = [string]$ch
      if (-not $charLevel.ContainsKey($s)) { $charLevel[$s] = $lvl; $charOrder.Add($s) }
    }
  }
  [void]$sb.Append(']')
  Write-Host "Stufe $lvl : $($words.Count) Wörter"
}
[void]$sb.Append('}}')
[IO.File]::WriteAllText((Join-Path $Out 'words.json'), $sb.ToString(), $utf8)
Write-Host "Zeichen gesamt: $($charOrder.Count)"

# ---------- CC-CEDICT: Einzelzeichen ----------
$mmahText = [IO.File]::ReadAllText((Join-Path $Src 'mmah.json'), [Text.Encoding]::UTF8)
$mmahChars = @{}
foreach ($mt in [regex]::Matches($mmahText, '\["(.)",\d+,\d+,\d+\]')) { $mmahChars[$mt.Groups[1].Value] = 1 }
Write-Host "HanziLookup-Zeichen: $($mmahChars.Count)"
$dict = @{}
$rx = [regex]'^(\S+) (\S+) \[([^\]]+)\] /(.+)/$'
foreach ($line in [IO.File]::ReadLines((Join-Path $Src 'cedict\cedict_ts.u8'), [Text.Encoding]::UTF8)) {
  if ($line.StartsWith('#')) { continue }
  $m = $rx.Match($line)
  if (-not $m.Success) { continue }
  $simp = $m.Groups[2].Value
  if ($simp.Length -ne 1 -or -not $mmahChars.ContainsKey($simp)) { continue }
  $pyRaw = $m.Groups[3].Value
  $defs = $m.Groups[4].Value.Split('/') | Where-Object { $_ -and $_ -notmatch $badMeaning -and $_ -notmatch '^CL:' }
  if (-not $defs) { continue }
  $py = (($pyRaw -split ' ') | ForEach-Object { Convert-Syl $_ }) -join ' '
  if (-not $dict.ContainsKey($simp)) { $dict[$simp] = New-Object System.Collections.ArrayList }
  $isProper = $pyRaw -cmatch '^[A-Z]'
  [void]$dict[$simp].Add(@($py, (($defs | Select-Object -First 3) -join '; '), $isProper))
}
$sb = New-Object System.Text.StringBuilder
[void]$sb.Append('{')
$first = $true
foreach ($k in $dict.Keys) {
  $list = New-Object System.Collections.ArrayList
  foreach ($it in $dict[$k]) { if (-not $it[2] -and $list.Count -lt 3) { [void]$list.Add($it) } }
  if ($list.Count -eq 0) { foreach ($it in $dict[$k]) { if ($list.Count -lt 3) { [void]$list.Add($it) } } }
  $parts = New-Object System.Collections.ArrayList
  foreach ($it in $list) { [void]$parts.Add("[$(J $it[0]),$(J $it[1])]") }
  if (-not $first) { [void]$sb.Append(',') }
  $first = $false
  [void]$sb.Append("$(J $k):[")
  [void]$sb.Append(($parts -join ','))
  [void]$sb.Append(']')
}
[void]$sb.Append('}')
[IO.File]::WriteAllText((Join-Path $Out 'dict.json'), $sb.ToString(), $utf8)
Write-Host "Wörterbuch-Zeichen: $($dict.Count)"

# ---------- Make Me a Hanzi: Zerlegung / Radikal ----------
$mmh = @{}
foreach ($line in [IO.File]::ReadLines((Join-Path $Src 'mmh-dictionary.txt'), [Text.Encoding]::UTF8)) {
  $m = [regex]::Match($line, '^\{"character":"(.)"')
  if (-not $m.Success) { continue }
  $c = $m.Groups[1].Value
  if ($charLevel.ContainsKey($c)) { $mmh[$c] = $line | ConvertFrom-Json }
}

# ---------- Strichdaten + Zeicheninfo ----------
$sbC = New-Object System.Text.StringBuilder
[void]$sbC.Append('{')
$sbS = @{ 1 = (New-Object System.Text.StringBuilder); 2 = (New-Object System.Text.StringBuilder); 3 = (New-Object System.Text.StringBuilder) }
foreach ($l in 1..3) { [void]$sbS[$l].Append('{') }
$firstC = $true; $firstS = @{ 1 = $true; 2 = $true; 3 = $true }
$missing = @()
foreach ($c in $charOrder) {
  $lvl = $charLevel[$c]
  $hwFile = Join-Path $Src "hwd\$c.json"
  $strokes = 0
  if (Test-Path -LiteralPath $hwFile) {
    $raw = [IO.File]::ReadAllText($hwFile, [Text.Encoding]::UTF8).Trim()
    $strokes = ([regex]::Matches(($raw -split '"medians"')[0], '"M ')).Count
    if (-not $firstS[$lvl]) { [void]$sbS[$lvl].Append(',') }
    $firstS[$lvl] = $false
    [void]$sbS[$lvl].Append("$(J $c):$raw")
  } else { $missing += $c }
  $e = $mmh[$c]
  $rad = ''; $dec = ''; $hint = ''; $ety = ''
  if ($e) { $rad = $e.radical; $dec = $e.decomposition; if ($e.etymology) { $ety = $e.etymology.type; $hint = $e.etymology.hint } }
  if (-not $firstC) { [void]$sbC.Append(',') }
  $firstC = $false
  [void]$sbC.Append("$(J $c):{""l"":$lvl,""s"":$strokes,""r"":$(J $rad),""d"":$(J $dec),""et"":$(J $ety),""hi"":$(J $hint)}")
}
[void]$sbC.Append('}')
[IO.File]::WriteAllText((Join-Path $Out 'chars.json'), $sbC.ToString(), $utf8)
foreach ($l in 1..3) { [void]$sbS[$l].Append('}'); [IO.File]::WriteAllText((Join-Path $Out "strokes\level-$l.json"), $sbS[$l].ToString(), $utf8) }
Write-Host "Ohne Strichdaten: $($missing -join ' ')"
Write-Host 'Fertig.'
