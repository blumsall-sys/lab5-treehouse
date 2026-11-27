import {NodeIO} from '../source-assets/optimizer/node_modules/@gltf-transform/core/dist/index.modern.js';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '../source-assets/optimizer/node_modules/@gltf-transform/extensions/dist/index.modern.js';
import {reorder} from '../source-assets/optimizer/node_modules/@gltf-transform/functions/dist/functions.modern.js';
import {MeshoptEncoder,MeshoptDecoder} from '../source-assets/optimizer/node_modules/meshoptimizer/index.module.js';
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
await MeshoptEncoder.ready;await mkdir('public/assets/optimized',{recursive:true});
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const records={};
for(const [id,input]of [['host','public/assets/characters/host.glb'],['terminal','public/assets/props/terminal.glb']]){
 const doc=await io.read(input);const before=doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
 // Reorder/compress only: keep all existing geometry, skinning and animation values.
 await doc.transform(reorder({encoder:MeshoptEncoder,target:'size'}));
 doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
 const bytes=await io.writeBinary(doc),hash=createHash('sha256').update(bytes).digest('hex').slice(0,12),path=`assets/optimized/${id}-${hash}.glb`;
 await writeFile('public/'+path,bytes);records[id]={path,bytes:bytes.length,triangles:before,animations:doc.getRoot().listAnimations().map(a=>a.getName())};
 // Round-trip through the decoder to verify the required extension and clips.
 const decoded=await io.readBinary(bytes);if(decoded.getRoot().listAnimations().length!==doc.getRoot().listAnimations().length)throw Error('Lost animation');
 const after=decoded.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
 if(after!==before)throw Error('Triangle count changed');
}
const decoder=await readFile('source-assets/optimizer/node_modules/meshoptimizer/meshopt_decoder.module.js');
const decoderHash=createHash('sha256').update(decoder).digest('hex').slice(0,12),decoderPath=`assets/optimized/meshopt-decoder-${decoderHash}.mjs`;
await writeFile('public/'+decoderPath,decoder);records.decoder={path:decoderPath,bytes:decoder.length};
await copyFile('source-assets/optimizer/node_modules/meshoptimizer/LICENSE.md','public/assets/optimized/MESHOPT_LICENSE.txt');
await writeFile('source-assets/optimization/meshes.json',JSON.stringify(records,null,2));console.log(records);
