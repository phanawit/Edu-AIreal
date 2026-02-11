
import React, { useState } from 'react';
import { Flashcard } from '../types';

interface FlashcardItemProps {
  card: Flashcard;
}

export const FlashcardItem: React.FC<FlashcardItemProps> = ({ card }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="relative w-full h-64 cursor-pointer perspective-1000"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className={`flashcard-inner relative w-full h-full text-center transition-all duration-500 shadow-xl rounded-2xl ${isFlipped ? 'flashcard-flip' : ''}`}>
        {/* Front */}
        <div className="absolute w-full h-full bg-blue-600 text-white rounded-2xl flex items-center justify-center p-8 backface-hidden">
          <p className="text-xl font-semibold">{card.front}</p>
          <div className="absolute bottom-4 right-4 text-sm opacity-70">
            <i className="fas fa-sync-alt mr-2"></i> คลิกเพื่อพลิก
          </div>
        </div>
        
        {/* Back */}
        <div className="absolute w-full h-full bg-white text-blue-900 border-2 border-blue-600 rounded-2xl flex items-center justify-center p-8 backface-hidden [transform:rotateY(180deg)]">
          <p className="text-lg leading-relaxed">{card.back}</p>
          <div className="absolute bottom-4 right-4 text-sm text-blue-400">
            <i className="fas fa-sync-alt mr-2"></i> คลิกเพื่อพลิก
          </div>
        </div>
      </div>
    </div>
  );
};
