import * as pdfjsLib from 'pdfjs-dist/build/pdf.mjs';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export async function extractPdfText(file, onProgress) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map(item => item.str).join(' ');
    fullText += `\n\n[Page ${i}]\n${pageText}`;
    if (onProgress) onProgress(i / pdf.numPages);
  }

  return sanitizeForPostgres(fullText).trim();
}

// Postgres TEXT refuse les null bytes et certains codets. On nettoie :
// - \u0000 (null byte) : interdit en TEXT
// - surrogates orphelins \uD800-\uDFFF
// - autres codes de contrôle exotiques non imprimables (hors \n \r \t)
export function sanitizeForPostgres(str) {
  if (!str) return '';
  return str
    .replace(/\u0000/g, '')
    .replace(/[\uD800-\uDFFF]/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
}

export function truncateForContext(text, maxChars = 30000) {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars) + '\n\n[... document tronqué ...]';
}
