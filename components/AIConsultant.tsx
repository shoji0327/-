
import React, { useState } from 'react';
import { STATUTORY_TRAININGS } from '../constants';
import { generateTrainingInsights } from '../services/geminiService';

const AIConsultant: React.FC = () => {
  const [selectedTrainingId, setSelectedTrainingId] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    const training = STATUTORY_TRAININGS.find(t => t.id === selectedTrainingId);
    if (training) {
      const subTopicTitles = training.subTopics.map(st => st.title);
      const res = await generateTrainingInsights(training.title, subTopicTitles);
      setResult(res);
    }
    setIsLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl">✨</span>
          <div>
            <h3 className="text-lg font-bold">AI研修レジュメ生成</h3>
            <p className="text-sm text-gray-500">法定研修の実施前に、AIが重要なポイントを整理します。</p>
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-medium text-gray-700">対象の研修を選択してください</label>
          <select 
            value={selectedTrainingId}
            onChange={(e) => setSelectedTrainingId(Number(e.target.value))}
            className="w-full border border-gray-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-accent-green focus:border-transparent outline-none appearance-none bg-white shadow-sm"
          >
            {STATUTORY_TRAININGS.map(t => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>

          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg ${
              isLoading ? 'bg-gray-400' : 'bg-accent-green hover:bg-opacity-90 active:scale-[0.98]'
            }`}
          >
            {isLoading ? 'AIが考え中...' : '研修資料の要点を生成する'}
          </button>
        </div>
      </div>

      {result && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 animate-fadeIn">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold text-accent-green">生成されたレジュメ案</h4>
            <button 
              onClick={() => { navigator.clipboard.writeText(result); alert('コピーしました'); }}
              className="text-xs text-gray-400 hover:text-accent-green flex items-center gap-1"
            >
              📋 テキストをコピー
            </button>
          </div>
          <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed space-y-4">
            {result.split('\n').map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </div>
      )}

      <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
        <h5 className="text-sm font-bold text-green-800 mb-2">💡 Tips</h5>
        <p className="text-xs text-green-700 leading-loose">
          このAIは厚生労働省のガイドラインに基づいた一般的な内容を生成します。
          実際の研修では、お勤めの事業所特有のルール（BCPの保管場所や事故報告のフローなど）を付け加えて説明することをお勧めします。
        </p>
      </div>
    </div>
  );
};

export default AIConsultant;
