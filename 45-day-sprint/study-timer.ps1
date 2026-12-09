<#
.SYNOPSIS
    Phase timer for the 45-day sprint protocol: 30 min study, 15 min test, 5 min patch.

.DESCRIPTION
    Big-digit terminal countdown that walks the three phases of a sprint day,
    beeps at every transition, and optionally opens the day's test in the browser
    when the study phase ends.

    Space  pause / resume
    S      skip to the next phase
    Q      quit

.EXAMPLE
    .\study-timer.ps1 -Day 1
    The standard day: 30 / 15 / 5.

.EXAMPLE
    .\study-timer.ps1 -Day 1 -OpenTest
    Same, but launches day-01-test.html (via markserv if it is up) at the test phase.

.EXAMPLE
    .\study-timer.ps1 -Mock
    A Phase 3 long block: 130-minute mock, then 30 minutes of review.

.EXAMPLE
    .\study-timer.ps1 -Study 0.1 -Test 0.1 -Patch 0.1
    Dry run. Fractional minutes are allowed.

.EXAMPLE
    .\study-timer.ps1 -Help
    Usage summary. --help works too.
#>
[CmdletBinding()]
param(
  [int]    $Day      = 0,
  [double] $Study    = 30,
  [double] $Test     = 15,
  [double] $Patch    = 5,
  [switch] $Mock,
  [switch] $OpenTest,
  [string] $BaseUrl  = 'http://localhost:8642',
  [switch] $Help
)

$ESC = [char]27
function Ansi([string]$code) { "$ESC[$code" }

function Show-Usage {
  $b = Ansi '1m'; $d = Ansi '38;5;244m'; $r = Ansi '0m'
  Write-Host @"

${b}study-timer.ps1$r - phase timer for the sprint protocol.

${b}USAGE$r
  .\study-timer.ps1 [-Day <n>] [-Study <min>] [-Test <min>] [-Patch <min>]
                    [-Mock] [-OpenTest] [-BaseUrl <url>] [-Help]

${b}PARAMETERS$r
  -Day <n>        Day number. Sets the title and the test URL. Default 0 (no day).
  -Study <min>    Study phase length, minutes. Default 30. Fractions allowed.
  -Test <min>     Test phase length, minutes. Default 15.
  -Patch <min>    Patch phase length, minutes. Default 5.
                  A phase set to 0 is dropped from the plan.
  -Mock           Phase 3 long block instead: 130m mock exam, then 30m review.
  -OpenTest       Open day-<nn>-test.html when the study phase ends.
  -BaseUrl <url>  Where the test pages are served. Default http://localhost:8642
  -Help           Show this and exit. --help works too.

${b}KEYS$r
  space           pause / resume
  s               skip to the next phase
  q               quit

${b}EXAMPLES$r
  .\study-timer.ps1 -Day 1                             30 / 15 / 5
  .\study-timer.ps1 -Day 1 -OpenTest                   ...and launch the day's test
  .\study-timer.ps1 -Mock                              130m mock, then 30m review
  .\study-timer.ps1 -Study 0.1 -Test 0.1 -Patch 0.1    dry run

"@
  Write-Host "${d}Full help: Get-Help .\study-timer.ps1 -Full$r`n"
}

if ($Help) { Show-Usage; return }

# True console, or piped / redirected / non-interactive host? When there is no
# real console handle, the live display degrades to plain phase logging so the
# script still works from a scheduler or a pipeline.
$Interactive = $true
try { $null = [Console]::CursorTop; $null = [Console]::KeyAvailable } catch { $Interactive = $false }

function Set-Cursor([bool]$visible) {
  if (-not $Interactive) { return }
  try { [Console]::CursorVisible = $visible } catch { }
}

# --- 3x5 block font -------------------------------------------------------
$FONT = @{
  '0' = @('###','# #','# #','# #','###')
  '1' = @('  #','  #','  #','  #','  #')
  '2' = @('###','  #','###','#  ','###')
  '3' = @('###','  #','###','  #','###')
  '4' = @('# #','# #','###','  #','  #')
  '5' = @('###','#  ','###','  #','###')
  '6' = @('###','#  ','###','# #','###')
  '7' = @('###','  #','  #','  #','  #')
  '8' = @('###','# #','###','# #','###')
  '9' = @('###','# #','###','  #','###')
  ':' = @(' ','#',' ','#',' ')
}

