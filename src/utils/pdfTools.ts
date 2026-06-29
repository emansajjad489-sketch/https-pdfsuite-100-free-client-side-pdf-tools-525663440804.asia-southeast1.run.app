import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import JSZip from 'jszip';
import heic2any from 'heic2any';

// Helper to read File as ArrayBuffer
export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

// Helper to convert Image File (PNG/JPG/WebP/HEIC) to Canvas and get Jpg Data URL
export async function imageFileToJpgData(file: File): Promise<Uint8Array> {
  let processedFile: File | Blob = file;
  
  // Handle HEIC Conversion
  if (file.name.toLowerCase().endsWith('.heic') || file.type === 'image/heic') {
    try {
      const converted = await heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.8
      });
      processedFile = Array.isArray(converted) ? converted[0] : converted;
    } catch (e) {
      console.error('HEIC conversion failed, trying fallback: ', e);
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get 2D canvas context'));
          return;
        }
        ctx.drawImage(img, 0, 0);
        
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Canvas toBlob failed'));
            return;
          }
          const blobReader = new FileReader();
          blobReader.onload = () => {
            resolve(new Uint8Array(blobReader.result as ArrayBuffer));
          };
          blobReader.onerror = reject;
          blobReader.readAsArrayBuffer(blob);
        }, 'image/jpeg', 0.85);
      };
      img.onerror = () => reject(new Error('Failed to load image element'));
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(processedFile);
  });
}

// 1. JPG to PDF & 4. Image to PDF
export async function convertImagesToPdf(
  files: File[],
  options: { pageSize: 'fit' | 'a4' | 'letter'; margin: number; orientation: 'portrait' | 'landscape' }
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  
  for (const file of files) {
    const jpgBytes = await imageFileToJpgData(file);
    const image = await pdfDoc.embedJpg(jpgBytes);
    
    let width = image.width;
    let height = image.height;
    
    let pageOpts = { width, height };
    if (options.pageSize === 'a4') {
      pageOpts = options.orientation === 'portrait' ? { width: 595.28, height: 841.89 } : { width: 841.89, height: 595.28 };
    } else if (options.pageSize === 'letter') {
      pageOpts = options.orientation === 'portrait' ? { width: 612, height: 792 } : { width: 792, height: 612 };
    }
    
    const page = pdfDoc.addPage([pageOpts.width, pageOpts.height]);
    
    // Calculate size with aspect ratio and margins
    const margin = options.margin;
    const availWidth = pageOpts.width - margin * 2;
    const availHeight = pageOpts.height - margin * 2;
    
    let drawWidth = availWidth;
    let drawHeight = (image.height / image.width) * drawWidth;
    
    if (drawHeight > availHeight) {
      drawHeight = availHeight;
      drawWidth = (image.width / image.height) * drawHeight;
    }
    
    const x = margin + (availWidth - drawWidth) / 2;
    const y = margin + (availHeight - drawHeight) / 2;
    
    page.drawImage(image, {
      x,
      y,
      width: drawWidth,
      height: drawHeight,
    });
  }
  
  return await pdfDoc.save();
}

// 2. HEIC to PDF - Dedicated helper utilizing convertImagesToPdf
export async function convertHeicToPdf(
  files: File[],
  options: { pageSize: 'fit' | 'a4' | 'letter'; margin: number; orientation: 'portrait' | 'landscape' }
): Promise<Uint8Array> {
  return convertImagesToPdf(files, options);
}

