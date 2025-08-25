import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import type { File } from "@shared/schema";

interface PDFReaderProps {
  fileId: string;
  zoom: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onTextSelection: (text: string) => void;
  onProgressUpdate?: (progress: number, currentPage: number) => void;
}

export default function PDFReader({ 
  fileId, 
  zoom, 
  currentPage, 
  onPageChange, 
  onTextSelection,
  onProgressUpdate 
}: PDFReaderProps) {
  const [selectedText, setSelectedText] = useState<string>("");
  const [selectionRange, setSelectionRange] = useState<Range | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const readerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: file } = useQuery<File>({
    queryKey: ["/api/files", fileId],
    enabled: !!fileId
  });

  const updateProgressMutation = useMutation({
    mutationFn: async ({ progress, currentPage }: { progress: number; currentPage: number }) => {
      const response = await apiRequest("PATCH", `/api/files/${fileId}/progress`, {
        progress,
        currentPage
      });
      return response.json();
    },
    onSuccess: (data) => {
      onProgressUpdate?.(data.progress, data.currentPage);
    },
  });

  // Mock PDF content for demonstration - replace with actual PDF rendering
  const mockPages = [
    {
      pageNumber: 1,
      title: "Chapter 1: Introduction to Advanced Mathematics",
      content: [
        "Mathematics is the language of science and engineering. In this comprehensive guide, we will explore advanced mathematical concepts that form the foundation of modern analytical thinking.",
        "The study of calculus, linear algebra, and differential equations provides the tools necessary for understanding complex systems and solving real-world problems.",
        "Integration by parts is a fundamental technique in calculus that allows us to evaluate integrals of products of functions. The formula is ∫u dv = uv - ∫v du."
      ]
    },
    {
      pageNumber: 2,
      title: "1.1 Integration Techniques",
      content: [
        "When we encounter integrals that cannot be solved by basic antiderivation, we must employ various integration techniques.",
        "The method of integration by parts is particularly useful when dealing with products of polynomials and exponential, logarithmic, or trigonometric functions.",
        "Example: Find ∫x·e^x dx. Let u = x and dv = e^x dx. Then du = dx and v = e^x. Applying the formula: ∫x·e^x dx = x·e^x - ∫e^x dx = x·e^x - e^x + C = e^x(x-1) + C"
      ]
    },
    {
      pageNumber: 3,
      title: "1.2 Advanced Applications",
      content: [
        "The applications of integration extend far beyond simple area calculations. In physics, integration is used to find quantities like work, energy, and momentum.",
        "In engineering, integration helps solve problems related to fluid dynamics, structural analysis, and signal processing.",
        "The fundamental theorem of calculus establishes the relationship between differentiation and integration, providing a powerful framework for solving complex problems."
      ]
    }
  ];

  const currentPageData = mockPages.find(page => page.pageNumber === currentPage) || mockPages[0];
  const totalPages = file?.totalPages || mockPages.length;

  const handleTextSelect = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      const selectedText = selection.toString().trim();
      const range = selection.getRangeAt(0);
      
      setSelectedText(selectedText);
      setSelectionRange(range);
      onTextSelection(selectedText);
      
      // Update reading progress based on page
      const progress = Math.round((currentPage / totalPages) * 100);
      updateProgressMutation.mutate({ progress, currentPage });
    }
  };

  const handlePageNavigation = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      onPageChange(newPage);
      setSelectedText("");
      setSelectionRange(null);
      
      // Update progress
      const progress = Math.round((newPage / totalPages) * 100);
      updateProgressMutation.mutate({ progress, currentPage: newPage });
    }
  };

  const clearSelection = () => {
    window.getSelection()?.removeAllRanges();
    setSelectedText("");
    setSelectionRange(null);
    onTextSelection("");
  };

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [fileId, currentPage]);

  if (isLoading) {
    return (
      <div className="pdf-viewer h-full flex items-center justify-center bg-gray-100 rounded-b-xl">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading PDF content...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={readerRef}
      className="pdf-viewer h-full"
      style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}
      data-testid="pdf-reader-content"
    >
      <div className="pdf-page h-full bg-white overflow-y-auto" onMouseUp={handleTextSelect}>
        <div className="p-8 max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-8 pb-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl font-bold text-gray-900" data-testid="page-title">
                {currentPageData.title}
              </h1>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <FileText className="w-4 h-4" />
                <span>Page {currentPage} of {totalPages}</span>
              </div>
            </div>
            <Progress value={(currentPage / totalPages) * 100} className="h-1" />
          </div>

          {/* Page Content */}
          <div className="space-y-6">
            {currentPageData.content.map((paragraph, index) => (
              <p 
                key={index}
                className="text-gray-800 leading-relaxed text-justify cursor-text select-text hover:bg-gray-50 p-3 rounded transition-colors"
                data-testid={`paragraph-${index}`}
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* Mathematical Formulas (if applicable) */}
          {currentPage === 2 && (
            <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-900 mb-4">Key Formula</h3>
              <div className="bg-white p-4 rounded border font-mono text-center">
                ∫u dv = uv - ∫v du
              </div>
              <p className="text-sm text-blue-700 mt-2">
                Integration by parts formula - fundamental technique for solving complex integrals
              </p>
            </div>
          )}

          {/* Selected Text Highlight */}
          {selectedText && (
            <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
              <div className="highlight-selection px-4 py-3 rounded-lg shadow-lg border border-yellow-400 bg-yellow-100 max-w-sm">
                <p className="text-sm font-medium text-gray-900 mb-2">
                  Selected Text:
                </p>
                <p className="text-sm text-gray-700 mb-3 line-clamp-3">
                  "{selectedText}"
                </p>
                <p className="text-xs text-gray-600">
                  Use the AI Assistant panel to translate or summarize this text
                </p>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={clearSelection}
                  className="mt-2 pointer-events-auto"
                  data-testid="clear-selection"
                >
                  Clear Selection
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Page Navigation */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <Button
              variant="outline"
              onClick={() => handlePageNavigation(currentPage - 1)}
              disabled={currentPage <= 1}
              data-testid="prev-page-button"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              
              {/* Page Input */}
              <div className="flex items-center space-x-2">
                <label htmlFor="page-input" className="text-sm text-gray-600">
                  Go to:
                </label>
                <input
                  id="page-input"
                  type="number"
                  min="1"
                  max={totalPages}
                  value={currentPage}
                  onChange={(e) => {
                    const page = parseInt(e.target.value);
                    if (page >= 1 && page <= totalPages) {
                      handlePageNavigation(page);
                    }
                  }}
                  className="w-16 px-2 py-1 text-sm border border-gray-300 rounded text-center"
                  data-testid="page-input"
                />
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => handlePageNavigation(currentPage + 1)}
              disabled={currentPage >= totalPages}
              data-testid="next-page-button"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
