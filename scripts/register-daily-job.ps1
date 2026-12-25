# Registers a Windows Scheduled Task that runs the Jeddah Deals pipeline
# automatically twice every day (04:00 AM & 12:00 PM local time) with zero human intervention.
# Usage: npm run schedule

$projectDir = Split-Path -Parent $PSScriptRoot
$nodeExe = (Get-Command node).Source
$scriptPath = Join-Path $projectDir "pipeline\run-daily.mjs"

$action = New-ScheduledTaskAction -Execute $nodeExe -Argument "`"$scriptPath`"" -WorkingDirectory $projectDir
$triggerMorning = New-ScheduledTaskTrigger -Daily -At 4:00am
$triggerMidday  = New-ScheduledTaskTrigger -Daily -At 12:00pm
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries

$taskName = "JeddahDeals_DailyPipeline"
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger @($triggerMorning, $triggerMidday) -Settings $settings -Description "Autonomous daily Jeddah food & service offers ingestion and multimodal AI extraction." -Force

Write-Host "Registered Windows Scheduled Task '$taskName' -> runs daily at 04:00 AM and 12:00 PM." -ForegroundColor Green
Write-Host "Verify anytime with: Get-ScheduledTask -TaskName $taskName"
