// Self-host MediaPipe on our own origin. No runtime CDN and no user photo uploads.
// Run from repository root before Vite copies public/. Replace assets only as a unit.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const folder = 'public/smile-ai/mp-0.10.21-v1';
const pkg = {
  urls: [
    'https://registry.npmjs.org/@mediapipe/tasks-vision/-/tasks-vision-0.10.21.tgz',
    'https://registry.yarnpkg.com/@mediapipe/tasks-vision/-/tasks-vision-0.10.21.tgz'
  ],
  sha: '343736570f433c0100ffc360dbe70f09cc502a5fc573f5cd95954692edc9cfde'
};
const model = {
  urls: [
    'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
    'https://mediapipe-models.storage.googleapis.com/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
  ],
  sha: '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff'
};

function hash(data) {
  return createHash('sha256').update(data).digest('hex');
}
async function fetchPinned({urls, sha}) {
  const cache = join('.cache/smile', sha);
  const old = await readFile(cache).catch(() => null);
  if (old && hash(old) === sha) return old;
  for (let n = 0; n < 3; n++) {
    try {
      const r = await fetch(urls[n % urls.length], {signal: AbortSignal.timeout(30000)});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = Buffer.from(await r.arrayBuffer());
      if (hash(data) !== sha) throw new Error('asset checksum mismatch');
      await writeFile(cache, data);
      return data;
    } catch (error) {
      if (n === 2) throw error;
    }
  }
}

await mkdir('.cache/smile', {recursive: true});
await mkdir('public/smile-ai', {recursive: true});
const [archive, task] = await Promise.all([fetchPinned(pkg), fetchPinned(model)]);
const tmp = await mkdtemp('public/smile-ai/stage-');
try {
  // Extract only the verified, fixed list of browser files. No package scripts run.
  execFileSync('tar', ['-xzf', '-', '--strip-components=1',
    'package/vision_bundle.mjs',
    'package/wasm/vision_wasm_internal.js', 'package/wasm/vision_wasm_internal.wasm',
    'package/wasm/vision_wasm_nosimd_internal.js', 'package/wasm/vision_wasm_nosimd_internal.wasm'
  ], {cwd: tmp, input: archive});
  await writeFile(join(tmp, 'face_landmarker.task'), task);
  await writeFile(join(tmp, 'NOTICE.txt'),
    'MediaPipe Tasks Vision 0.10.21 and Face Landmarker float16 v1 by Google.\n' +
    'https://github.com/google-ai-edge/mediapipe\nApache License 2.0: /smile/LICENSE.txt\n');
  await rm(folder, {recursive: true, force: true});
  await rename(tmp, folder);
  console.log('Installed verified on-device smile assets.');
} finally {
  await rm(tmp, {recursive: true, force: true});
}

// Pure JavaScript CPU fallback for browsers with no WebGL. Only ship the
// detector and the landmark weights; no identity or demographic models.
const cpuPkg = {
  urls: [
    'https://registry.npmjs.org/@vladmandic/face-api/-/face-api-1.7.15.tgz',
    'https://registry.yarnpkg.com/@vladmandic/face-api/-/face-api-1.7.15.tgz'
  ],
  sha: '0d77fffeef362ef9c0939cf6c567f3a2e8e177f114fa257a3270cbd2e509b031'
};
const cpuArchive = await fetchPinned(cpuPkg);
const cpuFolder = 'public/smile-ai/cpu-1.7.15';
await mkdir(cpuFolder, {recursive: true});
execFileSync('tar', ['-xzf','-','--strip-components=2',
  'package/dist/face-api.esm.js',
  'package/model/tiny_face_detector_model-weights_manifest.json',
  'package/model/tiny_face_detector_model.bin',
  'package/model/face_landmark_68_model-weights_manifest.json',
  'package/model/face_landmark_68_model.bin'
], {cwd:cpuFolder,input:cpuArchive});
const license = execFileSync('tar',['-xzOf','-','package/LICENSE'],{input:cpuArchive,encoding:'utf8'});
await writeFile(join(cpuFolder,'LICENSE.txt'),
  'https://github.com/vladmandic/face-api 1.7.15\n' + license +
  '\nTensorFlow.js: Apache License 2.0, see /smile/LICENSE.txt\n');
