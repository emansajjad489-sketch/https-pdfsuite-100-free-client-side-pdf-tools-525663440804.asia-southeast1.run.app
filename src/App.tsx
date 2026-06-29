import React, { useState } from 'react';
import { PDFTool, PageView, ActiveTab } from './types';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToolGrid from './components/ToolGrid';
import ToolWrapper from './components/ToolWrapper';
import BlogSection from './components/BlogSection';
import ReviewsSection from './components/ReviewsSection';
import { 
  FileText, Shield, FileCheck, Star, Users, ArrowUpRight, 
  Settings, Award, Sparkles, Terminal, FileImage
} from 'lucide-react';

export default function App() {
  const [currentView, setView] = useState<PageView>('home');
  const [selectedTool, setSelectedTool] = useState<PDFTool | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  // Master definition list of all 18 fully client-side tools
  const tools: PDFTool[] = [
    {
      id: 'jpg-to-pdf',
      name: 'JPG to PDF',
      description: 'Convert JPEG images to PDF files with custom page orientations, margins, and paper sizing alignments instantly.',
      category: 'convert',
      icon: 'jpg-to-pdf',
      seoTitle: 'Free JPG to PDF Converter - Instant Client-Side Conversions',
      seoDescription: 'Convert JPG, JPEG, and image files to standard formatted PDFs locally in your browser. 100% secure, no file limits, no signups required.',
      features: ['Fit to original image size', 'A4 & US Letter page standardizations', 'Configurable borders and margin spacing', 'Zero degradation in image fidelity']
    },
    {
      id: 'heic-to-pdf',
      name: 'HEIC to PDF',
      description: 'Convert Apple high-efficiency HEIC photos to standard PDF sheets directly in your browser without quality loss.',
      category: 'convert',
      icon: 'heic-to-pdf',
      seoTitle: 'Convert HEIC to PDF Online - Free Client-Side Tool',
      seoDescription: 'Directly convert Apple mobile HEIC images to standard PDFs. Runs locally inside browser memory keeping photos private.',
      features: ['HEIC to high resolution JPEG rasterization', 'Batch compile multiple photos', 'Adjustable page layouts', '100% private locally']
    },
    {
      id: 'text-to-pdf',
      name: 'Text to PDF',
      description: 'Type, paste, or compile plain text documents and convert them to formatted PDF sheets instantly.',
      category: 'convert',
      icon: 'text-to-pdf',
      seoTitle: 'Text to PDF Converter - Create PDFs from Text Files Free',
      seoDescription: 'Create clean, structured PDF documents from text inputs. Adjust font sizing, document margins, and custom typography families.',
      features: ['Helvetica, Courier & Times Roman fonts', 'Automatic multi-page wrapping rules', 'Custom font sizes and paragraph margins', 'Perfect code snippets conversion']
    },
    {
      id: 'image-to-pdf',
      name: 'Image to PDF',
      description: 'Combine PNG, WebP, GIF, BMP, or JPG files into a single unified PDF document with custom margins.',
      category: 'convert',
      icon: 'image-to-pdf',
      seoTitle: 'Image to PDF Compiler - Combine Photos into PDF Free',
      seoDescription: 'Stitch multi-format images (PNG, WebP, GIF, BMP, JPG) into a single document. Adjustable layouts and high compression parameters.',
      features: ['Multiple formats compiler', 'Drag and drop file list management', 'Lossless compression optimization', 'Responsive layout orientation']
    },
    {
      id: 'merge-pdf',
      name: 'Merge PDF',
      description: 'Combine multiple PDF documents into a single unified file in seconds. Drag to reorder pages easily.',
      category: 'organize',
      icon: 'merge-pdf',
      seoTitle: 'Free PDF Merger - Combine Multiple PDF Files Online',
      seoDescription: 'Merge files in chosen sequences. High-fidelity parsing preserves form fields, annotations, bookmarks, and layout dimensions.',
      features: ['Drag and drop ordering index list', 'Preserve bookmarks & interactive hyperlinks', 'No file size caps', 'Instant rendering download']
    },
    {
      id: 'split-pdf',
      name: 'Split PDF',
      description: 'Extract precise page ranges or split a single PDF document into separate files easily.',
      category: 'organize',
      icon: 'split-pdf',
      seoTitle: 'PDF Splitter - Split and Extract PDF Pages Online',
      seoDescription: 'Divide your PDF documents by custom ranges (e.g. 1-3, 5). Perfect for contract separations and page extractions.',
      features: ['Split by custom ranges & comma separation', 'Individual page isolators', 'Blazing-fast client execution', 'Zip multiple file outputs']
    },
    {
      id: 'remove-pages',
      name: 'Remove Pages',
      description: 'Delete specific pages from your PDF files with visual range selectors. Clean and optimize document flows.',
      category: 'organize',
      icon: 'remove-pages',
      seoTitle: 'Remove PDF Pages - Delete Pages from PDF Free',
      seoDescription: 'Delete blank pages, obsolete sections, or errors from PDF documents. Re-compile clean files locally.',
      features: ['Comma-separated index targets list', 'Automatic layout index alignment', 'Lossless document optimization', 'Secured files downloading']
    },
    {
      id: 'extract-pages',
      name: 'Extract Pages',
      description: 'Isolate and extract chosen pages to compile a brand new PDF document instantly.',
      category: 'organize',
      icon: 'extract-pages',
      seoTitle: 'Extract PDF Pages - Create PDF from Pages Free',
      seoDescription: 'Select specific pages to extract from PDF documents and bind them to a new isolated PDF file locally.',
      features: ['Custom index selectors (e.g. 1, 3, 5)', 'Maintain vector rendering layers', 'Isolate contracts & NDA pages', 'Instant single page export']
    },
    {
      id: 'rotate-pdf',
      name: 'Rotate PDF',
      description: 'Rotate individual or all pages of your PDF files (90, 180, 270 degrees) to fix misalignment.',
      category: 'edit',
      icon: 'rotate-pdf',
      seoTitle: 'Rotate PDF - Rotate PDF Pages Online Free',
      seoDescription: 'Fix upside-down or misaligned scans. Select individual pages or rotate the entire document easily.',
      features: ['Clockwise, counter-clockwise & inverted', 'Rotate select pages list', 'Preserve text layers and forms', 'No watermarks or quality loss']
    },
    {
      id: 'compress-pdf',
      name: 'Compress PDF',
      description: 'Reduce PDF document sizes client-side while preserving crystal-clear resolution quality.',
      category: 'organize',
      icon: 'compress-pdf',
      seoTitle: 'Compress PDF Online - Shrink PDF File Size Free',
      seoDescription: 'Reduce storage consumption of PDF attachments. Strips administrative overhead streams to optimize size.',
      features: ['Optimize unused object streams', 'Retain perfect reading typography', 'Two tier compression strength parameters', 'Zero server load delays']
    },
    {
      id: 'add-page-numbers',
      name: 'Add Page Numbers',
      description: 'Incorporate customized, formatted page numbering in chosen locations of your document sheets.',
      category: 'edit',
      icon: 'add-page-numbers',
      seoTitle: 'Add Page Numbers to PDF - Format PDF Pages Free',
      seoDescription: 'Format multipage documents with customized page numbering. Configure header, footer, margins, and starting indices.',
      features: ['Adjustable margins (Bottom-Center, Top-Right)', 'Configurable start index counters', 'Clean Helvetica font presentation', 'Preserve master dimensions']
    },
    {
      id: 'add-watermark',
      name: 'Add Watermark',
      description: 'Embed customized text watermarks (e.g. CONFIDENTIAL) with adjustable opacity, angle, and size.',
      category: 'edit',
      icon: 'add-watermark',
      seoTitle: 'Watermark PDF - Add Text Watermarks to PDF Online',
      seoDescription: 'Brand or secure your documents with customized watermarks. Control sizing, transparent layers, angles, and color layouts.',
      features: ['Custom warning texts (e.g. COPY, VOID)', 'Sizing, transparency & rotational angles', 'Multi-color layouts (Red, Slate, Black)', 'Instant overlay stamping']
    },
    {
      id: 'protect-pdf',
      name: 'Protect PDF',
      description: 'Encrypt your documents with standard user opening passcode parameters to lock secure data.',
      category: 'security',
      icon: 'protect-pdf',
      seoTitle: 'Protect PDF - Encrypt PDF with Password Free',
      seoDescription: 'Encrypt PDF files with robust browser encryption. Force password authentication on standard document viewers.',
      features: ['User passcode lock encryption', 'Owner permission administrative settings', 'Standard cryptographies', 'Secure HIPAA compliance']
    },
    {
      id: 'unlock-pdf',
      name: 'Unlock PDF',
      description: 'Strip opening password lock encryptions from protected PDFs if you know the credentials.',
      category: 'security',
      icon: 'unlock-pdf',
      seoTitle: 'Unlock PDF - Remove Password from PDF Free',
      seoDescription: 'Remove password restrictions from encrypted PDFs. Securely decrypt document streams inside your browser thread.',
      features: ['Decryption opening passcode verification', 'Strips future security wall prompts', 'Maintains structural compliance', '100% in-browser offline decryption']
    },
    {
      id: 'sign-pdf',
      name: 'Sign PDF',
      description: 'Draw custom electronic signatures using mouse/touch and stamp them onto any PDF sheet.',
      category: 'edit',
      icon: 'sign-pdf',
      seoTitle: 'Sign PDF Online - Free Electronic Signatures Tool',
      seoDescription: 'Draw, type, and stamp legally binding signatures onto your PDFs. Fully private, zero signature file transmission.',
      features: ['Interactive Canvas drawing signature pad', 'Coordinates placement positioning (X, Y)', 'Configure signature widths & page targets', 'No cookie logs or document traces']
    },
    {
      id: 'organize-pdf',
      name: 'Organize PDF',
      description: 'Reorganize, reorder, and arrange the page order layout sequence of your PDF document.',
      category: 'organize',
      icon: 'organize-pdf',
      seoTitle: 'Organize PDF Pages - Reorder PDF Online Free',
      seoDescription: 'Rearrange page indexing sequences easily. Create customized layouts by sorting sheets inside browser memory.',
      features: ['Comma-separated order sequence customizer', 'Reorganize multiple pages instantly', 'Perfect vector bindings', 'Instant layout rendering export']
    },
    {
      id: 'crop-pdf',
      name: 'Crop PDF',
      description: 'Modify and crop the visible crop box dimensions of your PDF pages visually.',
      category: 'edit',
      icon: 'crop-pdf',
      seoTitle: 'Crop PDF Online - Crop PDF Page Dimensions Free',
      seoDescription: 'Trim margins or crop specific regions of PDF documents. Choose to apply boundaries to select or all pages.',
      features: ['Adjustable crop dimensions coordinates', 'Apply to all sheets or single index', 'Interactive crop margins layout', 'Standardizes file presentation']
    },
    {
      id: 'compare-pdf',
      name: 'Compare PDF',
      description: 'Analyze and compare layout structures, sizes, and orientations of two PDFs side-by-side.',
      category: 'security',
      icon: 'compare-pdf',
      seoTitle: 'Compare PDF Files - Analyze Differences Online Free',
      seoDescription: 'Compare document geometries, page counts, rotations, and media sizing constraints side-by-side locally.',
      features: ['Side-by-side structural comparison', 'Extract page geometries differences logs', '100% safe parallel loading', 'Verify integrity alignments']
    }
  ];

  const handleSelectTool = (toolId: string) => {
    const t = tools.find(x => x.id === toolId);
    if (t) {
      setSelectedTool(t);
      setView('tool');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackToDashboard = () => {
    setSelectedTool(null);
    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: PageView) => {
    setView(view);
    setSelectedPostId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="master-app-container" className="min-h-screen flex flex-col bg-slate-50/50">
      
      {/* Header navbar */}
      <Navbar 
        currentView={currentView} 
        setView={handleNavigate} 
        onSelectTool={handleSelectTool}
        tools={tools}
      />

      {/* Main Content Sections */}
      <main id="main-content-flow" className="flex-grow">
        
        {currentView === 'home' && (
          <div className="space-y-4">
            
            {/* Visual Hero Feature Intro banner */}
            <section id="hero-marketing-intro" className="relative py-12 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white overflow-hidden border-b border-slate-800">
              <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:16px_16px]" />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
                
                <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 px-4 py-1.5 rounded-full text-indigo-400 text-xs font-bold uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5" /> Zero Server Traces. Fully In-Browser WASM.
                </div>
                
                <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-none max-w-4xl mx-auto">
                  Premium Tools for Modern Document Workflows
                </h1>
                
                <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
                  Experience Adobe Acrobat level features at zero cost. PDFSuite runs completely client-side. Convert, crop, encrypt, sign, rotate, or reorder files with 100% absolute privacy. No signup required.
                </p>

                {/* Grid of stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-6 border-t border-slate-800/80">
                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 text-center">
                    <span className="text-2xl sm:text-3xl font-black text-indigo-400 block tracking-tight">18+</span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Free Tools Working</span>
                  </div>
                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 text-center">
                    <span className="text-2xl sm:text-3xl font-black text-indigo-400 block tracking-tight">100%</span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Client-Side WASM</span>
                  </div>
                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 text-center">
                    <span className="text-2xl sm:text-3xl font-black text-indigo-400 block tracking-tight">No Login</span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Required Forever</span>
                  </div>
                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 text-center">
                    <span className="text-2xl sm:text-3xl font-black text-indigo-400 block tracking-tight">4.9/5</span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">User Satisfaction</span>
                  </div>
                </div>

              </div>
            </section>

            {/* Main Interactive Tool Grid */}
            <ToolGrid 
              tools={tools} 
              onSelectTool={handleSelectTool} 
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />

            {/* Quick SEO Selling points section */}
            <section id="trust-details" className="bg-white border-t border-b border-slate-100 py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center sm:text-left">
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                    <Shield className="w-6 h-6" />
                  </div>
                  <h4 className="font-display font-bold text-lg text-slate-900">Zero Trust Privacy Architecture</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    Corporate firewalls love PDFSuite. Since our engines compile files locally in RAM, we bypass standard proxy limits, ensuring your confidential financial balances and invoices never leave your terminal.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <h4 className="font-display font-bold text-lg text-slate-900">Perfect Layout Compiles</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    Other online tools disrupt vector grids or shift fonts. Our custom Javascript binary parsers map original layout properties with pristine precision. Text fields, lines, and layers remain sharp.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                    <Users className="w-6 h-6" />
                  </div>
                  <h4 className="font-display font-bold text-lg text-slate-900">No Account Gates</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    No credit cards, subscription popups, daily caps, or cookies prompts block your work. Process single or batch documents immediately whenever you need them.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {currentView === 'tool' && selectedTool && (
          <ToolWrapper 
            tool={selectedTool} 
            onBack={handleBackToDashboard} 
          />
        )}

        {currentView === 'blog' && (
          <BlogSection 
            onSelectTool={handleSelectTool}
            selectedPostId={selectedPostId}
            setSelectedPostId={setSelectedPostId}
          />
        )}

        {currentView === 'reviews' && (
          <ReviewsSection 
            tools={tools} 
          />
        )}

      </main>

      {/* Footer component */}
      <Footer 
        tools={tools} 
        onSelectTool={handleSelectTool} 
        setView={handleNavigate}
      />

    </div>
  );
}
