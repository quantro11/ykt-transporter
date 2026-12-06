;; ============================================================================
;; YKT Transporter (Yerlikaya Transport) — WebAssembly Core Engine (MVP 1.0)
;; File: wasm/ykt_logistics_core.wat
;;
;; Memory Layout (1 page = 65,536 bytes):
;;   0x0000 .. 0x3FFF : Highway / Starfield 3D particles (up to 512 * 32B)
;;                      [x, y, z, vx, vy, vz, phase, size] (f32 x 8)
;;   0x4000 .. 0x5FFF : Active 3D Route Convoys (up to 64 * 32B)
;;                      [sx, sz, ex, ez, t, speed, arcH, outY] (f32 x 8)
;;   0x6000 .. 0x7FFF : 3D Trailer Pallet Packing Positions (up to 128 * 16B)
;;                      [px, py, pz, weightKg] (f32 x 4)
;; ============================================================================
(module
  (memory (export "memory") 1)

  ;; ABI version check (202601)
  (func (export "wasm_abi_version") (result i32)
    i32.const 202601
  )

  ;; High-accuracy geodesic distance in km using 6th-order cosine Taylor series
  (func (export "approx_geodesic_km")
    (param $lat1 f64) (param $lon1 f64) (param $lat2 f64) (param $lon2 f64)
    (result f64)
    (local $mid f64) (local $m2 f64) (local $m4 f64) (local $cos_mid f64)
    (local $dlat f64) (local $dlon f64)
    ;; mid = 0.5 * (lat1 + lat2) * pi/180
    local.get $lat1
    local.get $lat2
    f64.add
    f64.const 0.008726646259971648
    f64.mul
    local.tee $mid
    local.get $mid
    f64.mul
    local.tee $m2
    local.get $m2
    f64.mul
    local.set $m4

    ;; cos(mid) ~= 1 - m2/2 + m4/24 - (m4*m2)/720
    f64.const 1.0
    local.get $m2
    f64.const 0.5
    f64.mul
    f64.sub
    local.get $m4
    f64.const 24.0
    f64.div
    f64.add
    local.get $m4
    local.get $m2
    f64.mul
    f64.const 720.0
    f64.div
    f64.sub
    local.set $cos_mid

    ;; dlat = (lat2 - lat1) * 111.195
    local.get $lat2
    local.get $lat1
    f64.sub
    f64.const 111.195
    f64.mul
    local.set $dlat

    ;; dlon = (lon2 - lon1) * 111.195 * cos_mid
    local.get $lon2
    local.get $lon1
    f64.sub
    f64.const 111.195
    f64.mul
    local.get $cos_mid
    f64.mul
    local.set $dlon

    ;; sqrt(dlat^2 + dlon^2) * 1.002
    local.get $dlat
    local.get $dlat
    f64.mul
    local.get $dlon
    local.get $dlon
    f64.mul
    f64.add
    f64.sqrt
    f64.const 1.002
    f64.mul
  )

  ;; Realistic routed distance per transport mode:
  ;; 0=Road, 1=Sea, 2=Air, 3=Rail, 4=Project, else=Hub/Warehouse
  (func (export "route_distance_km")
    (param $straight_km f64) (param $mode i32) (result f64)
    local.get $mode
    i32.eqz
    (if (result f64)
      (then
        local.get $straight_km
        f64.const 1.24
        f64.mul
        f64.const 35.0
        f64.add)
      (else
        local.get $mode
        i32.const 1
        i32.eq
        (if (result f64)
          (then
            local.get $straight_km
            f64.const 1.48
            f64.mul
            f64.const 120.0
            f64.add)
          (else
            local.get $mode
            i32.const 2
            i32.eq
            (if (result f64)
              (then
                local.get $straight_km
                f64.const 1.05
                f64.mul
                f64.const 20.0
                f64.add)
              (else
                local.get $mode
                i32.const 3
                i32.eq
                (if (result f64)
                  (then
                    local.get $straight_km
                    f64.const 1.19
                    f64.mul
                    f64.const 50.0
                    f64.add)
                  (else
                    local.get $straight_km
                    f64.const 1.32
                    f64.mul
                    f64.const 65.0
                    f64.add))))))))
  )

  ;; Estimated transit duration in hours
  (func (export "estimate_transit_hours")
    (param $route_km f64) (param $mode i32) (param $express i32) (result f64)
    local.get $mode
    i32.eqz
    (if (result f64)
      (then
        local.get $express
        (if (result f64)
          (then
            local.get $route_km
            f64.const 76.0
            f64.div
            f64.const 5.0
            f64.add)
          (else
            local.get $route_km
            f64.const 58.0
            f64.div
            f64.const 10.0
            f64.add)))
      (else
        local.get $mode
        i32.const 1
        i32.eq
        (if (result f64)
          (then
            local.get $route_km
            f64.const 28.0
            f64.div
            f64.const 48.0
            f64.add)
          (else
            local.get $mode
            i32.const 2
            i32.eq
            (if (result f64)
              (then
                local.get $route_km
                f64.const 680.0
                f64.div
                f64.const 12.0
                f64.add)
              (else
                local.get $mode
                i32.const 3
                i32.eq
                (if (result f64)
                  (then
                    local.get $route_km
                    f64.const 46.0
                    f64.div
                    f64.const 18.0
                    f64.add)
                  (else
                    local.get $route_km
                    f64.const 38.0
                    f64.div
                    f64.const 26.0
                    f64.add))))))))
  )

  ;; Live freight estimate in EUR (chargeable weight, mode tariff, ADR, insurance, customs)
  (func (export "calculate_freight_eur")
    (param $route_km f64) (param $weight_kg f64) (param $volume_m3 f64)
    (param $mode i32) (param $hazmat i32) (param $insured i32) (param $customs i32)
    (result f64)
    (local $vol_factor f64) (local $chg_kg f64) (local $rate_per_tkm f64)
    (local $base_fee f64) (local $total f64)

    ;; Choose volumetric factor, rate per ton-km, and base handling fee
    local.get $mode
    i32.eqz
    (if
      (then
        f64.const 333.0 local.set $vol_factor
        f64.const 0.145 local.set $rate_per_tkm
        f64.const 240.0 local.set $base_fee)
      (else
        local.get $mode
        i32.const 1
        i32.eq
        (if
          (then
            f64.const 1000.0 local.set $vol_factor
            f64.const 0.068 local.set $rate_per_tkm
            f64.const 420.0 local.set $base_fee)
          (else
            local.get $mode
            i32.const 2
            i32.eq
            (if
              (then
                f64.const 167.0 local.set $vol_factor
                f64.const 0.88 local.set $rate_per_tkm
                f64.const 380.0 local.set $base_fee)
              (else
                local.get $mode
                i32.const 3
                i32.eq
                (if
                  (then
                    f64.const 333.0 local.set $vol_factor
                    f64.const 0.095 local.set $rate_per_tkm
                    f64.const 290.0 local.set $base_fee)
                  (else
                    f64.const 450.0 local.set $vol_factor
                    f64.const 0.24 local.set $rate_per_tkm
                    f64.const 650.0 local.set $base_fee))))))))

    ;; Chargeable weight = max(weight_kg, volume_m3 * vol_factor, 300)
    local.get $weight_kg
    local.get $volume_m3
    local.get $vol_factor
    f64.mul
    f64.max
    f64.const 300.0
    f64.max
    local.set $chg_kg

    ;; Base freight = base_fee + (chg_kg / 1000) * route_km * rate_per_tkm + route_km * 0.28
    local.get $base_fee
    local.get $chg_kg
    f64.const 1000.0
    f64.div
    local.get $route_km
    f64.mul
    local.get $rate_per_tkm
    f64.mul
    f64.add
    local.get $route_km
    f64.const 0.28
    f64.mul
    f64.add
    local.set $total

    ;; ADR Hazmat +18%
    local.get $hazmat
    (if
      (then
        local.get $total
        f64.const 1.18
        f64.mul
        local.set $total))

    ;; Cargo Insurance +3.5% + 45 EUR
    local.get $insured
    (if
      (then
        local.get $total
        local.get $total
        f64.const 0.035
        f64.mul
        f64.const 45.0
        f64.add
        f64.add
        local.set $total))

    ;; Customs Clearance +165 EUR
    local.get $customs
    (if
      (then
        local.get $total
        f64.const 165.0
        f64.add
        local.set $total))

    local.get $total
    f64.ceil
  )

  ;; CO2 emission estimate in kg
  (func (export "calculate_co2_kg")
    (param $route_km f64) (param $weight_kg f64) (param $mode i32) (result f64)
    (local $factor f64)
    local.get $mode
    i32.eqz
    (if
      (then f64.const 0.062 local.set $factor)
      (else
        local.get $mode
        i32.const 1
        i32.eq
        (if
          (then f64.const 0.015 local.set $factor)
          (else
            local.get $mode
            i32.const 2
            i32.eq
            (if
              (then f64.const 0.602 local.set $factor)
              (else
                local.get $mode
                i32.const 3
                i32.eq
                (if
                  (then f64.const 0.022 local.set $factor)
                  (else f64.const 0.095 local.set $factor))))))))

    local.get $route_km
    local.get $weight_kg
    f64.const 500.0
    f64.max
    f64.const 1000.0
    f64.div
    f64.mul
    local.get $factor
    f64.mul
    f64.ceil
  )

  ;; 3D Trailer Euro-Pallet Bin-Packing into WASM Linear Memory @ offset 24576
  ;; trailer_type: 0=Tenteli (3x11=33), 1=Mega (3x11x2=66), 2=40ft HC (2x12=24), 3=YKT Transporter Van (2x3=6)
  (func (export "pack_trailer_pallets")
    (param $pallet_count i32) (param $trailer_type i32) (param $unit_kg f64)
    (result i32)
    (local $cols i32) (local $rows i32) (local $layers i32) (local $cap i32)
    (local $i i32) (local $layer i32) (local $rem i32) (local $row i32) (local $col i32)
    (local $addr i32) (local $px f32) (local $py f32) (local $pz f32) (local $kg32 f32)

    ;; Configure trailer grid
    local.get $trailer_type
    i32.eqz
    (if
      (then
        i32.const 3 local.set $cols
        i32.const 11 local.set $rows
        i32.const 1 local.set $layers)
      (else
        local.get $trailer_type
        i32.const 1
        i32.eq
        (if
          (then
            i32.const 3 local.set $cols
            i32.const 11 local.set $rows
            i32.const 2 local.set $layers)
          (else
            local.get $trailer_type
            i32.const 2
            i32.eq
            (if
              (then
                i32.const 2 local.set $cols
                i32.const 12 local.set $rows
                i32.const 2 local.set $layers)
              (else
                i32.const 2 local.set $cols
                i32.const 3 local.set $rows
                i32.const 1 local.set $layers))))))

    local.get $cols
    local.get $rows
    i32.mul
    local.get $layers
    i32.mul
    local.set $cap

    ;; Clamp pallet_count to [0, cap]
    local.get $pallet_count
    i32.const 0
    i32.lt_s
    (if (then i32.const 0 local.set $pallet_count))

    local.get $pallet_count
    local.get $cap
    i32.gt_s
    (if (then local.get $cap local.set $pallet_count))

    local.get $unit_kg
    f32.demote_f64
    local.set $kg32

    i32.const 0
    local.set $i
    (block $break
      (loop $cont
        local.get $i
        local.get $pallet_count
        i32.ge_s
        br_if $break

        ;; layer = i / (cols * rows), rem = i % (cols * rows)
        local.get $i
        local.get $cols
        local.get $rows
        i32.mul
        i32.div_s
        local.set $layer

        local.get $i
        local.get $cols
        local.get $rows
        i32.mul
        i32.rem_s
        local.set $rem

        local.get $rem
        local.get $cols
        i32.div_s
        local.set $row

        local.get $rem
        local.get $cols
        i32.rem_s
        local.set $col

        ;; px = (col - (cols - 1) * 0.5) * 0.82
        local.get $col
        f32.convert_i32_s
        local.get $cols
        i32.const 1
        i32.sub
        f32.convert_i32_s
        f32.const 0.5
        f32.mul
        f32.sub
        f32.const 0.82
        f32.mul
        local.set $px

        ;; py = 0.65 + layer * 1.15
        f32.const 0.65
        local.get $layer
        f32.convert_i32_s
        f32.const 1.15
        f32.mul
        f32.add
        local.set $py

        ;; pz = (row - (rows - 1) * 0.5) * 1.22
        local.get $row
        f32.convert_i32_s
        local.get $rows
        i32.const 1
        i32.sub
        f32.convert_i32_s
        f32.const 0.5
        f32.mul
        f32.sub
        f32.const 1.22
        f32.mul
        local.set $pz

        ;; addr = 24576 + (i << 4)
        i32.const 24576
        local.get $i
        i32.const 4
        i32.shl
        i32.add
        local.set $addr

        local.get $addr
        local.get $px
        f32.store offset=0

        local.get $addr
        local.get $py
        f32.store offset=4

        local.get $addr
        local.get $pz
        f32.store offset=8

        local.get $addr
        local.get $kg32
        f32.store offset=12

        local.get $i
        i32.const 1
        i32.add
        local.set $i
        br $cont
      )
    )
    local.get $pallet_count
  )

  ;; Axle/payload utilization percentage (0..150)
  (func (export "calc_load_utilization_pct")
    (param $total_kg f64) (param $max_kg f64) (result f64)
    local.get $total_kg
    local.get $max_kg
    f64.const 1.0
    f64.max
    f64.div
    f64.const 100.0
    f64.mul
  )

  ;; High-speed Three.js particle updater operating in-place on WASM memory @ offset 0
  ;; Stride = 32 bytes (8 x f32: x, y, z, vx, vy, vz, phase, size)
  (func (export "step_particles")
    (param $count i32) (param $dt f32) (param $speed_mult f32)
    (local $i i32) (local $addr i32) (local $z f32) (local $vz f32) (local $ph f32)
    i32.const 0
    local.set $i
    (block $break
      (loop $cont
        local.get $i
        local.get $count
        i32.ge_s
        br_if $break

        local.get $i
        i32.const 5
        i32.shl
        local.set $addr

        ;; z = mem[addr+8] + mem[addr+20] * dt * speed_mult
        local.get $addr
        f32.load offset=8
        local.get $addr
        f32.load offset=20
        local.get $dt
        f32.mul
        local.get $speed_mult
        f32.mul
        f32.add
        local.tee $z

        ;; wrap z > 60.0 -> z - 120.0
        f32.const 60.0
        f32.gt
        (if
          (then
            local.get $z
            f32.const 120.0
            f32.sub
            local.set $z))

        local.get $addr
        local.get $z
        f32.store offset=8

        ;; phase += dt * 1.6
        local.get $addr
        local.get $addr
        f32.load offset=24
        local.get $dt
        f32.const 1.6
        f32.mul
        f32.add
        f32.store offset=24

        local.get $i
        i32.const 1
        i32.add
        local.set $i
        br $cont
      )
    )
  )

  ;; 3D Route Convoy Bezier progress stepper @ memory offset 16384
  ;; Stride = 32 bytes (sx, sz, ex, ez, t, speed, arcH, outY)
  (func (export "step_convoys")
    (param $count i32) (param $dt f32)
    (local $i i32) (local $addr i32) (local $t f32) (local $h f32)
    i32.const 0
    local.set $i
    (block $break
      (loop $cont
        local.get $i
        local.get $count
        i32.ge_s
        br_if $break

        i32.const 16384
        local.get $i
        i32.const 5
        i32.shl
        i32.add
        local.set $addr

        ;; t = t + speed * dt; if (t >= 1.0) t -= 1.0
        local.get $addr
        f32.load offset=16
        local.get $addr
        f32.load offset=20
        local.get $dt
        f32.mul
        f32.add
        local.tee $t
        f32.const 1.0
        f32.ge
        (if
          (then
            local.get $t
            f32.const 1.0
            f32.sub
            local.set $t))

        local.get $addr
        local.get $t
        f32.store offset=16

        ;; outY = 4.0 * t * (1.0 - t) * arcH
        local.get $addr
        f32.load offset=24
        local.set $h

        local.get $addr
        f32.const 4.0
        local.get $t
        f32.mul
        f32.const 1.0
        local.get $t
        f32.sub
        f32.mul
        local.get $h
        f32.mul
        f32.store offset=28

        local.get $i
        i32.const 1
        i32.add
        local.set $i
        br $cont
      )
    )
  )
)
