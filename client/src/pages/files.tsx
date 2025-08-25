import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import FileUpload from "@/components/file-upload";
import { FileText, Plus, Layers, HelpCircle, BookOpen, CheckCircle, Scissors } from "lucide-react";
import type { File } from "@shared/schema";

export default function Files() {
  const [showUpload, setShowUpload] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: files = [], isLoading } = useQuery<File[]>({
    queryKey: ["/api/files"]
  });

  const generateFlashcardsMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await apiRequest("POST", "/api/ai/generate-flashcards", {
        fileId,
        content: "Sample content for flashcard generation",
        difficulty: "medium"
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Flashcards generated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate flashcards",
        variant: "destructive",
      });
    },
  });

  const generateQuizMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await apiRequest("POST", "/api/ai/generate-quiz", {
        fileId,
        content: "Sample content for quiz generation",
        difficulty: "medium",
        questionCount: 5
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Quiz generated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/quizzes"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate quiz",
        variant: "destructive",
      });
    },
  });

  const handleFileUploaded = () => {
    setShowUpload(false);
    queryClient.invalidateQueries({ queryKey: ["/api/files"] });
    toast({
      title: "Success",
      description: "File uploaded successfully!",
    });
  };

  return (
    <div className="space-y-6" data-testid="files-page">
      <Card>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900">My Files</h3>
            <div className="flex items-center space-x-3">
              <Button 
                onClick={() => setShowUpload(!showUpload)}
                className="btn-primary"
                data-testid="upload-file-button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Upload File
              </Button>
              <Button variant="outline" data-testid="split-pdf-button">
                <Scissors className="w-4 h-4 mr-2" />
                Split PDF
              </Button>
            </div>
          </div>
        </div>

        {/* Upload Area */}
        {showUpload && (
          <div className="p-6 border-b border-gray-200">
            <FileUpload onFileUploaded={handleFileUploaded} />
          </div>
        )}

        {/* Files List */}
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center justify-between p-4 bg-gray-100 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-300 rounded-lg"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-300 rounded w-48"></div>
                        <div className="h-3 bg-gray-300 rounded w-32"></div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <div className="w-20 h-8 bg-gray-300 rounded"></div>
                      <div className="w-16 h-8 bg-gray-300 rounded"></div>
                      <div className="w-12 h-8 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : files.length > 0 ? (
            <div className="space-y-4">
              {files.map((file: any) => (
                <div key={file.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-red-100 rounded-lg">
                      <FileText className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900" data-testid={`file-name-${file.id}`}>
                        {file.originalName}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {(file.fileSize / (1024 * 1024)).toFixed(1)} MB • 
                        Uploaded {new Date(file.uploadedAt).toLocaleDateString()} • 
                        {file.progress}% completed
                      </p>
                      <div className="flex items-center mt-2 space-x-1">
                        <Progress value={file.progress} className="w-32 h-2" />
                        <span className="text-xs text-gray-500 ml-2">
                          {file.currentPage}/{file.totalPages || '?'} pages
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200"
                      onClick={() => generateFlashcardsMutation.mutate(file.id)}
                      disabled={generateFlashcardsMutation.isPending}
                      data-testid={`generate-flashcards-${file.id}`}
                    >
                      <Layers className="w-4 h-4 mr-1" />
                      Flashcards
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-green-100 text-green-700 border-green-200 hover:bg-green-200"
                      onClick={() => generateQuizMutation.mutate(file.id)}
                      disabled={generateQuizMutation.isPending}
                      data-testid={`generate-quiz-${file.id}`}
                    >
                      <HelpCircle className="w-4 h-4 mr-1" />
                      Quiz
                    </Button>
                    <Button 
                      size="sm" 
                      className={file.isCompleted ? "bg-green-600 hover:bg-green-700" : "btn-primary"}
                      data-testid={`read-file-${file.id}`}
                    >
                      {file.isCompleted ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Completed
                        </>
                      ) : (
                        <>
                          <BookOpen className="w-4 h-4 mr-1" />
                          Read
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No files uploaded yet</h3>
              <p className="text-gray-500 mb-6">Upload your first PDF, DOC, or TXT file to get started with StudyAI Pro</p>
              <Button 
                onClick={() => setShowUpload(true)}
                className="btn-primary"
                data-testid="upload-first-file"
              >
                <Plus className="w-4 h-4 mr-2" />
                Upload Your First File
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
