import html from "next/dist/compiled/node-html-parser/index.js";

const automatic = '<meta name="robots" content="noindex"/>';
const required = '<meta name="robots" content="noindex, nofollow"/>';

export function mergeDesignSystemRobots(markup) {
  const tags = html.parse(markup).querySelectorAll("meta")
    .filter(tag => tag.getAttribute("name")?.trim().toLowerCase() === "robots");
  const raw = tags.map(tag => markup.slice(...tag.range));
  if (raw.length === 1 && raw[0] === required) return markup;
  if (raw.length !== 2 || !raw.includes(automatic) || !raw.includes(required)) {
    throw new Error("Missing or unexpected robots metadata in generated 404 HTML");
  }

  // Remove only Next.js's extra 404 tag, preserving the rest of the document byte for byte.
  const [start, end] = tags[raw.indexOf(automatic)].range;
  return markup.slice(0, start) + markup.slice(end);
}
