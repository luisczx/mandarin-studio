# Baut die Daten für HSK 4–6 und 7–9 (intern Stufe 7).
# Die Dateien für HSK 1–3 bleiben unberührt, damit Lektionsnummern und gespeicherter Lernstand gültig bleiben.
# Aufruf: powershell -ExecutionPolicy Bypass -File tools\build-levels-high.ps1 -Src <Ordner>
# Erwartet im Src-Ordner: hsk-n4.json … hsk-n7.json, mmh-dictionary.txt, hwd\<Zeichen>.json
param([Parameter(Mandatory=$true)][string]$Src)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Out = Join-Path $Root 'data'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$bad = '^(surname|old variant|variant of|used in|abbr\. for|erhua variant|Japanese variant|see |\(archaic\)|archaic|\(Tw\)|\(old\)|\(dialect\)|CL:)'
$vowelStart = '^[aoeāáǎàēéěèōóǒò]'
$T1 = '[āēīōūǖáéíóúǘǎěǐǒǔǚ]'; $T4 = '[àèìòùǜ]'

function J([string]$s) { '"' + $s.Replace('\', '\\').Replace('"', '\"').Replace("`n", ' ').Replace("`t", ' ') + '"' }

# Silben verbinden, Apostroph vor Vokal, Tonsandhi für 一 und 不
function Join-Py([string]$h, [string]$spaced) {
  $syl = @($spaced.Replace('u:', [string][char]0xFC).Replace([string][char]0x02D9, '').Trim() -split '\s+')
  if ($syl.Count -eq $h.Length) {
    for ($k = 0; $k -lt $syl.Count - 1; $k++) {
      $n = $syl[$k + 1]; $c = $h[$k]
      if ($c -eq [char]0x4E0D -and $n -match $T4) { $syl[$k] = 'bú' }
      if ($c -eq [char]0x4E00 -and ($k -eq 0 -or $h[$k - 1] -ne [char]0x7B2C)) { if ($n -match $T4) { $syl[$k] = 'yí' } elseif ($n -match $T1) { $syl[$k] = 'yì' } }
    }
  }
  $r = ''
  for ($k = 0; $k -lt $syl.Count; $k++) { if ($k -gt 0 -and $syl[$k] -match $vowelStart) { $r += "'" }; $r += $syl[$k] }
  return $r
}

$cur = @{}
foreach ($lvl in 4..7) {
  $f = Join-Path $PSScriptRoot "curated\level-$lvl.txt"
  if (-not (Test-Path $f)) { continue }
  foreach ($line in [IO.File]::ReadAllLines($f, [Text.Encoding]::UTF8)) {
    if (-not $line -or $line[0] -eq '#') { continue }
    $i = $line.IndexOf('='); $key = $line.Substring(0, $i); $py = ''
    $a = $key.IndexOf('@'); if ($a -ge 0) { $py = $key.Substring($a + 1).Replace([string][char]0x2019, "'"); $key = $key.Substring(0, $a) }
    $cur["$lvl|$key"] = @($py, $line.Substring($i + 1))
  }
}

$known = @{}
foreach ($m in [regex]::Matches([IO.File]::ReadAllText((Join-Path $Out 'chars.json'), [Text.Encoding]::UTF8), '"(.)":\{"l":')) { $known[$m.Groups[1].Value] = 1 }

$sb = New-Object Text.StringBuilder; [void]$sb.Append('{"levels":{')
$order = New-Object 'System.Collections.Generic.List[string]'; $charLevel = @{}; $used = @{}; $ambig = @()
foreach ($lvl in 4..7) {
  $words = [IO.File]::ReadAllText((Join-Path $Src "hsk-n$lvl.json"), [Text.Encoding]::UTF8) | ConvertFrom-Json
  $idx = 0; $words = $words | ForEach-Object { $_ | Add-Member idx ($script:idx++) -PassThru } | Sort-Object @{ e = { [int]$_.frequency } }, idx
  if ($lvl -gt 4) { [void]$sb.Append(',') }
  [void]$sb.Append("""$lvl"":["); $first = $true; $miss = @()
  foreach ($w in $words) {
    $h = $w.simplified
    # Lesart mit den meisten brauchbaren Bedeutungen
    $by = [ordered]@{}
    foreach ($fm in $w.forms) {
      $p = $fm.transcriptions.pinyin
      if ($p -cmatch '^[A-Z]' -and $w.forms.Count -gt 1) { continue }
      if (-not $by.Contains($p)) { $by[$p] = New-Object System.Collections.ArrayList }
      foreach ($mm in $fm.meanings) { if ($mm -notmatch $bad) { [void]$by[$p].Add($mm) } }
    }
    if ($by.Count -eq 0) { $by[$w.forms[0].transcriptions.pinyin] = @($w.forms[0].meanings) }
    $best = $null; foreach ($p in $by.Keys) { if ($null -eq $best -or $by[$p].Count -gt $by[$best].Count) { $best = $p } }
    $k = "$lvl|$h"
    if ($cur.ContainsKey($k) -and $cur[$k][0]) { foreach ($p in $by.Keys) { if ((Join-Py $h $p) -ceq $cur[$k][0]) { $best = $p } } }
    $py = Join-Py $h $best
    $en = @($by[$best]); if ($en.Count -eq 0) { $en = @($w.forms[0].meanings) }
    $en = ($en | Select-Object -First 3) -join '; '
    $de = ''; $c = 0; $k = "$lvl|$h"
    if ($cur.ContainsKey($k)) { $used[$k] = 1; if ($cur[$k][0]) { $py = $cur[$k][0] }; $de = $cur[$k][1]; if ($de) { $c = 1 } }
    else { $miss += $h; if ($by.Count -gt 1) { $ambig += "$h($py)" } }
    if (-not $first) { [void]$sb.Append(',') }; $first = $false
    [void]$sb.Append("{""h"":$(J $h),""p"":$(J $py),""de"":$(J $de),""en"":$(J $en),""n"":"""",""c"":$c}")
    foreach ($ch in $h.ToCharArray()) { $s = [string]$ch; if (-not $known[$s]) { $known[$s] = 1; $charLevel[$s] = $lvl; $order.Add($s) } }
  }
  [void]$sb.Append(']')
  "Stufe $lvl : $($words.Count) Wörter, ohne Deutsch: $($miss.Count) $(if ($miss.Count -lt 60) { $miss -join ' ' })"
}
[void]$sb.Append('}}')
[IO.File]::WriteAllText((Join-Path $Out 'words-high.json'), $sb.ToString(), $utf8)
"Kuratiert, aber nicht in der Liste: $(($cur.Keys | Where-Object { -not $used[$_] }) -join ' ')"
"Mehrdeutig ohne Kuratierung ($($ambig.Count)): $($ambig -join ' ')"

$mmh = @{}
foreach ($line in [IO.File]::ReadLines((Join-Path $Src 'mmh-dictionary.txt'), [Text.Encoding]::UTF8)) {
  $c = $line.Substring(14, 1); if ($charLevel[$c]) { $mmh[$c] = $line | ConvertFrom-Json }
}
$sbC = New-Object Text.StringBuilder; [void]$sbC.Append('{'); $sbS = @{}; $firstC = $true; $missing = @()
foreach ($l in 4..7) { $sbS[$l] = New-Object Text.StringBuilder; [void]$sbS[$l].Append('{') }
foreach ($c in $order) {
  $lvl = $charLevel[$c]; $f = Join-Path $Src "hwd\$c.json"; $n = 0
  if ([IO.File]::Exists($f)) {
    $raw = [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8).Trim(); $n = ([regex]::Matches(($raw -split '"medians"')[0], '"M ')).Count
    if ($sbS[$lvl].Length -gt 1) { [void]$sbS[$lvl].Append(',') }
    [void]$sbS[$lvl].Append("$(J $c):$raw")
  } else { $missing += $c }
  $e = $mmh[$c]; $rad = ''; $dec = ''; $hint = ''; $ety = ''
  if ($e) { $rad = "$($e.radical)"; $dec = "$($e.decomposition)"; if ($e.etymology) { $ety = "$($e.etymology.type)"; $hint = "$($e.etymology.hint)" } }
  if (-not $firstC) { [void]$sbC.Append(',') }; $firstC = $false
  [void]$sbC.Append("$(J $c):{""l"":$lvl,""s"":$n,""r"":$(J $rad),""d"":$(J $dec),""et"":$(J $ety),""hi"":$(J $hint)}")
}
[void]$sbC.Append('}')
[IO.File]::WriteAllText((Join-Path $Out 'chars-high.json'), $sbC.ToString(), $utf8)
foreach ($l in 4..7) { [void]$sbS[$l].Append('}'); [IO.File]::WriteAllText((Join-Path $Out "strokes\level-$l.json"), $sbS[$l].ToString(), $utf8) }
"Neue Zeichen: $($order.Count), ohne Strichdaten: $($missing -join ' ')"
