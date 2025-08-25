import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";

interface PDFViewerProps {
  fileId: string;
  zoom: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onTextSelection: (text: string) => void;
}

export default function PDFViewer({ 
  fileId, 
  zoom, 
  currentPage, 
  onPageChange, 
  onTextSelection 
}: PDFViewerProps) {
  const [highlightedText, setHighlightedText] = useState<string>("");
  const viewerRef = useRef<HTMLDivElement>(null);

  const handleTextSelect = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      const selectedText = selection.toString().trim();
      setHighlightedText(selectedText);
      onTextSelection(selectedText);
    }
  };

  // Mock PDF content - in a real app, this would be rendered from actual PDF data
  const mockContent = [
    {
      title: "Chapter 5: Integration Techniques",
      content: "Integration by parts is a technique used to integrate products of functions. The formula is ∫u dv = uv - ∫v du, where u and dv are chosen strategically to simplify the integral."
    },
    {
      title: "5.1 Integration by Parts Formula",
      content: "When we have an integral of the form ∫f(x)g(x)dx where neither function is easily integrated, we can use integration by parts. This technique is particularly useful when one function becomes simpler when differentiated."
    },
    {
      title: "Example Problem",
      content: "Find ∫x·e^x dx. Let u = x and dv = e^x dx. Then du = dx and v = e^x. Applying the formula: ∫x·e^x dx = x·e^x - ∫e^x dx = x·e^x - e^x + C = e^x(x-1) + C"
    }
  ];

  return (
    <div 
      ref={viewerRef}
      className="pdf-viewer h-full"
      style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}
      data-testid="pdf-viewer"
    >
      <div className="pdf-page h-full p-6 bg-white" onMouseUp={handleTextSelect}>
        {/* Mock mathematics textbook page */}
        <div className="relative">
          <img 
            src="https://images.unsplash.com/photo-1635070041078-e363dbe005cb?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&h=1200" 
            alt="Mathematics textbook page with equations" 
            className="w-full h-auto rounded shadow-sm"
            data-testid="pdf-page-image"
          />
          
          {/* Overlay content for demonstration */}
          <div className="absolute inset-0 p-8 space-y-6 text-gray-800 bg-white/90">
            {mockContent.map((section, index) => (
              <div key={index} className="space-y-2">
                <h3 className="text-lg font-bold text-gray-900">{section.title}</h3>
                <p 
                  className="text-sm leading-relaxed cursor-text select-text hover:bg-yellow-100 transition-colors p-2 rounded"
                  data-testid={`text-section-${index}`}
                >
                  {section.content}
                </p>
              </div>
            ))}
          </div>

          {/* Highlighted text overlay */}
          {highlightedText && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
              <div 
                className="highlight-selection px-4 py-2 rounded-lg shadow-lg border border-yellow-400"
                data-testid="highlighted-text"
              >
                <p className="text-sm font-medium">Selected: "{highlightedText}"</p>
                <p className="text-xs text-gray-600 mt-1">Click translate or summarize in the AI panel</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-6 flex justify-center space-x-4">
          <button
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="prev-page"
          >
            Previous Page
          </button>
          <button
            onClick={() => onPageChange(currentPage + 1)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
            data-testid="next-page"
          >
            Next Page
          </button>
        </div>
      </div>
    </div>
  );
}
