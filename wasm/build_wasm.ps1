# =============================================================================
# YKT Transporter — Reproducible WebAssembly 1.0 Binary Compiler (Zero-Deps)
# Compiles wasm/ykt_logistics_core.wat logic into wasm/ykt_logistics_core.wasm
# =============================================================================
$ErrorActionPreference = "Stop"

$I32 = [byte]0x7F
$F32 = [byte]0x7D
$F64 = [byte]0x7C
$VOID = [byte]0x40

function Write-ULEB([int]$val) {
  $out = New-Object System.Collections.Generic.List[byte]
  $v = [uint32]$val
  do {
    $b = [byte]($v -band 0x7F)
    $v = $v -shr 7
    if ($v -ne 0) { $b = [byte]($b -bor 0x80) }
    $out.Add($b)
  } while ($v -ne 0)
  return ,$out.ToArray()
}

function Write-SLEB([int]$val) {
  $out = New-Object System.Collections.Generic.List[byte]
  $more = $true
  $v = $val
  while ($more) {
    $b = [byte]($v -band 0x7F)
    $v = $v -shr 7
    if (($v -eq 0 -and (($b -band 0x40) -eq 0)) -or ($v -eq -1 -and (($b -band 0x40) -ne 0))) {
      $more = $false
    } else {
      $b = [byte]($b -bor 0x80)
    }
    $out.Add($b)
  }
  return ,$out.ToArray()
}

function Write-F32([single]$val) {
  return ,[System.BitConverter]::GetBytes($val)
}

function Write-F64([double]$val) {
  return ,[System.BitConverter]::GetBytes($val)
}

function Write-Str([string]$s) {
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($s)
  $res = New-Object System.Collections.Generic.List[byte]
  $res.AddRange([byte[]](Write-ULEB $bytes.Length))
  $res.AddRange($bytes)
  return ,$res.ToArray()
}

function New-Buf { New-Object System.Collections.Generic.List[byte] }
function Add-B($buf, [byte[]]$arr) { $buf.AddRange($arr) }

function Make-Section([byte]$id, [byte[]]$payload) {
  $s = New-Buf
  $s.Add($id)
  Add-B $s (Write-ULEB $payload.Length)
  Add-B $s $payload
  return ,$s.ToArray()
}

function Make-Vec([object[]]$items) {
  $v = New-Buf
  Add-B $v (Write-ULEB $items.Length)
  foreach ($it in $items) { Add-B $v ([byte[]]$it) }
  return ,$v.ToArray()
}

function Make-FuncType([byte[]]$params, [byte[]]$results) {
  $t = New-Buf
  $t.Add(0x60)
  Add-B $t (Write-ULEB $params.Length)
  if ($params.Length -gt 0) { Add-B $t $params }
  Add-B $t (Write-ULEB $results.Length)
  if ($results.Length -gt 0) { Add-B $t $results }
  return ,$t.ToArray()
}

function Make-FuncBody([object[]]$localGroups, [byte[]]$code) {
  $body = New-Buf
  Add-B $body (Write-ULEB $localGroups.Length)
  foreach ($lg in $localGroups) {
    Add-B $body (Write-ULEB $lg[0])
    $body.Add([byte]$lg[1])
  }
  Add-B $body $code
  $body.Add(0x0B) # end func
  $wrapped = New-Buf
  Add-B $wrapped (Write-ULEB $body.Count)
  Add-B $wrapped $body.ToArray()
  return ,$wrapped.ToArray()
}

# Helper opcode emitters
function Op-I32Const([int]$n) { $b = New-Buf; $b.Add(0x41); Add-B $b (Write-SLEB $n); ,$b.ToArray() }
function Op-F32Const([single]$n) { $b = New-Buf; $b.Add(0x43); Add-B $b (Write-F32 $n); ,$b.ToArray() }
function Op-F64Const([double]$n) { $b = New-Buf; $b.Add(0x44); Add-B $b (Write-F64 $n); ,$b.ToArray() }
function Op-LGet([int]$i) { $b = New-Buf; $b.Add(0x20); Add-B $b (Write-ULEB $i); ,$b.ToArray() }
function Op-LSet([int]$i) { $b = New-Buf; $b.Add(0x21); Add-B $b (Write-ULEB $i); ,$b.ToArray() }
function Op-LTee([int]$i) { $b = New-Buf; $b.Add(0x22); Add-B $b (Write-ULEB $i); ,$b.ToArray() }
function Op-F32Load([int]$off) { $b = New-Buf; $b.Add(0x2A); $b.Add(0x02); Add-B $b (Write-ULEB $off); ,$b.ToArray() }
function Op-F32Store([int]$off) { $b = New-Buf; $b.Add(0x38); $b.Add(0x02); Add-B $b (Write-ULEB $off); ,$b.ToArray() }

