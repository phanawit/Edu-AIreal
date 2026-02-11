
import React, { useState } from 'react';
import { QuizQuestion } from '../types';

interface QuizEngineProps {
  questions: QuizQuestion[];
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ questions }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const handleSelect = (idx: number) => {
    if (showFeedback) return;
    setSelectedOption(idx);
  };

  const handleSubmit = () => {
    if (selectedOption === null) return;
    
    if (selectedOption === questions[currentIdx].correctAnswerIndex) {
      setScore(score + 1);
    }
    setShowFeedback(true);
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(null);
      setShowFeedback(false);
    } else {
      setIsFinished(true);
    }
  };

  if (isFinished) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center border border-blue-100">
        <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-trophy text-4xl"></i>
        </div>
        <h2 className="text-3xl font-bold text-blue-900 mb-2">จบควิซแล้ว!</h2>
        <p className="text-slate-500 mb-6">คุณได้ทำแบบทดสอบเรียบร้อยแล้ว</p>
        <div className="text-5xl font-extrabold text-blue-600 mb-6">
          {score} / {questions.length}
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition-all"
        >
          เริ่มบทเรียนใหม่
        </button>
      </div>
    );
  }

  const q = questions[currentIdx];

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-blue-100">
      <div className="flex justify-between items-center mb-6">
        <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
          ข้อที่ {currentIdx + 1} จาก {questions.length}
        </span>
        <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-500 transition-all duration-300" 
            style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <h3 className="text-xl font-bold text-slate-800 mb-8">{q.question}</h3>

      <div className="space-y-4 mb-8">
        {q.options.map((opt, idx) => {
          let bgColor = "bg-slate-50 border-slate-200 hover:border-blue-400";
          if (selectedOption === idx) bgColor = "bg-blue-50 border-blue-500 ring-2 ring-blue-500 ring-opacity-20";
          
          if (showFeedback) {
            if (idx === q.correctAnswerIndex) bgColor = "bg-green-50 border-green-500 text-green-700 font-semibold";
            else if (selectedOption === idx) bgColor = "bg-red-50 border-red-500 text-red-700";
            else bgColor = "bg-slate-50 border-slate-100 opacity-50";
          }

          return (
            <button
              key={idx}
              disabled={showFeedback}
              onClick={() => handleSelect(idx)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center ${bgColor}`}
            >
              <span className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center mr-4 text-sm font-bold shrink-0">
                {String.fromCharCode(65 + idx)}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      {showFeedback && (
        <div className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-800 rounded-r-lg">
          <p className="font-semibold mb-1">คำอธิบาย:</p>
          <p className="text-sm">{q.explanation}</p>
        </div>
      )}

      {!showFeedback ? (
        <button
          disabled={selectedOption === null}
          onClick={handleSubmit}
          className="w-full bg-blue-600 disabled:bg-slate-300 hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-lg transition-colors"
        >
          ตรวจคำตอบ
        </button>
      ) : (
        <button
          onClick={handleNext}
          className="w-full bg-slate-800 hover:bg-slate-900 text-white py-4 rounded-xl font-bold text-lg transition-colors flex items-center justify-center"
        >
          {currentIdx < questions.length - 1 ? "ข้อถัดไป" : "ดูผลลัพธ์"}
          <i className="fas fa-arrow-right ml-2"></i>
        </button>
      )}
    </div>
  );
};