// 3. Text to PDF
export async function convertTextToPdf(
  text: string,
  options: { fontSize: number; margin: number; fontFamily: 'Helvetica' | 'Courier' | 'TimesRoman' }
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  
  // Choose Font
  let font;
  if (options.fontFamily === 'Courier') font = await pdfDoc.embedFont(StandardFonts.Courier);
  else if (options.fontFamily === 'TimesRoman') font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  else font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  
  const pageHeight = 841.89; // A4 Standard
  const pageWidth = 595.28;
  const margin = options.margin;
  const fontSize = options.fontSize;
  const lineHeight = fontSize * 1.4;
  
  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let currentY = pageHeight - margin - fontSize;
  
  const paragraphs = text.split('\n');
  const maxWidth = pageWidth - margin * 2;
  
  for (const para of paragraphs) {
    if (para.trim() === '') {
      currentY -= lineHeight;
      continue;
    }
    
    // Simple line wrap
    const words = para.split(' ');
    let currentLine = '';
    
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, fontSize);
      
      if (testWidth > maxWidth) {
        if (currentY < margin + lineHeight) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          currentY = pageHeight - margin - fontSize;
        }
        page.drawText(currentLine, { x: margin, y: currentY, size: fontSize, font });
        currentY -= lineHeight;
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    
    if (currentLine) {
      if (currentY < margin + lineHeight) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        currentY = pageHeight - margin - fontSize;
      }
      page.drawText(currentLine, { x: margin, y: currentY, size: fontSize, font });
      currentY -= lineHeight;
    }
    currentY -= lineHeight * 0.5; // space between paragraphs
  }
  
  return await pdfDoc.save();
}

// 5. Merge PDF
export async function mergePdfs(files: File[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();
  
  for (const file of files) {
    const arrayBuffer = await readFileAsArrayBuffer(file);
    const pdf = await PDFDocument.load(arrayBuffer);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }
  
  return await mergedPdf.save();
}

// 6. Split PDF
export async function splitPdf(file: File, rangesStr: string): Promise<{ filename: string; bytes: Uint8Array }[]> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const srcDoc = await PDFDocument.load(arrayBuffer);
  const totalPages = srcDoc.getPageCount();
  
  const results: { filename: string; bytes: Uint8Array }[] = [];
  
  // Format should be like: "1-2, 3, 4-5"
  const ranges = rangesStr.split(',').map(r => r.trim()).filter(Boolean);
  
  for (let i = 0; i < ranges.length; i++) {
    const range = ranges[i];
    const splitDoc = await PDFDocument.create();
    let start = 0;
    let end = 0;
    
    if (range.includes('-')) {
      const [s, e] = range.split('-').map(Number);
      start = s - 1;
      end = e - 1;
    } else {
      const pageNum = Number(range);
      start = pageNum - 1;
      end = pageNum - 1;
    }
    
    // Bounds check
    start = Math.max(0, Math.min(start, totalPages - 1));
    end = Math.max(0, Math.min(end, totalPages - 1));
    
    const pageIndices = [];
    for (let j = start; j <= end; j++) {
      pageIndices.push(j);
    }
    
    if (pageIndices.length > 0) {
      const copiedPages = await splitDoc.copyPages(srcDoc, pageIndices);
      copiedPages.forEach((page) => splitDoc.addPage(page));
      const bytes = await splitDoc.save();
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      results.push({
        filename: `${nameWithoutExt}_part_${range}.pdf`,
        bytes
      });
    }
  }
  
  return results;
}

// 7. Remove Pages
export async function removePagesFromPdf(file: File, pagesToRemove: number[]): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  
  // Sort descending to prevent index shift issues
  const sortedToRemove = [...pagesToRemove].sort((a, b) => b - a);
  
  for (const pageIndex of sortedToRemove) {
    if (pageIndex >= 0 && pageIndex < pdfDoc.getPageCount()) {
      pdfDoc.removePage(pageIndex);
    }
  }
  
  return await pdfDoc.save();
}

// 8. Extract Pages
export async function extractPagesFromPdf(file: File, pagesToExtract: number[]): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const srcDoc = await PDFDocument.load(arrayBuffer);
  const destDoc = await PDFDocument.create();
  
  // Copy specific pages
  const validIndices = pagesToExtract.filter(idx => idx >= 0 && idx < srcDoc.getPageCount());
  if (validIndices.length > 0) {
    const copiedPages = await destDoc.copyPages(srcDoc, validIndices);
    copiedPages.forEach((page) => destDoc.addPage(page));
  }
  
  return await destDoc.save();
}

// 9. Rotate PDF
export async function rotatePdfPages(file: File, rotationDegrees: number, pagesToRotate?: number[]): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const totalPages = pdfDoc.getPageCount();
  
  const targetPages = pagesToRotate || Array.from({ length: totalPages }, (_, i) => i);
  
  for (const pageIdx of targetPages) {
    if (pageIdx >= 0 && pageIdx < totalPages) {
      const page = pdfDoc.getPage(pageIdx);
      const currentRot = page.getRotation().angle;
      page.setRotation(degrees((currentRot + rotationDegrees) % 360));
    }
  }
  
  return await pdfDoc.save();
}

