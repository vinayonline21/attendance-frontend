import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Mail, Lock, ShieldCheck, UserCircle, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const roleFromUrl = params.get('role');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoggingIn(true);
    try {
      const actualRole = await login(email, password);
      if (actualRole === 'ADMIN') navigate('/admin/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-vh-100 px-4 position-relative">
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>

      <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 100 }}>
          <ThemeToggle />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-12 w-full relative overflow-hidden border-0 shadow-lg"
        style={{ maxWidth: '600px', padding: '4rem' }}
      >
        <button 
           onClick={() => navigate('/')} 
           className="btn-back-portal"
           aria-label="Back"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="text-center mb-12 pt-4">
          <div className="inline-flex p-4 rounded-2xl bg-primary bg-opacity-10 mb-8" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', borderRadius: '1rem' }}>
            {roleFromUrl === 'ADMIN' ? <ShieldCheck size={54} /> : <UserCircle size={54} />}
          </div>
          <h1 className="text-gradient fw-bold mb-3" style={{ fontSize: '2.8rem', letterSpacing: '-0.04em' }}>
            {roleFromUrl === 'ADMIN' ? 'Admin Portal' : 'Student Portal'}
          </h1>
          <p className="text-secondary opacity-75 fw-medium">Secure Access. Professional Management.</p>
        </div>

        <form onSubmit={handleSubmit} className="d-grid gap-5">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary small d-block mb-1">Email Address</label>
            <div className="position-relative">
              <Mail className="text-secondary opacity-50" size={18} style={{ left: '1rem', top: '50%', transform: 'translateY(-50%)', position: 'absolute' }} />
              <input type="email" required className="input-field" style={{ paddingLeft: '3.5rem' }} placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary small d-block mb-1">Password</label>
            <div className="position-relative">
              <Lock className="text-secondary opacity-50" size={18} style={{ left: '1rem', top: '50%', transform: 'translateY(-50%)', position: 'absolute' }} />
              <input type="password" required className="input-field" style={{ paddingLeft: '3.5rem' }} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>

          {error && <div className="p-3 rounded-xl bg-danger bg-opacity-10 text-danger text-sm text-center font-medium small border border-danger border-opacity-25">{error}</div>}

          <button type="submit" disabled={isLoggingIn} className="btn-primary-custom w-100 py-3 text-base tracking-wide border-0 shadow-lg mt-2">
            {isLoggingIn ? 'Verifying...' : 'Sign In To Account'}
            {!isLoggingIn && <LogIn size={18} className="ms-2" />}
          </button>
        </form>

        <p className="mt-8 text-center text-secondary small mt-5 pt-3">
           Difficulty logging in? <a href="#" className="text-primary fw-bold" style={{ textDecoration: 'none' }}>Get help</a>
        </p>
      </motion.div>
      
      <style>{`
        .min-vh-100 { min-height: 100vh; }
        .flex { display: flex; }
        .items-center { align-items: center; }
        .justify-center { justify-content: center; }
        .relative { position: relative; }
        .absolute { position: absolute; }
      `}</style>
    </div>
  );
};

export default Login;
