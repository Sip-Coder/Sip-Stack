// Shared tour characters. Indexed meshes face +Z, with +Y up.
// The immutable bind pose and colour buffers are shared between instances.
// Each actor only owns two dynamic attributes, positions and normals.
const TourPeople = (() => {
  'use strict'
  const { PI: P, sin: S, cos: C, abs: A, sqrt: Q, exp: E, pow: W, min: lo, max: hi } = Math,
    T = 2 * P,
    mix = (a, b, t) => a + (b - a) * t,
    cl = (t) => lo(1, hi(0, t)),
    sm = (t) => ((t = cl(t)), t * t * (3 - 2 * t)),
    sq = (t) => t * t,
    G = (x, y, r, h) => E(-sq(x / r) - sq(y / h)),
    add = (a, b) => a.map((v, i) => v + b[i]),
    sub = (a, b) => a.map((v, i) => v - b[i]),
    mul = (a, s) => a.map((v) => v * s),
    ler = (a, b, t) => a.map((v, i) => mix(v, b[i], t)),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x],
    unit = (v) => mul(v, 1 / (Q(dot(v, v)) || 1)),
    rgb = (c) => (Array.isArray(c) ? c : [(c >> 16) & 255, (c >> 8) & 255, c & 255]),
    tint = (c, v) => mul(rgb(c), v).map((x) => lo(255, x)),
    blend = (c, d, t) => ler(rgb(c), rgb(d), cl(t))
  function spline(rows, t) {
    let f = cl(t) * (rows.length - 1),
      i = lo(rows.length - 2, Math.floor(f)),
      u = f - i,
      a = rows[hi(0, i - 1)],
      b = rows[i],
      c = rows[i + 1],
      d = rows[lo(rows.length - 1, i + 2)]
    return b.map(
      (v, k) => v + u * 0.5 * (c[k] - a[k] + u * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + u * (-a[k] + 3 * v - 3 * c[k] + d[k]))),
    )
  }
  // All design measurements, joint offsets and cloth controls are in centimetres.
  // Bake the grids once per LOD, including normals and per-vertex material colour.
  function model(man, staff, compact, spec = null) {
    const detail = spec?.distant ? 0.13 : compact ? 0.24 : 0.43
    const count = (n, min = 2) => hi(min, Math.round(n * detail))
    let V = [],
      N = [],
      K = [],
      I = [],
      groups = [],
      eyes = [], eyeRegions = [],
      seed = 37,
      rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    function group(name) {
      groups.push({ name, start: I.length, vert: V.length / 3 })
    }
    function grid(n, h, f, c, loop = true, flip = false, full = false) {
      if (!full) {
        n = count(n, loop ? 6 : 2)
        h = count(h)
      }
      let w = n + !loop,
        start = V.length / 3,
        b = []
      for (let j = 0; j <= h; j++)
        for (let i = 0; i < w; i++) {
          let u = i / n,
            v = j / h,
            p = f(u, v)
          b.push(p)
          V.push(...p)
          K.push(...rgb(typeof c == 'function' ? c(p, u, v) : c))
        }
      for (let j = 0; j <= h; j++)
        for (let i = 0; i < w; i++) {
          let k = j * w + i,
            a = sub(b[k + (i === w - 1 ? (loop ? 1 - w : 0) : 1)], b[k + (i ? -1 : loop ? w - 1 : 0)]),
            d = sub(b[k + (j < h ? w : 0)], b[k - (j ? w : 0)])
          N.push(...unit(flip ? cross(d, a) : cross(a, d)))
          if (j < h && i < n) {
            let m = k + start,
              r = m + (i === w - 1 ? 1 - w : 1)
            if (flip) I.push(m, m + w, r, r, m + w, r + w)
            else I.push(m, r, m + w, r, r + w, m + w)
          }
        }
    }
    function ball(p, r, c, n = 16, h = 10, tilt = 0) {
      grid(
        n,
        h,
        (u, v) => {
          let a = u * T,
            b = (v - 0.5) * (P - 0.0001),
            x = r[0] * S(a) * C(b),
            y = r[1] * S(b)
          return add(p, [x * C(tilt) - y * S(tilt), y * C(tilt) + x * S(tilt), r[2] * C(a) * C(b)])
        },
        c,
      )
    }
    function tube(path, c, r, n = 8, h = (path.length - 1) * 3, B = null) {
      n = count(n, n > 10 ? (compact ? 6 : 8) : compact ? 3 : 4)
      h = count(h, hi(2, path.length - 1))
      let ring = []
      for (let j = 0; j <= h; j++) {
        let t = j / h,
          p = spline(path, t),
          dir = unit(sub(spline(path, t + 0.0001).slice(0, 3), spline(path, t - 0.0001).slice(0, 3)))
        if (!B) B = A(dir[2]) < 0.94 ? [0, 0, 1] : [1, 0, 0]
        let U = unit(cross(dir, B))
        B = unit(cross(U, dir))
        let radius = typeof r == 'function' ? r(t) : (p[3] ?? r)
        // A fully closed ring produces undefined normals at the tips of
        // tapered brows and strands in the museum's standard material.
        if (spec?.museum || spec?.studioFace) radius = hi(radius, 0.001)
        ring.push([p.slice(0, 3), mul(U, radius), mul(B, p[4] ?? radius)])
      }
      grid(
        n,
        h,
        (u, v) => {
          let [p, a, b] = ring[Math.round(h * v)]
          return add(p, add(mul(a, S(u * T)), mul(b, C(u * T))))
        },
        c,
        true,
        false,
        true,
      )
    }
    function loft(rows, c, n = 30, h = (rows.length - 1) * 2, displace = null, k = 1) {
      grid(
        n,
        h,
        (u, v) => {
          let [y, w, d, x = 0, z = 0] = spline(rows, v),
            a = u * T,
            l = S(a),
            q = C(a),
            p = [x + w * l * W(A(l) + 0.00001, k - 1), y, z + d * q * W(A(q) + 0.00001, k - 1)]
          return displace ? displace(p, a, v) : p
        },
        c,
      )
    }
    function arc(path, c, r, n = 8, h = 24) {
      h = count(h, 2)
      tube(
        Array.from({ length: h + 1 }, (_, i) => path(i / h)),
        c,
        r,
        n,
        h,
      )
    }
    const pair = [-1, 1],
      skin = spec?.skin ?? (staff ? 0xcf8e64 : man ? 0xd39369 : 0xad694c),
      rosy = spec ? tint(skin, 0.78) : man ? 0xb76650 : 0x904138,
      shade = spec ? tint(skin, 0.55) : man ? 0x804236 : 0x652e25,
      hair = spec?.hair ?? (man ? 0x46342c : 0x2d1c20),
      lock = spec ? tint(hair, 1.37) : man ? 0x625047 : 0x4a2b26,
      gold = 0xe7af59,
      shirt = spec?.shirt ?? (staff ? 0xad4735 : man ? 0x953e38 : 0x226765),
      seam = tint(shirt, 0.69),
      pants = spec?.pants ?? (staff ? 0x193942 : man ? 0x354b61 : 0xb87748),
      leather = spec?.leather ?? (staff ? 0x4e3026 : man ? 0x7b452f : 0x652b28),
      edge = tint(leather, 0.76),
      head = man ? 165 : 158

    // Face relief, inset eyes, eyelids, lips and hair follow a single head joint.
    group('Portrait')
    // Local proportions in the bind pose. The face, brows, beard and eyelids
    // all sample the same surface, so the features follow the cheek and jaw.
    const role = spec?.role,
      gallery = !!spec?.museum,
      museumFit = gallery && !!spec?.studioFace,
      castId = gallery ? spec.id : -1,
      originalReader = castId === 0 || castId === 15,
      museumGuest = gallery && !originalReader,
      // Hair and grooming by cast slot, independent of pose and detail level.
      haircut = !museumGuest ? '' : spec.longHair
        ? [1, 2, 26].includes(castId) ? 'knot'
          : [4, 32].includes(castId) ? 'plait'
          : [10, 23].includes(castId) ? 'ponytail'
          : [20, 22, 34].includes(castId) ? 'bun'
          : castId === 24 ? 'ringlets' : 'waves'
        : [8, 21, 30].includes(castId) ? 'curls' : castId === 14 ? 'crop' : 'part',
      older = [2, 3, 16, 22, 26, 33].includes(castId),
      whiskers = [3, 5, 17, 30].includes(castId) ? 'beard'
        : [21, 31].includes(castId) ? 'moustache' : [8, 25, 33].includes(castId) ? 'stubble' : '',
      mature = older || role === 'cellar' || role === 'path',
      fullBeard = whiskers === 'beard' || role === 'cellar' || role === 'press',
      moustache = !spec || fullBeard || whiskers === 'moustache' || role === 'path' || role === 'picker',
      faceTrait = (offset) => (castId * offset % 37) / 36,
      // Vary jaw and cheek width, bridge and nostrils, the eye line and smile.
      features = museumGuest && [
        mix(0.87, 1.08, faceTrait(13)), mix(0.94, 1.06, faceTrait(7)),
        mix(0.82, 1.15, faceTrait(23)), mix(0.89, 1.19, faceTrait(3)),
        mix(-0.14, 0.19, faceTrait(19)), mix(0.88, 1.18, faceTrait(17)) * (older ? 0.92 : 1),
        mix(-0.14, 0.26, faceTrait(5)), mix(-0.12, 0.18, faceTrait(11)),
        mix(0.05, 0.76, faceTrait(29)), mix(0.92, 1.14, faceTrait(31)),
        [0x74452e, 0x4f635e, 0x543d30, 0x755332, 0x6e7446, 0x45342d, 0x6b7378][castId % 7],
        fullBeard ? 1 : whiskers === 'stubble' ? 0.51 : 0,
      ],
      [jaw, cheek, nose, flare, spacing, aperture, slant, brow, smile, mouth, iris, stubble] = features || {
        picker:     [1.03, 1.01, 1.05, 1.02,  0.05, 1.06,  0.07,  0.07, 0.51, 1.06, 0x81734a, 0.66],
        carrier:    [0.98, 1.04, 0.89, 1.19,  0.16, 1.03,  0.08,  0.09, 0.64, 1.12, 0x513527, 0],
        press:      [1.08, 1.05, 1.14, 1.08, -0.12, 0.96, -0.06, -0.06, 0.29, 1.03, 0x665336, 1],
        stir:       [0.93, 0.99, 1.06, 0.91, -0.08, 0.96,  0.24, -0.05, 0.36, 0.98, 0x787048, 0],
        cellar:     [0.99, 0.98, 1.22, 1.04,  0.12, 0.9,  -0.17, -0.03, 0.43, 1.07, 0x62716b, 1],
        pour:       [1.04, 1.01, 0.98, 1.03,  0.08, 1.1,   0.01,  0.19, 0.73, 1.09, 0x62402b, 0],
        path:       [0.92, 0.97, 1.14, 0.92, -0.07, 0.87, -0.18, -0.11, 0.55, 0.96, 0x725c43, 0.12],
        garden:     [0.87, 1.03, 0.82, 1.18,  0.17, 1.18,  0.11,  0.13, 0.67, 1.11, 0x553927, 0],
        hall:       [0.97, 1.04, 0.88, 1.25,  0.12, 1.09,  0.16,  0.18, 0.38, 1.09, 0x5f3a2f, 0.45],
        cellarWalk: [0.96, 0.97, 0.99, 0.95, -0.12, 1.11, -0.07,  0.08, 0.48, 0.98, 0x53615a, 0.24],
      }[role] || [1, 1, 1, 1, 0, 1, 0, 0, 0.39, 1, man ? 0x837345 : 0x694329, 1],
      eyeX = 3.03 + spacing,
      browHair = mature ? blend(hair, 0x44372f, 0.51) : museumGuest ? blend(hair, 0x281a14, 0.22) : hair,
      raised = museumGuest ? (faceTrait(9) - 0.5) * 0.38 : 0,
      lips = museumGuest ? mix(0.78, 1.2, faceTrait(16)) : 1,
      blush = museumGuest ? blend(skin, 0x9a382e, 0.27) : rosy

    const face = [
        [-11, 0.02, 0.1, 5],
        [-10.75, 2.1, 3, 4],
        [-9.5, 4, 5.6, 2],
        [-8.4, spec?.studioFace ? (man ? 5.31 : 4.96) : man ? 5.9 : 5.15, 6.2, 1.1],
        [-6.3, man ? 6.38 : 5.85, 6.8, 0.8],
        [-4, 6.64, 7.9, -0.35],
        [-1.9, 7.15, 8.8, -1.05],
        [0, 7.15, 9.13, -1.48],
        [2, 7.3, 9.52, -1.68],
        [4.9, 7.5, 9.3, -1.95],
        [7.3, 7.05, 8.5, -2],
        [9, 5.9, 7.1, -2.05],
        [10, 4.6, 5.5, -2.05],
        [10.8, 2.8, 3.4, -2],
        [11.2, 0.05, 0.05, -2],
      ].map(([y, w, d, z]) => [
        y,
        w * mix(jaw, mix(cheek, 1, sm(y / 5)), sm((y + 8) / 6)),
        d,
        z + (jaw - 1) * 2.25 * sm((-y - 6.5) / 4),
      ]),
      row = (y) => {
        let i = 0
        while (i < face.length - 2 && face[i + 1][0] < y) i++
        let [a, b] = [face[i], face[i + 1]],
          t = cl((y - a[0]) / (b[0] - a[0])),
          f = (k) => face[lo(face.length - 1, k + 1)][0] - face[hi(0, k - 1)][0] || 1
        return a.map(
          (v, k) =>
            mix(v, b[k], sm(t)) +
            (b[0] - a[0]) *
              t *
              (1 - t) *
              (((1 - t) * (face[i + 1][k] - face[hi(0, i - 1)][k])) / f(i) -
                (t * (face[lo(face.length - 1, i + 2)][k] - a[k])) / f(i + 1)),
        )
      },
      bump = (x, y) => {
        x = A(x)
        return (
          (spec?.studioFace ? 0.43 : 0.68) * G(x - 4, y + 2.34, 1.97, 1.6) -
          (spec?.studioFace ? 0.28 : 0.41) * G(x - 3, y - 0.18, 1.99, 1.06) +
          (spec?.studioFace ? 0.4 : 0.58) * G(x - 3, y - 1.48, 2.55, 0.82) +
          0.62 * G(x, y + 6, 3, 1.6) +
          0.32 * G(x, y + 9.6, 2.4, 1.1) -
          0.25 * G(x, y + 7.94, 1.95, 0.42) +
          (man ? 2.25 : 1.64) * nose * G(x, y + 1.24, (spec?.studioFace ? 1.24 : 1.12) * flare, 3.13) +
          (spec?.studioFace ? (man ? 1.77 : 1.59) : man ? 2.29 : 1.99) * nose * G(x, y + 3.1, 1.19 * flare, 0.98) +
          1.23 * G(x - 1.34 * flare, y + 3.47, 0.7 * flare, 0.68) +
          (fullBeard ? 0.6 * G(x, y + 9.7, 4.5, 1.7) : 0) -
          0.16 * G(x, y + 4.75, 0.3, 0.6)
        )
      },
      front = (x, y) => {
        let [_, w, d, z] = row(y)
        return z + d * Q(hi(0, 1 - sq(x / w))) + bump(x, y)
      },
      F = (x, y, z = 0) => [x, y + head, front(x, y) + z],
      beard = (x, y, z) =>
        man
          ? sm((-y - 6.05 + 0.053 * x * x + 0.7 * S(x * 0.8) * S(x * 0.8)) * 1.7) *
            sm((z + 2) * 0.8) *
            sm((A(x) / 2.1 + A(y + 6.2) / 1.45 - 1.24) * 2)
          : 0
    grid(
      spec?.studioFace ? 94 : compact ? 32 : 52,
      spec?.studioFace ? 76 : compact ? 27 : 44,
      (u, v) => {
        let a = T * (u - 0.5),
          y = mix(-11, 11.2, v),
          [_, w, d, z] = row(y),
          x = S(a) * w
        return [x, y + head, z + d * C(a) + bump(x, y) * sm(C(a) * 2)]
      },
      ([x, h, z], u, v) => {
        let y = h - head,
          a = A(x)
        return blend(
          tint(
            blend(
              skin,
              blush,
              (0.63 * G(a - 4, y + 2.85, 2.1, 1.36) + 0.4 * G(x, y + 3.4, 2.3, 1.5) + 0.82 * G(a - 3, y - 0.51, 2.22, 1.05)) *
                cl(z),
            ),
            1 - 0.25 * G(y + 3.97, x, 0.48, 2.4) - 0.12 * G(y - 5, x, 1.45, 9),
          ),
          blend(hair, spec ? lock : 0xb0a39a, rand() * (fullBeard ? 0.75 : 0.33)),
          beard(x, y, z) * 0.94 * stubble,
        )
      },
      true,
      false,
      true,
    )
    for (let s of pair) {
      ball([s * 7.35, head - 1, 0.48], [1.08, 2.94, 1.49], skin, 22, 14, -s * 0.14)
      ball([s * 8.06, head - 0.96, 0.83], [0.45, 1.92, 1.03], rosy, 15, 10, -s * 0.14)
      arc((t) => [s * (8.19 + 0.37 * C(t * 4.9)), head - 0.8 + 2.1 * C(t * 5.2), 0.59 + 1.16 * S(t * 5.2)], skin, 0.22)
      if (!man && !staff && (!museumGuest || castId % 3 === 0)) {
        ball([s * 7.72, head - 3.02, 1.27], [0.42, 0.44, 0.41], gold)
        arc((t) => [s * 7.85, head - 4.02 + C(t * T) * 1.34, 1.12 + S(t * T) * 1.16], gold, 0.117)
      }
      const eyeStart = V.length
      let almond = (t, top) => {
        let x = 1.57 + spacing + (man ? 3.1 : 2.99) * t,
          y = mix(-0.12, 0.07, t) + slant * (t - 0.5) + aperture * (top ? (man ? 0.5 : 0.62) : man ? -0.33 : -0.39) * W(hi(0, S(t * P)), 0.79)
        return [x * s, y]
      }
      grid(
        spec?.studioFace ? 40 : compact ? 10 : 16,
        spec?.studioFace ? 16 : compact ? 5 : 7,
        (t, v) => {
          let [x, y] = ler(almond(t, false), almond(t, true), v)
          return F(x, y, 0.09 + 0.42 * S(t * P) * (0.57 + 1.65 * v * (1 - v)))
        },
        ([x, h, z], t, v) => {
          let d = Q(sq(x - s * eyeX - 0.13) + sq(h - head - 0.12))
          return tint(
            d < 0.259 ? 0x1b1515 : d < 0.485 ? iris : d < 0.56 ? 0x35211b : 0xe3d4be,
            0.86 + 0.14 * S(v * P),
          )
        },
        false,
        s < 0,
        true,
      )
      // The studio samples the iris and catchlights across the live opening.
      // Keep the original highlights for the tours and People viewer.
      if (spec?.studioFace) eyeRegions.push({from:eyeStart, to:V.length, x:eyeX*s, iris})
      else ball(F(eyeX * s - 0.04, 0.245, 0.53), [0.116, 0.113, 0.12], 0xfff8e4, 10, 6)
      for (let i = 0; i < 2; i++) {
        arc(
          (t) => F(...almond(t, i), 0.14 + 0.29 * S(t * P)),
          i ? browHair : shade,
          (t) => (i ? 0.12 : 0.054) * (0.32 + 0.72 * S(t * P)),
          7,
        )
        arc(
          (t) => {
            let [x, y] = almond(t, i)
            return F(x, y + (i ? 0.2 : -0.16), 0.029 + 0.15 * S(t * P))
          },
          blend(skin, rosy, 0.35),
          (t) => (i ? 0.19 : 0.154) * S(t * P),
          7,
        )
      }
      arc(
        (t) => {
          let [x, y] = almond(t, true)
          return F(x, y + 0.42, 0.02)
        },
        shade,
        (t) => 0.041 * S(t * P),
      )
      if (spec?.studioFace) {
        // Lashes grow along the moving upper lid, away from the cornea.
        for (let j=0; j<27; j++) {
          const q=.14+j*.0316
          const [x,y]=almond(q,true)
          const l=(.11+.31*q+.08*S(4.7*j))*(man?.78:1)
          const root=.14+.32*S(q*P)
          arc(t=>F(x+s*t*l*.48,y+t*l*(.42+.34*t),root+.82*l*t),
            browHair, t=>.022*(1-.96*t),4,5)
        }
      }
      eyes.push([eyeStart, V.length])
      const browAt=(t,h=0,z=.057)=>F(s*(1.06+spacing+4.35*t),
        (man ? 1.3 : 1.58)+brow+(man ? .49 : .63)*S(t*P)-(.24-slant)*t+s*raised+h,z)
      const browRadius=t=>(man?.365:.28)*W(hi(0,S(t*P)),.32)*(1.43-.92*t)
      if (spec?.studioFace) {
        arc(t=>browAt(t),blend(browHair,skin,.18),t=>browRadius(t)*.7,9,36)
        for (let i=0;i<43;i++) {
          const v=.017+i*.0212, w=browRadius(v)
          const slope=.56+.39*C(i*4.31)
          arc(t=>browAt(v+t*(.042+.026*v), w*(t*1.49-.74)*slope,
            .046+w*(.51+.25*S(t*P))), tint(browHair,.79+.35*S(2.57*i)),t=>.036*(1-.9*t*t),4,5)
        }
      } else arc(t=>browAt(t),browHair,browRadius)
      arc(
        (t) => F(s * (0.47 + 0.95 * t) * flare, -3.84 + 0.24 * S(t * P) + 0.038 * t, 0.036),
        tint(shade, 0.75),
        (t) => 0.16 * S(t * P),
      )
    }
    function lip(t, k) {
      let x = (t - 0.5) * (man ? 4.87 : 5.12) * mouth,
        a = A(t - 0.5) * 2,
        y = -6.25 + smile * sq(a) + 0.044 * S(7 * t) + 0.09 * S(a * P) + raised * (t - 0.5)
      if (spec?.studioFace) {
        const roll = (1 - a * a) * (1 - 0.11 * a)
        const cupid = 0.395 + 0.156 * G(a - 0.28, 0, 0.22, 1)
        const natural = -6.21 + .54*smile*sq(a) + .091*G(a-.42,0,.26,1) + raised*(t-.5)
        return [x, natural + lips * roll * (k === 0 ? 0 : k > 0 ? cupid : -.59-.04*C(a*P))]
      }
      return [x, y + lips * (k === 0 ? 0 : k > 0 ? (0.42 + 0.22 * G(a - 0.28, 0, 0.23, 1)) * (1 - a * a) : -0.58 * (1 - a * a))]
    }
    for (let i of pair)
      grid(
        46,
        8,
        (t, v) => F(...ler(lip(t, 0), lip(t, i), v), 0.045 + (spec?.studioFace ? 0.24 : 0.31) * W(S(t * P), 0.64) * C(v * 1.4)),
        spec ? blend(skin, 0x872e2d, i > 0 ? (spec.studioFace ? 0.44 : 0.57) : 0.33)
          : i > 0 ? blend(shade, rosy, 0.5) : blend(rosy, 0xf09782, 0.34),
        false,
        i < 0,
        !!spec?.studioFace,
      )
    arc(
      (t) => F(...lip(t, 0), 0.07 + (spec?.studioFace ? .245 : .315) * W(S(t * P), 0.64)),
      tint(shade, spec?.studioFace ? 0.94 : 0.72),
      (t) => spec?.studioFace ? 0.044 * S(t * P) + 0.017 : 0.065 * S(t * P) + 0.032,
    )
    if (spec) {
      for (let s of pair) {
        if (!man && (!gallery || museumGuest && castId % 3 === 1)) ball([s * 7.73, head - 2.92, 1.37], [0.34, 0.35, 0.33], gold)
        // Lower lid folds follow the real eye corners, outside the blink range.
        if (mature)
          arc((t) => F(s * (1.81 + 2.69 * t), -0.54 - 0.48 * S(P * t), 0.048),
            tint(skin, 0.81), (t) => 0.073 * S(P * t))
        if (museumGuest && (older || smile > 0.54)) {
          const line = tint(skin, older ? 0.78 : 0.84)
          arc((t) => F(s * (2.35 * mouth + 0.46 * t), -6.23 + smile + t * 0.53, 0.042),
            line, (t) => 0.063 * S(t * P))
        }
        if (!compact && (role === 'stir' || role === 'picker' || role === 'garden' || museumGuest && castId % 7 === 3))
          for (let j = 0; j < 13; j++) {
            let x = s * (2.35 + rand() * 2.75), y = -1.58 - rand() * 1.31
            ball(F(x, y, 0.016), [0.072, 0.061, 0.049], tint(skin, 0.72), 6, 4)
          }
      }
      if (mature)
        for (let i = 0; i < 2; i++)
          arc((t) => F(6.3 * (t - 0.5), 3.14 + 0.73 * i - 0.17 * C(t * T), 0.015),
            tint(skin, 0.84), (t) => 0.053 * S(t * P))
    }
    if (man && moustache)
      for (let s of pair) {
        for (let j of [-1, 0, 1])
          arc(
            (t) => F(s * (4.53 + 1.24 * t), 0.12 + j * 0.31 - (0.17 + j * 0.38) * t, 0.023),
            tint(skin, 0.72),
            (t) => 0.035 * S(t * P),
          )
        arc(
          (t) => F(s * (1.95 + 0.84 * t), -4.22 - t * 2, 0.03),
          tint(skin, 0.83),
          (t) => 0.048 * S(t * P),
        )
        if (spec?.studioFace) {
          // Short tapered hairs lie against the lip, longer near each
          // corner. Keep the philtrum visible between the two sides.
          for (let i=0;i<56;i++) {
            const u=i/56, reach=.57+.28*u+.062*C(i*3.57)
            const x=s*(.065+u*2.21)*mouth, y=-4.91-.53*u*u+.054*S(i*7.3)
            arc(t=>F(x+s*t*(.14+.22*u),y-t*reach,.039+.118*S(t*P)+.062*t),
              blend(hair,lock,.19+.21*C(i*2.1)), t=>(mature?.093:.074)*(1-.81*t*t),5,9)
          }
        } else {
          arc(
            (t) => F(s * (0.05 + 2.48 * t) * (museumGuest ? mouth : 1), -5.25 - 0.27 * t - 0.62 * t * t, 0.07),
            hair,
            (t) => (mature ? 0.62 : 0.48) * W(S(t * P), 0.3),
          )
        }
        if (!compact && !spec?.studioFace)
          for (let j = 0; j < 10; j++) {
            let x = s * (0.18 + j * 0.24)
            arc(
              (t) => F(x + s * t * 0.27, -4.96 - 0.61 * t - 0.58 * sq(x / 2), 0.11 + 0.38 * S(t * P)),
              tint(lock, 0.58 + rand() * 0.61),
              0.044,
              5,
              6,
            )
          }
      }
    if (fullBeard) {
      // Thick curls at the chin taper into the cheeks and stubble.
      const depth = mature ? 0.89 : 0.61
      for (let s of pair) {
        for (let i = 0, n = spec?.studioFace ? 31 : compact ? 7 : 12; i < n; i++) {
          const t = (i + 0.5) / n, x = s * t * 5.9,
            top = -8.14 + 3.41 * t * t, bottom = -10.8 + 2.54 * t * t
          tube([
            F(x, top, 0.015), F(x * 0.98, mix(top, bottom, 0.55), 0.16),
            F(x * 0.81, bottom + 0.42, 0.46),
            [x * 0.68, head + bottom - depth * (1 - t), 5 - 0.67 * t],
          ], tint(hair, 0.83 + rand() * 0.22),
          (u) => (spec?.studioFace ? .269+.05*S(i*2.31) : compact ? 0.74 : 0.58) * (0.22 + S(u * P)), 9, 17)
        }
      }
    }
    group('Hair')
    // The scalp and swept locks use the same angular hairline. Keep hair
    // inside the crown of a hat, including when the brim turns up.
    function cap(u, v) {
      let a = (u - 0.5) * T,
        edge = 1.08 + (man || staff ? 0.66 : 0.76) * (1 - C(a)) + 0.09 * S(a * 3) + 0.33 * G(A(a) - 1.43, 0, 0.28, 1),
        recession = mature ? (role === 'cellar' ? 0.16 : 0.1) + 0.14 * sq(S(a * 2.5)) : role === 'hall' ? -0.08 : 0,
        b = mix(edge - recession * sm((1.41 - A(a)) / 0.65), 0.003, v)
      const h = 0.74 + 12.07 * C(b),
        tuck = spec?.hat ? sm((h - 3) / 2) : 0,
        volume = spec && !spec.hat ? sm(h / 3.5) : 0
      return [
        (8.39 - 0.88 * sm((b - 1.67) / 0.72) - 0.31 * tuck + 0.48 * volume) * S(b) * S(a),
        head + 0.74 + 12.07 * C(b) - 0.7 * tuck + 0.4 * volume,
        -1.9 + (10.81 - 0.42 * tuck + 0.44 * volume) * S(b) * C(a) + sm((b - 1.86) / 0.64) * 1.51,
      ]
    }
    if (spec) {
      // Close the underside of the hairline against the temples and nape.
      grid(compact ? 28 : 36, 2, (u, v) => {
        const [x, y, z] = cap(u, 0), r = mix(0.72, 1, v)
        return [x * r, y - 0.16 * S(v * P), (z + 1.9) * r - 1.9]
      }, tint(hair, 0.88), true, false, true)
    }
    grid(compact ? 28 : 36, compact ? 13 : 18, cap, hair, true, false, true)
    if (spec && !spec.hat && !originalReader) {
      const curls = role === 'hall' || haircut === 'curls' || haircut === 'ringlets',
        sweep = museumGuest ? (castId % 2 ? -1 : 1) : role === 'stir' || role === 'path' ? 1 : -1,
        crop = haircut === 'crop'
      // Comb the top towards a side part and the nape towards the fastening.
      for (let i = 0, n = compact ? 16 : 32; i < n; i++) {
        const u = i / n, angle = (u - 0.5) * T, part = S(angle + sweep * 0.46),
          base = tint(hair, 0.83 + rand() * 0.42),
          hue = museumGuest && older ? blend(base, 0xc5bdb3, 0.46 * sq(S(angle))) : base
        arc(
          (t) => {
            let p = cap(u + 0.024 * part * S(t * P) + 0.081 * sweep * t, t * 0.98)
            p[1] += S(P * t) * (mature || crop ? 0.23 : 0.58)
            return p
          },
          hue, (t) => crop ? 0.18 : (curls ? 0.23 : 0.38) + 0.41 * S(P * t), 8, 26,
        )
      }
      if (curls) {
        for (let j = 0; j < 3; j++) {
          const n = (compact ? 13 : 19) + (museumGuest ? 4 : 0) - 3 * j
          for (let i = 0; i < n; i++) {
            let p = cap((i + j * 0.5) / n, 0.06 + j * 0.32 + 0.016 * rand()),
              r = (1.36 + rand() * 0.57) * (haircut === 'ringlets' ? 1.42 : haircut === 'curls' ? 1.18 : 1)
            const tone = tint(hair, 0.96 + 0.38 * rand())
            if (museumFit) {
              // Each coil follows its own scalp normal. The root and end
              // sink into the neighbouring locks rather than ending in caps.
              const phase = 7.3*i + 1.72*j + .31*castId
              const out = unit(sub(p,[0,head,-1.88]))
              const across = unit(cross(out,[0,1,0])), up = cross(across,out)
              const curl = (t, offset) => {
                const a = phase + (2.18 + .63*S(phase))*T*t + offset
                const span = r*(.42 + .22*S(P*t) + .16*S(1.62*a))
                const rise = r*((.97+.25*S(phase))*S(P*t) - .23 + .19*S(7*t+phase))
                return add(add(p,mul(out,rise)),add(mul(across,C(a)*span),
                  mul(up,S(a)*span*.78 + r*(t-.5)*.86)))
              }
              arc(t=>curl(t,0),tone,t=>r*(.25+.27*S(P*t)),10,45)
              // Use a finer glint on selected locks; leave recesses dark.
              if (S(phase) > 0) arc(t=>curl(t,1.35),tint(tone,1.12),t=>r*(.09+.135*S(P*t)),8,40)
            } else ball(p, [r, r * (museumGuest ? 1.11 : 0.87), r], tone, 19, 12)
          }
        }
      } else if (!crop) {
        // One softly curved lock leaves the part and falls over the temple.
        for (let i = 0; i < 4; i++)
          arc((t) => {
            const p = cap(0.5 + sweep * (-0.061 + 0.262 * t), 0.036 * i + 0.092 * S(t * P))
            p[1] -= S(t * P) * (mature ? 0.66 : 1.43)
            p[2] += 0.29 * S(t * P)
            return p
          }, blend(hair, lock, rand() * 0.64), (t) => 0.17 + 0.49 * S(P * t), 9, 26)
      }
      if (!man && haircut !== 'ringlets')
        for (let s of pair)
          arc((t) => [s * (6.48 + 0.48 * S(t * 9)), head + 4.41 - 8.25 * t, 3.78 + 0.62 * C(8 * t)],
            tint(lock, 0.8), (t) => 0.36 * (1 - t) + 0.041)
    }
    if (museumFit && haircut !== 'ringlets' && haircut !== 'curls') {
      // Feather the hairline and part with finer, tapered sections. A
      // separate phase per section preserves the seeded wardrobe palette.
      const count = spec.hat ? 34 : 62
      for (let i=0;i<count;i++) {
        const phase = 2.39*i+castId
        const start = (i+.21*S(phase))/count, part = castId%2 ? -1 : 1
        const line = t=>{
          const sweep = originalReader ? .029*t+.011*S(t*T) : spec.hat ? -.023*t :
            .024*S((start-.5)*T+part*.46)*S(t*P) + .081*part*t
          const at = spec.hat ? .32*t : t
          const root = cap(start+sweep+.004*S(phase+7.3*t),at)
          const normal = unit(sub(root,[0,head,-1.88]))
          const reach = (originalReader || spec.hat ? .57 : .69) + .15*S(phase+5*t)
          root[1] -= (.24+.21*C(phase))*(1-sm(t*7))
          return add(root,mul(normal,.12+reach*S(P*t)))
        }
        arc(line,tint(hair,1.03+.31*S(phase)),t=>.034+.081*S(P*t),6,spec.hat?19:34)
      }
    }
    if (haircut === 'waves' || haircut === 'ringlets') {
      // Overlapping locks curve behind the ear and clear the scarf and shoulders.
      const curl = haircut === 'ringlets', length = 9.8 + 3.84 * faceTrait(17)
      grid(48, 15, (u, v) => {
        const a = mix(1.11, T - 1.11, u), fullness = 0.93 + 0.047 * S(a * 5 + v * 4.3)
        return [8.7 * S(a) * fullness, head + mix(0.49 - length, 1.33, v), 10.34 * C(a) * fullness - 2.61]
      }, tint(hair, 0.85), false)
      for (let i = 0, n = compact ? 14 : 23; i < n; i++) {
        const a = mix(1.09, T - 1.09, i / (n - 1)), side = S(a), back = C(a),
          r = (compact ? 1.55 : 1.12) * (curl ? 1.33 : 1),
          y = head - length + 0.71 * S(i * 1.92)
        const u = (a / T + 0.5) % 1
        const root = cap(u, spec.hat ? 0.185 : 0.29)
        if (spec.hat) root[1] = lo(head + 2.34, root[1])
        const waveLine = (t) => {
          const twist = i * 0.47 + t * (curl ? 11.9 : 5.21),
            wave = (curl ? 1.06 : 0.67) * S(twist) * sm(3 * t)
          return [
            mix(root[0], (9.14 + wave) * side, sm(t * 2.5)),
            mix(root[1], y, t),
            mix(root[2], (10.35 + wave) * back - 2.62 + 0.74 * C(twist), sm(t * 2.6)),
          ]
        }
        const taper = t => r * (0.77 + 0.36 * S(t * P) - 0.39 * sm((t - 0.88) * 9))
        arc(waveLine, tint(hair, 0.84 + rand() * 0.34), taper, 9, curl ? 35 : 25)
        if (museumFit) for(const s of pair) {
          const fibre = t => {
            const delta = a+s*.39+.53*S(i+5*t), lift = taper(t)*.99
            return add(waveLine(t),[lift*S(delta), -.56*t*t, lift*C(delta)])
          }
          arc(fibre,tint(hair,1+.22*S(i*3.82+s)),t=>.038+.092*S(P*t),6,33)
        }
      }
    }
    if (haircut === 'plait') {
      // Three strands cross over one another, tapering to a small ribbon.
      for (let i = 0; i < 3; i++)
        arc((t) => {
          const a = T * (1.78 * t + i / 3), r = 1.77 - 0.84 * t
          return [r * S(a) + 0.91 * t, head + 0.48 - 14.5 * t, -11.42 - 2.34 * S(t * P * 0.67) + r * S(2 * a) * 0.51]
        }, tint(hair, 0.88 + i * 0.12), (t) => 2.08 - 1.31 * t, 12, compact ? 69 : 80)
      ball([0.91, head - 12.57, -13.5], [1.88, 0.66, 1.86], spec.scarf, 22, 12)
    }
    if (role === 'stir' || role === 'carrier' || haircut === 'bun' || haircut === 'knot') {
      // A high coiled bun at the vats, a low pinned knot under the field brim.
      const low = role === 'carrier' || haircut === 'knot', y = head + (low ? -1.29 : 6.52),
        z = low ? -12.48 : -11.88, r = low ? 3.8 : 5.94
      ball([0, y, z], [r, r * 0.99, r * 0.94], hair, 36, 24)
      for (let i = 0, n = compact ? 8 : 15; i < n; i++) {
        let a = (i * T) / n
        arc(
          (t) => {
            const b = 0.14 + 2.92 * t, d = a + t * 2.46
            return [r * S(d) * S(b), y + r * C(b), z + 0.91 * r * C(d) * S(b)]
          },
          blend(hair, lock, rand() * 0.7), (t) => r * (0.056 + 0.094 * S(t * P)), 9, 25,
        )
      }
    }
    if (role === 'pour' || haircut === 'ponytail') {
      const tail = [[0, head + 6.6, -10.7, 1.88], [0, head + 6.5, -13.4, 2.7],
        [0.55, head + 2.9, -15.45, 3.34], [0.86, head - 3.1, -16.2, 2.76],
        [-0.47, head - 7.25, -16.85, 1.93], [-1.47, head - 10.4, -16.1, 0.56]]
      if (museumGuest && spec.hat)
        for (let i = 0; i < tail.length; i++) tail[i][1] -= 8.5 * (1 - i / (tail.length - 1))
      tube(tail, hair, null, 27, 32)
      for (let i = 0, n = compact ? 6 : 12; i < n; i++) {
        arc((t) => {
          const [x, y, z, r] = spline(tail, t), a = T * i / n + 0.74 * t
          return [x + r * S(a), y, z + r * C(a)]
        }, tint(hair, 1 + rand() * 0.36), (t) => 0.18 + 0.52 * S(P * t), 8, 24)
      }
      ball([0, head + (museumGuest && spec.hat ? -1.47 : 6.53), -11.82], [2.47, 2.34, 0.75], museumGuest ? spec.scarf : leather, 26, 14)
    }
    if (!man && !staff && !museumGuest) {
      ball([0, head + 8, -10.6], [6.9, 6.98, 6.7], hair, 38, 25)
      for (let i = 0, n = compact ? 10 : 20; i < n; i++) {
        let a = (i * T) / n
        arc(
          (t) => {
            let b = 0.2 + t * 2.77,
              d = a + t * 1.6 + 0.07 * S(12 * t + a)
            return [6.63 * S(d) * S(b), head + 8 + 6.88 * C(b), -10.6 + 6.47 * C(d) * S(b)]
          },
          tint(lock, 0.52 + rand() * 0.56),
          (t) => 0.55 + 0.54 * S(P * t),
          9,
          21,
        )
      }
      for (let i = 0, n = compact ? 14 : 36; i < n; i++) {
        let u = i / n
        arc(
          (t) => {
            let p = cap(u + 0.029 * t + 0.011 * S(t * P * 2), t)
            p[1] += 0.17 * t
            return p
          },
          tint(lock, 0.56 + rand() * 0.41),
          (t) => 0.21 + 0.39 * S(P * t),
          7,
          20,
        )
      }
      for (let s of pair)
        arc(
          (t) => [s * (6.4 + 0.36 * S(t * 10)), head + 4 - 8.3 * t, 3.8 + 0.65 * C(8 * t)],
          lock,
          (t) => 0.29 * (1 - t) + 0.035,
        )
    } else {
      const tufts = spec && !spec.hat ? 0 : compact ? 12 : 24
      for (let i = 0; i < tufts; i++) {
        let u = i / tufts
        arc(
          (t) => cap(u - 0.023 * t, 0.36 * t),
          spec ? tint(hair, 0.92 + rand() * 0.37) : tint(lock, 0.62 + rand() * 0.89),
          (t) => 0.19 + 0.51 * S(t * P),
          7,
          11,
        )
      }
      if (gallery && spec.glasses) {
        group('Spectacles')
        const shape = Math.floor(castId / 6) % 3, wire = shape === 0,
          rim = wire ? 0xaf8960 : shape === 1 ? 0x523129 : 0x23282c,
          radius = wire ? 0.092 : 0.157
        const lens = (s, a) => {
          // A rounded rectangle or panto rim wraps from bridge to temple.
          const round = (v) => Math.sign(v) * W(A(v), shape === 1 ? 0.68 : 1)
          const x = round(S(a)), y = round(C(a))
          return [s * (3.35 + 2.59 * x), head + 0.06 + (wire ? 2.37 : 1.93) * y + 0.11 * x, 8.89 - 1.56 * x]
        }
        for (let s of pair) {
          arc((t) => lens(s, t * T), rim, radius, 11, 88)
          const hinge = lens(s, 1.37)
          tube([hinge, [s * 6.56, head + 0.66, 7.26], [s * 7.53, head + 1, 1.72],
            [s * 7.55, head + 0.62, -0.89]], rim, radius, 8, 18)
          ball(hinge, [0.22, 0.16, 0.18], gold, 10, 7)
        }
        tube([lens(-1, -1.39), [0, head + 0.81, 10.57], lens(1, -1.39)], rim, radius, 9, 15)
      } else if (spec ? spec.glasses : staff) {
        group('Spectacles')
        for (let s of pair) {
          arc(
            (t) => [s * (3.28 + 2.6 * S(t * T)), head + 0.06 + 2.37 * C(t * T), 8.87 - 1.49 * S(t * T)],
            0x262127,
            0.139,
            12,
            96,
          )
          tube(
            [
              [s * 5.81, head + 0.45, 7.41],
              [s * 6.56, head + 0.48, 7.36],
              [s * 7.54, head + 0.82, 1.1],
              [s * 7.56, head + 0.26, -1],
            ],
            0x292223,
            0.141,
          )
          ball([s * 5.97, head + 0.46, 7.42], [0.29, 0.19, 0.23], gold)
        }
        tube(
          [
            [-0.76, head + 0.47, 10.33],
            [0, head + 0.71, 10.34],
            [0.76, head + 0.47, 9.93],
          ],
          0x262123,
          0.12,
        )
      }
      if (gallery && spec.hat) {
        group('Newsboy cap')
        const wool = tint(spec.scarf, 0.74 + 0.33 * faceTrait(17)), welt = tint(wool, 0.73),
          tilt = (faceTrait(7) - 0.5) * 0.18, peaked = faceTrait(23) > 0.55
        const panels = [[3.87, 8.21, 10.38], [4.07, 8.86, 11.05], [5.46, 9.02, 11.23],
          [5.86, 10.04, 12.36], [7.28, 10.27, 12.55], [9.46, 9.19, 11.18],
          [11.36, 7.16, 8.85], [12.9, 4.67, 5.66], [13.58, 0.01, 0.01]]
        const crown = (a, v) => {
          const [y, w, d] = spline(panels, v), pleat = 1 - 0.021 * C(8 * a) * S(v * P),
            x = S(a) * w * pleat
          const brim = sm((v - 0.23) * 11) * (1 - sm((v - 0.49) * 6))
          return [
            x * (1 + (peaked ? -0.05 : 0.057) * brim),
            head + y - (peaked ? 0.094 : 0.058) * d * C(a) + x * tilt,
            -1.88 + C(a) * d * pleat + (peaked ? 1.19 : 0) * brim,
          ]
        }
        grid(compact ? 24 : 40, compact ? 12 : 20, (u, v) => crown(T * u, v),
          (_, u, v) => tint(wool, v < 0.23 ? 0.73 : 0.98 - 0.045 * C(8 * T * u)), true, false, true)
        if (!compact)
          for (let i = 0; i < 8; i++)
            arc((t) => crown(i * T / 8, 0.29 + t * 0.7), welt, 0.083, 6, 35)
        ball([0, head + 13.61, -1.88], [0.85, 0.32, 0.85], welt, 16, 10)
        const peak = (u, v, y = 0) => {
          const a = (u - 0.5) * 2.58, x = 8.71 * S(a)
          return [x, head + 3.97 - 0.61 * v - 0.64 * sq(S(a)) + x * tilt + y,
            -1.9 + 10.66 * C(a) + (peaked ? 5.02 : 3.72) * v * S(u * P)]
        }
        for (let s of pair)
          grid(52, 11, (u, v) => peak(u, v, s * 0.134), s > 0 ? wool : welt, false, s > 0)
        arc((u) => peak(u, 1), welt, 0.15, 8, 54)
        if (museumFit) {
          // Topstitch through the outer edge of the peak, not its underside.
          const thread = blend(wool,0xeee5ca,.32)
          for(let i=0;i<25;i++)
            arc(t=>peak(.07+.86*(i+.65*t)/25,.85,.15),thread,.054,5,4)
          for(let i=0;i<8;i++)
            arc(t=>crown(.016+i*T/8,.29+t*.66),tint(wool,1.14),.06,6,39)
          for(const side of pair)
            ball(crown(side*1.24,.169),[.26,.35,.32],gold,12,9)
        }
      } else if (spec?.hat === 'cap') {
        group('Work cap')
        const navy = role === 'press' ? 0x273746 : 0x354c61, piping = tint(navy, 1.42)
        const panels = [[3.92, 8.13, 10.3], [4.09, 8.88, 11.12], [5.22, 8.99, 11.26],
          [7.52, 8.7, 10.74], [10.36, 7.61, 9.64], [12.21, 5.68, 7.1],
          [13.15, 3.04, 3.97], [13.45, 0.01, 0.01]]
        const crown = (a, v) => {
          const [y, w, d] = spline(panels, v)
          return [S(a) * w, head + y, -1.86 + C(a) * d]
        }
        grid(68, 39, (u, v) => crown(u * T, v), (_, u) => tint(navy, 1 - 0.057 * C(6 * T * u)))
        for (let i = 0; i < 6; i++) {
          arc((t) => crown((i * T) / 6, 0.14 + t * 0.84), piping, 0.085, 7, 29)
          if (!compact) {
            const p = crown(((i + 0.5) * T) / 6, 0.52)
            ball(p, [0.25, 0.23, 0.24], tint(navy, 0.59), 10, 8)
          }
        }
        ball([0, head + 13.48, -1.86], [0.78, 0.37, 0.78], piping, 21, 12)
        arc((t) => crown(t * T, 0.18), piping, 0.115, 9, 83)
        // Two skins, bound together around the turned edge of the short visor.
        const bill = (u, v, y = 0) => {
          const a = (u - 0.5) * 2.46, w = S(a), fall = C((u - 0.5) * P)
          return [w * (8.65 + 0.64 * v), head + 5.03 - 1.49 * w * w - (0.97 + 0.32 * w * w) * v + y,
            -1.84 + 10.72 * C(a) + 5.61 * v * fall]
        }
        for (let s of pair)
          grid(57, 11, (u, v) => bill(u, v, 0.128 * s), s > 0 ? navy : tint(navy, 0.7), false, s > 0)
        arc((u) => bill(u, 1), piping, 0.17, 10, 61)
        if (!compact) arc((u) => bill(u, 0.82, 0.145), tint(navy, 1.55), 0.051, 6, 58)
      }
      if (!spec || spec.hat === 'straw') {
        group('Sun hat')
        const straw = role === 'garden' ? 0xe0bc79 : role === 'carrier' ? 0xd7ad71 : 0xd8a661
        let brim = (p, a) => [
          p[0],
          p[1] + (role === 'garden' ? 0.45 : staff ? 0.12 : 1) * sm((p[0] * p[0] + p[2] * p[2]) / 45) * (0.8 * S(a * 2 + 0.1) + 0.45 * C(a * 3)),
          p[2] - 1.95,
        ]
        loft(
          [
            [head + 4.06, 7.48, 9.78],
            [head + 3.49, 13, 15.3],
            [head + 3.63, 15.5, 17],
            [head + 3.99, 15.45, 17],
            [head + 4.8, 9.71, 11.72],
            [head + 5.5, 9, 11],
            [head + 11.9, 8.32, 9.81],
            [head + 13.6, 6.86, 8.64],
            [head + 13.45, 4.37, 5.41],
            [head + 13.43, 0.001, 0.001],
          ],
          spec ? (_, u, v) => tint(straw, 1 + 0.042 * C(23 * T * u + 5 * T * v)) : straw,
          spec ? 84 : 64,
          compact ? 76 : 42,
          brim,
        )
        for (let i = 0; i < 8; i += compact ? 4 : 2)
          arc(
            (t) => brim([(9.4 + i * 0.813) * S(t * T), head + 4.91 - i * 0.124, (11.57 + i * 0.71) * C(t * T)], t * T),
            0xc38e52,
            0.069,
            6,
            60,
          )
        loft(
          [
            [head + 5.1, 9.38, 11.41],
            [head + 5.36, 9.29, 11.35],
            [head + 7.43, 9.06, 11.11],
          ],
          role === 'garden' ? 0x3d4a39 : staff ? 0x2f2927 : leather,
          64,
          8,
          brim,
        )
        if (spec) {
          arc((t) => brim([15.49 * S(t * T), head + 3.75, 17.06 * C(t * T)], t * T),
            tint(straw, 0.87), 0.16, 8, 91)
          arc((t) => brim([9.08 * S(t * T), head + 7.33, 11.16 * C(t * T)], t * T),
            tint(straw, 0.91), 0.071, 7, 86)
        }
      }
    }

    if (spec?.portraitOnly) {
      return {V:new Float32Array(V), N:new Float32Array(N), colors:new Uint8Array(K),
        indices:new Uint16Array(I), groups, head, eyes, headEnd:V.length, eyeRegions}
    }
    const dy = man ? 6 : 0,
      waist = man ? 104 : 102,
      ink = 0x272322,
      ivory = 0xede2c9
    // The seam of each leg rises into the same waistband at the hips.
    group('Neck')
    loft(
      [
        [head - 24, 12, 8.8, 0, -2],
        [head - 20, 7.6, 7, 0, -1.5],
        [head - 15, man ? 6.07 : 4.91, 5.48, 0, -1.34],
        [head - 9, man ? 5.79 : 5, 5.83, 0, -1.4],
        [head - 4, 5.88, 6.05, 0, -1.11],
      ],
      ([x, y, z]) => tint(skin, 0.95 - 0.24 * sm((y - head + 16) / 6) * cl(z + 2)),
    )
    // The two original museum readers wear the same ivory court shoes.
    const city = spec?.museum,
      workBoot = man && !city,
      farShoes = city && spec.distant,
      shoeStyle = city ? (spec.id === 0 || spec.id === 15 ? 0 : spec.style) : -1,
      trainer = shoeStyle === 0 || shoeStyle === 3,
      boot = shoeStyle === 1 || shoeStyle === 4,
      loafer = shoeStyle === 2 || shoeStyle === 5
    for (let s of pair) {
      let x0 = s * (staff ? 7.03 : man ? 14 : 10),
        z0 = s * (staff ? 0 : 5),
        angle = s * (staff ? 0.055 : man ? 0.194 : 0.134),
        ca = C(angle),
        sa = S(angle),
        side = s < 0 ? ' R' : ' L',
        shoe = city ? spec.shoe : spec?.leather ?? (staff ? 0x8b4c31 : man ? 0x88442a : 0xeee6d5),
        trim = city
          ? (trainer ? blend(shirt, spec.scarf, 0.22) : tint(shoe, 0.57))
          : staff ? 0x4d2d21 : man ? 0x563421 : 0x376552,
        sole = city ? (trainer ? 0xd9d1bf : blend(ink, shoe, 0.18)) : staff ? 0x37251e : man ? 0x382a24 : 0xc9bba3,
        at = (x, y, z) => [x0 + ca * x + sa * z, y, z0 + ca * z - sa * x],
        width = man ? 5.81 : 5.11,
        length = man ? 14.38 : 12.83,
        foot = ([x, y, z]) => at(x * (1 + 0.116 * S((z - 3) * 0.177)), y, z),
        rim = (a, y, d = 1) => {
          let u = S(a),
            v = C(a)
          return foot([width * u * W(A(u) + 0.00001, -0.32) * d, y, 6 + length * v * W(A(v) + 0.00001, -0.22) * d])
        }
      const shoeName = city
        ? ['Court sneaker', 'Chelsea boot', 'Penny loafer', 'Track sneaker', 'Lace-up boot', 'Saddle loafer'][shoeStyle]
        : man ? 'Welted work boot' : staff ? 'Penny loafer' : 'Court sneaker'
      group(shoeName + side)
      if (workBoot) {
        for (let j = 0; j < 9; j++) {
          let z = -6.4 + j * 3.01,
            d = 5.39 * Q(hi(0.1, 1 - W(A((z - 6) / 15), 3)))
          for (let t of pair) {
            let p = at(t * d * 0.414, 0.41, z + t * 0.32)
            loft(
              [
                [0, d * 0.48, 0.98, p[0], p[2]],
                [0.66, d * 0.55, 1.05, p[0], p[2]],
                [1.26, d * 0.52, 1.05, p[0], p[2]],
              ],
              ink,
              12,
              4,
              null,
              0.44,
            )
          }
        }
      }
      loft(
        [
          [workBoot ? 0.6 : 0, width * 0.96, length * 0.96, 0, 6],
          [man ? 0.79 : 0.3, width, length, 0, 6],
          [man ? 2.41 : 2.03, width, length, 0, 6],
          [man ? 2.69 : 2.44, width * 0.98, length * 0.99, 0, 6],
        ],
        sole,
        44,
        8,
        foot,
        0.73,
      )
      const welt = city ? (trainer ? 0xf5efdd : blend(leather, shoe, 0.28)) : man || staff ? 0x573627 : 0xf3ecd7
      const piping = city ? (trainer ? trim : 0xc59968) : man || staff ? 0xb98652 : 0xebdfc5
      if (!farShoes) {
        arc((t) => rim(t * T, man ? 2.72 : 2.02, 1.004), welt, 0.24, 7, 60)
        arc((t) => rim(t * T, workBoot ? 2.81 : 0.85, 1.005), piping, 0.102, 6, 56)
      }
      if (workBoot && !compact)
        for (let j = 0; j < 40; j++) arc((t) => rim((T * (j + t * 0.51)) / 40, 2.96, 1.012), 0xd6a975, 0.049, 5, 3)
      let upper = [
        [2.12, width * 0.96, length * 0.96, 0, 6],
        [3.55, width * 0.955, length * 0.962, 0, 6],
        [5.16, width * 0.94, length * 0.926, 0, 5.66],
        [6.43, width * 0.91, length * 0.82, 0, 4.76],
        [7.34, width * 0.887, length * 0.664, 0, 2.94],
        [8.92, width * 0.86, length * 0.525, 0, 1.48],
        [11.3, width * 0.838, 6.54, 0, 0.52],
      ]
      upper.push(
        ...(boot
          ? [
              [12.8, width * 0.82, 6.06, 0, 0.13],
              [15.45, width * 0.84, 6.19, 0, 0],
              [15.98, width * 0.76, 5.7, 0, 0],
            ]
          : workBoot
            ? [
                [14.6, 5.02, 6.48, 0, 0],
                [17.51, 5.27, 6.72, 0, 0],
                [18.18, 5.07, 6.44, 0, 0],
              ]
            : [
                [11.76, 4.35, 6.25, 0, 0.37],
                [12.07, 3.96, 5.6, 0, 0.25],
                [11.95, 2.35, 4.68, 0, 0.12],
              ]),
      )
      loft(upper, ([x, y, z], u, v) => tint(shoe, 0.92 + 0.072 * C(T * u) + 0.046 * S(y * 1.8 + u * T)), 46, 28, foot, 0.8)
      if (workBoot)
        loft(
          [
            [14.41, 5, 6.62],
            [15.61, 5.38, 6.78],
            [17.6, 5.36, 6.79],
            [18.34, 5.08, 6.66],
          ],
          trim,
          34,
          10,
          foot,
          0.78,
        )

      function upperAt(a, v, margin = 0.08) {
        let [y, w, d, x, z] = spline(upper, v),
          u = S(a),
          q = C(a)
        return foot([x + (w + margin) * u * W(A(u) + 0.00001, -0.2), y, z + (d + margin) * q * W(A(q) + 0.00001, -0.2)])
      }
      if (farShoes) {
        // A single panel preserves the colour at the back of the gallery.
        if (trainer) grid(20, 8, (u, v) => upperAt(1.1 * (2 * u - 1), 0.31 + 0.24 * v, 0.16), ivory, false)
      } else if (shoeStyle === 1) {
        // Elastic gores and a raised toe seam on the slip-on ankle boot.
        for (const k of pair) {
          const gore = (u, v) =>
            upperAt(k * (1.74 + (u - 0.5) * (0.54 + v * 0.72)), 0.41 + sq(2 * u - 1) * 0.07 + v * 0.47, 0.14)
          grid(26, 16, gore, trim, false, k < 0)
          for (let i = 0; i <= 4; i++) arc((t) => gore(i / 4, t), tint(trim, 1.25), 0.09, 6, 17)
        }
        arc((t) => upperAt((t - 0.5) * 2.08, 0.399 - 0.23 * sq(2 * t - 1)), trim, 0.105, 7, 42)
      } else if (staff || loafer) {
        let toe = (t) => upperAt(0.99 * (2 * t - 1), 0.216 + 0.24 * (1 - sq(2 * t - 1)), 0.041)
        arc(toe, tint(shoe, 0.67), 0.113, 7, 44)
        if (!compact && !city)
          for (let j = 0; j < 22; j++)
            arc(
              (t) =>
                upperAt(0.96 * ((2 * (j + t * 0.58)) / 22 - 1), 0.201 + 0.242 * (1 - sq((2 * (j + t * 0.58)) / 22 - 1)), 0.061),
              0xc08756,
              0.036,
              5,
              3,
            )
        let bridge = (t, v) =>
          upperAt(1.17 * (2 * t - 1), 0.239 + 0.319 * (1 - sq(2 * t - 1)) + 0.063 * v, 0.16 + 0.075 * S(P * v))
        grid(40, 8, bridge, shoeStyle === 5 ? blend(leather, ivory, 0.16) : tint(shoe, 0.81), false)
        for (let j = 0; j < 2; j++) arc((t) => bridge(t, j), trim, 0.078, 7, 40)
        if (loafer) arc((t) => bridge(0.4 + 0.2 * t, 0.5), shoeStyle === 5 ? gold : ink, 0.165, 8, 12)
        for (let s of pair) arc((t) => upperAt(s * (1.43 + 0.59 * t), 0.146 + t * 0.64, 0.057), trim, 0.058, 6, 24)
      } else if (city) {
        // Work on the surface of the upper so both sizes keep the laces
        // seated on the vamp and the contrasting panels follow the heel.
        const lace = boot ? blend(shoe, ivory, 0.38) : 0xf8f2e1
        const eyelet = (k, i) => upperAt(k * 0.417, (boot ? 0.45 : 0.406) + i * (boot ? 0.098 : 0.058), 0.18)
        for (const k of pair) {
          arc((t) => upperAt(k * (0.54 + 0.88 * sq(1 - t)), 0.13 + 0.54 * t, 0.11), tint(shoe, 0.72), 0.105, 7, 29)
          if (trainer) {
            const band = (u, v) =>
              upperAt(k * (1.02 + 0.76 * v + 0.23 * u + (shoeStyle === 3 ? 0.29 * S(P * v) : 0)), 0.064 + 0.55 * v, 0.17)
            grid(8, 23, band, trim, false, k < 0)
            arc((t) => band(1, t), tint(trim, 1.35), 0.084, 6, 22)
          }
          for (let i = 0; i < 4; i++) {
            if (!compact) ball(eyelet(k, i), [0.27, 0.27, 0.27], boot ? gold : trim, 8, 5)
            arc((t) => eyelet(k * (1 - 2 * t), i + t), lace, 0.154, 7, 13)
          }
        }
        if (trainer) grid(27, 11, (u, v) => upperAt(P + (u - 0.5) * (1.91 - 0.54 * v), 0.31 + 0.35 * v, 0.16), trim, false)
      } else
        for (let k of pair) {
          let path = [
            [4.39, 3.06, 10.6],
            [3.98, 5.45, 10.26],
            [3.15, 7.56, 10.69],
            [2.46, 9.08, 8.02],
            [2.6, 11.37, 6.4],
            [3.9, 11.6, 3.6],
            [4.46, 10.69, 0],
            [4.26, 7.19, -2.5],
            [3.98, 4.1, -3],
            [3.76, 3, -3.21],
          ]
          arc(
            (t) => {
              let [x, y, z] = spline(path, t)
              return at(x * k, y, z)
            },
            man ? 0x734027 : 0xc5b8a7,
            0.126,
            6,
            40,
          )
          if (!man) {
            for (let j = 0; j < 2; j++) {
              tube(
                [at(k * 4.98, 3.1, 6.71 - j * 2), at(k * 4.46, 6.1, 4.61 - j * 2), at(k * 4.32, 9.31, 2.62 - j * 2)],
                trim,
                0.54,
                10,
                8,
              )
            }
          } else {
            tube(
              [
                at(k * 4.96, 3.1, 10.1),
                at(k * 4.79, 6.17, 10.13),
                at(k * 3.67, 7.11, 11.38),
                at(k * 2, 7.26, 11.98),
                at(0, 7.34, 12.06),
              ],
              trim,
              0.091,
            )
          }
          for (let j = 0; j < (man ? 6 : 4); j++) {
            let y = 7.67 + j * (man ? 1.32 : 0.93),
              z = man ? [11.34, 9.11, 7.91, 7.11, 6.81, 6.73][j] : [10.86, 9.5, 8.42, 7.53][j],
              x = 2.39
            ball(at(k * x, y, z), [0.39, 0.4, 0.39], man ? gold : 0xb9aa93, 10, 6)
            tube(
              [at(k * x, y, z), at(0, y + 0.53, z + 0.4), at(-k * x, y + 0.72, z - (j < 2 ? 1 : 0.3))],
              man ? 0xc29052 : 0xfaf4de,
              0.172,
            )
          }
        }
      group((man ? 'Denim' : 'Pleated trouser') + side)
      if (city) {
        // The sock moves with the shin. Its ends stay tucked inside the shoe
        // and the trouser cuff even while the foot rocks onto its toe.
        const wool = boot ? tint(shoe, 0.93) : blend(pants, ink, 0.38)
        loft(
          [
            [6.3, 2.94, 3.54, x0, z0],
            [11, 3.02, 3.69, x0, z0],
            [17.5, 3.36, 3.78, x0, z0 * 0.91],
            [21, 3.92, 4.18, x0, z0 * 0.87],
          ],
          (p, u) => tint(wool, 0.95 + 0.05 * C(T * u * 8)), 30, 9,
        )
      }
      if (staff) {
        // Continuous front-to-back trouser panels. Inner seams meet at the seat.
        const drape = [
          [7.03, 7.91, 8.34, 7.88, 0.16],
          [7.55, 7.94, 8.36, 7.86, 0.18],
          [8.86, 7.89, 8.4, 7.84, 0.19],
          [10.13, 7.86, 8.36, 7.83, 0.25],
          [13.73, 7.69, 8.08, 7.8, 0.35],
          [22, 7.25, 7.5, 7.91, 0.07],
          [34, 7.19, 7.46, 8.02, -0.02],
          [41, 7.05, 7.51, 8.25, 0.03],
          [46, 7.18, 7.55, 8.38, 0.08],
          [52, 7.46, 7.96, 8.64, 0.21],
          [61, 7.89, 8.92, 8.89, 0.36],
          [70, 8.58, 9.78, 9.17, 0.16],
          [76, 8.99, 10.43, 9.26, -0.28],
          [80, 9.38, 11.06, 9.38, -0.67],
          [84, 9.61, 11.83, 9.61, -0.95],
          [90, 9.21, 12.11, 9.21, -1.17],
          [95, 8.42, 11.71, 8.42, -1.03],
          [102, 7.9, 10.77, 7.9, -0.91],
        ]
        function panel(u, v) {
          let [y, w, d, x, z] = spline(drape, v),
            a = (u * 2 - 0.5) * P,
            c = C(a),
            l = S(a),
            rise = sm((y - 79.8) / 11.2),
            crease = E(-sq(l / 0.184)),
            ankle = G(y - 10, 0, 6, 1)
          let g =
            (0.235 * crease - 0.088 * G(A(l) - 0.38, 0, 0.16, 1)) * (1 - rise) +
            0.57 * G(y - 10.8 - 1.6 * l, c - 0.7, 1.03, 0.53) -
            0.36 * G(y - 12.3 - 1.91 * l, c - 0.78, 1.15, 0.67) +
            0.31 * G(y - 15.28 + 1.8 * l, c - 0.66, 1.56, 0.53) +
            0.22 * G(y - 13.42 + 2.63 * l, c + 0.77, 1.26, 0.5) +
            0.24 * G(y - 42.4 + 2.61 * l, c + 0.8, 1.49, 0.52) -
            0.13 * G(y - 46.21 - 1.68 * l, c + 0.68, 2.2, 0.78) +
            0.19 * S(4 * a + y * 0.052) * G(y - 24, 0, 16, 1)
          let xx = x + (w + g) * l,
            zz = z + (d + g) * c
          let width = mix(19.24, 15.86, sm((y - 88) / 14)),
            height = mix(12.31, 10.77, sm((y - 90) / 12)),
            f = P * u
          xx = mix(xx, width * W(hi(0, S(f)), 0.87), rise)
          zz = mix(zz, -1.22 + 0.38 * sm((y - 90) / 12) + height * C(f) * W(A(C(f)) + 0.00001, -0.13), rise)
          let seam = 1 - sm((y - 74.7) / 5.1)
          xx = hi(0, xx - (1 - seam) * (1 - rise) * (x - w + g * l) * sq(lo(l, 0)))
          let pleat = G(xx - 8.2 - 0.14 * (y - 92), y - 95, 0.65, 9) - 0.53 * G(xx - 9.14 - 0.14 * (y - 92), y - 95, 0.66, 9)
          zz += 0.47 * pleat * sm((zz - 3) / 3)
          return [s * xx, y + (1.06 * c + 0.9 * sq(c) + 0.34 * S(2 * a)) * ankle, zz]
        }
        grid(
          60,
          86,
          panel,
          ([x, y, z], u, v) => tint(pants, (0.982 + 0.011 * S(u * T * 9 + v * 6)) * (0.86 + 0.14 * sm((y - 6.9) / 3))),
          false,
          s < 0,
        )
        for (let j = 0; j < 2; j++)
          arc(
            (t) => {
              let p = panel(0.5 + j * 0.007, t)
              p[0] += 0.064 * s
              return p
            },
            tint(pants, j ? 1.23 : 0.67),
            0.078,
            6,
            91,
          )
        for (let j = 0; j < 2; j++) arc((t) => panel(t, 0.027 + j * 0.035), tint(pants, j ? 1.15 : 0.76), 0.073, 6, 65)
        arc((t) => panel(0.196 + 0.173 * t, 0.968 - t * 0.145), tint(pants, 0.65), 0.137, 7, 32)
        arc((t) => panel(0.203 + 0.173 * t, 0.968 - t * 0.145), tint(pants, 1.19), 0.079, 6, 32)
        arc((t) => panel(0.722 + 0.125 * t, 0.864 + 0.01 * t), tint(pants, 0.69), 0.246, 8, 22)
        arc((t) => panel(0.722 + 0.125 * t, 0.861 + 0.01 * t), tint(pants, 1.17), 0.092, 7, 22)
        if (s > 0) arc((t) => panel(0.023 - 0.008 * t, 0.99 - 0.126 * t), tint(pants, 0.73), 0.085)
        continue
      }
      let X = x0,
        Z = z0,
        hip = s * (man ? 9.5 : 9.03),
        knee = s * (man ? 12.44 : 9.01),
        rows = [
          [man ? 15.83 : 9.26, man ? 6.7 : 7.96, man ? 7.6 : 8.2, X, Z],
          [man ? 17.9 : 10.74, man ? 6.61 : 8, man ? 7.81 : 8.2, X, Z],
          [man ? 19.1 : 12.22, man ? 7.26 : 8.19, man ? 8.26 : 8.28, X, Z + 0.13],
          [man ? 20.66 : 14.47, man ? 6.61 : 8.2, man ? 7.47 : 8.39, X, Z - 0.22],
          [27, man ? 6.98 : 8.35, 8.11, X * 0.96, Z * 0.84 - 0.7],
          [36, man ? 7.44 : 8.49, 8.58, knee + 0.42 * s, Z * 0.71 - 0.77],
          [44, man ? 7.12 : 8.37, 8.42, knee, Z * 0.65 + 0.3],
          [47, man ? 7.03 : 8.32, 8.01, knee, Z * 0.63 + 1.55],
          [51, man ? 7.29 : 8.32, 8.76, knee, Z * 0.62 + 1.86],
          [57, man ? 7.43 : 8.54, 8.91, knee * 0.98, Z * 0.5 + 1.1],
          [65, man ? 8.21 : 8.83, 9.84, knee * 0.94, Z * 0.39 + 0.56],
          [75, 9.31, 10.87, hip + 0.52 * s, Z * 0.18 + 0.13],
          [84, 9.91, 11.42, hip, Z * 0.09 - 0.8],
          [90, 9.57, 11.63, hip - 0.2 * s, -1.14],
          [96, 8.36, 10.7, hip * 0.92, -1.06],
          [waist, 6.1, 8.58, hip * 0.88, -1.07],
        ]
      if (city) {
        // Tailored trousers break over the vamp. Casual pairs taper into
        // turned cuffs. Keep the seat and waistband common to every cut.
        const hem = boot ? 13.7 : loafer ? 9.25 : 10.9
        const w = (man ? 0.26 : 0) + (boot ? 6.62 : loafer ? 7.1 : shoeStyle === 0 ? 7.57 : 6.51)
        for (let j = 0; j < 4; j++) {
          const y = hem + [0, 1.32, 2.86, 4.77][j]
          const fold = [0.11, 0.1, 0.28, -0.06][j]
          rows[j] = [y, w + fold, w + 0.77 + fold, X, Z + 0.15]
        }
        for (let j = 4; j < 11; j++) {
          const taper = (65 - rows[j][0]) / 43
          rows[j][1] = mix(rows[j][1], w + 0.25, taper)
          rows[j][2] = mix(rows[j][2], w + 0.8, taper)
        }
      }
      function pleat([x, y, z], a, v) {
        let g =
          0.26 * S(8 * a + y * 0.08) +
          0.19 * S(a * 5 - y * 0.072) +
          0.16 * C(a * 12 + 0.11 * y) +
          0.54 * S(y * 1.17 + 2.92 * S(a)) * G(y - 48, 0, 6.4, 1) +
          0.42 * S(y * 1.37 + 3.05 * C(a)) * G(y - (man ? 21 : 14), 0, 5, 1)
        if (!man) g += 0.33 * C(11 * a) * sm((y - 44) / 40)
        if (loafer) g = mix(g, 0.45 * g + 0.34 * E(-sq(S(a) / 0.17)), sm((76 - y) / 14))
        return [x + g * S(a), y + 0.42 * S(a * 2 + y * 0.11), z + g * C(a)]
      }
      function trouser(u, v) {
        let [y, w, d, x, z] = spline(rows, v),
          a = (2 * u - 0.5) * P,
          blend = sm((y - 77) / 14),
          b = P * u,
          dr = man ? 17.83 : 15.57,
          depth = man ? 11.19 : 10.58,
          hi = sm((y - 88) / (waist - 88)),
          h = sm((y - 75) / 3),
          low = sm((y - 78) / 12)
        let t = s * (A(x) - w + w * (1 + S(a)))
        t = mix(t, s * w * (1 + S(a)), h)

        let p = pleat([t, y, z + d * C(a)], a * s, v)
        p[0] = t + (p[0] - t) * (1 - h)
        let m = 19.05 + (dr + 0.21 - 19.05) * hi,
          f = 12.12 + (depth + 0.17 - 12.12) * hi
        let ang = low * b + (1 - low) * a
        let xx = low ? s * (m * W(Math.max(0, S(b)), 0.86)) : p[0],
          zz = low ? -1.3 + 0.35 * hi + f * C(b) * W(A(C(b)) + 0.00001, -0.14) : p[2]
        let g = 0.16 * S(ang * 9 + v * 9) + 0.12 * S(ang * 13 - v * 6)
        return [mix(p[0], xx, low), mix(p[1], y, low), mix(p[2], zz + g, low)]
      }

      // Integrate the turned hem into the leg grid so every seam and fold
      // receives exactly the same skin weights through a full step.
      const turned = city && !loafer
      const cuffTop = compact ? 2 / 18 : 4 / 32
      const facing = turned ? blend(pants, ivory, boot ? 0.067 : 0.14) : pants
      grid(
        farShoes ? 9 : compact ? 16 : 24,
        farShoes ? 12 : compact ? 18 : 32,
        trouser,
        ([x, y, z], u, v) => tint(v <= cuffTop ? facing : pants, 0.98 + 0.023 * C(u * 28 * T) + 0.019 * S(y * 0.99 + u * 18)),
        false,
        s < 0,
        true,
      )
      if (farShoes) continue
      for (let i = 0; i < 2; i++)
        arc(
          (t) => {
            let p = trouser(0.5 + i * 0.007, t)
            p[0] += s * 0.044
            return p
          },
          tint(pants, i ? 1.17 : 0.68),
          0.088,
          6,
          compact ? 75 : 74,
        )
      for (let i = 0; i < 2; i++)
        arc((t) => trouser(t, turned ? i * cuffTop : 0.03 + i * 0.007), tint(pants, i ? 1.19 : 0.74), turned ? 0.135 : 0.087, 6, 48)
      arc((t) => trouser(0.194 + 0.15 * t, 0.965 - t * 0.151), tint(pants, 0.71), 0.146, 7, 28)
      if (s === 1)
        for (let j = 0; j < 2; j++)
          arc((t) => trouser(0.008 + j * 0.008, 0.984 - t * 0.143), tint(pants, j ? 0.84 : 1.08), 0.071)
    }
    // Torso, collar, placket and stitched trim share a shaped shirt surface.
    const apron = spec?.apron
    // The approach and Macknight readers retain the original Jacquard and bag.
    const galleryWear = spec?.museum && spec.id !== 0 && spec.id !== 15
    const coatStyle = galleryWear && spec.style
    let Wd = man ? 17.83 : 15.57,
      dp = man ? 11.19 : 10.58
    if (!galleryWear) {
      group('Waist and belt')
      loft(
        [
          [waist - 3.78, Wd + 1.15, dp + 1.08, 0, -0.89],
          [waist - 3.69, Wd + 1.25, dp + 1.12, 0, -0.89],
          [waist - 0.51, Wd + 0.9, dp + 0.68, 0, -0.89],
          [waist, Wd + 0.77, dp + 0.58, 0, -0.89],
        ],
        leather,
        compact ? 116 : 74,
        compact ? 16 : 9,
        null,
        0.83,
      )
      if (apron == null) {
        if (staff) arc((t) => [2 * S(T * t), waist - 2 + 1.91 * C(t * T), dp + 0.42], gold, 0.28, 9, 32)
        else
          tube(
            [
              [-2.55, waist - 3.84, dp + 0.25],
              [-2.55, waist - 0.24, dp + 0.25],
              [2.5, waist - 0.24, dp + 0.25],
              [2.5, waist - 3.84, dp + 0.25],
              [-2.55, waist - 3.84, dp + 0.25],
            ],
            gold,
            0.31,
            9,
            32,
          )
        tube(
          [
            [-2.55, waist - 2, dp + 0.25],
            [0.36, waist - 2, dp + 0.38],
          ],
          gold,
          0.18,
        )
        for (let s of pair) {
          tube(
            [
              [s * 7.14, waist - 4.41, dp - 0.59],
              [s * 7.07, waist - 2.16, dp + 0.05],
              [s * 7, waist + 0.23, dp - 0.4],
            ],
            pants,
            0.79,
          )
        }
      }
    }

    group(galleryWear
      ? ['Pea coat', 'Bomber jacket', 'Cardigan sweater', 'Sport coat', 'Trench coat', 'Quilted jacket'][coatStyle]
      : staff ? 'Stand collar blouse' : man ? 'Linen work shirt' : 'Jacquard sweater')
    let torso = [
      [waist - 1.63, Wd - 0.61, dp - 0.04, 0, -0.85],
      [waist + 0.38, Wd + 0.12, dp + 0.32, 0, -0.92],
      [waist + 1.68, Wd + 0.61, dp + 0.93, 0, -1.15],
      [waist + 3.4, Wd - 0.45, dp + 0.42, 0, -1.21],
      [waist + 7.6, man ? 17.38 : 14.91, man ? 11.55 : 10.21, 0, -1.14],
      [116 + dy, man ? 18.45 : 15.62, man ? 11.9 : 10.8, 0, -1.24],
      [122 + dy, man ? 19.36 : 16.75, man ? 12.13 : 11.66, 0, -1.05],
      [127 + dy, man ? 20.26 : 17.38, man ? 11.95 : 11.65, 0, -1.43],
      [132 + dy, man ? 21.02 : 18.2, man ? 11.44 : 10.6, 0, -1.83],
      [135 + dy, man ? 21.74 : 18.74, man ? 10.66 : 9.58, 0, -2.23],
      [137.53 + dy, man ? 20.08 : 17.87, man ? 9.25 : 8.46, 0, -2.27],
      [139.56 + dy, man ? 15.42 : 13.5, man ? 7.51 : 7.39, 0, -1.98],
      [141.66 + dy, man ? 8.6 : 7.8, man ? 6.5 : 6.4, 0, -1.29],
      [142.23 + dy, 5.76, 5.84, 0, -1.22],
    ]
    if (galleryWear) {
      const hem = waist - [18, 8, 11, 15, 21, 12][coatStyle]
      // Flare over the seat, ease in at the waist, then fall into the same
      // shoulder profile as the tailored sleeves.
      const ease = coatStyle === 4 ? 1.86 : 2.51
      torso.splice(0, 5,
        [hem, 21.01, 14.37, 0, -1.14],
        [hem + 0.98, 21.37, 14.58, 0, -1.17],
        [mix(hem, waist, 0.52), man ? 20.87 : 20.39, 14.27, 0, -1.13],
        [waist - 0.63, Wd + ease, dp + ease, 0, -1.06],
        [waist + 5.41, Wd + ease, dp + ease, 0, -1.08],
      )
      for (let i = 5; i < 10; i++) {
        const allowance = 1.76 * sm((10 - i) / 5)
        torso[i][1] += allowance
        torso[i][2] += allowance
      }
    }
    function torsoAt(a, v) {
      let [y, w, d, x, z] = spline(torso, v),
        u = S(a),
        c = C(a),
        r =
          0.24 * S(a * 12 + v * 3) +
          0.17 * S(a * 8 - 2 * v) +
          0.23 * C(a * 17 - v * 2) +
          0.51 * G(y - waist - 4, 0, 4.3, 1) * S(y * 1.6 - 4 * u) +
          0.31 * S(a * 8 + y * 0.72) * G(y - waist - 6, 0, 7, 1)
      if (galleryWear) {
        r = 0.52 * r + 0.22 * C(6 * a + 2 * v) + 0.21 * G(y - waist, 0, 6, 1) * C(11 * a + 1.4 * v)
        if (coatStyle === 5) r += (0.24 - 0.43 * C(v * 8 * T)) * sm((0.84 - v) / 0.11)
        if (museumFit) {
          // Ease around the hip, compression under each arm, diagonal
          // tension above the pocket mouth. Use this same cut for trims.
          const loose = [0.84, 1.15, 0.69, 0.64, 0.83, 0.51][coatStyle]
          const waistFold = G(y - waist - 3 - 1.74*u, 0, 6, 1)
          const armhole = G(A(u)-0.88, y-125-dy-5*A(u), .23, 6)
          r += loose * (0.63 * waistFold * S(1.21*y - 4*u + C(a*4.1))
            + 0.78 * armhole * S(1.42*y + 6*C(a))
            + 0.45 * sm((.42-v)/.32) * S(10*a+1.8*v))
        }
      } else if (staff || man) {
        let F = cl(c),
          L = A(u),
          h = y - waist,
          armpit = G(y - (124 + dy), 0, 8.6, 1),
          zeta = man ? 0.71 : 1
        let tension = 0
        for (let j = 0; j < 6; j++) {
          let a = G(h - 3 - j * 6.31 - 0.15 * S(j) - 1.37 * L, L, 0.61, 0.262)
          tension += a * (0.31 - 0.55 * G(u, 0, 0.088, 1))
        }
        r =
          zeta *
            ((0.49 * G(h - 2.51 - 3.2 * L + 0.73 * u, 0, 1.11, 1) - 0.34 * G(h - 4.3 - 3.31 * L + 0.91 * u, 0, 1.25, 1)) * L +
              (0.67 * G(h - 6 + 5 * u, L - 0.61, 1.1, 0.44) - 0.29 * G(h - 7.41 + 5.1 * u, L - 0.58, 0.92, 0.38)) * cl(c) +
              0.39 * G(h - 8.46 - 4.19 * u, u - 0.31, 1.29, 0.49) +
              0.51 * G(u - 0.43 - 0.017 * h, h - 6, 0.114, 6.7) -
              0.29 * G(u - 0.54 - 0.017 * h, h - 6, 0.086, 7) +
              0.38 * G(u + 0.49 - 0.015 * h, h - 7, 0.091, 7.1) -
              0.38 * G(u + 0.59 - 0.015 * h, h - 7, 0.08, 7.1) +
              0.52 * G(h - 5.73 - 4 * u, L - 0.41, 1.26, 0.58) * cl(-c) +
              0.51 * G(y - 117 - dy - 11 * L, L - 0.78, 1.29, 0.25) +
              0.51 * G(y - 124 - dy - 7 * L, L - 0.69, 1.38, 0.32) -
              0.36 * G(y - 119 - dy - 11 * L, L - 0.8, 1.11, 0.23) +
              0.27 * G(y - 127 - dy - 4 * L, L - 0.79, 1.18, 0.27) -
              0.42 * G(y - 126 - dy, L - 0.86, 3.34, 0.18) +
              tension * F) +
          0.11 * S(a * 5 + v * 5) +
          0.071 * C(a * 9 - v * 2)
      }
      let X = (w + r) * u * W(A(u) + 0.00001, -0.12),
        Z = z + (d + r) * c * W(A(c) + 0.00001, -0.12)
      Z += cl(c) * ((man ? 0.57 : 1.79) * G(A(X) - 7, y - 123 - dy, 6, 6.3) - 0.39 * G(X, y - 124 - dy, 2, 6))
      return [X, y, Z]
    }
    const topat = (a, t, off = 0.15) => add(torsoAt(a, t), [off * S(a), 0, off * C(a)])
    grid(
      museumFit ? 56 : compact ? 28 : 44,
      museumFit ? 57 : galleryWear ? (compact ? 24 : 40) : compact ? 22 : 38,
      (u, v) => torsoAt(u * T, v),
      ([x, y, z], u, v) =>
        tint(
          shirt,
          staff || man
            ? 0.988 + 0.0085 * S(y * 3 + 41 * u)
            : 0.98 + 0.026 * C(40 * T * u) + 0.012 * S(y * 4) + 0.025 * S(12 * T * u + 1.4 * y),
        ),
      true,
      false,
      true,
    )
    if (galleryWear) {
      const hardware = []
      if (museumFit) {
        // Roll the hem back under the shell and return the facing up
        // inside the coat. The low-angle view should show lining.
        const binding = [[0,0],[.04,-.19],[.42,-.32],[.84,-.12],[1.11,.54],[1.44,2.6]]
        grid(56, 6, (u,v) => {
          const [inset,rise] = spline(binding,v)
          return add(topat(T*u,.001,-inset),[0,rise,0])
        }, (p,u,v) => tint(shirt,.92-.29*v), true, true, true)
      }
      const pea = coatStyle === 0, bomber = coatStyle === 1, knit = coatStyle === 2, blazer = coatStyle === 3, trench = coatStyle === 4
      const zipped = bomber || coatStyle === 5, double = pea || trench, scarf = spec.scarf
      const facing = blend(tint(shirt, 1.13), scarf, knit ? 0.44 : 0.19)
      const stitch = blend(shirt, ivory, 0.34), lining = blend(ivory, scarf, 0.26)
      const metal = blend(gold, ivory, 0.21)
      const ring = (v, color, r = 0.13, d = 0.39) =>
        arc((t) => topat(T * t, v, d), color, r, 7, compact ? 128 : 109)
      const button = (a, t, d = 0.5) => {
        const p = topat(a, t, d)
        ball(p, [0.89, 0.87, 0.5], edge, 18, 10)
        if (museumFit) hardware.push(() => {
          arc(u=>add(p,[.65*S(T*u),.65*C(T*u),.45]),pea ? metal : leather,.083,6,35)
          if (pea) ball(add(p,[0,0,.6]),[.28,.26,.079],metal,12,9)
          else tube([add(p,[-.19,0,.61]),add(p,[.19,0,.61])],stitch,.067)
        })
        ball(add(p, [0, 0, 0.32]), [0.73, 0.72, 0.31], pea ? metal : blend(leather, ivory, 0.17))
        if (!compact) for (const s of pair) ball(add(p, [0.19 * s, 0, 0.61]), [0.12, 0.12, 0.05], ink)
      }

      // Each cut shares the fitted shoulder but has its own collar, fastening
      // and hem. Allow enough depth for the turned edge to catch the light.
      loft(
        [
          [137, 10.4, 9.13], [139.8, 9.31, 8.54], [142.4, 8.17, 7.81],
          [zipped ? 146 : 144, 7.72, 7.37], [zipped ? 146.2 : 144.2, 6.06, 5.77],
        ].map(([y, w, d]) => [y + dy, w, d, 0, -1.42]),
        zipped ? facing : lining, 62, 16,
        ([x, y, z]) => [x, y - 1.57 * G(x, 0, 5, 1) * sm(z / 6), z + 0.48 * sm(z / 6)],
      )
      if (zipped) {
        for (const s of pair) arc((t) => topat(s * 0.046, 0.014 + t * 0.87, 0.48), seam, 0.32, 7, 67)
        arc((t) => topat(0, 0.015 + t * 0.858, 0.63), metal, 0.18, 6, 72)
        const pull = topat(0, 0.752, 1.15)
        ball(pull, [0.71, 0.58, 0.39], gold)
        tube([pull, add(pull, [0.53, -1.88, 0.9]), add(pull, [0.8, -3.26, 1.35])], leather, 0.46)
        if (museumFit) hardware.push(() => {
          for (let i=0;i<38;i++) {
            const v = .028+i*.0219, side = i%2 ? 1 : -1
            tube([topat(side*.032,v,.73),topat(-side*.005,v,.73)],metal,.089,5,3)
          }
          arc(t=>add(pull,[.51*S(T*t),.64*C(T*t)-.36,.34]),metal,.11,6,34)
        })
        if (!bomber) {
          for (let j = 1; j <= 6; j++) ring(j / 8, tint(shirt, 0.75), 0.11)
        }
      } else {
        const start = knit ? 0.39 : 0.44
        const open = (v) => 0.036 + 0.49 * v
        grid(21, 29, (u, v) => topat((2 * u - 1) * open(v * 1.16), mix(start, 0.894, v), 0.54), lining, false)
        for (const s of pair) {
          const lapel = (u, t) => {
            const turn = knit ? 0.137 : 0.20 + 0.22 * S(t * P) - 0.10 * G(t - 0.68, 0, 0.041, 1)
            const angle = open(t) + u * turn
            const fold = 0.81 + (knit ? 0.23 : 0.61) * S(P * u) + 0.32 * S(P * t)
            // Compress the turned edge under the webbing or scarf.
            const press = museumFit ? (spec.pack ? sm((angle-.46)/.18) : sm((t-.51)/.27)) : 0
            return topat(s * angle, mix(start, 0.827, t) - u * (knit ? 0 : 0.054), mix(fold,.48,press))
          }
          grid(4, compact ? 9 : 15, lapel, facing, false, s < 0, true)
          for (const u of [0, 1]) arc((t) => lapel(u, t), u ? seam : stitch, u ? 0.14 : 0.17, 6, 33)
          if (!knit) {
            const collar = (u, t) => topat(s * mix(0.49 + 0.11 * t, 0.97 - t * 0.16, u),
              0.791 + 0.099 * t - 0.08 * u, museumFit ? .59 + .19*S(P*u) : 1.39 + 0.43 * S(P * u))
            grid(7, 4, collar, tint(facing, 1.09), false, s < 0, true)
            arc((t) => collar(t, 0), seam, 0.17)
          }
        }
        const front = double ? -0.33 : -0.072
        arc((t) => topat(front * (1 - sm((t - 0.78) / 0.22)), 0.01 + (start - 0.01) * t, 0.47), seam, 0.19, 6, 42)
        for (let i = 0; i < (knit ? 4 : 3); i++) {
          const t = knit ? 0.105 + i * 0.084 : 0.142 + i * 0.129
          if (double) for (const s of pair) button(0.24 * s, t)
          else button(0, t)
        }
      }
      if (knit || bomber) {
        grid(81, 11, (u, v) => topat(T * u, 0.012 + 0.122 * v, 0.44),
          (p, u, v) => tint(facing, 0.96 + 0.07 * C(18 * T * u)))
        ring(0.103, scarf, 0.24, 0.76)
        ring(0.127, seam, 0.14, 0.72)
      }
      ring(0.021, stitch)
      for (const s of pair) {
        // The angle and width of the pocket welt follow the lower front panel.
        const welt = (u, v) => topat(s * (0.41 + 0.54 * u), (trench ? 0.134 : 0.197) +
          (blazer || pea ? 0.017 * u : 0.083 * u) + 0.045 * v, 0.58 + 0.33 * S(P * v))
        grid(8, 3, welt, facing, false, s < 0, true)
        arc((t) => welt(t, 1), seam, 0.26, 7, 23)
        arc((t) => welt(t, 0), stitch, 0.13)
        if (pea || trench) button(s * 0.69, (trench ? 0.203 : 0.228), 0.99)
        arc((t) => topat(s * (2.51 - 0.25 * t), 0.016 + t * 0.73, 0.24), tint(shirt, 0.76), 0.13, 6, 58)
      }
      if (blazer || trench) {
        // A small folded square peeks above the breast welt.
        const underHarness = museumFit && spec.pack
        const square = underHarness ? .51 : .54, span = underHarness ? .103 : .25
        grid(15, 8, (u, v) => topat(square + span * u, 0.518 + v * (0.054 + 0.019 * S(T * u)), 0.63), scarf, false)
        arc((t) => topat(0.48 + t * (underHarness ? .151 : .37), 0.516 + t * 0.011, 0.98),
          facing, underHarness ? .37 : .79)
      }
      if (trench) {
        grid(91, 10, (u, v) => topat(u * T, 0.288 + v * 0.056, 0.86 + 0.14 * S(P * v)), facing)
        for (const v of [0.289, 0.342]) ring(v, seam, 0.16, 1.14)
        const buckle = (a, v) => topat(a, v, 1.55)
        tube([buckle(-0.18, 0.287), buckle(0.18, 0.287), buckle(0.18, 0.347),
          buckle(-0.18, 0.347), buckle(-0.18, 0.287)], metal, 0.35, 7, 27)
        arc((t) => buckle(-0.18 + t * 0.23, 0.32), metal, 0.22)
      }

      if (spec.pack) {
        // Tapered leather straps roll over the shoulders and tuck into the
        // lower corners of the bag. The webbing and edge cords use one curve.
        group('Leather backpack')
        const hide = blend(leather, 0x945733, 0.46), piping = tint(hide, 1.39)
        for (const s of pair) {
          const paths = pair.map((w) => {
            // Preserve the winding on the return run. Mirroring X alone
            // pinched the lower right strap through itself under the arm.
            const turn = museumFit ? s*w : w
            const strap = (a, v) => topat(s * a + w * 0.093, v, museumFit ? 1.37 : 1.78)
            return [
              [s * 13, 101 + dy + 1.61 * turn, -21], [s * 19, 104 + dy + 1.51 * turn, -12],
              [s * (man ? 21.21 : 19.34), 107 + dy + 1.58 * turn, -1],
              strap(1.01, 0.342), strap(0.759, 0.422), strap(0.74, 0.525),
              strap(0.77, 0.646), strap(0.82, 0.749), strap(0.89, 0.83),
              [s * (man ? 13.57 : 12.48) + 1.55 * w, 140.6 + dy - 0.53 * w * s, 2.24],
              [s * (man ? 13.64 : 12.17) + 1.63 * w, 141.41 + dy - 0.41 * w * s, -3.94],
              [s * 11.42 + w * 1.6, 139 + dy, -10.46], [s * 9.62 + w * 1.6, 133 + dy, -17.21],
            ]
          })
          const web = (u, t) => ler(spline(paths[0], t), spline(paths[1], t), u)
          grid(2, museumFit ? 56 : compact ? 19 : 31, web, hide, false, false, true)
          for (const u of [0, 1]) arc((t) => web(u, t), u ? piping : edge, 0.17, 6, museumFit ? 130 : 75)
          if (museumFit) {
            const at = (u,t)=>add(web(u,t),[.11*s,0,.18])
            // Stitched harness and two real sliding frames on the straps.
            for (const u of [.12,.88]) for(let j=0;j<22;j++)
              arc(t=>at(u,.37+.015*(j+.53*t)),stitch,.052,5,3)
            hardware.push(()=>{
              for (const t of [.309,.348]) arc(u=>at(u,t),metal,.205)
              for (const u of [0,1]) arc(t=>at(u,.309+.039*t),metal,.205)
              ball(at(.5,.397),[.34,.35,.19],metal,14,9)
            })
          } else for (const t of [0.309, 0.348]) arc((u) => add(web(u, t), [0, 0, 0.22]), metal, 0.31)
        }
        const panel = (rows, color, power = 0.55) => loft(rows.map(([y, w, d, z]) => [y + dy, w, d, 0, z]),
          color, compact ? 62 : 52, compact ? 37 : 31, null, power)
        panel([[94, 1, 1, -20], [95, 13, 5, -20], [98, 15.64, 6.72, -20],
          [118, 15.79, 7, -20], [129, 14.81, 6.46, -19], [135, 10.84, 5.61, -18],
          [137.4, 5, 3, -18], [137.6, 0.24, 0.2, -18]], hide, 0.69)
        tube([[-5, 135 + dy, -17.4], [-4.11, 140 + dy, -17.89], [4.11, 140 + dy, -17.89],
          [5, 135 + dy, -17.4]], leather, 0.94, 9, 33)
        for (const s of pair) {
          tube([[s * 15.87, 106 + dy, -19], [s * 15.84, 122 + dy, -19],
            [s * 13.3, 132.56 + dy, -19], [s * 8.4, 136.39 + dy, -18.44],
            [0, 137.89 + dy, -18.44]], edge, 0.34, 7, 32)
          ball([s * 15.81, 115 + dy, -19], [0.53, 1.31, 0.61], metal)
        }
        panel([[98, 10, 1.47, -26], [99, 11.9, 3.63, -26], [113, 12, 3.44, -26],
          [115, 11.81, 2.96, -26], [116, 10, 0.76, -26]], piping)
        panel([[109, 10.31, 3.38, -27], [110.6, 12.46, 4.11, -27], [115.08, 12.55, 3.96, -27],
          [117.68, 11, 2.4, -26]], leather)
        tube([[0, 115.08 + dy, -31.14], [0, 109 + dy, -31], [0, 104 + dy, -30]], hide, 1.35)
        if (museumFit) {
          // The leather stamp, pocket seam and catch sit on the curved
          // outside of the bag. Distinct stitch lengths follow the flap.
          const edgeAt = t=>{
            const a = (t-.5)*2.38
            return [12.44*S(a),110.76+dy,-27-4.22*W(C(a),.55)]
          }
          arc(edgeAt,edge,.125,7,54)
          for (let i=0;i<28;i++)
            arc(t=>add(edgeAt((i+.56*t)/28),[0,.47,-.04]),stitch,.069,5,3)
          const mark = (a,r) => [r*S(a),123.31+dy+r*C(a),-26.49+.2*C(a)]
          arc(t=>mark(T*t,2.99),edge,.21,8,60)
          arc(t=>mark(T*t,2.58),piping,.14,8,60)
          for(const s of pair) arc(t=>add(mark(0,0),[s*.86*S(P*t)+.44*(1-2*t),1.72*(1-2*t),-.14]),
            tint(leather,.72),.149,7,34)
          hardware.push(()=>{
            for(const side of pair)
              ball([side*10.49,113+dy,-29.86],[.47,.47,.27],metal,14,10)
            ball([0,108.84+dy,-32.26],[1.18,1.21,.46],metal)
            ball([0,108.84+dy,-32.69],[.55,.56,.14],hide)
          })
        } else ball([0, 108.84 + dy, -32.26], [1.18, 1.21, 0.46], metal)
      } else {
        group('Fringed scarf')
        const border = blend(scarf, ivory, 0.53)
        const tail = (u, t) => {
          const tuck = sm((t - 0.66) / 0.34)
          const a = (0.422 + 0.057 * S(t * P) + 0.28 * (2 * u - 1)) * (1 - 0.54 * tuck)
          const v = mix(0.342, 0.812, t)
          return add(topat(a, v, 2.08 + 0.42 * S(2 * T * u - t * 1.4) - (museumFit ? 1.04 : 1.94) * tuck), [0, 1.51 * u, 0.38])
        }
        grid(museumFit ? 24 : compact ? 7 : 11, compact ? 10 : 16, tail,
          (p, u, v) => tint(scarf, 0.99 + 0.065 * C(4 * T * u)), false, false, true)
        if (museumFit) {
          for (const u of [.024,.976])
            arc(t => tail(u,t),tint(scarf,.81),.135,6,44)
          for (let j=0;j<7;j++) {
            const u=.09+j*.137
            arc(t=>add(tail(u,t),[0,0,.09]),blend(scarf,border,j%3 ? .19 : .42),.054,6,48)
          }
        }
        for (const t of [0.046, 0.097]) arc((u) => tail(u, t), border, 0.23, 6, 26)
        for (let j = 0; j < (compact ? 6 : 11); j++) {
          const p = tail(j / (compact ? 5 : 10), 0)
          tube([p, add(p, [-0.41, -1.78, 0.37]), add(p, [0.4 * S(j), -3.7 + 0.44 * C(j), 0.29])],
            j % 3 ? scarf : border, 0.29, 6, 9)
        }
        const fold = (a, t) => {
          const r = 9.83 + 1.71 * S(P * t) + 0.42 * S(5 * P * t + 2 * a) + 1.74 * (1 - t)
          // The inclined jaw needs room inside the loop during a reading
          // pause. Keep the scarf high at the nape and dip at the chin.
          const drop = museumFit && spec.reader ? 3.2*sm((C(a)+.14)/1.06)*(.41+.59*t) : 0
          return [r * S(a), 136.9 + dy + 8.86 * t - 4.67 * cl(C(a)) * (1 - t) - 1.17 * S(a + t * 3) - drop,
            -0.84 + r * C(a) + 1.71 * (1 - t) * cl(C(a)) + drop*.23]
        }
        grid(museumFit ? 52 : compact ? 23 : 35, museumFit ? 22 : compact ? 9 : 14, (u, v) => fold(T * u, v),
          (p, u, v) => tint(scarf, 0.98 + 0.081 * S(v * 5 * P + u * 2 * T)), true, false, true)
        if (museumFit) {
          // Turn the upper edge in toward the throat. Continue the lower
          // wrap into the hanging end, where it used to cut through.
          grid(52, 9, (u,v) => {
            const a = T*u, [x,y,z] = fold(a,1), k = 1-.37*sm(v)
            return [x*k, y+.51*S(P*v)-1.95*v*v, (z+.84)*k-.84]
          }, (_,u,v)=>tint(scarf,1.03-.46*v),true,false,true)
          for (let i=0; i<4; ++i) {
            const route=u=>fold(T*u,.14+.17*i+.075*S(T*u+i*.61))
            arc(route,blend(scarf,border,i===0 ? .62 : .24),.155,7,138)
          }
        }
        for (const v of [0.04, 0.98])
          arc((u) => fold(T * u, v), tint(scarf, 1.14), 0.43, 7, 89)
      }
      if (museumFit) {
        group('Brass fastenings')
        for (const fasten of hardware) fasten()
      }
    } else if (staff) {
      // Folded button placket, edge stitching, top button and back yoke.
      let pla = (q, t, d = 0) => {
        let v = 0.041 + 0.847 * t,
          ang = q * (0.059 + 0.039 * sm((t - 0.75) / 0.25))
        return topat(ang, v, 0.19 + 0.143 * sm((q + 1) * 6) * sm((1 - q) * 6) + d)
      }
      grid(13, 81, (u, v) => pla(2 * u - 1, v), tint(shirt, 1.039), false)
      for (let s of pair) {
        arc((t) => pla(s * 0.99, t), tint(shirt, s < 0 ? 0.75 : 1.18), 0.073, 6, 83)
        if (!compact)
          for (let j = 0; j < 45; j++) arc((t) => pla(s * 0.76, (j + t * 0.49) / 45, 0.03), tint(shirt, 1.31), 0.037, 5, 4)
      }
      for (let j = 0; j < 6; j++) {
        let v = [0.062, 0.226, 0.377, 0.501, 0.643, 0.857][j],
          p = pla(0, v, 0.14)
        ball(p, [0.438, 0.455, 0.211], 0x382521, 18, 10)
        for (let s of pair) ball(add(p, [s * 0.13, 0.01, 0.19]), [0.074, 0.08, 0.038], 0xce8362, 8, 5)
      }
      let collar = [
        [137.37, 10.98, 8.67, 0, -1.73],
        [138.78, 9.72, 8.41, 0, -1.51],
        [141.08, 7.51, 7.27, 0, -1.13],
        [143.41, 6.71, 6.73, 0, -1.3],
        [143.8, 6.56, 6.59, 0, -1.34],
        [143.77, 6.11, 6.12, 0, -1.33],
        [143.13, 6.08, 6.1, 0, -1.33],
      ]
      function collarAt(a, v) {
        let [y, w, d, x, z] = spline(collar, v)
        return [w * S(a), y - 1.3 * G(S(a) - 0.08, 0, 0.76, 1) * cl(C(a)), z + d * C(a)]
      }
      grid(
        78,
        28,
        (u, v) => collarAt(u * T, v),
        ([x, y, z], u, v) => tint(shirt, v < 0.66 ? 1.038 : 0.77),
      )
      arc((t) => collarAt(t * T, 0.588), tint(shirt, 1.26), 0.075, 6, 77)
      arc((t) => collarAt(t * T, 0.13), tint(shirt, 0.83), 0.086, 6, 77)
      arc((t) => collarAt(0.148 - 0.061 * t, 0.19 + 0.473 * t), tint(shirt, 0.74), 0.084)
      ball(collarAt(0, 0.437), [0.45, 0.39, 0.3], ink)
      for (let j = 0; j < 2; j++)
        arc(
          (t) => topat(1.78 + 2.72 * t, 0.704 + 0.042 * sq(S(P * t)) + j * 0.012, 0.086),
          tint(shirt, j ? 1.19 : 0.72),
          0.091,
          6,
          82,
        )
      for (let s of pair) arc((t) => topat(s * (0.39 + t * 1.42), 0.913 - 0.112 * t, 0.096), tint(shirt, 0.8), 0.084, 6, 47)
    } else if (man) {
      for (let s of pair) arc((t) => topat(s * 0.042, 0.028 + 0.93 * t, 0.23), tint(shirt, s === 1 ? 0.8 : 1.11), 0.085, 7, 79)
      for (let j = 0; j < 5; j++) {
        let p = topat(0, 0.089 + j * 0.128, 0.47)
        ball(p, [0.47, 0.48, 0.21], 0xe2c9a8, 16, 10)
        for (let s of pair) ball(add(p, [s * 0.14, 0.01, 0.18]), [0.071, 0.08, 0.049], leather, 8, 5)
      }
      grid(18, 26, (u, v) => topat((u - 0.5) * v * 0.96, 0.668 + 0.31 * v, 0.46), ivory, false)
      for (let s of pair) {
        grid(
          19,
          21,
          (u, v) => {
            let p = topat(
              s * mix(0.08 + 0.46 * v, 0.42 + 0.31 * v, u),
              0.69 + 0.296 * v - 0.028 * S(u * P),
              0.59 + 0.41 * S(P * u),
            )
            p[1] -= 2.18 * (1 - u) * (1 - v)
            return p
          },
          tint(shirt, 1.12),
          false,
          s < 0,
        )
        arc((t) => topat(s * (0.42 + 0.31 * t), 0.69 + 0.296 * t, 0.69), tint(seam, 1.29), 0.11)
      }
      loft(
        [
          [145.5, 9.35, 7.62, 0, -1.3],
          [147.7, 8.36, 7.29, 0, -1.33],
          [150.14, 7.18, 6.9, 0, -1.26],
        ],
        tint(shirt, 1.06),
        42,
        8,
        ([x, y, z], a) => [x, y - 5 * G(x, 0, 4, 1) * sm(z / 6), z],
      )
      if (apron == null) {
        grid(
          15,
          32,
          (u, v) => topat(0.256 + 0.493 * u, 0.445 + 0.229 * v - 0.018 * C(u * T) * (1 - v), 0.41),
          tint(shirt, 1.05),
          false,
        )
        arc((t) => topat(0.256 + 0.493 * t, 0.67, 0.52), seam, 0.15)
        ball(topat(0.48, 0.632, 0.67), [0.42, 0.42, 0.2], ivory)
      }
    } else {
      loft(
        [
          [138.44, 9.41, 8.44, 0, -1.57],
          [140.81, 8.17, 7.58, 0, -1.32],
          [142.77, 6.74, 6.42, 0, -1.23],
          [144.84, 6.57, 6.33, 0, -1.24],
          [145.06, 6.4, 6.28, 0, -1.28],
        ],
        tint(shirt, 0.91),
        44,
        14,
      )
      for (let i = 0; i < 4; i++)
        arc((t) => [6.61 * S(T * t), 142.99 + i * 0.51, 6.44 * C(T * t) - 1.26], tint(shirt, 1.14), 0.127, 6, 46)
      for (let i = 0; i < 2; i++) arc((t) => topat(t * T, 0.713 + i * 0.101, 0.23), 0xd6bc8b, 0.154, 6, compact ? 132 : 104)
      for (let j = 0, n = compact ? 16 : 36; j < n; j++) {
        let a = (j * T) / n
        arc(
          (t) => topat(a + 0.059 * S(t * T), 0.763 + 0.034 * C(t * T), 0.25),
          j % 2 ? 0xf3d8a6 : 0xe1a653,
          0.164,
          6,
          compact ? 27 : 15,
        )
      }
    }
    for (let s of pair) arc((t) => topat(s * 1.57, 0.02 + t * 0.73, 0.13), tint(shirt, 0.81), 0.088, 6, 50)
    if (apron != null) {
      group('Work shirt apron')
      // A high, narrow bib for service, shorter hems for the walking crew.
      // Both halves of the apron are cut from the same curved waist seam.
      const service = spec.role === 'pour' || spec.role === 'stir'
      const utility = spec.role === 'press' || spec.role === 'cellar'
      const carrier = spec.role === 'carrier'
      const length = service ? 30 : utility ? 28 : carrier ? 23 : 22
      const facing = blend(apron, leather, utility ? 0.79 : 0.44)
      const binding = blend(apron, ivory, service ? 0.46 : 0.28)
      const strap = utility ? leather : tint(apron, 1.27)
      const lip = service ? 0.60 : utility ? 0.565 : 0.54
      const cut = (man ? 0.50 : 0.55) + (utility ? 0.08 : 0)
      const seamY = waist - 1.64
      const band = (a, d = 0) => [
        (Wd + 1.72 + d) * S(a) * W(A(S(a)) + 0.00001, -0.17),
        seamY - 0.29 * C(a) + 0.12 * S(a * 2),
        -0.92 + (dp + 1.93 + d) * C(a) * W(A(C(a)) + 0.00001, -0.17),
      ]
      function bib(q, t) {
        const a = q * mix(1.27, cut, sm(t * 1.22))
        const v = lip * t - 0.014 * (1 - sq(q)) * t
        const fold = 0.28 * S(13 * q + 1.6 * t) * sq(1 - t) + 0.22 * S(7 * q - 2 * t) * S(P * t)
        const point = topat(a, v, 1.35 + fold)
        point[2] += (man ? 0.43 : 0.98) * G(point[0], v - 0.45, 5.8, 0.19)
        return ler(band(1.27 * q), point, sm(t / 0.18))
      }
      function skirt(q, t) {
        const p = band(1.27 * q), fall = 1 - t, flare = sm(fall * 1.9)
        const fold = S(q * 13 - 1.27 * fall) + 0.43 * S(q * 22 + fall * 2)
        return [
          mix(p[0], q * (19 + 0.74 * fall), flare),
          p[1] - length * fall + (1.68 * sq(q) + 0.36 * fold) * fall,
          mix(p[2], 16.15 - 9.64 * W(A(q), 4) + 1.46 * fall, flare) + 0.74 * fold * fall,
        ]
      }
      for (const surface of [bib, skirt]) {
        grid(compact ? 12 : 18, compact ? 8 : 14, (u, v) => surface(u * 2 - 1, v),
          (p, u, v) => tint(apron, 0.96 + 0.06 * C(u * T * 4 - 1.8 * v) + 0.05 * S(P * v)), false, false, true)
        for (const s of pair) arc((t) => surface(s, t), tint(apron, 0.68), 0.21, 6, 35)
      }
      arc((t) => bib(2 * t - 1, 1), binding, 0.22, 6, 48)
      arc((t) => skirt(2 * t - 1, 0), binding, 0.23, 6, 48)

      // Each strap follows the shirt to the shoulder, rolls across its crown,
      // then crosses the opposite strap on the way to the rear waistband.
      for (const s of pair) {
        const paths = pair.map((w) => {
          const front = (a, v) => topat(s * a + 0.077 * w, v, 0.86)
          const back = (a, v) => topat(P - s * a - w * 0.083, v, s > 0 ? 0.89 : 0.66)
          return [
            add(bib(s * 0.78 + w * 0.117, 0.92), [0, 0, 0.39]),
            add(bib(s * 0.78 + w * 0.117, 1), [0, 0, 0.41]),
            front(0.51, 0.66), front(0.58, 0.74), front(0.77, 0.82),
            [s * (man ? 12.46 : 10.96) + 1.36 * w, 140.31 + dy - 0.48 * s * w, 2.73],
            [s * (man ? 12.84 : 11.23) + 1.38 * w, 141.21 + dy - 0.39 * s * w, -1.88],
            [s * (man ? 12.25 : 10.65) + 1.33 * w, 140.34 + dy - 0.46 * s * w, -6.37],
            back(0.70, 0.81), back(0.51, 0.73), back(0.32, 0.63),
            back(0, 0.51), back(-0.31, 0.40), back(-0.56, 0.28), back(-0.74, 0.14),
            band(P + s * 0.80 - w * 0.086, 0.15),
          ]
        })
        const web = (t, u) => ler(spline(paths[0], t), spline(paths[1], t), u)
        grid(2, compact ? 20 : 34, (u, v) => web(v, u), strap, false, false, true)
        for (const u of [0, 1]) arc((t) => web(t, u), tint(strap, u ? 1.21 : 0.68), 0.106, 5, 81)
        const buckle = (t, u) => add(web(t, u), [0, 0, 0.21])
        tube([buckle(0.077, 0), buckle(0.077, 1), buckle(0.104, 1), buckle(0.104, 0), buckle(0.077, 0)], gold, 0.18, 6, 18)
        ball(buckle(0.021, 0.5), [0.43, 0.43, 0.18], gold, 9, 5)
      }

      // Bound patch pockets stand proud at the opening and lie flat at the base.
      function pocket(surface, x, width, y, h, split) {
        const at = (u, v) => {
          const q = x + width * (2 * u - 1) * (1 - 0.10 * sq(1 - v))
          const t = y + h * v + (1 - v) * sq(2 * u - 1) * 0.045
          return add(surface(q, t), [0, 0, 0.63 + 0.57 * v * S(P * u)])
        }
        grid(compact ? 8 : 12, compact ? 5 : 7, at, tint(apron, 1.16), false, false, true)
        for (const side of [0, 1]) {
          arc((t) => at(side, t), facing, 0.15, 5, 17)
          ball(at(side, 1), [0.37, 0.36, 0.21], gold, 8, 5)
        }
        arc((t) => at(t, 0), facing, 0.16, 5, 32)
        arc((t) => at(t, 1), binding, 0.23, 6, 38)
        if (split) arc((t) => at(0.57, t), binding, 0.135, 5, 18)
      }
      if (utility || carrier) pocket(bib, utility ? 0.22 : -0.16, 0.46, 0.39, 0.41, utility)
      pocket(skirt, service ? -0.26 : 0, service ? 0.44 : 0.69, 0.21, 0.54, !service)
      if (service) {
        // Matching embroidered vine and cluster on the two claret bibs.
        const thread = blend(gold, ivory, 0.39)
        const stitch = (q, t) => add(bib(q, t), [0, 0, 0.38])
        for (let row = 0; row < 3; row++)
          for (let i = 0; i < 3 - row; i++)
            ball(stitch((i - 1 + row / 2) * 0.11, 0.724 - 0.025 * row), [0.61, 0.58, 0.23], thread, 8, 5)
        arc((t) => stitch(0.082 * t, 0.736 + 0.055 * t), thread, 0.146)
        ball(stitch(-0.072, 0.757), [1.19, 0.51, 0.26], thread, 11, 6, -0.45)
      }
      // A continuous belt keeps the top of the skirt tucked underneath it.
      const tie = (a, v) => add(band(a, 0.79 + 0.23 * S(v * P)), [0, 3.47 * (v - 0.5), 0])
      grid(39, 3, (u, v) => tie(u * T, v), facing, true, false, true)
      arc((t) => tie(T * t, 0.90), binding, 0.12, 5, compact ? 128 : 96)
      const knot = band(P, 1.77)
      ball(knot, [2.15, 1.82, 1.24], strap, 15, 9)
      for (const s of pair) {
        const end = (t, u) => add(knot, [
          s * (1.07 + 5.7 * t + 0.91 * S(t * T)) + 2.19 * (u - 0.5),
          -t * (13.2 + s * 2.87) + u * t,
          -0.72 * S(P * t) - 0.48 * C(t * T + 0.41 * s) + 0.43 * u,
        ])
        grid(2, 8, (u, t) => end(t, u), strap, false, false, true)
        arc((t) => end(t, 0), binding, 0.12, 5, 26)
      }
    } else if (spec && staff) {
      // The field blouse has a reinforced, buttoned breast pocket.
      const pocket = (u, v) => topat(0.228 + 0.51 * u, 0.419 + 0.204 * v + 0.039 * sq(2 * u - 1) * (1 - v), 0.61)
      grid(7, 6, pocket, tint(shirt, 1.08), false, false, true)
      arc((t) => pocket(t, 1), blend(shirt, leather, 0.48), 0.24)
      for (const u of [0, 1]) arc((t) => pocket(u, t), tint(shirt, 0.81), 0.11)
      ball(add(pocket(0.5, 0.81), [0.16, 0, 0.22]), [0.46, 0.46, 0.24], leather)
    } else if (!galleryWear && !staff) {
      group(man ? 'Harvest pouch' : 'Crossbody bag')
      let bx = man ? -12 : -13,
        by = man ? 90 : 93,
        bz = man ? 10.91 : 10.92,
        bc = spec ? tint(leather, 1.28) : man ? 0x966140 : 0x883929
      if (!man) {
        // Roll the webbing from flat across the shoulder to vertical around
        // the hip, following the embroidered edge, belt and bag attachment.
        const strap = [
          [bx + 3, by + 4, bz + 2, 1, -0.41, 0],
          [-7, 102, 12, 1, -0.43, 0],
          [-3, 111, 11.11, 1, -0.43, 0],
          [2, 120, 12.74, 1, -0.43, 0],
          [6.4, 128, 11.92, 1, -0.38, 0],
          [10, 135, 6.99, 1, -0.33, 0],
          [12.1, 139.2, 3.44, 1, -0.31, 0],
          [12.5, 140.31, 0.81, 1, -0.28, 0],
          [12.64, 140.93, -2.55, 1, -0.27, 0],
          [12.25, 140.46, -6.95, 1, -0.31, 0],
          [11.03, 138.18, -10.24, 1, -0.39, 0],
          [9.67, 134.45, -12.18, 1, -0.41, 0],
          [8, 131, -13.4, 1, -0.44, 0],
          [3, 120, -14.26, 1, -0.44, 0],
          [-2, 111, -12.84, 1, -0.5, 0],
          [-6.42, 103.9, -12.69, 0.81, -0.66, 0],
          [-11.33, 100.75, -10.79, 0.46, -1, -0.18],
          [-15.24, 99.55, -8.27, 0.18, -1, -0.12],
          [-17.52, 99.02, -4.23, 0.1, -1, 0],
          [-18.18, 98.41, 0.41, 0.05, -1, 0],
          [-18.43, 97.89, 5.02, 0, -1, -0.09],
          [bx - 5, by + 4, bz, -0.33, -1, -0.12],
        ]
        const web = (t, r) => {
          const [x, y, z, dx, dy, dz] = spline(strap, t)
          // Clear the raised embroidery as the leather passes over
          // the sweater. Keep both edging cords on the same surface.
          const ease = spec?.studioFace && z > 0 ? 1.24 * G(y-136.85,0,3.7,1) : 0
          return add([x, y, z+ease], mul(unit([dx, dy, dz]), r))
        }
        grid(3, spec?.studioFace ? 160 : compact ? 44 : 66, (u, v) => web(v, (u - 0.5) * 2.36), bc, false, false, true)
        for (let s of pair) arc((t) => web(t, s * 1.12), leather, 0.165, 6, compact ? 183 : 153)
      } else
        for (let s of pair)
          tube(
            [
              [bx + 4 * s, by + 4, bz],
              [bx + 4 * s, by + 9, bz + 0.48],
              [bx + 4 * s, waist - 0.74, bz - 0.15],
              [bx + 4 * s, waist, bz - 2.53],
              [bx + 4 * s, waist - 1, bz - 8.25],
            ],
            bc,
            1.03,
          )
      let br = man ? 8.65 : 9.28
      loft(
        [
          [by - 7.69, br - 2.9, 1.38, bx, bz],
          [by - 6.51, br - 0.16, 3.14, bx, bz],
          [by - 3, br + 0.29, 3.69, bx, bz],
          [by + 3.27, br, 3.41, bx, bz],
          [by + 6, br - 0.31, 3.35, bx, bz],
        ],
        bc,
        41,
        18,
        null,
        0.61,
      )
      loft(
        [
          [by + 1.1, br - 0.99, 3.44, bx, bz + 0.42],
          [by + 2, br - 0.21, 3.94, bx, bz + 0.2],
          [by + 5.66, br + 0.04, 3.88, bx, bz + 0.1],
          [by + 6.35, br - 0.31, 3.57, bx, bz],
          [by + 6.61, br - 1.2, 2.3, bx, bz],
          [by + 6.8, 0.05, 0.04, bx, bz],
        ],
        tint(bc, 1.1),
        41,
        17,
        ([x, y, z], a, v) => [x, y - 2 * sq(C(a)) * (1 - v), z],
        0.57,
      )
      arc(
        (t) => [
          bx + br * 0.97 * S((t - 0.5) * 2.53),
          by - 0.71 + 2 * sq(S((t - 0.5) * 2.53)),
          bz + 0.39 + 3.69 * W(C((t - 0.5) * 2.53), 0.5),
        ],
        edge,
        0.13,
      )
      if (museumFit) {
        for (let j=0;j<28;j++) arc(t=>{
          const a=((j+.57*t)/28-.5)*2.37
          return [bx+br*.97*S(a),by-.23+2*sq(S(a)),bz+.48+3.69*W(C(a),.5)]
        },blend(leather,ivory,.61),.067,6,3)
        group('Brass satchel clasp')
        arc(t=>[bx+1.16*S(T*t),by+.42+1.14*C(T*t),bz+4.18],edge,.15,7,45)
      }
      ball([bx, by + 0.4, bz + 4.12], [1.06, 1.12, 0.39], gold)
      ball([bx, by + 0.44, bz + 4.53], [0.36, 0.29, 0.13], leather)
    }

    // For the working crew the shoulder, elbow and wrist use three independent
    // frames. Rounded, overlapping ends keep the joints closed through flexion.
    function workForearm(s, elbow, wrist, wt) {
      const point = (t, x, z) => add(ler(elbow, wrist, t), [s * x * wt, 0, z * wt])
      tube(
        [
          [-0.16, 0, 0, 0.12, 0.12],
          [-0.13, 0, 0, 2.53, 2.39],
          [-0.08, 0, 0, 3.64, 3.55],
          [0, 0, 0, 4.18, 4.15],
          [0.17, 0.15, 0.14, 4.25, 4.34],
          [0.31, 0.19, 0.23, 3.93, 4.09],
          [0.56, 0.11, 0.16, 3.19, 3.47],
          [0.82, 0, 0.08, 2.57, 2.95],
          [0.94, 0, 0.02, 2.2, 2.65],
          [1, 0, 0, 2.09, 2.28],
          [1.051, 0, 0, 1.68, 1.92],
          [1.077, 0, 0, 0.11, 0.14],
        ].map(([t, x, z, a, b]) => [...point(t, x, z), wt * a, wt * b]),
        (p, u, v) => tint(skin, 0.88 + 0.12 * sm((v - 0.14) / 0.23)),
        null,
        34,
        43,
      )
      if (s > 0 && spec.style > 1) {
        tube(
          [0.839, 0.851, 0.915, 0.927].map((t, i) => {
            const r = (2.78 - (i === 0 || i === 3 ? 0.23 : 0)) * wt
            return [...point(t, 0, 0), r, r + 0.44]
          }),
          leather,
          null,
          32,
          12,
        )
        ball(point(0.883, 2.71, 0), [0.46, 1.49, 1.49], gold, 24, 15)
        ball(point(0.883, 2.93, 0), [0.32, 1.21, 1.21], ink, 24, 15)
      }
    }

    // The tool runs along +Z towards the thumb. Build the pads around its
    // actual radius, in units of hand size, then mirror across the body.
    function workGrip(s, wrist, wt, grip) {
      const r = { paddle: 1.8, stem: 0.27, cluster: 4.2, bottle: 4.36, crate: 1.5, crank: 2.3, tap: s < 0 ? 2.1 : 1.5 }[grip] / wt
      const point = (x, d, z) => [wrist[0] + s * x * wt, wrist[1] - d * wt, wrist[2] + z * wt]
      const hand = (x, d, z, a, b = a) => [...point(x, d, z), a * wt, b * wt]
      const wrap = (theta, z, thickness, width, gap = 0) => {
        const R = r + thickness + gap
        return hand(R * C(theta), 7.5 + R * S(theta), z, thickness, width)
      }
      // Approach on a tangent so the heel of the palm clears the wide bottle.
      const tangent = -Math.asin((r + 1.63) / 7.5)
      const palm = [
        [0, -1.84, 0, 0.13, 0.14],
        [0, -1.21, 0, 1.76, 1.91],
        [0, 0, 0, 2.18, 2.38],
        [0.52 * (r + 1.63) * C(tangent), 3.9 * sq(C(tangent)), tangent * 0.64, 2.01, 3.17],
        [(r + 1.63) * C(tangent), 7.5 * sq(C(tangent)), tangent, 1.63, 3.76],
        [(r + 1.53) * C(tangent / 2), 7.5 + (r + 1.53) * S(tangent / 2), tangent / 2, 1.48, 3.93],
        [r + 1.27, 7.5, 0, 1.24, 3.88],
        [r + 1.1, 7.98, 0, 0.85, 3.59],
        [r + 0.96, 8.36, 0, 0.49, 3.33],
        [r + 0.87, 8.51, 0, 0.044, 2.71],
      ]
      grid(
        54,
        43,
        (u, v) => {
          const [x, d, theta, thick, wide] = spline(palm, v)
          const z = wide * S(T * u), c = C(T * u)
          const knuckle = (0.51 - 0.49 * C(3.5 * z)) * cl(c * 1.7) * G(v - 0.72, 0, 0.17, 1)
          const t = thick * c + 0.18 * knuckle
          return point(x + t * C(theta), d + t * S(theta) + 0.49 * knuckle - 0.3 * sm(-z / 2.7), z)
        },
        (p, u, v) => tint(skin, 0.96 + 0.046 * C(T * u) + 0.04 * G(v - 0.68, 0, 0.13, 1)),
        true,
        s < 0,
      )
      function digit(path, theta) {
        const outward = [s * C(theta), -S(theta), 0]
        const tip = path.at(-1).slice(0, 3)
        const dir = unit(sub(tip, path.at(-2).slice(0, 3)))
        const pad = path.at(-1)[3]
        path.push(
          [...add(tip, mul(dir, 0.56 * pad)), 0.77 * pad, 0.77 * pad],
          [...add(tip, mul(dir, 0.92 * pad)), 0.058, 0.058],
        )
        tube(
          path,
          (p, u, v) => {
            const nail = sm((v - 0.56) / 0.19) * sm((dot(sub(p, tip), outward) / pad - 0.46) / 0.36)
            const crease = 0.08 * G(v - 0.29, 0, 0.051, 1) + 0.06 * G(v - 0.53, 0, 0.04, 1)
            return tint(blend(skin, 0xffcfb4, 0.45 * nail), 1 - crease)
          },
          null,
          20,
          35,
          [0, 0, 1],
        )
      }
      for (let j = 0; j < 4; j++) {
        const z = [2.71, 0.87, -0.94, -2.57][j]
        const w = [0.89, 0.93, 0.86, 0.74][j]
        const length = [7.18, 7.67, 7.04, 5.37][j]
        const angle = lo(3.05, length / (r + w))
        const finger = [wrap(-0.31, z * 0.96, 0.58, w, 0.71)]
        for (let k = 0; k <= 6; k++) {
          const t = k / 6
          const knuckle = 0.04 * sq(C(3 * P * t))
          const gap = 0.065 * (1 - t) + knuckle + hi(0, 1.39 - r) * S(P * (0.17 + 0.83 * t))
          finger.push(wrap(t * angle, z + 0.078 * S(P * t + j), w * (1.16 - 0.35 * t), w * (1.09 - 0.19 * t), gap))
        }
        digit(finger, angle)
      }
      // Oppose the index finger from the near side of the handle.
      const end = lo(3.3, 1.42 + 5.43 / (r + 1.04))
      const thumb = [hand(0.34, 0.59, 0.84, 0.94), hand(0.69, 1.62, 1.61, 1.49)]
      for (let k = 0; k <= 5; k++) {
        const t = k / 5
        const oppose = sm((end - 2.81) / 0.49) * sm((t - 0.53) / 0.47)
        const gap = 1.39 * oppose + 0.31 * (1 - sm((r - 1) / 2)) * (1 - sm(t * 3))
        const z = 2.35 + 1.24 * S(2.03 * t) - 0.72 * oppose
        thumb.push(wrap(mix(-1.33, -end, t), z, 1.48 - 0.49 * t, 1.33 - 0.37 * t, gap))
      }
      digit(thumb, -end)
    }

    // A continuous sleeve from shoulder to wrist. On the raised side, turn
    // each section through a circular elbow bend tangent to the forearm.
    function gallerySleeve(s, elbow, wrist, shoulder, wt, hold, suffix) {
      const style = originalReader ? -1 : spec.style
      const quilt = style === 5, bomber = style === 1, trench = style === 4
      const knit = originalReader || bomber || style === 2
      const ease = quilt ? 0.74 : bomber ? 0.53 : trench ? 0.41 : knit ? 0 : 0.25
      const delta = sub(wrist, elbow), [dx, dyArm, dz] = delta
      const projected = Q(dyArm * dyArm + dz * dz)
      const pitch = Math.atan2(dz, -dyArm)
      const bias = s * unit(delta)[0]
      const X = s * elbow[0], Y = elbow[1], Z = elbow[2]
      // Lateral centre, height, depth, pitch, lateral slope, width and depth.
      const rows = [
        [shoulder - 3.46, 139.12 + dy, -2.31, 0, 0, 1.15, 1.72],
        [shoulder - 1.25, 137.81 + dy, -2.21, 0, 0, 4.32, 4.82],
        [shoulder + 0.55, 134.64 + dy, -2.17, 0, 0, 5.72, 6.13],
        [shoulder + 1.82, 130.37 + dy, -2.02, 0, 0, 6.06, 6.46],
        [shoulder + 3.11, 124.12 + dy, -2.12, 0, 0.08, 5.68, 5.76],
        [X - 1.64, 120.6 + dy, hold ? -0.81 : -2.73, 0, 0.09, 5.47, 5.51],
      ]
      let start = 0
      if (hold) {
        const radius = (6.62 + ease) * wt, trim = radius * Math.tan(pitch / 2)
        start = trim / projected
        for (let i = 0; i <= 6; i++) {
          const t = i / 6, a = pitch * t
          const x = X - sq(1 - t) + s * dx * start * (1 - C(a)) / (1 - C(pitch))
          rows.push([x, Y + trim - radius * S(a), Z + radius * (1 - C(a)), a, mix(0.09, bias, t), 5.34, 5.28])
        }
      } else {
        rows.push(
          [X - 0.75, Y + 7.35, Z + 0.32, 0, 0.05, 5.37, 5.36],
          [X - 0.31, Y + 3.51, Z + 0.08, pitch * 0.28, 0.03, 5.24, 5.33],
          [X, Y, Z, pitch * 0.62, 0.01, 5.06, 5.19],
        )
      }
      for (let i = 1; i <= 6; i++) {
        const t = mix(start, 0.837, i / 6)
        // Tuck the last section under the turned edge of the cuff.
        const radius = i === 6 ? 3.38 : 5.26 - 1.13 * t + 0.32 * S(2 * P * t) + 0.42 * G(t - 0.76, 0, 0.08, 1)
        rows.push([X + s * dx * t, Y + dyArm * t, Z + dz * t, pitch, bias, radius, radius + 0.09])
      }
      function section([x, y, z, a, k, w, d], angle, extra) {
        const u = (w + extra) * wt * S(angle), v = (d + extra) * wt * C(angle)
        return [s * (x + u * Q(1 - k * k)), y + v * S(a) + u * k * C(a), z + v * C(a) - u * k * S(a)]
      }
      function fabric(a, v) {
        const row = spline(rows, v)
        const u = S(a), c = C(a)
        const elbowFold = 0.4 * G(v - 0.52, 0, 0.21, 1) * S(v * 43 + 2.31 * u + c)
        const gather = (bomber ? 0.58 : 0.34) * G(v - 0.88, 0, 0.13, 1) * C(57 * v - 2.23 * c)
        const padding = quilt ? 0.32 * C(12 * P * v + 0.91 * u) : 0
        const seam = 0.09 * S(5 * a + 4 * v) - 0.19 * G(c + 0.24, u + 1, 0.16, 0.27)
        // Flatten the inside of the loose sleeve where it brushes the
        // coat. The shoulder seam and the wrist keep their full section.
        const pressure = museumFit && !hold
          ? .69 * sm((v - .28) / .21) * sm((1 - v) / .079) * sm((-u - .54) / .46) : 0
        return section(row, a, (ease + elbowFold + gather + padding + seam - pressure) * sm(v / 0.17))
      }
      if (museumFit) {
        // Keep the topstitching and the underlying shoulder on one curve.
        grid(24, 46, (u, v) => fabric(T*u,v), (_,u,v) =>
          tint(shirt,.99-.115*G(v-.48, C(T*u)-1, .12, .7) +
            .036*S(43*v+2.31*S(T*u))*G(v-.52,0,.21,1)), true, s>0, true)
      } else grid(43, 86, (u, v) => fabric(T * u, v), shirt, true, s > 0)
      if (!compact) {
        arc(t => fabric(T * t, 2.37 / (rows.length - 1) + 0.028 * S(T * t)), seam, 0.076, 5, 55)
        if (quilt) for (let i = 1; i < 6; i++)
          arc(t => fabric(T * t, (i + 0.5 - 0.144 * S(T * t)) / 6), tint(shirt, 0.76), 0.071, 5, 48)
      }

      // Ribbed knit, buttoned vents, a trench strap or a quilted binding.
      group('Cuff' + suffix)
      const cuff = (a, t, r) => section([X + s * dx * t, Y + dyArm * t, Z + dz * t, pitch, bias, r, r + 0.08], a, 0)
      const width = knit ? 3.77 : trench ? 4.5 : 4.19
      const profile = [
        [0.795, 3.72], [0.812, 4.31 + ease], [0.835, 4.46 + ease],
        [0.854, width + 0.2], [0.966, width], [0.982, width - 0.09], [0.982, 2.18],
      ]
      const trim = style === 2 ? blend(shirt, spec.scarf, 0.27) : tint(shirt, knit ? 0.81 : 0.96)
      grid(
        48,
        31,
        (u, v) => {
          const [t, r] = spline(profile, v)
          return cuff(T * u, t, r + (knit ? 0.084 * C(10 * T * u) : 0))
        },
        (p, u, v) => tint(trim, v > 0.92 ? 0.58 : 1),
        true,
        s > 0,
      )
      const band = (from, to, r, color) =>
        grid(48, 4, (u, v) => cuff(T * u, mix(from, to, v), r - 0.03 * v), color, true, s > 0)
      if (knit) {
        band(0.889, 0.909, width + 0.25, originalReader ? gold : spec.scarf)
        band(0.927, 0.942, width + 0.19, tint(shirt, 1.16))
      } else if (trench) {
        band(0.875, 0.941, width + 0.28, tint(shirt, 0.81))
        ball(cuff(1.42, 0.911, width + 0.32), [0.3, 0.71, 0.71], leather, 16, 11)
      } else if (!quilt) {
        band(0.972, 0.999, 3.23, 0xe5dcc9)
        for (let i = 0; i < (style === 3 ? 3 : 2); i++)
          ball(cuff(1.86, 0.941 - 0.048 * i, width + 0.17), [0.26, 0.49, 0.49], leather, 14, 10)
      }
      group('Forearm' + suffix)
      tube(
        [[...ler(elbow, wrist, 0.81), 2.64 * wt], [...wrist, 2.31 * wt], [...ler(elbow, wrist, 1.05), 1.97 * wt]],
        skin, null, 24, 12,
      )
    }

    // Museum readers use the same folded guide. Only the original
    // vineyard worker closes his fingers around a grape stem instead.
    const studioHands = gallery && spec.studioFace
    // Guide and walking hands share tapered, articulated fingers. A local
    // frame follows the joint path so the nail turns with the distal bone.
    // The paper sits between opposing pads. Compress soft tissue at its
    // faces and leave the outer contour and knuckles free to round out.
    function visitorDigit(local, rows, dorsal, scale, mirror, held) {
      const n = 16, steps = 32
      const shadeNail = blend(skin, 0xffd8c4, .54)
      // Quadratic spans keep closely spaced joint profiles monotone,
      // including where the fingertip rounds off toward its nail.
      const curve = t => {
        const q = cl(t)*rows.length, i = lo(rows.length-1,Math.floor(q)), u = q-i
        const a = rows[hi(0,i-1)], b = rows[i], c = rows[lo(i+1,rows.length-1)]
        return b.map((x,k) => x + .5*(sq(1-u)*(a[k]-x) + sq(u)*(c[k]-x)))
      }
      const rings = []
      for (let j = 0; j <= steps; j++) {
        const t = j / steps
        const p = curve(t)
        const axis = unit(sub(curve(t+.018),curve(t-.018)).slice(0,3))
        const side = unit(cross(axis,[0,0,dorsal]))
        const back = cross(side,axis)
        rings.push([p.slice(0,3),side,back,hi(.01,p[3])])
      }
      const surface = (u,v) => {
        const [p,side,back,r] = rings[Math.round(v*steps)]
        const top = C(T*u), tip = sm((v-.58)/.16)
        const point = add(p,add(mul(side,r*S(T*u)),mul(back,r*top*(1-.14*tip*hi(0,top)))))
        if (held && point[0] < .12) {
          const limit = (dorsal>0 ? .044 : .259) / scale
          const h = point[2]*dorsal - limit
          point[2] = dorsal*(limit + (h<.12 ? .03*sq(hi(0,1+h/.12)) : h))
        }
        return local(...point)
      }
      grid(n,steps,surface,(_,u,v) => {
        const top = C(T*u)
        const cut = .084*G(v-.375,0,.023,1)+.071*G(v-.624,0,.021,1)
        const base = tint(skin,1-cut*(.76+.24*top)-.045*G(v-.14,0,.09,1))
        const nail = G((u>.5?u-1:u)*T,v-.82,.72,.108)
        const color = blend(shadeNail,0xffe2cd,.32*sm((v-.882)/.046))
        return blend(base,color,sm((nail-.24)/.22))
      },true,mirror,true)
    }
    const crewArm = spec && !gallery
    const carries = !staff && (!spec || (gallery && spec.reader))
    for (let s of pair) {
      let hold = carries && s > 0,
        sho = man ? 20 : 17.31,
        el = man ? 25.48 : 22.76,
        suf = s < 0 ? ' R' : ' L',
        E0 = [s * el, 107.3 + dy, hold ? 1.3 : staff || crewArm ? -1.39 : -3.81],
        W0 = crewArm
          ? [s * el, 80.9 + dy, -1.39]
          : !hold
            ? [s * (staff ? 23.81 : man ? 25 : 23.7), 80.9 + dy, staff ? 1.81 : 1.44]
            : man && !gallery
              ? [17.26, 127.27, 22.81]
              : [man ? 17.31 : 15.66, 116.58 + dy, man ? 25.79 : 25.22],
        p = ler(E0, W0, 0.15),
        wt = man ? 1.1 : 1
      group('Sleeve' + suf)
      if (gallery) {
        gallerySleeve(s, E0, W0, sho, wt, hold, suf)
      } else if (staff || spec) {
        const upperRows = [
          [105.88, 4.42, 4.27, 22.81, -1.33],
          [107.48, 4.91, 4.68, 22.86, -1.39],
          [110.22, 5.64, 5.51, 22.76, -1.21],
          [114.48, 5.46, 5.39, 22.19, -1.16],
          [117.62, 5.37, 5.41, 21.84, -1.17],
          [124.64, 5.67, 5.76, 20.28, -1.47],
          [130.98, 5.91, 6.35, 18.73, -1.89],
          [134.51, 5.51, 5.73, 17.92, -2.16],
          [137.12, 4.59, 4.19, 16.38, -2.24],
          [138.11, 3.67, 3.11, 15.67, -2.24],
          [138.65, 1.2, 1.27, 14.24, -2.37],
        ]
        function sleeve(a, v) {
          let [y, w, d, x, z] = spline(upperRows, v),
            u = S(a),
            c = C(a),
            r =
              0.47 * G(y - 117.36 + 2.76 * u + 0.82 * c, 0, 1.14, 1) -
              0.33 * G(y - 118.74 + 3.04 * u + 0.86 * c, 0, 1.17, 1) +
              0.57 * G(y - 116.3 - 2.6 * c, u - 0.54, 1.01, 0.81) -
              0.31 * G(y - 115.06 - 2.6 * c, u - 0.54, 0.99, 0.69) +
              0.48 * G(y - 122.73 + 4.31 * u, c - 0.65, 1.18, 0.7) -
              0.34 * G(y - 124.15 + 4.43 * u, c - 0.58, 1.33, 0.62) +
              0.21 * G(y - 125.33 - 3.16 * u, c + 0.49, 1.57, 0.6) +
              0.09 * C(a * 5 + v * 3)
          return [
            s * (x + (el - 22.76) + (w + r) * u * wt),
            y + dy + (spec ? 2.1 * sm((116 - y) / 7) : 0),
            z + (d + r) * c * wt,
          ]
        }
        grid(48, 56, (u, v) => sleeve(u * T, v), shirt, true, s < 0)
        for (let j = 0; j < 2; j++)
          arc((t) => sleeve(T * t, 0.706 + 0.039 * S(t * T) + 0.009 * j), tint(shirt, j ? 1.18 : 0.77), 0.076, 6, 66)
        let rows = [
          [105.32, 4.1],
          [105.66, 4.98],
          [106.15, 5.39],
          [106.74, 5.43],
          [107.51, 5.34],
          [108.26, 5.47],
          [112.61, 5.79],
          [113.16, 5.87],
          [113.72, 5.63],
          [113.96, 5.31],
          [113.77, 4.92],
        ]
        let cuffAt = (a, v) => {
          let [y, w] = spline(rows, v),
            x = 22.84 - 0.076 * (y - 107.1),
            u = S(a),
            c = C(a)
          w += 0.19 * G(y - 109.09 - 1.17 * u, 0, 1.19, 1) + 0.11 * C(3 * a - 0.11 * y)
          return [
            s * (x + (el - 22.76) + w * u * wt),
            y + 0.72 * u - 0.35 * c - 0.29 * S(2 * a + v) + dy + (spec ? 2.1 : 0),
            -1.39 + 0.046 * (y - 107) + w * c * wt,
          ]
        }
        if (spec) {
          // A dark lining closes the inside of the rolled cuff on bent elbows.
          grid(48, 4, (u, v) => ler(E0, cuffAt(T * u, 0), 0.01 + 0.99 * v), seam, true, s < 0)
        }
        grid(
          48,
          35,
          (u, v) => cuffAt(T * u, v),
          ([x, y, z], u, v) => tint(shirt, v < 0.132 ? 0.66 : v < 0.42 ? 0.95 : 1.16),
          true,
          s < 0,
        )
        for (let j of [0.18, 0.285, 0.451, 0.633, 0.759])
          arc((t) => cuffAt(T * t, j), tint(shirt, j === 0.633 || j === 0.285 ? 1.31 : 0.8), 0.092, 6, 48)
        let tab = (t) => sleeve(1.28, 0.245 + t * 0.221)
        grid(
          9,
          24,
          (u, v) => {
            let a = 1.28 + 0.42 * (u - 0.5),
              p = sleeve(a, 0.244 + v * 0.214)
            p[0] += 0.144 * s
            return p
          },
          tint(shirt, 1.12),
          false,
          s < 0,
        )
        ball(add(tab(0.834), [0.26 * s, 0, 0]), [0.27, 0.48, 0.45], ink, 12, 9)
      } else {
        let upper = [
          [s * (sho - 5.52), 134 + dy, -2.52, 0.31],
          [s * (sho - 1.08), 133.66 + dy, -2.27, 5.67 * wt],
          [s * (sho + 1.48), 130.14 + dy, -2.47, 6.02 * wt],
          [s * (sho + 3.57), 124 + dy, -2.69, 5.58 * wt],
          [s * (el - 0.92), 116.16 + dy, E0[2] * 0.53 - 1.18, 5.01 * wt],
          [s * (el - 0.37), 113.92 + dy, E0[2] * 0.65 - 0.69, 5.39 * wt],
          [s * (el - 0.33), 111.68 + dy, E0[2] * 0.74 - 0.38, 5.12 * wt],
        ]
        tube(upper, shirt, null, 29, 30)
        let cuff = upper.slice(-3).map((p, i) => [...p.slice(0, 3), (5.21 + i * 0.19) * wt])
        cuff.push([s * el, 109.26 + dy, E0[2] * 0.87, 5.39 * wt])
        if (man) {
          tube(cuff, tint(shirt, 1.21), null, 31, 13)
          ball(cuff[3].slice(0, 3), [5.31 * wt, 1.04, 5.34 * wt], tint(shirt, 0.79), 28, 10)
          tube(
            [
              [...ler(cuff[2], cuff[3], 0.64).slice(0, 3), 5.57 * wt],
              [...ler(cuff[2], cuff[3], 0.77).slice(0, 3), 5.59 * wt],
            ],
            tint(shirt, 0.82),
            null,
            32,
            2,
          )
        } else {
          if (hold) group('Cuff' + suf)
          let sleeve = [
            upper.at(-2),
            upper.at(-1),
            [...E0, 5.32],
            [...p, 5.43],
            [...ler(E0, W0, 0.28), 5.04],
            [...ler(E0, W0, 0.49), 4.66],
            [...ler(E0, W0, 0.68), 4.28],
            [...ler(E0, W0, 0.81), 4.45],
            [...ler(E0, W0, 0.87), 3.72],
            [...ler(E0, W0, 0.98), 3.42],
          ]
          tube(sleeve, shirt, null, 27, 30)
          for (let j = 0; j < 5; j++)
            tube(
              [
                [...ler(E0, W0, 0.856 + j * 0.025), 4.28 - j * 0.125],
                [...ler(E0, W0, 0.881 + j * 0.025), 4.155 - j * 0.125],
              ],
              j === 1 ? gold : tint(shirt, 0.82 + 0.09 * (j % 2)),
              null,
              27,
              2,
            )
        }
        if (hold) {
          group('Forearm' + suf)
          if (!man)
            tube(
              [
                [...ler(E0, W0, 0.76), 2.47],
                [...ler(E0, W0, 0.91), 2.63],
                [...W0, 2.34],
              ],
              skin,
              null,
              24,
              25,
            )
          else
            tube(
              [
                [s * (el - 0.48), 115 + dy, E0[2] * 0.53 - 0.69, 4.12 * wt],
                [s * el, 109 + dy, E0[2], 4.19 * wt],
                [...E0, 4.12 * wt],
                [...p, 4.38 * wt],
                [...ler(E0, W0, 0.37), 4.03 * wt],
                [...ler(E0, W0, 0.69), 3.13 * wt],
                [...W0, 2.51 * wt],
              ],
              skin,
              null,
              24,
              25,
            )
          if (man) ball(E0, [4.34 * wt, 4.46 * wt, 4.38 * wt], skin, 24, 16)
        }
      }
      if (crewArm) {
        group('Forearm' + suf)
        workForearm(s, E0, W0, wt)
      }
      group('Hand' + suf)
      if (crewArm) {
        const hand = groups.at(-1), grip = spec.grips?.[s < 0 ? 0 : 1]
        hand.wrist = W0
        hand.center = add(W0, [0, -7.5 * wt, 0])
        if (grip) {
          workGrip(s, W0, wt, grip)
          continue
        }
      }
      if (hold) {
        // Left hand held in front of the chest. Face of the leaflet is local +Z.
        const grapes = man && !gallery
        const X = unit([1, -0.039, 0.123]),
          Z = unit(cross(X, [0.061, 1, studioHands ? 1.02 : -0.204])),
          Y = cross(Z, X)
        const wrist = studioHands ? [4.5, -4.68, -4.15] : [4.5, -3.84, -4.81],
          tr = (u, v, w) => add(mul(X, u), add(mul(Y, v), mul(Z, w))),
          E = sub(W0, mul(tr(...wrist), wt)),
          H = (x, y, z) => add(E, mul(tr(x, y, z), wt))
        const palm = [
          [4.96, -4.53, -6.55, 2.26, 2.38, -0.1, 0.46, 0.19],
          [4.5, -3.84, -4.81, 2.29, 2.36, -0.01, 0.63, 0.24],
          [4, -3.13, -3.37, 2.21, 2.79, -0.22, 0.82, 0.39],
          [3.55, -2.11, -2.24, 2.08, 3.21, -0.56, 0.73, 0.54],
          [3.12, -1.15, -1.08, 1.93, 3.62, -0.66, 0.54, 0.67],
          [2.65, -0.61, -0.04, 1.68, 3.84, -0.63, 0.27, 0.94],
          [1.88, -0.14, 1.02, 1.13, 3.79, -0.53, 0.09, 1.02],
          [1.16, 0.07, 1.34, 0.38, 3.15, -0.51, 0.01, 0.89],
          [0.66, 0.15, 1.43, 0.04, 2.3, -0.45, 0.01, 0.07],
        ]
        // Match the first palm rings to the forearm before fanning into
        // the metacarpals. A tilted page must not break the cuff seal.
        const along = unit(sub(W0,E0))
        const radial = unit(cross(Y,along)), across = cross(along,radial)
        grid(
          compact ? 56 : 46,
          compact ? 56 : 40,
          (u, v) => {
            let [x, y, z, thick, w, skew, bias, deep] = spline(palm, v),
              i = S(T * u),
              j = C(T * u)
            const surface = H(x + thick * j + skew * i, y + w * i, z - bias * i + deep * j)
            if (!studioHands || v >= .49) return surface
            const radius = 2.21+.3*sm(v/.38)
            const ring = add(mul(radial,radius*j),mul(across,radius*i))
            const cuff = add(W0,mul(add(mul(along,13.4*(v-.125)),ring),wt))
            return ler(cuff,surface,sm((v-.115)/.375))
          },
          ([x, y, z], u, v) => tint(skin, 0.945 + 0.07 * C(T * u) + 0.027 * S(v * P)),
        )
        // Joint widths and pad positions are ordered from the radial to the ulnar side.
        for (let j = 0; j < 4; j++) {
          let y = 2.93 - 1.86 * j,
            x0 = 1.21 + 0.38 * j,
            r = [0.871, 0.902, 0.822, 0.716][j],
            L = [5.32, 5.78, 4.96, 3.38][j],
            tip = y + [0.89, 0.68, 0.43, 0.37][j]
          if (studioHands) {
            const gap = [.35,.21,.16,.09][j]
            tip += (.14-.068*j)*S(spec.id*.8)
            L += .13*C(spec.id*.57+j)
            const arc = mix(y,tip,.33)
            visitorDigit(H,[
              [x0+1.32,y-.42,.09,r*.47],
              [x0+.47,y-.26,1.08,r*1.14],
              [.29,y+.05,1.4,r*1.04],
              [-.29*L,arc,1.29,r*.97],
              [-.34*L,arc+.08,1.34,r],
              [-.52*L,tip-gap,1.21,r*.914],
              [-.64*L,tip-.14,1.03,r*.90],
              [-.72*L,tip-.07,.929,r*.96],
              [-.88*L,tip-.03,r*.788,r*.846],
              [-L,tip,r*.74,r*.795],
              [-L-.43*r,tip+.04,r*.74,r*.564],
              [-L-.664*r,tip+.058,r*.77,.018],
            ],1,wt,false,true)
            continue
          }
          let path = grapes
            ? [
                [x0 + 0.21, y, 1.27, r * 1.11],
                [0.08, y + 0.17, 1.46, r],
                [-1.53, y + 0.22, 1.17, r * 0.96],
                [-2.43 + 0.12 * j, y + 0.18, 0.41, r * 0.9],
                [-2.33 + 0.13 * j, y - 0.11, -0.64, r * 0.86],
                [-1.29 + 0.04 * j, y - 0.16, -1.11, r * 0.79],
              ]
            : [
                [x0 + 0.45, y - 0.24, 1.12, r * 1.12],
                [-0.01, y + 0.16, 1.37, r],
                [-L * 0.43, tip - 0.36, 1.26, r * 0.946],
                [-L * 0.78, tip - 0.18, 1.08, r * 0.89],
                [-L, tip, 0.84, r * 0.79],
              ]
          let pad = [0.112, 0.091, compact ? 0.166 : 0.151, compact ? 0.282 : 0.261][j]
          if (!grapes) for (let k = 0; k < path.length; k++) path[k][2] -= pad * sm(k / 3)
          path.unshift([x0 + 1.09, y - 0.26, 0.28, r * 0.48])
          let q = path.at(-1),
            dir = unit(sub(q.slice(0, 3), path.at(-2).slice(0, 3)))
          path.push([...add(q.slice(0, 3), mul(dir, r * 0.54)), r * 0.59], [...add(q.slice(0, 3), mul(dir, r * 0.81)), 0.031])
          tube(
            path.map(([x, y, z, r]) => [...H(x, y, z), r * wt]),
            (p, u, v) => {
              let q = dot(sub(p, E), Z) / wt,
                x = dot(sub(p, E), X) / wt,
                b = dot(sub(p, E), Y) / wt
              return tint(
                blend(
                  skin,
                  0xe3a387,
                  grapes ? 0 : sm((q - 1.08 + pad) / 0.22) * 0.57 * sm((G(x + L - 0.29, b - tip + 0.05, 0.78, 0.614) - 0.28) * 6),
                ),
                0.99 - 0.051 * G(v - 0.36, 0, 0.022, 1) - 0.043 * G(v - 0.57, 0, 0.018, 1),
              )
            },
            null,
            compact ? 32 : 24,
            compact ? 50 : 44,
          )
        }
        let thumb = grapes
          ? [
              [3, 0.04, -2.68, 1.65],
              [2.33, 1.74, -2.12, 1.28],
              [0.91, 3.12, -1.89, 1.15],
              [-0.66, 3.84, -1.32, 1.04],
              [-1.22, 4.24, -0.52, 0.86],
              [-1.39, 4.36, 0.008, 0.12],
            ]
          : [
              [3.11, -0.49, -2.63, 1.6],
              [2.32, 1.42, -2.16, 1.36],
              [0.59, 2.91, -2.04, 1.17],
              [-1.32, 3.91, -1.85, 1.07],
              [-3.18, 4.54, -1.225, 0.92],
              [-3.92, 4.78, -0.963, 0.72],
              [-4.3, 4.89, -0.993, 0.073],
            ]
        thumb.unshift([3.82, -2.51, -3.11, 0.48])
        if (studioHands) visitorDigit(H,[
          [3.87,-2.2,-2.68,.63],[3.32,-.45,-2.28,1.52],
          [2.55,1.14,-2.03,1.42],[1.36,2.32,-1.86,1.14],
          [.61,2.92,-1.83,1.11],[-.66,3.51,-1.61,1.01],
          [-1.67,3.92,-1.37,.939],[-2.07,4.08,-1.28,.995],
          [-3.13,4.41,-1.01,.914],[-3.71,4.62,-.975,.81],
          [-4.08,4.73,-.995,.56],[-4.31,4.79,-1.025,.016],
        ],-1,wt,false,true)
        else tube(
          thumb.map(([x, y, z, r]) => [...H(x, y, z), r * wt]),
          skin,
          null,
          compact ? 34 : 26,
          compact ? 54 : 42,
        )
        if (!grapes) {
          group('Folded guide')
          function page(u, v, d) {
            return H(((u - 1) * 11.43) / wt, (v * 16.79 - 5.7) / wt, d / wt)
          }
          // Bind the spine to the pinch, leaving the upper corner free to
          // curl. Print conforms to the same bend on the cover and reverse.
          if (studioHands) {
            const leaf = (u, v, ink = 0) => {
              const bend = -0.32 * sm((0.32 - u) / 0.32) * (0.52 + 0.48 * v)
                + 0.28 * sm((v - 0.72) / 0.28) - 0.09 * sm((0.125 - v) / 0.125)
              return page(u, v, bend + ink)
            }
            const forest = 0x194943, clay = 0xc5794c, sun = 0xe8b864, paper = 0xf5e7c6
            // The two 17 x 25 vertex panels are also the gaze targets.
            grid(16, 24, (u,v) => leaf(u,v), paper, false, false, true)
            grid(16, 24, (u,v) => leaf(u,v,-0.24), 0xe8d7b6, false, true, true)
            const edge = (_, u, v) => tint(paper, 0.87 + 0.115 * C(6 * T * v))
            for (const side of [0,1]) {
              grid(16, 12, (u,v) => leaf(u,side,-0.24*v), edge, false, !side, true)
              grid(24, 12, (u,v) => leaf(side,u,-0.24*v), side ? edge : forest, false, !!side, true)
            }
            // Silkscreened courtyard arcade. The folds share the panel
            // tessellation, including at the turned corner.
            const block = (x,y,w,h,z,c,n = 3,k = 3) =>
              grid(n,k,(u,v) => leaf(x+w*u,y+h*v,z),c,false,z<0,true)
            block(.058,.29,.885,.66,.013,forest,19,16)
            block(.06,.267,.883,.012,.014,clay,20)
            block(.043,.048,.006,.915,.012,0xb89556,2,22)
            for (let j = 0; j < 3; j++) {
              const x = .225 + j*.275
              for (let k = 0; k < 3; k++) {
                const width = [.126,.10,.077][k]
                grid(14,9,(u,v) => {
                  const a = P*(u-.5)
                  return leaf(x + width*S(a),.293 + v*(.34 - .012*k + width*.69*C(a)),.022+.007*k)
                },[sun,clay,0x793f32][k],false,false,true)
              }
              block(x-.083,.302,.024,.32,.041,0x9d533e,2,9)
              block(x-.097,.611,.052,.017,.043,paper)
              block(x+.044,.611,.052,.017,.043,paper)
            }
            // Tiny typeset ISG masthead.
            for (const [x,y,w,h] of [
              [.129,.794,.019,.106],[.108,.794,.061,.012],[.108,.888,.061,.012],
              [.193,.888,.092,.012],[.193,.841,.018,.047],[.193,.841,.092,.012],
              [.267,.794,.018,.047],[.193,.794,.092,.012],
              [.312,.794,.018,.106],[.312,.888,.097,.012],[.312,.794,.097,.012],
              [.391,.794,.018,.046],[.363,.837,.046,.012]
            ]) block(x,y,w,h,.027,paper)
            // A floor plan and locator on the inside plus broken lines of
            // print. Keep ink off the paper where the thumb presses.
            block(.084,.84,.835,.069,-.255,forest,18,4)
            block(.7,.856,.176,.028,-.265,sun)
            for (const [x,y,w,h] of [
              [.17,.073,.642,.013],[.17,.315,.642,.013],[.17,.073,.014,.255],
              [.798,.073,.014,.255],[.38,.073,.013,.109],[.592,.175,.013,.153],
              [.38,.182,.13,.013],[.676,.182,.126,.013]
            ]) block(x,y,w,h,-.254,forest,w>.3?16:4,h>.12?8:3)
            block(.432,.212,.109,.071,-.255,clay)
            for (let j = 0; j < 2; j++) {
              const front = !j, rows = front ? 5 : 8
              for (let i = 0; i < rows; i++) {
                const v = front ? .213-i*.029 : .783-i*.043
                const end = front ? .606 : .894, stop = i===rows-1 ? .59 : 1
                let u = front ? .103 : .115
                for (let k=0;k<5 && u<end*stop;k++) {
                  const w = lo(end*stop-u,.119+.057*C(i*2.3+k*8.7))
                  block(u,v,w,i===0?.009:.005,front?.013:-.254,i?0x79604a:clay,4,1)
                  u += w+.019
                }
              }
            }
            continue
          }
          for (let i of [0, 2]) grid(5, 4, (u, v) => page(u, v, -0.12 * i), i === 0 ? 0xeddcb5 : 0xd8c69d, false, i === 2)
          grid(4, 4, (u, v) => page(u, 1, -0.24 * v), 0xeee0bd, false)
          grid(4, 4, (u, v) => page(u, 0, -0.24 * v), 0xc6b186, false, true)
          grid(4, 4, (u, v) => page(0, v, -0.24 * u), 0xc6b186, false, true)
          grid(8, 14, (u, v) => page(1, v, -0.24 * u), 0xc6b186, false)
          grid(10, 5, (u, v) => page(0.075 + 0.85 * u, 0.318 + 0.603 * v, 0.027), 0x366b5a, false)
          for (let i = 0; i < 3; i++) {
            let xx = 0.202 + i * 0.285
            grid(
              17,
              7,
              (u, v) => page(xx + 0.106 * S((u - 0.5) * P), 0.321 + v * (0.34 + 0.074 * C((u - 0.5) * P)), 0.054),
              0xc8865a,
              false,
            )
          }
          for (let i = 0; i < 4; i++)
            arc((t) => page(0.096 + t * (i === 3 ? 0.36 : 0.61), 0.245 - i * 0.043, 0.077), 0x655543, 0.042, 4, 3)
          for (let j = 0; j < 8; j++)
            arc((t) => page(0.119 + t * (j % 4 === 3 ? 0.28 : 0.417), 0.838 - j * 0.044, -0.29), 0x8f866a, 0.038, 4, 3)
        } else {
          group('Sangiovese bunch')
          let J = H(-4, -11.8, -0.08)
          tube(
            [
              [...add(J, [0.14, 0.46, 0]), 0.37],
              [...H(-3.59, -6.9, -0.09), 0.33],
              [...H(-1.04, -4.54, -0.09), 0.32],
              [...H(-0.64, 1.1, -0.19), 0.32],
              [...H(-0.74, 4.73, -0.15), 0.28],
              [...H(0.24, 6.14, -0.41), 0.16],
            ],
            0x6f632f,
            0.3,
            12,
            28,
          )
          for (let j = 0; j < 6; j++) {
            let count = [6, 8, 7, 5, 3, 1][j]
            for (let i = 0; i < count; i++) {
              let a = T * (i / count + 0.154 * j),
                r = count === 1 ? 0 : 0.32 * count
              ball(
                add(J, [r * S(a), 2.4 - j * 1.62 + rand() * 0.43, r * C(a)]),
                [1.13, 1.28, 1.17],
                blend(0x302339, 0x906298, rand() * 0.7),
                compact ? 34 : 28,
                compact ? 25 : 19,
              )
            }
          }
          for (let s of pair)
            grid(
              21,
              31,
              (u, v) =>
                add(J, [
                  s * (0.79 + 6.25 * v),
                  4.78 + 1.01 * S(v * P) - 2.96 * v + (u - 0.5) * 6 * S(v * P) * (1 + 0.117 * S(v * 9 * P)),
                  0.56 - 3.42 * sq(u - 0.5) + v * 2,
                ]),
              s > 0 ? 0x758143 : 0x57723b,
              false,
              s < 0,
            )
        }
        continue
      }

      // Palm faces the thigh. The thumb is forward, fingers curl inward.
      let U = crewArm ? [0, -1, 0] : unit([-0.089 * s, -1, 0.149]),
        R = unit(cross(U, [1, 0, 0])),
        B = mul(unit(cross(R, U)), s)
      const hand = (u, v, w) => add(W0, mul(add(mul(U, v), add(mul(R, u), mul(B, w))), wt))
      let span = spec
        ? [[...hand(0, -1.95, 0), 0.24 * wt, 0.24 * wt]]
        : staff
        ? [
            [s * 22.4, 111, -1.21, 3.71, 3.84],
            [s * 22.8, 107, -1.41, 4.19, 3.92],
            [s * 23.27, 103, -1.01, 4.48, 4.12],
            [s * 23.78, 96, -0.08, 3.89, 3.63],
            [s * 23.9, 88, 1.21, 3.11, 2.86],
            [s * 23.86, 84, 1.49, 2.65, 2.38],
          ]
        : [
            [...add(E0, [0, 4, 0]), 3.93 * wt, 4.05 * wt],
            [...E0, 4.03 * wt, 4.21 * wt],
            [...p, 4.32 * wt, 4.25 * wt],
            [...ler(E0, W0, 0.4), 4.03 * wt, 3.81 * wt],
            [...ler(E0, W0, 0.73), 3.15 * wt, 2.92 * wt],
            [...ler(E0, W0, 0.91), 2.6 * wt, 2.37 * wt],
          ]
      if (studioHands) {
        // The heel of the palm narrows at the wrist. A soft web between
        // the four proximal joints and a separate thumb mound break the
        // cylindrical silhouette without adding intersecting spheres.
        const rows = [
          [-1.76,1.83,1.74,0],[-.66,2.27,2.16,0],[.43,2.56,2.17,0],
          [1.79,3.16,2.13,-.05],[3.64,3.7,1.87,-.12],[5.23,3.83,1.74,-.17],
          [6.91,3.81,1.52,-.21],[7.78,3.72,1.32,-.21],[8.55,3.26,.95,-.25],
          [8.84,2.83,.41,-.31],[8.92,2.52,.05,-.39],
        ]
        grid(32,28,(u,v)=>{
          const [height,width,depth,offset] = spline(rows,v)
          const y = height-.34*S(u*T)*sm(v-.168)
          const x = width*S(u*T),knuckle = C((x-.88)*T/1.79)
          const pad = .42*G(x-2.37,y-4.43,1.56,2.41)
          const web = G(y-8.65,0,1.25,1)
          return hand(x,y+web*.28*(1-knuckle),offset+(depth+knuckle*web*.11+pad)*C(T*u))
        },(_,u,v)=>tint(skin,1-.041*G(v-.18,C(T*u)+1,.031,.6)),true,s<0,true)
      } else tube(
        [
          ...span,
          [...hand(0, -1, 0), 2.29 * wt, 2.28 * wt],
          [...hand(0, 1, 0), 2.81 * wt, 2.24 * wt],
          [...hand(0, 4, 0), 3.91 * wt, 1.96 * wt],
          [...hand(0, 7, 0), 3.78 * wt, 1.53 * wt],
          [...hand(0, 8.3, -0.22), 3.12 * wt, 1.16 * wt],
          [...hand(0, 8.77, -0.48), 0.87 * wt, 0.75 * wt],
        ],
        skin,
        null,
        26,
        42,
        B,
      )
      for (let j = 0; j < 4; j++) {
        let d = (1.5 - j) * 1.79,
          v = [7.11, 7.94, 7.17, 5.44][j],
          a = 1.04 + j * 0.29,
          tip = 7.58 + v,
          cu = a + 0.64,
          p0 = hand(d, 6.09, 0),
          p1 = hand(d * 1.034, 8.7, -0.53),
          p2 = hand(d * 1.11, 8 + v * 0.47, -a * 0.57),
          p3 = hand(d * 1.18, 7.98 + v * 0.84, -a * 1.08),
          p4 = hand(d * 1.18, tip, -cu)
        if (studioHands) {
          // Resting fingers gather toward the palm, progressively more
          // from index to pinky. Keep the proximal joints at the web.
          const length = [6.88,7.52,7.02,5.61][j]
          const curl = .91+.19*j+.064*S(spec.id*1.7)
          const r = [.925,.94,.864,.737][j]
          const point = (t,h,w) => [d*(1+.105*t),7.9+length*t,-.33-curl*h,r*w]
          visitorDigit(hand,[
            point(-.23,-.22,.66),point(-.06,-.1,1.11),point(.046,0,1.05),
            point(.31,.21,.91),point(.375,.26,.982),point(.514,.45,.883),
            point(.642,.67,.822),point(.7,.79,.875),point(.842,1.18,.81),
            point(.917,1.46,.734),point(.972,1.63,.501),point(1,1.69,.022),
          ],1,wt,s<0,false)
          continue
        }
        let dir = unit(sub(p4, p3))
        tube(
          [
            [...p0, 1.023 * wt],
            [...p1, 0.94 * wt],
            [...p2, 0.86 * wt],
            [...p3, 0.79 * wt],
            [...p4, 0.68 * wt],
            [...add(p4, mul(dir, 0.41 * wt)), 0.54 * wt],
            [...add(p4, mul(dir, 0.69 * wt)), 0.042],
          ],
          (p, u, v) => {
            let q = dot(sub(p, p4), B)
            return blend(skin, 0xe7ab92, 0.56 * sm((q - 0.41) / 0.23) * sm((v - 0.52) / 0.13))
          },
          null,
          14,
          25,
        )
      }
      if (studioHands) {
        visitorDigit(hand,[
          [1.18,2.33,-.26,.61],[2.27,3.36,-.48,1.48],
          [2.98,4.35,-.76,1.4],[3.61,5.36,-1.17,1.12],
          [3.93,5.87,-1.27,1.17],[4.21,6.73,-1.58,1.03],
          [4.44,7.43,-1.83,.94],[4.6,7.86,-1.99,1.01],
          [4.73,8.74,-2.48,.924],[4.75,9.36,-2.91,.805],
          [4.72,9.78,-3.21,.609],[4.7,10.1,-3.39,.015],
        ],1,wt,s<0,false)
        continue
      }
      let th = [
        hand(1.52, 2.46, -0.31),
        hand(2.77, 3.93, -0.45),
        hand(3.84, 5.95, -1.03),
        hand(4.36, 7.47, -1.49),
        hand(4.59, 9.56, -2.69),
      ]
      tube(
        [
          ...th.map((p, j) => [...p, [1.13, 1.65, 1.41, 1.18, 0.96][j] * wt]),
          [...add(th[4], mul(unit(sub(th[4], th[3])), 0.54)), 0.75 * wt],
          [...add(th[4], mul(unit(sub(th[4], th[3])), 0.91)), 0.09],
        ],
        skin,
        null,
        16,
        23,
      )
    }

    // Bake the material map and joint assignments once. Each contiguous group
    // includes its own seam vertices so changing a pose never tears the joins.
    const headEnd = groups.find((g) => g.name === 'Neck').vert * 3
    for (let i = 0; i < groups.length; i++) {
      let g = groups[i],
        name = g.name
      g.from = 3 * g.vert
      g.to = 3 * (groups[i + 1]?.vert ?? V.length / 3)
      g.end = groups[i + 1]?.start ?? I.length
      g.side = name.endsWith(' R') ? -1 : 1
      g.head = g.from < headEnd
      g.shoe = /sneaker|boot|loafer/.test(name)
      g.trouser = /trouser|Denim/.test(name)
      g.arm = /Sleeve|Cuff|Forearm|Hand|guide|bunch/.test(name)
      g.held = g.arm && carries && g.side > 0
      g.shirt = /blouse|sweater|shirt/.test(name)
      // Precompute strain maps in the bind pose. Only their weights change
      // as the knee flexes, the arm swings or the shirt moves at the waist.
      if (g.trouser || g.shirt || (g.arm && !g.held)) {
        const weights = new Float32Array(g.to - g.from),
          s = g.side
        g.weights = weights
        for (let v = g.from; v < g.to; v += 3) {
          const i = v - g.from,
            x = V[v],
            y = V[v + 1],
            z = V[v + 2]
          if (g.trouser) {
            const d = z - (staff ? 0 : 5 * s) * cl((84 - y) / 72),
              medial = s * x - 8.21
            weights[i] =
              sm((-d - 1) / 5) *
              (0.76 * G(y - 41 - 0.49 * medial, 0, 1.31, 1) -
                1.18 * G(y - 44 - 0.39 * medial, 0, 1.6, 1) +
                0.86 * G(y - 46.61 + 0.44 * medial, 0, 1.37, 1) -
                0.48 * G(y - 49.5 + 0.22 * medial, 0, 1.47, 1))
            weights[i + 1] = s * G(y - 10, 0, 9, 1)
            weights[i + 2] = staff ? s * (7.86 + sm((y - 28) / 32) * 0.89) : s * mix(man ? 14 : 10, 9, cl((y - 8) / 76))
          } else if (g.arm) {
            weights[i] = sm((y - 103.32 - dy) / 9)
            weights[i + 1] = G(y - 110 - dy, 0, 5.2, 1)
            weights[i + 2] = sm((131 + dy - y) / 43)
          } else {
            const d = 0.38 * sm((A(x) - 2) / 8) * G(y - 108, 0, 5.65, 1)
            weights[i] = d * cl(A(x) / 13)
            weights[i + 1] = 0.115 * G(y - 103, 0, 5, 1)
            weights[i + 2] = d * (x > 0 ? 1 : -1) * sm(A(z) / 7)
          }
        }
      }
    }
    return {
      V: new Float32Array(V),
      N: new Float32Array(N),
      colors: new Uint8Array(K),
      indices: spec?.studioFace && V.length > 65535*3 ? new Uint32Array(I) : new Uint16Array(I),
      groups,
      man,
      staff,
      head,
      eyes, eyeRegions,
      headEnd,
      spec,
    }
  }

  // Plant each shoe for 60% of a 95.2 cm stride. Rock around the heel at
  // touchdown and toe at liftoff, solving height from the actual curved sole.
  // Locate the knee with a two-bone IK solve between the hip and ankle.
  function step(m, shoe, cycle, walk, down, lateral, bank, twist, back = 0) {
    const s = shoe.side,
      x0 = s * (m.staff ? 7.03 : m.man ? 14 : 10),
      z0 = m.staff ? 0 : 5 * s
    const p = (cycle + (s < 0 ? 0.5 : 0)) % 1,
      t = cl((p - 0.602) / 0.398),
      lift = sq(S(P * t))
    const pitch = walk * (-0.161 + 0.161 * sm(p / 0.103) + 0.521 * sm((p - 0.406) / 0.239) - 0.682 * sm((p - 0.672) / 0.293))
    const sn = S(pitch),
      cs = C(pitch),
      pivot = sn < 0 ? -6.37 : 18.31
    const x = mix(x0, s * (7.04 + 1.69 * lift), walk)
    const z = mix(z0, 25.7 - 95.2 * p + 95.2 * sm(t), walk) + pivot * (1 - cs)
    let y = 0
    for (let i = shoe.from; i < shoe.to; i += 3) y = hi(y, sn * (m.V[i + 2] - z0) - cs * m.V[i + 1])
    y += walk * 4.01 * lift
    const ay = y + 8 * cs,
      az = z + 8 * sn,
      hx = 9 * s + lateral,
      hy = 84 + down + 9 * s * bank,
      hz = back - 0.75 - s * 9 * twist
    const dy = hy - ay,
      dz = hz - az,
      L = Q(dy * dy + dz * dz),
      r = Q(3.24 + 13.7 * Math.log1p(E((sq(38.24) - 0.25 * sq(L)) / 13.7)))
    const ky = 0.5 * (ay + hy) - (r * dz) / L,
      kz = 0.5 * (az + hz) + (r * dy) / L,
      kx = mix(x, hx, 0.48) + s * 0.49
    const shin = Math.atan2(kz - az, ky - ay),
      thigh = Math.atan2(hz - kz, hy - ky)
    return {
      x,
      y,
      z,
      x0,
      z0,
      sn,
      cs,
      ay,
      az,
      hx,
      hy,
      hz,
      kx,
      ky,
      kz,
      shin,
      thigh,
      bend: cl((shin - thigh - 0.13) / 0.83),
      swing: sm((p - 0.596) / 0.112) * (1 - sm((p - 0.737) / 0.183)),
    }
  }
  function clothNormals(V, N, I, { from: first, to: last, start, end }) {
    N.fill(0, first, last)
    for (let i = start; i < end; i += 3) {
      let a = 3 * I[i],
        b = 3 * I[i + 1],
        c = 3 * I[i + 2],
        x = V[b] - V[a],
        y = V[b + 1] - V[a + 1],
        z = V[b + 2] - V[a + 2],
        r = V[c] - V[a],
        s = V[c + 1] - V[a + 1],
        t = V[c + 2] - V[a + 2],
        nx = y * t - z * s,
        ny = z * r - x * t,
        nz = x * s - y * r
      N[a] += nx
      N[a + 1] += ny
      N[a + 2] += nz
      N[b] += nx
      N[b + 1] += ny
      N[b + 2] += nz
      N[c] += nx
      N[c + 1] += ny
      N[c + 2] += nz
    }
    for (let v = first; v < last; v += 3) {
      let d = 1 / (Q(sq(N[v]) + sq(N[v + 1]) + sq(N[v + 2])) || 1)
      N[v] *= d
      N[v + 1] *= d
      N[v + 2] *= d
    }
  }
  // The action solver works in bind-pose centimetres. The hand follows the
  // handle's local +Z axis, with +Y running from the palm towards the wrist.
  function workArm(m, action, side, shoulder, rest) {
    const key = side > 0 ? 'left' : 'right'
    const target = mul(action[key], 100)
    const grip = action.grip?.[key]
    const carrying = m.spec.role === 'carrier'
    const overhand = m.spec.role === 'cellar' && side > 0
    const pouring = m.spec.role === 'pour' && side < 0
    // Reach down over the crate handles. The pouring arm lifts outward
    // to counter the bottle tilt while the supporting hand stays low.
    let poleDirection = [side * 0.78, -0.94, -0.72]
    if (carrying) poleDirection = [side, -0.32, 0.25]
    if (pouring) poleDirection = [side, -0.29, 0.57]
    if (m.spec.role === 'press' && side > 0) poleDirection = [0.36, -1, -0.45]
    // Raise the turning elbow to reach over the tap and keep the wrist clear.
    if (overhand) poleDirection = [1, 0.62, 0]
    if (action.pole?.[key]) poleDirection = action.pole[key]
    const axis = grip?.axis && unit(grip.axis)
    const handLength = m.man ? 8.25 : 7.5
    const length = (v) => Q(dot(v, v))
    const reject = (v, n) => sub(v, mul(n, dot(v, n)))
    const reach = sub(target, shoulder)
    const upperLength = m.man ? 30 : 28
    const foreLength = 26.4
    // Let the clavicle follow distant handles. Use an outward and downward
    // elbow pole so the wrists can cross the chest without crossing the ribs.
    const extension = lo(4.1, hi(0, length(reach) - upperLength - foreLength - handLength + 3))
    const root = add(shoulder, mul(unit(reach), extension))
    function solve(end, lower) {
      const delta = sub(end, root)
      const d = hi(0.01, length(delta)),
        direction = unit(delta)
      const along = hi(0, lo(d, (d * d + sq(upperLength) - sq(lower)) / (2 * d)))
      const reachRatio = upperLength / (upperLength + lower)
      const radius = Q(hi(1.6, sq(upperLength) - sq(along)))
      const pole = unit(reject(poleDirection, direction))
      return add(add(root, mul(direction, d > upperLength + lower ? d * reachRatio : along)), mul(pole, radius))
    }
    let elbow = solve(target, foreLength + handLength)
    let palm, wrist
    // Refine the wrist centre against the shaft direction. The small inward
    // bias keeps a firm grip even when a handle points down the forearm.
    for (let j = 0; j < 2; j++) {
      palm = unit(sub(elbow, target))
      if (axis) {
        const projected = reject(palm, axis)
        const bias = reject(pouring ? [side, -0.48, 0.31] : [side * 0.86, -0.56, -0.69], axis)
        palm = unit(add(projected, mul(bias, pouring ? 0.72 : 0.06 + 0.4 * sm((0.45 - length(projected)) / 0.45))))
      }
      wrist = add(target, mul(palm, handLength))
      elbow = solve(wrist, foreLength)
    }
    const up = unit(sub(root, elbow)),
      low = unit(sub(elbow, wrist))
    // Keep the upper and lower arm frames continuous along the elbow.
    const lateral = unit(reject([1, 0, 0], up))
    const upper = [lateral, up, cross(lateral, up)]
    const across = unit(reject(lateral, low))
    const lower = [across, low, cross(across, low)]
    const handX = axis ? cross(palm, axis) : unit(reject(across, palm))
    const hand = [handX, palm, cross(handX, palm)]
    const roll = Math.atan2(dot(handX, lower[2]), dot(handX, lower[0]))
    return { root, rest, elbow, wrist, upper, lower, hand, roll, flex: cl(0.65 * (1 - dot(up, low))) }
  }

  function poseArm(m, group, arm, D, J) {
    const { side: s, from, to } = group
    const { root, rest, elbow, wrist, upper, lower, hand, roll, flex } = arm
    const ex = s * (m.man ? 25.48 : 22.76),
      ey = m.man ? 113.3 : 107.3,
      wy = ey - 26.4
    const dx = rest[0] - ex,
      dz = rest[2] + 1.39
    for (let v = from; v < to; v += 3) {
      const x = m.V[v] - ex,
        y = m.V[v + 1] - ey,
        z = m.V[v + 2] + 1.39
      const u = y / 25,
        f = -y / 26.4
      // The cuff compresses on the inside of a bent elbow. The same blend
      // applies to overlapping rings on the bare arm and rolled sleeve.
      const ripple = y > -3 && y < 15 ? 1 + flex * 0.064 * G(y - 5, 0, 4.1, 1) * S(1.51 * y + 0.27 * x - 0.32 * z) : 1
      const ux = (x - u * dx) * ripple,
        uz = (z - u * dz) * ripple
      // Distribute pronation along the radius and ulna. Keeping the roll in
      // the forearm prevents a twisted grip from pinching the wrist flat.
      const twist = hi(-1.42, lo(roll, 1.42)) * sm((-y - 1.5) / 20)
      const ct = C(twist),
        st = S(twist),
        rx = x * ct - z * st,
        rz = x * st + z * ct
      const fore = sm((5.3 - y) / 10.6)
      const palm = sm((wy + 4.9 - m.V[v + 1]) / 5.1)
      for (let k = 0; k < 3; k++) {
        const a = mix(elbow[k], root[k], u) + ux * upper[0][k] + uz * upper[2][k]
        const b = mix(elbow[k], wrist[k], f) + rx * lower[0][k] + rz * lower[2][k]
        const c = wrist[k] + x * hand[0][k] + (y + 26.4) * hand[1][k] + z * hand[2][k]
        D[v + k] = 0.01 * mix(mix(a, b, fore), c, palm)
      }
    }
    clothNormals(D, J, m.indices, group)
  }

  function pose(m, D, J, time, walk, cycle, action = null) {
    // Only the second studio actor supplies this callback. Its shoulder
    // turns feed the elbow solver before the hand and tool are posed.
    const variant = m.spec?.studioPose?.(m, time, walk, cycle, action)
    const { V, N, groups, head, man, staff, eyes, headEnd } = m
    // The museum passes its eased pause time. It affects the gaze only,
    // leaving the hip pivot and walking posture unchanged.
    const museum = m.spec?.museum
    const study = museum ? cl(action?.studyArt ?? (1 - walk)) : 0
    const reading = museum && m.spec.reader ? study : 0
    const stride = variant && m.spec.studioStep
    const distance = action?.stride ?? cycle
    if (museum) action = null
    const phase = cycle * T,
      rest = 1 - walk,
      f = S(time * 0.79),
      g = S(time * 1.39 + 0.64)
    const stoop = action?.bend || 0,
      shift = 100 * (action?.sway || 0),
      back = -7.5 * stoop,
      hip = action ? 88 : 108,
      bend = 0.055 * walk + 0.86 * stoop + (m.spec?.role === 'pour' && action ? 0.054 : 0),
      cb = C(bend),
      sb = S(bend),
      headY = head - 3 - 5.7 * reading,
      activeLegs = stride ? 1 : walk + rest * cl(stoop * 10)
    let down = walk * (-0.89 - 1.42 * C(2 * phase - 1.14)) - 9.7 * stoop,
      lateral = walk * 1.69 * S(phase - 0.36)
    const twist = walk * (-0.088 * C(phase - 0.22)),
      shoulder = walk * 0.091 * C(phase - 0.54) + (variant?.shoulder || 0),
      bank = walk * 0.033 * S(phase - 0.85) + (variant?.bank || 0)
    const lean = rest * (0.94 * f + 0.18 * S(time * 2)),
      breath = rest * 0.27 * g
    const support = stride && stride(m, distance, walk, lateral, bank, twist, study, lean)
    if (support) {
      down = support.down
      lateral = support.lateral
    }
    const carry = (man ? 0.11 : 0.105) * g + 0.048 * f + (variant?.carry || 0),
      cf = C(carry),
      sf = S(carry)
    let turn = man ? 0.205 + 0.087 * f : staff ? 0.154 + 0.132 * S(time * 0.85 + 0.34) - 0.47 * shoulder : -0.16 + 0.29 * f
    let nod = man
      ? 0.216 + 0.113 * g
      : staff
        ? 0.015 + 0.042 * S(time * 1.43 + 0.12) + 0.016 * C(phase * 2 - 0.27) * walk
        : -0.124 - 0.081 * g
    if (museum) {
      // Readers glance down and left at the leaflet. Other visitors look
      // across the gallery before facing forward to resume their walk.
      const { id, reader, style } = m.spec
      const scan = S(0.91 * time + 2.4 * id)
      const looking = reader ? 0.38 + 0.057 * scan : (style % 2 ? -1 : 1) * (0.68 + 0.06 * scan)
      turn = mix(0.134 * scan - 0.55 * shoulder, looking, study)
      nod = mix(-0.039 + 0.033 * g, reader ? 0.58 + 0.04 * f : -0.19 + 0.066 * f, study)
    } else if (m.spec) {
      // Aim the gaze from the displaced head, limiting the turn relative to
      // the already pitched torso. Keep a slight independent head movement.
      turn = 0.083 * S(time * 0.82) - 0.47 * shoulder
      nod = 0.046 + 0.031 * g
      if (action?.look) {
        const [tx, ty, tz] = mul(action.look, 100)
        const dx = tx - shift,
          dy = ty - hip - cb * (head - hip) - down,
          dz = tz - sb * (head - hip) - back
        turn += hi(-1, lo(1, Math.atan2(dx, hi(2, dz))))
        nod += hi(-0.49, lo(0.49, Math.atan2(-dy, Q(dx * dx + dz * dz)) - bend))
      }
    }
    if (variant) {
      turn = variant.localTurn ?? (turn + (variant.turn || 0))
      nod = variant.localNod ?? (nod + (variant.nod || 0))
    }
    const tilt = (man ? -0.044 : staff ? 0.019 - 0.35 * bank : 0.062) + (variant?.tilt || 0)
    const ch = C(turn),
      sh = S(turn),
      cp = C(nod),
      sp = S(nod),
      ct = C(tilt),
      st = S(tilt)
    const hemWind = walk * S(phase - 0.53),
      sway = walk * S(phase - 0.57),
      bob = walk * C(2 * phase - 0.28)
    // Move all face, hair and accessory vertices in the same frame.
    const gaze = shoulder - rest * (0.029 * f + (staff ? 0.087 : man ? 0.016 : -0.026)),
      cg = C(gaze),
      sg = S(gaze)
    const swayX = lateral * 0.52 + lean * 0.63 + shift,
      swayY = down + breath + 0.28 * bob,
      swayZ = 0.18 * rest * g + back
    const blink = variant?.liveEyes ? 0 : sm(1 - A(((time + (man ? 1.08 : staff ? 2.63 : 0.52)) % 4.39) - 2.12) / 0.107)
    for (let v = 0; v < headEnd; v += 3) {
      const x = V[v],
        z = V[v + 2] + 0.57,
        a = N[v],
        b = N[v + 1],
        c = N[v + 2]
      let y = V[v + 1] - headY
      if (blink && ((v >= eyes[0][0] && v < eyes[0][1]) || (v >= eyes[1][0] && v < eyes[1][1]))) y = mix(y, 2.85, blink)
      const Y = cp * y - sp * z,
        Z = cp * z + sp * y,
        X = ch * x + sh * Z,
        B = cp * b - sp * c,
        H = cp * c + sp * b,
        U = ch * a + sh * H
      const rx = ct * X - st * Y,
        ry = ct * Y + st * X + headY - hip,
        rz = ch * Z - sh * x - 0.57
      const ax = ct * U - st * B,
        ay = ct * B + st * U,
        az = ch * H - sh * a
      const dx = rx * cg + rz * sg,
        dz = rz * cg - rx * sg,
        jz = az * cg - ax * sg
      D[v] = (dx + swayX) * 0.01
      D[v + 1] = (hip + cb * ry - sb * dz + swayY - 0.57 * bank * dx) * 0.01
      D[v + 2] = (cb * dz + sb * ry + swayZ) * 0.01
      J[v] = ax * cg + az * sg
      J[v + 1] = cb * ay - sb * jz
      J[v + 2] = cb * jz + sb * ay
    }
    // Both shoulders use the upper torso transform, including breathing
    // and weight transfer. Solve once per arm, then deform all its groups.
    function reach(side, target) {
      if (!target) return null
      const source = [side * (man ? 20 : 17.31), 132.3 + (man ? 6 : 0), -1.68]
      const [x, y, z] = source,
        dx = x * cg + z * sg,
        dz = z * cg - x * sg
      const shoulderPoint = [
        dx + swayX,
        hip + cb * (y - hip) - sb * dz + swayY - 0.57 * bank * dx,
        cb * dz + sb * (y - hip) + swayZ,
      ]
      return workArm(m, action, side, shoulderPoint, source)
    }
    const left = reach(1, action?.left),
      right = reach(-1, action?.right)
    let L
    for (const group of groups) {
      if (group.head) continue
      const { from, to, side: s, arm, held, shirt, trouser, shoe, weights } = group
      const limb = s === 1 ? left : right
      const neck = reading && group.name === 'Neck'
      const pouch = stoop && group.name === 'Harvest pouch'
      const apron = group.name === 'Work shirt apron'
      if (arm && limb) {
        poseArm(m, group, limb, D, J)
        continue
      }
      if (shoe) {
        L = support ? support.feet[s] : step(m, group, cycle, walk, down, lateral + shift, bank, twist, back)
        for (let v = from; v < to; v += 3) {
          const y = V[v + 1],
            z = V[v + 2] - L.z0,
            b = N[v + 1],
            c = N[v + 2]
          D[v] = (V[v] + L.x - L.x0) * 0.01
          D[v + 1] = (L.y + L.cs * y - L.sn * z) * 0.01
          D[v + 2] = (L.z + L.sn * y + L.cs * z) * 0.01
          J[v] = N[v]
          J[v + 1] = b * L.cs - c * L.sn
          J[v + 2] = b * L.sn + c * L.cs
        }
        continue
      }
      const upper = walk * (0.251 * s * C(phase - 0.31) + 0.028) + (variant?.swing || 0) * s,
        fore = upper + walk * (-0.098 + 0.115 * s * C(phase - 0.49)) + (variant?.elbow || 0)
      const uC = C(upper),
        uS = S(upper),
        fC = C(fore),
        fS = S(fore)
      const cuffZ = walk * 0.19 * s * S(phase - 0.82),
        cuffY = walk * 0.16 * C(phase * 2 - 0.45)
      const outward = walk * s * (0.31 + 0.87 * sq(C(phase + 0.28)))
      const raised = support && held
      // One shoulder can carry a bag while the other clears a thin shirt.
      const side = s > 0 ? 'left' : 'right'
      const flare = support && arm && !held ? (support.flare[side] ?? support.flare) * s : 0
      const ax = s * (man ? 20 : 17.31), ay = 132.3 + (man ? 6 : 0)
      const fade = C(flare), spread = S(flare)
      // After the elbow clears the coat let the forearm hang closer to
      // vertical. Roll around the swung elbow, keeping each digit rigid.
      const drop = flare ? -(support.returnAngle[side] ?? support.returnAngle) * s : 0
      const inward = S(drop), hang = C(drop)
      const ex = s * (man ? 25.48 : 22.76)
      const ey = ay - 25.1 * uC - .21 * uS
      const roll = raised ? -.57 * bank : 0, rc = C(roll), rs = S(roll)
      for (let v = from; v < to; v += 3) {
        let x = V[v],
          y = V[v + 1],
          z = V[v + 2],
          a = N[v],
          b = N[v + 1],
          c = N[v + 2]
        const i = v - from
        if (neck) {
          // Flex the upper neck toward the guide with the lowered head
          // pivot. Leave the collar fixed and the jaw clear of the neck.
          const k = reading * sm((y - head + 14) / 10)
          x += k * (0.84 - 0.24 * x)
          z += k * (0.84 - 0.2 * z)
        }
        if (held) {
          // One elbow coordinate frame for the wrist, five digits and prop.
          // Blend the sleeve at the joint, leaving all fingertip contact rigid.
          const h = y - (107.3 + (man ? 6 : 0)),
            j = z - 1.3,
            k = sm((z - 1.26) / 9)
          z += k * (j * (cf - 1) - sf * h)
          y += k * ((cf - 1) * h + sf * j)
          const r = b
          b = b * (1 + k * (cf - 1)) + c * sf * k
          c = c * (1 + k * (cf - 1)) - r * sf * k
        } else if (arm) {
          let r = weights[i],
            y0 = y - 132.3 - (man ? 6 : 0),
            z0 = z + 1.68,
            dy = y0 + 25.1,
            dz = z0 - 0.21
          const cuff = weights[i + 1]
          z =
            mix(dy * fS + dz * fC - 25.1 * uS + 0.21 * uC, y0 * uS + z0 * uC, r) -
            1.68 +
            cuffZ * cuff +
            rest * 0.54 * g * weights[i + 2]
          y = mix(dy * fC - dz * fS - 25.1 * uC - 0.21 * uS, y0 * uC - z0 * uS, r) + 132.3 + (man ? 6 : 0) + cuffY * cuff
          if (support) {
            // Abduct the swinging arm at the shoulder. A coat or satchel
            // needs room at the forearm even as the wearer pauses.
            const qx = x - ex, qy = y - ey, lower = 1 - r
            x += lower * ((hang - 1) * qx - inward * qy)
            y += lower * (inward * qx + (hang - 1) * qy)
            const nx = a
            a += lower * ((hang - 1) * nx - inward * b)
            b += lower * (inward * nx + (hang - 1) * b)
            const px = x - ax, py = y - ay
            x = ax + fade * px - spread * py
            y = ay + spread * px + fade * py
            const ny = b
            b = a * spread + b * fade
            a = a * fade - ny * spread
          } else x += outward * weights[i + 2]
        }
        if (shirt && walk) {
          x += weights[i] * sway
          z += weights[i + 2] * sway
          y += 0.36 * bank * x + weights[i + 1] * bob
        }
        const w = arm ? 1 : sm((y - 101) / 31),
          body = arm ? 1 : sm((y - 23) / 65)
        const angle =
          mix(twist, shoulder, w) + rest * body * (0.032 * f - w * (0.061 * f + (staff ? 0.087 : man ? 0.016 : -0.026)))
        const co = raised ? C(angle) : 1 - 0.5 * angle * angle,
          sn = raised ? S(angle) : angle - (angle * angle * angle) / 6,
          dx = x * co + z * sn
        let X = dx + lateral * (1 - 0.48 * w) + lean * body * (1 - 0.37 * w) + shift
        let Y = y + down + bank * (1 - 1.57 * w) * dx + w * (breath + 0.28 * bob)
        let Z = z * co - x * sn
        if (raised) {
          // A shear changes the page width and the contact between the
          // thumb and the paper. Roll both rigidly about the shoulder.
          X += (rc - 1) * dx - rs * (y - ay)
          Y += (rc - 1) * (y - ay) + (rs - roll) * dx
        }
        // Shoulder pitch is rigid across the leaflet and hand.
        if (bend && y > hip - 12) {
          const pitchWeight = support && held ? 1 : action ? sm((y - 76) / 32) : sm((y - 102) / 12)
          Y += pitchWeight * ((cb - 1) * (y - hip) - sb * Z)
          Z += pitchWeight * ((cb - 1) * Z + sb * (y - hip))
        }
        Z += 0.18 * rest * g * w + back
        // Let the apron slide over the advancing thigh instead of following
        // the rearward path of the hips as the knees bend.
        if (apron && y < 93 && z > 0) Z += sm((93 - y) / 18) * (3.7 * walk + 4.7 * stoop)
        if (pouch && y < 104) {
          // Suspend the bag from the belt. The two loops flex but the
          // pouch itself hangs vertically and rides over the bent thigh.
          const weight = sm((104 - y) / 7)
          Y = mix(Y, y + down + 12 * (cb - 1) - sb * 8.91, weight)
          Z = mix(Z, z * co - x * sn + back + 16 * sb + 10.91 * (cb - 1) + stoop * 2.65, weight)
        }
        if (trouser && y < 83 && activeLegs > 0) {
          // Cloth is weighted to the ankle, knee and hip. Knee creases grow
          // on the inside of the bend and the loose hem trails the moving leg.
          const t = sm((y - 37) / 18),
            h = (y - 8) / 38,
            k = (y - 46) / 38
          const Kx = mix(mix(L.x, L.kx, h), mix(L.kx, L.hx, k), t)
          const Ky = mix(mix(L.ay, L.ky, h), mix(L.ky, L.hy, k), t)
          const Kz = mix(mix(L.az, L.kz, h), mix(L.kz, L.hz, k), t)
          const alpha = mix(L.shin, L.thigh, t),
            d = z - L.z0 * cl((84 - y) / 72)
          const cr = L.bend * weights[i],
            lag = hemWind * weights[i + 1],
            sock = sm((20 - y) / 12)
          const bindX = weights[i + 2]
          const fx = x + Kx - bindX + s * 0.22 * lag
          const fy =
            Ky - (d + cr) * S(alpha) + sock * (0.34 + 1.29 * cl(L.shin * 0.82) + 0.31 * lag + 2.61 * L.swing + 0.1 * A(d))
          const fz = Kz + (d + cr) * C(alpha) + 0.91 * lag + sock * (-0.68 * lag - 0.3 * L.sn)
          const weight = activeLegs * (1 - sm((y - 70) / 13))
          X = mix(X, fx, weight)
          Y = mix(Y, hi(fy, 5.1 + 0.073 * sq(d / 2)), weight)
          Z = mix(Z, fz, weight)
        }
        D[v] = X * 0.01
        D[v + 1] = Y * 0.01
        D[v + 2] = Z * 0.01
        J[v] = a * co + c * sn
        J[v + 1] = b
        J[v + 2] = c * co - a * sn
        if (raised) {
          const nx = J[v], ny = rs * nx + rc * b, nz = J[v + 2]
          J[v] = nx * rc - b * rs
          J[v + 1] = ny * cb - nz * sb
          J[v + 2] = ny * sb + nz * cb
        }
      }
      if (activeLegs && weights) clothNormals(D, J, m.indices, group)
    }
  }

  const cache = new Map()
  // time in seconds, walk from 0 (idle) to 1 (moving). Supply distance / .952
  // as the cycle when speed varies. Returned buffers stay valid across poses.
  function create(kind, compact = false) {
    const key = kind + (compact ? '-compact' : '')
    if (!cache.has(key)) cache.set(key, model(kind === 'worker', kind === 'staff', compact))
    return actorFor(cache.get(key))
  }

  // The estate owns its crew cache and releases the buffers on outfit changes.
  function createCrew(spec, compact = false) {
    return actorFor(model(spec.man, !spec.man, compact, spec))
  }

  // A visitor owns the colour, wardrobe and rig for one placement. Keep
  // the two original tour APIs independent of the museum variations.
  function createVisitor(spec, compact = false) {
    return actorFor(model(spec.man, false, compact, spec))
  }

  function actorFor(mesh) {
    const { colors, indices, groups } = mesh
    const positions = new Float32Array(mesh.V.length),
      normals = new Float32Array(mesh.N.length)
    const actor = {
      positions,
      normals,
      colors,
      indices,
      groups,
      pose(time, walk = 0, cycle = time / 1.24, action = null) {
        pose(mesh, positions, normals, time, cl(walk), cycle - Math.floor(cycle), action)
      },
    }
    actor.pose(0)
    return actor
  }
  // Standalone, high-resolution portrait in bind centimetres for the
  // estate workers. Reuse the original face sculptor without a second body.
  function createPortrait(spec) {
    return model(spec.man, !spec.man, false, {...spec, portraitOnly:true, studioFace:true})
  }
  return { create, createCrew, createVisitor, createPortrait }
})()
