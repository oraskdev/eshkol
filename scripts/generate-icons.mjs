import sharp from "sharp";
import {mkdir,writeFile} from "node:fs/promises";

const original="assets/kitaalef-logo-pencil.png";
const icon=await sharp(original).extract({left:359,top:8,width:706,height:706}).png().toBuffer();
const wordmark=await sharp(original).extract({left:186,top:712,width:1072,height:221}).resize({width:560}).png().toBuffer();
await mkdir("public/icons",{recursive:true});
await sharp(original).resize({width:720}).webp({quality:90}).toFile("public/icons/kitaalef.webp");
await sharp(icon).resize(150).grayscale().normalise().png().toFile("public/icons/print-mark.png");
const mark=await sharp(icon).resize(110).png().toBuffer();
await sharp({create:{width:512,height:120,channels:3,background:"white"}}).composite([{input:mark,left:2,top:5},{input:await sharp(wordmark).resize(378).png().toBuffer(),left:123,top:20}]).webp({quality:92}).toFile("public/icons/lockup.webp");
for(const size of [192,512]){
 const inset=Math.floor(size*.16),inner=size-2*inset;
 await sharp(icon).resize(size).png().toFile("public/icons/icon-"+size+".png");
 await sharp(icon).resize(inner).extend({left:inset,right:inset,top:inset,bottom:inset,background:"white"}).png().toFile("public/icons/maskable-"+size+".png");
}
await sharp(icon).resize(180).png().toFile("src/app/apple-icon.png");
await sharp(icon).resize(48).png().toFile("public/favicon.png");
// Keep existing SVG URLs as raster containers, without tracing the artwork.
const small=await sharp(icon).resize(128).png().toBuffer();
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><image width="128" height="128" href="data:image/png;base64,'+small.toString("base64")+'"/></svg>';
for(const path of ["src/app/icon.svg","public/icons/icon.svg"])await writeFile(path,svg);
const sizes=[16,32,48],entries=await Promise.all(sizes.map(s=>sharp(icon).resize(s).ensureAlpha().png().toBuffer()));
const header=Buffer.alloc(6+16*sizes.length);header.writeUInt16LE(1,2);header.writeUInt16LE(sizes.length,4);
let offset=header.length;
entries.forEach((entry,i)=>{const pos=6+16*i;header[pos]=header[pos+1]=sizes[i];header.writeUInt16LE(1,pos+4);header.writeUInt16LE(32,pos+6);header.writeUInt32LE(entry.length,pos+8);header.writeUInt32LE(offset,pos+12);offset+=entry.length;});
await writeFile("src/app/favicon.ico",Buffer.concat([header,...entries]));
