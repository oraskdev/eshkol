import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

export async function printActivity(context, lab) {
  const print = await context.newPage();
  try {
    const html = await lab.evaluate(el => {
      const copy = el.cloneNode(true);
      copy.querySelectorAll("input").forEach((input,i) => input.toggleAttribute("checked", el.querySelectorAll("input")[i].checked));
      return '<html dir="'+getComputedStyle(el).direction+'"><head>' +
        Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l => '<link rel="stylesheet" href="'+l.href+'">').join("") +
        '</head><body>'+copy.outerHTML+'</body></html>';
    });
    await print.setContent(html);
    await print.evaluate(() => document.fonts.ready);
    const pdf = await print.pdf({format:"A4",printBackground:true});
    const text = execFileSync("pdftotext", ["-", "-"], {input:pdf,encoding:"utf8"});
    assert.equal(text.split("\f").filter(x=>x.trim()).length, 1);
    return text;
  } finally { await print.close(); }
}

// Only the isolated browser suite may seed a fixture. Never edit a prior publication.
export async function withNewsFixture(browser, base, db, slug, check) {
  assert.ok(["localhost","127.0.0.1"].includes(new URL(base).hostname));
  const notices = JSON.parse(readFileSync("content/news/education-notices.json","utf8"));
  const {title,intro,sections,resource,url,announcedAt} = notices.find(x=>x.slug===slug);
  await db.publication.create({data:{
    slug,title,intro,sections,resource,publishedAt:new Date(),status:"PUBLISHED",
    origin:"test",category:"education",channel:"news",version:"1",
    evidence:[{url,published:announcedAt,retrieved:announcedAt}]
  }});
  try { await check(browser, base); }
  finally { await db.publication.delete({where:{slug}}); }
}
