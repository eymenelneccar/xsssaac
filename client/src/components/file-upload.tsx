import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { CloudUpload, X, FileText, AlertCircle } from "lucide-react";

interface FileUploadProps {
  onFileUploaded?: () => void;
}

export default function FileUpload({ onFileUploaded }: FileUploadProps) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      return response.json();
    },
    onSuccess: () => {
      setTimeout(() => {
        setUploadProgress(0);
        onFileUploaded?.();
        toast({
          title: "Success",
          description: "File uploaded successfully!",
        });
      }, 500);
    },
    onError: (error: Error) => {
      setUploadProgress(0);
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  }, [uploadMutation]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: false,
  });

  const isUploading = uploadMutation.isPending;

  return (
    <div className="space-y-4" data-testid="file-upload">
      <div
        {...getRootProps()}
        className={`
          file-upload-area rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-primary bg-primary/5' : ''}
          ${isUploading ? 'pointer-events-none opacity-50' : ''}
        `}
        data-testid="drop-zone"
      >
        <input {...getInputProps()} />
        
        {isUploading ? (
          <div className="space-y-4">
            <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">Uploading...</h4>
              <Progress value={uploadProgress} className="w-64 mx-auto" />
              <p className="text-sm text-gray-500 mt-2">{uploadProgress}% complete</p>
            </div>
          </div>
        ) : (
          <>
            <CloudUpload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">
              {isDragActive ? "Drop files here" : "Drop files here to upload"}
            </h4>
            <p className="text-gray-500 mb-4">or click to browse your computer</p>
            <Button className="btn-primary" data-testid="browse-files">
              Browse Files
            </Button>
            <p className="text-xs text-gray-400 mt-3">
              Supports: PDF, DOC, DOCX, TXT (Max: 50MB)
            </p>
          </>
        )}
      </div>

      {/* File rejection errors */}
      {fileRejections.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-red-900 mb-1">Upload Error</h4>
              {fileRejections.map((rejection, index) => (
                <div key={index} className="text-sm text-red-700">
                  <p className="font-medium">{rejection.file.name}</p>
                  <ul className="list-disc list-inside space-y-1">
                    {rejection.errors.map((error, errorIndex) => (
                      <li key={errorIndex}>
                        {error.code === 'file-too-large' 
                          ? 'File is too large. Maximum size is 50MB.'
                          : error.code === 'file-invalid-type'
                          ? 'Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'
                          : error.message
                        }
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
