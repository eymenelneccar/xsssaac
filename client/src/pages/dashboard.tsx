import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { FileText, CheckCircle, Clock, Trophy, CloudUpload, Play, Layers, HelpCircle } from "lucide-react";
import type { File, Reminder } from "@shared/schema";

export default function Dashboard() {
  const { data: files = [], isLoading: filesLoading } = useQuery<File[]>({
    queryKey: ["/api/files"]
  });

  const { data: reminders = [] } = useQuery<Reminder[]>({
    queryKey: ["/api/reminders"]
  });

  // Calculate stats
  const totalFiles = files.length;
  const completedFiles = files.filter((file) => file.isCompleted).length;
  const totalStudyHours = 127; // Mock data
  const averageQuizScore = 92; // Mock data

  const recentFiles = files.slice(0, 3);
  const todayProgress = {
    studyGoal: { current: 3.2, target: 4 },
    pagesRead: { current: 47, target: 60 }
  };

  return (
    <div className="space-y-8" data-testid="dashboard">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Files</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="total-files">
                  {totalFiles}
                </p>
                <p className="text-sm text-green-600 mt-2">
                  <span className="inline-block w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-b-4 border-b-green-600 mr-1"></span>
                  +3 this week
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Completed</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="completed-files">
                  {completedFiles}
                </p>
                <p className="text-sm text-green-600 mt-2">
                  <CheckCircle className="w-4 h-4 inline mr-1" />
                  {totalFiles > 0 ? Math.round((completedFiles / totalFiles) * 100) : 0}% completion
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Study Hours</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="study-hours">
                  {totalStudyHours}
                </p>
                <p className="text-sm text-green-600 mt-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  +12 this week
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Quiz Score</p>
                <p className="text-3xl font-bold text-gray-900" data-testid="quiz-score">
                  {averageQuizScore}%
                </p>
                <p className="text-sm text-green-600 mt-2">
                  <Trophy className="w-4 h-4 inline mr-1" />
                  Excellent
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Trophy className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Files and Quick Actions */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Files */}
        <div className="lg:col-span-2">
          <Card>
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Recent Files</h3>
                <Button variant="ghost" className="text-primary hover:text-primary/80 text-sm font-medium" data-testid="view-all-files">
                  View All
                </Button>
              </div>
            </div>
            <CardContent className="p-6 space-y-4">
              {filesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentFiles.length > 0 ? (
                recentFiles.map((file: any) => (
                  <div key={file.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <FileText className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900" data-testid={`file-name-${file.id}`}>
                          {file.originalName}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {file.fileType} • {file.totalPages ? `${file.totalPages} pages` : 'Processing...'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900" data-testid={`file-progress-${file.id}`}>
                          {file.progress}%
                        </p>
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full progress-bar transition-all duration-300"
                            style={{ width: `${file.progress}%` }}
                          />
                        </div>
                      </div>
                      <Button size="sm" variant="ghost" className="p-2 text-primary hover:bg-primary/10" data-testid={`play-file-${file.id}`}>
                        {file.isCompleted ? <CheckCircle className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No files uploaded yet</p>
                  <p className="text-sm text-gray-400 mt-1">Upload your first PDF to get started</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions and Progress */}
        <div className="space-y-6">
          {/* Upload Section */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <Button 
                className="w-full p-4 h-auto border-2 border-dashed border-gray-300 bg-transparent text-gray-600 hover:border-primary hover:bg-primary/5 hover:text-primary transition-colors"
                variant="outline"
                data-testid="upload-button"
              >
                <div className="text-center">
                  <CloudUpload className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-sm font-medium">Upload New File</p>
                  <p className="text-xs mt-1">PDF, DOC, TXT supported</p>
                </div>
              </Button>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button variant="outline" className="p-3 bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100" data-testid="create-flashcards">
                  <div className="text-center">
                    <Layers className="w-5 h-5 mx-auto mb-1" />
                    <p className="text-xs font-medium">Flashcards</p>
                  </div>
                </Button>
                <Button variant="outline" className="p-3 bg-green-50 text-green-700 border-green-200 hover:bg-green-100" data-testid="create-quiz">
                  <div className="text-center">
                    <HelpCircle className="w-5 h-5 mx-auto mb-1" />
                    <p className="text-xs font-medium">Quiz</p>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Progress Overview */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Progress</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Study Goal</span>
                    <span className="font-medium" data-testid="study-goal-progress">
                      {todayProgress.studyGoal.current}h / {todayProgress.studyGoal.target}h
                    </span>
                  </div>
                  <Progress 
                    value={(todayProgress.studyGoal.current / todayProgress.studyGoal.target) * 100} 
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Pages Read</span>
                    <span className="font-medium" data-testid="pages-read-progress">
                      {todayProgress.pagesRead.current} / {todayProgress.pagesRead.target}
                    </span>
                  </div>
                  <Progress 
                    value={(todayProgress.pagesRead.current / todayProgress.pagesRead.target) * 100} 
                    className="h-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
