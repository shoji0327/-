
import React from 'react';
import { Training } from '../types';

interface TrainingCardProps {
  training: Training;
  onSelect: (training: Training) => void;
}

const TrainingCard: React.FC<TrainingCardProps> = ({ training, onSelect }) => {
  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'clinical': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'compliance': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'safety': return 'bg-red-50 text-red-600 border-red-100';
      case 'management': return 'bg-amber-50 text-amber-600 border-amber-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'clinical': return '技術・ケア';
      case 'compliance': return '倫理・法令';
      case 'safety': return '安全・衛生';
      case 'management': return '運営・管理';
      default: return 'その他';
    }
  };

  return (
    <div 
      onClick={() => onSelect(training)}
      className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group flex flex-col h-full min-h-[320px]"
    >
      <div className="flex justify-between items-start mb-6">
        <span className={`text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full border ${getCategoryColor(training.category)}`}>
          {getCategoryLabel(training.category)}
        </span>
        <span className="text-sm text-gray-400 font-bold">{training.frequency}</span>
      </div>
      
      <div className="flex-1 flex flex-col justify-center">
        <h3 className="text-2xl font-bold text-gray-800 group-hover:text-accent-green leading-tight transition-colors font-soft">
          {training.id}. {training.title}
        </h3>
      </div>
      
      <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
        <span className="text-sm text-gray-400 font-bold group-hover:text-accent-green transition-colors">内容を確認する</span>
        <div className="w-12 h-12 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center group-hover:bg-accent-green group-hover:text-white transition-all shadow-sm">
          <span className="text-2xl font-bold">→</span>
        </div>
      </div>
    </div>
  );
};

export default TrainingCard;
