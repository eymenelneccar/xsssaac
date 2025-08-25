import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { X, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

interface FlashcardViewerProps {
  cards: any[];
  setName: string;
  onExit: () => void;
  onMasteryUpdate: (cardId: string, mastery: number) => void;
}

export default function FlashcardViewer({ cards, setName, onExit, onMasteryUpdate }: FlashcardViewerProps) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
    skipped: 0,
  });

  const currentCard = cards[currentCardIndex];
  const totalCards = cards.length;
  const progress = ((currentCardIndex + 1) / totalCards) * 100;

  const nextCard = () => {
    if (currentCardIndex < totalCards - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  };

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  };

  const handleAnswer = (difficulty: 'easy' | 'medium' | 'hard') => {
    const masteryChange = {
      easy: 10,
      medium: 5,
      hard: -5,
    };

    const newMastery = Math.max(0, Math.min(100, currentCard.mastery + masteryChange[difficulty]));
    onMasteryUpdate(currentCard.id, newMastery);

    setSessionStats(prev => ({
      ...prev,
      correct: difficulty === 'easy' ? prev.correct + 1 : prev.correct,
      incorrect: difficulty === 'hard' ? prev.incorrect + 1 : prev.incorrect,
    }));

    nextCard();
  };

  const resetCard = () => {
    setIsFlipped(false);
  };

  if (!currentCard) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" data-testid="flashcard-complete">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Study Session Complete!</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span>Correct:</span>
                <span className="font-medium text-green-600">{sessionStats.correct}</span>
              </div>
              <div className="flex justify-between">
                <span>Needs Review:</span>
                <span className="font-medium text-red-600">{sessionStats.incorrect}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Cards:</span>
                <span className="font-medium">{totalCards}</span>
              </div>
            </div>
            <Button onClick={onExit} className="btn-primary w-full" data-testid="exit-study">
              Return to Sets
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6" data-testid="flashcard-viewer">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900" data-testid="set-title">{setName}</h1>
            <p className="text-gray-600">
              Card {currentCardIndex + 1} of {totalCards}
            </p>
          </div>
          <Button variant="ghost" onClick={onExit} data-testid="close-viewer">
            <X className="w-5 h-5" />
          </Button>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Flashcard */}
      <div className="max-w-2xl mx-auto">
        <Card 
          className={`flashcard min-h-96 ${isFlipped ? 'flipped' : ''}`}
          onClick={() => setIsFlipped(!isFlipped)}
          data-testid="flashcard"
        >
          <CardContent className="p-8 flex flex-col justify-center items-center text-center h-96">
            <div className="text-sm text-purple-600 mb-4">
              {setName} • Card {currentCardIndex + 1} of {totalCards}
            </div>
            
            {!isFlipped ? (
              <div>
                <h2 className="text-xl font-medium text-gray-900 mb-4" data-testid="question">
                  {currentCard.question}
                </h2>
                <p className="text-sm text-gray-600">Click to reveal answer</p>
              </div>
            ) : (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4" data-testid="answer">
                  {currentCard.answer}
                </h3>
                <p className="text-sm text-gray-600 mb-6">How well did you know this?</p>
                
                <div className="flex justify-center space-x-4">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAnswer('hard');
                    }}
                    variant="outline"
                    className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                    data-testid="answer-hard"
                  >
                    Hard
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAnswer('medium');
                    }}
                    variant="outline"
                    className="bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100"
                    data-testid="answer-medium"
                  >
                    Medium
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAnswer('easy');
                    }}
                    variant="outline"
                    className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                    data-testid="answer-easy"
                  >
                    Easy
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={prevCard}
            disabled={currentCardIndex === 0}
            data-testid="prev-card"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              onClick={resetCard}
              data-testid="reset-card"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
            
            <div className="text-sm text-gray-500">
              Mastery: <span className="font-medium" data-testid="card-mastery">{currentCard.mastery}%</span>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={nextCard}
            disabled={currentCardIndex === totalCards - 1}
            data-testid="next-card"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        {/* Session Stats */}
        <Card className="mt-6">
          <CardContent className="p-4">
            <div className="flex justify-center space-x-8 text-sm">
              <div className="text-center">
                <div className="font-medium text-green-600" data-testid="session-correct">
                  {sessionStats.correct}
                </div>
                <div className="text-gray-600">Correct</div>
              </div>
              <div className="text-center">
                <div className="font-medium text-red-600" data-testid="session-incorrect">
                  {sessionStats.incorrect}
                </div>
                <div className="text-gray-600">Needs Review</div>
              </div>
              <div className="text-center">
                <div className="font-medium text-gray-900" data-testid="session-remaining">
                  {totalCards - currentCardIndex - 1}
                </div>
                <div className="text-gray-600">Remaining</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