# =============================================================================
# 1. TYPE SECTION (10 function signatures)
# =============================================================================
$types = @(
  (Make-FuncType @() @($I32)),                                               # 0: wasm_abi_version
  (Make-FuncType @($F64, $F64, $F64, $F64) @($F64)),                         # 1: approx_geodesic_km
  (Make-FuncType @($F64, $I32) @($F64)),                                     # 2: route_distance_km
  (Make-FuncType @($F64, $I32, $I32) @($F64)),                               # 3: estimate_transit_hours
  (Make-FuncType @($F64, $F64, $F64, $I32, $I32, $I32, $I32) @($F64)),       # 4: calculate_freight_eur
  (Make-FuncType @($F64, $F64, $I32) @($F64)),                               # 5: calculate_co2_kg
  (Make-FuncType @($I32, $I32, $F64) @($I32)),                               # 6: pack_trailer_pallets
  (Make-FuncType @($F64, $F64) @($F64)),                                     # 7: calc_load_utilization_pct
  (Make-FuncType @($I32, $F32, $F32) @()),                                   # 8: step_particles
  (Make-FuncType @($I32, $F32) @())                                          # 9: step_convoys
)

# =============================================================================
# 2. FUNCTION SECTION (maps func idx 0..9 -> type idx 0..9)
# =============================================================================
$funcIndices = 0..9 | ForEach-Object { ,(Write-ULEB $_) }

# =============================================================================
# 3. MEMORY SECTION (1 page = 64KB)
# =============================================================================
$memSecPayload = Make-Vec @(,[byte[]]@(0x00, 0x01))

# =============================================================================
# 4. EXPORT SECTION
# =============================================================================
function Make-Export([string]$name, [byte]$kind, [int]$idx) {
  $e = New-Buf
  Add-B $e (Write-Str $name)
  $e.Add($kind)
  Add-B $e (Write-ULEB $idx)
  return ,$e.ToArray()
}

$exports = @(
  (Make-Export "memory" 0x02 0),
  (Make-Export "wasm_abi_version" 0x00 0),
  (Make-Export "approx_geodesic_km" 0x00 1),
  (Make-Export "route_distance_km" 0x00 2),
  (Make-Export "estimate_transit_hours" 0x00 3),
  (Make-Export "calculate_freight_eur" 0x00 4),
  (Make-Export "calculate_co2_kg" 0x00 5),
  (Make-Export "pack_trailer_pallets" 0x00 6),
  (Make-Export "calc_load_utilization_pct" 0x00 7),
  (Make-Export "step_particles" 0x00 8),
  (Make-Export "step_convoys" 0x00 9)
)

# =============================================================================
# 5. CODE SECTION (10 function bodies)
# =============================================================================

# --- Func 0: wasm_abi_version() -> 202601 ---
$f0 = Make-FuncBody @() (Op-I32Const 202601)

# --- Func 1: approx_geodesic_km(0:lat1, 1:lon1, 2:lat2, 3:lon2) -> f64 ---
# locals: 4:mid, 5:m2, 6:m4, 7:cos_mid, 8:dlat, 9:dlon (6 x f64)
$c1 = New-Buf
Add-B $c1 (Op-LGet 0); Add-B $c1 (Op-LGet 2); $c1.Add(0xA0) # lat1 + lat2
Add-B $c1 (Op-F64Const 0.008726646259971648); $c1.Add(0xA2) # * pi/360
Add-B $c1 (Op-LTee 4); Add-B $c1 (Op-LGet 4); $c1.Add(0xA2) # m2 = mid*mid
Add-B $c1 (Op-LTee 5); Add-B $c1 (Op-LGet 5); $c1.Add(0xA2) # m4 = m2*m2
Add-B $c1 (Op-LSet 6)
# cos_mid = 1.0 - m2*0.5 + m4/24.0 - (m4*m2)/720.0
Add-B $c1 (Op-F64Const 1.0)
Add-B $c1 (Op-LGet 5); Add-B $c1 (Op-F64Const 0.5); $c1.Add(0xA2); $c1.Add(0xA1)
Add-B $c1 (Op-LGet 6); Add-B $c1 (Op-F64Const 24.0); $c1.Add(0xA3); $c1.Add(0xA0)
Add-B $c1 (Op-LGet 6); Add-B $c1 (Op-LGet 5); $c1.Add(0xA2); Add-B $c1 (Op-F64Const 720.0); $c1.Add(0xA3); $c1.Add(0xA1)
Add-B $c1 (Op-LSet 7)
# dlat = (lat2 - lat1) * 111.195
Add-B $c1 (Op-LGet 2); Add-B $c1 (Op-LGet 0); $c1.Add(0xA1); Add-B $c1 (Op-F64Const 111.195); $c1.Add(0xA2); Add-B $c1 (Op-LSet 8)
# dlon = (lon2 - lon1) * 111.195 * cos_mid
Add-B $c1 (Op-LGet 3); Add-B $c1 (Op-LGet 1); $c1.Add(0xA1); Add-B $c1 (Op-F64Const 111.195); $c1.Add(0xA2); Add-B $c1 (Op-LGet 7); $c1.Add(0xA2); Add-B $c1 (Op-LSet 9)
# sqrt(dlat^2 + dlon^2) * 1.002
Add-B $c1 (Op-LGet 8); Add-B $c1 (Op-LGet 8); $c1.Add(0xA2)
Add-B $c1 (Op-LGet 9); Add-B $c1 (Op-LGet 9); $c1.Add(0xA2)
$c1.Add(0xA0); $c1.Add(0x9F) # add, sqrt
Add-B $c1 (Op-F64Const 1.002); $c1.Add(0xA2)
$f1 = Make-FuncBody @(,@(6, $F64)) $c1.ToArray()

