import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, TrendingUp, Target, Calendar, Award } from "lucide-react";
import type { File, Quiz, Flashcard } from "@shared/schema";

export default function ProgressPage() {
  const { data: files = [], isLoading: filesLoading } = useQuery<File[]>({
    queryKey: ["/api/files"]
  });

  const { data: quizzes = [] } = useQuery<Quiz[]>({
    queryKey: ["/api/quizzes"]
  });

  const { data: flashcards = [] } = useQuery<Flashcard[]>({
    queryKey: ["/api/flashcards"]
  });

  // Calculate progress statistics
  const totalFiles = files.length;
  const completedFiles = files.filter((file) => file.isCompleted).length;
  const inProgressFiles = files.filter((file) => (file.progress || 0) > 0 && !file.isCompleted).length;
  const averageProgress = totalFiles > 0 ? files.reduce((sum: number, file) => sum + (file.progress || 0), 0) / totalFiles : 0;

  const completedQuizzes = quizzes.filter((quiz) => quiz.isCompleted).length;
  const averageQuizScore = completedQuizzes > 0 
    ? quizzes.filter((quiz) => quiz.score !== null).reduce((sum: number, quiz) => sum + (quiz.score || 0), 0) / completedQuizzes 
    : 0;

  const totalFlashcardSets = Array.from(new Set(flashcards.map((card) => card.setName))).length;
  const averageMastery = flashcards.length > 0 
    ? flashcards.reduce((sum: number, card) => sum + (card.mastery || 0), 0) / flashcards.length 
    : 0;

  // Mock weekly data for chart
  const weeklyProgress = [
    { day: 'Mon', hours: 2.5, pages: 45 },
    { day: 'Tue', hours: 3.2, pages: 52 },
    { day: 'Wed', hours: 1.8, pages: 38 },
    { day: 'Thu', hours: 4.1, pages: 67 },
    { day: 'Fri', hours: 3.5, pages: 55 },
    { day: 'Sat', hours: 2.9, pages: 42 },
    { day: 'Sun', hours: 3.2, pages: 48 }
  ];

  const totalWeeklyHours = weeklyProgress.reduce((sum, day) => sum + day.hours, 0);
  const totalWeeklyPages = weeklyProgress.reduce((sum, day) => sum + day.pages, 0);

  return (
    <div className="space-y-8" data-testid="progress-page">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Overall Progress</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="overall-progress">
                  {Math.round(averageProgress)}%
                </p>
                <p className="text-sm text-green-600 mt-2">
                  <TrendingUp className="w-4 h-4 inline mr-1" />
                  On track
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Files Completed</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="files-completed">
                  {completedFiles}/{totalFiles}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  {inProgressFiles} in progress
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Quiz Average</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="quiz-average">
                  {Math.round(averageQuizScore)}%
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  {completedQuizzes} quizzes taken
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Award className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Study Time</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="weekly-hours">
                  {totalWeeklyHours.toFixed(1)}h
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  This week
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Activity and File Progress */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Weekly Activity Chart */}
        <div className="lg:col-span-2">
          <Card>
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900">Weekly Activity</h3>
            </div>
            <CardContent className="p-6">
              <div className="space-y-6">
                {/* Study Hours Chart */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Study Hours</h4>
                  <div className="grid grid-cols-7 gap-3">
                    {weeklyProgress.map((day, index) => (
                      <div key={index} className="text-center">
                        <div className="h-24 bg-gray-100 rounded-lg flex items-end justify-center p-2">
                          <div 
                            className="bg-primary rounded w-full transition-all duration-300"
                            style={{ height: `${(day.hours / 5) * 100}%` }}
                            data-testid={`hours-bar-${day.day.toLowerCase()}`}
                          />
                        </div>
                        <p className="text-xs text-gray-600 mt-2">{day.day}</p>
                        <p className="text-xs font-medium text-gray-900">{day.hours}h</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pages Read Chart */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Pages Read</h4>
                  <div className="grid grid-cols-7 gap-3">
                    {weeklyProgress.map((day, index) => (
                      <div key={index} className="text-center">
                        <div className="h-16 bg-gray-100 rounded-lg flex items-end justify-center p-2">
                          <div 
                            className="bg-accent rounded w-full transition-all duration-300"
                            style={{ height: `${(day.pages / 70) * 100}%` }}
                            data-testid={`pages-bar-${day.day.toLowerCase()}`}
                          />
                        </div>
                        <p className="text-xs font-medium text-gray-900 mt-1">{day.pages}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* File Progress List */}
        <div>
          <Card>
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">File Progress</h3>
            </div>
            <CardContent className="p-6">
              <div className="space-y-4">
                {filesLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gray-200 rounded"></div>
                          <div className="flex-1">
                            <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
                            <div className="h-2 bg-gray-200 rounded w-full"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : files.length > 0 ? (
                  files.map((file: any) => (
                    <div key={file.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${
                            file.isCompleted ? 'bg-green-100' : 'bg-blue-100'
                          }`}>
                            <FileText className={`w-4 h-4 ${
                              file.isCompleted ? 'text-green-600' : 'text-blue-600'
                            }`} />
                          </div>
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 truncate max-w-32">
                              {file.originalName}
                            </h5>
                            <p className="text-xs text-gray-500">
                              {file.currentPage || 0}/{file.totalPages || '?'} pages
                            </p>
                          </div>
                        </div>
                        <Badge variant={file.isCompleted ? "default" : "secondary"}>
                          {file.progress}%
                        </Badge>
                      </div>
                      <Progress value={file.progress} className="h-2" />
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No files to track</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Study Goals and Achievements */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Study Goals */}
        <Card>
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Study Goals</h3>
          </div>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Daily Study Goal</span>
                  <span className="font-medium">3.2h / 4h</span>
                </div>
                <Progress value={80} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Weekly Pages Goal</span>
                  <span className="font-medium">{totalWeeklyPages} / 350</span>
                </div>
                <Progress value={(totalWeeklyPages / 350) * 100} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Monthly Quiz Goal</span>
                  <span className="font-medium">{completedQuizzes} / 20</span>
                </div>
                <Progress value={(completedQuizzes / 20) * 100} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Achievements */}
        <Card>
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Achievements</h3>
          </div>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Award className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-900">Perfect Score!</h5>
                  <p className="text-xs text-gray-600">Scored 100% on Physics Quiz</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Target className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-900">Study Streak</h5>
                  <p className="text-xs text-gray-600">7 days of consistent studying</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-900">Speed Reader</h5>
                  <p className="text-xs text-gray-600">Read 50+ pages in one session</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
