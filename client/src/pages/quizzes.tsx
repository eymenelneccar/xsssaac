import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import QuizComponent from "@/components/quiz-component";
import { HelpCircle, Plus, Play, Sprout, Flame, Brain, Trophy, Target, Clock } from "lucide-react";
import { format } from "date-fns";
import type { Quiz, File } from "@shared/schema";

export default function QuizzesPage() {
  const [selectedQuiz, setSelectedQuiz] = useState<string | null>(null);
  const [quizMode, setQuizMode] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: quizzes = [], isLoading } = useQuery<Quiz[]>({
    queryKey: ["/api/quizzes"]
  });

  const { data: files = [] } = useQuery<File[]>({
    queryKey: ["/api/files"]
  });

  const generateQuizMutation = useMutation({
    mutationFn: async ({ difficulty, questionCount }: { difficulty: string; questionCount: number }) => {
      if (files.length === 0) {
        throw new Error("No files available");
      }
      
      const response = await apiRequest("POST", "/api/ai/generate-quiz", {
        fileId: files[0]?.id,
        content: "Sample content for quiz generation",
        difficulty,
        questionCount
      });
      return response.json();
    },
    onSuccess: (quiz) => {
      toast({
        title: "Success",
        description: "Quiz generated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/quizzes"] });
      // Start the quiz immediately
      setSelectedQuiz(quiz.id);
      setQuizMode(true);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate quiz",
        variant: "destructive",
      });
    },
  });

  const handleStartQuiz = (quizId: string) => {
    setSelectedQuiz(quizId);
    setQuizMode(true);
  };

  const handleEndQuiz = () => {
    setQuizMode(false);
    setSelectedQuiz(null);
    queryClient.invalidateQueries({ queryKey: ["/api/quizzes"] });
  };

  const handleCreateQuiz = (difficulty: 'easy' | 'medium' | 'hard') => {
    const questionCounts = {
      easy: 5,
      medium: 10,
      hard: 15
    };
    
    generateQuizMutation.mutate({
      difficulty,
      questionCount: questionCounts[difficulty]
    });
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return <Sprout className="w-5 h-5 text-green-600" />;
      case 'medium':
        return <Flame className="w-5 h-5 text-yellow-600" />;
      case 'hard':
        return <Brain className="w-5 h-5 text-red-600" />;
      default:
        return <HelpCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'text-green-600';
      case 'medium':
        return 'text-yellow-600';
      case 'hard':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const completedQuizzes = quizzes.filter((quiz: any) => quiz.isCompleted);
  const averageScore = completedQuizzes.length > 0 
    ? Math.round(completedQuizzes.reduce((sum: number, quiz: any) => sum + quiz.score, 0) / completedQuizzes.length)
    : 0;

  if (quizMode && selectedQuiz) {
    const quiz = quizzes.find((q: any) => q.id === selectedQuiz);
    if (quiz) {
      return (
        <QuizComponent
          quiz={quiz}
          onComplete={handleEndQuiz}
        />
      );
    }
  }

  return (
    <div className="space-y-8" data-testid="quizzes-page">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Quizzes</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="total-quizzes">
                  {quizzes.length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <HelpCircle className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Completed</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="completed-quizzes">
                  {completedQuizzes.length}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Average Score</p>
                <p className={`text-3xl font-bold ${getScoreColor(averageScore)}`} data-testid="average-score">
                  {averageScore}%
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Trophy className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Difficulty Level Selector */}
      <Card>
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">Create New Quiz</h3>
          <p className="text-gray-600 mt-1">Choose difficulty level to generate a new quiz</p>
        </div>
        
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div 
              className="difficulty-easy border rounded-xl p-4 cursor-pointer transition-colors"
              onClick={() => handleCreateQuiz('easy')}
              data-testid="difficulty-easy"
            >
              <div className="flex items-center justify-between mb-3">
                <Sprout className="w-8 h-8 text-green-600" />
                <Badge variant="outline" className="border-green-200 text-green-700">
                  Beginner
                </Badge>
              </div>
              <h5 className="font-medium text-gray-900 mb-2">Easy Level</h5>
              <p className="text-sm text-gray-600 mb-3">
                Basic concepts and definitions • 5 questions
              </p>
              <Button 
                size="sm" 
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                disabled={generateQuizMutation.isPending}
              >
                {generateQuizMutation.isPending ? (
                  <div className="spinner mr-2" />
                ) : (
                  <Play className="w-4 h-4 mr-2" />
                )}
                Start Easy Quiz
              </Button>
            </div>

            <div 
              className="difficulty-medium border rounded-xl p-4 cursor-pointer transition-colors"
              onClick={() => handleCreateQuiz('medium')}
              data-testid="difficulty-medium"
            >
              <div className="flex items-center justify-between mb-3">
                <Flame className="w-8 h-8 text-yellow-600" />
                <Badge variant="outline" className="border-yellow-200 text-yellow-700">
                  Intermediate
                </Badge>
              </div>
              <h5 className="font-medium text-gray-900 mb-2">Medium Level</h5>
              <p className="text-sm text-gray-600 mb-3">
                Application and problem solving • 10 questions
              </p>
              <Button 
                size="sm" 
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
                disabled={generateQuizMutation.isPending}
              >
                {generateQuizMutation.isPending ? (
                  <div className="spinner mr-2" />
                ) : (
                  <Play className="w-4 h-4 mr-2" />
                )}
                Start Medium Quiz
              </Button>
            </div>

            <div 
              className="difficulty-hard border rounded-xl p-4 cursor-pointer transition-colors"
              onClick={() => handleCreateQuiz('hard')}
              data-testid="difficulty-hard"
            >
              <div className="flex items-center justify-between mb-3">
                <Brain className="w-8 h-8 text-red-600" />
                <Badge variant="outline" className="border-red-200 text-red-700">
                  Advanced
                </Badge>
              </div>
              <h5 className="font-medium text-gray-900 mb-2">Hard Level</h5>
              <p className="text-sm text-gray-600 mb-3">
                Complex analysis and synthesis • 15 questions
              </p>
              <Button 
                size="sm" 
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                disabled={generateQuizMutation.isPending}
              >
                {generateQuizMutation.isPending ? (
                  <div className="spinner mr-2" />
                ) : (
                  <Play className="w-4 h-4 mr-2" />
                )}
                Start Hard Quiz
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Quizzes */}
      <Card>
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">Quiz History</h3>
        </div>
        
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-300 rounded-lg"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-300 rounded w-48"></div>
                        <div className="h-3 bg-gray-300 rounded w-32"></div>
                      </div>
                    </div>
                    <div className="w-16 h-8 bg-gray-300 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : quizzes.length > 0 ? (
            <div className="space-y-4">
              {quizzes.map((quiz: any) => (
                <div key={quiz.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-primary hover:shadow-md transition-all">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      {getDifficultyIcon(quiz.difficulty)}
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900" data-testid={`quiz-title-${quiz.id}`}>
                        {quiz.title}
                      </h5>
                      <p className="text-sm text-gray-500">
                        <span className={`font-medium ${getDifficultyColor(quiz.difficulty)}`}>
                          {quiz.difficulty.charAt(0).toUpperCase() + quiz.difficulty.slice(1)}
                        </span>
                        {' '}difficulty • {quiz.totalQuestions} questions
                        {quiz.isCompleted && (
                          <> • Completed {format(new Date(quiz.completedAt), 'MMM d, yyyy')}</>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {quiz.isCompleted ? (
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getScoreColor(quiz.score)}`}>
                          {quiz.score}%
                        </div>
                        <p className="text-sm text-gray-500">
                          {quiz.score >= 90 ? 'Excellent!' : quiz.score >= 70 ? 'Good job!' : 'Keep trying!'}
                        </p>
                      </div>
                    ) : (
                      <Button
                        onClick={() => handleStartQuiz(quiz.id)}
                        className="btn-primary"
                        data-testid={`start-quiz-${quiz.id}`}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Quiz
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <HelpCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes yet</h3>
              <p className="text-gray-500 mb-6">Create your first quiz to test your knowledge</p>
              <Button 
                onClick={() => handleCreateQuiz('medium')}
                disabled={generateQuizMutation.isPending}
                className="btn-primary"
                data-testid="create-first-quiz"
              >
                {generateQuizMutation.isPending ? (
                  <div className="spinner mr-2" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}
                Create Your First Quiz
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
