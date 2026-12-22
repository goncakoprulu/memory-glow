import assert from 'node:assert/strict';import worker from '../apps/guest-upload/worker.js';
const db=new Map(),env={UPLOAD_CODE:'demo-code',BRIDGE_KEY:'demo-key',INBOX:{async list(){return {objects:[...db.values()]}},async put(key,bytes,opts){db.set(key,{key,body:bytes,customMetadata:opts.customMetadata})},async get(key){return db.get(key)},async delete(key){db.delete(key)}}};const call=(p,opt={})=>worker.fetch(new Request('https://upload.test'+p,opt),env);
const f=()=>{let f=new FormData();f.append('photo',new Blob([new Uint8Array([255,216,255,0,255,217])],{type:'image/jpeg'}),'test.jpg');f.append('consent','yes');return f};
let r=await call('/');assert.equal(r.status,200);assert(!((await r.text()).includes('demo-key')));
r=await call('/api/upload',{method:'POST',body:f()});assert.equal(r.status,401);
r=await call('/api/upload',{method:'POST',headers:{'X-Event-Code':env.UPLOAD_CODE},body:f()});assert.equal(r.status,201);assert.deepEqual(await r.json(),{ok:true});assert.equal(db.size,1);
const id=[...db.keys()][0].slice(6,-4);
for(const p of ['/internal/inbox','/internal/photo/'+id]){r=await call(p);assert.equal(r.status,401);r=await call(p,{headers:{'X-Event-Code':env.UPLOAD_CODE}});assert.equal(r.status,401)}
r=await call('/internal/photo/'+id,{method:'DELETE'});assert.equal(r.status,401);assert.equal(db.size,1);
r=await call('/api/photos');assert.equal(r.status,404);
const auth={'X-MemoryGlow-Inbox-Key':env.BRIDGE_KEY};r=await call('/internal/inbox',{headers:auth});assert.equal(r.status,200);assert.equal((await r.json()).photos[0].id,id);
r=await call('/internal/photo/'+id,{headers:auth});assert.equal(r.status,200);assert.equal((await r.arrayBuffer()).byteLength,6);
r=await call('/internal/photo/'+id,{method:'DELETE',headers:auth});assert.equal(r.status,200);assert.equal(db.size,0);console.log('11+ checks: upload authorization, isolated write-only visitor access, internal read and deletion.')
