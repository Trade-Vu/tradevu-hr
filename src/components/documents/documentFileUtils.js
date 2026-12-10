const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|bmp|svg)(\?.*)?$/i;
const PDF_EXT_REGEX = /\.pdf(\?.*)?$/i;

export const DEFAULT_DOCUMENT_ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.webp';

export function getDocumentUrl(doc) {
  if (!doc) return '';
  if (typeof doc === 'string') return doc;
  return (
    doc.file_url ||
    doc.fileUrl ||
    doc.url ||
    doc.attachmentUrl ||
    doc.attachment_url ||
    doc.handoverNoteUrl ||
    ''
  );
}

export function getDocumentTitle(doc) {
  if (!doc) return 'Document';
  if (typeof doc === 'string') return 'Document';
  return doc.document_name || doc.title || doc.name || doc.file_name || doc.fileName || 'Document';
}

export function getDocumentFileName(doc) {
  if (!doc) return 'Document';
  if (typeof doc === 'string') return doc.split('/').pop()?.split('?')[0] || 'Document';
  return doc.file_name || doc.fileName || doc.originalName || doc.title || doc.name || 'Document';
}

export function getDocumentCategory(doc) {
  if (!doc || typeof doc === 'string') return '';
  return doc.category || doc.folderName || doc.type || '';
}

export function getDocumentVersion(doc) {
  if (!doc || typeof doc === 'string') return null;
  return doc.currentVersion ?? doc.version ?? null;
}

export function isPdfDocument(doc) {
  const mime = typeof doc === 'object' ? String(doc?.mimeType || doc?.fileType || '').toLowerCase() : '';
  if (mime.includes('pdf')) return true;
  const name = getDocumentFileName(doc);
  const url = getDocumentUrl(doc);
  return PDF_EXT_REGEX.test(name) || PDF_EXT_REGEX.test(url);
}

export function isImageDocument(doc) {
  if (isPdfDocument(doc)) return false;
  const mime = typeof doc === 'object' ? String(doc?.mimeType || doc?.fileType || '').toLowerCase() : '';
  if (mime.startsWith('image/')) return true;
  const name = getDocumentFileName(doc);
  const url = getDocumentUrl(doc);
  return IMAGE_EXT_REGEX.test(name) || IMAGE_EXT_REGEX.test(url);
}

export function getFileExtension(doc) {
  const source = getDocumentFileName(doc) || getDocumentUrl(doc) || '';
  const clean = source.split('?')[0];
  const ext = clean.includes('.') ? clean.split('.').pop() : '';
  return ext ? ext.toUpperCase().slice(0, 4) : 'FILE';
}

export function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