function Get-BigDigits([string]$text) {
  $rows = @('', '', '', '', '')
  foreach ($ch in $text.ToCharArray()) {
    $glyph = $FONT["$ch"]
    if (-not $glyph) { continue }
    # Each font cell becomes two columns wide so the digits stay square-ish.
    # Blanks must widen too, or the columns skew.
    $block = ([char]0x2588).ToString() * 2
    for ($r = 0; $r -lt 5; $r++) {
      $line = ''
      foreach ($cell in $glyph[$r].ToCharArray()) {
        $line += if ($cell -eq '#') { $block } else { '  ' }
      }
      $rows[$r] += $line + '  '
    }
  }
  return $rows
}

function Format-Clock([int]$seconds) {
  $m = [math]::Floor($seconds / 60)
  $s = $seconds % 60
  return ('{0:00}:{1:00}' -f $m, $s)
}

# --- phase plan -----------------------------------------------------------
if ($Mock) {
  $phases = @(
    @{ Name = 'MOCK EXAM'; Minutes = 130; Color = '38;5;208'; Note = '65 questions. No notes. No pausing.' }
    @{ Name = 'REVIEW';    Minutes = 30;  Color = '38;5;78';  Note = 'Every miss: knowledge gap, or constraint misread?' }
  )
} else {
  $phases = @(
    @{ Name = 'STUDY';  Minutes = $Study; Color = '38;5;39';  Note = 'Read the doc. Unknowns go in the Parking Lot.' }
    @{ Name = 'TEST';   Minutes = $Test;  Color = '38;5;208'; Note = 'No notes. Submit, then read every explanation.' }
    @{ Name = 'PATCH';  Minutes = $Patch; Color = '38;5;78';  Note = 'Each miss: find the one line that would have prevented it.' }
  )
}
# @() matters: a filter that leaves one phase returns the bare hashtable, whose
# .Count is its key count, not 1 - and $phases[0] would be $null.
$phases = @($phases | Where-Object { $_.Minutes -gt 0 })

$dayLabel = if ($Day -gt 0) { 'Day {0:00}' -f $Day } else { 'Sprint' }
$testUrl  = if ($Day -gt 0) { "$BaseUrl/day-{0:00}-test.html" -f $Day } else { $null }

function Alert([string]$title) {
  try { foreach ($f in 880, 1175, 1568) { [Console]::Beep($f, 160) } } catch { }
  try { $Host.UI.RawUI.WindowTitle = "$title - $dayLabel" } catch { }
}

# --- the countdown --------------------------------------------------------
# The live frame is 5 digit rows + a spacer + the bar + the key legend.
$FrameHeight = 8

