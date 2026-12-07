/**
 * xml.js — XML parse/build utilities (no DOM/React dependency).
 */

const parser = new DOMParser();

/**
 * Parse an XML string into a Document.
 * Throws an Error if the document contains a parsererror.
 * @param {string} text
 * @returns {Document}
 */
export function parseXml(text) {
  const doc = parser.parseFromString(text, 'application/xml');
  const err = doc.querySelector('parsererror');
  if (err) {
    throw new Error('Erreur de décodage XML : ' + err.textContent.trim());
  }
  return doc;
}

/**
 * Returns trimmed text content of the first matching child element, or ''.
 * @param {Element} el
 * @param {string} tag
 * @returns {string}
 */
export function childText(el, tag) {
  const child = el?.querySelector(':scope > ' + tag);
  return child ? child.textContent.trim() : '';
}

/**
 * Returns the numeric value of a child element, or null.
 * @param {Element} el
 * @param {string} tag
 * @returns {number|null}
 */
export function childNum(el, tag) {
  const text = childText(el, tag);
  if (text === '') return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}

/**
 * Returns the boolean value of a child element ('true'/'false'), or null.
 * @param {Element} el
 * @param {string} tag
 * @returns {boolean|null}
 */
export function childBool(el, tag) {
  const text = childText(el, tag);
  if (text === 'true') return true;
  if (text === 'false') return false;
  return null;
}

/**
 * Returns an array of direct child elements matching tag.
 * @param {Element} el
 * @param {string} tag
 * @returns {Element[]}
 */
export function childEls(el, tag) {
  if (!el) return [];
  return Array.from(el.querySelectorAll(':scope > ' + tag));
}

/**
 * Returns string values from a list like <wrapperTag><itemTag>…</itemTag></wrapperTag>.
 * @param {Element} el
 * @param {string} wrapperTag
 * @param {string} itemTag
 * @returns {string[]}
 */
export function childList(el, wrapperTag, itemTag) {
  const wrapper = el?.querySelector(':scope > ' + wrapperTag);
  if (!wrapper) return [];
  return childEls(wrapper, itemTag).map((e) => e.textContent.trim());
}

/* ── XML builder ── */

const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ESCAPE_MAP[c]);
}

function attrsStr(attrs) {
  if (!attrs || typeof attrs !== 'object') return '';
  return Object.entries(attrs)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => ` ${escapeXml(k)}="${escapeXml(v)}"`)
    .join('');
}

function renderChildren(children) {
  if (!children && children !== 0) return null;
  if (Array.isArray(children)) {
    const parts = children
      .flat()
      .filter((c) => c != null && c !== '' && c !== false)
      .map((c) => (typeof c === 'object' ? c : escapeXml(c)));
    return parts.length ? parts.join('') : null;
  }
  if (typeof children === 'object') return children; // already built xml() result
  return escapeXml(children);
}

/**
 * Build an XML element string.
 * - Skips null/undefined/'' children automatically.
 * - Flattens array children.
 * - Self-closes when there is no content.
 *
 * @param {string} tag
 * @param {Object|null} attrs
 * @param {...*} children
 * @returns {string}
 */
export function xml(tag, attrs, ...children) {
  const attrStr = attrsStr(attrs);
  const content = renderChildren(children.flat());
  if (content === null || content === undefined || content === '') {
    return `<${tag}${attrStr}/>`;
  }
  return `<${tag}${attrStr}>${content}</${tag}>`;
}

/* ── Dev self-check ── */
if (import.meta.env.DEV) {
  (function selfCheck() {
    const doc = parseXml('<root><name>Olivier &amp; Co</name><count>3</count></root>');
    console.assert(childText(doc.documentElement, 'name') === 'Olivier & Co', 'xml selfcheck: childText');
    console.assert(childNum(doc.documentElement, 'count') === 3, 'xml selfcheck: childNum');
    const built = xml('verger', { id: '1' }, xml('nom', null, 'L\'oliveraie <nord>'));
    console.assert(built.includes('L&apos;oliveraie'), 'xml selfcheck: escape apostrophe');
    console.assert(built.includes('&lt;nord&gt;'), 'xml selfcheck: escape angle brackets');
    console.assert(xml('empty', null).includes('/>'), 'xml selfcheck: self-close');
  })();
}