# --- Func 2: route_distance_km(0:straight_km, 1:mode) -> f64 ---
$c2 = New-Buf
Add-B $c2 (Op-LGet 1); $c2.Add(0x45) # mode == 0
$c2.Add(0x04); $c2.Add($F64)
  Add-B $c2 (Op-LGet 0); Add-B $c2 (Op-F64Const 1.24); $c2.Add(0xA2); Add-B $c2 (Op-F64Const 35.0); $c2.Add(0xA0)
$c2.Add(0x05)
  Add-B $c2 (Op-LGet 1); Add-B $c2 (Op-I32Const 1); $c2.Add(0x46)
  $c2.Add(0x04); $c2.Add($F64)
    Add-B $c2 (Op-LGet 0); Add-B $c2 (Op-F64Const 1.48); $c2.Add(0xA2); Add-B $c2 (Op-F64Const 120.0); $c2.Add(0xA0)
  $c2.Add(0x05)
    Add-B $c2 (Op-LGet 1); Add-B $c2 (Op-I32Const 2); $c2.Add(0x46)
    $c2.Add(0x04); $c2.Add($F64)
      Add-B $c2 (Op-LGet 0); Add-B $c2 (Op-F64Const 1.05); $c2.Add(0xA2); Add-B $c2 (Op-F64Const 20.0); $c2.Add(0xA0)
    $c2.Add(0x05)
      Add-B $c2 (Op-LGet 1); Add-B $c2 (Op-I32Const 3); $c2.Add(0x46)
      $c2.Add(0x04); $c2.Add($F64)
        Add-B $c2 (Op-LGet 0); Add-B $c2 (Op-F64Const 1.19); $c2.Add(0xA2); Add-B $c2 (Op-F64Const 50.0); $c2.Add(0xA0)
      $c2.Add(0x05)
        Add-B $c2 (Op-LGet 0); Add-B $c2 (Op-F64Const 1.32); $c2.Add(0xA2); Add-B $c2 (Op-F64Const 65.0); $c2.Add(0xA0)
      $c2.Add(0x0B)
    $c2.Add(0x0B)
  $c2.Add(0x0B)
$c2.Add(0x0B)
$f2 = Make-FuncBody @() $c2.ToArray()

# --- Func 3: estimate_transit_hours(0:route_km, 1:mode, 2:express) -> f64 ---
$c3 = New-Buf
Add-B $c3 (Op-LGet 1); $c3.Add(0x45)
$c3.Add(0x04); $c3.Add($F64)
  Add-B $c3 (Op-LGet 2)
  $c3.Add(0x04); $c3.Add($F64)
    Add-B $c3 (Op-LGet 0); Add-B $c3 (Op-F64Const 76.0); $c3.Add(0xA3); Add-B $c3 (Op-F64Const 5.0); $c3.Add(0xA0)
  $c3.Add(0x05)
    Add-B $c3 (Op-LGet 0); Add-B $c3 (Op-F64Const 58.0); $c3.Add(0xA3); Add-B $c3 (Op-F64Const 10.0); $c3.Add(0xA0)
  $c3.Add(0x0B)
