
import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck, User, AlertTriangle } from 'lucide-react';
import { apiService } from '../services/apiService';

interface LoginProps {
  onLogin: (email: string, type: 'provider' | 'patient') => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isPatient, setIsPatient] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const type = isPatient ? 'patient' : 'provider';
      await apiService.login(email, password, type);
      onLogin(email, type);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden z-10">
        <div className={`p-8 text-center relative bg-gradient-to-r ${isPatient ? 'from-emerald-500 to-teal-600' : 'from-indigo-600 to-indigo-700'}`}>
           <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mx-auto shadow-lg mb-4">
            <span className={`text-2xl font-extrabold ${isPatient ? 'text-emerald-600' : 'text-indigo-600'}`}>TF</span>
          </div>
          <h2 className="text-2xl font-bold text-white">TheraFlow</h2>
          <p className="text-indigo-100 mt-1 text-sm">{isPatient ? 'Patient Portal Access' : 'Secure Provider Access'}</p>
          
          {/* Toggle */}
          <div className="mt-6 flex justify-center">
            <div className="bg-black/20 p-1 rounded-lg flex">
               <button onClick={() => setIsPatient(false)} className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${!isPatient ? 'bg-white text-indigo-700 shadow' : 'text-indigo-100 hover:text-white'}`}>Provider</button>
               <button onClick={() => setIsPatient(true)} className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${isPatient ? 'bg-white text-emerald-700 shadow' : 'text-indigo-100 hover:text-white'}`}>Patient</button>
            </div>
          </div>
        </div>
        
        <div className="p-8">
          {error && <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center flex items-center justify-center gap-2"><AlertTriangle size={16}/> {error}</div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Email Address</label>
              <input type="email" required className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Password {isPatient && '(DOB: YYYY-MM-DD)'}</label>
              <input type="password" required className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" disabled={isLoading} className={`w-full py-3 text-white font-bold rounded-lg shadow-lg transition-all mt-2 ${isPatient ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}>
              {isLoading ? 'Verifying...' : 'Sign In'}
            </button>
          </form>
        </div>
        {!isPatient && <div className="bg-gray-50 p-3 text-center text-xs text-gray-400 border-t">Default Admin: admin@theraflow.com / password</div>}
      </div>
    </div>
  );
};

export default Login;