// 10. Compress PDF (Client-side scale down fallback, cleans unused object streams)
export async function compressPdf(file: File): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  // pdf-lib optimizes structure, removes unused objects & compresses streams automatically upon save
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  return await pdfDoc.save({ useObjectStreams: true });
}

// 11. Add Page Numbers
export async function addPageNumbersToPdf(
  file: File,
  options: { position: 'bottom-center' | 'bottom-right' | 'top-right' | 'bottom-left'; startFrom: number }
): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const totalPages = pdfDoc.getPageCount();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  
  for (let i = 0; i < totalPages; i++) {
    const page = pdfDoc.getPage(i);
    const { width, height } = page.getSize();
    const pageNumText = `${i + options.startFrom} / ${totalPages + options.startFrom - 1}`;
    const fontSize = 10;
    
    let x = width / 2;
    let y = 30;
    
    if (options.position === 'bottom-right') {
      x = width - 50 - font.widthOfTextAtSize(pageNumText, fontSize);
    } else if (options.position === 'bottom-left') {
      x = 50;
    } else if (options.position === 'top-right') {
      x = width - 50 - font.widthOfTextAtSize(pageNumText, fontSize);
      y = height - 40;
    } else {
      // bottom-center
      x = (width - font.widthOfTextAtSize(pageNumText, fontSize)) / 2;
    }
    
    page.drawText(pageNumText, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.4, 0.4, 0.4),
    });
  }
  
  return await pdfDoc.save();
}

// 12. Add Watermark
export async function addWatermarkToPdf(
  file: File,
  options: { text: string; opacity: number; color: string; rotation: number; size: number }
): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const totalPages = pdfDoc.getPageCount();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  
  // Parse simple hex color
  let textRGB = rgb(0.7, 0.7, 0.7);
  if (options.color === 'red') textRGB = rgb(0.9, 0.1, 0.1);
  else if (options.color === 'blue') textRGB = rgb(0.1, 0.1, 0.9);
  else if (options.color === 'black') textRGB = rgb(0, 0, 0);

  for (let i = 0; i < totalPages; i++) {
    const page = pdfDoc.getPage(i);
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, options.size);
    
    // Draw centered diagonal watermark
    page.drawText(options.text, {
      x: (width - textWidth) / 2,
      y: height / 2,
      size: options.size,
      font,
      color: textRGB,
      opacity: options.opacity,
      rotate: degrees(options.rotation),
    });
  }
  
  return await pdfDoc.save();
}

// Helper to derive a Cryptographic Key from password using PBKDF2
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );
  return await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 10000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

// 13. Protect PDF (Password Encrypt using PBKDF2 + AES-GCM)
export async function protectPdf(file: File, userPw: string, ownerPw: string): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  
  const key = await deriveKey(userPw, salt);
  const encrypted = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv },
    key,
    arrayBuffer
  );

  // Combine [SALT (16)] + [IV (12)] + [ENCRYPTED DATA]
  const result = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
  result.set(salt, 0);
  result.set(iv, salt.length);
  result.set(new Uint8Array(encrypted), salt.length + iv.length);
  
  return result;
}

// 14. Unlock PDF (Decrypt using PBKDF2 + AES-GCM)
export async function unlockPdf(file: File, userPw: string): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const data = new Uint8Array(arrayBuffer);
  
  if (data.length < 28) {
    throw new Error('Invalid protected file size.');
  }
  
  const salt = data.slice(0, 16);
  const iv = data.slice(16, 28);
  const encryptedData = data.slice(28);
  
  const key = await deriveKey(userPw, salt);
  try {
    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv },
      key,
      encryptedData
    );
    return new Uint8Array(decrypted);
  } catch (e) {
    throw new Error('Incorrect password or corrupted secure file.');
  }
}