$c3.Add(0x05)
  Add-B $c3 (Op-LGet 1); Add-B $c3 (Op-I32Const 1); $c3.Add(0x46)
  $c3.Add(0x04); $c3.Add($F64)
    Add-B $c3 (Op-LGet 0); Add-B $c3 (Op-F64Const 28.0); $c3.Add(0xA3); Add-B $c3 (Op-F64Const 48.0); $c3.Add(0xA0)
  $c3.Add(0x05)
    Add-B $c3 (Op-LGet 1); Add-B $c3 (Op-I32Const 2); $c3.Add(0x46)
    $c3.Add(0x04); $c3.Add($F64)
      Add-B $c3 (Op-LGet 0); Add-B $c3 (Op-F64Const 680.0); $c3.Add(0xA3); Add-B $c3 (Op-F64Const 12.0); $c3.Add(0xA0)
    $c3.Add(0x05)
      Add-B $c3 (Op-LGet 1); Add-B $c3 (Op-I32Const 3); $c3.Add(0x46)
      $c3.Add(0x04); $c3.Add($F64)
        Add-B $c3 (Op-LGet 0); Add-B $c3 (Op-F64Const 46.0); $c3.Add(0xA3); Add-B $c3 (Op-F64Const 18.0); $c3.Add(0xA0)
      $c3.Add(0x05)
        Add-B $c3 (Op-LGet 0); Add-B $c3 (Op-F64Const 38.0); $c3.Add(0xA3); Add-B $c3 (Op-F64Const 26.0); $c3.Add(0xA0)
      $c3.Add(0x0B)
    $c3.Add(0x0B)
  $c3.Add(0x0B)
$c3.Add(0x0B)
$f3 = Make-FuncBody @() $c3.ToArray()

# --- Func 4: calculate_freight_eur(0:km, 1:kg, 2:m3, 3:mode, 4:haz, 5:ins, 6:cust) -> f64 ---
# locals: 7:vol_factor, 8:chg_kg, 9:rate, 10:base_fee, 11:total (5 x f64)
$c4 = New-Buf
Add-B $c4 (Op-LGet 3); $c4.Add(0x45)
$c4.Add(0x04); $c4.Add($VOID)
  Add-B $c4 (Op-F64Const 333.0); Add-B $c4 (Op-LSet 7)
  Add-B $c4 (Op-F64Const 0.145); Add-B $c4 (Op-LSet 9)
  Add-B $c4 (Op-F64Const 240.0); Add-B $c4 (Op-LSet 10)
$c4.Add(0x05)
  Add-B $c4 (Op-LGet 3); Add-B $c4 (Op-I32Const 1); $c4.Add(0x46)
  $c4.Add(0x04); $c4.Add($VOID)
    Add-B $c4 (Op-F64Const 1000.0); Add-B $c4 (Op-LSet 7)
    Add-B $c4 (Op-F64Const 0.068); Add-B $c4 (Op-LSet 9)
    Add-B $c4 (Op-F64Const 420.0); Add-B $c4 (Op-LSet 10)
  $c4.Add(0x05)
    Add-B $c4 (Op-LGet 3); Add-B $c4 (Op-I32Const 2); $c4.Add(0x46)
    $c4.Add(0x04); $c4.Add($VOID)
      Add-B $c4 (Op-F64Const 167.0); Add-B $c4 (Op-LSet 7)
      Add-B $c4 (Op-F64Const 0.88); Add-B $c4 (Op-LSet 9)
      Add-B $c4 (Op-F64Const 380.0); Add-B $c4 (Op-LSet 10)
    $c4.Add(0x05)
      Add-B $c4 (Op-LGet 3); Add-B $c4 (Op-I32Const 3); $c4.Add(0x46)
      $c4.Add(0x04); $c4.Add($VOID)
        Add-B $c4 (Op-F64Const 333.0); Add-B $c4 (Op-LSet 7)
        Add-B $c4 (Op-F64Const 0.095); Add-B $c4 (Op-LSet 9)
        Add-B $c4 (Op-F64Const 290.0); Add-B $c4 (Op-LSet 10)
      $c4.Add(0x05)
        Add-B $c4 (Op-F64Const 450.0); Add-B $c4 (Op-LSet 7)
        Add-B $c4 (Op-F64Const 0.24); Add-B $c4 (Op-LSet 9)
        Add-B $c4 (Op-F64Const 650.0); Add-B $c4 (Op-LSet 10)
      $c4.Add(0x0B)
    $c4.Add(0x0B)
  $c4.Add(0x0B)
$c4.Add(0x0B)

# chg_kg = max(max(kg, m3*vol_factor), 300.0)
Add-B $c4 (Op-LGet 1)
Add-B $c4 (Op-LGet 2); Add-B $c4 (Op-LGet 7); $c4.Add(0xA2); $c4.Add(0xA5)
Add-B $c4 (Op-F64Const 300.0); $c4.Add(0xA5); Add-B $c4 (Op-LSet 8)

