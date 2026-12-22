import assert from 'node:assert/strict';
import worker from '../apps/private-projection/worker.js';
const db=new Map();
const env={EVENT_CODE:'guest-only-example',ADMIN_CODE:'admin-only-example',SESSION_KEY:'unit-test-signing-key',MEMORIES:{
async list(){return {objects:[...db.values()]};},
async put(key,bytes,opts){db.set(key,{key,body:bytes,uploaded:new Date(),customMetadata:opts.customMetadata})},
async get(k){return db.get(k)},async head(k){return db.get(k)},async delete(k){db.delete(k)}
}};
let cookie='';const call=(p,opts={})=>worker.fetch(new Request('https://tree.test'+p,{...opts,headers:{...(cookie?{cookie}:{}),...(opts.headers||{})}}),env);
const post=(code)=>call('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})});
let r=await call('/');assert.equal(r.status,200);let html=await r.text();assert.match(html,/Ağaca fotoğraf ekle/);assert.match(html,/id="ornaments"/);assert(!html.includes("2026'nın en güzel hatıraları"));
r=await call('/api/photos');assert.equal(r.status,401);
r=await post('wrong');assert.equal(r.status,401);
r=await post(env.EVENT_CODE);assert.equal(r.status,200);assert.equal((await r.json()).role,'admin');cookie=r.headers.get('set-cookie').split(';')[0];assert.match(r.headers.get('set-cookie'),/HttpOnly/);
r=await call('/api/session');assert.equal((await r.json()).role,'admin');
let form=new FormData();form.append('photo',new Blob([new Uint8Array([255,216,255,224,255,217])],{type:'image/jpeg'}),'test.jpg');form.append('name','Test');form.append('caption','Noel hatırası');form.append('consent','yes');
r=await call('/api/photos',{method:'POST',body:form});assert.equal(r.status,201);let {id,removal}=await r.json();
r=await call('/api/photos');const photos=(await r.json()).photos;assert.equal(photos.length,1);assert.equal(photos[0].caption,'Noel hatırası');assert.equal(photos[0].id,id);assert.equal(photos[0].removeHash,undefined);
r=await call('/api/photo/'+id);assert.equal(r.headers.get('content-type'),'image/jpeg');assert.deepEqual([...new Uint8Array(await r.arrayBuffer())],[255,216,255,224,255,217]);
const savedCookie=cookie;cookie='';r=await call('/api/photos/'+id,{method:'DELETE'});assert.equal(r.status,401);assert.equal(db.size,1);cookie=savedCookie;r=await call('/api/photos/'+id,{method:'DELETE',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(r.status,200);assert.equal(db.size,0);
r=await call('/api/photo/'+id);assert.equal(r.status,404);
r=await post(env.ADMIN_CODE);assert.equal((await r.json()).role,'admin');
console.log('Passed: page, access gate, projection login, upload, list, private image, deletion authorization, delete, admin login.');
