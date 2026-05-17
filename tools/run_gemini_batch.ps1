$Node = 'C:\Users\StarL\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
$Helper = 'D:\work\竞品分析\tools\cdp_helper.mjs'
$PromptDir = 'D:\work\竞品分析\gemini_reports\prompts'
$OutDir = 'D:\work\竞品分析\gemini_reports'

for ($i = 2; $i -le 18; $i++) {
  $n = '{0:D2}' -f $i
  $prompt = Join-Path $PromptDir "$n.txt"
  $out = Join-Path $OutDir "raw_$n.json"
  if (Test-Path $out) {
    Write-Host "skip $n"
    continue
  }
  Write-Host "running $n"
  & $Node $Helper gemini-prompt $prompt $out
  if ($LASTEXITCODE -ne 0) {
    Write-Host "failed $n"
    exit $LASTEXITCODE
  }
}
