const test=require('node:test'),assert=require('node:assert'),{MAX_CAPSULE_IMAGE_BYTES,parseCapsuleImage}=require('../src/capsule-image');
const jpeg=Buffer.from([0xff,0xd8,0xff,0x01,0x02]),data=buffer=>'data:image/jpeg;base64,'+buffer.toString('base64');

test('capsule photo input accepts matching image data and enforces the byte cap',()=>{
  const parsed=parseCapsuleImage(data(jpeg));
  assert.equal(parsed.mime,'image/jpeg');assert.deepEqual(parsed.buffer,jpeg);
  assert.equal(parseCapsuleImage(data(Buffer.alloc(MAX_CAPSULE_IMAGE_BYTES+1,0xff))),false);
});
test('capsule photo input rejects malformed, mismatched and unsupported data',()=>{
  assert.equal(parseCapsuleImage('data:image/svg+xml;base64,PHN2Zz4='),false);
  assert.equal(parseCapsuleImage('data:image/png;base64,'+jpeg.toString('base64')),false);
  assert.equal(parseCapsuleImage('data:image/jpeg;base64,not-base64!'),false);
  assert.equal(parseCapsuleImage(null),null);
});
