import {mkdir,copyFile} from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd();
await mkdir(path.join(root,'public/document-tools/core'),{recursive:true});
await mkdir(path.join(root,'public/document-tools/languages'),{recursive:true});
await copyFile(path.join(root,'node_modules/pdfjs-dist/build/pdf.worker.min.mjs'),path.join(root,'public/document-tools/pdf.worker.min.mjs'));
await copyFile(path.join(root,'node_modules/tesseract.js/dist/worker.min.js'),path.join(root,'public/document-tools/worker.min.js'));
for(const name of ['tesseract-core-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js'])await copyFile(path.join(root,'node_modules/tesseract.js-core',name),path.join(root,'public/document-tools/core',name));
for(const language of ['eng','ben'])await copyFile(path.join(root,`node_modules/@tesseract.js-data/${language}/4.0.0/${language}.traineddata.gz`),path.join(root,`public/document-tools/languages/${language}.traineddata.gz`));
console.log('Document workers and language assets prepared.');

for(const [source,target] of [['pdfjs-dist/LICENSE','LICENSE-PDFJS.txt'],['tesseract.js/LICENSE.md','LICENSE-TESSERACT-JS.txt'],['tesseract.js-core/LICENSE','LICENSE-TESSERACT-CORE.txt']])await copyFile(path.join(root,'node_modules',source),path.join(root,'public/document-tools',target));
