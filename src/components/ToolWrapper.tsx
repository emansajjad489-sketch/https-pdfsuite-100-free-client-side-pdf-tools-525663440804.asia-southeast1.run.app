import React, { useState, useRef, useEffect } from 'react';
import { PDFTool } from '../types';
import { 
  Upload, FileText, CheckCircle2, AlertTriangle, Play, Download, ArrowLeft, RefreshCw, 
  Trash2, ShieldAlert, Stamp, Key, Signature, FileCheck, Layers, Eye
} from 'lucide-react';
import * as pdfTools from '../utils/pdfTools';

interface ToolWrapperProps {
  tool: PDFTool;
  onBack: () => void;
}

export default function ToolWrapper({ tool, onBack }: ToolWrapperProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ filename: string; bytes: Uint8Array }[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Second file area specifically for Compare PDF
  const [compareFile2, setCompareFile2] = useState<File | null>(null);
  const [compareResult, setCompareResult] = useState<pdfTools.CompareResult | null>(null);

  // --- Parameter State Values ---
  // Image Conversions
  const [pageSize, setPageSize] = useState<'fit' | 'a4' | 'letter'>('fit');
  const [imageMargin, setImageMargin] = useState<number>(10);
  const [imageOrientation, setImageOrientation] = useState<'portrait' | 'landscape'>('portrait');
  
  // Text to PDF
  const [plainText, setPlainText] = useState<string>('Type or paste your document text here...');
  const [textFontSize, setTextFontSize] = useState<number>(12);
  const [textMargin, setTextMargin] = useState<number>(40);
  const [textFontFamily, setTextFontFamily] = useState<'Helvetica' | 'Courier' | 'TimesRoman'>('Helvetica');

  // Split PDF
  const [splitRanges, setSplitRanges] = useState<string>('1, 2-3');

  // Page index target selectors (for Remove, Extract, Rotate, Crop, Sign)
  const [pagesStr, setPagesStr] = useState<string>('1'); // User-friendly 1-based page numbers

  // Rotation
  const [rotationDegrees, setRotationDegrees] = useState<number>(90);

  // Compress
  const [compressLevel, setCompressLevel] = useState<'medium' | 'strong'>('medium');

  // Page Numbers
  const [numberPos, setNumberPos] = useState<'bottom-center' | 'bottom-right' | 'top-right' | 'bottom-left'>('bottom-center');
  const [numberStart, setNumberStart] = useState<number>(1);

  // Watermark
  const [watermarkText, setWatermarkText] = useState<string>('CONFIDENTIAL');
  const [watermarkSize, setWatermarkSize] = useState<number>(50);
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(0.3);
  const [watermarkRotation, setWatermarkRotation] = useState<number>(45);
  const [watermarkColor, setWatermarkColor] = useState<string>('grey');

  // Protection
  const [userPassword, setUserPassword] = useState<string>('');
  const [ownerPassword, setOwnerPassword] = useState<string>('');

  // Unlock Password
  const [unlockPassword, setUnlockPassword] = useState<string>('');

  // Organize PDF
  const [pageOrderStr, setPageOrderStr] = useState<string>('1, 2, 3');

  // Crop Coordinates
  const [cropX, setCropX] = useState<number>(50);
  const [cropY, setCropY] = useState<number>(50);
  const [cropWidth, setCropWidth] = useState<number>(400);
  const [cropHeight, setCropHeight] = useState<number>(600);
  const [cropAll, setCropAll] = useState<boolean>(true);
  const [cropPageIndex, setCropPageIndex] = useState<number>(1);

  // Signature Pad state and references
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [sigPage, setSigPage] = useState<number>(1);
  const [sigX, setSigX] = useState<number>(100);
  const [sigY, setSigY] = useState<number>(100);
  const [sigWidth, setSigWidth] = useState<number>(150);
  const [sigHeight, setSigHeight] = useState<number>(60);

  // Initialize signature drawing handlers
  useEffect(() => {
    if (tool.id === 'sign-pdf' && sigCanvasRef.current) {
      const canvas = sigCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
      }
    }
  }, [tool.id, files]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const endDrawing = () => {
    setIsDrawing(false);
    if (sigCanvasRef.current) {
      const ctx = sigCanvasRef.current.getContext('2d');
      if (ctx) ctx.beginPath();
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !sigCanvasRef.current) return;
    const canvas = sigCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearSignature = () => {
    if (sigCanvasRef.current) {
      const canvas = sigCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  // --- Drag and Drop Handlers ---
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setFiles(prev => [...prev, ...droppedFiles]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFiles(prev => [...prev, ...Array.from(e.target.files as FileList)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Processing Action Execution
  const processDocument = async () => {
    if (files.length === 0 && tool.id !== 'text-to-pdf') {
      setError('Please select or upload at least one file to process.');
      return;
    }

    setError(null);
    setProcessing(true);
    setProgress(15);

    try {
      let outputBytes: Uint8Array | null = null;
      let outputFiles: { filename: string; bytes: Uint8Array }[] = [];

      setProgress(40);

      // Branch to correct processing helper depending on selected ID
      switch (tool.id) {
        case 'jpg-to-pdf':
        case 'image-to-pdf':
          outputBytes = await pdfTools.convertImagesToPdf(files, { pageSize, margin: imageMargin, orientation: imageOrientation });
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_converted.pdf`, bytes: outputBytes });
          break;

        case 'heic-to-pdf':
          outputBytes = await pdfTools.convertHeicToPdf(files, { pageSize, margin: imageMargin, orientation: imageOrientation });
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_converted.pdf`, bytes: outputBytes });
          break;

        case 'text-to-pdf':
          outputBytes = await pdfTools.convertTextToPdf(plainText, { fontSize: textFontSize, margin: textMargin, fontFamily: textFontFamily });
          outputFiles.push({ filename: `text_converted.pdf`, bytes: outputBytes });
          break;

        case 'merge-pdf':
          outputBytes = await pdfTools.mergePdfs(files);
          outputFiles.push({ filename: 'merged_documents.pdf', bytes: outputBytes });
          break;

        case 'split-pdf':
          outputFiles = await pdfTools.splitPdf(files[0], splitRanges);
          break;

        case 'remove-pages': {
          const toRemove = pagesStr.split(',').map(p => Number(p.trim()) - 1).filter(idx => !isNaN(idx));
          outputBytes = await pdfTools.removePagesFromPdf(files[0], toRemove);
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_cleaned.pdf`, bytes: outputBytes });
          break;
        }

        case 'extract-pages': {
          const toExtract = pagesStr.split(',').map(p => Number(p.trim()) - 1).filter(idx => !isNaN(idx));
          outputBytes = await pdfTools.extractPagesFromPdf(files[0], toExtract);
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_extracted.pdf`, bytes: outputBytes });
          break;
        }

        case 'rotate-pdf': {
          const targetRotPages = pagesStr ? pagesStr.split(',').map(p => Number(p.trim()) - 1).filter(idx => !isNaN(idx)) : undefined;
          outputBytes = await pdfTools.rotatePdfPages(files[0], rotationDegrees, targetRotPages);
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_rotated.pdf`, bytes: outputBytes });
          break;
        }

        case 'compress-pdf':
          outputBytes = await pdfTools.compressPdf(files[0]);
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_optimized.pdf`, bytes: outputBytes });
          break;

        case 'add-page-numbers':
          outputBytes = await pdfTools.addPageNumbersToPdf(files[0], { position: numberPos, startFrom: numberStart });
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_numbered.pdf`, bytes: outputBytes });
          break;

        case 'add-watermark':
          outputBytes = await pdfTools.addWatermarkToPdf(files[0], { 
            text: watermarkText, 
            opacity: watermarkOpacity, 
            color: watermarkColor, 
            rotation: watermarkRotation, 
            size: watermarkSize 
          });
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_watermarked.pdf`, bytes: outputBytes });
          break;

        case 'protect-pdf':
          if (!userPassword) {
            throw new Error("Encryption user password is required to encrypt documents.");
          }
          outputBytes = await pdfTools.protectPdf(files[0], userPassword, ownerPassword);
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_encrypted.pdf`, bytes: outputBytes });
          break;

        case 'unlock-pdf':
          outputBytes = await pdfTools.unlockPdf(files[0], unlockPassword);
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_decrypted.pdf`, bytes: outputBytes });
          break;

        case 'sign-pdf': {
          if (!sigCanvasRef.current) throw new Error("Drawing signature pad was not initialized.");
          const sigDataUrl = sigCanvasRef.current.toDataURL('image/png');
          outputBytes = await pdfTools.signPdf(files[0], sigDataUrl, {
            pageIndex: sigPage - 1,
            x: sigX,
            y: sigY,
            width: sigWidth,
            height: sigHeight
          });
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_signed.pdf`, bytes: outputBytes });
          break;
        }

        case 'organize-pdf': {
          const order = pageOrderStr.split(',').map(p => Number(p.trim()) - 1).filter(idx => !isNaN(idx));
          outputBytes = await pdfTools.organizePdfPages(files[0], order);
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_organized.pdf`, bytes: outputBytes });
          break;
        }

        case 'crop-pdf':
          outputBytes = await pdfTools.cropPdfPages(files[0], {
            x: cropX,
            y: cropY,
            width: cropWidth,
            height: cropHeight,
            applyToAll: cropAll,
            activePageIndex: cropPageIndex - 1
          });
          outputFiles.push({ filename: `${files[0].name.replace(/\.[^/.]+$/, "")}_cropped.pdf`, bytes: outputBytes });
          break;

        case 'compare-pdf':
          if (!compareFile2) throw new Error("A second document is required to perform a comparison.");
          const compareRes = await pdfTools.comparePdfs(files[0], compareFile2);
          setCompareResult(compareRes);
          setProgress(100);
          setProcessing(false);
          return;

        default:
          throw new Error('This tool actions endpoint has not been implemented yet.');
      }

      setProgress(85);
      setTimeout(() => {
        setProgress(100);
        setResult(outputFiles);
        setProcessing(false);
      }, 500);

    } catch (e: any) {
      console.error(e);
      setError(e.message || 'An unexpected error occurred during client-side compilation. Please check your files.');
      setProcessing(false);
    }
  };

  // Trigger Local Browser Save Download
  const downloadResult = (bytes: Uint8Array, filename: string) => {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const resetTool = () => {
    setFiles([]);
    setResult(null);
    setCompareFile2(null);
    setCompareResult(null);
    setError(null);
    setProgress(0);
    clearSignature();
  };

  return (
    <div id="tool-view-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in slide-in-from-bottom-5 duration-300">
      
      {/* Back button header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
        <button
          id="tool-back-to-home"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 font-medium cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
        <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1 rounded-full">
          <Layers className="w-3.5 h-3.5" /> {tool.name}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Main Work Area (Left 2 columns) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 premium-shadow space-y-6">
            
            <div className="space-y-1">
              <h2 className="font-display font-extrabold text-2xl text-slate-950 tracking-tight flex items-center gap-2">
                {tool.name}
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                {tool.seoDescription}
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div id="tool-error-alert" className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-xs text-rose-800 animate-in fade-in duration-200">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold">Conversion Failed</span>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {/* Successful Result Area */}
            {result && (
              <div id="tool-success-screen" className="text-center py-10 space-y-6 animate-in scale-in duration-300 bg-emerald-50/50 border border-emerald-100 rounded-3xl p-6">
                <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center text-white mx-auto premium-shadow animate-bounce">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="font-display font-bold text-xl text-slate-900">Processing Completed!</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Our local browser sandbox converted and optimized your files successfully. Your files remain 100% private and protected.
                  </p>
                </div>

                <div className="space-y-2 max-w-sm mx-auto pt-4">
                  {result.map((r, i) => (
                    <button
                      key={i}
                      id={`download-button-${i}`}
                      onClick={() => downloadResult(r.bytes, r.filename)}
                      className="w-full flex items-center justify-between px-5 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      <span className="truncate">{r.filename}</span>
                      <Download className="w-4 h-4 shrink-0" />
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <button
                    onClick={resetTool}
                    className="text-xs font-bold text-slate-500 hover:text-indigo-600 cursor-pointer flex items-center gap-1.5 mx-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Process another document
                  </button>
                </div>
              </div>
            )}

            {/* Compare Result Visualizer */}
            {compareResult && (
              <div id="compare-result-screen" className="space-y-6 animate-in fade-in duration-300 bg-indigo-50/50 border border-indigo-100 rounded-3xl p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-sm">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">PDF Geometry Comparison</h3>
                    <p className="text-[10px] text-slate-500 font-medium">Result analyzed client-side</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">File A Name</span>
                    <span className="text-xs text-slate-800 font-semibold block truncate">{compareResult.file1Name}</span>
                    <span className="text-xs text-slate-500 block">{compareResult.file1Pages} pages</span>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">File B Name</span>
                    <span className="text-xs text-slate-800 font-semibold block truncate">{compareResult.file2Name}</span>
                    <span className="text-xs text-slate-500 block">{compareResult.file2Pages} pages</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-600 block">Structural Differences Found:</span>
                  <div className="bg-white p-4 rounded-xl border border-slate-100 font-mono text-xs text-slate-600 space-y-1.5 leading-relaxed">
                    {compareResult.differences.map((diff, idx) => (
                      <p key={idx} className="flex gap-2 items-start text-left">
                        <span className="text-indigo-500">&bull;</span>
                        <span>{diff}</span>
                      </p>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${compareResult.isMatch ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-amber-50 text-amber-800 border border-amber-100'}`}>
                    {compareResult.isMatch ? 'Match Confirmed' : 'Differences Detected'}
                  </span>
                  <button
                    onClick={resetTool}
                    className="text-xs font-bold text-slate-500 hover:text-indigo-600 cursor-pointer flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Re-compare
                  </button>
                </div>
              </div>
            )}

            {/* Upload state or interactive prompt */}
            {!result && !compareResult && !processing && (
              <div className="space-y-6">
                
                {/* Drag Drop Master Zone */}
                {tool.id !== 'text-to-pdf' && (
                  <div
                    id="drop-zone"
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-3xl p-10 text-center transition-all ${dragActive ? 'border-indigo-500 bg-indigo-50/50 scale-[0.99]' : 'border-slate-200 hover:border-indigo-400 bg-slate-50/50'}`}
                  >
                    <input
                      type="file"
                      id="file-input"
                      multiple={tool.id !== 'split-pdf' && tool.id !== 'remove-pages' && tool.id !== 'extract-pages' && tool.id !== 'rotate-pdf' && tool.id !== 'compress-pdf' && tool.id !== 'add-page-numbers' && tool.id !== 'add-watermark' && tool.id !== 'protect-pdf' && tool.id !== 'unlock-pdf' && tool.id !== 'sign-pdf' && tool.id !== 'organize-pdf' && tool.id !== 'crop-pdf'}
                      onChange={handleFileChange}
                      className="hidden"
                      accept={tool.id === 'jpg-to-pdf' || tool.id === 'image-to-pdf' ? 'image/jpeg,image/png,image/gif,image/webp,image/bmp' : tool.id === 'heic-to-pdf' ? '.heic,image/heic,image/jpeg,image/png' : 'application/pdf'}
                    />

                    <label htmlFor="file-input" className="cursor-pointer space-y-4 block">
                      <div className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto shadow-sm">
                        <Upload className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-slate-900">
                          Drag and drop your file, or <span className="text-indigo-600 hover:text-indigo-700 underline">browse</span>
                        </p>
                        <p className="text-xs text-slate-400 font-medium">
                          {tool.id === 'jpg-to-pdf' || tool.id === 'image-to-pdf' ? 'Supports JPEG, PNG, GIF, WebP, BMP images' : tool.id === 'heic-to-pdf' ? 'Supports HEIC high efficiency images' : 'Supports standard PDF files'}
                        </p>
                      </div>
                    </label>
                  </div>
                )}

                {/* Second document drag-drop only for Compare PDF */}
                {tool.id === 'compare-pdf' && files.length > 0 && !compareFile2 && (
                  <div
                    id="drop-zone-2"
                    className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/50 rounded-3xl p-6 text-center transition-all animate-in fade-in duration-200"
                  >
                    <input
                      type="file"
                      id="file-input-2"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setCompareFile2(e.target.files[0]);
                        }
                      }}
                      className="hidden"
                      accept="application/pdf"
                    />
                    <label htmlFor="file-input-2" className="cursor-pointer space-y-2 block">
                      <p className="text-xs font-semibold text-slate-800">
                        Upload the SECOND PDF to compare against, or <span className="text-indigo-600 underline">browse</span>
                      </p>
                    </label>
                  </div>
                )}

                {/* Plain Text input field only for Text to PDF */}
                {tool.id === 'text-to-pdf' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600">Enter Document Text Contents</label>
                    <textarea
                      id="text-pdf-content"
                      rows={12}
                      value={plainText}
                      onChange={(e) => setPlainText(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-mono leading-relaxed"
                    />
                  </div>
                )}

                {/* List of uploaded files */}
                {files.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Uploaded Files List</span>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {files.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl animate-in fade-in duration-200">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-5 h-5 text-slate-400 shrink-0" />
                            <div className="min-w-0">
                              <span className="text-xs text-slate-800 font-semibold block truncate">{file.name}</span>
                              <span className="text-[10px] text-slate-400 block">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}

                      {compareFile2 && (
                        <div className="flex items-center justify-between p-3.5 bg-indigo-50 border border-indigo-100 rounded-xl animate-in fade-in duration-200">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-5 h-5 text-indigo-500 shrink-0" />
                            <div className="min-w-0">
                              <span className="text-xs text-slate-800 font-semibold block truncate">{compareFile2.name}</span>
                              <span className="text-[10px] text-slate-400 block">{(compareFile2.size / 1024 / 1024).toFixed(2)} MB</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCompareFile2(null)}
                            className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Trigger Button */}
                <button
                  id="process-document-trigger"
                  onClick={processDocument}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition-all premium-shadow flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  Compile & Output Files
                </button>
              </div>
            )}

            {/* Spinner Overlay during active compile */}
            {processing && (
              <div id="processing-progress-indicator" className="text-center py-12 space-y-4 animate-in fade-in duration-200">
                <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-slate-800 block">Compiling PDF Files Client-Side...</span>
                  <p className="text-xs text-slate-400">Applying local WASM modifications inside browser memory</p>
                </div>
                <div className="w-full max-w-xs h-2 bg-slate-50 border border-slate-100 rounded-full mx-auto overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Configuration Sidebar (Right 1 column) */}
        <div id="settings-sidebar" className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 premium-shadow space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-50 pb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Settings & Adjustments</span>
          </div>

          {/* Render parameters conditionally according to the tool type */}

          {/* 1. Image margins, formats and layout sizing */}
          {(tool.id === 'jpg-to-pdf' || tool.id === 'heic-to-pdf' || tool.id === 'image-to-pdf') && (
            <div className="space-y-4 text-xs font-medium text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Page Sizing Standard</label>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="fit">Fit to original image bounds</option>
                  <option value="a4">Standard A4 page</option>
                  <option value="letter">US Letter page</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Page Margins (px)</label>
                <input
                  type="number"
                  value={imageMargin}
                  onChange={(e) => setImageMargin(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              {pageSize !== 'fit' && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">Orientation</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setImageOrientation('portrait')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${imageOrientation === 'portrait' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 border-slate-100 text-slate-600'}`}
                    >
                      Portrait
                    </button>
                    <button
                      onClick={() => setImageOrientation('landscape')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${imageOrientation === 'landscape' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 border-slate-100 text-slate-600'}`}
                    >
                      Landscape
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. Plain Text compilation layout */}
          {tool.id === 'text-to-pdf' && (
            <div className="space-y-4 text-xs font-medium text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Font Typography Family</label>
                <select
                  value={textFontFamily}
                  onChange={(e) => setTextFontFamily(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Helvetica">Helvetica (Standard Sans)</option>
                  <option value="Courier">Courier (Monospace Code)</option>
                  <option value="TimesRoman">Times Roman (Serif Editorial)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Font Size (px)</label>
                <input
                  type="number"
                  value={textFontSize}
                  onChange={(e) => setTextFontSize(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Document Margin (px)</label>
                <input
                  type="number"
                  value={textMargin}
                  onChange={(e) => setTextMargin(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          )}

          {/* 3. Splits */}
          {tool.id === 'split-pdf' && (
            <div className="space-y-3 font-medium text-xs text-slate-700">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-600">Target Split Ranges</label>
                <input
                  type="text"
                  value={splitRanges}
                  onChange={(e) => setSplitRanges(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                  placeholder="e.g. 1-2, 3, 4-5"
                />
              </div>
              <p className="text-[10px] text-slate-400">Specify comma-separated page formats to split into individual documents.</p>
            </div>
          )}

          {/* 4. Page lists (Extract, Remove, Rotate, Crop targets) */}
          {(tool.id === 'remove-pages' || tool.id === 'extract-pages') && (
            <div className="space-y-3 font-medium text-xs text-slate-700">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-600">Specified Pages</label>
                <input
                  type="text"
                  value={pagesStr}
                  onChange={(e) => setPagesStr(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs"
                />
              </div>
              <p className="text-[10px] text-slate-400">Specify comma-separated 1-based indices (e.g. 1, 3, 5) to act on.</p>
            </div>
          )}

          {/* 5. Rotations */}
          {tool.id === 'rotate-pdf' && (
            <div className="space-y-4 font-medium text-xs text-slate-700">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-600">Degrees to Rotate</label>
                <select
                  value={rotationDegrees}
                  onChange={(e) => setRotationDegrees(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value={90}>90° (Clockwise)</option>
                  <option value={180}>180° (Half-Turn)</option>
                  <option value={270}>270° (Counter-Clockwise)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-600">Pages to Rotate</label>
                <input
                  type="text"
                  value={pagesStr}
                  onChange={(e) => setPagesStr(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs"
                  placeholder="Leave empty for all pages"
                />
              </div>
            </div>
          )}

          {/* 6. Page Numbers layout */}
          {tool.id === 'add-page-numbers' && (
            <div className="space-y-4 font-medium text-xs text-slate-700">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-600">Positioning Grid</label>
                <select
                  value={numberPos}
                  onChange={(e) => setNumberPos(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="bottom-center">Bottom Center (Default)</option>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="top-right">Top Right Header</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-600">Start Page From</label>
                <input
                  type="number"
                  value={numberStart}
                  onChange={(e) => setNumberStart(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          )}

          {/* 7. Watermark parameters */}
          {tool.id === 'add-watermark' && (
            <div className="space-y-4 font-medium text-xs text-slate-700">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-600">Watermark Text</label>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Size (px)</label>
                  <input
                    type="number"
                    value={watermarkSize}
                    onChange={(e) => setWatermarkSize(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Opacity</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.05"
                    max="1"
                    value={watermarkOpacity}
                    onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Angle (&deg;)</label>
                  <input
                    type="number"
                    value={watermarkRotation}
                    onChange={(e) => setWatermarkRotation(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Color</label>
                  <select
                    value={watermarkColor}
                    onChange={(e) => setWatermarkColor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="grey">Slate Grey</option>
                    <option value="red">Warning Red</option>
                    <option value="blue">Corporate Blue</option>
                    <option value="black">Deep Black</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 8. Protection Encoders */}
          {tool.id === 'protect-pdf' && (
            <div className="space-y-4 font-medium text-xs text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">User Passcode (Required)</label>
                <input
                  type="password"
                  required
                  placeholder="Enter user opening key"
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Owner Permissions Key (Optional)</label>
                <input
                  type="password"
                  placeholder="Enter administrative key"
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <p className="text-[10px] text-slate-400">PDFs will require the User passcode when loading on any platform.</p>
            </div>
          )}

          {/* 9. Unlock Decryptors */}
          {tool.id === 'unlock-pdf' && (
            <div className="space-y-3 font-medium text-xs text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Password Key</label>
                <input
                  type="password"
                  placeholder="Enter current file passcode"
                  value={unlockPassword}
                  onChange={(e) => setUnlockPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <p className="text-[10px] text-slate-400">Unlock PDF strips encryption streams if provided the correct passcode. We do not support password cracking.</p>
            </div>
          )}

          {/* 10. Organize order mappings */}
          {tool.id === 'organize-pdf' && (
            <div className="space-y-3 font-medium text-xs text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Arrange Page Sequences</label>
                <input
                  type="text"
                  value={pageOrderStr}
                  onChange={(e) => setPageOrderStr(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs"
                />
              </div>
              <p className="text-[10px] text-slate-400">Specify page numbers in your new desired order (e.g. 3, 2, 1, 4) to compile a custom structural reordering.</p>
            </div>
          )}

          {/* 11. Visual Signature Drawing Pad */}
          {tool.id === 'sign-pdf' && (
            <div className="space-y-4 font-medium text-xs text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Draw Signature Here</label>
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <canvas
                    ref={sigCanvasRef}
                    width={220}
                    height={100}
                    onMouseDown={startDrawing}
                    onMouseUp={endDrawing}
                    onMouseLeave={endDrawing}
                    onMouseMove={draw}
                    onTouchStart={startDrawing}
                    onTouchEnd={endDrawing}
                    onTouchMove={draw}
                    className="w-full h-[100px] cursor-crosshair bg-slate-50"
                  />
                </div>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="text-[10px] font-bold text-slate-400 hover:text-rose-600 underline cursor-pointer block"
                >
                  Reset / Clear Signature Line
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Target Page</label>
                  <input
                    type="number"
                    value={sigPage}
                    onChange={(e) => setSigPage(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Width (px)</label>
                  <input
                    type="number"
                    value={sigWidth}
                    onChange={(e) => setSigWidth(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Placement X</label>
                  <input
                    type="number"
                    value={sigX}
                    onChange={(e) => setSigX(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Placement Y</label>
                  <input
                    type="number"
                    value={sigY}
                    onChange={(e) => setSigY(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 12. Crop bounds editor */}
          {tool.id === 'crop-pdf' && (
            <div className="space-y-4 font-medium text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Crop Boundary X</label>
                  <input
                    type="number"
                    value={cropX}
                    onChange={(e) => setCropX(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Crop Boundary Y</label>
                  <input
                    type="number"
                    value={cropY}
                    onChange={(e) => setCropY(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Crop Width</label>
                  <input
                    type="number"
                    value={cropWidth}
                    onChange={(e) => setCropWidth(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">Crop Height</label>
                  <input
                    type="number"
                    value={cropHeight}
                    onChange={(e) => setCropHeight(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Target Range</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setCropAll(true)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${cropAll ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 border-slate-100 text-slate-600'}`}
                  >
                    All Pages
                  </button>
                  <button
                    onClick={() => setCropAll(false)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${!cropAll ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 border-slate-100 text-slate-600'}`}
                  >
                    Custom Page
                  </button>
                </div>
              </div>

              {!cropAll && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">Page Index</label>
                  <input
                    type="number"
                    value={cropPageIndex}
                    onChange={(e) => setCropPageIndex(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              )}
            </div>
          )}

          {/* 13. Compare PDF */}
          {tool.id === 'compare-pdf' && (
            <div className="space-y-3 font-medium text-xs text-slate-700">
              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Comparison Instructions</span>
              <p className="text-slate-500 leading-relaxed">
                Drag/upload two documents on the left. Our local compiler compares their respective media structures, dimensions, alignments, page margins, and visual rotations client-side.
              </p>
            </div>
          )}

          {/* 14. Compress parameters */}
          {tool.id === 'compress-pdf' && (
            <div className="space-y-4 font-medium text-xs text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Compression Setting</label>
                <select
                  value={compressLevel}
                  onChange={(e) => setCompressLevel(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="medium">Medium (Retain clear reading details)</option>
                  <option value="strong">Strong (High compression ratio)</option>
                </select>
              </div>
              <p className="text-[10px] text-slate-400">PDFSuite optimizes file object matrices and compresses stream indices automatically upon saving.</p>
            </div>
          )}

          {/* Secure sandbox warning badge */}
          <div className="p-4 bg-emerald-50/70 border border-emerald-100 rounded-2xl flex items-start gap-2.5">
            <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
              🔒 Standard Security
            </span>
            <p className="text-[10px] text-emerald-700 leading-relaxed">
              No server transfers. Conversions run inside a sandboxed client thread.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