# total = base_fee + (chg_kg/1000)*km*rate + km*0.28
Add-B $c4 (Op-LGet 10)
Add-B $c4 (Op-LGet 8); Add-B $c4 (Op-F64Const 1000.0); $c4.Add(0xA3)
Add-B $c4 (Op-LGet 0); $c4.Add(0xA2); Add-B $c4 (Op-LGet 9); $c4.Add(0xA2); $c4.Add(0xA0)
Add-B $c4 (Op-LGet 0); Add-B $c4 (Op-F64Const 0.28); $c4.Add(0xA2); $c4.Add(0xA0)
Add-B $c4 (Op-LSet 11)

# if hazmat: total *= 1.18
Add-B $c4 (Op-LGet 4); $c4.Add(0x04); $c4.Add($VOID)
  Add-B $c4 (Op-LGet 11); Add-B $c4 (Op-F64Const 1.18); $c4.Add(0xA2); Add-B $c4 (Op-LSet 11)
$c4.Add(0x0B)

# if insured: total += total*0.035 + 45.0
Add-B $c4 (Op-LGet 5); $c4.Add(0x04); $c4.Add($VOID)
  Add-B $c4 (Op-LGet 11); Add-B $c4 (Op-LGet 11); Add-B $c4 (Op-F64Const 0.035); $c4.Add(0xA2)
  Add-B $c4 (Op-F64Const 45.0); $c4.Add(0xA0); $c4.Add(0xA0); Add-B $c4 (Op-LSet 11)
$c4.Add(0x0B)

# if customs: total += 165.0
Add-B $c4 (Op-LGet 6); $c4.Add(0x04); $c4.Add($VOID)
  Add-B $c4 (Op-LGet 11); Add-B $c4 (Op-F64Const 165.0); $c4.Add(0xA0); Add-B $c4 (Op-LSet 11)
$c4.Add(0x0B)

Add-B $c4 (Op-LGet 11); $c4.Add(0x9B) # f64.ceil
$f4 = Make-FuncBody @(,@(5, $F64)) $c4.ToArray()

# --- Func 5: calculate_co2_kg(0:km, 1:kg, 2:mode) -> f64 ---
# local 3: factor (f64)
$c5 = New-Buf
Add-B $c5 (Op-LGet 2); $c5.Add(0x45)
$c5.Add(0x04); $c5.Add($VOID)
  Add-B $c5 (Op-F64Const 0.062); Add-B $c5 (Op-LSet 3)
$c5.Add(0x05)
  Add-B $c5 (Op-LGet 2); Add-B $c5 (Op-I32Const 1); $c5.Add(0x46)
  $c5.Add(0x04); $c5.Add($VOID)
    Add-B $c5 (Op-F64Const 0.015); Add-B $c5 (Op-LSet 3)
  $c5.Add(0x05)
    Add-B $c5 (Op-LGet 2); Add-B $c5 (Op-I32Const 2); $c5.Add(0x46)
    $c5.Add(0x04); $c5.Add($VOID)
      Add-B $c5 (Op-F64Const 0.602); Add-B $c5 (Op-LSet 3)
    $c5.Add(0x05)
      Add-B $c5 (Op-LGet 2); Add-B $c5 (Op-I32Const 3); $c5.Add(0x46)
      $c5.Add(0x04); $c5.Add($VOID)
        Add-B $c5 (Op-F64Const 0.022); Add-B $c5 (Op-LSet 3)
      $c5.Add(0x05)
        Add-B $c5 (Op-F64Const 0.095); Add-B $c5 (Op-LSet 3)
      $c5.Add(0x0B)
    $c5.Add(0x0B)
  $c5.Add(0x0B)
$c5.Add(0x0B)
Add-B $c5 (Op-LGet 0)
Add-B $c5 (Op-LGet 1); Add-B $c5 (Op-F64Const 500.0); $c5.Add(0xA5); Add-B $c5 (Op-F64Const 1000.0); $c5.Add(0xA3)
$c5.Add(0xA2); Add-B $c5 (Op-LGet 3); $c5.Add(0xA2); $c5.Add(0x9B) # ceil
$f5 = Make-FuncBody @(,@(1, $F64)) $c5.ToArray()

# --- Func 6: pack_trailer_pallets(0:count, 1:type, 2:unit_kg) -> i32 ---
# locals: 10 x i32 (3:cols, 4:rows, 5:layers, 6:cap, 7:i, 8:layer, 9:rem, 10:row, 11:col, 12:addr)
#         4 x f32 (13:px, 14:py, 15:pz, 16:kg32)
$c6 = New-Buf
Add-B $c6 (Op-LGet 1); $c6.Add(0x45)
$c6.Add(0x04); $c6.Add($VOID)
  Add-B $c6 (Op-I32Const 3); Add-B $c6 (Op-LSet 3)
  Add-B $c6 (Op-I32Const 11); Add-B $c6 (Op-LSet 4)
  Add-B $c6 (Op-I32Const 1); Add-B $c6 (Op-LSet 5)
