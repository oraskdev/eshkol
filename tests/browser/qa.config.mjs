import path from "node:path";
export default { resolve: {alias:{"@":path.resolve("src")}},test:{include:["tests/news-search.test.ts","tests/browser/catalog-time.test.mjs"],fileParallelism:false} };
