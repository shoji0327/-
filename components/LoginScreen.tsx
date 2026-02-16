
import React, { useState } from 'react';

interface LoginScreenProps {
  onLogin: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (id === 'admin' && password === 'password') {
      onLogin();
    } else if (id && password) {
      // デモ用：何か入力されていればOK
      onLogin();
    } else {
      setError('IDとパスワードを入力してください');
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfcf8] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-slideUp">
        <div className="p-12 space-y-10">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-accent-green flex items-center justify-center gap-3 font-soft tracking-tight">
              <span className="text-5xl">🌱</span> CareTrain
            </h1>
            <p className="text-sm text-gray-400 font-bold">介護法定研修マネジメントシステム</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">ログインID</label>
              <input 
                type="text" 
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="例: admin"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-sm font-bold text-gray-700 outline-none focus:ring-4 focus:ring-accent-green/10 transition-all shadow-inner"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">パスワード</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-sm font-bold text-gray-700 outline-none focus:ring-4 focus:ring-accent-green/10 transition-all shadow-inner"
              />
            </div>

            {error && (
              <p className="text-xs text-red-500 font-bold text-center animate-pulse">{error}</p>
            )}

            <button 
              type="submit"
              className="w-full py-5 bg-accent-green text-white text-lg font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all font-soft active:scale-95"
            >
              ログイン
            </button>
          </form>

          <div className="pt-4 text-center">
            <p className="text-[10px] text-gray-300 font-bold leading-relaxed">
              ID：admin / PW：password<br/>
              ※本システムは介護事業所専用の管理ツールです
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
