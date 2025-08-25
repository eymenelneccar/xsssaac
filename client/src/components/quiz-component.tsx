import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { X, Clock, ChevronLeft, ChevronRight, Flag } from "lucide-react";

interface QuizComponentProps {
  quiz: any;
  onComplete: () => void;
}

export default function QuizComponent({ quiz, onComplete }: QuizComponentProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [timeRemaining, setTimeRemaining] = useState(quiz.totalQuestions * 60); // 1 minute per question
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const { toast } = useToast();

  const questions = quiz.questions || [];
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  // Timer effect
  useEffect(() => {
    if (timeRemaining > 0 && !showResults) {
      const timer = setTimeout(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && !showResults) {
      handleSubmitQuiz();
    }
  }, [timeRemaining, showResults]);

  const updateQuizScoreMutation = useMutation({
    mutationFn: async (finalScore: number) => {
      const response = await apiRequest("PATCH", `/api/quizzes/${quiz.id}/score`, {
        score: finalScore
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Quiz Completed!",
        description: `Final score: ${score}%`,
      });
    },
  });

  const handleAnswerSelect = (optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: optionIndex
    }));
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const calculateScore = () => {
    let correctAnswers = 0;
    questions.forEach((question: any, index: number) => {
      if (answers[index] === question.correctAnswer) {
        correctAnswers++;
      }
    });
    return Math.round((correctAnswers / questions.length) * 100);
  };

  const handleSubmitQuiz = () => {
    const finalScore = calculateScore();
    setScore(finalScore);
    setShowResults(true);
    updateQuizScoreMutation.mutate(finalScore);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return 'Excellent work!';
    if (score >= 70) return 'Good job!';
    if (score >= 50) return 'Keep studying!';
    return 'Need more practice!';
  };

  if (showResults) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" data-testid="quiz-results">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="p-8 text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h1>
              <p className="text-gray-600 mb-8">{quiz.title}</p>
              
              <div className="text-6xl font-bold mb-4">
                <span className={getScoreColor(score)} data-testid="final-score">{score}%</span>
              </div>
              
              <p className={`text-xl font-medium mb-8 ${getScoreColor(score)}`}>
                {getScoreMessage(score)}
              </p>

              <div className="grid grid-cols-3 gap-6 mb-8">
                <div>
                  <div className="text-2xl font-bold text-green-600" data-testid="correct-answers">
                    {questions.filter((_: any, index: number) => answers[index] === questions[index].correctAnswer).length}
                  </div>
                  <div className="text-gray-600">Correct</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-600" data-testid="incorrect-answers">
                    {questions.filter((_: any, index: number) => answers[index] !== questions[index].correctAnswer).length}
                  </div>
                  <div className="text-gray-600">Incorrect</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900" data-testid="total-questions">
                    {questions.length}
                  </div>
                  <div className="text-gray-600">Total</div>
                </div>
              </div>

              {/* Review Answers */}
              <div className="text-left mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Answers</h3>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {questions.map((question: any, index: number) => {
                    const isCorrect = answers[index] === question.correctAnswer;
                    const userAnswer = answers[index];
                    
                    return (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-gray-900 flex-1">
                            {index + 1}. {question.question}
                          </h4>
                          <Badge variant={isCorrect ? "default" : "destructive"}>
                            {isCorrect ? "Correct" : "Incorrect"}
                          </Badge>
                        </div>
                        
                        <div className="space-y-1 text-sm">
                          <p className="text-gray-600">
                            Your answer: <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>
                              {question.options[userAnswer] || 'Not answered'}
                            </span>
                          </p>
                          {!isCorrect && (
                            <p className="text-gray-600">
                              Correct answer: <span className="text-green-600">
                                {question.options[question.correctAnswer]}
                              </span>
                            </p>
                          )}
                          {question.explanation && (
                            <p className="text-gray-600 italic">
                              {question.explanation}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Button onClick={onComplete} className="btn-primary w-full" data-testid="finish-quiz">
                Return to Quizzes
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quiz Error</h2>
            <p className="text-gray-600 mb-6">No questions available for this quiz.</p>
            <Button onClick={onComplete} className="btn-primary">
              Return to Quizzes
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6" data-testid="quiz-component">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900" data-testid="quiz-title">{quiz.title}</h1>
            <p className="text-gray-600">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-600">
              <Clock className="w-5 h-5" />
              <span className={timeRemaining < 60 ? 'text-red-600 font-bold' : ''} data-testid="time-remaining">
                {formatTime(timeRemaining)}
              </span>
            </div>
            <Button variant="ghost" onClick={onComplete} data-testid="exit-quiz">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question */}
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-8">
            <div className="mb-6">
              <Badge variant="outline" className="mb-4">
                {quiz.difficulty.charAt(0).toUpperCase() + quiz.difficulty.slice(1)} • Question {currentQuestionIndex + 1} of {questions.length}
              </Badge>
              
              <h2 className="text-xl font-medium text-gray-900 mb-6" data-testid="question-text">
                {currentQuestion.question}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options?.map((option: string, index: number) => (
                  <label
                    key={index}
                    className={`quiz-option ${answers[currentQuestionIndex] === index ? 'selected' : ''}`}
                    data-testid={`option-${index}`}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestionIndex}`}
                      checked={answers[currentQuestionIndex] === index}
                      onChange={() => handleAnswerSelect(index)}
                      className="text-primary focus:ring-primary"
                    />
                    <span className="ml-3">{option}</span>
                  </label>
                )) || (
                  <p className="text-gray-500">No options available for this question.</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={prevQuestion}
            disabled={currentQuestionIndex === 0}
            data-testid="prev-question"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          <div className="text-sm text-gray-500">
            {Object.keys(answers).length} of {questions.length} answered
          </div>

          {currentQuestionIndex === questions.length - 1 ? (
            <Button
              onClick={handleSubmitQuiz}
              className="btn-primary"
              data-testid="submit-quiz"
            >
              <Flag className="w-4 h-4 mr-2" />
              Submit Quiz
            </Button>
          ) : (
            <Button
              onClick={nextQuestion}
              variant="outline"
              data-testid="next-question"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>

        {/* Question Navigation */}
        <Card className="mt-6">
          <CardContent className="p-4">
            <div className="flex justify-center">
              <div className="flex flex-wrap gap-2">
                {questions.map((_: any, index: number) => (
                  <Button
                    key={index}
                    size="sm"
                    variant={index === currentQuestionIndex ? "default" : "outline"}
                    className={`w-10 h-10 ${
                      answers[index] !== undefined 
                        ? 'bg-green-100 border-green-300 text-green-700' 
                        : ''
                    }`}
                    onClick={() => setCurrentQuestionIndex(index)}
                    data-testid={`question-nav-${index}`}
                  >
                    {index + 1}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
