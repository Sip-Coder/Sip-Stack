'use strict'

// Interpretations of the Macknight Room furnishings, built in local coordinates
// with +Y up and +Z facing the visitor. Dimensions and hidden surfaces are estimates.
// A room and its inspection turntables use the very same indexed buffers.
function macknightFurnishings(THREE) {
  const cache = new Map()
  const linear = new Uint8Array(256)
  for (let i = 0; i < 256; i++) {
    const x = i / 255
    linear[i] = Math.round(255 * (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)))
  }
  // Pack normals and linear vertex colors once. Each finish is a single draw.
  function finish(groups, scale, offsetY = 0) {
    const result = []
    for (const [name, g] of groups) {
      const geo = new THREE.BufferGeometry(),
        normal = new Int8Array(g.p.length),
        color = new Uint8Array(g.p.length)
      const xyz = new Float32Array(g.p.length)
      for (let i = 0; i < xyz.length; i += 3) {
        const x = g.n[i] / scale[0],
          y = g.n[i + 1] / scale[1],
          z = g.n[i + 2] / scale[2],
          s = 127 / (Math.sqrt(x * x + y * y + z * z) || 1)
        normal[i] = Math.round(s * x)
        normal[i + 1] = Math.round(s * y)
        normal[i + 2] = Math.round(s * z)
        xyz[i] = g.p[i] * scale[0]
        xyz[i + 1] = (g.p[i + 1] - offsetY) * scale[1]
        xyz[i + 2] = g.p[i + 2] * scale[2]
        for (let j = i; j < i + 3; j++) color[j] = linear[Math.min(255, Math.max(0, Math.round(g.c[j])))]
      }
      const attr = (key, values, normalized = false, n = 3) =>
        geo.setAttribute(key, new THREE.BufferAttribute(values, n, normalized))
      attr('position', xyz)
      attr('normal', normal, true)
      attr('color', color, true)
      if (g.uv) attr('uv', new Float32Array(g.uv), false, 2)
      geo.setIndex(g.i)
      const props = {
        wood: { roughness: 0.64 },
        gilt: { roughness: 0.35, metalness: 0.35 },
        stone: { roughness: 0.33 },
        cloth: { roughness: 0.87 },
        glass: { roughness: 0.18, metalness: 0.16 },
        paint: { roughness: 0.58, map: g.map },
        silver: { roughness: 0.26, metalness: 0.37 },
        iron: { roughness: 0.43, metalness: 0.26 },
        milk: { roughness: 0.51, emissive: 0x976627 },
        etch: { roughness: 0.68, emissive: 0x5e3f1f },
      }[name]
      const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, ...props })
      result.push([geo, material])
    }
    return result
  }

  function batch(groups, name) {
    if (!groups.has(name)) groups.set(name, { p: [], n: [], c: [], i: [] })
    return groups.get(name)
  }

  return function furnishing(name) {
    if (!cache.has(name)) {
      if (name === 'mirror' || name === 'brackets') {
        const [frame, sconces] = lookingGlass()
        cache.set('mirror', frame)
        cache.set('brackets', sconces)
      } else if (name === 'lantern') cache.set(name, hangingLamp())
      else if (name === 'console' || name === 'chest' || name === 'floral') cache.set(name, cabinetry(name))
      else throw new RangeError('Unknown Macknight furnishing ' + name)
    }
    return cache.get(name)
  }

  function cabinetry(name) {
    const { cos, sin, pow, sqrt, PI, abs, max, min, floor } = Math,
      T = 2 * PI
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
    const mul = (a, t) => [a[0] * t, a[1] * t, a[2] * t]
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
    const norm = (a) => mul(a, 1 / (sqrt(dot(a, a)) || 1))
    const clamp = (v, a = 0, b = 1) => min(max(a, v), b)
    const mix = (a, b, t) => add(mul(a, 1 - t), mul(b, t))
    function spline(points, t, loop = false) {
      const n = points.length,
        u = loop ? (t - floor(t)) * n : clamp(t) * (n - 1),
        i = floor(u),
        s = u - i,
        s2 = s * s,
        s3 = s * s2,
        g = (k) => points[loop ? (i + k + n) % n : clamp(i + k, 0, n - 1)],
        A = g(-1),
        B = g(0),
        C = g(1),
        D = g(2)
      return B.map(
        (x, j) =>
          x + 0.5 * ((C[j] - A[j]) * s + (2 * A[j] - 5 * x + 4 * C[j] - D[j]) * s2 + (-A[j] + 3 * x - 3 * C[j] + D[j]) * s3)
      )
    }
    const groups = new Map(),
      Y = [0, 1, 0],
      Z = [0, 0, 1],
      X = [1, 0, 0]
    const green = name === 'chest' ? [76, 105, 92] : name === 'floral' ? [118, 134, 99] : [118, 137, 103],
      gold = name === 'chest' ? [181, 133, 68] : name === 'floral' ? [157, 127, 81] : [177, 145, 96],
      bright = name === 'chest' ? [223, 189, 123] : name === 'floral' ? [204, 171, 117] : [214, 190, 134],
      gloom = name === 'chest' ? [41, 57, 52] : [62, 75, 58],
      brown = [110, 73, 43],
      white = name === 'chest' ? [212, 197, 157] : [177, 186, 174],
      dark = [52, 42, 33]
    let seed = name === 'chest' ? 448192 : 237941,
      G
    const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
    function piece(material) {
      G = batch(groups, material)
    }
    function vert(p, c, flat = false) {
      const i = G.p.length
      G.p.push(p[0], p[1], p[2])
      G.n.push(0, 0, 0)
      const a = flat || G.uv ? 1 : 0.977 + 0.022 * sin(p[0] * 0.146 + p[2] * 0.073 + sin(p[1] * 0.245) * 2) + 0.037 * rnd()
      G.c.push(a * c[0], a * c[1], a * c[2])
      return i / 3
    }

    function tri(a, b, c) {
      let p = G.p,
        j = 3 * a,
        k = 3 * b,
        l = 3 * c,
        v0 = p[k] - p[j],
        v1 = p[k + 1] - p[j + 1],
        v2 = p[k + 2] - p[j + 2],
        w0 = p[l] - p[j],
        w1 = p[l + 1] - p[j + 1],
        w2 = p[l + 2] - p[j + 2],
        dx = v1 * w2 - v2 * w1,
        dy = v2 * w0 - v0 * w2,
        dz = v0 * w1 - v1 * w0,
        sq = dx * dx + dy * dy + dz * dz
      if (sq < 1e-13) return
      G.i.push(a, b, c)
      const f = 1 / sqrt(sq)
      for (let k of [j, 3 * b, l]) {
        G.n[k] += f * dx
        G.n[k + 1] += f * dy
        G.n[k + 2] += f * dz
      }
    }

    function bridge(a, b, m) {
      for (let i = 0; i < m; i++) {
        let j = (i + 1) % m
        tri(a + i, a + j, b + j)
        tri(a + i, b + j, b + i)
      }
    }

    function lid(base, m, pt, c, top) {
      const first = G.p.length / 3,
        center = vert(pt, c, true)
      for (let i = 0; i < m; i++) {
        let v = 3 * (base + i)
        vert(G.p.slice(v, v + 3), c, true)
      }
      for (let i = 0; i < m; i++) {
        const a = first + i + 1,
          b = first + 1 + ((i + 1) % m)
        top ? tri(center, a, b) : tri(center, b, a)
      }
    }

    function sweep(fn, steps, m, c, axis = Z, flute = 0, loop = false, sampleRate = loop ? 0.38 : 0.34) {
      // Small mouldings need few sides. Keep enough stations for the braided edge
      // and the scallops on the tipped panel to track the underlying surface.
      m = max(3, Math.round(m * 0.36))
      steps = max(2, Math.round(steps * sampleRate))
      const start = G.p.length / 3
      for (let k = 0; k <= steps; k++) {
        if (k === steps && loop) {
          bridge(start + m * (k - 1), start, m)
          break
        }
        const t = k / steps,
          [o, w, h = w, tint = 1, roll = 0] = fn(t),
          d = norm(sub(fn(loop ? t + 0.0001 : clamp(t + 0.0001))[0], fn(loop ? t - 0.0001 : clamp(t - 0.0001))[0])),
          u = norm(cross(axis, d)),
          v = norm(cross(d, u))
        for (let j = 0; j < m; j++) {
          const a = (j * T) / m,
            r = 1 + flute * cos(5 * a),
            x = w * r * cos(a),
            y = h * r * sin(a),
            Q = add(o, add(mul(u, x * cos(roll) - y * sin(roll)), mul(v, y * cos(roll) + x * sin(roll))))
          vert(Q, mul(c, tint * (1 + 0.7 * flute * cos(5 * a))))
        }
        if (k) bridge(start + (k - 1) * m, start + k * m, m)
      }
      if (!loop) {
        const end = start + steps * m
        if (m === 3) {
          tri(start, start + 2, start + 1)
          tri(end, end + 1, end + 2)
        } else {
          lid(start, m, fn(0)[0], c, false)
          lid(end, m, fn(1)[0], c, true)
        }
      }
    }

    function vine(nodes, c, steps = 18, m = 8, dir = Z, flute = 0) {
      sweep(
        (t) => {
          let q = spline(nodes, t)
          return [q.slice(0, 3), q[3], q[4] || q[3], q[5] || 1]
        },
        steps,
        m,
        c,
        dir,
        flute
      )
    }

    function oval(p, u, v, a, b, r, c, seg = 40) {
      const n = norm(cross(u, v))
      sweep((t) => [add(p, add(mul(u, a * cos(T * t)), mul(v, b * sin(T * t)))), r], seg, 8, c, n, 0, true)
    }

    function gem(p, u, v, a, b, h, c, m = 12, n = 7) {
      const z = norm(cross(u, v))
      if (max(a, b, h) < 12) {
        const back = vert(sub(p, mul(z, h)), c),
          front = vert(add(p, mul(z, h)), c)
        vert(add(p, mul(u, a)), c)
        vert(add(p, mul(v, b)), c)
        vert(sub(p, mul(u, a)), c)
        vert(sub(p, mul(v, b)), c)
        for (let j = 0; j < 4; j++) {
          const A = front + 1 + j,
            B = front + 1 + ((j + 1) % 4)
          tri(front, A, B)
          tri(back, B, A)
        }
        return
      }
      sweep(
        (t) => {
          const ang = (t - 0.5) * PI * 0.993
          return [add(p, mul(z, sin(ang) * h)), cos(ang) * a, cos(ang) * b]
        },
        n,
        m,
        c,
        v
      )
    }
    // Filigree uses local coordinates in the plane of each mount.
    function ornament(org, u, normal, scale = 1, mapper = null) {
      function P(a, b, d = 0) {
        return mapper
          ? mapper(a * scale, b * scale, d * scale)
          : add(org, add(mul(u, a * scale), add(mul(Y, b * scale), mul(normal, d * scale))))
      }
      function stem(nodes, c = gold, n = 20, m = 7) {
        vine(
          nodes.map(([x, y, d, w, h = w, B = 1]) => [...P(x, y, d), w * scale, h * scale, B]),
          c,
          n,
          m,
          normal
        )
      }

      function bead(x, y, d, a, b, h, c = bright) {
        gem(P(x, y, d), u, Y, a * scale, b * scale, h * scale, c, 12, 6)
      }
      function ring(x, y, d, a, b, r, c) {
        oval(P(x, y, d), u, Y, a * scale, b * scale, r * scale, c, 44)
      }
      function leaf(x, y, d, dx, dy, bend, w, raise = 4, tone = 1, pigment = gold) {
        const len = Math.hypot(dx, dy) || 1,
          ex = -dy / len,
          ey = dx / len
        const pts = (t) => {
          let r = sin(t * PI),
            sw = bend * r,
            lift = raise * (sin(t * PI * 0.87) + 0.34 * sin(t * 2 * PI)) + 0.7 * Math.cos(2 * PI * t)
          return [
            x + t * dx + ex * sw,
            y + t * dy + ey * sw,
            d + lift,
            0.1 + w * pow(max(0, r), 0.7) * (1 + 0.16 * sin(t * PI * 6)) * (0.67 + 0.6 * t),
          ]
        }
        if (mapper && raise <= 2) {
          // The drawer motifs are painted.
          // Follow the bowed surface with an open ribbon, raised at the midrib.
          for (let i = 0; i <= 4; i++) {
            const [u, v, height, r] = pts(i / 4)
            for (let j = -1; j <= 1; j++) {
              const k = vert(
                P(u + j * r * ex, v + j * r * ey, max(d, height) + (j ? 0 : 1)),
                mul(pigment, tone * (j ? 0.95 : 1.14))
              )
              if (i && j > -1) {
                tri(k - 4, k - 1, k)
                tri(k - 4, k, k - 3)
              }
            }
          }
          return
        }
        const rings = 4,
          count = 6,
          base = G.p.length / 3
        for (let i = 0; i <= rings; i++) {
          let t = i / rings,
            [a, b, z, r] = pts(t)
          for (let j = 0; j < count; j++) {
            let ang = (T * j) / count,
              A = cos(ang),
              D = sin(ang),
              l = A * r,
              vein = pow(abs(A), 0.57) * 0.4 + 0.25 * pow(abs(A), 4),
              h = D > 0 ? D * (0.63 - 0.23 * cos(6 * ang)) + 0.57 * vein : D * 0.31
            let color =
              D > 0 ? mul(pigment, tone * (0.85 + 0.16 * cos(4 * ang) + 0.16 * sin(PI * t) + 0.1 * cos(ang * 8))) : brown
            vert(P(a + l * ex, b + l * ey, z + r * h), color)
          }
          if (i) bridge(base + count * (i - 1), base + count * i, count)
        }
      }
      return { P, stem, bead, ring, leaf }
    }

    function rosette(O, x, y, d, s, c = bright) {
      for (let i = 0; i < 7; i++) {
        let a = (i * T) / 7
        O.bead(x + cos(a) * s * 0.62, y + sin(a) * s * 0.62, d, s * 0.43, s * 0.43, s * 0.27, c)
      }
      O.bead(x, y, d + 2, s * 0.45, s * 0.45, s * 0.42, gold)
    }

    function shell(O, x, y, d, w, h) {
      const { P } = O,
        m = 24,
        R = 5,
        base = G.p.length / 3
      for (let k = 0; k <= R; k++) {
        const t = k / R
        for (let j = 0; j <= m; j++) {
          let s = (2 * j) / m - 1,
            A = s * 1.1,
            r = 1 + 0.035 * cos(PI * 7 * s),
            B = 0.84 + 0.16 * sqrt(t)
          let q = P(
            x + w * (0.18 + 0.88 * t) * sin(A) * r,
            y + h * t * (0.33 + 0.67 * cos(A)) * r,
            d + w * B * (0.31 * sin(t * PI) + 0.16 * t) * (1 - s * s * 0.6) + w * t * 0.085 * cos(PI * 7 * s)
          )
          vert(q, mul(gold, 0.88 + 0.19 * cos(PI * 7 * s) + 0.12 * t))
        }
        if (k)
          for (let j = 0; j < m; j++) {
            let i = base + (k - 1) * (m + 1) + j
            tri(i, i + 1, i + m + 2)
            tri(i, i + m + 2, i + m + 1)
          }
      }
    }
    if (name === 'console') return consoleTable()
    if (name === 'chest') return paintedChest()
    return tiltTable()

    function consoleTable() {
      // A serpentine slab, gilt apron, carved knees and four cabriole legs.
      const Q = [
        [0, 260],
        [102, 258],
        [215, 246],
        [328, 229],
        [427, 225],
        [490, 234],
        [536, 251],
        [589, 253],
        [624, 242],
        [642, 225],
        [648, 200],
        [638, 164],
        [623, 103],
        [622, 61],
        [631, -47],
        [643, -158],
        [645, -223],
        [638, -246],
        [624, -253],
        [560, -255],
        [390, -255],
        [185, -255],
      ]
      const path = Q.concat(
          [[0, -255]],
          Q.slice(1)
            .reverse()
            .map(([x, z]) => [-x, z])
        ),
        m = 80
      // Sample the molding by arc length to keep the carving pitch even.
      const arr = [0],
        L = 420
      let prev = spline(path, 0, true)
      for (let i = 1; i <= L; i++) {
        let q = spline(path, i / L, true)
        arr.push(arr[i - 1] + Math.hypot(q[0] - prev[0], q[1] - prev[1]))
        prev = q
      }
      function edge(t, y, r = 0) {
        const length = arr[L] * (t - floor(t))
        let a = 0,
          b = L
        while (a + 1 < b) {
          let k = (a + b) >> 1
          if (arr[k] > length) b = k
          else a = k
        }
        const s = (a + (length - arr[a]) / (arr[b] - arr[a])) / L,
          q = spline(path, s, true),
          A = spline(path, s - 0.0002, true),
          B = spline(path, s + 0.0002, true),
          D = norm([A[1] - B[1], 0, B[0] - A[0]])
        if (r < -13) {
          const w = clamp((abs(q[0]) - 515) / 83) * clamp((abs(q[1]) - 152) / 65)
          r += (-13 - r) * w
        }
        return [q[0] + D[0] * r, y, q[1] + D[2] * r]
      }

      function rail(profiles, c, cap = true) {
        let base = G.p.length / 3
        for (let k = 0; k < profiles.length; k++) {
          const [y, r, col = 1] = profiles[k]
          for (let j = 0; j < m; j++) vert(edge(j / m, y, r), mul(c, col))
          if (k) bridge(base + (k - 1) * m, base + k * m, m)
        }
        if (cap) {
          lid(base, m, [0, profiles[0][0], 0], c, false)
          const top = base + (profiles.length - 1) * m,
            y = profiles.at(-1)[0]
          if (G !== groups.get('stone')) lid(top, m, [0, y, 0], c, true)
          else {
            // Project pale mineral veining inward from the moulded rim.
            const center = vert([0, y, 0], c, true)
            for (let r = 1; r <= 9; r++) {
              const first = G.p.length / 3
              for (let j = 0; j < m; j++) {
                const p = mix([0, y, 0], G.p.slice(3 * (top + j), 3 * (top + j + 1)), r / 9)
                const x = p[0] * 0.01,
                  z = p[2] * 0.02,
                  d = x + 0.93 * z + sin(0.51 * x - 0.94 * z) + 0.65 * sin(x * 0.86 + z * 0.08) + 0.38 * sin(x * 2.32 + z * 1.73)
                vert(p, mul(c, 0.995 - 0.053 * pow(max(0, 1 - abs(sin(d))), 6) + 0.015 * sin(1.48 * d + 0.16 * z)), true)
              }
              if (r === 1) for (let j = 0; j < m; j++) tri(center, first + j, first + ((j + 1) % m))
              else bridge(first, first - m, m)
            }
          }
        }
      }
      // Serpentine stone slab
      piece('stone')
      rail(
        [
          [963, 1, 0.66],
          [965, 5, 0.82],
          [972, 7, 0.9],
          [976, 11, 1],
          [983, 13, 1.05],
          [993, 12, 1],
          [998, 9, 1],
          [1000, 4, 1],
        ],
        white
      )
      // Painted fascia
      piece('wood')
      rail(
        [
          [828, -25, 0.55],
          [830, -22, 0.6],
          [835, -17, 0.83],
          [842, -16, 0.94],
          [849, -20, 0.8],
          [852, -22, 0.84],
          [918, -21, 1.08],
          [925, -16, 0.87],
          [930, -13, 0.83],
          [933, -8, 0.86],
          [939, -3, 0.71],
          [956, -3, 0.71],
          [965, 0, 1],
          [967, 0, 1.05],
        ],
        green
      )
      // Edge fillets
      piece('gilt')
      rail(
        [
          [955, -2, 0.6],
          [957, 3, 0.95],
          [960, 5, 1.14],
          [965, 4, 1.05],
          [967, 1, 0.9],
        ],
        gold,
        false
      )
      rail(
        [
          [921, -19, 0.68],
          [924, -12, 0.99],
          [926, -11, 1.25],
          [930, -9, 1],
          [933, -10, 0.83],
        ],
        gold,
        false
      )
      rail(
        [
          [835, -16, 0.8],
          [839, -13, 1],
          [845, -15, 0.96],
          [847, -20, 0.72],
        ],
        gold,
        false
      )
      // Braided border
      piece('gilt')
      for (let s of [0, PI])
        sweep(
          (t) => {
            let a = T * 84 * t + s
            return [edge(t, 945 + 5.25 * sin(a), 1.3 + 4 * cos(a)), 4.22, 4.65, 1 + 0.19 * cos(a)]
          },
          1100,
          7,
          gold,
          Y,
          0,
          true
        )
      for (let i = 0; i < 115; i++) {
        const q = (i + 0.22) / 115,
          r = cos(i * 0.6) * 0.08 + 1
        sweep(
          (t) => [
            edge(q + 0.0057 * t, 937 + 15 * t, 6 + 3 * sin(PI * t)),
            r * (0.6 + 6 * sin(PI * t)),
            0.68 + 3.5 * sin(PI * t),
            r,
          ],
          7,
          7,
          bright,
          Y,
          0
        )
      }

      const profile = [
        [0, 578, 183, 12],
        [8, 578, 183, 13],
        [15, 578, 183, 14],
        [22, 578, 183, 20],
        [37, 578, 183, 25],
        [54, 575, 179, 24],
        [75, 570, 174, 19],
        [112, 564, 168, 19],
        [163, 563, 165, 19.6],
        [224, 567, 169, 21],
        [291, 577, 180, 23],
        [362, 592, 196, 25],
        [448, 608, 212, 29],
        [535, 615, 220, 34],
        [611, 612, 215, 38],
        [683, 603, 206, 43],
        [745, 586, 190, 47],
        [794, 573, 179, 49],
        [831, 562, 172, 53],
        [856, 558, 171, 55],
      ]
      for (let sx of [-1, 1])
        for (let sz of [-1, 1]) {
          const outer = norm([sx, 0, sz]),
            side = norm([sz, 0, -sx]),
            q = (y, a) => {
              let i = 1
              while (i < profile.length - 1 && y > profile[i][0]) i++
              const b = profile[i - 1][0],
                t = (y - b) / (profile[i][0] - b),
                row = spline(profile, (i - 1 + t) / (profile.length - 1)),
                r = row[3] * (1 + 0.056 * cos(6 * a))
              return [add([sx * row[1], row[0], sz * row[2]], add(mul(outer, r * cos(a)), mul(side, r * sin(a)))), r]
            }
          function leg(y0, y1, col, k, n, r0 = 0) {
            const start = G.p.length / 3,
              m = 12
            n = max(2, Math.round(n * 0.32))
            for (let i = 0; i <= n; i++) {
              let y = y0 + ((y1 - y0) * i) / n
              for (let j = 0; j < m; j++) {
                let a = (T * j) / m,
                  [p, r] = q(y, a)
                let amp =
                  k *
                  (0.91 + 0.07 * cos(6 * a) + 0.05 * sin(a) + 0.09 * cos(2 * a)) *
                  clamp((y + 65) / 113, 0.65) *
                  clamp((875 - y) / 140, 0.66)
                vert(add(p, mul(sub(p, q(y, a + PI)[0]), r0 / (2 * r))), mul(col, amp))
              }
              if (i) bridge(start + (i - 1) * m, start + i * m, m)
            }
            const centroid = (y) => mix(q(y, 0)[0], q(y, PI)[0], 0.5)
            lid(start, m, centroid(y0), col, false)
            lid(start + n * m, m, centroid(y1), col, true)
          }
          // Feet
          piece('wood')
          leg(0, 22, dark, 1, 6)
          // Cabriole
          piece('wood')
          leg(21, 856, green, 1.05, 63)
          // Gilded fillets
          piece('gilt')
          for (let k = 0; k < 6; k++) {
            sweep(
              (t) => {
                const a = (k * T) / 6,
                  y = 60 + 766 * t,
                  [p, r] = q(y, a)
                return [p, 1.15 + 0.016 * r, 1.15 + 0.016 * r, 0.83 + 0.1 * sin(y * 0.06)]
              },
              44,
              6,
              gold,
              X
            )
          }
          leg(16, 22, gold, 1.6, 4, 2)
          leg(53, 58, gold, 1.1, 4, 1.6)
          const toe = ornament([sx * 575, 42, sz * 180], side, outer)
          for (let d of [-1, 1]) {
            toe.stem(
              [
                [d * 7, 23, 13, 2],
                [d * 15, 10, 19, 3.5],
                [d * 9, 2, 26, 3.5],
                [d * 4, 7, 27, 2],
                [d * 8, 9, 28, 0.8],
              ],
              gold,
              14
            )
            toe.leaf(d * 2, -16, 23, d * 11, 20, -3 * d, 4, 3)
          }
          toe.leaf(0, -17, 25, 0, 28, 0, 7, 4)
          toe.bead(0, 8, 26, 6, 6, 4)
          // Knee mounts
          piece('gilt')
          const O = ornament([sx * 575, 805, sz * 183], side, outer),
            { stem, bead, leaf, ring } = O
          bead(0, 8, 37, 26, 32, 16, brown)
          ring(0, 9, 44, 22, 29, 3.5, gold)
          ring(0, 9, 48, 17, 22, 2, bright)
          bead(0, 8, 47, 15, 20, 7, gloom)
          shell(O, 0, -7, 54, 14, 27)
          rosette(O, 0, 61, 64, 11)
          for (let d of [-1, 1]) {
            stem([
              [d * 4, 60, 63, 3],
              [d * 4, 40, 44, 2],
              [d * 17, 46, 44, 4],
              [d * 36, 36, 35, 5],
              [d * 42, 24, 32, 4],
              [d * 32, 17, 37, 4],
              [d * 30, 25, 37, 1.5],
            ])
            leaf(d * 15, 36, 42, d * 30, -16, d * 7, 8, 7)
            leaf(d * 22, 0, 48, d * 11, -23, d * 4.5, 7, 7)
            leaf(d * 19, -16, 53, d * -6, -42, d * 4, 6, 8)
            stem(
              [
                [d * 36, 20, 29, 4],
                [d * 36, -10, 38, 3.4],
                [d * 24, -29, 54, 3.1],
                [d * 18, -58, 65, 1],
              ],
              gold
            )
            leaf(d * 10, -25, 54, d * -4, -43, d * 4, 7.2, 7.5)
          }
          stem(
            [
              [0, -19, 57, 8],
              [0, -58, 64, 6],
              [0, -98, 72, 1],
            ],
            gold
          )
          leaf(0, -22, 58, 0, -73, 0, 9, 12)
          bead(0, -25, 54, 6, 9, 6)
        }

      // Central cartouche
      piece('gilt')
      {
        const O = ornament([0, 801, 239], X, Z),
          { stem, leaf, ring, bead } = O
        bead(0, -1, 2, 52, 62, 15, brown)
        ring(0, -3, 14, 52, 60, 7, gold)
        ring(0, -3, 20, 43, 52, 3, bright)
        bead(0, -3, 16, 40, 49, 9, gloom)
        shell(O, 0, -44, 26, 36, 84)
        for (let j = 0; j < 42; j++) {
          const a = (j * T) / 42
          bead(48 * cos(a), 56 * sin(a) - 3, 21, 2.65, 2.65, 2.5)
        }
        rosette(O, 0, 71, 2, 14)
        for (let s of [-1, 1]) {
          stem(
            [
              [s * 2, -67, 8, 3],
              [s * 35, -59, 8, 7],
              [s * 62, -38, 4, 8],
              [s * 64, -18, 12, 8],
              [s * 57, -16, 14, 4],
            ],
            gold
          )
          stem(
            [
              [s * 21, 57, 6, 6],
              [s * 58, 41, 8, 9],
              [s * 81, 44, 9, 6],
              [s * 85, 29, 8, 7],
              [s * 71, 24, 10, 4],
              [s * 72, 34, 10, 3],
            ],
            gold
          )
          leaf(s * 22, 38, 15, s * 52, 6, -s * 7, 10, 9)
          leaf(s * 50, 9, 19, s * 14, -41, s * 7, 8, 8)
          leaf(s * 38, -50, 15, s * -19, -29, -s * 6, 9, 8)
          leaf(s * 6, -66, 15, s * 9, -38, s * 1, 7, 6)
          leaf(s * 6, 58, 6, s * 47, 5, s * 7, 8, 4)
          leaf(s * 10, 62, 5, s * 34, 17, s * 2, 5, 5)
        }
        bead(0, -73, 15, 12, 16, 9, gold)
        leaf(0, -69, 25, 0, -42, 2, 9, 4)
      }
      // Suspended acanthus and garlands
      piece('gilt')
      for (let s of [-1, 1]) {
        const { P, stem, bead, leaf } = ornament([0, 801, 235], X, Z)
        stem(
          [
            [0, 41, 0, 9],
            [s * 78, 38, -1, 8],
            [s * 157, 22, -9, 5],
            [s * 222, 37, -15, 4],
            [s * 264, 30, -25, 2],
          ],
          brown,
          32
        )
        stem(
          [
            [s * 52, 34, -1, 7],
            [s * 120, 25, 3, 6],
            [s * 177, 21, -6, 5],
            [s * 223, 30, -14, 5],
            [s * 266, 35, -18, 2],
          ],
          gold,
          25
        )
        stem(
          [
            [s * 14, 65, 0, 2],
            [s * 8, 72, 6, 3],
            [s * 3, 52, 3, 4],
          ],
          gold,
          9
        )
        stem(
          [
            [s * 71, 32, 0, 4],
            [s * 106, 14, 0, 7],
            [s * 108, -8, -4, 6],
            [s * 94, -10, -1, 5],
            [s * 91, 3, 0, 2],
          ],
          gold
        )
        leaf(s * 52, 38, 6, s * 60, -20, -s * 7, 9, 4)
        leaf(s * 71, 30, 7, s * 37, -32, -s * 4, 10, 6)
        for (let i = 0; i < 7; i++) {
          const x = 107 + i * 19,
            y = 31 - 11 * sin((T * i) / 13),
            d = -(x - 95) * 0.14
          leaf(s * x, y, d, s * (20 + 3 * cos(i * 0.7)), -21 + 5 * cos(i * 0.9), -s * 4, 8, 5, 0.98 + 0.09 * sin(i))
          bead(s * (x + 11), y - 4, d + 5, 6.5, 7, 5, i % 2 ? bright : gold)
        }
        for (let i = 0; i < 3; i++) {
          const x = [125, 171, 215][i],
            h = [24, 38, 23][i],
            d = -[4, 10, 16][i]
          stem(
            [
              [s * x, 19, d - 3, 2],
              [s * x, 11 - h, d, 3],
            ],
            gold,
            4
          )
          bead(s * x, 11 - h, d, 7, 10, 7)
          bead(s * x, 1 - h, d, 3, 5, 3)
        }
        for (let x of [301, 433]) {
          let z = [301, 433].indexOf(x) ? -27 : -22
          rosette(ornament([0, 801, 235], X, Z), s * x, 46, z, 8)
        }
        for (let d of [-1, 1]) {
          const k = ornament([s * 492, 818, d * (d > 0 ? 209 : 234)], mul(X, d), mul(Z, d))
          const l = d * s
          k.stem(
            [
              [l * 103, -14, d > 0 ? 34 : 0, 6],
              [l * 71, 4, d > 0 ? 24 : 0, 8],
              [l * 41, 20, 8, 9],
              [l * 18, 19, 5, 6],
              [0, 14, 0, 4],
            ],
            gold
          )
          k.stem([
            [l * 72, 18, 10, 9],
            [l * 26, 15, 6, 6],
            [0, -20, 1, 6],
            [l * 21, -43, -2, 4],
            [l * 25, -30, -1, 4],
            [l * 18, -30, 0, 1],
          ])
          k.stem(
            [
              [l * 39, 14, 5, 6],
              [l * 15, 4, 3, 6],
              [-l * 38, 13, -2, 6],
              [-l * 71, 12, -3, 2],
            ],
            gold
          )
          k.leaf(l * 61, 23, 10, -l * 59, -15, -l * 11, 11, 5)
          k.leaf(l * 36, 8, 6, -l * 26, -38, -l * 7, 11, 7)
          k.leaf(l * 16, 6, 9, -l * 49, -13, l * 7, 9, 5)
          k.bead(-l * 26, 6, 5, 8, 11, 6)
          k.leaf(-l * 10, 15, 2, -l * 52, 5, -l * 8, 8, 6)
        }
      }
      // Return pendants
      piece('gilt')
      for (let s of [-1, 1]) {
        let O = ornament([s * 602, 817, 0], [0, 0, -s], [s, 0, 0]),
          { stem, bead, leaf, ring } = O
        bead(0, -5, -3, 31, 43, 14, brown)
        ring(0, -5, 11, 29, 39, 4, gold)
        ring(0, -5, 13, 23, 33, 2, bright)
        bead(0, -5, 9, 21, 31, 8, green)
        shell(O, 0, -30, 17, 17, 50)
        rosette(O, 0, 65, 6, 10)
        for (let d of [-1, 1]) {
          stem(
            [
              [d * 12, 21, 7, 5],
              [d * 39, 18, 5, 8],
              [d * 75, -4, 4, 6],
              [d * 107, 12, 1, 8],
              [d * 169, 12, 18, 8],
            ],
            brown,
            24
          )
          stem([
            [d * 27, 13, 8, 4],
            [d * 51, -6, 10, 5],
            [d * 58, -25, 7, 5],
            [d * 45, -28, 8, 3],
            [d * 44, -21, 9, 2],
          ])
          stem(
            [
              [d * 1, 65, 1, 2.3],
              [d * 11, 68, 6, 3],
              [d * 18, 66, 8, 1],
            ],
            gold,
            7
          )
          leaf(d * 8, 68, 5, d * 58, 4, d * 6, 7, 5)
          leaf(d * 13, 65, 7, d * 31, -12, -d * 2, 5, 5)
          leaf(d * 4, 18, 10, d * 47, -7, d * 8, 8, 6)
          leaf(d * 126, 12, 10, -d * 71, -16, -d * 12, 10, 6)
          leaf(d * 66, -7, 8, d * 33, -14, d * 5, 8, 5)
          leaf(d * 17, -38, 11, -d * 14, -27, d * 5, 7, 6)
          stem([
            [d * 160, 20, 10, 5],
            [d * 122, 3, 8, 5],
            [d * 112, -27, 3, 6],
            [d * 127, -36, 2, 4],
            [d * 128, -22, 4, 2],
          ])
          leaf(d * 148, 14, 15, -d * 33, -38, -d * 11, 10, 4)
        }
        bead(0, -54, 10, 6, 11, 6)
      }
      // Underframe
      piece('wood')
      {
        const O = ornament([0, 801, 218], X, Z)
        for (let d of [-1, 1]) {
          O.stem(
            [
              [0, 44, 0, 21, 20],
              [d * 73, 38, -1, 20, 17],
              [d * 121, 35, -8, 14, 14],
              [d * 203, 33, -15, 14, 13],
              [d * 275, 36, -26, 8, 11],
            ],
            gloom,
            24
          )
          for (let m of [-1, 1]) {
            const V = ornament([d * 498, 817, m * (m > 0 ? 199 : 220)], mul(X, m), mul(Z, m))
            V.stem(
              [
                [-m * d * 44, 14, -6, 9, 10],
                [m * d * 3, 15, -5, 15, 13],
                [m * d * 34, 4, 1, 14, 12],
                [m * d * 76, -27, 2, 19, 17],
              ],
              gloom
            )
          }
          let R = ornament([584 * d, 817, 0], [0, 0, -d], [d, 0, 0])
          for (let m of [-1, 1])
            R.stem(
              [
                [m * 12, 11, -2, 15, 15],
                [m * 64, 13, 2, 11, 14],
                [m * 103, 15, 1, 13, 20],
                [m * 162, -13, 1, 17, 22],
              ],
              gloom
            )
        }
      }
      rail(
        [
          [824, -24, 0.65],
          [825, -18, 0.78],
          [828, -18, 0.78],
          [830, -24, 0.66],
        ],
        gloom
      )
      const scale = [0.001085, 0.001, 0.00115]
      return finish(groups, scale)
    }

    function paintedChest() {
      const ochre = [227, 184, 107],
        ink = [48, 54, 47],
        sage = [115, 138, 111],
        honey = [232, 195, 127],
        rose = [163, 77, 83],
        slate = [53, 59, 70]
      // Map the drawer faces and relief onto the same bowed case profile.
      const bulge = (y) => {
        let t = clamp((y - 240) / 700)
        return -22 * sin(T * t) + 29 * t + 33 * sin(PI * t) - 9
      }
      function panel(x, y, d = 0) {
        const u = x / 650,
          v = bulge(y)
        return [x * (1 + v / 645), y, 303 + 0.65 * v + 24 * cos(PI * u) + 11 * cos(PI * u * 2) + d]
      }

      function flank(x, y, d = 0, side = 1) {
        const u = x / 285,
          v = bulge(y)
        return [side * (649 + v + 11 * cos(PI * u) + d), y, -side * x * (1 + v / 610)]
      }

      function hull(y, r = 0) {
        let points = []
        function push(x, y, z) {
          points.push([x, y, z])
        }
        for (let i = 0; i < 26; i++) points.push(panel(-585 + (1170 * i) / 26, y, r))
        const f = panel(585, y, r),
          s = flank(-250, y, r),
          b = flank(250, y, r),
          back = -302 - 0.4 * bulge(y) - r
        for (let i = 0; i < 4; i++) {
          let a = (PI * i) / 8
          push(f[0] + (s[0] - f[0]) * sin(a), y, s[2] + (f[2] - s[2]) * cos(a))
        }
        for (let i = 0; i < 10; i++) points.push(flank(-250 + (500 * i) / 10, y, r))
        for (let i = 0; i < 4; i++) {
          let a = (PI * i) / 8
          push(f[0] + (b[0] - f[0]) * cos(a), y, b[2] + (back - b[2]) * sin(a))
        }
        for (let i = 0; i < 4; i++) push(f[0] * (1 - i / 4), y, back)
        const half = points.slice(27).reverse()
        points.push([0, y, back], ...half.map((p) => [-p[0], p[1], p[2]]))
        return points
      }

      function bands(profiles, c, caps = true, scallop = false) {
        let base = G.p.length / 3,
          m
        for (let k = 0; k < profiles.length; k++) {
          const [y, r, tint = 1] = profiles[k],
            points = hull(y, r)
          m = points.length
          for (let p of points) {
            let drop = scallop ? clamp((350 - y) / 96) * (33 * cos((PI * p[0]) / 558) + 15 * cos(p[0] / 60) + 12) : 0
            p[1] -= drop
            vert(p, mul(c, tint * (1 + 0.028 * sin(p[0] / 41) * cos(y / 26))))
          }
          if (k) bridge(base + (k - 1) * m, base + k * m, m)
        }
        if (caps) {
          lid(base, m, [0, profiles[0][0], 0], mul(c, 0.58), false)
          lid(base + (profiles.length - 1) * m, m, [0, profiles.at(-1)[0], 0], c, true)
        }
      }

      function grid(n, m, fn, col, flip = false) {
        let a = G.p.length / 3
        for (let j = 0; j <= m; j++)
          for (let i = 0; i <= n; i++) {
            const p = fn(i / n, j / m)
            vert(p, typeof col === 'function' ? col(i / n, j / m, p) : col)
            if (j && i) {
              const d = a + j * (n + 1) + i,
                c = d - 1,
                b = d - n - 1,
                f = b - 1
              if (flip) {
                tri(f, d, b)
                tri(f, c, d)
              } else {
                tri(f, b, d)
                tri(f, d, c)
              }
            }
          }
      }

      function edgeShape(half, mid, h, t) {
        const v = (t - floor(t)) * 4,
          k = floor(v),
          f = v - k,
          a = ((k + f * f * (3 - 2 * f)) * PI) / 2,
          c = cos(a),
          s = sin(a)
        return [half * Math.sign(c) * pow(abs(c), 0.47), mid + h * Math.sign(s) * pow(abs(s), 0.52)]
      }

      function rim(path, w, h, y, d, r, c, dir = Z, k = 152) {
        sweep((t) => [path(...edgeShape(w, y, h, t), d), r], k, 7, c, dir, 0, true)
      }
      // Case | Bombe sides
      piece('wood')
      bands(
        Array.from({ length: 13 }, (_, j) => [294 + 55 * j, 0, 0.85 + (0.1 * j) / 12]),
        ochre
      )
      // Case | Scalloped apron
      piece('wood')
      bands(
        [
          [250, 2, 0.88],
          [256, 6, 0.84],
          [270, 8, 0.95],
          [288, 4, 0.91],
          [304, 1, 1],
          [329, 0.4, 1],
          [345, -2, 0.96],
        ],
        ochre,
        true,
        true
      )
      bands(
        [
          [255, 6, 0.69],
          [259, 9, 0.94],
          [267, 10, 1],
          [271, 8, 0.85],
        ],
        green,
        false,
        true
      )
      bands(
        [
          [273, 6, 0.88],
          [277, 7, 1],
          [280, 6, 0.9],
        ],
        bright,
        false,
        true
      )
      // Case | Upper lip
      piece('wood')
      bands(
        [
          [919, 1, 0.78],
          [931, 4, 0.97],
          [944, 4, 1],
          [949, 13, 0.88],
          [953, 24, 0.95],
          [963, 30, 1],
          [971, 32, 0.88],
          [979, 34, 1],
          [992, 34, 1],
          [998, 30, 0.98],
          [1000, 27, 1],
        ],
        honey
      )
      bands(
        [
          [939, 5, 0.82],
          [943, 8, 0.98],
          [948, 9, 1],
        ],
        green,
        false
      )
      bands(
        [
          [960, 28, 0.81],
          [966, 33, 0.99],
          [970, 33, 0.97],
        ],
        gold,
        false
      )
      // Case | Drawer openings
      piece('wood')
      function bow(x, y, d) {
        return panel(x, y + 6 * cos((PI * x) / 281), d)
      }
      for (let mid of [492, 778]) {
        grid(24, 8, (u, v) => bow((u - 0.5) * 1140, mid + (v - 0.5) * 282, 1.3), brown)
        grid(24, 8, (u, v) => bow((u - 0.5) * 1126, mid + (v - 0.5) * 270, 4), ochre)
        rim(bow, 542, 121, mid, 5, 6.4, green)
        rim(bow, 530, 112, mid, 5, 3.7, honey)
        rim(bow, 512, 101, mid, 5, 2.35, sage)
        for (let side of [-1, 1]) {
          let line = mid + side * 133
          sweep((t) => [bow(1126 * (t - 0.5), line, 3), 3], 55, 7, honey, Z)
        }
      }
      // Case | Painted side panels
      piece('wood')
      for (let side of [-1, 1]) {
        const s = (x, y, d) => flank(x, y, d, side)
        rim(s, 230, 268, 641, 1, 6.2, green, X)
        rim(s, 215, 255, 641, 1, 4, bright, X)
        rim(s, 197, 239, 641, 1, 2.5, sage, X)
      }
      // Apply the painted scrolls as thin relief fitted to the swell of each panel.
      const mount = (P, x, y, normal = Z) => ornament([0, 0, 0], X, normal, 1, (u, v, d) => P(u + x, v + y, d))
      function bouquet(O, s, dx, dy, w = 1) {
        const { stem, leaf, bead } = O
        stem(
          [
            [dx, dy, 6, 2.8],
            [dx + s * 48 * w, dy + 16 * w, 6, 2.4],
            [dx + s * 85 * w, dy + 8 * w, 6, 2],
            [dx + s * 120 * w, dy + 46 * w, 6, 1.6],
          ],
          green,
          16,
          5
        )
        for (let i = 0; i < 6; i++) {
          const x = dx + s * w * (14 + i * 17),
            y = dy + w * (12 + (i === 5 ? 7 : 0)),
            slope = w * (i % 2 ? 23 : -20)
          leaf(x, y, 6, s * w * (27 - 1.8 * i), slope, s * 5, 7 * w, 1.5, 0.9 + 0.3 * rnd(), i % 3 === 0 ? gloom : green)
        }
        for (let i = 0; i < 4; i++) {
          let a = (T * i) / 4
          bead(dx + s * w * 93 + w * 9 * cos(a), dy + w * 27 + w * 9 * sin(a), 9, 7 * w, 9 * w, 2, i % 2 ? brown : gloom)
        }
        bead(dx + s * w * 93, dy + w * 27, 10, 6 * w, 5 * w, 2, bright)
      }

      function pull(O) {
        const { stem, leaf, bead } = O
        for (let d of [-1, 1]) {
          bead(54 * d, 10, 10, 16, 19, 6, ink)
          bead(54 * d, 10, 19, 11, 11, 8, bronze)
          bead(54 * d, 10, 27, 4, 4, 3, bright)
          stem(
            [
              [54 * d, 10, 23, 7],
              [60 * d, -4, 28, 6],
              [50 * d, -24, 32, 5],
              [31 * d, -32, 33, 4],
              [0, -31, 34, 6],
            ],
            bronze,
            16,
            8
          )
          leaf(48 * d, 19, 9, 19 * d, 24, 6 * d, 9, 1, 1, gloom)
          leaf(45 * d, 5, 9, -20 * d, 19, 6 * d, 8, 2, 1, bronze)
          stem(
            [
              [20 * d, -2, 9, 3],
              [32 * d, 7, 9, 4],
              [44 * d, 27, 10, 3],
              [28 * d, 40, 10, 2],
              [24 * d, 33, 10, 1],
            ],
            bronze,
            14,
            6
          )
        }
        bead(0, -31, 35, 15, 8, 6, bronze)
        for (let s of [-1, 1]) bead(s * 22, -31, 35, 4, 6, 5, bright)
      }
      const bronze = [104, 76, 42]
      function key(O) {
        const { stem, bead, leaf } = O
        for (let d of [-1, 1]) {
          leaf(12 * d, 14, 9, 21 * d, 23, 2 * d, 10, 2, 1, bronze)
          leaf(14 * d, 12, 9, 28 * d, 0, d * 3, 7, 2, 1, bronze)
          stem(
            [
              [0, -35, 13, 2],
              [d * 12, -10, 14, 5],
              [d * 26, 3, 14, 4],
              [d * 21, 16, 14, 4],
              [0, 27, 13, 5],
            ],
            bronze,
            14,
            7
          )
        }
        bead(0, 5, 10, 22, 27, 7, bronze)
        bead(0, 11, 17, 6, 7, 3, dark)
        stem(
          [
            [0, 11, 19, 2],
            [0, -7, 19, 4],
          ],
          dark,
          4,
          7
        )
      }
      for (let mid of [492, 778]) {
        // Brass pulls and key plate
        piece('gilt')
        key(mount(bow, 0, mid + 5))
        for (let d of [-1, 1]) pull(mount(bow, d * 356, mid))
        // Painted sprays
        piece('wood')
        const O = mount(bow, 0, mid)
        for (let s of [-1, 1]) {
          bouquet(O, s, 126 * s, mid === 492 ? -13 : -3, 1.02)
          bouquet(O, -s, 493 * s, mid === 492 ? -30 : -22, 0.68)
          O.stem(
            [
              [s * 22, -27, 7, 2],
              [s * 85, -64, 7, 4],
              [s * 140, -65, 7, 3],
              [s * 180, -46, 7, 2],
              [s * 164, -32, 7, 2],
              [s * 157, -44, 7, 1],
            ],
            green,
            24,
            5
          )
          O.leaf(s * 46, -43, 8, s * 33, -8, 7 * s, 7, 1, 1, sage)
          O.leaf(s * 80, -63, 8, s * 23, -16, 6 * s, 6, 1, 1, gloom)
          O.leaf(s * 139, -68, 8, s * 40, 10, 6 * s, 8, 2, 1, sage)
          O.stem(
            [
              [s * 19, 32, 7, 2],
              [s * 73, 61, 7, 3],
              [s * 152, 47, 7, 2],
              [s * 175, 52, 7, 1],
            ],
            green,
            18,
            5
          )
          for (let j = 0; j < 4; j++)
            O.leaf(s * (72 + j * 14), 60 - j * 3, 8, s * 21, j % 2 ? 21 : -19, 5 * s, 6, 1, 1, j % 2 ? green : sage)
          O.stem(
            [
              [s * 285, -68, 7, 2],
              [s * 388, -69, 7, 3],
              [s * 480, -55, 7, 2],
              [s * 491, -19, 7, 0.6],
            ],
            green,
            22,
            5
          )
          O.stem(
            [
              [s * 334, 67, 7, 2],
              [s * 442, 62, 7, 3],
              [s * 476, 39, 7, 2],
              [s * 465, 27, 7, 1],
            ],
            green,
            18,
            5
          )
          O.leaf(s * 442, 62, 8, s * 38, -3, 7 * s, 8, 1, 1, green)
          for (let j = 0; j < 5; j++) {
            O.leaf(s * (222 + j * 17), -4 * sin(j) - 10, 8, s * 17, (j % 2 ? 18 : -18) + 4, 5 * s, 7, 1, 1, gloom)
          }
        }
      }
      // Case | Painted side sprays
      piece('wood')
      for (let side of [-1, 1]) {
        const O = mount((u, v, d) => flank(u, v, d, side), 0, 615, mul(X, side))
        for (let s of [-1, 1]) {
          O.stem(
            [
              [s * 120, -161, 4, 2],
              [s * 69, -119, 5, 3],
              [s * 92, -35, 4, 2],
              [s * 44, 36, 4, 2],
              [s * 27, 105, 4, 2],
              [s * 78, 164, 4, 1],
            ],
            green,
            24
          )
          bouquet(O, s, s * 28, 10, 0.8)
          for (let j = 0; j < 6; j++)
            O.leaf(s * (j > 2 ? 39 : 80), -112 + 43 * j, 5, s * (j % 2 ? -36 : 32), 25, 6 * s, 10, 2, 1, j % 2 ? sage : green)
          O.leaf(0, -42, 5, s * 21, 54, 12 * s, 10, 1, 1, green)
        }
      }
      // Case | Scrolled corner stiles
      piece('wood')
      for (let s of [-1, 1]) {
        const point = (t, x, z) => {
          let y = 254 + 696 * t,
            r = bulge(y)
          return [s * (610 + 0.96 * r + x), y, 284 + 0.55 * r + z - 43 * Math.exp(-t * 25)]
        }
        sweep(
          (t) => [point(t, 0, 0), 28 + 14 * clamp(t * 12) + 7 * sin(PI * t), 20 + 11 * clamp(t * 12)],
          40,
          16,
          honey,
          Z,
          0.043
        )
        for (let i = 0; i < 4; i++) {
          let a = -0.82 + i * 0.57
          sweep(
            (t) => [
              point(t, sin(a) * (28 + 14 * clamp(t * 12) + 7 * sin(PI * t)), (20 + 11 * clamp(t * 12)) * cos(a)),
              i % 2 ? 3.3 : 4.6,
            ],
            46,
            7,
            i % 2 ? bright : green,
            Z
          )
        }
        let v = mount((u, y, d) => panel(u, y, d), 0, 275)
        v.stem(
          [
            [s * 24, -33, 7, 4],
            [s * 117, -37, 6, 6],
            [s * 192, -22, 6, 3],
            [s * 278, -8, 5, 4],
            [s * 313, -19, 5, 2],
          ],
          green,
          28
        )
        v.leaf(s * 96, -30, 6, s * 55, 18, -s * 7, 10, 3, 1, green)
        v.leaf(s * 43, -32, 6, -s * 23, 29, -s * 7, 9, 4, 1, green)
      }
      // Case | Carved apron center
      piece('gilt')
      const med = mount(panel, 0, 246)
      shell(med, 0, -34, 8, 34, 64)
      for (let s of [-1, 1]) {
        med.stem(
          [
            [0, -41, 9, 4],
            [s * 45, -19, 9, 7],
            [s * 58, 19, 9, 4],
            [s * 38, 29, 9, 3],
            [s * 34, 18, 9, 1],
          ],
          bronze,
          18
        )
        med.leaf(s * 50, -5, 9, s * 42, 16, s * 12, 12, 7, 1)
      }
      const knees = [
        [0, 595, 248, 15],
        [13, 595, 248, 16],
        [24, 605, 255, 24],
        [44, 615, 260, 27],
        [64, 619, 262, 23],
        [94, 616, 258, 21],
        [135, 608, 247, 23],
        [188, 594, 239, 27],
        [227, 584, 238, 35],
        [265, 589, 244, 42],
        [303, 599, 249, 45],
        [340, 606, 250, 43],
      ]
      for (let sx of [-1, 1])
        for (let sz of [-1, 1]) {
          const outer = norm([sx * 0.8, 0, sz]),
            side = norm([sz, 0, -sx * 0.8])
          function anchor(t) {
            let [y, x, z, r] = spline(knees, t)
            return [[sx * x, y, sz * z], r]
          }
          // Scroll foot
          piece('wood')
          sweep(
            (t) => {
              const [p, r] = anchor(t)
              return [p, r, r, t < 0.085 ? 0.31 : 1]
            },
            39,
            28,
            ochre,
            Z,
            0.07
          )
          for (let j = 0; j < 5; j++) {
            let a = (j * T) / 5
            sweep(
              (t) => {
                let [p, r] = anchor(t * 0.86 + 0.105)
                return [add(p, add(mul(outer, r * cos(a)), mul(side, r * sin(a)))), 3.4]
              },
              27,
              7,
              j % 2 ? green : gold,
              Z
            )
          }
          // Gilt mounts
          piece('gilt')
          let V = ornament([sx * 598, 243, sz * 247], side, outer)
          V.bead(0, 9, 31, 26, 30, 14, green)
          V.ring(0, 7, 40, 23, 27, 4, gold)
          V.bead(0, 9, 42, 15, 19, 5, bright)
          for (let d of [-1, 1]) {
            V.leaf(d * 20, 14, 35, d * 15, 67, d * 11, 12, 11, 1)
            V.leaf(d * 15, 0, 30, -d * 5, -79, d * 9, 10, 13, 1)
            V.stem(
              [
                [d * 12, 30, 35, 6],
                [d * 36, 44, 27, 7],
                [d * 43, 27, 23, 6],
                [d * 37, 21, 26, 3],
              ],
              gold,
              12
            )
          }
          V.leaf(0, -9, 34, 0, -91, 3, 12, 9)
          for (let d of [-1, 1])
            V.stem(
              [
                [0, 20, 35, 3],
                [d * 15, 33, 40, 3],
                [d * 23, 50, 55, 3],
                [d * 14, 97, 70, 2.5],
                [d * 8, 121, 73, 0.7],
              ],
              green,
              18
            )
          V.leaf(0, 24, 43, 0, 82, 5, 9, 22)
          let O = ornament([sx * 613, 43, sz * 259], side, outer)
          O.stem(
            [
              [0, 36, 21, 4],
              [-10, 23, 23, 6],
              [-11, 5, 25, 5],
              [3, -6, 29, 4],
              [11, 4, 25, 3],
              [4, 11, 27, 2],
            ],
            gold,
            18
          )
          O.leaf(0, -16, 25, 14, 18, 2, 6, 4)
        }

      // The cloth crosses the slab, then folds down from the front and side edges.
      function cloth(u, v) {
        const s = Math.sign(u),
          a = abs(u),
          x = min(0.86, a) * 846.6,
          side = clamp((a - 0.86) / 0.14),
          w = v - 0.88,
          e = clamp(w / 0.12),
          fold = sin(16 * v + s * 1.7) + 0.5 * cos(26 * v - 0.4 * s),
          zTop = 384 + 6 * sin(7 * u) + 14 * cos(PI * u) + 12 * cos(T * u)
        let z = -329 + (329 + zTop) * min(v / 0.88, 1)
        const drape = clamp((max(a / 0.86, v / 0.88) - 0.66) / 0.34)
        let dx = x + side * (22 + 23 * fold) + 11 * sin(PI * side) + 10 * a * drape * cos(v * 9)
        let d = 3 + 3 * drape + (38 + 18 * sin(7 * u) + 14 * sin(PI * u * 1.5) + 76 * pow(a, 4)) * e
        const dz = e * (16 + 7 * sin(13 * u) + 5 * sin(22 * u)) + 7 * sin(PI * e)
        const drop = side * (121 + 54 * sin(v * 7 + 2 * s) + 23 * sin(15 * v)) * max(0.62, 1 - 0.4 * e)
        return [s * dx, 1006 + 1.5 * drape * sin(5 * u + 10 * v) + 2 * drape * cos(13 * u - 9 * v) - drop - e * d, z + dz]
      }

      function clothP(u, v, lift = 0) {
        const a = cloth(u, v)
        if (!lift) return a
        return add(
          a,
          mul(norm(cross(sub(cloth(u, v + 0.0005), cloth(u, v - 0.0005)), sub(cloth(u + 0.0005, v), cloth(u - 0.0005, v)))), lift)
        )
      }
      // Textile | Midnight ground
      piece('cloth')
      grid(
        48,
        28,
        (u, v) => cloth(u * 2 - 1, v),
        (u, v) => mul(slate, 0.96 + 0.05 * sin(52 * v) + 0.05 * sin(u * 71) + 0.06 * rnd()),
        true
      )
      function textileStrip(v, height, col) {
        grid(60, 1, (u, t) => clothP(2 * u - 1, v + height * t, 1.3), col, true)
      }
      textileStrip(0.986, 0.014, white)
      textileStrip(0.971, 0.01, bright)
      for (let s of [-1, 1]) grid(1, 32, (u, v) => clothP(s * (0.982 + 0.018 * u), v, 1.4), white, s === 1)
      function thread(fn, w, c, n = 22) {
        grid(
          Math.ceil(n * 0.67),
          1,
          (u, v) => {
            const p = fn(u),
              a = fn(u + 0.0003),
              b = fn(u - 0.0003),
              dx = a[0] - b[0],
              dy = a[1] - b[1],
              r = (w * (2 * v - 1)) / (Math.hypot(dx, dy) || 1)
            return clothP(p[0] - dy * r, p[1] + dx * r, 2)
          },
          c,
          true
        )
      }

      function petal(x, y, angle, L, W, c, lift) {
        grid(
          3,
          2,
          (u, v) => {
            let i = L * u,
              j = W * (2 * v - 1) * (0.055 + pow(max(0, sin(PI * u)), 0.63)),
              a = x + i * cos(angle) - j * sin(angle),
              b = y + i * sin(angle) + j * cos(angle)
            return clothP(a, b, lift + sin(PI * v) * 0.8)
          },
          (u, v) => mul(c, 0.84 + 0.27 * sin(PI * v) + 0.04 * rnd()),
          true
        )
      }
      // Textile | Stems and blossoms
      piece('cloth')
      for (let row = 0; row < 3; row++) {
        let y = 0.182 + 0.324 * row
        thread((t) => [-0.985 + t * 1.97, y + 0.047 * sin(5 * PI * t + row)], 0.004, [124, 139, 81], 90)
        for (let i = 0; i < 7; i++) {
          let x = -0.872 + 0.286 * i + 0.02 * sin(i + row),
            Y = y + 0.047 * sin(5 * PI * ((x + 0.985) / 1.97) + row),
            s = (i + row) % 2 ? 1 : -1,
            d = 0.06 * s
          thread((t) => [x - 0.083 * (1 - t), Y + d * t * t], 0.0049, [124, 139, 81], 11)
          for (let h of [-1, 1]) petal(x - 0.06, Y + 0.01 * s, h * 1.11 - (s + 1) * 0.42, 0.075, 0.018, [115, 139, 81], 2.4)
          for (let j = 0; j < 6; j++) {
            let a = (j * T) / 6 + 0.16 * cos(i)
            petal(
              x,
              Y + d,
              a,
              0.048,
              0.015,
              (i + row) % 3 === 0 ? white : (i + row) % 3 === 1 ? [170, 75, 87] : [217, 161, 71],
              3
            )
          }
          for (let j = 0; j < 4; j++) petal(x, Y + d, (j * PI) / 2, 0.016, 0.0085, bright, 4)
        }
      }

      for (let x of [-0.78, -0.33, 0.09, 0.52, 0.8]) {
        let y = 0.899
        for (let j = 0; j < 6; j++) petal(x, y, (j * PI) / 3, 0.036, 0.011, x > 0.49 ? honey : rose, 2.6)
        petal(x - 0.01, y, 0, 0.022, 0.01, bright, 4)
        petal(x - 0.03, y, 2.65, 0.054, 0.016, sage, 2.2)
        petal(x + 0.03, y, -0.6, 0.064, 0.013, sage, 2.2)
      }

      const T0 = 1006,
        tin = [160, 163, 148],
        glass = [137, 153, 148],
        jade = [112, 163, 94],
        teal = [38, 98, 85],
        linen = [181, 162, 129],
        plum = [97, 49, 52]
      function turned(x, z, profile, c, m = 32, facets = 0, sy = 1) {
        m = max(8, 2 * Math.round(m * 0.19))
        let base = G.p.length / 3
        for (let j = 0; j < profile.length; j++) {
          const [y, r, tint = 1] = profile[j]
          for (let k = 0; k < m; k++) {
            let a = (T * k) / m,
              rr = r * (1 + facets * cos((a * m) / 2)),
              t = tint * (1 + 0.8 * facets * cos((a * m) / 2))
            vert([x + rr * cos(a), y + T0, z - rr * sin(a) * sy], mul(c, t))
          }
          if (j) bridge(base + (j - 1) * m, base + j * m, m)
        }
        lid(base, m, [x, T0 + profile[0][0], z], mul(c, 0.6), false)
        lid(base + m * (profile.length - 1), m, [x, T0 + profile.at(-1)[0], z], c, true)
      }

      function cuff(x, z, y, r, h, c = gold, sy = 1) {
        turned(
          x,
          z,
          [
            [y, r - 2, 0.8],
            [y + h * 0.25, r, 1],
            [y + h * 0.64, r, 1.1],
            [y + h, r - 2, 0.8],
          ],
          c,
          28,
          0,
          sy
        )
      }

      function box(x, y, z, w, h, d, c, tilt = 0) {
        let points = []
        for (let v of [-1, 1])
          for (let [u, t] of [
            [-1, 1],
            [1, 1],
            [1, -1],
            [-1, -1],
          ]) {
            let p = [x + (u * w) / 2, T0 + y + (v * h) / 2, z + (t * d) / 2 - (tilt * v * h) / 2]
            points.push(p)
          }
        for (let ix of [
          [0, 1, 5, 4],
          [1, 2, 6, 5],
          [2, 3, 7, 6],
          [3, 0, 4, 7],
          [3, 2, 1, 0],
          [4, 5, 6, 7],
        ]) {
          const [a, b, c0, d0] = ix.map((j) => vert(points[j], c))
          tri(a, b, c0)
          tri(a, c0, d0)
        }
      }

      function tiny(x, z, s, c) {
        turned(
          x,
          z,
          [
            [0, 26, 0.5],
            [5, 31, 0.75],
            [11, 30],
            [15, 23, 0.7],
            [22, 31],
            [35, 46],
            [49, 50],
            [66, 45],
            [76, 28, 0.78],
            [81, 23],
            [87, 24],
          ].map(([y, r, t]) => [y * s, r * s, t]),
          c,
          28,
          0.036
        )
        cuff(x, z, 80 * s, 27 * s, 5 * s, bronze)
        turned(
          x,
          z,
          [
            [85, 25, 0.65],
            [92, 25, 0.82],
            [101, 16],
            [104, 5],
            [111, 10],
            [119, 1],
          ].map(([y, r, t]) => [y * s, r * s, t]),
          gold,
          24,
          0.045
        )
      }
      // The pale vessels are shaded as faceted reflective forms.
      // Vessels | Tall stoppered flask
      piece('glass')
      turned(
        -434,
        -121,
        [
          [0, 35, 0.66],
          [9, 40],
          [19, 28, 0.81],
          [25, 36, 0.7],
          [42, 46],
          [80, 58],
          [116, 61],
          [136, 47],
          [152, 24],
          [163, 14, 0.78],
          [264, 16, 0.78],
          [268, 22],
          [279, 22],
        ],
        glass,
        32,
        0.034
      )
      turned(
        -434,
        -121,
        [
          [279, 16],
          [288, 15, 0.73],
          [305, 25],
          [314, 23],
          [327, 8],
          [329, 2],
        ],
        tin,
        14,
        0.078
      )
      // Vessels | Neck bands
      piece('gilt')
      for (let [h, r] of [
        [9, 40],
        [132, 55],
        [143, 45],
        [155, 25],
        [243, 19],
        [259, 21],
        [269, 24],
        [279, 21],
      ])
        cuff(-434, -121, h, r, 5, h % 3 ? tin : bronze)
      // Vessels | Banded conical form
      piece('glass')
      turned(
        -252,
        -61,
        [
          [0, 73, 0.52],
          [5, 81, 0.8],
          [12, 84],
          [29, 82, 0.9],
          [174, 20],
          [180, 20],
          [189, 27],
          [213, 33],
          [218, 28],
          [227, 7],
        ],
        linen,
        34,
        0.044
      )
      // Vessels | Bands and crossed cords
      piece('gilt')
      for (let j = 0; j < 12; j++) {
        let y = 12 + j * 13,
          r = j < 2 ? 85 : 84 - (y - 29) * 0.426
        cuff(-252, -61, y, r, 4, j % 3 === 1 ? brown : gold)
      }
      for (let d of [-1, 1])
        vine(
          [
            [-252 + d * 71, T0 + 25, 2, 4],
            [-252 + d * 19, T0 + 89, 7, 4],
            [-252, T0 + 139, -20, 4],
            [-252 - d * 12, T0 + 182, -47, 4],
          ],
          dark,
          20,
          6
        )
      cuff(-252, -61, 179, 24, 8, bronze)
      // Vessels | Shallow dish
      piece('gilt')
      turned(
        -411,
        125,
        [
          [0, 54, 0.5],
          [11, 57, 0.8],
          [17, 52, 0.82],
          [29, 94],
          [42, 107],
          [47, 105],
          [43, 94, 0.65],
          [31, 80, 0.68],
          [25, 43, 0.8],
        ],
        teal,
        40,
        0.025,
        0.49
      )
      cuff(-411, 125, 42, 110, 6, gold, 0.49)
      // Vessels | Turquoise and red jars
      piece('glass')
      tiny(-167, 120, 0.97, teal)
      tiny(10, 207, 0.66, plum)
      tiny(525, -98, 0.98, [55, 68, 60])
      // Vessels | Apple green jar
      piece('glass')
      turned(
        351,
        20,
        [
          [0, 36, 0.48],
          [11, 53, 0.65],
          [17, 55, 0.63],
          [23, 47, 0.71],
          [30, 56],
          [56, 79],
          [83, 85],
          [105, 83],
          [124, 67],
          [138, 42],
          [148, 37],
          [155, 38],
        ],
        jade,
        44
      )
      turned(
        351,
        20,
        [
          [155, 37, 0.6],
          [159, 39, 0.89],
          [170, 21],
          [178, 4],
          [181, 3],
        ],
        jade,
        28
      )
      // Vessels | Apple green jar fittings
      piece('gilt')
      cuff(351, 20, 11, 55, 8, bronze)
      cuff(351, 20, 145, 41, 5, gold)
      cuff(351, 20, 154, 42, 6, bronze)
      turned(
        351,
        20,
        [
          [175, 9, 0.6],
          [183, 6],
          [190, 13],
          [198, 5],
          [200, 2],
        ],
        gold,
        18
      )
      // Vessels | Faceted box
      piece('glass')
      box(102, 75, 120, 164, 130, 114, [111, 126, 120])
      for (let s of [-1, 1]) {
        const facet = (x, y, z, u, n, a, b, h) => {
          let C = [x, T0 + y, z],
            pts = [add(C, mul(u, -a)), add(C, [0, -b, 0]), add(C, mul(u, a)), add(C, [0, b, 0])],
            peak = add(C, mul(n, h))
          for (let j = 0; j < 4; j++) {
            const c = mul([152, 161, 151], [0.66, 0.86, 1.28, 1][j] * (0.87 + 0.23 * rnd()))
            tri(vert(pts[j], c), vert(pts[(j + 1) % 4], c), vert(peak, c))
          }
        }
        for (let j = 0; j < 5; j++)
          for (let k = 0; k < (j % 2 ? 6 : 7); k++)
            facet(102 + (k - 3 + (j % 2) * 0.5) * 21.6, 34 + j * 19.5, 120 + s * 57.5, mul(X, s), mul(Z, s), 10.7, 18.7, 7)
        for (let j = 0; j < 5; j++)
          for (let k = 0; k < (j % 2 ? 4 : 5); k++)
            facet(102 + s * 82.5, 34 + j * 19.5, 120 + (k - 2 + (j % 2) * 0.5) * 21.6, mul(Z, -s), mul(X, s), 10.7, 18.7, 7)
      }
      // Vessels | Faceted box mounts
      piece('gilt')
      box(102, 8, 120, 170, 16, 120, bronze)
      box(102, 138, 120, 173, 8, 122, tin)
      box(102, 147, 120, 167, 12, 116, bronze)
      box(102, 157, 120, 159, 10, 109, tin)
      turned(
        102,
        120,
        [
          [162, 15],
          [169, 9],
          [177, 14],
          [186, 1],
        ],
        bronze,
        16
      )
      // Tabletop | Small leaning frame
      piece('wood')
      const tilt = 0.226,
        fx = -34,
        fz = -170
      box(fx, 177, fz, 306, 354, 20, dark, tilt)
      box(fx, 177, fz + 12, 279, 326, 6, linen, tilt)
      box(fx, 177, fz + 16, 256, 303, 4, [204, 185, 151], tilt)
      for (let d of [-1, 1]) {
        box(fx + d * 140, 177, fz + 14, 4, 331, 4, gold, tilt)
        box(fx, 177 + 163 * d, fz + 14 - 163 * d * tilt, 283, 5, 4, gold, tilt)
      }
      vine(
        [
          [fx, T0 + 8, -294, 6],
          [fx, T0 + 180, -192, 6],
        ],
        dark,
        8
      )
      const line = (nodes, c, w) =>
        vine(
          nodes.map(([x, y]) => [fx + x, T0 + y, fz + 18.4 - (y - 177) * tilt, w]),
          c,
          18,
          5
        )
      line(
        [
          [-36, 279],
          [-36, 243],
          [-54, 202],
          [-40, 196],
          [-42, 170],
          [-19, 162],
          [-9, 139],
          [-43, 116],
          [-73, 88],
        ],
        [144, 120, 89],
        1.7
      )
      line(
        [
          [-38, 263],
          [-34, 286],
          [-7, 301],
          [42, 284],
          [53, 254],
          [44, 201],
          [21, 174],
          [33, 131],
          [69, 85],
        ],
        [157, 130, 99],
        2
      )
      for (let j = 0; j < 6; j++)
        line(
          [
            [-37 + j * 3, 279 + j * 3],
            [6, 263 + j * 4],
            [35, 216 + j * 4],
            [30 + j, 181 + j * 2],
          ],
          [165, 141, 110],
          1.6
        )
      // Tabletop | Radiating ornament
      piece('wood')
      const cx = 344,
        cz = -220
      turned(
        cx,
        cz,
        [
          [0, 36],
          [11, 40],
          [18, 17],
          [94, 8],
          [115, 4],
        ],
        bronze,
        20,
        0.04
      )
      for (let j = 0; j < 31; j++) {
        const a = (j / 30 - 0.5) * 2.35,
          r = 247 + 29 * cos(a * 1.65) + 8 * sin(5 * a)
        sweep(
          (t) => {
            const R = 82 + r * t
            return [
              [cx + sin(a) * R * 0.56, T0 + cos(a) * R * 1.04, cz - 25 * t + 6 * sin(4 * t)],
              2 + t * 3,
              1.8,
              0.85 + 0.12 * t,
            ]
          },
          10,
          5,
          j % 4 ? brown : linen,
          Z
        )
      }

      sweep(
        (t) => {
          let a = (t - 0.5) * 2.35
          return [[cx + sin(a) * 47, T0 + cos(a) * 87, cz], 4]
        },
        36,
        7,
        bronze,
        Z
      )

      for (let j = 0; j < 30; j++) {
        grid(
          2,
          3,
          (u, v) => {
            const a = ((j + u) / 30 - 0.5) * 2.35,
              R = 83 + v * (246 + 29 * cos(a * 1.65) + 8 * sin(5 * a))
            return [cx + sin(a) * R * 0.56, T0 + cos(a) * R * 1.04, cz - 26 * v + 6 * sin(4 * v) - 0.5 - 6 * sin(u * PI)]
          },
          (u, v) => mul([119, 103, 77], 0.56 + 0.26 * sin(PI * u) + 0.55 * v),
          false
        )
      }
      const scale = [0.001, 0.001, 0.001]
      return finish(groups, scale)
    }

    function tiltTable() {
      // Scalloped tilt-top with a turned, three-footed base.
      const A = 0.495,
        nn = [0, sin(A), cos(A)],
        up = [0, cos(A), -sin(A)],
        center = [0, 623, 47],
        top = (x, y, z) => add(center, add(mul(X, x), add(mul(up, y), mul(nn, z))))
      const oak = [79, 52, 37],
        jasper = [88, 104, 78],
        celadon = [159, 169, 133],
        pewter = [118, 103, 81],
        cream = [222, 208, 169]
      function turn(profile, c, seg = 72, m = 32, f = 0) {
        sweep(
          (t) => {
            const [y, r, a = 1] = spline(profile, t)
            return [[0, y, 0], r, r, a]
          },
          seg,
          m,
          c,
          X,
          f
        )
      }

      function torus(y, r, d, c) {
        oval([0, y, 0], X, Z, r, r, d, c, 60)
      }
      // Pedestal - turned hub
      piece('wood')
      turn(
        [
          [45, 6, 0.55],
          [49, 20, 0.6],
          [55, 23, 0.85],
          [60, 21, 0.64],
          [77, 25, 0.85],
          [98, 36, 0.91],
          [119, 40, 1],
          [133, 38, 0.85],
          [138, 36, 0.9],
          [140, 36, 0.9],
          [144, 31, 0.95],
          [148, 31, 0.81],
          [162, 34, 0.74],
          [168, 29, 0.87],
          [181, 30, 0.85],
          [190, 30, 0.8],
          [193, 37, 0.82],
          [205, 44, 0.9],
          [219, 47, 1],
          [234, 37, 1],
          [247, 25, 0.85],
          [252, 23, 0.64],
          [257, 23, 1],
        ],
        green,
        110,
        50,
        0.033
      )
      turn(
        [
          [251, 22, 0.8],
          [266, 22, 0.75],
          [303, 30, 0.89],
          [312, 32, 0.95],
          [335, 26, 1],
          [376, 21, 1],
          [460, 17, 1],
          [505, 19, 1],
          [536, 27, 0.91],
          [546, 27, 0.81],
          [552, 23, 0.74],
        ],
        green,
        84,
        50,
        0.032
      )
      // Pedestal - collars
      piece('wood')
      for (const [y, r, d, c] of [
        [61, 21, 2, gold],
        [140, 36, 3, celadon],
        [152, 31, 5, jasper],
        [161, 34, 2, gold],
        [186, 34, 4, jasper],
        [191, 36, 2, bright],
        [248, 24, 3, jasper],
        [256, 25, 2, gold],
        [265, 23, 3, celadon],
        [534, 27, 3, gold],
        [543, 28, 3, jasper],
      ])
        torus(y, r, d, c)
      // Fluted cup and connector
      piece('wood')
      turn(
        [
          [548, 23, 0.85],
          [556, 26, 1],
          [575, 27, 0.96],
          [596, 23, 0.7],
          [606, 21, 0.82],
          [611, 16, 0.92],
        ],
        jasper,
        32,
        40,
        0.067
      )
      sweep((t) => [[lerp(-53, 53, t), 590, 0], 16, 16], 14, 28, pewter, Y)
      for (let side of [-1, 1]) {
        gem([54 * side, 590, 0], Z, Y, 14, 14, 5, gold, 24, 10)
        oval([54 * side, 590, 0], Y, Z, 14, 14, 1.2, dark)
        gem([59 * side, 590, 0], Z, Y, 5, 5, 2, dark)
        vine(
          [
            [60 * side, 587, -2, 1],
            [60 * side, 593, 2, 1],
          ],
          bright,
          5,
          6,
          X
        )
      }

      function lerp(x, y, u) {
        return x + (y - x) * u
      }
      // Back - estimated mounting rail
      piece('wood')
      sweep((t) => [top(0, lerp(-105, 108, t), -26), 42, 13], 10, 24, oak, nn)
      sweep((t) => [top(0, lerp(-72, 70, t), -30), 34, 13], 12, 24, jasper, nn)
      for (let s of [-1, 1]) {
        sweep((t) => [top(32 * s, -6, lerp(-60, -27, t)), 17, 8], 12, 20, jasper, Y)
        gem(top(32 * s, -6, -59), up, nn, 16, 16, 8, jasper, 24, 14)
        oval(top(0, 82 * s, -39), X, up, 8, 8, 2, pewter)
        gem(top(0, 82 * s, -39), X, up, 6, 6, 3, brown)
      }
      for (let k = 0; k < 3; k++) {
        const a = 0.061 + (k * T) / 3,
          U = [sin(a), 0, cos(a)],
          V = norm(cross(U, Y)),
          leg = (x, y, z = 0) => add(add(mul(U, x * 1.09), mul(Y, y)), mul(V, z)),
          hand = (P, c, step = 32, seg = 12, f = 0) =>
            vine(
              P.map((q) => [...leg(q[0], q[1], q[2]), ...q.slice(3)]),
              c,
              step,
              seg,
              V,
              f
            )
        // Tripod +(k+1)+ - scroll
        piece('wood')
        const profile = [
          [19, 133, 0, 21, 22, 0.85],
          [42, 122, 0, 26, 23, 0.92],
          [70, 115, 0, 20, 20, 0.96],
          [103, 114, 0, 18, 18, 1],
          [135, 119, 0, 22, 22, 1],
          [162, 116, 0, 25, 20, 0.99],
          [181, 101, 0, 24, 18, 1.05],
          [194, 78, 0, 20, 17, 1],
          [201, 49, 0, 16, 15, 0.91],
          [197, 31, 0, 14, 16, 0.87],
          [186, 23, 0, 14, 16, 0.79],
          [176, 30, 0, 8, 10, 0.81],
        ]
        hand(profile, green, 108, 24, 0.04)
        hand(
          [
            [21, 81, 0, 12, 14],
            [52, 90, 0, 15, 16],
            [78, 97, 0, 9, 11],
            [96, 105, 0, 6, 6],
          ],
          jasper,
          24,
          16
        )
        hand(
          [
            [36, 135, 0, 10, 12],
            [63, 137, 0, 10, 11],
            [92, 131, 0, 5, 8],
            [116, 132, 0, 4, 5],
          ],
          celadon,
          24,
          12
        )
        gem(leg(191, 12), X, Z, 18, 17, 11, oak, 22, 10)
        sweep((t) => [leg(191, lerp(0, 10, t)), lerp(11, 14, t), lerp(11, 14, t)], 6, 20, dark, X)
        // Tripod +(k+1)+ - carved edges
        piece('wood')
        for (let side of [-1, 1]) {
          hand(
            profile.map(([x, y, z, r, h], j) => [x, y, side * h * 0.962, 2.9, 2.8, 0.9 + sin((j * PI) / 13) * 0.18]),
            celadon,
            80,
            8
          )
          hand(
            [
              [31, 117, 20 * side, 4],
              [51, 110, 21 * side, 6],
              [68, 111, 19 * side, 5],
              [80, 118, 18 * side, 3],
              [80, 127, 16 * side, 2],
              [75, 129, 15 * side, 1],
            ],
            jasper,
            24,
            9
          )
          hand(
            [
              [143, 131, 16 * side, 4],
              [152, 122, 19 * side, 8],
              [168, 111, 19 * side, 9],
              [179, 98, 17 * side, 9],
              [191, 73, 17 * side, 5],
              [194, 54, 15 * side, 2],
            ],
            jasper,
            32,
            10
          )
          hand(
            [
              [105, 113, 18 * side, 1],
              [134, 119, 22 * side, 2],
              [162, 117, 21 * side, 2],
              [188, 90, 19 * side, 2],
              [197, 64, 15 * side, 1],
            ],
            gold,
            42,
            7
          )
          oval(leg(188, 28, 14 * side), U, Y, 8.5, 8, 2, gold, 22)
          gem(leg(188, 28, 14 * side), U, Y, 6, 6, 4, jasper)
        }
        hand(
          [
            [102, 130, 0, 1],
            [133, 140, 0, 3.4],
            [165, 140, 0, 4],
            [197, 118, 0, 4],
            [213, 84, 0, 3],
            [216, 52, 0, 2],
            [211, 28, 0, 1],
          ],
          jasper,
          48,
          8
        )
        for (let s of [-1, 1])
          hand(
            [
              [137, 138, 0, 1],
              [164, 137, s * 11, 5],
              [188, 116, s * 13, 5],
              [208, 84, s * 8, 2.7],
              [217, 57, 0, 1],
            ],
            celadon,
            42,
            8
          )
      }
      // Carved leaves around the hub
      piece('wood')
      for (let i = 0; i < 10; i++) {
        const a = (i * T) / 10,
          x = sin(a),
          z = cos(a),
          u = [x, 0, z],
          v = [z, 0, -x]
        const nodes = [
          [34, 191, 2],
          [44, 203, 7],
          [48, 216, 10],
          [41, 231, 8],
          [30, 241, 2],
        ]
        for (let s of [0, -1, 1])
          vine(
            nodes.map(([r, y, w], j) => [
              ...add(mul(u, r + 1), add(mul(Y, y), mul(v, s * w * 0.58))),
              s ? w * 0.46 : w * 0.6,
              s ? 2.2 : 4,
            ]),
            s ? green : jasper,
            22,
            8,
            u
          )
      }

      const R = 390,
        m = 128
      function radius(a) {
        return R - 13.5 * pow(0.5 - 0.5 * cos(a * 16), 2) + 3.2 * cos(a * 8) + 3 * cos(a * 4)
      }
      function panel(d, z, c) {
        let n = G.p.length / 3
        for (let j = 0; j < m; j++) {
          const a = (T * j) / m,
            r = radius(a) + d
          vert(top(cos(a) * r, sin(a) * r, z), c)
        }
        return n
      }
      // Scalloped panel - shaped edge
      piece('wood')
      const prof = [
        [-15, -25, jasper],
        [-9, -25, brown],
        [-5, -24, oak],
        [-2, -21, oak],
        [1, -17, oak],
        [2, -13, dark],
        [1, -10, oak],
        [-1, -7, brown],
        [-4, -5, oak],
        [-5, -3, jasper],
        [-6, 1, jasper],
        [-8, 3, celadon],
        [-10, 4, cream],
        [-13, 4, cream],
        [-16, 3, cream],
        [-18, 1, celadon],
        [-21, 0, celadon],
      ]
      let ring
      for (let j = 0; j < prof.length; j++) {
        const n = panel(...prof[j])
        if (j) bridge(ring, n, m)
        else lid(n, m, top(0, 0, -25), jasper, false)
        ring = n
      }
      // Scalloped panel - inner lip and outside bead
      piece('gilt')
      for (let [d, z, w, c] of [
        [-5, 1, 2.3, gold],
        [-17, 2, 1.4, bright],
        [1, -17, 1.5, brown],
      ]) {
        sweep(
          (t) => {
            const a = T * t,
              r = radius(a) + d
            return [top(cos(a) * r, sin(a) * r, z), w, w, 0.89 + 0.1 * cos(a * 17) + 0.07 * cos(a * 57)]
          },
          m,
          9,
          c,
          nn,
          0,
          true,
          1
        )
      }
      // Paint the original layered brush paths into one mipmapped surface.
      // Flattening their depth into paint order avoids shimmer at grazing angles.
      piece('paint')
      const base = [207, 215, 190],
        field = [184, 197, 177]
      const sheet = document.createElement('canvas')
      sheet.width = sheet.height = 768
      const g = sheet.getContext('2d')
      g.setTransform(1, 0, 0, -1, 384, 384)
      const color = (c) => 'rgb(' + c.map((v) => Math.round(clamp(v, 0, 255))).join(',') + ')'
      const wash = g.createRadialGradient(0, 0, 0, 0, 0, 380)
      wash.addColorStop(0, color(base))
      wash.addColorStop(0.75, color(mix(base, field, 0.4)))
      wash.addColorStop(1, color(mul(field, 0.91)))
      g.fillStyle = wash
      g.fillRect(-384, -384, 768, 768)
      function stripe(d, w, c) {
        g.beginPath()
        for (let i = 0; i < m; i++) {
          const a = (T * i) / m,
            r = radius(a) - d
          g.lineTo(cos(a) * r, sin(a) * r)
        }
        g.closePath()
        g.strokeStyle = color(mix(c, field, 0.32))
        g.lineWidth = w
        g.stroke()
      }
      stripe(27, 2.4, brown)
      stripe(31, 1.5, cream)
      stripe(38, 1.1, green)
      const moss = [98, 126, 102],
        sage = [129, 148, 114],
        pale = [167, 182, 144],
        umber = [136, 119, 85],
        peach = [232, 171, 140],
        ochre = [198, 145, 80],
        chalk = [247, 232, 198],
        rose = [217, 138, 132],
        madder = [164, 80, 80],
        lily = [247, 215, 195],
        sea = [91, 126, 127],
        blue = [115, 124, 150],
        flax = [208, 198, 135]

      const paint = []
      function layer(z, draw) {
        paint.push([z, draw])
      }
      function stroke(path, width, tint, z, steps = 18, end = 0.12) {
        layer(z, () => {
          g.beginPath()
          for (let side of [-1, 1])
            for (let i = 0; i <= steps; i++) {
              const t = side === 1 ? i / steps : 1 - i / steps,
                [x, y, r = 1] = spline(path, t),
                a = spline(path, clamp(t - 0.001)),
                b = spline(path, clamp(t + 0.001))
              const dx = b[0] - a[0],
                dy = b[1] - a[1],
                w = (width * r * (end + (1 - end) * pow(sin(t * PI), 0.43))) / (Math.hypot(dx, dy) || 1)
              g.lineTo(x - side * w * dy, y + side * w * dx)
            }
          g.fillStyle = color(tint)
          g.fill()
        })
      }

      function blade(x, y, a, len, w, curve, z, c, d, petal = false, N = 8, fade = 0.16) {
        const u = cos(a),
          v = sin(a)
        layer(z, () => {
          g.beginPath()
          for (let k of [-1, 1])
            for (let j = 0; j <= N; j++) {
              const t = k === 1 ? j / N : 1 - j / N,
                h = pow(sin(PI * t), petal ? 0.54 : 0.8),
                r = w * (0.02 + h * (petal ? 0.45 + t * 1.3 : 1.3 - 0.7 * t)) * (1 + (rnd() - 0.5) * 0.16)
              const e = len * t,
                f = curve * sin(PI * t) + k * r
              g.lineTo(x + e * u - f * v, y + e * v + f * u)
            }
          const grad = g.createLinearGradient(x, y, x + len * u, y + len * v)
          grad.addColorStop(0, color(mix(c, base, fade)))
          grad.addColorStop(1, color(mix(d, base, fade)))
          g.fillStyle = grad
          g.fill()
        })
      }

      function paintDot(x, y, r, z, c, tilt = 1) {
        layer(z, () => {
          g.beginPath()
          g.ellipse(x, y, r, r * tilt, 0, 0, T)
          g.fillStyle = color(c)
          g.fill()
        })
      }

      function leaf(x, y, a, r, z, small = false) {
        const c = mix(moss, sea, rnd() * 0.76),
          d = mix(sage, pale, rnd()),
          curve = r * (rnd() - 0.5) * 0.32
        blade(x, y, a, r, r * (0.09 + 0.16 * rnd()), curve, z, c, d, false, small ? 5 : 9, small ? 0.41 : 0.2)
        if (!small) {
          const u = cos(a),
            v = sin(a)
          stroke(
            [
              [x, y],
              [x + 0.46 * u * r - v * curve, y + 0.46 * v * r + u * curve],
              [x + 0.88 * u * r - v * curve * 0.33, y + 0.88 * v * r + u * curve * 0.33],
            ],
            0.72,
            pale,
            z + 0.008,
            5
          )
        }
      }

      function twig(path, w, count, len, z, small = false) {
        stroke(path, w, small ? pale : mix(moss, umber, 0.52), z, small ? 10 : 26)
        for (let i = 0; i < count; i++) {
          const t = 0.15 + (0.84 * (i + rnd() * 0.38)) / count,
            p = spline(path, t),
            q = spline(path, t + 0.01),
            a = Math.atan2(q[1] - p[1], q[0] - p[0]),
            sgn = i % 2 ? 1 : -1
          leaf(
            p[0],
            p[1],
            a + sgn * (0.55 + 0.67 * rnd()),
            len * (1.2 - 0.45 * t) * (0.68 + rnd() * 0.51),
            z + 0.016 + 0.006 * i,
            small
          )
        }
      }
      // Painted border - leaf trails
      for (let i = 0; i < 16; i++) {
        const a = (i * T) / 16,
          N = [cos(a), sin(a)],
          U = [-sin(a), cos(a)]
        const f = (x, y) => [U[0] * x + N[0] * y, U[1] * x + N[1] * y]
        for (let s of [-1, 1]) {
          const t = [f(0, 329), f(s * 24, 340), f(s * 44, 337), f(s * 61, 326)]
          twig(t, 0.9, 4, 9, 0.125, true)
          const [x, y] = f(0, 333)
          blade(x, y, a + s * 0.67, 15, 3, s * 2, 0.178, green, pale, false, 5, 0.46)
          blade(x, y, a + PI + s * 0.83, 18, 2.6, -s * 2, 0.19, rose, chalk, false, 5, 0.48)
        }
        const [x, y] = f(0, 332)
        paintDot(x, y, 3, 0.201, mix(ochre, base, 0.42))
      }
      // Painted sprays - arching stems and leaves
      const branches = [
        [
          [
            [-8, -135],
            [14, -69],
            [-28, 5],
            [-64, 94],
            [-66, 167],
            [-114, 235],
          ],
          3.1,
          13,
          44,
        ],
        [
          [
            [48, -132],
            [34, -81],
            [58, -52],
            [123, -44],
            [188, -73],
            [243, -53],
          ],
          2.1,
          10,
          40,
        ],
        [
          [
            [92, -174],
            [14, -107],
            [-82, -69],
            [-141, -14],
            [-224, 18],
          ],
          2.4,
          11,
          52,
        ],
        [
          [
            [-111, -175],
            [-98, -95],
            [-39, -57],
            [16, -8],
            [84, 68],
            [172, 100],
          ],
          2.2,
          11,
          54,
        ],
        [
          [
            [10, -55],
            [19, -17],
            [50, 88],
            [55, 161],
            [26, 217],
            [37, 256],
          ],
          1.9,
          10,
          38,
        ],
        [
          [
            [-96, 3],
            [-152, 22],
            [-182, 74],
            [-176, 158],
          ],
          1.6,
          8,
          28,
        ],
        [
          [
            [81, -64],
            [169, -109],
            [191, -157],
            [159, -207],
          ],
          1.7,
          8,
          31,
        ],
        [
          [
            [21, -70],
            [55, -133],
            [23, -197],
            [63, -260],
          ],
          1.7,
          11,
          33,
        ],
        [
          [
            [-28, -42],
            [-81, -57],
            [-155, -101],
            [-203, -98],
          ],
          1.6,
          8,
          29,
        ],
        [
          [
            [33, 31],
            [82, 23],
            [113, 16],
            [181, 37],
            [220, 74],
          ],
          1.9,
          8,
          30,
        ],
        [
          [
            [-37, 57],
            [-101, 88],
            [-128, 141],
            [-104, 190],
          ],
          1.6,
          6,
          25,
        ],
        [
          [
            [4, -82],
            [-6, -151],
            [-55, -200],
            [-106, -213],
          ],
          1.1,
          9,
          25,
        ],
        [
          [
            [-88, 11],
            [-181, 13],
            [-242, -14],
            [-266, -38],
          ],
          1.05,
          9,
          21,
        ],
        [
          [
            [91, 104],
            [116, 134],
            [160, 143],
            [196, 162],
          ],
          1.3,
          8,
          18,
        ],
        [
          [
            [-71, 120],
            [-28, 145],
            [-14, 183],
            [-24, 255],
          ],
          1.2,
          7,
          23,
        ],
      ]
      branches.forEach(([p, w, n, l], i) => twig(p, w, n, l, 0.23 + i * 0.005))
      for (let i = 0; i < 18; i++) {
        let a = (T * i) / 18,
          x = cos(a),
          y = sin(a),
          s = i % 2 ? -1 : 1,
          r = 150 + rnd() * 80
        const P = (k, j) => [r * (x * k - y * j), r * (y * k + x * j)]
        const p = [P(0.43, 0.23 * s), P(0.85, 0.13 * s), P(1, 0.23 * s), P(1.2, 0.1 * s)]
        twig(p, 0.75, 7, 13, 0.47 + 0.004 * i, true)
        for (let j = 0; j < 5; j++) {
          const [x, y] = spline(p, (j + 5) / 10)
          paintDot(x + rnd() * 17 - 8, y + rnd() * 14 - 7, 1.9 + rnd() * 1.7, 0.65, rnd() < 0.5 ? chalk : mix(ochre, base, 0.28))
        }
      }
      // Painted sprays - small flowers
      function floret(x, y, r, c, n = 6, shade = madder, fade = 0.1) {
        const a = T * rnd(),
          z = 0.703 + rnd() * 0.03
        for (let i = 0; i < n; i++) {
          const b = a + (i * T) / n
          blade(x, y, b, r * (0.83 + 0.3 * rnd()), r * 0.23, r * 0.065, z + 0.005 * i, shade, c, true, 6, fade)
        }
        paintDot(x, y, 0.25 * r, 0.85, umber)
        paintDot(x + r * 0.05, y + r * 0.02, 0.17 * r, 0.86, flax)
      }
      for (let [x, y, r, c] of [
        [-108, 199, 19, peach],
        [-168, 136, 11, rose],
        [-131, 77, 15, chalk],
        [41, 191, 13, lily],
        [-131, -101, 24, peach],
        [156, -117, 16, lily],
        [115, 52, 18, blue],
        [-134, -31, 13, lily],
        [41, -176, 16, peach],
        [-184, 12, 15, chalk],
        [127, 121, 12, chalk],
        [130, -53, 18, peach],
        [-39, -76, 24, chalk],
        [-66, 49, 16, blue],
        [63, 46, 18, lily],
      ]) {
        for (let j = 0; j < 4; j++) {
          const a = j * 2.4,
            r1 = r * (1.46 + rnd() * 0.55)
          floret(x + r1 * cos(a), y + r1 * sin(a), r * (0.33 + rnd() * 0.3), c, 5, mix(umber, c, 0.29), 0.22)
        }
        floret(x, y, r, c, 7, c === blue ? sea : madder, 0.13)
      }
      // Painted sprays - layered blossoms
      function bloom(x, y, r, deep, middle, light, angle) {
        for (let i = 0; i < 5; i++) {
          const k = [1, 0.81, 0.59, 0.38, 0.225][i],
            n = [8, 8, 6, 5, 4][i],
            phase = angle + 0.95 * i
          for (let j = 0; j < n; j++) {
            let a = phase + (j * T) / n + rnd() * 0.12,
              d = r * k,
              z = 0.92 + 0.13 * i + 0.015 * j
            const u = cos(a),
              v = sin(a),
              c = mix(deep, middle, (1 - i * 0.16) * (0.18 + rnd() * 0.34)),
              f = mix(light, middle, clamp(rnd() * 0.54 + i * 0.08 - v * 0.19))
            const px = x + i * 1.28 + v * d * 0.135,
              py = y + i * 2.2 - u * d * 0.135
            blade(px, py, a + 0.24, d * (0.87 + 0.18 * rnd()), d * (0.32 + i * 0.021), d * 0.105, z, c, f, true, 10, 0.13)
            let pt = (l, b) => [px + d * (u * l - v * b), py + d * (v * l + u * b)]
            stroke([pt(0.68, -0.094), pt(0.83, 0.13), pt(0.84, 0.31), pt(0.68, 0.505)], d * 0.031, f, z + 0.007, 8)
          }
        }
        for (let j = 0; j < 10; j++)
          paintDot(
            x + 4 + (rnd() - 0.5) * r * 0.22,
            y + 10 + (rnd() - 0.5) * r * 0.22,
            r * 0.03,
            1.63 + 0.007 * j,
            j % 2 ? ochre : madder
          )
      }
      bloom(-35, 97, 48, [139, 80, 71], rose, lily, -0.28)
      bloom(-79, -5, 43, [119, 97, 89], [217, 181, 132], chalk, 1.2)
      bloom(54, 109, 31, [161, 121, 83], peach, chalk, 0.4)
      bloom(72, -69, 45, [134, 74, 86], [220, 131, 128], chalk, 1.5)
      bloom(11, 16, 57, [138, 69, 71], [217, 129, 122], [248, 205, 181], -2.1)
      bloom(-2, -112, 26, [134, 87, 93], rose, lily, 1.16)
      paint.sort((a, b) => a[0] - b[0])
      for (const [, draw] of paint) draw()
      G.map = new THREE.CanvasTexture(sheet)
      G.map.colorSpace = THREE.SRGBColorSpace
      G.map.anisotropy = 4
      G.uv = [0.5, 0.5]
      const chalkWhite = [255, 255, 255],
        hub = vert(top(0, 0, 0), chalkWhite)
      for (let i = 0; i < m; i++) {
        const a = (T * i) / m,
          r = radius(a) - 20,
          x = cos(a) * r,
          y = sin(a) * r
        vert(top(x, y, 0), chalkWhite)
        G.uv.push(0.5 + x / 768, 0.5 + y / 768)
      }
      for (let i = 0; i < m; i++) tri(hub, hub + i + 1, hub + 1 + ((i + 1) % m))
      let maxY = 0
      for (const { p } of groups.values()) for (let i = 1; i < p.length; i += 3) maxY = max(maxY, p[i])
      return finish(groups, [1 / maxY, 1 / maxY, 1 / maxY])
    }
  }
  // Gilt looking glass and paired blue-glass candle brackets.
  // Build them together, but keep separate batches for their individual inspections.
  function lookingGlass() {
    const { sin, cos, PI, hypot, abs, min, max, floor, pow } = Math,
      T = PI * 2
    const clamp = (v, a = 0, b = 1) => max(a, min(v, b))
    const sp = (v, k) => Math.sign(v) * pow(abs(v), k)
    const sub = (a, b) => a.map((v, i) => v - b[i])
    const add = (a, b) => a.map((v, i) => v + b[i])
    const mul = (a, b) => a.map((v) => v * b)
    const cross = ([x, y, z], [i, j, k]) => [y * k - z * j, z * i - x * k, x * j - y * i]
    const unit = (v) => mul(v, 1 / (hypot(...v) || 1))

    const frame = new Map(),
      sconces = new Map()
    const pigments = [
      [211, 149, 61],
      [120, 71, 25],
      [153, 187, 199],
      [40, 108, 157],
      [238, 224, 184],
      [84, 45, 24],
      [231, 184, 94],
      [88, 104, 88],
      [202, 216, 210],
    ]
    let mat, P, N, F, C
    function group(material = 0, bracket = false) {
      mat = material
      const finish = ['gilt', 'gilt', 'silver', 'glass', 'wood', 'wood', 'gilt', 'wood', 'glass'][mat]
      ;({ p: P, n: N, i: F, c: C } = batch(bracket ? sconces : frame, finish))
    }

    function vert([x, y, z, c = 1]) {
      const k =
          sin(x * 0.033 + sin(y * 0.083) + z * 0.065) +
          0.45 * sin(y * 0.19 + z * 0.063) +
          0.23 * cos(z * 0.32 + x * 0.22 + y * 0.38),
        a = (mat === 2 || mat === 8 ? 0 : 0.07) * k

      const [r, g, b] = pigments[mat],
        shade = c * (1 + (mat === 2 ? 0.011 : 0.035) * k)
      P.push(x + a, y + 0.7 * a, z + 0.9 * a)
      C.push(r * shade, g * shade, b * shade)
      N.push(0, 0, 0)
      return P.length / 3 - 1
    }

    function tri(a, b, c) {
      const A = a * 3,
        B = b * 3,
        D = c * 3,
        x = P[B] - P[A],
        y = P[B + 1] - P[A + 1],
        z = P[B + 2] - P[A + 2],
        i = P[D] - P[A],
        j = P[D + 1] - P[A + 1],
        k = P[D + 2] - P[A + 2],
        nx = y * k - z * j,
        ny = z * i - x * k,
        nz = x * j - y * i
      if (nx * nx + ny * ny + nz * nz < 1e-12) return
      F.push(a, b, c)
      for (const n of [A, B, D]) {
        N[n] += nx
        N[n + 1] += ny
        N[n + 2] += nz
      }
    }

    function shell(m, n, cb) {
      const cap = (r, rev) => {
        for (let i = 1; i < m - 1; i++) rev ? tri(r[0], r[i + 1], r[i]) : tri(r[0], r[i], r[i + 1])
      }
      let prev
      for (let j = 0; j <= n; j++) {
        let ring = [],
          v = cb(j / n, j)
        for (let i = 0; i < m; i++) ring.push(vert(v((T * i) / m)))
        if (!prev) cap(ring, true)
        else
          for (let i = 0; i < m; i++) {
            let k = (i + 1) % m,
              A = prev[i],
              B = prev[k],
              D = ring[i],
              E = ring[k]
            tri(A, B, D)
            tri(B, E, D)
          }
        if (j === n) cap(ring, false)
        prev = ring
      }
    }
    const X = [1, 0, 0],
      Y = [0, 1, 0],
      Z = [0, 0, 1]
    function ball(o, r, c = 1, k = 1, U = X, V = Y, m = 12, n = 8) {
      const W = cross(U, V)
      if (m <= 9) {
        const cap = vert([...add(o, mul(W, r[2])), c * 1.07])
        for (let j = 0; j < 6; j++) {
          const a = (j * PI) / 3
          vert([...add(o, add(mul(U, r[0] * cos(a)), mul(V, r[1] * sin(a)))), 0.87 * c])
        }
        for (let j = 0; j < 6; j++) tri(cap, cap + 1 + j, cap + 1 + ((j + 1) % 6))
        return
      }
      shell(max(4, Math.round(m * 0.38)), max(2, Math.round(n * 0.42)), (t) => {
        let b = (t - 0.5) * (PI - 0.045),
          h = sp(sin(b), k),
          s = sp(cos(b), k)
        return (a) => [
          ...add(o, add(mul(W, h * r[2]), add(mul(U, s * sp(cos(a), k) * r[0]), mul(V, s * sp(sin(a), k) * r[1])))),
          c,
        ]
      })
    }
    function spline(arr, t) {
      let f = clamp(t) * (arr.length - 1),
        i = min(arr.length - 2, floor(f)),
        u = f - i,
        a = arr[max(i - 1, 0)],
        b = arr[i],
        c = arr[i + 1],
        d = arr[min(i + 2, arr.length - 1)]
      return b.map(
        (x, k) => x + 0.5 * u * (c[k] - a[k] + u * (2 * a[k] - 5 * x + 4 * c[k] - d[k] + u * (3 * (x - c[k]) + d[k] - a[k])))
      )
    }
    function tube(pts, ref, c = 1, m = 10) {
      shell(max(3, Math.round(m * 0.4)), Math.ceil((pts.length - 1) * 1.6), (t) => {
        let [x, y, z, r, w = r] = spline(pts, t),
          dir = unit(sub(spline(pts, t + 0.002), spline(pts, t - 0.002)).slice(0, 3)),
          u = unit(cross(ref, dir)),
          v = cross(dir, u)
        return (a) => [...add([x, y, z], add(mul(u, cos(a) * max(0.2, r)), mul(v, sin(a) * max(0.2, w)))), c]
      })
    }
    function mould(hw, hh, cy, prof, oval = false, ox = 0) {
      let rows = []
      for (let j = 0; j < prof.length; j++) {
        let [d, z, col = 1] = prof[j],
          r = hw + d,
          h = hh + d,
          row = []
        if (oval)
          for (let i = 0; i < 28; i++) {
            let a = (i * T) / 28
            row.push(vert([ox + r * cos(a), cy + h * sin(a), z, col]))
          }
        else
          for (let [s, t] of [
            [1, 1],
            [-1, 1],
            [-1, -1],
            [1, -1],
          ]) {
            let pairs = [
              [s * r, t * (h - 0.75)],
              [s * (r - 0.25), t * (h - 0.25)],
              [s * (r - 0.75), t * h],
            ]
            if (s !== t) pairs.reverse()
            for (let [a, b] of pairs) row.push(vert([ox + a, cy + b, z, col]))
          }
        rows.push(row)
      }
      for (let j = 0; j < rows.length; j++) {
        let a = rows[j],
          b = rows[(j + 1) % rows.length]
        for (let i = 0; i < a.length; i++) {
          let k = (i + 1) % a.length
          tri(a[i], a[k], b[i])
          tri(a[k], b[k], b[i])
        }
      }
    }
    function lathe(x, z, prof, col = 1, m = 30, F = 0) {
      shell(max(8, Math.round(m * 0.6)), prof.length - 1, (t, j) => (a) => {
        let [y, r, c = col] = prof[j]
        r *= 1 + F * cos(a * 8)
        return [x + r * cos(a), y, z - r * sin(a), c]
      })
    }
    // The two long rows contain more than a thousand seeds. A four-sided
    // rounded stud keeps their glints without a full sphere per bead.
    function bead(x, y, z, r, c = 1) {
      const cap = vert([x, y, z + 0.87 * r, 1.14 * c])
      for (let j = 0; j < 4; j++) vert([x + r * cos((j * PI) / 2), y + r * sin((j * PI) / 2), z - 0.32 * r, 0.84 * c])
      for (let j = 0; j < 4; j++) tri(cap, cap + 1 + j, cap + 1 + ((j + 1) % 4))
    }

    function leaf(path, width = 5, col = 1, lobes = 3) {
      const pts = path
      shell(6, 7, (t) => {
        let [x, y, z] = spline(pts, t),
          d = sub(spline(pts, t + 0.003), spline(pts, t - 0.003)),
          n = unit([-d[1], d[0], 0]),
          p = unit(d),
          v = unit(cross(p, n)),
          L = pow(sin(PI * (0.006 + t * 0.988)), 0.85),
          h = width * (0.15 + 0.85 * L)
        return (a) => {
          let u = cos(a),
            f = sin(a),
            l = sin(lobes * PI * 2 * t + abs(u) * 2.4)
          let w = width * L * (1 + 0.23 * l * abs(u)) * (0.78 + 0.42 * t)
          let zup =
            h *
            ((0.27 + 0.16 * abs(u)) * f +
              0.39 * pow(1 - abs(u), 7) * max(0, f) +
              0.12 * cos(14 * u) * max(0, f) +
              0.13 * l * u * u)
          let r = add([x, y, z], add(mul(n, u * w), add(mul(v, zup), mul(p, 0.27 * h * abs(u)))))
          return [...r, col * (0.89 + 0.28 * pow(1 - abs(u), 3) - 0.14 * abs(u) + 0.1 * l)]
        }
      })
    }
    function scroll(pts, c = 1) {
      tube(pts, Z, c, 12)
      let ridge = pts.map(([x, y, z, r]) => [x, y, z + r * 0.91, max(0.35, r * 0.21)])
      tube(ridge, Z, c * 1.17, 7)
    }

    function fan(x, y, z, r, h, sweep = 1, col = 1, n = 7) {
      for (let i = 0; i < n; i++) {
        let k = (i / (n - 1) - 0.5) * 2,
          u = k * r,
          v = h * (1 - 0.27 * k * k)
        let dir = unit([u, v, 0]),
          left = cross(dir, Z)
        ball(
          [x + u * 0.5, y + sweep * v * 0.5, z + 0.9 - abs(k)],
          [(r / n) * 1.24, hypot(v, u) * 0.51, 2.1],
          col * (1 - 0.09 * abs(k)),
          1,
          [sweep * left[0], left[1], 0],
          [dir[0], sweep * dir[1], 0],
          10,
          7
        )
      }
    }
    function flower(x, y, z, s, c = 1) {
      for (let j = 0; j < 8; j++) {
        let a = (j * T) / 8,
          dir = [cos(a), sin(a), 0]
        ball([x + 0.59 * s * dir[0], y + 0.59 * s * dir[1], z], [0.51 * s, 0.23 * s, 0.23 * s], c, 1, dir, cross(Z, dir), 8, 5)
      }
      bead(x, y, z + 1.5, s * 0.32, 1.14)
    }
    function base() {
      // Timber backing
      group(5)
      mould(115, 165, 190, [
        [25, -8, 0.8],
        [25, -3],
        [0, -3],
        [0, -8],
      ])
      ball([0, 190, -6], [117, 167, 2.9], 0.8, 0.055, X, Y, 44, 10)
      // Silvered plate
      group(2)
      // Tarnished backing remains visible in isolation and behind the live reflection.
      for (let j = 0; j <= 24; j++)
        for (let i = 0; i <= 16; i++) {
          const u = i / 8 - 1,
            v = j / 12 - 1,
            w = sin(i * 0.83 + cos(j * 0.79)) + cos(j * 0.77 + i * 0.91)
          const t = vert([117.3 * u, 190 + 167.2 * v, 1, 0.96 - 0.21 * pow(max(abs(u), abs(v)), 6) + 0.024 * w])
          if (i && j) {
            tri(t - 18, t - 17, t)
            tri(t - 18, t, t - 1)
          }
        }
      // Outer stepped rail
      group(1)
      mould(115, 165, 190, [
        [25, -4],
        [25, 2, 0.84],
        [25.8, 3],
        [25.6, 4, 1.23],
        [24.6, 5, 1.18],
        [22.6, 5, 0.9],
        [22.2, 7, 1.1],
        [20, 7.5, 1.1],
        [17, 4, 0.76],
        [13, 4, 0.68],
        [9, 5, 0.73],
        [6, 5, 0.65],
        [2, 3, 0.92],
        [1, 1, 0.85],
        [1, -4],
      ])
      // Fluted ovolo
      group(0)
      mould(115, 165, 190, [
        [23, 5],
        [22, 7],
        [21, 9],
        [19, 10.5],
        [16, 11],
        [13.5, 9, 0.85],
        [12, 7, 0.86],
        [11, 4, 0.76],
      ])
      mould(115, 165, 190, [
        [25, 3],
        [25, 4],
        [24.5, 5.3],
        [23.4, 5.5],
        [23, 4.2],
      ])
      // Inner bevel
      group(6)
      mould(115, 165, 190, [
        [11, 4, 0.7],
        [11, 6, 0.95],
        [9, 7, 0.92],
        [7, 7, 0.67],
        [6.5, 8, 0.9],
        [5, 8, 1.1],
        [4, 6, 0.78],
        [3, 6, 0.81],
        [2, 6.5],
        [0.75, 6],
        [0, 4, 0.75],
        [0, 1, 0.69],
        [0.8, 0, 0.63],
      ])
      // Acanthus rail
      group(0)
      for (let s of [-1, 1])
        for (let side = 0; side < 2; side++) {
          let l = side ? 182 : 132,
            n = Math.round(l / 4.65)
          let u = side ? [0, 1, 0] : [1, 0, 0],
            v = cross(Z, u)
          for (let j = 0; j < n; j++) {
            let a = ((j + 0.5) * 2 * l) / n - l,
              b = side ? [s * 132, 190 + a, 10.1] : [a, 190 + s * 182, 10.1]
            for (let k of [-1, 1]) {
              let dir = unit(add(u, mul(v, k * 0.9)))
              ball(add(b, mul(v, k * 1.96)), [4.48, 1.95, 1.64], 0.89 + 0.09 * cos(j * 1.6), 1, dir, cross(Z, dir), 8, 4)
            }
            bead(...add(b, [0, 0, 1.4]), 1.22, 1.17)
          }
        }
      // Two rows of seed beads
      group(6)
      for (let d of [3.6, 9.4])
        for (let s of [-1, 1]) {
          let w = 115 + d,
            h = 165 + d,
            r = d < 5 ? 0.88 : 1.32
          let rows = Math.round((2 * h) / (2.16 * r)),
            cols = Math.round((2 * w) / (2.16 * r))
          for (let j = 1; j < rows; j++) bead(s * w, 190 - h + (j * 2 * h) / rows, d < 5 ? 6.3 : 7, r, 0.98)
          for (let j = 0; j <= cols; j++) bead(-w + (j * 2 * w) / cols, 190 + s * h, d < 5 ? 6.3 : 7, r, 0.97)
        }
    }
    base()
    // Cartouche oval and stand
    group(0)
    mould(
      25,
      33,
      437,
      [
        [9, -1],
        [10, 2],
        [7, 8],
        [4, 10],
        [2, 9],
        [0, 7],
        [0, 1],
      ],
      true
    )
    for (let s of [-1, 1])
      scroll([
        [s * 39, 380, 6, 2],
        [s * 25, 383, 8, 5],
        [s * 11, 395, 8, 6],
        [s * 17, 404, 6, 4],
        [s * 21, 402, 8, 2],
      ])
    // Olive inset
    group(7)
    ball([0, 437, 3], [25.8, 34, 4], 0.8, 0.83, X, Y, 42, 12)
    // Abstract standing relief
    group(0)
    ball([-1, 452, 8], [4, 4.7, 2.2], 0.89)
    leaf(
      [
        [-1, 450, 8],
        [-2, 439, 9],
        [1, 426, 9],
        [-5, 419, 8],
      ],
      6,
      0.82,
      2
    )
    tube(
      [
        [-6, 416, 8, 1],
        [3, 417, 9, 2],
        [11, 416, 8, 1],
      ],
      Z,
      0.83
    )
    for (let s of [-1, 1])
      tube(
        [
          [0, 446, 8, 2],
          [s * 7, 441, 8, 2],
          [s * 10, 443 + s * 7, 8, 0.9],
        ],
        Z,
        0.93
      )
    // Oval beads and flutes
    group(6)
    mould(
      24,
      32,
      437,
      [
        [3, 8],
        [2, 11],
        [1, 11],
        [0, 9],
        [0, 6],
      ],
      true
    )
    for (let i = 0; i < 54; i++) {
      let a = (i * T) / 54,
        x = cos(a),
        y = sin(a)
      bead(27.7 * x, 437 + 35.7 * y, 10.35, 1.4)
      let d = unit([x + 0.15 * y, y - 0.15 * x, 0])
      ball([33 * x, 437 + 41 * y, 6], [5.7, 2.48, 3.1], 0.85 + 0.09 * sin(i * 0.63), 1, d, cross(Z, d), 9, 6)
    }
    // Crest sprays
    group(0)
    for (let s of [-1, 1]) {
      let reflect = (pts) => pts.map(([x, ...rest]) => [s * x, ...rest]),
        L = (pts, w, c = 1) => leaf(reflect(pts), w, c),
        S = (pts, c = 1) => scroll(reflect(pts), c)
      S([
        [2, 476, 4, 4],
        [10, 486, 7, 3],
        [12, 499, 6, 2.7],
        [8, 506, 6, 2.1],
        [4, 501, 6, 1.8],
        [6, 496, 7, 1.3],
      ])
      L(
        [
          [8, 483, 7],
          [20, 489, 6],
          [22, 497, 10],
        ],
        4.5
      )
      L(
        [
          [11, 488, 8],
          [20, 484, 8],
          [28, 487, 6],
        ],
        3.9
      )
      L(
        [
          [0, 476, 9],
          [9, 473, 9],
          [19, 475, 13],
        ],
        4.7
      )
      S([
        [13, 472, 2, 2],
        [28, 480, 1, 2.8],
        [42, 479, 3, 2.2],
        [49, 469, 0, 2.1],
        [46, 460, 2, 3],
        [39, 462, 2, 2.3],
        [41, 467, 3, 1.3],
      ])
      S([
        [28, 414, 3, 3],
        [48, 427, 3, 4],
        [51, 445, 5, 4],
        [43, 453, 5, 3],
        [36, 447, 6, 2.3],
        [41, 442, 7, 2],
      ])
      L(
        [
          [42, 421, 5],
          [55, 435, 7],
          [58, 447, 9],
          [65, 455, 3],
        ],
        6.8
      )
      L(
        [
          [48, 431, 7],
          [60, 432, 7],
          [70, 445, 10],
        ],
        5.6
      )
      S([
        [16, 396, 4, 4],
        [44, 398, 6, 5],
        [67, 411, 6, 6],
        [89, 411, 6, 4],
        [95, 402, 5, 4],
        [89, 395, 7, 3.4],
        [84, 398, 9, 1],
      ])
      L(
        [
          [26, 397, 9],
          [45, 404, 9],
          [51, 415, 11],
          [69, 419, 7],
        ],
        8
      )
      L(
        [
          [37, 398, 9],
          [52, 394, 8],
          [69, 399, 10],
          [73, 409, 7],
        ],
        6,
        0.91
      )
      L(
        [
          [19, 395, 9],
          [37, 387, 10],
          [56, 386, 7],
        ],
        5.9
      )
      S([
        [98, 380, 4, 3],
        [81, 388, 3, 4],
        [76, 403, 2, 3],
        [84, 418, 4, 3.3],
        [107, 426, 3, 4],
        [124, 421, 4, 4],
        [130, 409, 5, 3.6],
        [121, 403, 6, 3.4],
        [117, 409, 6, 1.4],
      ])
      L(
        [
          [81, 415, 7],
          [94, 426, 8],
          [111, 429, 6],
          [118, 436, 4],
        ],
        5
      )
      L(
        [
          [100, 424, 6],
          [100, 434, 6],
          [110, 442, 6],
        ],
        4
      )
      S([
        [106, 378, 6, 4],
        [116, 391, 5, 4],
        [143, 398, 5, 3],
        [157, 391, 5, 2],
      ])
      L(
        [
          [101, 383, 8],
          [119, 394, 10],
          [127, 394, 10],
          [142, 405, 7],
        ],
        6.7
      )
      L(
        [
          [107, 383, 8],
          [126, 385, 11],
          [142, 382, 10],
        ],
        6
      )
      S([
        [28, 381, 5, 1.5],
        [63, 387, 7, 2],
        [72, 382, 5, 2],
        [69, 379, 6, 1.5],
      ])
    }
    fan(0, 378, 9, 19, 24, 1, 1, 9)
    flower(0, 393, 13, 8)
    leaf(
      [
        [0, 472, 8],
        [-1, 495, 8],
        [2, 508, 8],
        [1, 518, 9],
      ],
      5
    )
    for (let i = 0; i < 7; i++) bead(0.4, 478 + i * 5, 12, 1.86)
    bead(1, 515, 10, 3.6)
    for (let s of [-1, 1]) {
      let reflect = (pts) => pts.map(([x, y, ...rest]) => [s * x, y, ...rest]),
        L = (pts, w, c = 1) => leaf(reflect(pts), w, c),
        S = (pts, c = 1) => scroll(reflect(pts), c)
      // pierced shoulder
      group(0)
      let e = s < 0 ? -8 : 7
      S(
        [
          [137, 305, 5, 3],
          [154, 326, 5, 4],
          [167, 354, 4, 5],
          [177, 379, 4, 4],
          [169, 402 + e, 3, 3],
          [151, 411 + e, 3, 4],
          [132, 400, 5, 4],
          [137, 385, 4, 3],
          [144, 388, 5, 2],
        ],
        0.82
      )
      S(
        [
          [138, 357, 8, 4],
          [159, 370, 6, 3],
          [165, 390, 7, 2],
          [154, 396, 7, 3],
          [148, 391, 7, 2],
        ],
        1
      )
      S([
        [129, 365, 9, 2],
        [139, 377, 12, 4],
        [146, 370, 9, 4],
        [146, 357, 10, 5],
        [138, 340, 9, 2],
      ])
      L(
        [
          [140, 305, 5],
          [158, 328, 7],
          [155, 346, 10],
          [163, 355, 11],
        ],
        7
      )
      L(
        [
          [147, 320, 9],
          [144, 342, 12],
          [151, 353, 13],
        ],
        6.7
      )
      L(
        [
          [167, 352, 8],
          [177, 370, 6],
          [173, 393, 9],
          [182, 403 + e, 10],
        ],
        8
      )
      L(
        [
          [168, 387, 6],
          [178, 408 + e, 9],
          [187, 423 + e, 9],
          [192, 437 + e, 11],
        ],
        8
      )
      L(
        [
          [172, 403 + e, 8],
          [167, 421 + e, 11],
          [176, 436 + e, 8],
        ],
        7
      )
      L(
        [
          [173, 401 + e, 6],
          [187, 407 + e, 10],
          [197, 419 + e, 8],
        ],
        7
      )
      if (s > 0) fan(159, 407, 8, 14, 21, 1, 1.06, 7)
      else
        L(
          [
            [155, 406, 9],
            [140, 412, 12],
            [148, 425, 8],
          ],
          6
        )
      flower(132 * s, 372, 13, 9)
      // scroll knot
      group(0)
      S([
        [138, 291, 2, 2],
        [144, 277, 3, 4],
        [155, 264, 5, 3],
        [151, 249, 5, 3],
        [143, 253, 7, 2],
      ])
      S([
        [137, 275, 5, 2],
        [146, 258, 6, 3],
        [151, 240, 8, 4],
        [172, 221, 6, 4],
        [178, 200, 4, 5],
        [166, 177, 5, 4.8],
        [141, 167, 4, 3],
        [132, 177, 5, 4],
        [141, 184, 7, 2],
      ])
      S([
        [135, 226, 5, 2],
        [160, 233, 5, 3],
        [174, 220, 5, 3],
        [169, 206, 9, 4],
        [160, 205, 11, 3],
        [157, 213, 11, 1.7],
      ])
      S([
        [137, 171, 7, 4],
        [155, 183, 8, 3.7],
        [155, 197, 9, 4],
        [145, 200, 8, 3],
        [143, 193, 9, 2],
      ])
      L(
        [
          [139, 290, 6],
          [148, 270, 8],
          [144, 256, 10],
          [162, 245, 6],
        ],
        5.6
      )
      L(
        [
          [155, 239, 6],
          [173, 236, 7],
          [183, 245, 9],
        ],
        6.1
      )
      L(
        [
          [167, 225, 7],
          [179, 218, 12],
          [178, 196, 11],
          [187, 186, 8],
        ],
        7.2
      )
      L(
        [
          [172, 193, 6],
          [171, 174, 10],
          [151, 160, 8],
        ],
        7.4
      )
      flower(s * 161, 230, 9, 7)
      // trailing leaves
      group(0)
      S([
        [165, 176, 5, 3],
        [154, 151, 4, 4],
        [143, 137, 3, 3],
        [145, 108, 4, 2.9],
        [152, 90, 6, 3],
        [146, 83, 8, 2],
      ])
      for (let j = 0; j < 4; j++) {
        let y = 166 - j * 21,
          x = 149 + 6 * cos(j * 1.6),
          k = j % 2 ? 1 : -1
        L(
          [
            [x, y, 5],
            [x + k * 5, y - 12, 8],
            [x + k * 3, y - 26, 9],
            [x - k * 4, y - 34, 5],
          ],
          5.2
        )
        L(
          [
            [x, y - 6, 8],
            [x + 11, y - 12, 9],
            [x + 11, y - 23, 7],
          ],
          4
        )
      }
      S([
        [140, 98, 5, 2],
        [146, 75, 5, 3],
        [163, 57, 4, 4],
        [166, 31, 4, 3],
        [152, 23, 5, 4],
        [150, 34, 8, 3],
        [157, 38, 9, 1],
      ])
      L(
        [
          [142, 75, 7],
          [157, 65, 7],
          [168, 44, 7],
          [175, 40, 7],
        ],
        6
      )
      L(
        [
          [141, 86, 7],
          [139, 57, 8],
          [151, 47, 10],
        ],
        6
      )
      S([
        [127, 9, 10, 2],
        [144, 18, 8, 5],
        [164, 9, 7, 5],
        [170, -12, 6, 4],
        [162, -20, 7, 3],
        [155, -12, 7, 3],
        [158, -9, 7, 1.5],
      ])
      L(
        [
          [137, 28, 6],
          [162, 18, 9],
          [172, 0, 9],
          [178, -22, 8],
          [186, -31, 9],
        ],
        8
      )
      L(
        [
          [141, 15, 11],
          [149, -2, 11],
          [164, -18, 9],
          [167, -33, 6],
        ],
        6.7
      )
      L(
        [
          [134, 14, 9],
          [132, -4, 12],
          [143, -24, 8],
        ],
        7.5
      )
      flower(132 * s, 8, 13, 9)
      // apron
      group(0)
      S([
        [130, 5, 5, 2],
        [112, -7, 4, 4],
        [89, -14, 5, 3],
        [78, -8, 6, 3],
        [83, -3, 7, 2],
      ])
      L(
        [
          [115, -3, 8],
          [104, -12, 9],
          [94, -12, 11],
          [81, -21, 8],
        ],
        6
      )
      L(
        [
          [76, -4, 8],
          [64, -11, 9],
          [47, -13, 11],
        ],
        6.4
      )
      S([
        [83, 2, 5, 2],
        [63, -7, 6, 3],
        [36, -9, 6, 3],
        [22, -20, 6, 4],
        [8, -17, 7, 4],
        [12, -8, 9, 3],
        [18, -10, 9, 1.6],
      ])
      L(
        [
          [66, -3, 6],
          [46, -10, 10],
          [37, -17, 9],
          [23, -14, 8],
        ],
        5.5
      )
    }
    // Apron shell
    group(6)
    fan(0, 5, 9, 16, 27, -1, 0.96, 9)
    flower(0, 5, 13, 7)
    leaf(
      [
        [0, -8, 11],
        [0, -18, 11],
        [-1, -30, 7],
      ],
      4
    )
    for (let s of [-1, 1]) {
      let ox = 215 * s

      function shelf(rows) {
        shell(42, rows.length - 1, (t, j) => (a) => {
          let [y, r] = rows[j]
          let f = (a * 42) / T,
            b = PI * (1 - f / 40)
          return f > 40.5 ? [ox, y, 1] : [ox + r * cos(b), y, 1 + r * 1.53 * sin(b)]
        })
      }
      // semicircular shelf
      group(5, true)
      shelf([
        [98, 27],
        [100, 30],
        [103, 31],
        [107, 31],
        [109, 32],
        [111, 32],
        [112, 31],
      ])
      // shelf gilt rim
      group(6, true)
      shelf([
        [99, 30],
        [100, 31.5],
        [102, 32],
        [103, 31.5],
      ])
      shelf([
        [108, 32],
        [109, 33],
        [110, 33],
        [111, 32.4],
      ])
      for (let j = 0; j <= 28; j++) bead(ox + 31.1 * cos((j * PI) / 28), 105, 1 + 47.8 * sin((j * PI) / 28), 1.31, 1)
      // underbracket shell
      group(0, true)
      tube(
        [
          [ox, 29, 3, 3],
          [ox, 47, 6, 7],
          [ox, 62, 14, 8],
          [ox, 79, 24, 11],
          [ox, 85, 33, 8],
          [ox, 100, 39, 9],
        ],
        X,
        0.8
      )
      for (let k = -4; k <= 4; k++) {
        let x = ox + k * 5.75,
          z = 45 - abs(k) * 3.5
        tube(
          [
            [ox + k, 51, 16, 1.6],
            [ox + k * 2.7, 72, 29 - abs(k) * 2, 2.8],
            [ox + k * 4, 83, z - 4, 3.2],
            [x, 97, z, 3.9],
            [x, 100, z, 2.3],
          ],
          X,
          1.06 - 0.08 * abs(k),
          9
        )
      }
      for (let side of [-1, 1]) {
        let pt = (p) => p.map(([x, ...rest]) => [ox + x * side, ...rest])
        scroll(
          pt([
            [4, 41, 12, 2],
            [17, 52, 13, 3.5],
            [29, 71, 8, 4],
            [26, 89, 7, 4],
            [16, 91, 7, 3],
            [16, 82, 12, 3],
            [21, 83, 12, 1.5],
          ])
        )
        leaf(
          pt([
            [8, 45, 11],
            [22, 54, 16],
            [28, 70, 12],
            [34, 76, 8],
          ]),
          5.3
        )
        leaf(
          pt([
            [20, 57, 13],
            [27, 55, 14],
            [33, 61, 10],
          ]),
          4.3
        )
        leaf(
          pt([
            [0, 48, 15],
            [side * 3, 62, 24],
            [11, 73, 31],
            [10, 84, 38],
          ]),
          5.7
        )
        flower(ox + side * 23, 91, 18, 5)
      }
      // twisted terminal
      group(6, true)
      for (let j = 0; j < 3; j++) {
        let p = []
        for (let i = 0; i <= 9; i++) {
          let a = (2 * j * PI) / 3 + i * 0.52
          p.push([ox + 4 * cos(a), 28 + 3.4 * i, 6 + 4 * sin(a) + i * 1.33, 1.6 + i * 0.12])
        }
        tube(p, Y, 1)
      }
      leaf(
        [
          [ox, 55, 22],
          [ox - 4, 43, 17],
          [ox + 2, 32, 12],
          [ox, 23, 8],
        ],
        5.4
      )
      bead(ox, 26, 8, 3.42)
      // blue glass foot
      group(3, true)
      lathe(
        ox,
        27,
        [
          [112, 15],
          [113, 18],
          [114.7, 18.5],
          [116, 16],
          [117, 12],
          [120, 7],
          [121, 6],
          [124, 10],
          [127, 12],
          [131, 8],
          [134, 5],
          [135, 4],
        ],
        1,
        16,
        0.09
      )
      // pale stem
      group(8, true)
      lathe(
        ox,
        27,
        [
          [134, 4],
          [136, 5],
          [137, 4],
          [138, 2.9],
          [156, 3.4],
          [158, 5],
          [160, 6],
          [162, 3],
          [164, 3],
        ],
        0.89,
        16,
        0.07
      )
      // turquoise drip pan
      group(3, true)
      lathe(
        ox,
        27,
        [
          [160, 3],
          [161, 7],
          [163, 8],
          [164, 6],
          [166, 11],
          [167, 15],
          [169, 16],
          [170, 15],
          [169, 12],
          [168.5, 7],
          [170, 5],
          [173, 5.6],
          [175, 5],
          [176, 6],
          [177, 6],
        ],
        1.14,
        32,
        0.02
      )
      // unlit taper
      group(4, true)
      lathe(
        ox,
        27,
        [
          [175, 3.7],
          [178, 4.1],
          [222 + s * 3, 3.8],
          [224 + s * 3, 3.4],
          [225 + s * 3, 1],
        ],
        1,
        18
      )
      // wick
      group(5, true)
      tube(
        [
          [ox, 224 + s * 3, 27, 0.52],
          [ox + 0.4, 227 + s * 3, 27, 0.55],
          [ox + 0.8, 228 + s * 3, 27, 0.36],
        ],
        Z,
        0.8,
        6
      )
    }
    const scale = [0.005, 0.005, 0.005]
    return [finish(frame, scale), finish(sconces, scale)]
  }
  // Six-sided milk-glass lantern. The hanging loop is at the origin.
  function hangingLamp() {
    const pi = Math.PI,
      tau = 2 * pi,
      { sin, cos, max, min, abs, pow, hypot } = Math
    const V = (a, b) => a.map((v, i) => v + b[i])
    const sub = (a, b) => a.map((v, i) => v - b[i])
    const mul = (a, k) => a.map((q) => q * k)
    const unit = (a) => mul(a, 1 / (hypot(...a) || 1))
    const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u]
    const interp = (a, b, t) => V(a, mul(sub(b, a), t))
    const turn = ([x, y, z], a) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)]
    const up = [0, 1, 0],
      face = [0, 0, 1],
      base = [0, 0, 0],
      A = pi / 3,
      R = 86.60254
    const groups = new Map()
    let mesh,
      theta = 0
    const ebony = [53, 53, 44],
      ore = [84, 78, 58],
      high = [119, 101, 72],
      dark = [30, 34, 30],
      milk = [204, 199, 171],
      etch = [144, 143, 122],
      light = [235, 226, 197]
    function group(m = 0) {
      mesh = batch(groups, ['iron', 'milk', 'etch'][m])
    }

    function point(p, n, c) {
      const v = turn(p, theta)
      mesh.p.push(...v)
      mesh.n.push(...turn(n, theta))
      mesh.c.push(...c)
      return mesh.p.length / 3 - 1
    }

    function quad(a, b, c, d) {
      mesh.i.push(a, b, c, a, c, d)
    }
    function panel(a, b, c, d, col) {
      const norm = unit(cross(sub(b, a), sub(d, a)))
      quad(...[a, b, c, d].map((p, i) => point(p, norm, typeof col === 'function' ? col(i, p) : col)))
    }

    function tube(path, r, color, k = 8, caps = true) {
      k = max(3, Math.round(k * 0.46))
      let last, t0, t1, st, end
      for (let j = 0; j < path.length; j++) {
        let p = path[j],
          t = j / (path.length - 1),
          e = unit(sub(path[min(path.length - 1, j + 1)], path[max(0, j - 1)]))
        if (!j) {
          t0 = mul(e, -1)
          last = cross(e, abs(e[1]) > 0.9 ? face : up)
        }
        t1 = e
        let y = unit(cross(e, last)),
          x = unit(cross(y, e))
        last = x
        const radius = typeof r === 'function' ? r(t) : r
        let s = mesh.p.length / 3
        if (!j) st = s
        end = s
        for (let q = 0; q < k; q++) {
          let a = (q * tau) / k,
            n = V(mul(x, cos(a)), mul(y, sin(a)))
          point(V(p, mul(n, radius)), n, color)
        }
        if (j)
          for (let q = 0; q < k; q++) {
            let u = s + q,
              v = s + ((q + 1) % k)
            quad(u - k, v - k, v, u)
          }
      }
      if (caps) {
        let u = point(path[0], t0, color),
          v = point(path[path.length - 1], t1, color)
        for (let l = 0; l < k; l++) {
          let q = (l + 1) % k
          mesh.i.push(u, st + q, st + l, v, end + l, end + q)
        }
      }
    }

    function series(n, fn) {
      return Array.from({ length: n + 1 }, (_, i) => fn(i / n, i))
    }
    function spline(nodes, n = 4) {
      return series((nodes.length - 1) * n, (t, j) => {
        let i = min(nodes.length - 2, Math.floor(j / n)),
          u = j / n - i,
          a = nodes[max(i - 1, 0)],
          b = nodes[i],
          c = nodes[i + 1],
          d = nodes[min(i + 2, nodes.length - 1)]
        return b.map(
          (w, l) => w + u * 0.5 * (c[l] - a[l] + u * (2 * a[l] - 5 * w + 4 * c[l] - d[l] + u * (3 * w - 3 * c[l] + d[l] - a[l])))
        )
      })
    }

    function curl(nodes, r, col, k = 8) {
      tube(spline(nodes, 2), r, col, k)
    }
    function spin(center, pr, col, k = 14) {
      k = max(5, Math.round(k * 0.46))
      let start = mesh.p.length / 3
      for (let j = 0; j < pr.length; j++) {
        let [r, y] = pr[j],
          a = pr[max(0, j - 1)],
          b = pr[min(j + 1, pr.length - 1)]
        for (let i = 0; i < k; i++) {
          let t = (tau * i) / k
          let [dr, h] = V(unit([r - a[0], y - a[1]]), unit([b[0] - r, b[1] - y]))
          point(
            V(center, [r * sin(t), y, r * cos(t)]),
            unit([h * sin(t), -dr, h * cos(t)]),
            typeof col === 'function' ? col(j) : col
          )
        }
        if (j)
          for (let i = 0; i < k; i++) {
            let u = start + j * k + i,
              v = start + j * k + ((i + 1) % k)
            if (pr[j - 1][0] > 0.0001) mesh.i.push(u - k, v - k, v)
            if (r > 0.0001) mesh.i.push(u - k, v, u)
          }
      }
    }

    function bead(p, r, col, k = 10) {
      spin(
        p,
        series(3, (t) => [r * sin(pi * t), -r * cos(pi * t)]),
        col,
        k
      )
    }
    function ring(y, r, d, col) {
      tube(
        series(36, (t) => [r * sin(t * tau), y, r * cos(t * tau)]),
        d,
        col,
        7,
        false
      )
    }
    function rail(profile) {
      for (let j = 1; j < profile.length; j++) {
        let [y0, r0, c0] = profile[j - 1],
          [y1, r1, c1] = profile[j]
        let a = r0 * 0.5,
          b = r1 * 0.5,
          h0 = r0 * cos(A * 0.5),
          h1 = r1 * cos(A * 0.5)
        panel([-a, y0, h0], [a, y0, h0], [b, y1, h1], [-b, y1, h1], (l) => (l < 2 ? c0 : c1))
      }
    }

    function fillHex(y, r, col, top) {
      let mid = point([0, y, 0], top ? up : mul(up, -1), col)
      for (let s = 0; s < 6; s++) {
        function pt(t) {
          return point([r * sin(t), y, r * cos(t)], top ? up : mul(up, -1), col)
        }
        let a = pt((s - 0.5) * A),
          b = pt((s + 0.5) * A)
        mesh.i.push(mid, top ? a : b, top ? b : a)
      }
    }

    function leaf(from, to, width, bend, normal, c1, c2, vein = true, k = 4) {
      let y = unit(sub(to, from)),
        x = unit(cross(y, normal)),
        z = unit(cross(x, y)),
        centres = []
      let s = mesh.p.length / 3
      for (let j = 0; j <= k; j++) {
        let t = j / k,
          swell = sin(pi * t),
          p = V(interp(from, to, t), mul(x, bend * swell)),
          w = width * (0.012 + 0.988 * pow(swell, 0.81)) * (1.18 - 0.36 * t)
        for (let g = -1; g <= 1; g++) {
          let v = g,
            h = (1 - abs(v)) * width * swell * 0.23,
            q = V(p, V(mul(x, v * w), mul(z, h)))
          if (g == 0) centres.push(q)
          point(q, unit(V(z, mul(x, v * 0.47))), interp(c1, c2, 0.15 + 0.52 * t + 0.26 * (1 - abs(v))))
        }
        if (j)
          for (let u = 0; u < 2; u++) {
            let a = s + (j - 1) * 3 + u
            quad(a, a + 1, a + 4, a + 3)
          }
      }
      if (vein && width > 3.2) tube(centres, (t) => max(0.065, width * 0.072 * (1 - 0.7 * t)), c2, 4)
    }
    // Six facets of opalescent glass
    for (let j = 0; j < 6; j++) {
      theta = j * A
      group(1) // Pane
      for (let y = 0; y < 6; y++)
        for (let i = 0; i < 4; i++) {
          let xy = (u, v) => [(i + u - 2) * 25, (y + v) * 35, R]
          panel(xy(0, 0), xy(1, 0), xy(1, 1), xy(0, 1), (ix, [x, h]) =>
            mul(milk, 0.86 + 0.15 * sin((h / 210) * pi) + 0.045 * cos((x * pi) / 50))
          )
        }
      group(0) // Stepped upper cornice
      rail([
        [204, 99, dark],
        [204, 101, ore],
        [205, 102, high],
        [206, 102, dark],
        [207, 101, ebony],
        [207.5, 103, high],
        [209, 104, ebony],
        [214, 104, ebony],
        [214.5, 105, ore],
        [215.1, 105, high],
        [216, 104, ebony],
        [217, 107, ebony],
        [218, 107, ore],
        [219.5, 106, high],
        [219.5, 97, dark],
        [214, 97, dark],
        [204, 99, dark],
      ])
      group(0) // Lower hexagonal rim
      rail([
        [-11, 98, dark],
        [-10, 103, ore],
        [-9, 105, high],
        [-7, 105, ebony],
        [-6.5, 103, dark],
        [-6, 102, ore],
        [-1, 102, ebony],
        [0, 106, high],
        [1.5, 106, ebony],
        [2, 104, ore],
        [2.6, 101, dark],
        [2.6, 97, dark],
        [-6, 96, ebony],
        [-11, 98, dark],
      ])
      tube(
        [
          [-51, -4, 89],
          [51, -4, 89],
        ],
        0.77,
        ore,
        6
      )
      for (let s of [-1, 1]) {
        tube(
          [
            [s * 45.8, 2, R + 0.2],
            [s * 45.8, 205, R + 0.2],
          ],
          0.78,
          ore
        )
        tube(
          [
            [s * 44.7, 2, R + 0.2],
            [s * 44.7, 205, R + 0.2],
          ],
          0.33,
          ebony,
          5
        )
      }
      theta += A * 0.5
      group(0) // Corner posts and rivets
      tube(
        [
          [0, -3, 99],
          [0, 209, 99],
        ],
        4.2,
        ebony,
        12
      )
      tube(
        [
          [0, 1, 103],
          [0, 206, 103],
        ],
        0.75,
        ore,
        7
      )
      for (let y of [3, 201]) {
        spin(
          [0, y, 99],
          [
            [4.1, -2],
            [5, -1],
            [5.2, 0.9],
            [4.1, 2],
          ],
          ore,
          12
        )
        bead([0, y, 104.7], 1.45, high)
      }
      for (let y of [16, 188]) bead([0, y, 103.3], 1.1, high)
      group(0) // Six pendant drops
      spin(
        [0, 0, 100],
        [
          [0, -24],
          [0.8, -23.6],
          [1.5, -22.6],
          [1.8, -21.5],
          [1.4, -20.6],
          [1.5, -19],
          [3.7, -17],
          [4, -15],
          [3.8, -14],
          [2.3, -12.5],
          [2.4, -11],
          [4.4, -10.7],
          [4.6, -9.7],
          [4, -8],
          [3, -7],
          [3, -5],
          [0, -5],
        ],
        (q) => ([2, 6, 11].includes(q) ? ore : ebony)
      )
      spin(
        [0, 0, 100],
        [
          [2, -12],
          [6, -10.7],
          [6.2, -9.5],
          [5.7, -9],
          [4, -8],
        ],
        ore,
        12
      )
      group(0) // Hinged rim fittings
      for (let y of [-3, 212]) {
        spin(
          [0, y, 100],
          [
            [0, -5],
            [3.6, -5],
            [4.5, -4.2],
            [4.5, 3.7],
            [4, 4.8],
            [0, 4.8],
          ],
          ebony,
          12
        )
        bead([0, y, 104.8], 2, ore)
        tube(
          [
            [-1.2, y - 0.36, 106.65],
            [1.2, y + 0.36, 106.65],
          ],
          0.3,
          dark,
          4
        )
      }
    }
    theta = 0
    group(1) // Frosted lower diffuser
    fillHex(-9.3, 99, mul(milk, 0.84), false)
    group(1) // Upper glass cover
    fillHex(213.8, 99, mul(milk, 0.7), true)
    for (let j = 0; j < 6; j++) {
      theta = j * A
      group(2) // Engraved stems
      let z = R + 0.13
      const stem = (nodes, r = 0.63, c = etch) =>
        curl(
          nodes.map(([x, y]) => [x, y, z]),
          (t) => r * (1 - 0.44 * t),
          c,
          5
        )
      const blade = (x, y, X, Y, w, b, l = false) =>
        leaf([x, y, z + 0.045], [X, Y, z + 0.045], w, b, face, l ? light : mul(etch, 0.79), l ? milk : mul(milk, 0.9), true)
      stem(
        [
          [-4, 38],
          [1, 56],
          [2, 75],
          [-3.5, 102],
          [1, 129],
          [0, 158],
          [2, 171],
        ],
        0.83
      )
      blade(0.2, 147, 2, 174, 3, 1.6)
      for (let s of [1, -1]) {
        const twist = s === 1 ? 4 : 0
        stem([
          [0, 128],
          [s * 6, 138 + twist],
          [s * 10, 154 + twist],
        ])
        blade(2 * s, 128, 12 * s, 155 + twist, 3.3, -2 * s)
        blade(1 * s, 117, 19 * s, 142 + twist, 4, -3 * s)
        blade(-1, 112 + twist, 21 * s, 122 + twist, 3.3, -2 * s)
        stem(
          [
            [-3, 102],
            [10 * s, 113 + twist],
            [23 * s, 109 + twist],
            [28 * s, 114 + twist],
            [25 * s, 117 + twist],
          ],
          0.56
        )
        blade(8 * s, 113 + twist, 30 * s, 124 + twist, 2.5, 2 * s)
        blade(15 * s, 111 + twist, 29 * s, 103 + twist, 2.7, -2 * s)
        blade(11 * s, 110 + twist, 13 * s, 100 + twist, 2.3, 0.8 * s)
        stem(
          [
            [0, 87 + twist],
            [11 * s, 97 + twist],
            [21 * s, 95 + twist],
            [27 * s, 86 + twist],
            [24 * s, 82 + twist],
          ],
          0.54,
          light
        )
        blade(5 * s, 92 + twist, 19 * s, 101 + twist, 2.2, 0.7 * s, true)
        blade(21 * s, 95 + twist, 31 * s, 87 + twist, 1.8, -1.9 * s, true)
        stem(
          [
            [1, 58 + twist],
            [9 * s, 67 + twist],
            [17 * s, 70 + twist],
            [25 * s, 82 + twist],
          ],
          0.64,
          light
        )
        blade(3 * s, 63 + twist, 19 * s, 77 + twist, 3, 1.9 * s, true)
        blade(6 * s, 65 + twist, 9 * s, 85 + twist, 2.5, -0.9 * s, true)
        blade(0.5 * s, 52 + twist, 14 * s, 45 + twist, 2.2, -2 * s)
        for (let [x, y] of [
          [33, 115],
          [29, 127],
          [24, 137],
          [22, 78],
          [17, 64],
          [8, 42],
        ]) {
          blade(x * s - 0.5, y + twist, x * s + 0.7, y + twist + 3, 1.04, 0)
        }
      }
      blade(-4, 39, 1, 30, 1.8, 1)
      for (let h of [18, 188]) {
        blade(-4, h, 4, h + 4, 1, 0.4)
        blade(4, h, -4, h + 4, 1, 0.4)
      }
    }
    theta = 0
    group(2) // Rosette on the underside
    for (let r of [11, 14, 53, 56.4, 69, 71]) ring(-9.75, r, r < 16 ? 0.65 : 0.52, r === 56.4 || r === 71 ? etch : light)
    for (let j = 0; j < 12; j++) {
      theta = (tau * j) / 12
      const down = [0, -1, 0],
        v = (x, z) => [x, -9.66, z]
      leaf(v(0, 13), v(0, 50), 6.9, 0, down, light, light)
      leaf([0, -10.08, 15], [0, -10.08, 45], 2.7, 0, down, etch, milk, false)
      leaf(v(0, 57), v(0, 67), 2.9, 0, down, light, milk)
      for (let s of [1, -1]) {
        curl([v(0, 25), v(7 * s, 40), v(8.2 * s, 47), v(6.5 * s, 49), v(5 * s, 47)], 0.68, light, 5)
        leaf(v(4 * s, 57), v(14 * s, 66), 2.6, 0.5, down, light, light, false)
      }
      theta += pi / 12
      leaf(v(0, 24), v(0, 53), 3.1, 0, down, milk, light)
    }
    theta = 0
    group(0) // Bottom button
    spin(
      base,
      [
        [0, -15.4],
        [2, -15.15],
        [4, -14.2],
        [5.8, -13],
        [6.3, -12.5],
        [5.3, -12],
        [7.75, -11.6],
        [8, -10.4],
        [7, -9.3],
        [0, -9.3],
      ],
      (i) => (i % 3 ? ebony : high),
      24
    )
    group(0) // Finial collar
    spin(
      base,
      [
        [0, 213],
        [12, 213],
        [14, 215],
        [14, 218],
        [12, 219],
        [9, 220],
        [7, 223],
        [5.2, 227],
        [4.25, 230],
        [3.8, 234],
        [3.8, 317],
        [6, 319],
        [7, 323],
        [0, 324],
      ],
      (i) => (i % 4 ? ebony : ore),
      18
    )
    for (let j = 0; j < 6; j++) {
      theta = (j + 0.5) * A
      group(0) // Pierced corner crests
      spin(
        [0, 0, 100],
        [
          [0, 218.5],
          [9, 218.5],
          [9, 220],
          [7.5, 221.5],
          [6, 223],
          [0, 224],
        ],
        (i) => (i % 2 ? ore : ebony),
        12
      )
      for (let s of [-1, 1]) {
        const C = (x, y, d = 0) => [s * x, 219 + y, 103.5 + d]
        curl([C(0, 3), C(6, 3), C(10, 6), C(10, 9), C(8, 11), C(6, 10), C(6, 8)], 1.04, ore)
        curl([C(0, 6), C(2, 11), C(8, 16), C(7.9, 20), C(5.6, 22.1), C(3.2, 21.1), C(3.7, 18.5)], 0.89, ebony)
        curl([C(1, 5), C(7, 12), C(10, 17), C(10, 21), C(8, 24)], 0.78, ore, 6)
        leaf(C(8.4, 13, 0), C(12, 21, -1), 1.23, -1.1 * s, face, ebony, high)
        leaf(C(0, 19), C(5.2, 27, 1), 1.67, -0.5 * s, face, ebony, ore)
        bead(C(6, 8, 0.1), 1.26, high)
        bead(C(3.7, 18.5, 0.1), 1.2, high)
        curl([C(7, 3, -1), C(10, 4, -3), C(13, 6, -5), C(14, 10, -6), C(12, 12, -6), C(10, 11, -5)], 0.75, ebony, 6)
      }
      tube(
        [
          [0, 221, 104],
          [0, 246.5, 104],
        ],
        1.1,
        ebony,
        7
      )
      leaf([0, 240, 105], [0, 251, 104], 2.3, 0, face, ore, high)
      bead([0, 233.1, 104.4], 2, ore)
      bead([0, 244.2, 104.1], 1.3, ore)
      group(0) // Swept suspension ribs
      let rib = [
        [0, 218, 98],
        [0, 232, 97.5],
        [0, 249, 93.7],
        [0, 268, 85.5],
        [0, 289, 68],
        [0, 303, 49],
        [0, 317, 23],
        [0, 325, 8],
      ]
      curl(rib, (t) => 1.65 + 0.46 * sin(pi * t), ebony, 9)
      curl(
        [
          [0, 220, 98.5],
          [0, 234, 98.1],
          [0, 249, 94.5],
          [0, 268, 86.6],
          [0, 289, 69.1],
          [0, 304, 49.9],
          [0, 318, 24],
          [0, 326, 9],
        ],
        0.85,
        ore,
        6
      )
      group(0) // Inner volutes
      curl(
        [
          [0, 242, 95],
          [0, 251, 89],
          [0, 257, 78],
          [0, 255, 69],
          [0, 248, 66],
          [0, 243, 70],
          [0, 244, 76],
          [0, 247, 76],
        ],
        1.05,
        ebony,
        7
      )
      bead([0, 247, 76], 1.58, ore)
      curl(
        [
          [0, 306, 43],
          [0, 300, 45],
          [0, 290, 43],
          [0, 286, 36],
          [0, 286, 28],
          [0, 291, 25],
          [0, 295, 27],
          [0, 295, 31],
        ],
        1.25,
        ebony,
        8
      )
      bead([0, 295, 31], 1.8, ore)
    }
    theta = 0
    group(0) // Turned hanger
    spin(
      base,
      [
        [0, 310],
        [4, 311],
        [6, 314],
        [9, 317],
        [12, 318],
        [12, 322],
        [13, 323],
        [12, 326],
        [11, 329],
        [8, 330],
        [7, 333],
        [6, 337],
        [5, 338],
        [0, 338],
      ],
      (i) => ([2, 6, 9, 11].includes(i) ? ore : ebony),
      22
    )
    tube(
      series(48, (t) => [9 * cos(t * tau), 347 + 12 * sin(t * tau), 0]),
      2.5,
      ebony,
      10,
      false
    )
    return finish(groups, [0.0025, 0.0025, 0.0025], 361.5)
  }
}
