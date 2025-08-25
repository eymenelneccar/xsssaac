import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import FlashcardViewer from "@/components/flashcard-viewer";
import { Layers, Plus, Play, Target, BookOpen, Trophy } from "lucide-react";
import type { Flashcard, File } from "@shared/schema";

export default function FlashcardsPage() {
  const [selectedSet, setSelectedSet] = useState<string | null>(null);
  const [studyMode, setStudyMode] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: flashcards = [], isLoading } = useQuery<Flashcard[]>({
    queryKey: ["/api/flashcards"]
  });

  const { data: files = [] } = useQuery<File[]>({
    queryKey: ["/api/files"]
  });

  const updateMasteryMutation = useMutation({
    mutationFn: async ({ id, mastery }: { id: string; mastery: number }) => {
      const response = await apiRequest("PATCH", `/api/flashcards/${id}/mastery`, { mastery });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
    },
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

  // Group flashcards by set name
  const flashcardSets = flashcards.reduce((sets: Record<string, Flashcard[]>, card) => {
    const setName = card.setName;
    if (!sets[setName]) {
      sets[setName] = [];
    }
    sets[setName].push(card);
    return sets;
  }, {} as Record<string, Flashcard[]>);

  const calculateSetMastery = (cards: Flashcard[]) => {
    if (cards.length === 0) return 0;
    return Math.round(cards.reduce((sum, card) => sum + (card.mastery || 0), 0) / cards.length);
  };

  const handleStartStudy = (setName: string) => {
    setSelectedSet(setName);
    setStudyMode(true);
  };

  const handleEndStudy = () => {
    setStudyMode(false);
    setSelectedSet(null);
  };

  const handleMasteryUpdate = (cardId: string, newMastery: number) => {
    updateMasteryMutation.mutate({ id: cardId, mastery: newMastery });
  };

  if (studyMode && selectedSet) {
    const setCards = flashcardSets[selectedSet] || [];
    return (
      <FlashcardViewer
        cards={setCards}
        setName={selectedSet}
        onExit={handleEndStudy}
        onMasteryUpdate={handleMasteryUpdate}
      />
    );
  }

  return (
    <div className="space-y-8" data-testid="flashcards-page">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Sets</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="total-sets">
                  {Object.keys(flashcardSets).length}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Layers className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Cards</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="total-cards">
                  {flashcards.length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Average Mastery</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="average-mastery">
                  {flashcards.length > 0 
                    ? Math.round(flashcards.reduce((sum: number, card: any) => sum + card.mastery, 0) / flashcards.length)
                    : 0}%
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Trophy className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Flashcard Sets */}
      <Card>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900">Flashcard Sets</h3>
            <Button 
              className="btn-primary"
              onClick={() => {
                if (files.length > 0) {
                  generateFlashcardsMutation.mutate(files[0].id);
                } else {
                  toast({
                    title: "No Files Available",
                    description: "Upload a file first to generate flashcards",
                    variant: "destructive",
                  });
                }
              }}
              disabled={generateFlashcardsMutation.isPending}
              data-testid="create-set-button"
            >
              {generateFlashcardsMutation.isPending ? (
                <div className="spinner mr-2" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Create Set
            </Button>
          </div>
        </div>

        <CardContent className="p-6">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="border border-gray-200 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-gray-300 rounded-lg"></div>
                      <div className="w-16 h-6 bg-gray-300 rounded-full"></div>
                    </div>
                    <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2 mb-4"></div>
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-300 rounded w-20"></div>
                      <div className="w-16 h-8 bg-gray-300 rounded"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : Object.keys(flashcardSets).length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(flashcardSets).map(([setName, cards]: [string, any]) => {
                const mastery = calculateSetMastery(cards);
                const masteryColor = mastery >= 80 ? 'text-green-600' : mastery >= 60 ? 'text-yellow-600' : 'text-red-600';
                
                return (
                  <div key={setName} className="border border-gray-200 rounded-xl p-6 card-hover transition-all duration-300 cursor-pointer">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-purple-100 rounded-lg">
                        <Layers className="w-6 h-6 text-purple-600" />
                      </div>
                      <Badge variant="secondary">
                        {cards.length} cards
                      </Badge>
                    </div>
                    
                    <h4 className="font-semibold text-gray-900 mb-2" data-testid={`set-name-${setName}`}>
                      {setName}
                    </h4>
                    <p className="text-sm text-gray-500 mb-4">
                      {cards[0]?.difficulty || 'Medium'} difficulty flashcard set
                    </p>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Mastery Level</span>
                        <span className={`font-medium ${masteryColor}`} data-testid={`set-mastery-${setName}`}>
                          {mastery}%
                        </span>
                      </div>
                      <Progress value={mastery} className="h-2" />
                    </div>

                    <div className="mt-4 flex justify-end">
                      <Button
                        size="sm"
                        onClick={() => handleStartStudy(setName)}
                        className="btn-primary"
                        data-testid={`study-set-${setName}`}
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Study
                      </Button>
                    </div>
                  </div>
                );
              })}

              {/* Create New Set Card */}
              <div 
                className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer"
                onClick={() => {
                  if (files.length > 0) {
                    generateFlashcardsMutation.mutate(files[0].id);
                  } else {
                    toast({
                      title: "No Files Available",
                      description: "Upload a file first to generate flashcards",
                      variant: "destructive",
                    });
                  }
                }}
                data-testid="create-new-set-card"
              >
                <Plus className="w-8 h-8 text-gray-400 mx-auto mb-4" />
                <h4 className="font-medium text-gray-600 mb-2">Create New Set</h4>
                <p className="text-sm text-gray-500">Generate flashcards from your PDFs</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Layers className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No flashcard sets yet</h3>
              <p className="text-gray-500 mb-6">Create your first flashcard set from uploaded files</p>
              <Button 
                onClick={() => {
                  if (files.length > 0) {
                    generateFlashcardsMutation.mutate(files[0].id);
                  } else {
                    toast({
                      title: "No Files Available",
                      description: "Upload a file first to generate flashcards",
                      variant: "destructive",
                    });
                  }
                }}
                disabled={generateFlashcardsMutation.isPending}
                className="btn-primary"
                data-testid="create-first-set"
              >
                {generateFlashcardsMutation.isPending ? (
                  <div className="spinner mr-2" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}
                Create Your First Set
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
