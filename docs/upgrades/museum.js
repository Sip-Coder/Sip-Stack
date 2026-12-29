import * as T from 'three';

// Label the original pattern pieces once, in their unposed coordinates.
// The visitor renderer reuses one draw for the entire body including props.
function tailor(mesh,{V, N, groups, man, spec}) {
  const rest = Float32Array.from(V,x => .01*x);
  const surface = new Float32Array(V.length/3);
  for (const g of groups) {
    const n = g.name;
    const kind = /Hair/.test(n) ? 3 : /Spectacles/.test(n) ? 5 :
      /Hand|Portrait|Neck|Forearm/.test(n) ? 0 : /Folded guide/.test(n) ? 9 :
      /bag|backpack|belt/.test(n) || g.shoe ? 2 : /Cuff/.test(n) ? 12 :
      /Sleeve/.test(n) ? 11 : /coat|sweater|jacket/.test(n) ? 13 : 1;
    surface.fill(kind,g.from/3,g.to/3);
    if (kind >= 11) {
      for (let i=g.from; i<g.to; i+=3) {
        // Map shoulder embroidery at the same distance below the seam.
        rest[i+1] -= man ? .06 : 0;
        if (kind!==12) {
          // Gather the sleeve into the armhole and ease the hem over the belt.
          const u = rest[i+1], sleeve = kind===11;
          const d = (u - (sleeve ? 1.257 : 1.063))/.058;
          const fold = .0036*Math.exp(-d*d)*Math.sin(d*7 + rest[i]*40);
          for (let k=0;k<3;k++) V[i+k] += 100*fold*N[i+k];
        }
      }
    }
  }
  mesh.geometry.setAttribute('labRest',new T.BufferAttribute(rest,3));
  mesh.geometry.setAttribute('astraSurface',new T.BufferAttribute(surface,1));
  mesh.material.userData.cut = spec.style;
}

export function museumStudy(mesh) {
  const spec = mesh.userData.wardrobe;
  delete mesh.userData.wardrobe;
  const {reader,id,style} = spec;
  let prepared = false;
  spec.studioPose = (m,t,walk,cycle,action) => {
    if (!prepared) {
      tailor(mesh,m);
      prepared = true;
    }
    const look = action.studyArt, side = reader || !(style%2) ? 1 : -1;
    const stride = Math.PI*2*cycle;
    const scan = Math.tanh(2.65*Math.sin(1.67*t+id*.7));
    const focus = side*look*(reader ? .10 : .21);
    // A glance leads the torso, which takes part of the neck turn. Readers
    // lift the guide as a single unit with the digits, wrist and elbow.
    return {
      shoulder:focus + .047*walk*Math.cos(stride-.8),
      bank:.038*side*look + .022*walk*Math.sin(stride-.3),
      turn:(reader ? .037 : .105)*scan - .81*focus,
      nod:look*(reader ? -.096+.024*scan : .09*Math.sin(t*1.55))-.021*walk*Math.sin(2*stride),
      tilt:side*.041*scan-.02*walk*Math.sin(stride),
      carry:reader ? .16*look-.073*walk : 0,
      elbow:-.146-.017*(id%5)-.069*walk*Math.cos(stride-.77),
      swing:.064*walk*Math.cos(stride-.6)
    };
  };
  mesh.userData.animate(0);
}
