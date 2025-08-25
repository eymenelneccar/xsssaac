import { useState } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PDFViewer from "@/components/pdf-viewer";
import AIAssistant from "@/components/ai-assistant";
import { ZoomIn, ZoomOut, Search } from "lucide-react";
import type { File } from "@shared/schema";

export default function PDFReader() {
  const params = useParams();
  const fileId = params.fileId;
  const [selectedText, setSelectedText] = useState("");
  const [zoom, setZoom] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);

  const { data: file } = useQuery<File>({
    queryKey: ["/api/files", fileId],
    enabled: !!fileId
  });

  const handleTextSelection = (text: string) => {
    setSelectedText(text);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50));
  };

  if (!fileId) {
    return (
      <div className="text-center py-12" data-testid="no-file-selected">
        <h3 className="text-lg font-medium text-gray-900 mb-2">No file selected</h3>
        <p className="text-gray-500">Please select a file from your library to start reading</p>
      </div>
    );
  }

  return (
    <div className="h-full space-y-6" data-testid="pdf-reader">
      <div className="flex h-[calc(100vh-12rem)] space-x-6">
        {/* PDF Viewer */}
        <div className="flex-1">
          <Card className="h-full">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900" data-testid="file-title">
                {file?.originalName || "Loading..."}
              </h3>
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-500" data-testid="page-info">
                  Page {currentPage} of {file?.totalPages || "?"}
                </span>
                <div className="flex items-center space-x-1">
                  <Button size="sm" variant="ghost" onClick={handleZoomOut} data-testid="zoom-out">
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <span className="text-sm px-2" data-testid="zoom-level">{zoom}%</span>
                  <Button size="sm" variant="ghost" onClick={handleZoomIn} data-testid="zoom-in">
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
            <CardContent className="p-0 h-[calc(100%-4rem)]">
              <PDFViewer
                fileId={fileId}
                zoom={zoom}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                onTextSelection={handleTextSelection}
              />
            </CardContent>
          </Card>
        </div>

        {/* AI Assistant Panel */}
        <div className="w-96">
          <AIAssistant selectedText={selectedText} />
        </div>
      </div>
    </div>
  );
}
