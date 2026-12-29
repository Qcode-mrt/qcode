// Penghapus latar berjalan di latar belakang. Foto tidak keluar dari perangkat.
import * as ort from '../foto/mesin/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths = new URL('../foto/mesin/', import.meta.url).href; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error';
let siap; const mulai = () => siap ??= ort.InferenceSession.create(new URL('./u2netp.onnx', import.meta.url).href, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }).catch((e) => { siap = null; throw e; });
onmessage = async ({ data: { id, x } }) => { try { const s = await mulai(), r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, 320, 320]) }); postMessage({ id, a: r[s.outputNames[0]].data }); } catch (e) { postMessage({ id, galat: String(e?.message || e) }); } };