$c6.Add(0x05)
  Add-B $c6 (Op-LGet 1); Add-B $c6 (Op-I32Const 1); $c6.Add(0x46)
  $c6.Add(0x04); $c6.Add($VOID)
    Add-B $c6 (Op-I32Const 3); Add-B $c6 (Op-LSet 3)
    Add-B $c6 (Op-I32Const 11); Add-B $c6 (Op-LSet 4)
    Add-B $c6 (Op-I32Const 2); Add-B $c6 (Op-LSet 5)
  $c6.Add(0x05)
    Add-B $c6 (Op-LGet 1); Add-B $c6 (Op-I32Const 2); $c6.Add(0x46)
    $c6.Add(0x04); $c6.Add($VOID)
      Add-B $c6 (Op-I32Const 2); Add-B $c6 (Op-LSet 3)
      Add-B $c6 (Op-I32Const 12); Add-B $c6 (Op-LSet 4)
      Add-B $c6 (Op-I32Const 2); Add-B $c6 (Op-LSet 5)
    $c6.Add(0x05)
      Add-B $c6 (Op-I32Const 2); Add-B $c6 (Op-LSet 3)
      Add-B $c6 (Op-I32Const 3); Add-B $c6 (Op-LSet 4)
      Add-B $c6 (Op-I32Const 1); Add-B $c6 (Op-LSet 5)
    $c6.Add(0x0B)
  $c6.Add(0x0B)
$c6.Add(0x0B)

# cap = cols * rows * layers
Add-B $c6 (Op-LGet 3); Add-B $c6 (Op-LGet 4); $c6.Add(0x6C); Add-B $c6 (Op-LGet 5); $c6.Add(0x6C); Add-B $c6 (Op-LSet 6)
# clamp count
Add-B $c6 (Op-LGet 0); Add-B $c6 (Op-I32Const 0); $c6.Add(0x48); $c6.Add(0x04); $c6.Add($VOID)
  Add-B $c6 (Op-I32Const 0); Add-B $c6 (Op-LSet 0)
$c6.Add(0x0B)
Add-B $c6 (Op-LGet 0); Add-B $c6 (Op-LGet 6); $c6.Add(0x4A); $c6.Add(0x04); $c6.Add($VOID)
  Add-B $c6 (Op-LGet 6); Add-B $c6 (Op-LSet 0)
$c6.Add(0x0B)

