// All inference runs in this browser. The only assets requested are versioned files
// on this site's origin. Keep the source and intermediate canvases off the DOM.
import {portrait,enamel as polishEnamel} from './finish.js?v=4';
const base = '/smile-ai/mp-0.10.21-v1';
const innerLip = [78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95];
const needSmile = 'לא רואים את השיניים בבירור. נסו סלפי מקרוב, עם חיוך פתוח ובאור טבעי.';
const needFace = 'לא זיהינו פנים. נסו סלפי ברור מול המצלמה, בלי מסננים.';
let loading;
async function loadDetector() {
  const {FilesetResolver, FaceLandmarker} = await import(base + '/vision_bundle.mjs');
  const files = await FilesetResolver.forVisionTasks(base + '/wasm');
  return FaceLandmarker.createFromOptions(files, {
    baseOptions: {modelAssetPath: base + '/face_landmarker.task', delegate: 'CPU'},
    runningMode: 'IMAGE', numFaces: 2, outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: false
  });
}

function smooth(lo, hi, v) {
  const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
}
function quantile(hist, n) {
  for (let i = 0; i < 256; i++) if ((n -= hist[i]) <= 0) return i;
  return 255;
}
function mouth(canvas, face) {
  const points=face.dense?innerLip.map(i=>face.points[i]):face.points.slice(60,68);
  const quarter = points.length / 4;
  const [x0,y0] = points[0], [x1,y1] = points[2*quarter];
  const span = Math.hypot(x1-x0, y1-y0);
  const opening = Math.abs((points[3*quarter][1]-points[quarter][1])*(x1-x0) -
    (points[3*quarter][0]-points[quarter][0])*(y1-y0)) / span;
  if (!(span >= 40 && opening >= Math.max(4, span * .063))) throw new Error(needSmile);
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x = Math.floor(Math.min(...xs)), y = Math.floor(Math.min(...ys));
  const w = Math.ceil(Math.max(...xs)) - x, h = Math.ceil(Math.max(...ys)) - y;
  if (x < 0 || y < 0 || x+w > canvas.width || y+h > canvas.height) throw new Error(needSmile);
  const shape = document.createElement('canvas');
  shape.width = w; shape.height = h;
  const ctx = shape.getContext('2d', {willReadFrequently: true});
  ctx.beginPath();
  points.forEach(([a,b]) => ctx.lineTo(a-x,b-y));
  ctx.closePath();
  ctx.fill();
  const mask = ctx.getImageData(0,0,w,h).data;
  shape.width = shape.height = 0;
  return tint(canvas,x,y,w,h,mask,span,false,face);
}
export function fromSelection(canvas,[x,y,w,h],brush){
  const mask=brush.getImageData(x,y,w,h).data;
  return tint(canvas,x,y,w,h,mask,w*.45,true);
}
function tint(canvas,x,y,w,h,mask,span,manual,face=null){
  const area = canvas.getContext('2d').getImageData(x,y,w,h);
  const rgb = area.data, weights = new Float32Array(w*h), hist = new Uint32Array(256);
  let total = 0;
  // Estimate exposure from this smile rather than applying global skin/colour thresholds.
  for (let k=0; k<rgb.length; k+=4) {
    if (mask[k+3] < 128) continue;
    hist[Math.round(.213*rgb[k] + .715*rgb[k+1] + .072*rgb[k+2])]++;
    total++;
  }
  const peak = quantile(hist, total*.85);
  if (!total || peak < (manual?45:84)) throw new Error(needSmile);
  // A warm lamp adds red AND yellow to enamel. Use the bright core of the smile
  // as a local white reference so red lips remain separate even in amber light.
  const warmBins = new Uint32Array(256);
  let samples = 0;
  for (let k=0; k<rgb.length; k+=4) {
    const r=rgb[k], g=rgb[k+1], b=rgb[k+2];
    const y=.213*r+.715*g+.072*b;
    if(mask[k+3]<180 || y<peak*.95 || (r-g)>.52*y) continue;
    warmBins[Math.min(255,Math.max(0,Math.round(255*(r-b)/y)))]++;
    samples++;
  }
  const warmth = samples ? smooth(.12,.55,quantile(warmBins,.5*samples)/255) : 0;
  let enamel = 0;
  for (let k=0; k<rgb.length; k+=4) {
    if (!mask[k+3]) continue;
    const r = rgb[k], g = rgb[k+1], b = rgb[k+2];
    const light = .213*r + .715*g + .072*b;
    // Suppress gingiva, tongue, lip spill, specular pinpoints and deep shadows.
    const bright = smooth(Math.max(46,peak*.32),peak*.72,light);
    const scaled = Math.max(light,1);
    const redExcess = ((r-g)-.84*Math.max(0,g-b))/scaled;
    const tissue = smooth(.067+.134*warmth,.245+.18*warmth,redExcess);
    const deep = smooth(.24+.40*warmth,.415+.40*warmth,(r-g)/scaled);
    const chroma = smooth(.43+.76*warmth,.7+.75*warmth,(Math.max(r,g,b)-Math.min(r,g,b))/scaled);
    const weight = mask[k+3]/255 * bright * (1-tissue*(manual ? .85 : 1)) * (1-deep) * (1-chroma);
    weights[k/4] = weight;
    enamel += weight;
  }
  if (enamel < (manual?Math.max(18,.15*total):Math.max(55, .016*span*span, .16*total))) throw new Error(needSmile);
  // Feather only inwards; zero-weight pixels always keep the original colour.
  const alpha = weights.slice();
  const radius = Math.max(1, Math.round(span * .008));
  for (let j=0; j<w*h; j++) {
    if (!weights[j]) continue;
    let sum = 0;
    for (let dy=-radius; dy<=radius; dy++) {
      for (let dx=-radius; dx<=radius; dx++) {
        if (j%w+dx >= 0 && j%w+dx < w) sum += weights[j+dy*w+dx] || 0;
      }
    }
    alpha[j] *= .4 + .6*sum/((2*radius+1)**2);
  }
  const result = new ImageData(w,h);
  let softened;
  return {
    manual,face:!!face,
    render(ctx, level=2, polish=false) {
      const gain = [0,.39,.70,.95][level] ?? .74;
      result.data.set(rgb);
      for (let j=0; j<alpha.length; j++) {
        if (!alpha[j]) continue;
        const k = j*4, t = alpha[j] * gain;
        const light = .213*rgb[k] + .715*rgb[k+1] + .072*rgb[k+2];
        // Retain natural shading and texture. Preserve a small warm bias in the whites.
        const lift = Math.min(51, Math.max(0, 251-light)*.55);
        const neutral = .91 * t;
        result.data[k]   += t*lift + neutral*(light+3-rgb[k]);
        result.data[k+1] += t*lift + neutral*(light-rgb[k+1]);
        result.data[k+2] += t*lift + neutral*(light-4-rgb[k+2]);
      }
      ctx.drawImage(canvas,0,0);
      if(polish){
        if(face){
          if(softened===undefined)softened=portrait(canvas,face);
          if(softened)ctx.putImageData(softened.pixels,softened.x,softened.y);
        }
        polishEnamel(result.data,alpha,w,h,span,peak+(251-peak)*gain*.55);
      }
      ctx.putImageData(result,x,y);
    }
  };
}