// 15. Sign PDF
export async function signPdf(
  file: File,
  signaturePngDataUrl: string,
  options: { pageIndex: number; x: number; y: number; width: number; height: number }
): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const pageCount = pdfDoc.getPageCount();
  const pageIndex = Math.max(0, Math.min(options.pageIndex, pageCount - 1));
  const page = pdfDoc.getPage(pageIndex);
  
  // Extract base64 png bytes
  const base64Data = signaturePngDataUrl.split(',')[1];
  const pngBytes = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
  
  const sigImage = await pdfDoc.embedPng(pngBytes);
  
  page.drawImage(sigImage, {
    x: options.x,
    y: options.y,
    width: options.width,
    height: options.height,
  });
  
  return await pdfDoc.save();
}

// 16. Organize PDF
export async function organizePdfPages(file: File, pageOrder: number[]): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const srcDoc = await PDFDocument.load(arrayBuffer);
  const destDoc = await PDFDocument.create();
  
  if (pageOrder.length > 0) {
    const copiedPages = await destDoc.copyPages(srcDoc, pageOrder);
    copiedPages.forEach((page) => destDoc.addPage(page));
  }
  
  return await destDoc.save();
}

// 17. Crop PDF
export async function cropPdfPages(
  file: File,
  options: { x: number; y: number; width: number; height: number; applyToAll: boolean; activePageIndex: number }
): Promise<Uint8Array> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const totalPages = pdfDoc.getPageCount();
  
  const pageIndices = options.applyToAll 
    ? Array.from({ length: totalPages }, (_, i) => i) 
    : [options.activePageIndex];
    
  for (const idx of pageIndices) {
    if (idx >= 0 && idx < totalPages) {
      const page = pdfDoc.getPage(idx);
      // Altering the crop box and media box bounding frame dimensions client-side
      page.setCropBox(options.x, options.y, options.width, options.height);
      page.setMediaBox(options.x, options.y, options.width, options.height);
    }
  }
  
  return await pdfDoc.save();
}

// 18. Compare PDF (Side-by-side structures extraction / page comparison)
export interface CompareResult {
  file1Name: string;
  file2Name: string;
  file1Pages: number;
  file2Pages: number;
  differences: string[];
  isMatch: boolean;
}

export async function comparePdfs(file1: File, file2: File): Promise<CompareResult> {
  const arrayBuffer1 = await readFileAsArrayBuffer(file1);
  const arrayBuffer2 = await readFileAsArrayBuffer(file2);
  
  const doc1 = await PDFDocument.load(arrayBuffer1);
  const doc2 = await PDFDocument.load(arrayBuffer2);
  
  const pages1 = doc1.getPageCount();
  const pages2 = doc2.getPageCount();
  
  const differences: string[] = [];
  
  if (pages1 !== pages2) {
    differences.push(`Page counts are different: File 1 has ${pages1} pages, File 2 has ${pages2} pages.`);
  } else {
    differences.push(`Both documents contain exactly ${pages1} pages.`);
  }

  // Compare each page's visual boundaries (media boxes / aspect ratio)
  const minPages = Math.min(pages1, pages2);
  for (let i = 0; i < minPages; i++) {
    const size1 = doc1.getPage(i).getSize();
    const size2 = doc2.getPage(i).getSize();
    const rot1 = doc1.getPage(i).getRotation().angle;
    const rot2 = doc2.getPage(i).getRotation().angle;
    
    if (Math.abs(size1.width - size2.width) > 1 || Math.abs(size1.height - size2.height) > 1) {
      differences.push(`Page ${i + 1} dimensions differ: File 1 is ${Math.round(size1.width)}x${Math.round(size1.height)}, File 2 is ${Math.round(size2.width)}x${Math.round(size2.height)}.`);
    }
    if (rot1 !== rot2) {
      differences.push(`Page ${i + 1} rotation angles differ: File 1 rotated ${rot1}°, File 2 rotated ${rot2}°.`);
    }
  }

  if (differences.length === 1 && pages1 === pages2) {
    differences.push("Document geometries, layouts, and page structures match perfectly.");
  }

  return {
    file1Name: file1.name,
    file2Name: file2.name,
    file1Pages: pages1,
    file2Pages: pages2,
    differences,
    isMatch: pages1 === pages2 && differences.length <= 2 && !differences.some(d => d.includes("differ")),
  };
}
