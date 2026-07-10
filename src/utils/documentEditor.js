import { base44 } from '@/api/base44Client';

const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'png', 'jpg', 'jpeg'];
const MAX_SIZE = 25 * 1024 * 1024; // 25MB

export function validateDocumentFile(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: 'Unsupported file type. Supported: PDF, DOCX, PNG, JPG, JPEG.' };
  }
  if (file.size > MAX_SIZE) {
    return { valid: false, error: `File exceeds ${MAX_SIZE / 1024 / 1024}MB limit.` };
  }
  return { valid: true };
}

export function getFileType(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (ext === 'jpeg') return 'jpg';
  return ext;
}

export function getFileIcon(type) {
  if (type === 'pdf') return 'PDF';
  if (type === 'docx') return 'DOCX';
  if (type === 'png' || type === 'jpg') return 'IMG';
  return 'FILE';
}

export async function uploadDocumentSecurely(file) {
  // Try private upload first for security, fall back to public
  try {
    const privateRes = await base44.integrations.Core.UploadPrivateFile({ file });
    const signedRes = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: privateRes.file_uri, expires_in: 3600 });
    return {
      uri: privateRes.file_uri,
      url: signedRes.signed_url,
      name: file.name,
      type: getFileType(file),
      size: file.size,
      isPrivate: true,
    };
  } catch {
    const publicRes = await base44.integrations.Core.UploadFile({ file });
    return {
      uri: null,
      url: publicRes.file_url,
      name: file.name,
      type: getFileType(file),
      size: file.size,
      isPrivate: false,
    };
  }
}

export async function analyzeDocument({ fileUrl, fileName, fileType, brandKey }) {
  let res;
  try {
    res = await base44.functions.invoke('editUploadedDocument', {
      mode: 'analyze',
      file_url: fileUrl,
      file_name: fileName,
      file_type: fileType,
      brand_key: brandKey,
    });
  } catch (e) {
    const detail = e.response?.data?.error || e.response?.data?.details || e.message || 'Unknown error';
    throw new Error(`Document analysis failed: ${detail}`);
  }
  const data = res.data || res;
  if (data.error) throw new Error(data.error);
  return data;
}

export async function editDocument({ fileUrl, fileName, fileType, instructions, brandKey, previousAnalysis }) {
  const res = await base44.functions.invoke('editUploadedDocument', {
    mode: 'edit',
    file_url: fileUrl,
    file_name: fileName,
    file_type: fileType,
    instructions,
    brand_key: brandKey,
    previous_analysis: previousAnalysis,
  });
  const data = res.data || res;
  if (data.error) throw new Error(data.error);
  return data;
}

export async function saveToDocuments({ editedData, pdfUrl, fileName, brandKey, documentType }) {
  try {
    const docType = (documentType || '').includes('invoice') ? 'invoice'
      : (documentType || '').includes('proposal') ? 'proposal'
      : (documentType || '').includes('bill_of_sale') ? 'bill_of_sale'
      : 'proposal';
    await base44.entities.GeneratedDocument.create({
      document_type: docType,
      document_number: editedData?.document_number || 'CORRECTED-' + Date.now().toString().slice(-6),
      brand_key: brandKey,
      client_name: editedData?.client_name || '',
      client_email: editedData?.client_email || '',
      client_phone: editedData?.client_phone || '',
      product_name: editedData?.items?.[0]?.name || '',
      total: Number(editedData?.total) || 0,
      pdf_url: pdfUrl,
      notes: 'Corrected via AI Assistant: ' + (fileName || ''),
      created_by_name: 'AI Assistant',
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export async function previewDocument({ fileUrl, fileName, fileType, instructions, brandKey, previousAnalysis }) {
  let res;
  try {
    res = await base44.functions.invoke('editUploadedDocument', {
      mode: 'preview',
      file_url: fileUrl,
      file_name: fileName,
      file_type: fileType,
      instructions,
      brand_key: brandKey,
      previous_analysis: previousAnalysis,
    });
  } catch (e) {
    const detail = e.response?.data?.error || e.response?.data?.details || e.message || 'Unknown error';
    throw new Error(`Document preview failed: ${detail}`);
  }
  const data = res.data || res;
  if (data.error) throw new Error(data.error);
  return data;
}

export async function generateCorrectedPDF({ editedData, fileName, brandKey }) {
  let res;
  try {
    res = await base44.functions.invoke('editUploadedDocument', {
      mode: 'generate',
      file_name: fileName,
      brand_key: brandKey,
      edited_data: editedData,
    });
  } catch (e) {
    const detail = e.response?.data?.error || e.response?.data?.details || e.message || 'Unknown error';
    throw new Error(`PDF generation failed: ${detail}`);
  }
  const data = res.data || res;
  if (data.error) throw new Error(data.error);
  return data;
}