// CPU-only mode. No identity recognition, WebGL, CDN or camera access.
const cpuBase = '/smile-ai/cpu-1.7.15';
let cpuReady;
async function loadCpu() {
  const f = await import(cpuBase + '/face-api.esm.js');
  if (!await f.tf.setBackend('cpu')) throw new Error('CPU unavailable');
  await f.tf.ready();
  await Promise.all([f.nets.tinyFaceDetector.loadFromUri(cpuBase),f.nets.faceLandmark68Net.loadFromUri(cpuBase)]);
  return f;
}
async function cpuDetect(canvas) {
  try {
    const f = await (cpuReady ??= loadCpu());
    const opts = new f.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:.42});
    const list = await f.detectAllFaces(canvas,opts).withFaceLandmarks();
    return list.map(entry=>({dense:false,points:entry.landmarks.positions.map(p=>[p.x,p.y])}));
  } catch(e) {
    cpuReady=undefined;
    throw e;
  }
}

let preferCpu;
async function locate(canvas) {
  if (preferCpu === undefined) {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    preferCpu = !gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  if (!preferCpu) {
    try {
      loading ??= loadDetector();
      const detector = await loading;
      const faces = detector.detect(canvas).faceLandmarks;
      return faces.map(face=>({dense:true,points:face.map(p=>[p.x*canvas.width,p.y*canvas.height])}));
    } catch {
      loading = undefined;
      preferCpu = true;
    }
  }
  return cpuDetect(canvas);
}

export async function analyze(canvas) {
  let faces;
  try {
    faces = await locate(canvas);
  } catch {
    throw Object.assign(new Error('הזיהוי האוטומטי לא זמין. אפשר להמשיך בסימון ידני.'),{guide:true});
  }
  if (!faces?.length) throw new Error(needFace);
  if (faces.length > 1) throw new Error('זיהינו כמה אנשים. בחרו סלפי שבו רק אתם מופיעים.');
  try{return mouth(canvas,faces[0]);}
  catch(error){
    if(error.message!==needSmile)throw error;
    throw Object.assign(new Error('לא זיהינו את השיניים בבירור. אפשר לסמן אותן על התמונה.'),{guide:true});
  }
}
