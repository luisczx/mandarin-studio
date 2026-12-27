# Packt echte Sprachaufnahmen aus hugolpz/audio-cmn (CC BY-SA 4.0; Sprecher Yue Tan, Chen Wang) nach data/audio/v1.
# Wörter: Yue Tan. Silben: Yue Tan über Zeichen mit nur einer Lesung, sonst Chen Wang.
# Nicht verwendet: Silbendateien mit Ton 5 (laut Quelle Kopien von Ton 1) und Einzelzeichen mit mehreren Lesungen.
param([Parameter(Mandatory)][string]$Cache, [string]$App)
$ErrorActionPreference = 'Stop'
if (-not $App) { $App = Split-Path -Parent $PSScriptRoot }
$commit = '3b48e380c5eb5d23c1d3d815d52c182a812c81c8'
$chunk = 96
# Ergebnis der Tonmessung (tools/tone-check.js)
$choice = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'audio-choice.json')) | ConvertFrom-Json; $skipWord = @($choice.words)

Add-Type -ReferencedAssemblies System.Net.Http -TypeDefinition @'
using System; using System.IO; using System.Linq; using System.Net; using System.Net.Http; using System.Text; using System.Text.RegularExpressions; using System.Threading; using System.Threading.Tasks;
public static class AudioPack {
  const string V = "aeiou\u00fcv\u0101\u00e1\u01ce\u00e0\u0113\u00e9\u011b\u00e8\u012b\u00ed\u01d0\u00ec\u014d\u00f3\u01d2\u00f2\u016b\u00fa\u01d4\u00f9\u01d6\u01d8\u01da\u01dc";
  static readonly Regex Syl = new Regex("(?:[bpmfdtnlgkhjqxrzcsyw]|zh|ch|sh)?(?:[" + V + "]+)(?:ng(?![" + V + "])|n(?![" + V + "])|r(?![" + V + "]))?|r$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
  public static string[] Syllables(string p) {
    return Regex.Replace(p, "[\u00b7\\s-]+", "'").Split('\'').SelectMany(x => Syl.Matches(x).Cast<Match>().Select(m => m.Value)).ToArray();
  }
  public static string Key(string s) {
    int t = 5; var b = new StringBuilder();
    foreach (char c in s.Normalize(NormalizationForm.FormD).ToLowerInvariant()) {
      if (c == '\u0304') t = 1; else if (c == '\u0301') t = 2; else if (c == '\u030c') t = 3; else if (c == '\u0300') t = 4;
      else if (c == '\u0308') b[b.Length - 1] = 'v'; else if (c >= 'a' && c <= 'z') b.Append(c);
    }
    return b.ToString() + t;
  }
  public static string[] Download(string root, string dir, string[] paths, int parallel) {
    ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12; ServicePointManager.DefaultConnectionLimit = parallel;
    var bad = new System.Collections.Concurrent.ConcurrentBag<string>(); int next = -1;
    using (var c = new HttpClient { Timeout = TimeSpan.FromSeconds(30) }) {
      Task.WaitAll(Enumerable.Range(0, parallel).Select(_ => Task.Run(async () => {
        while (true) {
          int i = Interlocked.Increment(ref next); if (i >= paths.Length) return;
          string file = Path.Combine(dir, paths[i].Replace('/', '\\')); if (File.Exists(file)) continue;
          for (int n = 0; ; n++) {
            try {
              byte[] d = await c.GetByteArrayAsync(root + string.Join("/", paths[i].Split('/').Select(Uri.EscapeDataString)));
              if (d.Length < 500) throw new Exception("zu kurz");
              File.WriteAllBytes(file + ".part", d); File.Move(file + ".part", file); break;
            } catch (Exception) { if (n >= 5) { bad.Add(paths[i]); break; } }
            await Task.Delay(700 * (n + 1));
          }
        }
      })).ToArray());
    }
    return bad.ToArray();
  }
}
'@

foreach ($p in @(@('list-hsk', '24k-abr', 'hsk'), @('list-syl', '64k', 'syllabs'))) {
  $lf = Join-Path $Cache "$($p[0]).json"; if (Test-Path $lf) { continue }
  [Net.ServicePointManager]::SecurityProtocol = 'Tls12'; $url = "https://api.github.com/repos/hugolpz/audio-cmn/git/trees/$commit"
  foreach ($d in $p[1], $p[2]) { $url = ((Invoke-RestMethod $url).tree | Where-Object path -eq $d).url }
  $n = @((Invoke-RestMethod $url).tree | ForEach-Object { $_.path -replace '^cmn-|\.mp3$' })
  [IO.File]::WriteAllText($lf, (ConvertTo-Json $n -Compress))
}
$hsk = New-Object 'Collections.Generic.HashSet[string]'; [IO.File]::ReadAllText("$Cache\list-hsk.json") | ConvertFrom-Json | ForEach-Object { $_ } | ForEach-Object { [void]$hsk.Add($_) }
$wang = New-Object 'Collections.Generic.HashSet[string]'; [IO.File]::ReadAllText("$Cache\list-syl.json") | ConvertFrom-Json | ForEach-Object { $_ } | ForEach-Object { [void]$wang.Add($_) }

$low = [IO.File]::ReadAllText("$App\data\words.json") | ConvertFrom-Json
$high = [IO.File]::ReadAllText("$App\data\words-high.json") | ConvertFrom-Json
$need = New-Object 'Collections.Generic.SortedSet[string]' ([StringComparer]::Ordinal); $files = [ordered]@{}; $rank = @{}; $stat = @()
foreach ($l in 1..7) {
  $ws = if ($l -le 3) { $low.levels."$l" } else { $high.levels."$l" }
  $i = 0; $hit = 0; $multi = 0
  foreach ($w in $ws) {
    foreach ($s in [AudioPack]::Syllables($w.p)) { $k = [AudioPack]::Key($s); if ($k -notmatch '5$') { [void]$need.Add($k) } }
    if ($w.h.Length -eq 1) {
      if (-not $rank.ContainsKey($w.h)) { $rank[$w.h] = $l }
      # alle vier Töne für den Vergleich in der Tonübung
      if ($l -eq 1) { $b = [AudioPack]::Key($w.p) -replace '\d$'; foreach ($t in 1..4) { [void]$need.Add("$b$t") } }
    } else {
      $multi++
      if ($hsk.Contains($w.h) -and $skipWord -notcontains $w.h) { $hit++; $sh = 'w{0}-{1}' -f $l, [Math]::Floor($i / $chunk); if (-not $files.Contains($sh)) { $files[$sh] = [ordered]@{} }; $files[$sh][$w.h] = "24k-abr/hsk/cmn-$($w.h).mp3" }
    }
    $i++
  }
  $stat += "HSK ${l}: $hit von $multi mehrsilbigen Wörtern"
}

# Silbe -> Zeichen mit genau einer Lesung (häufige zuerst)
$dict = [IO.File]::ReadAllText("$App\data\dict.json") | ConvertFrom-Json
$tan = @{}
foreach ($c in ($hsk | Where-Object { $_.Length -eq 1 } | Sort-Object { if ($rank.ContainsKey($_)) { $rank[$_] } else { 9 } }, { [int][char]$_ })) {
  $r = $dict.$c; if (-not $r) { continue }
  $ks = @($r | ForEach-Object { [AudioPack]::Key($_[0]) } | Select-Object -Unique)
  if ($ks.Count -eq 1 -and -not $tan.ContainsKey($ks[0])) { $tan[$ks[0]] = $c }
}
$neutral = [ordered]@{ a5 = '啊'; ba5 = '吧'; de5 = '的'; la5 = '啦'; ma5 = '吗'; men5 = '们'; ne5 = '呢'; wa5 = '哇' }
$from = [ordered]@{}; $none = @(); $nTan = 0
foreach ($k in $need) {
  $src = $null; $o = $choice.syl.$k
  if ($o -and $o -ne 'W') { $src = "64k/hsk/cmn-$o.mp3"; $from[$k] = $o; $nTan++ }
  elseif (-not $o -and $tan.ContainsKey($k)) { $src = "64k/hsk/cmn-$($tan[$k]).mp3"; $from[$k] = $tan[$k]; $nTan++ }
  else { $wk = if ($k -eq 'ju4') { 'jv4' } else { $k }; if ($wang.Contains($wk)) { $src = "64k/syllabs/cmn-$wk.mp3"; $from[$k] = 'W' } }
  if (-not $src) { $none += $k; continue }
  $sh = "s-$($k[0])"; if (-not $files.Contains($sh)) { $files[$sh] = [ordered]@{} }; $files[$sh][$k] = $src
}
foreach ($k in $neutral.Keys) { $sh = "s-$($k[0])"; if (-not $files.Contains($sh)) { $files[$sh] = [ordered]@{} }; $files[$sh][$k] = "64k/hsk/cmn-$($neutral[$k]).mp3"; $from[$k] = $neutral[$k] }

$paths = @($files.Values | ForEach-Object { $_.Values } | Select-Object -Unique)
foreach ($d in '24k-abr\hsk', '64k\hsk', '64k\syllabs') { New-Item -ItemType Directory -Force "$Cache\src\$d" | Out-Null }
$bad = [AudioPack]::Download("https://raw.githubusercontent.com/hugolpz/audio-cmn/$commit/", "$Cache\src", $paths, 24)
if ($bad.Count) { "NICHT GELADEN: $($bad.Count) – Skript erneut starten: $(($bad | Select-Object -First 5) -join ', ')"; exit 1 }

$out = "$App\data\audio\v1"; New-Item -ItemType Directory -Force $out | Out-Null
$shards = @($files.Keys); $syl = @(); $words = @(); $total = 0
for ($n = 0; $n -lt $shards.Count; $n++) {
  $ms = New-Object IO.MemoryStream
  foreach ($e in $files[$shards[$n]].GetEnumerator()) {
    $b = [IO.File]::ReadAllBytes("$Cache\src\$($e.Value)"); $entry = "`"$($e.Key)`":[$n,$($ms.Length),$($b.Length)]"
    if ($shards[$n][0] -eq 's') { $syl += $entry } else { $words += $entry }
    $ms.Write($b, 0, $b.Length)
  }
  [IO.File]::WriteAllBytes("$out\$($shards[$n]).bin", $ms.ToArray()); $total += $ms.Length
}
$json = '{"bytes":' + $total + ',"shards":["' + ($shards -join '","') + '"],"soft":["' + ($choice.soft -join '","') + '"],"syl":{' + ($syl -join ',') + '},"words":{' + ($words -join ',') + '}}'
[IO.File]::WriteAllText("$out\index.json", $json)
[IO.File]::WriteAllText("$Cache\from.json", (ConvertTo-Json $from -Compress))
$stat
"Silben: $($from.Count), davon Yue Tan $($nTan + $neutral.Count); ohne Aufnahme: $($none -join ' ')"
"{0} Pakete, {1:N1} MB, Index {2:N0} KB, größtes Paket {3:N0} KB" -f $shards.Count, ($total / 1MB), ($json.Length / 1KB), ((Get-ChildItem "$out\*.bin" | Measure-Object Length -Maximum).Maximum / 1KB)
