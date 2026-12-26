// The cloister and the park have independent generators. All dimensions in
// the installation, including the fit to the arcade, are interpretive.
'use strict';
const gardnerGrounds = (() => {
  const compact =
    globalThis.innerWidth < 750 ||
    globalThis.matchMedia?.('(pointer: coarse)').matches ||
    (globalThis.navigator?.deviceMemory || 8) <= 4;
  // Stylobate Lion (11436), c. 1200. Fit the ringed base to a 34 cm shaft.
  // In model coordinates the centre is at 610 and the shaft is at 430.
  const unitScale = 0.00193,
    shaftX = (430 - 610) * unitScale;
  function lion(T) {
    const { sin, cos, PI, hypot, abs, min, max, floor, exp, pow } = Math,
      tau = PI * 2,
      clamp = (v, a = 0, b = 1) => max(a, min(v, b)),
      sp = (v, k) => Math.sign(v) * pow(abs(v), k),
      sub = (a, b) => a.map((v, i) => v - b[i]),
      add = (a, b) => a.map((v, i) => v + b[i]),
      mul = (a, b) => a.map((v) => v * b),
      cross = ([x, y, z], [i, j, k]) => [y * k - z * j, z * i - x * k, x * j - y * i],
      unit = (v) => mul(v, 1 / (hypot(...v) || 1));
    const P = [],
      F = [],
      C = [],
      uv = [];

    function vert([x, y, z, c = 1]) {
      const kGrain =
          sin(x * 0.033 + sin(y * 0.083) + z * 0.065) +
          0.45 * sin(y * 0.19 + z * 0.063) +
          0.23 * cos(z * 0.32 + x * 0.22 + y * 0.38),
        a = 0.78 * kGrain;

      // Retain the warm staining, worn edges and occluded drill marks under gallery light.
      const ochre = clamp(
        0.24 +
          0.17 *
            (sin(x * 0.024 + sin(z * 0.06) + y * 0.02) + sin(z * 0.027 + y * 0.048) + cos(x * 0.17 + z * 0.12 + y * 0.05) * 0.5)
      );
      const k = (c * (1 + 0.022 * kGrain - 0.047 * ochre) * (0.78 + 0.22 * clamp(y / 70))) ** 2;
      C.push(k * (1 - 0.057 * ochre), k * (0.98 - 0.157 * ochre), k * (0.94 - 0.275 * ochre));
      uv.push((x + 0.67 * z) * 0.004, (y + 0.33 * z) * 0.004);
      P.push((x + a - 610) * unitScale, (y + 0.7 * a) * unitScale, (z + 0.9 * a) * unitScale);
      return P.length / 3 - 1;
    }
    function tri(a, b, c) {
      F.push(a, b, c);
    }
    // Closed rings share normals. Keep four spans on the hidden side of each lock
    // and sample the front evenly across the chisel cuts.
    function shell(m, n, cb, flip = false, carved = false) {
      const cap = (r, rev) => {
        for (let i = 1; i < m - 1; i++) rev ? tri(r[0], r[i + 1], r[i]) : tri(r[0], r[i], r[i + 1]);
      };
      let prev;
      for (let j = 0; j <= n; j++) {
        const ring = [],
          v = cb(j / n, j);
        for (let i = 0; i < m; i++) {
          const q = carved ? (i < m - 4 ? Math.acos(1 - (2 * i) / (m - 4)) : PI * (1 + (i - m + 4) / 4)) : (tau * i) / m;
          ring.push(vert(v(q)));
        }
        if (!prev) cap(ring, !flip);
        else
          for (let i = 0; i < m; i++) {
            let k = (i + 1) % m,
              A = prev[i],
              B = prev[k],
              D = ring[i],
              E = ring[k];
            if (flip) {
              tri(A, D, B);
              tri(B, D, E);
            } else {
              tri(A, B, D);
              tri(B, E, D);
            }
          }
        if (j === n) cap(ring, flip);
        prev = ring;
      }
    }
    const X = [1, 0, 0],
      Y = [0, 1, 0],
      Z = [0, 0, 1];
    function ball(o, r, c = 1, k = 1, U = X, V = Y, m = 14, n = 10) {
      const W = cross(U, V);
      shell(m, n, (t) => {
        let b = (t - 0.5) * (PI - 0.045),
          h = sp(sin(b), k),
          s = sp(cos(b), k);
        return (a) => [
          ...add(o, add(mul(W, h * r[2]), add(mul(U, s * sp(cos(a), k) * r[0]), mul(V, s * sp(sin(a), k) * r[1])))),
          c
        ];
      });
    }
    function spline(arr, t) {
      let f = clamp(t) * (arr.length - 1),
        i = min(arr.length - 2, floor(f)),
        u = f - i,
        a = arr[max(i - 1, 0)],
        b = arr[i],
        c = arr[i + 1],
        d = arr[min(i + 2, arr.length - 1)];
      return b.map(
        (x, k) => x + 0.5 * u * (c[k] - a[k] + u * (2 * a[k] - 5 * x + 4 * c[k] - d[k] + u * (3 * (x - c[k]) + d[k] - a[k])))
      );
    }
    function tube(pts, ref, c = 1, m = 8) {
      shell(m, (pts.length - 1) * 3, (t) => {
        let [x, y, z, r, w = r] = spline(pts, t),
          dir = unit(sub(spline(pts, t + 0.002), spline(pts, t - 0.002)).slice(0, 3)),
          u = unit(cross(ref, dir)),
          v = cross(dir, u);
        return (a) => [...add([x, y, z], add(mul(u, cos(a) * max(0.2, r)), mul(v, sin(a) * max(0.2, w)))), c];
      });
    }
    function loft(arr, axis = 'x', k = 0.84, c = 1, m = 24) {
      shell(m, (arr.length - 1) * 3, (t) => {
        let [x, y, z, r, w] = spline(arr, t);
        return (a) =>
          axis === 'x'
            ? [x, y + r * sp(cos(a), k), z + w * sp(sin(a), k), c]
            : [x + r * sp(cos(a), k), y, z - w * sp(sin(a), k), c];
      });
    }
    // Arched flank
    loft(
      [
        [146, 202, 0, 15, 19],
        [160, 210, 0, 87, 67],
        [204, 212, 0, 123, 116],
        [289, 230, 0, 134, 126],
        [377, 245, 0, 118, 116],
        [467, 254, 0, 108, 111],
        [558, 242, 0, 123, 127],
        [636, 211, 0, 157, 147],
        [717, 177, 0, 147, 151],
        [786, 190, 0, 90, 98],
        [831, 210, 0, 12, 14]
      ],
      'x',
      0.91,
      1,
      40
    );
    for (const s of [-1, 1]) {
      // Haunch
      loft(
        [
          [170, 36, 87 * s, 44, 44],
          [184, 65, 91 * s, 60, 51],
          [200, 113, 88 * s, 72, 56],
          [240, 176, 86 * s, 105, 68],
          [257, 241, 77 * s, 111, 73],
          [252, 302, 65 * s, 95, 67],
          [256, 342, 57 * s, 61, 52],
          [254, 354, 39 * s, 23, 23]
        ],
        'y',
        0.95
      );
      loft(
        [
          [236, 1, 92 * s, 101, 51],
          [239, 12, 94 * s, 118, 58],
          [230, 37, 93 * s, 107, 57],
          [203, 61, 92 * s, 74, 51],
          [193, 79, 90 * s, 43, 40]
        ],
        'y',
        0.73
      );
      // Foreleg
      loft(
        [
          [768, 17, s * 100, 58, 54],
          [741, 47, s * 102, 73, 59],
          [721, 95, s * 103, 66, 62],
          [698, 134, s * 94, 75, 66],
          [683, 199, s * 90, 102, 80],
          [703, 236, s * 95, 85, 69]
        ],
        'y',
        0.8
      );
      loft(
        [
          [812, 1, s * 105, 104, 65],
          [808, 12, s * 105, 118, 69],
          [796, 38, s * 104, 109, 69],
          [763, 65, s * 101, 81, 62],
          [742, 85, s * 103, 55, 44]
        ],
        'y',
        0.73
      );
      for (let i = -1.5; i < 2; i++) {
        let x = 893 - 8 * i * i;
        ball([x, 28, s * (105 + i * 35)], [53, 27, 19], 0.99, 0.78);
        ball([x + 40, 21, s * (105 + i * 35)], [15, 15, 12], 0.86, 0.8);
        ball([330 - 5 * i * i, 22, s * (93 + i * 29)], [38, 21, 16], 1, 0.79);
      }
    }
    // Tail
    tube(
      [
        [188, 282, 53, 16],
        [178, 309, 89, 25],
        [193, 315, 123, 26],
        [220, 284, 146, 23],
        [231, 221, 159, 22],
        [225, 160, 155, 21],
        [234, 103, 157, 23],
        [255, 73, 155, 30],
        [295, 58, 148, 28],
        [328, 64, 137, 5]
      ],
      Z,
      0.99,
      24
    );
    for (let i = -1; i <= 1; i++)
      tube(
        [
          [227, 128, 174, 2],
          [239 + i * 9, 92 + i * 6, 178, 5],
          [265, 71 + i * 10, 180, 7],
          [293, 57 + i * 12, 171, 6],
          [326, 63 + i * 5, 142, 1]
        ],
        Z,
        0.99,
        9
      );
    // Saddle
    ball([430, 361, 0], [166, 27, 145], 0.97, 0.16, X, Y, 32, 14);
    // Column base
    const mould = [
      [374, 140],
      [380, 146],
      [387, 149],
      [393, 146],
      [397, 136],
      [399, 127],
      [403, 127],
      [407, 132],
      [410, 132],
      [414, 125],
      [416, 116],
      [422, 110],
      [432, 104],
      [437, 105],
      [441, 113],
      [446, 119],
      [452, 119],
      [457, 115],
      [459, 108],
      [460, 99],
      [465, 98],
      [467, 100],
      [473, 100],
      [476, 95],
      [476, 89],
      [504, 89],
      [506, 88]
    ];
    shell(48, mould.length - 1, (t, j) => {
      let [y, r] = mould[j];
      return (a) => [430 + r * cos(a), y, -r * sin(a), j === 5 || j === 10 || j === 19 ? 0.75 : 1];
    });
    // Ruff
    const neck = [
      [712, 48, 0, 74, 113],
      [726, 101, 0, 110, 155],
      [727, 200, 0, 135, 173],
      [732, 299, 0, 141, 162],
      [744, 358, 0, 116, 132],
      [753, 393, 0, 73, 86],
      [757, 406, 0, 22, 38]
    ];
    loft(neck, 'y', 1, 0.76, 32);
    function ruff(y) {
      let i = 1;
      while (i < neck.length - 1 && neck[i][1] < y) i++;
      let [x, h, , r, w] = neck[i - 1],
        v = neck[i],
        t = clamp((y - h) / (v[1] - h));
      return [x + (v[0] - x) * t, r + (v[3] - r) * t, w + (v[4] - w) * t];
    }
    for (let s of [-1, 1])
      for (let j = 0; j < 5; j++) {
        // Rows of carved locks
        let count = [7, 9, 10, 9, 8][j],
          spacing = PI / count;
        for (let l = 0; l < count; l++) {
          let a0 = (l + 0.4 + 0.21 * (j % 2)) * spacing,
            b = sin(l * 2 + j * 3 + s),
            y0 = [400, 348, 281, 215, 152][j] + 8 * b,
            L = [100, 117, 120, 120, 106][j] + 7 * cos(3 * l + j);
          shell(
            compact ? 16 : 24,
            compact ? 9 : 13,
            (t) => {
              let y = y0 - L * t,
                [x, r, w] = ruff(y),
                a = a0 + 0.42 * t - 0.48 * t * t * t + 0.08 * b * t,
                swell = pow(sin((0.01 + 0.98 * t) * PI), 0.57) * (1.26 - 0.53 * t),
                d = 4 + 15 * t + 9 * sin(t * PI);
              return (q) => {
                let u = cos(q),
                  v = sin(q),
                  angle = a + 0.75 * spacing * u * swell,
                  groove = pow(0.5 + 0.5 * cos(u * PI * 5 + 0.5 * sin(t * 5)), 4) * max(0, v) * swell,
                  pit = exp(-pow((u - 0.13) / 0.14, 2) - pow((t - 0.63) / 0.094, 2)) * max(0, v),
                  offset = d + 24 * v * swell - 13 * groove - 19 * pit;
                return [x + (r + offset) * cos(angle), y, s * (w + offset) * sin(angle), 0.97 - 0.21 * groove - 0.68 * pit];
              };
            },
            s === 1,
            true
          );
        }
      }
    // Skull
    loft(
      [
        [724, 239, 0, 42, 54],
        [750, 250, 0, 104, 108],
        [799, 260, 0, 137, 144],
        [854, 257, 0, 148, 155],
        [905, 256, 0, 142, 146],
        [951, 255, 0, 116, 118],
        [979, 249, 0, 82, 73],
        [993, 240, 0, 53, 27]
      ],
      'x',
      0.88,
      1,
      40
    );
    // Jaw
    ball([932, 146, 0], [119, 49, 104], 0.94, 0.7);
    ball([978, 141, 0], [89, 39, 102], 1, 0.77);
    ball([966, 189, 0], [86, 40, 104], 0.255, 0.75);
    ball([1019, 170, 0], [36, 10, 67], 0.6, 0.87);
    ball([975, 266, 0], [87, 62, 67], 0.97, 0.74);
    ball([1032, 265, 0], [53, 33, 74], 0.83, 0.64);
    for (let j = -2; j <= 2; j++) ball([1070 - abs(j) * 3, 213, 23 * j], [10, 14 + 3 * sin(j), 11], 0.92, 0.62, X, Y, 14, 9);
    for (let s of [-1, 1]) {
      // Cheek
      ball([919, 218, s * 96], [77, 70, 47], 0.96, 0.78);
      ball([1001, 238, s * 66], [79, 44, 64], 0.99, 0.72);
      tube(
        [
          [942, 203, 117 * s, 4],
          [965, 211, 129 * s, 9],
          [1002, 205, 124 * s, 9],
          [1049, 205, 102 * s, 9],
          [1073, 211, 47 * s, 5]
        ],
        Y,
        0.93
      );
      tube(
        [
          [946, 174, 101 * s, 4],
          [965, 166, 105 * s, 8],
          [1011, 162, 96 * s, 9],
          [1058, 165, 69 * s, 7],
          [1062, 163, 0, 5]
        ],
        Y,
        0.88
      );
      ball([1046, 200, 87 * s], [14, 21, 14], 0.93, 0.79);
      ball([1023, 173, 91 * s], [14, 12, 12], 0.92, 0.8);
      for (let i = 0; i < 5; i++)
        ball(
          [
            977 + 89 * pow(1 - pow(((i + 0.5) * 19) / 102, 2.597) - pow(abs(-6 + 5 * sin(i)) / 39, 2.597), 0.385),
            135 + 5 * sin(i),
            s * (i + 0.5) * 19
          ],
          [4, 4, 4],
          0.43,
          1,
          X,
          Y,
          12,
          9
        );
      let no = unit([0.85, 0, s * 0.53]),
        tangent = cross(Y, no);
      ball([1080, 267, s * 44], [14, 8, 6], 0.27, 0.81, tangent, Y);
      tube(
        [
          [1053, 274, s * 70, 3],
          [1069, 282, s * 60, 8],
          [1082, 280, s * 38, 7],
          [1085, 267, s * 25, 3]
        ],
        Y,
        0.91
      );
      for (let k = 0; k < 3; k++)
        tube(
          [
            [985 + k * 17, 327 - k * 8, 0, 5],
            [986 + k * 17, 320 - k * 8, s * 29, 7],
            [981 + k * 17, 307 - k * 8, s * 54, 7],
            [977 + k * 17, 287 - k * 7, s * 66, 2]
          ],
          X,
          0.95
        );
      // Eye
      let W = unit([0.76, 0, s * 0.65]),
        U = cross(Y, W),
        o = [949, 305, 106 * s],
        point = (u, v, w) => add(o, add(mul(U, u * s), add(mul(Y, v), mul(W, w))));
      ball(o, [49, 34, 15], 0.42, 0.9, U, Y);
      ball(point(0, 0, 10), [38, 21, 14], 0.98, 0.92, U, Y);
      ball(point(6, 0, 23), [13, 14, 4], 0.74, 1, U, Y);
      ball(point(6, 0, 26), [5, 7, 2], 0.4, 1, U, Y);
      function relief(arr, c) {
        tube(
          arr.map(([u, v, w, r]) => [...point(u, v, w), r]),
          W,
          c
        );
      }
      for (let k of [-1, 1]) {
        relief(
          [
            [-47, 6, -4, 3],
            [-30, 17 * k + 4, 14, 6],
            [0, 23 * k, 16, 7],
            [28, 14 * k - 3, 15, 6],
            [43, -4, 5, 3]
          ],
          0.97
        );
      }
      relief(
        [
          [-77, 10, -21, 4],
          [-47, 28, -4, 12],
          [-18, 38, 5, 16],
          [13, 34, 6, 14],
          [43, 18, 8, 13],
          [69, -1, 5, 7]
        ],
        1
      );
      relief(
        [
          [-53, -7, -8, 2],
          [-39, -23, -3, 6],
          [-13, -31, 1, 7],
          [25, -31, -1, 4],
          [43, -27, -3, 2]
        ],
        0.92
      );
      // Ear
      let A = unit([0.5, 0.45, s * 0.74]),
        B = unit(cross(Y, A)),
        D = cross(A, B),
        E = [821, 365, s * 117];
      ball(E, [43, 45, 23], 0.85, 0.92, B, D);
      ball(add(E, mul(A, 18)), [26, 29, 7], 0.54, 0.93, B, D);
      let ear = [];
      for (let i = 0; i <= 14; i++) {
        let a = (i * tau) / 13.6;
        ear.push([...add(E, add(add(mul(B, 34 * cos(a)), mul(D, 36 * sin(a))), mul(A, 15))), 10]);
      }
      tube(ear, A, 0.96);
    }

    const sculpture = new T.BufferGeometry();
    sculpture.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    sculpture.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    sculpture.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    sculpture.setIndex(F);
    sculpture.computeVertexNormals();
    return sculpture;
  }

  // October along the entrance walk. These are imagined seasonal plantings.
  // Branches, folded leaves and ground cover share a vertex-colour material.
  // Each tree can leave the frustum independently when walking up to the doors.
  function plantings(T, put, shadow, solids) {
    const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    const linear = Array.from({ length: 256 }, (_, k) =>
      Math.round(255 * (k < 11 ? k / 3294.6 : Math.pow((k / 255 + 0.055) / 1.055, 2.4)))
    );

    let seed = 59062;
    const R = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
      rng = (a, b) => a + (b - a) * R(),
      choose = (a) => a[Math.floor(R() * a.length)],
      { sin, cos, max, min, abs, hypot, PI } = Math,
      angle = () => R() * 2 * PI;
    const V = (x, y, z) => [x, y, z],
      Y = V(0, 1, 0),
      A = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t],
      sub = (a, b) => A(a, b, -1),
      mix = (a, b, t) => A(a, sub(b, a), t),
      mul = (a, t) => [a[0] * t, a[1] * t, a[2] * t],
      cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      unit = (a) => mul(a, 1 / (hypot(...a) || 1)),
      dir = (a, d = 1, h = 0) => V(cos(a) * d, h, sin(a) * d),
      J = (d) => dir(angle(), R() * d, (R() - 0.5) * d),
      sat = (x) => max(0, min(1, x)),
      color = (n) => [n >> 16, (n >> 8) & 255, n & 255],
      shade = (n, t) => mul(color(n), t);

    const p = [],
      c = [],
      f = [];
    function add(v, k, l = 1) {
      const i = p.length / 3;
      p.push(...v);
      for (let h = 0; h < 3; h++) c.push(linear[Math.min(255, Math.round(k[h] * l))]);
      return i;
    }
    function tri(a, b, d) {
      f.push(a, b, d);
    }
    function quad(a, b, d, e) {
      tri(a, b, d);
      tri(d, e, a);
    }
    function plant(name) {
      const geometry = new T.BufferGeometry();
      geometry.name = name;
      geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      geometry.setAttribute('color', new T.Uint8BufferAttribute(c, 3, true));
      geometry.setIndex(f);
      geometry.computeVertexNormals();
      put(geometry, material, 0, 0, 0, 1, 1, 1);
      p.length = c.length = f.length = 0;
    }
    function tube(path, w, k, n = 4, crack = 0.09) {
      let u = unit(cross(sub(path[1], path[0]), [0.2, 0.1, 0.87])),
        rad = [],
        glow = [],
        o = angle();
      for (let j = 0; j < n; j++) {
        rad.push(1 + crack * sin(j * 13.81 + o));
        glow.push(rng(0.84, 1.09));
      }
      for (let i = 0; i < path.length; i++) {
        let v = path[i],
          d = unit(sub(path[min(path.length - 1, i + 1)], path[max(0, i - 1)])),
          b = unit(cross(d, u));
        u = unit(cross(b, d));
        for (let j = 0; j < n; j++) {
          let a = (j * 2 * PI) / n + 0.14 * sin(i * 0.72),
            s = A(mul(u, cos(a)), b, sin(a)),
            r = w[i] * rad[j] * (1 + crack * 0.5 * sin(i + j));
          let h = add(A(v, s, r), k, (0.85 + 0.22 * (-s[0] * 0.6 + s[1] + s[2] * 0.4)) * glow[j] * rng(0.91, 1.06));
          if (i) {
            let l = j ? h - 1 : h + n - 1;
            quad(l - n, h - n, h, l);
          }
        }
      }
    }
    function bow(a, b, mid, w, v, k, n = 4, N = 5, jit = 0.04) {
      let path = [a],
        r = [w];
      for (let j = 1; j <= N; j++) {
        let t = j / N;
        path.push(A(A(mix(a, b, t), mid, 4 * t * (1 - t)), J(j === N ? 0 : jit)));
        r.push(w + (v - w) * t);
      }
      tube(path, r, k, n);
      return (t) => {
        let j = min(N - 1, Math.floor(t * N));
        return mix(path[j], path[j + 1], t * N - j);
      };
    }
    const lobes = compact
      ? [
          [0.68, 1.14],
          [0.61, 0.34]
        ]
      : [
          [0.27, 1],
          [0.43, 0.51],
          [0.68, 1.14],
          [0.61, 0.34]
        ];
    function blade(o, d, L, width, k, maple = false, fold = 0.16, twist = 0.4) {
      let axis = unit(d),
        u = unit(cross(axis, abs(axis[1]) > 0.96 ? dir(angle()) : Y)),
        g = cross(u, axis);
      u = unit(A(u, g, rng(-twist, twist)));
      g = cross(u, axis);
      let e = A(o, axis, L),
        m = mix(o, e, 0.47),
        base = add(o, k, 0.68),
        tip = add(e, k, 1.15);
      // Orient both halves toward the same side to keep the centre vein lit.
      if (maple) {
        const mid = add(A(m, g, L * fold), k, 1.08);
        for (const s of [-1, 1]) {
          let prev = base;
          for (const [depth, breadth] of lobes) {
            const j = add(A(mix(o, e, depth), u, s * breadth * width), k, (1 + s * 0.085) * rng(0.88, 1.11));
            if (s === 1) tri(mid, prev, j);
            else tri(mid, j, prev);
            prev = j;
          }
          if (s === 1) tri(mid, prev, tip);
          else tri(mid, tip, prev);
        }
      } else {
        let l = add(A(m, u, width), k, 0.89),
          r = add(A(A(m, u, -width), g, fold * 0.23 * L), k, 1.06);
        if (compact || width < 0.025) {
          quad(base, l, tip, r);
        } else {
          let j = add(A(m, g, fold * L), k, 1);
          tri(base, l, j);
          tri(j, l, tip);
          tri(base, j, r);
          tri(j, tip, r);
        }
      }
    }
    // Fit the understory to the existing winding granite path, keeping the
    // street, curb ramps, pedestrian routes and bench approaches clear.
    const px = (z) => -52 + 32 * ((z - 43) / 41) ** 2;

    const edge = (x, z) => abs(x - px(z)) - 2.15;
    const land = (x, z, h = 0) => V(x, (z < 40 ? 0 : -0.054) + h, z);
    function tree(type, x, z, H, W, K, sap) {
      solids.push([x, z, 0.039 * H, 0.039 * H]);
      shadow(x, z, H * 0.81, H * 0.63, z > 40 ? -0.044 : 0.012);
      let elm = type === 'American elm',
        map = type === 'Red maple',
        will = type === 'Weeping willow',
        base = land(x, z),
        bark = color(K),
        w = H * (elm ? 0.038 : will ? 0.047 : 0.031),
        h = H * (elm ? 0.29 : will ? 0.22 : 0.3);
      let axis = angle(),
        lean = dir(axis, H * 0.037),
        t = Array.from({ length: 9 }, (_, j) =>
          A(A(A(base, Y, (h * j) / 8 - (j ? 0 : 0.22)), lean, Math.pow(j / 8, 1.8)), dir(j * 0.63 + axis, 0.08))
        );
      const sizes = [1.53, 1.35, 1.08, 1, 0.92, 0.88, 0.79, 0.54, 0.26];
      tube(
        t,
        sizes.map((a) => a * w),
        bark,
        compact ? 10 : 16,
        0.14
      );
      for (let j = 0; j < (compact ? 5 : 9); j++) {
        let a = j * 0.628 + R() * 0.41,
          d = rng(2.3, 4.7) * w,
          o = A(base, dir(a, d));
        bow(
          A(t[1], dir(a, w * 0.56, 0.35)),
          land(o[0], o[2], -0.06),
          dir(a + 1.8, 0.08, -0.12),
          w * rng(0.4, 0.8),
          0.012,
          bark,
          5,
          3
        );
      }

      for (let i = 0; i < (compact ? 27 : 63); i++) {
        let a = angle(),
          start = 1 + Math.floor(R() * 5),
          last = Math.min(7, start + 1 + Math.floor(R() * 3)),
          path = [],
          radii = [],
          wid = w * rng(0.03, 0.083);
        for (let q = start; q <= last; q++) {
          path.push(A(t[q], dir(a + 0.046 * sin(q + a), w * sizes[q] * (q === start ? 0.86 : q === last ? 0.9 : 1.05))));
          radii.push(q === last ? 0.002 : q === start ? 0.007 : wid);
        }
        if (last - start >= 2) tube(path, radii, mul(bark, rng(0.46, 1.62)), 4, 0.11);
      }

      const count = (will ? 10 : map ? 11 : 12) - (compact ? 2 : 0);
      for (let i = 0; i < count; i++) {
        let a = i * 2.39996 + rng(-0.22, 0.22),
          frac = i / (count - 1),
          span = W * (1 - 0.85 * frac ** 2) * rng(0.84, 1.09),
          elev = elm ? 0.68 + 0.25 * frac : will ? 0.72 + 0.22 * frac : 0.5 + 0.44 * frac;
        let end = A(base, dir(a, span, H * (elev + rng(-0.085, 0.05)))),
          start = t[5 + (i % 4)],
          bend = dir(a + 1.6, rng(-0.61, 0.72), H * (elm ? 0.174 : will ? 0.194 : 0.086));
        let arm = bow(
          start,
          end,
          A(bend, dir(a, -span * (will ? 0.08 : 0.088))),
          w * rng(0.33, 0.57),
          0.026,
          bark,
          compact ? 5 : 7,
          6,
          0.089
        );
        let hue = choose(sap);
        const limbs = compact ? 4 : 5;
        for (let j = 0; j < limbs; j++) {
          let v = arm(0.27 + (0.71 * j) / (limbs - 1)),
            u = a + (j === limbs - 1 ? 0 : (j % 2 ? 1 : -1) * rng(0.47, 1.54)),
            r = H * rng(0.103, 0.202),
            b = A(v, dir(u, r, (will ? rng(-0.98, 0.62) : rng(-0.52, 1.01)) * r));
          let branch = bow(v, b, dir(u + 1.57, rng(-0.24, 0.28), r * 0.34), w * 0.21, 0.014, bark, 4, 3, 0.065);
          let col = shade(R() < 0.27 ? choose(sap) : hue, rng(0.88, 1.09));
          const twigs = 2;
          for (let m = 0; m < twigs; m++) {
            let o = branch(0.34 + (0.66 * m) / (twigs - 1)),
              a1 = u + rng(-1.66, 1.66),
              target = A(o, dir(a1, rng(0.59, 1.32), rng(-0.53, 1.12))),
              twig = bow(o, target, J(0.28), 0.032, 0.006, mul(bark, 1.09), 3, 2, 0.05);
            const buds = compact ? 2 : 3;
            for (let l = 0; l < buds; l++) {
              let at = twig(0.36 + (l * 0.64) / (buds - 1)),
                a2 = a1 + rng(-1.9, 1.9),
                pl = mul(col, rng(0.81, 1.19));
              if (will && l !== 0) {
                let len = min(at[1] - 0.67, rng(1.58, 4.29)),
                  d = rng(0.27, 1.04);
                let vine = bow(
                  at,
                  A(at, dir(a2, d, -len)),
                  dir(a2, 0.28, 0.18),
                  0.013,
                  0.003,
                  shade(0x8b833f, 0.85),
                  3,
                  compact ? 3 : 4,
                  0.04
                );
                const pendant = compact ? 12 : 18;
                for (let g = 0; g < pendant; g++) {
                  let f = (g + R()) / pendant,
                    bud = vine(f),
                    ang = a2 + g * 2.398,
                    L = rng(0.23, 0.48) * (compact ? 1.24 : 1);
                  blade(bud, dir(ang, 0.64, -rng(0.62, 1.46)), L, L * 0.116, mul(pl, 0.74 + 0.35 * f), false, 0.1, 2);
                }
              } else {
                let ahead = A(at, dir(a2, rng(0.41, 1.03), rng(-0.39, 0.75))),
                  shoot = bow(at, ahead, dir(a2, 0.03, 0.095), 0.012, 0.003, mul(bark, 1.13), 3, 2, 0.012),
                  N = map ? 7 : will ? 8 : 11;
                for (let g = 0; g < N; g++) {
                  let f = (g + R()) / N,
                    side = g % 2 ? 1 : -1,
                    bud = shoot(f),
                    ang = a2 + side * rng(0.45, 1.89) * (1.2 - 0.49 * f),
                    L = (map ? 0.39 : will ? 0.43 : 0.35) * rng(0.66, 1.31) * (compact ? 1.24 : 1);
                  blade(
                    bud,
                    dir(ang, 1, rng(-0.73, 0.94)),
                    L,
                    L * (map ? 0.47 : will ? 0.17 : 0.357),
                    mul(pl, rng(0.82, 1.19)),
                    map,
                    0.126,
                    0.79
                  );
                }
              }
            }
          }
        }
      }
      plant(type);
    }
    tree('American elm', -60.7, 31.13, 10.7, 4.47, 0x75634e, [0x679343, 0x819f3e, 0x769a38, 0x598241, 0x97a83f, 0x4a7b43]);
    tree('Red maple', -43.08, 31.16, 8.7, compact ? 4.39 : 3.37, 0x897769, [0xc44626, 0xce5c26, 0x9c351f, 0xe08720, 0xa73d29, 0xe8652f, 0xc85a26]);
    tree('Weeping willow', -56.9, 50.04, 7.89, 3.32, 0x6b563e, [0xa1ad44, 0xa8b447, 0x93a13c, 0x89a64b, 0xb5b456, 0x899a42]);

    // A staggered edge of woody shrubs below the trailing willow.
    const clumps = [
      [-58, 49, 1.12],
      [-60.8, 50.4, 1.22],
      [-60.1, 54, 1.47],
      [-55.1, 49.7, 1.07],
      [-55.5, 52.9, 0.72],
      [-54.8, 53.1, 0.92],
      [-53.7, 54.6, 1.34],
      [-52, 56.3, 1],
      [-49, 58.5, 1.12],
      [-48.5, 45.4, 0.69],
      [-47.2, 46.5, 1.13],
      [-45, 48.9, 1.47],
      [-44, 49.8, 1.12],
      [-41.2, 49.2, 0.83],
      [-43, 54, 1.09],
      [-44.1, 53.9, 1.3]
    ];
    for (let [x, z, h] of clumps) {
      let tone = choose([0x527437, 0x76913b, 0x799035, 0x97632c, 0x376a46, 0x537849, 0x8b9539]);
      for (let i = 0; i < (compact ? 5 : 9); i++) {
        let a = i * 2.4 + R() * 0.32,
          o = land(x + 0.4 * R() - 0.2, z + 0.4 * R() - 0.2, -0.08),
          e = A(o, dir(a, h * rng(0.23, 0.82), h * rng(0.65, 1.16))),
          spray = bow(o, e, dir(a, -0.12, 0.11), 0.017, 0.003, color(0x6d5032), 3, 2, 0.018);
        for (let j = 0; j < 3; j++) {
          let u = a + (j - 1) * 1.57,
            v = spray(0.51 + 0.24 * j),
            branch = bow(v, A(v, dir(u, 0.31, rng(0.07, 0.36))), dir(u, 0.014, 0.043), 0.007, 0.003, color(0x776536), 3, 2, 0.012),
            k = shade(tone, rng(0.72, 1.31));
          for (let l = 0; l < 6; l++)
            blade(
              branch(0.08 + l * 0.18),
              dir(u + (l % 2 ? 1 : -1) * rng(0.4, 1.62), 1, rng(-0.53, 1.02)),
              rng(0.14, 0.254),
              0.068,
              mul(k, rng(0.77, 1.2))
            );
        }
      }
    }

    // Ferns turn toward the path. Opposing leaflets taper at each end.
    for (let i = 0; i < (compact ? 12 : 27); i++) {
      const [xx, zz] = choose(clumps),
        x = xx + rng(-1.18, 1.18),
        z = zz + rng(-1.18, 1.18);
      if (edge(x, z) < 0.31) continue;
      let h = rng(0.54, 1.07),
        tone = choose([0x9cb943, 0x629446, 0x829f30, 0x92ab40]);
      for (let j = 0; j < (compact ? 5 : 7); j++) {
        let a = j * 2.4 + R() * 0.31,
          d = h * rng(0.41, 1.02),
          o = land(x + 0.16 * R(), z + 0.1 * R(), -0.04),
          e = A(o, dir(a, d, h * 1.01 - d * 0.78)),
          k = shade(tone, rng(0.67, 1.22)),
          stem = bow(o, e, dir(a, -0.14, 0.25 * h), 0.008, 0.002, mul(k, 0.82), 3, 6, 0.008);
        for (let l = 0; l < 11; l++) {
          let f = 0.23 + l * 0.068,
            sz = h * 0.2 * sin((0.1 + f * 0.88) * PI) ** 0.8;
          for (let side of [-1, 1])
            blade(
              stem(f + side * 0.012),
              dir(a + side * (1.6 - 0.79 * f), 1, 0.46 - 0.5 * f + R() * 0.26),
              sz,
              0.15 * sz,
              mul(k, 0.68 + 0.53 * f)
            );
        }
      }
    }

    plant('Shrubs and ferns');
    // Folded blades and taller sedges in the wetter hollows.
    for (let i = 0; i < (compact ? 430 : 1030); i++) {
      let z = rng(43.65, 59.6),
        x = px(z) + rng(-12, 12);
      if (edge(x, z) < 0.14 || (z < 44.37 && abs(x + 56) < 1.6)) continue;
      let wet = sin(x * 2.1 + z) * sin(z * 1.25 - x * 0.4) + sin(x + z * 0.6);
      let long = wet > 0.51 || R() < 0.05,
        h = (long ? rng(0.24, 0.71) : rng(0.082, 0.26)) * (0.71 + 0.31 * sat(edge(x, z))),
        tone = choose(long ? [0xb0a44d, 0x92a042, 0x7f963a, 0x90a752, 0xbfa858] : [0x7c953c, 0x798139, 0x537637, 0x69843a]),
        count = compact ? 4 : long ? 9 : 6;
      for (let n = 0; n < count; n++) {
        let a = angle(),
          d = rng(0.24, 0.99),
          q = h * rng(0.68, 1.16),
          o = A(land(x, z, -0.038), dir(a, rng(0.01, 0.107))),
          m = A(o, dir(a, d * q * 0.22, q * 0.62)),
          e = A(o, dir(a, d * q * 0.75, q * (1.19 - d * 0.63))),
          L = dir(a + 1.57, rng(0.009, 0.018)),
          k = shade(tone, rng(0.76, 1.2)),
          b = add(A(o, L), k, 0.34),
          r = add(A(o, L, -1), k, 0.53),
          j = add(A(m, L, 0.62), k, 0.97),
          s = add(A(m, L, -0.62), k, 0.89),
          u = add(e, k, 1.32);
        quad(b, r, s, j);
        tri(j, s, u);
        if (n === 1 && long) {
          let tip = A(o, dir(a, 0.13, q * 1.4));
          blade(o, sub(tip, o), hypot(...sub(tip, o)), 0.009, k);
          blade(tip, dir(a, 0.4, 1), 0.13, 0.015, shade(0xe9c482, rng(0.76, 1.08)));
        }
      }
    }

    // Fallen leaves and gravel collect at the margins of the paving.
    for (let i = 0; i < (compact ? 290 : 890); i++) {
      let z = rng(43.4, 59.6),
        x = px(z) + (R() < 0.5 ? 1 : -1) * rng(1.2, 2.65),
        fallen = i < (compact ? 200 : 550);
      if (fallen && R() < 0.31) x = px(z) + rng(-7, 7);
      if (abs(x - px(z)) > 1.62 && abs(x - px(z)) < 2.39) continue;
      let o = V(x, edge(x, z) < 0 ? 0.021 : -0.043, z),
        d = angle(),
        s = rng(0.014, 0.045);
      if (fallen)
        blade(
          o,
          dir(d, 1, 0.083),
          rng(0.061, 0.15),
          rng(0.025, 0.055),
          shade(choose([0xa86727, 0xbe4d26, 0xad8e37, 0xeaba4e, 0x904924, 0xc27023]), rng(0.68, 1.26)),
          false,
          0.082,
          0.15
        );
      else {
        let k = shade(0xd4b98e, rng(0.62, 1.2));
        tri(add(A(o, dir(d, s)), k), add(A(o, dir(d + 2, s * 0.74)), k, 0.78), add(A(o, dir(d - 2, s)), k, 1.14));
      }
    }
    plant('Sedges, meadow and fallen leaves');
  }
  return { lion, shaftX, plantings, compact };
})();