# kg32 = f32.demote_f64(unit_kg)
Add-B $c6 (Op-LGet 2); $c6.Add(0xB6); Add-B $c6 (Op-LSet 16)
# i = 0
Add-B $c6 (Op-I32Const 0); Add-B $c6 (Op-LSet 7)
$c6.Add(0x02); $c6.Add($VOID) # block $break
  $c6.Add(0x03); $c6.Add($VOID) # loop $cont
    Add-B $c6 (Op-LGet 7); Add-B $c6 (Op-LGet 0); $c6.Add(0x4E); $c6.Add(0x0D); $c6.Add(0x01) # br_if $break
    # layer = i / (cols*rows)
    Add-B $c6 (Op-LGet 7); Add-B $c6 (Op-LGet 3); Add-B $c6 (Op-LGet 4); $c6.Add(0x6C); $c6.Add(0x6D); Add-B $c6 (Op-LSet 8)
    # rem = i % (cols*rows)
    Add-B $c6 (Op-LGet 7); Add-B $c6 (Op-LGet 3); Add-B $c6 (Op-LGet 4); $c6.Add(0x6C); $c6.Add(0x6F); Add-B $c6 (Op-LSet 9)
    # row = rem / cols
    Add-B $c6 (Op-LGet 9); Add-B $c6 (Op-LGet 3); $c6.Add(0x6D); Add-B $c6 (Op-LSet 10)
    # col = rem % cols
    Add-B $c6 (Op-LGet 9); Add-B $c6 (Op-LGet 3); $c6.Add(0x6F); Add-B $c6 (Op-LSet 11)

    # px = (col - (cols-1)*0.5) * 0.82
    Add-B $c6 (Op-LGet 11); $c6.Add(0xB2)
    Add-B $c6 (Op-LGet 3); Add-B $c6 (Op-I32Const 1); $c6.Add(0x6B); $c6.Add(0xB2); Add-B $c6 (Op-F32Const 0.5); $c6.Add(0x94)
    $c6.Add(0x93); Add-B $c6 (Op-F32Const 0.82); $c6.Add(0x94); Add-B $c6 (Op-LSet 13)

    # py = 0.65 + layer * 1.15
    Add-B $c6 (Op-F32Const 0.65); Add-B $c6 (Op-LGet 8); $c6.Add(0xB2); Add-B $c6 (Op-F32Const 1.15); $c6.Add(0x94); $c6.Add(0x92); Add-B $c6 (Op-LSet 14)

    # pz = (row - (rows-1)*0.5) * 1.22
    Add-B $c6 (Op-LGet 10); $c6.Add(0xB2)
    Add-B $c6 (Op-LGet 4); Add-B $c6 (Op-I32Const 1); $c6.Add(0x6B); $c6.Add(0xB2); Add-B $c6 (Op-F32Const 0.5); $c6.Add(0x94)
    $c6.Add(0x93); Add-B $c6 (Op-F32Const 1.22); $c6.Add(0x94); Add-B $c6 (Op-LSet 15)

    # addr = 24576 + (i << 4)
    Add-B $c6 (Op-I32Const 24576); Add-B $c6 (Op-LGet 7); Add-B $c6 (Op-I32Const 4); $c6.Add(0x74); $c6.Add(0x6A); Add-B $c6 (Op-LSet 12)
    Add-B $c6 (Op-LGet 12); Add-B $c6 (Op-LGet 13); Add-B $c6 (Op-F32Store 0)
    Add-B $c6 (Op-LGet 12); Add-B $c6 (Op-LGet 14); Add-B $c6 (Op-F32Store 4)
    Add-B $c6 (Op-LGet 12); Add-B $c6 (Op-LGet 15); Add-B $c6 (Op-F32Store 8)
    Add-B $c6 (Op-LGet 12); Add-B $c6 (Op-LGet 16); Add-B $c6 (Op-F32Store 12)

    Add-B $c6 (Op-LGet 7); Add-B $c6 (Op-I32Const 1); $c6.Add(0x6A); Add-B $c6 (Op-LSet 7)
    $c6.Add(0x0C); $c6.Add(0x00) # br $cont
  $c6.Add(0x0B)
$c6.Add(0x0B)
Add-B $c6 (Op-LGet 0)
$f6 = Make-FuncBody @(@(10, $I32), @(4, $F32)) $c6.ToArray()

# --- Func 7: calc_load_utilization_pct(0:total_kg, 1:max_kg) -> f64 ---
$c7 = New-Buf
Add-B $c7 (Op-LGet 0)
Add-B $c7 (Op-LGet 1); Add-B $c7 (Op-F64Const 1.0); $c7.Add(0xA5)
$c7.Add(0xA3); Add-B $c7 (Op-F64Const 100.0); $c7.Add(0xA2)
$f7 = Make-FuncBody @() $c7.ToArray()

# --- Func 8: step_particles(0:count, 1:dt, 2:speed_mult) ---
# locals: 2 x i32 (3:i, 4:addr), 1 x f32 (5:z)
$c8 = New-Buf
Add-B $c8 (Op-I32Const 0); Add-B $c8 (Op-LSet 3)
$c8.Add(0x02); $c8.Add($VOID)
  $c8.Add(0x03); $c8.Add($VOID)
    Add-B $c8 (Op-LGet 3); Add-B $c8 (Op-LGet 0); $c8.Add(0x4E); $c8.Add(0x0D); $c8.Add(0x01)
    Add-B $c8 (Op-LGet 3); Add-B $c8 (Op-I32Const 5); $c8.Add(0x74); Add-B $c8 (Op-LSet 4)
    # z = mem[addr+8] + mem[addr+20] * dt * speed_mult
    Add-B $c8 (Op-LGet 4); Add-B $c8 (Op-F32Load 8)
    Add-B $c8 (Op-LGet 4); Add-B $c8 (Op-F32Load 20)
    Add-B $c8 (Op-LGet 1); $c8.Add(0x94); Add-B $c8 (Op-LGet 2); $c8.Add(0x94); $c8.Add(0x92)
    Add-B $c8 (Op-LTee 5); Add-B $c8 (Op-F32Const 60.0); $c8.Add(0x5E) # f32.gt
    $c8.Add(0x04); $c8.Add($VOID)
      Add-B $c8 (Op-LGet 5); Add-B $c8 (Op-F32Const 120.0); $c8.Add(0x93); Add-B $c8 (Op-LSet 5)
    $c8.Add(0x0B)
    Add-B $c8 (Op-LGet 4); Add-B $c8 (Op-LGet 5); Add-B $c8 (Op-F32Store 8)
    # phase += dt * 1.6
    Add-B $c8 (Op-LGet 4)
    Add-B $c8 (Op-LGet 4); Add-B $c8 (Op-F32Load 24)
    Add-B $c8 (Op-LGet 1); Add-B $c8 (Op-F32Const 1.6); $c8.Add(0x94); $c8.Add(0x92)
    Add-B $c8 (Op-F32Store 24)
    Add-B $c8 (Op-LGet 3); Add-B $c8 (Op-I32Const 1); $c8.Add(0x6A); Add-B $c8 (Op-LSet 3)
    $c8.Add(0x0C); $c8.Add(0x00)
  $c8.Add(0x0B)
