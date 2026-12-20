"use strict";

// Use the bundled CommonMark parser so strict migration handles escaped links, nested
// containers, comments, code spans and reference definitions consistently. Headless
// navigation continues to use the historical relationship extractor.
const MarkdownIt = require("./vendor/markdown-it.cjs");
const markdown = MarkdownIt("commonmark", { html: true });

function obsidianLink(state, silent) {
  if (state.src.slice(state.pos, state.pos + 2) !== "[[") return false;
  const match = /^\[\[([^\[\]\r\n]+)\]\]/.exec(state.src.slice(state.pos));
  if (!match) return false;
  if (!silent) state.push("obsidian_link", "", 0).content = match[1].split(/\\*\|/, 1)[0].trim();
  state.pos += match[0].length;
  return true;
}

function obsidianComment(state, silent) {
  if (state.src.slice(state.pos, state.pos + 2) !== "%%") return false;
  const end = state.src.indexOf("%%", state.pos + 2);
  if (end < 0) return false;
  if (!silent) state.push("obsidian_comment", "", 0);
  state.pos = end + 2;
  return true;
}

function obsidianCommentBlock(state, startLine, endLine, silent) {
  const start = state.bMarks[startLine] + state.tShift[startLine];
  if (state.sCount[startLine] - state.blkIndent >= 4 || state.src.slice(start, start + 2) !== "%%") return false;
  const end = state.src.indexOf("%%", start + 2);
  if (end < 0 || end >= state.eMarks[endLine - 1]) return false;
  let lastLine = startLine;
  while (lastLine < endLine && state.eMarks[lastLine] < end + 2) lastLine++;
  // Same-line comments are inline syntax; preserve any surrounding text.
  if (lastLine === startLine || lastLine >= endLine) return false;
  if (silent) return true;
  state.line = lastLine + 1;
  const remainder = state.src.slice(end + 2, state.eMarks[lastLine]);
  if (remainder.trim()) {
    const token = state.push("inline", "", 0);
    token.content = remainder;
    token.children = [];
    token.map = [lastLine, lastLine + 1];
  }
  return true;
}

markdown.inline.ruler.before("text", "obsidian_comment", obsidianComment);
markdown.inline.ruler.before("link", "obsidian_link", obsidianLink);
markdown.block.ruler.before("fence", "obsidian_comment", obsidianCommentBlock, { alt: ["paragraph", "reference", "blockquote", "list"] });

function collectTokens(tokens, result) {
  for (const token of tokens) {
    if (token.type === "link_open") result.markdown.push(token.attrGet("href"));
    if (token.type === "image") result.markdown.push(token.attrGet("src"));
    if (token.type === "obsidian_link") result.obsidian.push(token.content);
    if (token.children) collectTokens(token.children, result);
  }
}

function propertyLinks(raw) {
  // Obsidian property values may contain quoted links and section fragments.
  // Strip YAML comments outside quoted values; keep the authored scalar values.
  const text = raw.replace(/(?:^|[:[,{]|^[ \t]*-)[ \t]*("(?:\\[\s\S]|[^"\\])*"|'(?:''|[^'])*')|(?:^|[ \t])#[^\r\n]*/gm,
    (match, quoted) => quoted ? match : "");
  const result = { markdown: [], obsidian: [] };
  // YAML quoting is independent of CommonMark, so scan wikilinks as property values.
  for (const match of text.matchAll(/\[\[([^\[\]\r\n]+)\]\]/g)) {
    result.obsidian.push(match[1].split(/\\*\|/, 1)[0].trim());
  }
  return result;
}

function retiredLinkCandidates({ raw, body, archivedPlan = false }) {
  const result = propertyLinks(raw);
  if (archivedPlan) return result;
  const env = {};
  collectTokens(markdown.parse(body, env), result);
  for (const reference of Object.values(env.references || {})) result.markdown.push(reference.href);
  return result;
}

module.exports = { retiredLinkCandidates };
