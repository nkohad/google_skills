// Text from a Word (.docx) or plain text file, read in the browser. PDF needs a library.
const inflate = bytes => new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();

async function docx(buf) {
  // A .docx is a zip: find word/document.xml through the zip's central directory.
  const v = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
  let end = buf.byteLength - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip');
  let p = v.getUint32(end + 16, true);
  for (let n = v.getUint16(end + 10, true); n > 0; n--) {
    const len = v.getUint16(p + 28, true);
    if (dec.decode(u8.subarray(p + 46, p + 46 + len)) === 'word/document.xml') {
      const at = v.getUint32(p + 42, true), size = v.getUint32(p + 20, true);
      const start = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true);
      const raw = u8.slice(start, start + size);
      const xml = dec.decode(v.getUint16(p + 10, true) === 8 ? await inflate(raw) : raw);
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      return [...doc.getElementsByTagName('w:p')].map(par =>
        [...par.getElementsByTagName('*')].map(e => (e.nodeName === 'w:t' ? e.textContent : ['w:tab', 'w:br'].includes(e.nodeName) ? ' ' : '')).join('')).join('\n');
    }
    p += 46 + len + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  throw new Error('no document');
}

export const ACCEPT = '.docx,.txt';
export async function readFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'pdf') throw new Error('We can’t read PDFs yet. Copy the text from yours and paste it here.');
  if (!['docx', 'txt'].includes(ext)) throw new Error('Choose a Word (.docx) or text file, or paste the text.');
  if (file.size > 10e6) throw new Error('This file is over 10 MB. Choose a smaller one, or paste the text.');
  let text = '';
  try {
    text = ext === 'txt' ? await file.text() : await docx(await file.arrayBuffer());
  } catch { throw new Error('We couldn’t open this file. Try another one, or paste the text.'); }
  text = text.replace(/\r\n?/g, '\n').trim();
  if (!text) throw new Error('We found no text in this file. Paste the text instead.');
  return text;
}
