const MAX_CAPSULE_IMAGE_BYTES=250*1024;
const signatures={
  'image/jpeg':buffer=>buffer.length>=3&&buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff,
  'image/png':buffer=>buffer.length>=8&&buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),
  'image/webp':buffer=>buffer.length>=12&&buffer.toString('ascii',0,4)==='RIFF'&&buffer.toString('ascii',8,12)==='WEBP'
};

function parseCapsuleImage(value){
  if(value==null||value==='')return null;
  if(typeof value!=='string')return false;
  const match=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if(!match)return false;
  const bytes=Buffer.from(match[2],'base64'),signature=signatures[match[1]];
  if(!bytes.length||bytes.length>MAX_CAPSULE_IMAGE_BYTES||bytes.toString('base64')!==match[2]||!signature(bytes))return false;
  return{buffer:bytes,mime:match[1]};
}

function imageDataUrl(image,mime){
  if(!image)return null;
  const buffer=Buffer.isBuffer(image)?image:Buffer.from(image);
  return`data:${mime||'image/jpeg'};base64,${buffer.toString('base64')}`;
}

module.exports={MAX_CAPSULE_IMAGE_BYTES,parseCapsuleImage,imageDataUrl};
