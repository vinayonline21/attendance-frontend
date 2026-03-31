import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { UserPlus, Mail, Lock, User, BookOpen, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    role: 'STUDENT'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const resp = await api.post('/register', formData);
      if (resp.data.error) {
        setError(resp.data.error);
      } else {
        setSuccess('Account created! Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      setError('Registration failed. Please check your inputs.');
    } finally {
      setIsSubmitting(false);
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
        className="glass-card p-12 max-w-lg w-full relative overflow-hidden border-0 shadow-lg"
        style={{ maxWidth: '650px' }}
      >
        <button 
           onClick={() => navigate('/')} 
           className="absolute top-6 left-6 p-2 rounded-full bg-white bg-opacity-5 hover:bg-opacity-10 text-secondary hover:text-primary transition-all flex items-center gap-1 border-0"
           style={{ top: '1.5rem', left: '1.5rem', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}
        >
          <ChevronLeft size={16} />
        </button>

        <div className="text-center mb-8 pt-4">
          <div className="inline-flex p-4 rounded-2xl bg-primary bg-opacity-10 mb-5" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
            <UserPlus size={40} />
          </div>
          <h1 className="text-gradient fw-bold mb-2" style={{ fontSize: '2rem' }}>Create Account</h1>
          <p className="text-secondary small">Join the Attendance Pro system.</p>
        </div>

        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-md-6">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary small d-block mb-1">Full Name</label>
            <div className="position-relative">
                <User className="text-secondary opacity-50" size={18} style={{ left: '1rem', top: '50%', transform: 'translateY(-50%)', position: 'absolute' }} />
                <input type="text" required className="input-field" style={{ paddingLeft: '3.5rem' }} placeholder="John Doe" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>
          </div>
          <div className="col-md-6">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary small d-block mb-1">Department</label>
            <div className="position-relative">
                <BookOpen className="text-secondary opacity-50" size={18} style={{ left: '1rem', top: '50%', transform: 'translateY(-50%)', position: 'absolute' }} />
                <input type="text" required className="input-field" style={{ paddingLeft: '3.5rem' }} placeholder="CSE" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} />
            </div>
          </div>

          <div className="col-12">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary small d-block mb-1">Email Address</label>
            <div className="position-relative">
              <Mail className="text-secondary opacity-50" size={18} style={{ left: '1rem', top: '50%', transform: 'translateY(-50%)', position: 'absolute' }} />
              <input type="email" required className="input-field" style={{ paddingLeft: '3.5rem' }} placeholder="name@example.com" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
            </div>
          </div>

          <div className="col-12">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary small d-block mb-1">Password</label>
            <div className="position-relative">
              <Lock className="text-secondary opacity-50" size={18} style={{ left: '1rem', top: '50%', transform: 'translateY(-50%)', position: 'absolute' }} />
              <input type="password" required className="input-field" style={{ paddingLeft: '3.5rem' }} placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
            </div>
          </div>

          <div className="col-12">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary small d-block mb-1">Role</label>
            <select className="input-field" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                <option value="STUDENT">Student</option>
                <option value="ADMIN">Administrator</option>
            </select>
          </div>

          {error && <div className="col-12 p-3 rounded-xl bg-danger bg-opacity-10 text-danger text-sm text-center font-medium small border border-danger border-opacity-25">{error}</div>}
          {success && <div className="col-12 p-3 rounded-xl bg-success bg-opacity-10 text-success text-sm text-center font-medium small border border-success border-opacity-25">{success}</div>}

          <div className="col-12 mt-4">
            <button type="submit" disabled={isSubmitting} className="btn-primary-custom w-100 py-3 text-base tracking-wide border-0">
               {isSubmitting ? 'Creating...' : 'Register New Account'}
            </button>
          </div>
        </form>

        <p className="mt-8 text-center text-secondary small mt-4">
           Already have an account? <span className="text-primary fw-bold cursor-pointer hover:underline" style={{ cursor: 'pointer' }} onClick={() => navigate('/login')}>Sign In</span>
        </p>
      </motion.div>
      
      <style>{`
        .min-vh-100 { min-height: 100vh; }
        .flex { display: flex; }
        .items-center { align-items: center; }
        .justify-center { justify-content: center; }
        .px-4 { padding-left: 1rem; padding-right: 1rem; }
        .relative { position: relative; }
        .absolute { position: absolute; }
      `}</style>
    </div>
  );
};

export default Register;
