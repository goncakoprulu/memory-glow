import assert from 'node:assert/strict';import tree from '../apps/private-projection/worker.js';
import upload from '../apps/guest-upload/worker.js';
function bucket(){const db=new Map();return {db,async list(){return {objects:[...db.values()]}},async put(key,bytes,opts){db.set(key,{key,body:bytes,uploaded:new Date(),customMetadata:opts.customMetadata})},async get(k){return db.get(k)},async head(k){return db.get(k)},async delete(k){db.delete(k)}}}
const a={UPLOAD_CODE:'guest-demo',BRIDGE_KEY:'private-demo',INBOX:bucket()},b={EVENT_CODE:'tree-only',ADMIN_CODE:'admin-only',SESSION_KEY:'test-signing',MEMORIES:bucket(),GUEST_INBOX_URL:'https://inbox.test/',GUEST_INBOX_KEY:'private-demo'};
let calls=0;globalThis.fetch=async (url,options)=>{assert.equal(new URL(url).origin,'https://inbox.test');calls++;return upload.fetch(new Request(url,options),a)};
let form=new FormData();form.append('photo',new Blob([new Uint8Array([255,216,255,0,255,217])],{type:'image/jpeg'}),'test.jpg');form.append('consent','yes');form.append('name','Synthetic guest');
let r=await upload.fetch(new Request('https://inbox.test/api/upload',{method:'POST',headers:{'X-Event-Code':'guest-demo'},body:form}),a);assert.equal(r.status,201);assert.equal(a.INBOX.db.size,1);
r=await tree.fetch(new Request('https://tree.test/api/photos'),b);assert.equal(r.status,401);assert.equal(calls,0);assert.equal(b.MEMORIES.db.size,0);
r=await tree.fetch(new Request('https://tree.test/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:'admin-only'})}),b);assert.equal(r.status,200);const cookie=r.headers.get('Set-Cookie').split(';')[0];
r=await tree.fetch(new Request('https://tree.test/api/photos',{headers:{cookie}}),b);assert.equal(r.status,200);const photos=(await r.json()).photos;assert.equal(photos.length,1);assert.equal(photos[0].name,'Synthetic guest');assert.equal(a.INBOX.db.size,0);assert.equal(b.MEMORIES.db.size,1);
r=await tree.fetch(new Request('https://tree.test/api/photos',{headers:{cookie}}),b);assert.equal((await r.json()).photos.length,1);
r=await upload.fetch(new Request('https://inbox.test/internal/photo/'+photos[0].id,{headers:{'X-Event-Code':'guest-demo'}}),a);assert.equal(r.status,401);
r=await tree.fetch(new Request('https://tree.test/api/photo/'+photos[0].id),b);assert.equal(r.status,401);
r=await tree.fetch(new Request('https://tree.test/api/photo/'+photos[0].id,{headers:{cookie}}),b);assert.equal(r.status,200);
console.log('Integration: guest sends, private tree persists/reads, queue empties, guest cannot view any photo, no duplicates.');
