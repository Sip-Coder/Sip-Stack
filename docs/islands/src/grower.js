// Worker: grows whole islands off the main thread, so that sliders and the camera never stutter.
import { collars, grow, Ground, relief, shoreline } from './island.js';
import { scatter, standing } from './scatter.js';

/** Everything that follows from the lie of the land: shading, shoreline and what grows and stands on it. */
function dress({ params, height, cover }) {
  const slope = relief(height), shore = shoreline(height, params.sea);
  const items = scatter(new Ground({ height, cover, shore, sea: params.sea }), params);
  return { params, height, cover, slope, shore, stones: collars(standing(items, params.sea)), items };
}

/** One finished island: arrays for the textures and the list of everything on it. A step of 2 gives a quick draft. */
export const growIsland = (params, step = 1) => dress({ params, ...grow(params, step) });

const JOBS = {
  grow: ({ params, step }) => growIsland(params, step),
  dress,
  shore: ({ height, sea }) => ({ shore: shoreline(height, sea) }),
};

export const work = (job, data) => JOBS[job](data);

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = ({ data: { id, job, data } }) => {
    const result = work(job, data);
    self.postMessage({ id, result }, Object.values(result).filter(ArrayBuffer.isView).map(array => array.buffer));
  };
}
