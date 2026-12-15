<#
.SYNOPSIS
    Prueft, ob Windows Sandbox auf diesem PC moeglich ist.
.DESCRIPTION
    Liest nur aus, aendert nichts. Fuer die Abfrage des Feature-Status
    sind Administratorrechte noetig; ohne Adminrechte wird dieser Punkt
    uebersprungen.
    Aufruf:  powershell -ExecutionPolicy Bypass -File .\Check-SandboxSupport.ps1
#>

$ergebnisse = @()
function Add-Check($Name, $Status, $Detail) {
    # Status: OK, FEHLER, WARNUNG, INFO
    $script:ergebnisse += [pscustomobject]@{ Pruefung = $Name; Status = $Status; Detail = $Detail }
}

$os  = Get-CimInstance Win32_OperatingSystem
$cs  = Get-CimInstance Win32_ComputerSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1

# 1. Edition
$edition = $os.Caption
if ($edition -match 'Pro|Enterprise|Education') {
    Add-Check 'Windows-Edition' 'OK' $edition
} else {
    Add-Check 'Windows-Edition' 'FEHLER' "$edition (Home wird nicht unterstuetzt)"
}

# 2. Build
$build = [int]$os.BuildNumber
if ($build -ge 18362) { Add-Check 'Windows-Build' 'OK' $build }
else { Add-Check 'Windows-Build' 'FEHLER' "$build (mindestens 18362 / Version 1903 noetig)" }

# 3. 64-Bit
if ([Environment]::Is64BitOperatingSystem) { Add-Check '64-Bit-System' 'OK' $os.OSArchitecture }
else { Add-Check '64-Bit-System' 'FEHLER' $os.OSArchitecture }

# 4. Virtualisierung
if ($cs.HypervisorPresent) {
    Add-Check 'Virtualisierung' 'OK' 'Hypervisor laeuft bereits'
} elseif ($cpu.VirtualizationFirmwareEnabled) {
    Add-Check 'Virtualisierung' 'OK' 'Im BIOS/UEFI aktiviert'
} else {
    Add-Check 'Virtualisierung' 'FEHLER' 'Im BIOS/UEFI deaktiviert (Intel VT-x / AMD SVM einschalten)'
}
if ($cs.Model -match 'Virtual|VMware|VirtualBox|KVM') {
    Add-Check 'Virtuelle Maschine' 'WARNUNG' "$($cs.Model): Nested Virtualization am Host noetig"
}

# 5. RAM
$ramGB = [math]::Round($cs.TotalPhysicalMemory / 1GB, 1)
if ($ramGB -ge 8)     { Add-Check 'Arbeitsspeicher' 'OK' "$ramGB GB" }
elseif ($ramGB -ge 4) { Add-Check 'Arbeitsspeicher' 'WARNUNG' "$ramGB GB (laeuft, 8 GB empfohlen)" }
else                  { Add-Check 'Arbeitsspeicher' 'FEHLER' "$ramGB GB (mindestens 4 GB)" }

# 6. CPU-Kerne
$kerne = $cs.NumberOfLogicalProcessors
if ($kerne -ge 2) { Add-Check 'CPU-Kerne' 'OK' "$kerne logische Kerne" }
else { Add-Check 'CPU-Kerne' 'FEHLER' "$kerne (mindestens 2)" }

# 7. Freier Speicher auf C:
$frei = [math]::Round((Get-PSDrive C).Free / 1GB, 1)
if ($frei -ge 1) { Add-Check 'Freier Speicher C:' 'OK' "$frei GB" }
else { Add-Check 'Freier Speicher C:' 'FEHLER' "$frei GB (mindestens 1 GB)" }

# 8. Feature-Status (nur als Admin)
$istAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
            ).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
$featureAn = $false
if ($istAdmin) {
    try {
        $f = Get-WindowsOptionalFeature -Online -FeatureName Containers-DisposableClientVM -ErrorAction Stop
        if ($f.State -eq 'Enabled') { $featureAn = $true; Add-Check 'Sandbox-Feature' 'OK' 'Aktiviert' }
        else { Add-Check 'Sandbox-Feature' 'INFO' "$($f.State) - kann aktiviert werden (siehe unten)" }
    } catch {
        Add-Check 'Sandbox-Feature' 'FEHLER' 'Feature nicht vorhanden (Edition unterstuetzt es nicht?)'
    }
} else {
    if (Test-Path "$env:windir\System32\WindowsSandbox.exe") {
        $featureAn = $true; Add-Check 'Sandbox-Feature' 'OK' 'WindowsSandbox.exe gefunden'
    } else {
        Add-Check 'Sandbox-Feature' 'INFO' 'Nicht gefunden - fuer genaue Pruefung als Administrator starten'
    }
}

# Ausgabe
Write-Host ''
Write-Host '=== Windows Sandbox - Systempruefung ===' -ForegroundColor Cyan
Write-Host "PC: $env:COMPUTERNAME"
Write-Host ''
$farben = @{ OK = 'Green'; FEHLER = 'Red'; WARNUNG = 'Yellow'; INFO = 'Gray' }
foreach ($e in $ergebnisse) {
    Write-Host ('[{0,-7}] ' -f $e.Status) -ForegroundColor $farben[$e.Status] -NoNewline
    Write-Host ('{0,-20} {1}' -f $e.Pruefung, $e.Detail)
}

$fehler = @($ergebnisse | Where-Object Status -eq 'FEHLER').Count
Write-Host ''
if ($fehler -gt 0) {
    Write-Host "Ergebnis: Windows Sandbox ist NICHT moeglich ($fehler Problem(e))." -ForegroundColor Red
    $code = 1
} elseif ($featureAn) {
    Write-Host 'Ergebnis: Windows Sandbox ist bereit. Im Startmenue "Windows Sandbox" starten.' -ForegroundColor Green
    $code = 0
} else {
    Write-Host 'Ergebnis: Windows Sandbox ist moeglich, aber noch nicht aktiviert.' -ForegroundColor Yellow
    Write-Host 'Aktivieren (PowerShell als Administrator, danach Neustart):'
    Write-Host '  Enable-WindowsOptionalFeature -Online -FeatureName Containers-DisposableClientVM -All'
    $code = 2
}
Write-Host ''
exit $code