$c8.Add(0x0B)
$f8 = Make-FuncBody @(@(2, $I32), @(1, $F32)) $c8.ToArray()

# --- Func 9: step_convoys(0:count, 1:dt) ---
# locals: 2 x i32 (2:i, 3:addr), 2 x f32 (4:t, 5:h)
$c9 = New-Buf
Add-B $c9 (Op-I32Const 0); Add-B $c9 (Op-LSet 2)
$c9.Add(0x02); $c9.Add($VOID)
  $c9.Add(0x03); $c9.Add($VOID)
    Add-B $c9 (Op-LGet 2); Add-B $c9 (Op-LGet 0); $c9.Add(0x4E); $c9.Add(0x0D); $c9.Add(0x01)
    Add-B $c9 (Op-I32Const 16384); Add-B $c9 (Op-LGet 2); Add-B $c9 (Op-I32Const 5); $c9.Add(0x74); $c9.Add(0x6A); Add-B $c9 (Op-LSet 3)
    # t = t + speed*dt
    Add-B $c9 (Op-LGet 3); Add-B $c9 (Op-F32Load 16)
    Add-B $c9 (Op-LGet 3); Add-B $c9 (Op-F32Load 20); Add-B $c9 (Op-LGet 1); $c9.Add(0x94); $c9.Add(0x92)
    Add-B $c9 (Op-LTee 4); Add-B $c9 (Op-F32Const 1.0); $c9.Add(0x60) # f32.ge
    $c9.Add(0x04); $c9.Add($VOID)
      Add-B $c9 (Op-LGet 4); Add-B $c9 (Op-F32Const 1.0); $c9.Add(0x93); Add-B $c9 (Op-LSet 4)
    $c9.Add(0x0B)
    Add-B $c9 (Op-LGet 3); Add-B $c9 (Op-LGet 4); Add-B $c9 (Op-F32Store 16)
    # outY = 4.0 * t * (1.0 - t) * arcH
    Add-B $c9 (Op-LGet 3); Add-B $c9 (Op-F32Load 24); Add-B $c9 (Op-LSet 5)
    Add-B $c9 (Op-LGet 3)
    Add-B $c9 (Op-F32Const 4.0); Add-B $c9 (Op-LGet 4); $c9.Add(0x94)
    Add-B $c9 (Op-F32Const 1.0); Add-B $c9 (Op-LGet 4); $c9.Add(0x93); $c9.Add(0x94)
    Add-B $c9 (Op-LGet 5); $c9.Add(0x94)
    Add-B $c9 (Op-F32Store 28)
    Add-B $c9 (Op-LGet 2); Add-B $c9 (Op-I32Const 1); $c9.Add(0x6A); Add-B $c9 (Op-LSet 2)
    $c9.Add(0x0C); $c9.Add(0x00)
  $c9.Add(0x0B)
$c9.Add(0x0B)
$f9 = Make-FuncBody @(@(2, $I32), @(2, $F32)) $c9.ToArray()

# =============================================================================
# ASSEMBLE FINAL .WASM BINARY
# =============================================================================
$wasm = New-Buf
Add-B $wasm ([byte[]]@(0x00, 0x61, 0x73, 0x6D, 0x01, 0x00, 0x00, 0x00))
Add-B $wasm (Make-Section 1 (Make-Vec $types))
Add-B $wasm (Make-Section 3 (Make-Vec $funcIndices))
Add-B $wasm (Make-Section 5 $memSecPayload)
Add-B $wasm (Make-Section 7 (Make-Vec $exports))
Add-B $wasm (Make-Section 10 (Make-Vec @($f0, $f1, $f2, $f3, $f4, $f5, $f6, $f7, $f8, $f9)))

$outPath = Join-Path $PSScriptRoot "ykt_logistics_core.wasm"
[System.IO.File]::WriteAllBytes($outPath, $wasm.ToArray())
Write-Host ("Compiled WebAssembly binary: {0} ({1} bytes)" -f $outPath, $wasm.Count)