function Start-Phase($phase, [int]$index, [int]$total) {
  $totalSec = [int][math]::Round($phase.Minutes * 60)
  $color    = Ansi "$($phase.Color)m"
  $dim      = Ansi '38;5;244m'
  $reset    = Ansi '0m'
  $bold     = Ansi '1m'

  $header = '{0}  {1}/{2}  {3}' -f $dayLabel, $index, $total, $phase.Name
  Write-Host ''
  Write-Host ("$color$bold$header$reset")
  Write-Host ("$dim$($phase.Note)$reset")
  Write-Host ''

  if (-not $Interactive) {
    Start-Sleep -Seconds $totalSec
    return 'done'
  }

  # Reserve the frame's rows before anchoring to them. Emitting the blank rows
  # here lets the console take its one scroll now, so $top still points at the
  # frame once the view settles. The redraw below never emits a newline, so
  # nothing scrolls again and the frame cannot drift out from under us.
  for ($i = 0; $i -lt $FrameHeight; $i++) { Write-Host '' }
  $top = [math]::Max(0, [Console]::CursorTop - $FrameHeight)

  $width     = [math]::Min([Console]::WindowWidth - 2, 78)
  $barWidth  = $width - 8
  $clearEol  = Ansi '0K'
  $deadline  = (Get-Date).AddSeconds($totalSec)
  $paused    = $false
  $remaining = $totalSec   # so pausing inside the first tick resumes correctly
  $result    = $null

  while (-not $result) {
    while ([Console]::KeyAvailable) {
      $key = [Console]::ReadKey($true)
      switch ($key.Key) {
        'Spacebar' {
          $paused = -not $paused
          if (-not $paused) { $deadline = (Get-Date).AddSeconds($remaining) }
        }
        'S' { $result = 'skip' }
        'Q' { $result = 'quit' }
      }
    }
    if ($result) { break }

    if (-not $paused) { $remaining = [int][math]::Ceiling(($deadline - (Get-Date)).TotalSeconds) }
    if ($remaining -lt 0) { $remaining = 0 }

    $elapsed = $totalSec - $remaining
    $filled  = if ($totalSec -gt 0) { [int][math]::Floor($barWidth * $elapsed / $totalSec) } else { $barWidth }
    $urgent  = ($remaining -le 60 -and $remaining -gt 0)
    $tint    = if ($urgent) { Ansi '38;5;196m' } else { $color }

    $bar   = ([char]0x2588).ToString() * $filled + ([char]0x2591).ToString() * ($barWidth - $filled)
    $pct   = if ($totalSec -gt 0) { [int](100 * $elapsed / $totalSec) } else { 100 }
    $state = if ($paused) { '  [PAUSED]' } else { '' }

    $frame  = @(Get-BigDigits (Format-Clock $remaining) | ForEach-Object { "  $tint$_$reset" })
    $frame += ''
    $frame += ("  $tint$bar$reset {0,3}%$state" -f $pct)
    $frame += "  ${dim}space pause - s skip - q quit$reset"

    # One SetCursorPosition per row, -NoNewline throughout: no newline means no
    # scroll. ESC[K clears the rest of each row, which PadRight could not do
    # correctly because it counts the ANSI escapes as visible width.
    for ($i = 0; $i -lt $frame.Count; $i++) {
      [Console]::SetCursorPosition(0, $top + $i)
      Write-Host ($frame[$i] + $clearEol) -NoNewline
    }

    if ($remaining -le 0) { $result = 'done'; break }
    Start-Sleep -Milliseconds 250
  }

  # Park below the frame so the next phase's header cannot land on top of it.
  [Console]::SetCursorPosition(0, [math]::Min($top + $FrameHeight, [Console]::BufferHeight - 1))
  return $result
}

# --- run ------------------------------------------------------------------
try {
  Set-Cursor $false
  if ($Interactive) { Clear-Host }
  $plan = ($phases | ForEach-Object { '{0} {1}m' -f $_.Name, $_.Minutes }) -join '  ->  '
  Write-Host ("$(Ansi '1m')$dayLabel$(Ansi '0m')  $(Ansi '38;5;244m')$plan$(Ansi '0m')")

  for ($i = 0; $i -lt $phases.Count; $i++) {
    $phase  = $phases[$i]
    $result = Start-Phase $phase ($i + 1) $phases.Count

    if ($result -eq 'quit') {
      Write-Host "`n$(Ansi '38;5;244m')Stopped at $($phase.Name).$(Ansi '0m')`n"
      return
    }
    if ($result -eq 'done') { Alert "$($phase.Name) complete" }

    if ($OpenTest -and $testUrl -and $phase.Name -eq 'STUDY') {
      Write-Host "`n  Opening $testUrl"
      Start-Process $testUrl
    }
  }

  Write-Host "`n$(Ansi '38;5;78m')$(Ansi '1m')$dayLabel complete.$(Ansi '0m')"
  Write-Host "$(Ansi '38;5;244m')Log your score in 45-day-sprint\README.md, then stop.$(Ansi '0m')`n"
}
finally {
  Set-Cursor $true
  try { $Host.UI.RawUI.WindowTitle = 'Windows PowerShell' } catch { }
}
