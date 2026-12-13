import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, expect, it, vi } from "vitest";
import { IMAGE_RATIOS, WATERMARK_REVISION } from "../src/lib/editorial/images";
import { GET } from "../src/app/media/editorial/[slug]/[file]/route";

vi.mock("node:child_process", async (importOriginal) => {
  const api = await importOriginal<typeof import("node:child_process")>();
  return { ...api, spawn: vi.fn(api.spawn) };
});

const fixtures = vi.hoisted(() => ({
  image: vi.fn(), published: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ prisma: {
  publication: {findFirst: fixtures.published}, editorialImage: {findUnique: fixtures.image},
} }));

const slug = "image-size-test";
function setup() {
  const dir = mkdtempSync(path.join(tmpdir(), "editorial-variant-"));
  vi.stubEnv("STORAGE_DIR", dir);
  fixtures.published.mockResolvedValue({category:"elementary"});
  fixtures.image.mockResolvedValue(null);
  return path.join(dir,"editorial-crops",slug);
}
afterEach(() => {
  const root = process.env.STORAGE_DIR;
  if (root?.startsWith(path.join(tmpdir(),"editorial-variant-"))) rmSync(root,{recursive:true,force:true});
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
function request(ratio:string,version="") {
  const file=ratio+".webp";
  return GET(new Request("https://kitaalef.com/media/editorial/"+slug+"/"+file+"?v="+version),
    {params:Promise.resolve({slug,file})});
}
function render(...args:string[]) {
  return execFileSync(process.execPath,["scripts/editorial/render-image.mjs",...args],{encoding:"utf8"});
}

it("serves simultaneous cover requests with a single render and leaves other sizes unwritten",async()=>{
  const dir=setup();
  vi.mocked(spawn).mockClear();
  const replies=await Promise.all(Array.from({length:5},()=>request("card")));
  expect(replies.map(r=>r.status)).toEqual([200,200,200,200,200]);
  expect(readdirSync(dir)).toEqual(["card-c2.webp"]);
  const bytes=readFileSync(path.join(dir,"card-c2.webp"));
  expect(await sharp(bytes).metadata()).toMatchObject({width:640,height:360,format:"webp"});
  await request("card");
  expect(spawn).toHaveBeenCalledTimes(1);
  render("cover",slug,"elementary");
  expect(readFileSync(path.join(dir,"card-c2.webp")).equals(bytes)).toBe(true);
  expect(readdirSync(dir)).toHaveLength(4);
});

it("matches all watermarked publisher outputs while restoring only requested crops",async()=>{
  const dir=setup();
  const image=JSON.parse(render("master","public/editorial/elementary.webp","magazine",slug));
  fixtures.image.mockResolvedValue(image);
  const tag=image.version+"-"+WATERMARK_REVISION;
  const originals=Object.keys(IMAGE_RATIOS).map(ratio=>{
    const name=ratio+"-"+tag+".webp";
    return {ratio,name,bytes:readFileSync(path.join(dir,name))};
  });
  expect(originals).toHaveLength(4);
  rmSync(dir,{recursive:true});
  for(const [i,{ratio,name,bytes}] of originals.entries()){
    const response=await request(ratio,tag);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("immutable");
    expect(Buffer.from(await response.arrayBuffer()).equals(bytes)).toBe(true);
    expect(readdirSync(dir)).toContain(name);
    expect(readdirSync(dir)).toHaveLength(i+1);
  }
  fixtures.published.mockResolvedValue(null);
  expect((await request("card",tag)).status).toBe(404);
},15000);
