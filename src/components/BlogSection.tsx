import React, { useState } from 'react';
import { BlogPost } from '../types';
import { BookOpen, Calendar, Clock, User, ArrowLeft, Search, Tag, Share2, Bookmark, CheckCircle } from 'lucide-react';

interface BlogSectionProps {
  onSelectTool: (id: string) => void;
  selectedPostId: string | null;
  setSelectedPostId: (id: string | null) => void;
}

export default function BlogSection({ onSelectTool, selectedPostId, setSelectedPostId }: BlogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const blogPosts: BlogPost[] = [
    {
      id: 'secure-pdf-conversions',
      title: 'How to Keep Your Files Safe: The Definitive Guide to Client-Side PDF Conversions',
      slug: 'secure-pdf-conversions',
      excerpt: 'Discover why standard online PDF converters pose massive data privacy risks, and how local client-side rendering ensures your documents never leave your computer.',
      date: 'June 26, 2026',
      author: 'Aria Sterling',
      category: 'Security',
      readTime: '6 min read',
      tags: ['Privacy', 'PDF Security', 'Data Protection'],
      content: `
<h2>Why Traditional Online Converters are Dangerous</h2>
<p>Every day, millions of users upload sensitive financial statements, tax forms, medical records, and legal contracts to "free" online PDF converters. What most people don’t realize is that these services copy your documents to third-party cloud servers. This exposes you to several critical vulnerabilities:</p>
<ul>
  <li><strong>Server Breaches:</strong> Hackers regularly target file-conversion storage caches containing unencrypted user documents.</li>
  <li><strong>Data Profiling:</strong> Many free tools monetize by selling parsed data elements or metadata to analytics brokers.</li>
  <li><strong>Compliance Failures:</strong> Uploading customer or patient data to external servers violates HIPAA, GDPR, and CCPA standards.</li>
</ul>

<div class="bg-indigo-50 border-l-4 border-indigo-600 p-4 my-6 rounded-r-xl">
  <strong class="text-indigo-900 block mb-1">💡 What is Client-Side Conversion?</strong>
  <p class="text-indigo-800 text-sm m-0">Client-side processing means the file manipulation calculations are executed locally inside your browser's sandboxed virtual environment using WebAssembly (WASM) and high-speed JavaScript compilation. No data is sent over the network. Your files remain completely offline on your device.</p>
</div>

<h2>How PDFSuite Secures Your Document Lifecycle</h2>
<p>At PDFSuite, we built our tools with a <strong>zero-trust architecture</strong>. We don't have a file-upload server because we don't need one. Our compiler runs 100% in your local browser sandbox:</p>
<ol>
  <li><strong>Local Parsing:</strong> When you drag a file into PDFSuite, the browser reads the raw bytes directly into local memory.</li>
  <li><strong>Client-Side Compilation:</strong> Using high-performance packages like <code>pdf-lib</code>, our browser-side compiler merges, rotates, crops, or protects your document.</li>
  <li><strong>Instant Download:</strong> The processed binary is downloaded as a Blob URL directly from your browser memory to your hard drive.</li>
</ol>

<h2>Ensuring Corporate and Personal Compliance</h2>
<p>Whether you are handling confidential client invoices or signing a mortgage agreement, privacy is a fundamental right, not a paid feature. By switching to a local tool like PDFSuite, you instantly align with the strictest safety guidelines, preserving complete anonymity with no logins required.</p>
      `
    },
    {
      id: 'convert-jpg-png-heic-to-pdf',
      title: 'Convert HEIC, PNG & JPG Images to PDF Instantly without Quality Loss',
      slug: 'convert-jpg-png-heic-to-pdf',
      excerpt: 'A step-by-step guide to converting mobile photos, including Apple\'s high-efficiency HEIC format, into standardized, high-quality, lightweight PDFs.',
      date: 'June 20, 2026',
      author: 'Marcus Vance',
      category: 'Tutorials',
      readTime: '5 min read',
      tags: ['Format Guide', 'HEIC', 'Image Convert'],
      content: `
<h2>The Problem with Modern Image Sharing</h2>
<p>Modern smartphones capture beautiful, highly detailed photos. However, sharing these photos across different devices often results in formatting nightmares. Apple uses the advanced <strong>HEIC (High-Efficiency Image Container)</strong> format to save storage, which Windows and Android machines cannot read natively. Standard formats like PNG can be extremely heavy and slow to load.</p>
<p>Converting these formats into a unified <strong>Portable Document Format (PDF)</strong> is the industry-standard solution for portfolio submissions, document filing, and sharing homework assignments.</p>

<h2>Step-by-Step: Converting Photos using PDFSuite</h2>
<p>Converting your photos shouldn't require installing bulky software or registering for accounts. Here is how you can do it in under 10 seconds using our local suite:</p>
<ul>
  <li><strong>Step 1:</strong> Select the tool corresponding to your file type (e.g., <button class="text-indigo-600 hover:underline font-semibold" onclick="document.getElementById('tool-card-jpg-to-pdf').click();">JPG to PDF</button> or <button class="text-indigo-600 hover:underline font-semibold" onclick="document.getElementById('tool-card-heic-to-pdf').click();">HEIC to PDF</button>).</li>
  <li><strong>Step 2:</strong> Drag and drop your images into the designated conversion zone.</li>
  <li><strong>Step 3:</strong> Configure your margins, page orientation (Portrait or Landscape), and fit size.</li>
  <li><strong>Step 4:</strong> Click the "Convert Files" button. Our engine will compress the images and bind them into a single PDF.</li>
  <li><strong>Step 5:</strong> Click download. Your file is compiled instantly.</li>
</ul>

<div class="bg-emerald-50 border-l-4 border-emerald-600 p-4 my-6 rounded-r-xl">
  <strong class="text-emerald-900 block mb-1">🔥 Optimization Tip: High Contrast</strong>
  <p class="text-emerald-800 text-sm m-0">When converting text-based document snapshots, increase the contrast before compilation. This ensures the output PDF is razor-sharp and easily searchable/readable.</p>
</div>

<h2>What Makes PDFSuite Unique?</h2>
<p>Most converters degrade image quality or add annoying watermarks to pressure you into purchasing premium memberships. PDFSuite preserves every single pixel of your original photo while optimizing compression to keep the final document lightweight for email attachments.</p>
      `
    },
    {
      id: 'ultimate-pdf-organization-tips',
      title: 'Mastering PDF Management: How to Merge, Split, and Reorder Pages Easily',
      slug: 'ultimate-pdf-organization-tips',
      excerpt: 'Learn professional workflows for organizing scattered documents, extracting specific pages, and merging complex files without paying for expensive Acrobat licenses.',
      date: 'June 15, 2026',
      author: 'Elena Rostova',
      category: 'Productivity',
      readTime: '4 min read',
      tags: ['Workflows', 'Merge PDF', 'Organize'],
      content: `
<h2>Stop Overpaying for Adobe Acrobat</h2>
<p>For years, Adobe Acrobat has held a monopoly over basic PDF organizing features, charging expensive monthly fees just to move page 3 to page 1. Fortunately, modern web architectures have unlocked these capabilities directly inside the browser. You don't need a heavy desktop client to reorganize your business portfolios.</p>

<h2>Common PDF Organization Workflows</h2>
<p>Managing files efficiently involves three core pillars:</p>

<h3>1. Merging Documents</h3>
<p>When assembling monthly reports, you often have separate spreadsheets, design layouts, and written sections. Use the <button class="text-indigo-600 hover:underline font-semibold" onclick="document.getElementById('tool-card-merge-pdf').click();">Merge PDF</button> tool to combine all of these into a single cohesive report. You can easily drag and drop files to rearrange their master order before rendering.</p>

<h3>2. Splitting and Extracting</h3>
<p>Imagine receiving a 100-page lease agreement but only needing the 2 signature pages. Rather than sharing the massive file, use the <button class="text-indigo-600 hover:underline font-semibold" onclick="document.getElementById('tool-card-extract-pages').click();">Extract Pages</button> tool to extract exactly the pages you need. You can also split files by custom comma-separated page ranges (e.g., 1-5, 12, 18-20).</p>

<h3>3. Visual Organizing</h3>
<p>Sometimes you need a visual preview of your pages to rearrange them. The <button class="text-indigo-600 hover:underline font-semibold" onclick="document.getElementById('tool-card-organize-pdf').click();">Organize PDF</button> tool offers a beautiful drag-and-drop thumbnail grid. Swap pages, rotate misaligned landscape charts, and delete blank spacer pages with single clicks.</p>

<div class="bg-amber-50 border-l-4 border-amber-500 p-4 my-6 rounded-r-xl">
  <strong class="text-amber-900 block mb-1">🔐 Secure Signatures</strong>
  <p class="text-amber-800 text-sm m-0">Need to execute your document after organizing? Use our free visual signing tool to securely type, draw, or stamp your authorized electronic signature anywhere on the PDF canvas with absolute local protection.</p>
</div>

<h2>Transform Your Productivity Today</h2>
<p>By learning these three simple workflows, you can cut document management overhead down to seconds. Say goodbye to heavy installations and tedious logins. Your files are processed instantly with PDFSuite.</p>
      `
    }
  ];

  const categories = ['All', 'Security', 'Tutorials', 'Productivity'];

  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const selectedPost = blogPosts.find(post => post.id === selectedPostId);

  return (
    <section id="blog-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {selectedPost ? (
        // Read Post View
        <div id="blog-read-view" className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-100 p-6 sm:p-10 premium-shadow animate-in fade-in slide-in-from-bottom-5 duration-300">
          <button
            id="blog-back-button"
            onClick={() => setSelectedPostId(null)}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 font-medium mb-8 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Articles
          </button>

          <div className="flex items-center gap-3 mb-6">
            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-wider">
              {selectedPost.category}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>{selectedPost.readTime}</span>
            </div>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-950 tracking-tight leading-tight mb-6">
            {selectedPost.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-8 text-xs text-slate-500 font-medium">
            <div className="flex items-center gap-5">
              <span className="flex items-center gap-1.5">
                <User className="w-4 h-4 text-slate-400" />
                By {selectedPost.author}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                {selectedPost.date}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full text-[11px] font-bold border border-emerald-100">
                <CheckCircle className="w-3 h-3 text-emerald-600" /> Verified Guide
              </span>
            </div>
          </div>

          {/* Post Content */}
          <div 
            className="prose prose-slate max-w-none text-slate-700 leading-relaxed space-y-5"
            dangerouslySetInnerHTML={{ __html: selectedPost.content }}
          />

          {/* Tags Footer */}
          <div className="border-t border-slate-100 mt-10 pt-6 flex flex-wrap gap-2">
            {selectedPost.tags.map((tag, i) => (
              <span key={i} className="flex items-center gap-1 text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                {tag}
              </span>
            ))}
          </div>

          {/* Quick Tool Suggestions CTA */}
          <div className="mt-12 bg-gradient-to-br from-indigo-50 to-slate-50/50 rounded-2xl border border-indigo-100 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="font-display font-bold text-lg text-slate-900 mb-1">Ready to secure your files?</h4>
              <p className="text-xs text-slate-600">Try our 100% free, browser-based JPG to PDF and HEIC converter right now.</p>
            </div>
            <button
              id="blog-cta-merge-pdf"
              onClick={() => onSelectTool('jpg-to-pdf')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all premium-shadow cursor-pointer"
            >
              Launch Photo Converter
            </button>
          </div>
        </div>
      ) : (
        // Grid View
        <div className="space-y-10 animate-in fade-in duration-300">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-950 tracking-tight">
              SaaS Guides, Tutorials & AI Workflow Tips
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Understand document security, high-efficiency media compression, and custom client-side PDF architectures. Written by web-security experts.
            </p>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 premium-shadow">
            {/* Category Tabs */}
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl w-full sm:w-auto overflow-x-auto">
              {categories.map((cat, i) => (
                <button
                  key={i}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeCategory === cat ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search guides..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50/50 border border-slate-200/80 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.length > 0 ? (
              filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col justify-between hover:border-indigo-200 transition-all duration-300 premium-shadow premium-shadow-hover"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        {post.category}
                      </span>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                        <Clock className="w-3 h-3" />
                        <span>{post.readTime}</span>
                      </div>
                    </div>

                    <h3 
                      onClick={() => setSelectedPostId(post.id)}
                      className="font-display font-bold text-lg text-slate-950 tracking-tight leading-snug cursor-pointer hover:text-indigo-600 transition-all"
                    >
                      {post.title}
                    </h3>

                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="border-t border-slate-50 mt-5 pt-4 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-300" />
                      {post.author}
                    </span>
                    <button
                      onClick={() => setSelectedPostId(post.id)}
                      className="text-indigo-600 hover:text-indigo-700 font-semibold cursor-pointer flex items-center gap-0.5"
                    >
                      Read Full Guide &rarr;
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="col-span-full py-16 text-center space-y-3">
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No guides matching your filters</p>
                <p className="text-xs text-slate-400">Try adjusting your search criteria or resetting categories.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
