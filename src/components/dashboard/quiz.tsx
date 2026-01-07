'use client';
import { useState } from 'react';
import { McqQuestionSchema } from '@/ai/flows/skill-test-generator';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

type McqQuestion = z.infer<typeof McqQuestionSchema>;

interface QuizProps {
  questions: McqQuestion[];
  onComplete: (score: number, total: number) => void;
}

export function Quiz({ questions, onComplete }: QuizProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const handleNext = () => {
    if (selectedOption === null) return;

    const newAnswers = [...answers, selectedOption];
    setAnswers(newAnswers);

    if (isLastQuestion) {
      calculateScore(newAnswers);
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setShowFeedback(false);
    }
  };

  const handleSubmit = () => {
    setShowFeedback(true);
  }

  const calculateScore = (finalAnswers: string[]) => {
    let score = 0;
    finalAnswers.forEach((answer, index) => {
      const question = questions[index];
      const correctOption = question.options.find(opt => opt.isCorrect)?.text;
      if (answer === correctOption) {
        score++;
      }
    });
    onComplete(score, questions.length);
  };

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const correctOptionText = currentQuestion.options.find(o => o.isCorrect)?.text;

  return (
    <div className="w-full">
      <Card>
        <CardHeader>
          <CardTitle>Skill Test: Question {currentQuestionIndex + 1} of {questions.length}</CardTitle>
           <Progress value={progress} className="mt-2" />
        </CardHeader>
        <CardContent>
          <p className="font-semibold mb-4 text-lg">{currentQuestion.question}</p>
          <RadioGroup
            value={selectedOption || ''}
            onValueChange={setSelectedOption}
            disabled={showFeedback}
          >
            {currentQuestion.options.map((option, i) => {
              const isCorrect = option.text === correctOptionText;
              const isSelected = option.text === selectedOption;

              return (
                <div
                  key={i}
                  className={cn(
                    "flex items-center space-x-2 rounded-md border p-3 transition-colors",
                    showFeedback && isCorrect && "bg-green-100 border-green-400 dark:bg-green-900/50",
                    showFeedback && isSelected && !isCorrect && "bg-red-100 border-red-400 dark:bg-red-900/50",
                    !showFeedback && "hover:bg-accent/50"
                  )}
                >
                  <RadioGroupItem value={option.text} id={`q${currentQuestionIndex}-o${i}`} />
                  <Label htmlFor={`q${currentQuestionIndex}-o${i}`} className="flex-1 cursor-pointer">
                    {option.text}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-end">
          {!showFeedback && (
             <Button onClick={handleSubmit} disabled={selectedOption === null}>
              Submit Answer
            </Button>
          )}
          {showFeedback && (
            <Button onClick={handleNext}>
              {isLastQuestion ? 'Finish Test' : 'Next Question'}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
