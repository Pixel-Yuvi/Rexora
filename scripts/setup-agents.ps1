<#
.SYNOPSIS
  Registers Rexora and reference-downloads skills/plugins globally for Antigravity 2.0,
  Claude Code, Codex, Cursor, and generic .agents-compatible tools on Windows.
#>
[CmdletBinding()]
param(
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$homeDir = (Resolve-Path $env:USERPROFILE).Path
$skillsManifestPath = Join-Path $repoRoot '.agents\skills.json'
$pluginsManifestPath = Join-Path $repoRoot '.agents\plugins.json'

function ConvertTo-AntigravityPath {
  param([string]$AbsPath)
  $normAbs = $AbsPath.Replace('\', '/')
  $normHome = $homeDir.Replace('\', '/').TrimEnd('/')
  if ($normAbs.StartsWith($normHome + '/', [System.StringComparison]::OrdinalIgnoreCase)) {
    return '~/' + $normAbs.Substring($normHome.Length + 1)
  }
  # Fallback for Windows repos outside $HOME: maintain a stable junction inside ~/.agents/rexora-repo
  $junctionDir = Join-Path $homeDir '.agents\rexora-repo'
  if (-not (Test-Path $junctionDir)) {
    if (-not $DryRun) {
      New-Item -ItemType Directory -Path (Split-Path $junctionDir -Parent) -Force | Out-Null
      New-Item -ItemType Junction -Path $junctionDir -Target $repoRoot | Out-Null
    }
  }
  $rel = $normAbs.Substring($repoRoot.Replace('\', '/').TrimEnd('/').Length).TrimStart('/')
  return '~/.agents/rexora-repo/' + $rel
}

function Merge-JsonManifest {
  param(
    [string]$TargetPath,
    [array]$NewEntries
  )
  $existing = @{ entries = @() }
  if (Test-Path $TargetPath) {
    $raw = Get-Content -LiteralPath $TargetPath -Raw
    if ($raw.Trim()) {
      $parsed = $raw | ConvertFrom-Json
      if ($parsed.entries) { $existing.entries = @($parsed.entries) }
      if ($parsed.inherits) { $existing.inherits = @($parsed.inherits) }
    }
  }

  $byKey = @{}
  foreach ($e in $existing.entries) {
    $key = "$($e.path)|$($e.include_only -join ',')|$($e.exclude -join ',')"
    $byKey[$key] = $e
  }
  foreach ($e in $NewEntries) {
    $key = "$($e.path)|$($e.include_only -join ',')|$($e.exclude -join ',')"
    if (-not $byKey.ContainsKey($key)) {
      $existing.entries += $e
      $byKey[$key] = $e
    }
  }

  if ($DryRun) {
    Write-Host "[DryRun] Would write $TargetPath"
    return
  }
  New-Item -ItemType Directory -Path (Split-Path $TargetPath -Parent) -Force | Out-Null
  $existing | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $TargetPath -Encoding UTF8
  Write-Host "Updated $TargetPath"
}

$skillDirs = New-Object System.Collections.Generic.List[string]
$agySkillEntries = @()

$workspaceSkillsDir = Join-Path $repoRoot '.agents\skills'
if (Test-Path $workspaceSkillsDir) {
  $skillDirs.Add($workspaceSkillsDir)
  $agySkillEntries += [pscustomobject]@{ path = (ConvertTo-AntigravityPath $workspaceSkillsDir) }
}

if (Test-Path $skillsManifestPath) {
  $manifest = Get-Content -LiteralPath $skillsManifestPath -Raw | ConvertFrom-Json
  foreach ($entry in $manifest.entries) {
    $abs = Join-Path $repoRoot ($entry.path -replace '/', '\')
    if (Test-Path $abs) {
      $skillDirs.Add($abs)
      $obj = [ordered]@{ path = (ConvertTo-AntigravityPath $abs) }
      if ($entry.include_only) { $obj.include_only = @($entry.include_only) }
      if ($entry.exclude) { $obj.exclude = @($entry.exclude) }
      $agySkillEntries += [pscustomobject]$obj
    }
  }
}

$agyPluginEntries = @()
if (Test-Path $pluginsManifestPath) {
  $pManifest = Get-Content -LiteralPath $pluginsManifestPath -Raw | ConvertFrom-Json
  foreach ($entry in $pManifest.entries) {
    $abs = Join-Path $repoRoot ($entry.path -replace '/', '\')
    if (Test-Path $abs) {
      $obj = [ordered]@{ path = (ConvertTo-AntigravityPath $abs) }
      if ($entry.include_only) { $obj.include_only = @($entry.include_only) }
      if ($entry.exclude) { $obj.exclude = @($entry.exclude) }
      $agyPluginEntries += [pscustomobject]$obj
    }
  }
}

# 1. Antigravity 2.0 global configuration
$geminiConfigDir = Join-Path $homeDir '.gemini\config'
Merge-JsonManifest -TargetPath (Join-Path $geminiConfigDir 'skills.json') -NewEntries $agySkillEntries
Merge-JsonManifest -TargetPath (Join-Path $geminiConfigDir 'plugins.json') -NewEntries $agyPluginEntries

# 2. Link skills via directory junctions for Claude Code, Codex, Cursor, and generic .agents
$agentTargets = @(
  (Join-Path $homeDir '.claude\skills'),
  (Join-Path $homeDir '.codex\skills'),
  (Join-Path $homeDir '.cursor\skills'),
  (Join-Path $homeDir '.agents\skills')
)

$linked = 0
$skipped = 0
foreach ($targetRoot in $agentTargets) {
  if (-not $DryRun) { New-Item -ItemType Directory -Path $targetRoot -Force | Out-Null }
  foreach ($srcRoot in $skillDirs) {
    Get-ChildItem -LiteralPath $srcRoot -Directory -ErrorAction SilentlyContinue | ForEach-Object {
      if (-not (Test-Path (Join-Path $_.FullName 'SKILL.md'))) { return }
      $linkPath = Join-Path $targetRoot $_.Name
      if (Test-Path $linkPath) {
        $skipped++
        return
      }
      if (-not $DryRun) {
        New-Item -ItemType Junction -Path $linkPath -Target $_.FullName | Out-Null
      }
      $linked++
    }
  }
}

Write-Host "Done. Linked $linked skill junctions across agent homes (skipped $skipped existing)."
