# H06 - Limite de cuentas nuevas por conexion (RN36)
#
# Intenta crear una cuenta varias veces seguidas con el MISMO email:
#   - el primer intento crea la cuenta (201) y los siguientes chocan con el email ya registrado (409);
#   - en la version mejorada, los choques tambien cuentan para RN36: al llegar a 20 intentos
#     en una hora responde 429 DEMASIADOS_REGISTROS.
# Asi se prueba el limite creando UNA sola cuenta de prueba en la base de demostracion.
#
# Uso (desde PowerShell, en la carpeta de este archivo):
#   powershell -ExecutionPolicy Bypass -File .\h06-limite-cuentas.ps1 -Version original
#   powershell -ExecutionPolicy Bypass -File .\h06-limite-cuentas.ps1 -Version mejorada
#   powershell -ExecutionPolicy Bypass -File .\h06-limite-cuentas.ps1 -Version mejorada -Intentos 3 -EncabezadoFalso
#   powershell -ExecutionPolicy Bypass -File .\h06-limite-cuentas.ps1 -Version mejorada -EncabezadoCambiante
#     (cada intento manda un X-Forwarded-For falso distinto: si la API le creyera, nunca cortaria)
#
# El resultado se muestra en pantalla y se guarda en un .txt en esta misma carpeta.

param(
  [ValidateSet('original', 'mejorada')][string]$Version = 'mejorada',
  [int]$Intentos = 22,
  [switch]$EncabezadoFalso,
  [switch]$EncabezadoCambiante
)

$api = "https://rodabarrio-api-$Version.onrender.com/api"
$cuerpo = @{
  nombre          = 'Prueba H06'
  email           = 'h06.prueba@example.com'
  password        = 'PruebaH06segura'
  fechaNacimiento = '2000-01-01'
} | ConvertTo-Json

$lineas = New-Object System.Collections.Generic.List[string]
function Anotar([string]$texto) { Write-Host $texto; $lineas.Add($texto) }

Anotar "H06 - version $Version - $api"
Anotar ("Fecha y hora: " + (Get-Date -Format 'dd/MM/yyyy HH:mm:ss'))
if ($EncabezadoFalso) { Anotar 'Con encabezado X-Forwarded-For falso (203.0.113.7), para intentar hacerse pasar por otra conexion.' }
if ($EncabezadoCambiante) { Anotar 'Con un X-Forwarded-For falso distinto en cada intento (203.0.113.N), para intentar parecer muchas conexiones.' }

Write-Host 'Despertando el servidor (puede tardar hasta un minuto)...'
try {
  $null = Invoke-WebRequest -Uri "$api/salud" -UseBasicParsing -TimeoutSec 120
  Anotar 'Servidor despierto.'
} catch {
  Anotar ('No respondio /api/salud: ' + $_.Exception.Message)
  exit 1
}

$cuenta = @{}
$encabezados = @{}
if ($EncabezadoFalso) { $encabezados['X-Forwarded-For'] = '203.0.113.7' }

for ($i = 1; $i -le $Intentos; $i++) {
  if ($EncabezadoCambiante) { $encabezados['X-Forwarded-For'] = '203.0.113.' + $i }
  $estado = 0; $detalle = ''
  try {
    $r = Invoke-WebRequest -Method Post -Uri "$api/auth/registro" -ContentType 'application/json' -Body $cuerpo -Headers $encabezados -UseBasicParsing -TimeoutSec 60
    $estado = [int]$r.StatusCode
    $detalle = 'cuenta creada'
  } catch {
    $resp = $_.Exception.Response
    if ($null -eq $resp) { $detalle = 'sin respuesta: ' + $_.Exception.Message }
    else {
      $estado = [int]$resp.StatusCode
      try {
        $lector = New-Object System.IO.StreamReader($resp.GetResponseStream(), [System.Text.Encoding]::UTF8)
        $json = $lector.ReadToEnd() | ConvertFrom-Json
        $detalle = "$($json.codigo) - $($json.mensaje)"
        if (-not $json.codigo) { $detalle = "$($json.error.codigo) - $($json.error.mensaje)" }
      } catch { $detalle = '(respuesta sin JSON)' }
    }
  }
  $cuenta[$estado] = 1 + [int]$cuenta[$estado]
  Anotar ("Intento {0,2}: {1}  {2}" -f $i, $estado, $detalle)
}

Anotar ''
Anotar ('Resumen: ' + (($cuenta.Keys | Sort-Object | ForEach-Object { "$($cuenta[$_]) x $_" }) -join ', '))

$sufijo = if ($EncabezadoFalso) { '-encabezado-falso' } elseif ($EncabezadoCambiante) { '-encabezado-cambiante' } else { '' }
$archivo = Join-Path $PSScriptRoot ("h06-{0}{1}-{2}.txt" -f $Version, $sufijo, (Get-Date -Format 'yyyy-MM-dd-HHmm'))
$lineas | Out-File -FilePath $archivo -Encoding utf8
Write-Host "Guardado en $archivo"
