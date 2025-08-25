import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import FolderModal from "@/components/folder-modal";
import GeminiModal from "@/components/gemini-modal";
import { FolderPlus, Gem, Play, Download, Share, Folder as FolderIcon, Pause, Volume2 } from "lucide-react";
import { format } from "date-fns";
import type { Folder, AudioSummary } from "@shared/schema";

export default function AudioSummariesPage() {
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showGeminiModal, setShowGeminiModal] = useState(false);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: folders = [], isLoading: foldersLoading } = useQuery<Folder[]>({
    queryKey: ["/api/folders"]
  });

  const { data: audioSummaries = [], isLoading: summariesLoading } = useQuery<AudioSummary[]>({
    queryKey: ["/api/audio-summaries"]
  });

  const deleteFolderMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/folders/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
      toast({
        title: "Success",
        description: "Folder deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete folder",
        variant: "destructive",
      });
    },
  });

  const handlePlayAudio = (audioId: string) => {
    if (playingAudio === audioId) {
      setPlayingAudio(null);
    } else {
      setPlayingAudio(audioId);
      // In a real app, this would start playing the actual audio file
      toast({
        title: "Playing Audio",
        description: "Audio summary is now playing...",
      });
    }
  };

  const handleDownload = (audioId: string, title: string) => {
    // In a real app, this would download the audio file
    toast({
      title: "Download Started",
      description: `Downloading "${title}"...`,
    });
  };

  const handleShare = (audioId: string, title: string) => {
    // In a real app, this would open share options
    toast({
      title: "Share",
      description: `Share link copied for "${title}"`,
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const recentSummaries = audioSummaries.slice(0, 10);
  const folderSummaries = audioSummaries.filter((summary) => summary.folderId);
  const unorganizedSummaries = audioSummaries.filter((summary) => !summary.folderId);

  return (
    <div className="space-y-8" data-testid="audio-summaries-page">
      <Card>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900">Audio Summaries</h3>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowFolderModal(true)}
                data-testid="new-folder-button"
              >
                <FolderPlus className="w-4 h-4 mr-2" />
                New Folder
              </Button>
              <Button
                onClick={() => setShowGeminiModal(true)}
                className="btn-secondary"
                data-testid="gemini-button"
              >
                <Gem className="w-4 h-4 mr-2" />
                Generate with Gemini
              </Button>
            </div>
          </div>
        </div>

        {/* Folders Grid */}
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {foldersLoading ? (
              <>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="p-6 border border-gray-200 rounded-xl">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-8 h-8 bg-gray-300 rounded"></div>
                        <div className="w-12 h-4 bg-gray-300 rounded"></div>
                      </div>
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <>
                {folders.map((folder: any) => {
                  const folderAudioCount = folderSummaries.filter((summary: any) => summary.folderId === folder.id).length;
                  return (
                    <div
                      key={folder.id}
                      className="folder-card"
                      data-testid={`folder-${folder.id}`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <FolderIcon className="w-8 h-8 text-yellow-500" />
                        <span className="text-sm text-gray-500">{folderAudioCount} files</span>
                      </div>
                      <h4 className="font-medium text-gray-900 mb-2">{folder.name}</h4>
                      <p className="text-sm text-gray-500">{folder.description}</p>
                      <div className="mt-4 flex justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteFolderMutation.mutate(folder.id)}
                          disabled={deleteFolderMutation.isPending}
                          className="text-red-600 hover:text-red-700"
                          data-testid={`delete-folder-${folder.id}`}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  );
                })}

                {/* Create New Folder Card */}
                <div
                  className="folder-create"
                  onClick={() => setShowFolderModal(true)}
                  data-testid="create-folder-card"
                >
                  <FolderPlus className="w-8 h-8 text-gray-400 mx-auto mb-4" />
                  <h4 className="font-medium text-gray-600 mb-2">Create New Folder</h4>
                  <p className="text-sm text-gray-500">Organize your audio summaries</p>
                </div>
              </>
            )}
          </div>

          {/* Recent Audio Summaries */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Audio Summaries</h4>
            
            {summariesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex items-center justify-between p-4 bg-gray-100 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-300 rounded w-48"></div>
                          <div className="h-3 bg-gray-300 rounded w-32"></div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <div className="w-8 h-8 bg-gray-300 rounded"></div>
                        <div className="w-8 h-8 bg-gray-300 rounded"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentSummaries.length > 0 ? (
              <div className="space-y-3">
                {recentSummaries.map((summary: any) => (
                  <div key={summary.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-4">
                      <Button
                        size="icon"
                        onClick={() => handlePlayAudio(summary.id)}
                        className={`play-button ${playingAudio === summary.id ? 'bg-red-100 text-red-600 hover:bg-red-200' : ''}`}
                        data-testid={`play-audio-${summary.id}`}
                      >
                        {playingAudio === summary.id ? (
                          <Pause className="w-5 h-5" />
                        ) : (
                          <Play className="w-5 h-5" />
                        )}
                      </Button>
                      <div>
                        <h5 className="font-medium text-gray-900" data-testid={`audio-title-${summary.id}`}>
                          {summary.title}
                        </h5>
                        <p className="text-sm text-gray-500">
                          {summary.duration ? formatDuration(summary.duration) : 'Processing...'} • 
                          Generated {format(new Date(summary.createdAt), 'MMM d, HH:mm')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDownload(summary.id, summary.title)}
                        data-testid={`download-audio-${summary.id}`}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleShare(summary.id, summary.title)}
                        data-testid={`share-audio-${summary.id}`}
                      >
                        <Share className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Volume2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No audio summaries yet</h3>
                <p className="text-gray-500 mb-6">Generate your first audio summary using Gemini AI</p>
                <Button 
                  onClick={() => setShowGeminiModal(true)}
                  className="btn-secondary"
                  data-testid="create-first-audio"
                >
                  <Gem className="w-4 h-4 mr-2" />
                  Generate Audio Summary
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      {showFolderModal && (
        <FolderModal
          onClose={() => setShowFolderModal(false)}
          onSuccess={() => {
            setShowFolderModal(false);
            queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
          }}
        />
      )}

      {showGeminiModal && (
        <GeminiModal
          onClose={() => setShowGeminiModal(false)}
          onSuccess={() => {
            setShowGeminiModal(false);
            queryClient.invalidateQueries({ queryKey: ["/api/audio-summaries"] });
          }}
        />
      )}
    </div>
  );
}
