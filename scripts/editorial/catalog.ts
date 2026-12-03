import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { categories, type Category } from "../../src/lib/editorial/categories";
import { findResource } from "../../src/lib/learning/catalog";

export function upcomingRows() {
  return readFileSync("content/magazine/upcoming.tsv", "utf8")
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const [category, article] = line.split("\t");
      if (!Object.hasOwn(categories, category) || !article)
        throw new Error("Invalid upcoming guide category");
      return { category, article, slug: article.split("|")[0] };
    });
}
export function readCatalog(includeUpcoming = false) {
  const queue = includeUpcoming ? upcomingRows() : [];
  const rows = [],
    slugs = new Set<string>(),
    titles = new Set<string>(),
    paragraphs = new Set<string>();
  for (const category of Object.keys(categories) as Category[]) {
    const [, target, resource] = categories[category];
    if (!findResource(resource))
      throw new Error("Missing learning resource: " + resource);
    const workshops = new Map(
      readFileSync("content/magazine/workshops/" + category + ".txt", "utf8")
        .trim()
        .split(/\r?\n/)
        .map((line) => {
          const [slug, text] = line.split("|");
          if (!slug || !text || text.split(/\s+/).length < 15)
            throw Error("Incomplete workshop " + slug);
          return [slug, text] as const;
        }),
    );
    const lines = readFileSync("content/magazine/" + category + ".txt", "utf8")
      .trim()
      .split(/\r?\n/);
    if (lines.length !== target)
      throw new Error(
        category + " expected " + target + " found " + lines.length,
      );
    if (
      workshops.size !== target ||
      lines.some((line) => !workshops.has(line.split("|")[0]))
    )
      throw Error("Workshop coverage failed for " + category);
    lines.push(
      ...queue
        .filter((row) => row.category === category)
        .map((row) => row.article),
    );
    for (const line of lines) {
      const fields = line.split("|").map((x) => x.trim());
      const [slug, title, intro, method, example, check] = fields;
      if (
        fields.length !== 6 ||
        !/^[a-z0-9-]+$/.test(slug) ||
        slugs.has(slug) ||
        titles.has(title) ||
        !title ||
        !/[א-ת]/.test(title)
      )
        throw new Error("Invalid guide " + slug);
      const body = [intro, method, example, check];
      if (
        body.some(
          (p) =>
            !/[א-ת]/.test(p) || p.split(/\s+/).length < 6 || paragraphs.has(p),
        ) ||
        body.join(" ").split(/\s+/).length < 42
      )
        throw new Error("Editorial check failed " + slug);
      slugs.add(slug);
      titles.add(title);
      body.forEach((p) => paragraphs.add(p));
      const sections = [
        { heading: "איך מתחילים", text: method },
        { heading: "דוגמה", text: example },
        { heading: "בדיקה והמשך", text: check },
      ];
      const workshop = workshops.get(slug);
      if (workshop) sections.push({ heading: "נסו בעצמכם", text: workshop });
      rows.push({
        slug,
        channel: "magazine",
        category,
        title,
        intro,
        sections,
        resource,
        origin: "KitaAlef",
        evidence: [],
        version: createHash("sha256")
          .update(line + "|" + (workshop ?? ""))
          .digest("hex")
          .slice(0, 16),
      });
    }
  }
  return rows;
}
