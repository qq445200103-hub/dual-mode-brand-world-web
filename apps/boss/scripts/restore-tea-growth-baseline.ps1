$ErrorActionPreference = "Stop"

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$baselineTag = "tea-growth-static-baseline-20260729"
$baselinePaths = @(
  "app/tea-growth",
  "components/tea-growth",
  "lib/health-checkin-store.ts",
  "lib/tea-growth-data.ts",
  "public/images/spring-tea-banner.png",
  "public/images/tea-seedling-sprout-v3.png"
)

git -C $projectRoot rev-parse --verify "$baselineTag^{commit}" | Out-Null
if ($LASTEXITCODE -ne 0) {
  throw "找不到茶苗静态基线：$baselineTag"
}

git -C $projectRoot restore --source $baselineTag -- $baselinePaths
if ($LASTEXITCODE -ne 0) {
  throw "恢复茶苗静态基线失败"
}

Write-Host "已恢复到茶苗静态基线：$baselineTag"
