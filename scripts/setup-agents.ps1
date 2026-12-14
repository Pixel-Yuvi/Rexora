<#
.SYNOPSIS
  Gives every compatible agent the same skills from one user-wide store.

.DESCRIPTION
  Older versions of this script created one junction per skill inside every
  agent home. That produced hundreds of links and several copies of each
  skill. The store is now consolidated once, and each agent home is one
  junction to it. The work is done by scripts/skills-consolidate.mjs so that
  Windows, macOS and Linux behave the same way.

.EXAMPLE
  ./scripts/setup-agents.ps1
  Show the plan. Nothing changes.

.EXAMPLE
  ./scripts/setup-agents.ps1 -Apply
  Consolidate the stores and refresh the junctions.
#>
[CmdletBinding()]
param(
  [switch]$Apply
)

$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$args = @((Join-Path $repoRoot 'scripts\skills-consolidate.mjs'))
if ($Apply) { $args += '--apply' }

& node @args
exit $LASTEXITCODE
