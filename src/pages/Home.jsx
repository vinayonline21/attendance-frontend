import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ShieldCheck, UserCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';

const Home = () => {
  const navigate = useNavigate();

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
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass-card max-w-lg w-full text-center p-12 border-0"
      >
        <div className="mb-8 flex justify-center">
            <div className="icon-container-main" style={{ 
                width: '80px', height: '80px', 
                background: 'rgba(99, 102, 241, 0.1)', 
                border: '1px solid rgba(99, 102, 241, 0.2)', 
                borderRadius: '1.5rem', display: 'flex', 
                alignItems: 'center', justifyContent: 'center' 
            }}>
                <Clock size={44} style={{ color: '#818cf8' }} strokeWidth={1.5} />
            </div>
        </div>

        <h1 className="text-gradient fw-bold mb-2" style={{ fontSize: '3rem', letterSpacing: '-0.02em' }}>Attendance Pro</h1>
        <p className="text-secondary opacity-75 mb-5" style={{ fontSize: '1.1rem' }}>Smart, seamless, and efficient management.</p>

        <div className="d-grid gap-3 mb-5">
            <button 
                onClick={() => navigate('/login?role=ADMIN')}
                className="btn-primary-custom w-100 py-3 d-flex align-items-center justify-content-center gap-3 border-0"
                style={{ fontSize: '1.1rem' }}
            >
                <ShieldCheck size={22} />
                Admin Portal
            </button>

            <button 
                onClick={() => navigate('/login?role=STUDENT')}
                className="btn-secondary-custom w-100 py-3 d-flex align-items-center justify-content-center gap-3 border-secondary border-opacity-25"
                style={{ fontSize: '1.1rem' }}
            >
                <UserCircle size={22} />
                Student Portal
            </button>
        </div>

        <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)' }} className="my-4"></div>

        <p className="text-secondary small mt-4">
            New user? <span 
                className="text-primary fw-bold cursor-pointer" 
                style={{ cursor: 'pointer', textDecoration: 'none' }}
                onClick={() => navigate('/register')}
            >Create an account</span>
        </p>
      </motion.div>

      <style>{`
        .min-vh-100 { min-height: 100vh; }
        .flex { display: flex; }
        .items-center { align-items: center; }
        .justify-center { justify-content: center; }
        .px-4 { padding-left: 1rem; padding-right: 1rem; }
        .max-w-lg { max-width: 32rem; }
        .w-full { width: 100%; }
        .text-center { text-align: center; }
        .p-12 { padding: 3rem; }
      `}</style>
    </div>
  );
};

export default Home;
