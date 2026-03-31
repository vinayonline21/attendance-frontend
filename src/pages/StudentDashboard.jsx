import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

const StudentDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { logout } = useAuth();
    const [aiAdvice, setAiAdvice] = useState("Analyzing your patterns...");

    useEffect(() => {
        fetchDashboard();
        // Theme is now handled by ThemeToggle and localStorage
    }, []);

    const fetchDashboard = async () => {
        try {
            const resp = await api.get('/student/dashboard');
            const studentData = resp.data;
            if (studentData.student?.department === 'Computer Science') {
                studentData.student.department = 'CSE';
            }
            setData(studentData);
            generateAiAdvice(studentData.student.percentage);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const generateAiAdvice = (percentage) => {
        if (percentage >= 75) {
            setAiAdvice(`Tip: You're at ${percentage}%. You can safely skip a few classes if needed!`);
        } else {
            setAiAdvice(`Warning: You're at ${percentage}%. You MUST attend next few classes to reach 75%.`);
        }
    };

    useEffect(() => {
        if (!data || !data.student) return;

        const initChart = () => {
            const ctx = document.getElementById('studentTrendChart');
            if (ctx && window.Chart) {
                const existingChart = window.Chart.getChart('studentTrendChart');
                if (existingChart) existingChart.destroy();
                new window.Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: ['W1', 'W2', 'W3', 'W4', 'Now'],
                        datasets: [{
                            data: [data.student.percentage - 5, data.student.percentage - 2, data.student.percentage + 3, data.student.percentage - 1, data.student.percentage],
                            borderColor: '#6366f1', backgroundColor: 'rgba(99, 102, 241, 0.1)', fill: true, tension: 0.4, pointRadius: 0
                        }]
                    },
                    options: {
                        responsive: true,
                        plugins: { legend: { display: false } },
                        scales: { x: { display: false }, y: { display: false, min: 0, max: 100 } }
                    }
                });
            } else {
                setTimeout(initChart, 500);
            }
        };

        initChart();
    }, [data]);

    if (loading) return <div className="loading-screen"><h3>Booting Student Portal...</h3></div>;
    const { student, history } = data;

    return (
        <div className="pb-5">
            <div className="bg-blobs"><div className="blob blob-1"></div><div className="blob blob-2"></div></div>
            <nav className="navbar glass-nav px-5 py-4 sticky-top">
                <div className="container-fluid">
                    <a className="navbar-brand d-flex align-items-center gap-2" href="#">
                        <i className="bi bi-clock-history text-gradient fs-3"></i><span className="fw-bold text-gradient">Attendance Pro</span>
                    </a>
                    <div className="d-flex align-items-center gap-3">
                        <ThemeToggle />
                        <span className="text-secondary small d-none d-md-block">Logged in as: <strong className="text-primary">{student.name}</strong></span>
                        <button onClick={logout} className="btn-primary-custom py-2 px-3 fs-6 border-0"><i className="bi bi-box-arrow-right"></i> Logout</button>
                    </div>
                </div>
            </nav>

            <div className="container py-5">
                <div className="row g-4">
                    <div className="col-lg-4">
                        <div className="glass-card p-4">
                            <div className="text-center mb-4 pt-3">
                                <div className="d-inline-flex p-3 rounded-circle bg-primary bg-opacity-10 mb-3"><i className="bi bi-person-badge text-gradient fs-1"></i></div>
                                <h4 className="mb-1 text-primary">{student.name}</h4><p className="text-secondary small mb-0">{student.department}</p>
                            </div>
                            <div className="stat-card border-primary mb-3">
                                <label className="text-secondary small d-block mb-1">Attendance Rate</label>
                                <div className="d-flex align-items-end gap-2">
                                    <h2 className="mb-0 text-gradient">{student.percentage}%</h2><span className={`small pb-1 fw-bold ${student.percentage >= 75 ? 'text-success' : 'text-danger'}`}>{student.percentage >= 75 ? 'Good Standing' : 'Below Target'}</span>
                                </div>
                                <div className="progress mt-3" style={{ height: '6px', backgroundColor: 'var(--bg-primary)' }}><div className={`progress-bar ${student.percentage < 75 ? 'bg-danger' : 'bg-primary'}`} style={{ width: `${student.percentage}%` }}></div></div>
                            </div>
                            <div className="row g-2 mb-3">
                                <div className="col-6"><div className="stat-card p-3 text-center"><span className="text-secondary small d-block">Present</span><span className="h5 mb-0 text-primary">{student.presentClasses}</span></div></div>
                                <div className="col-6"><div className="stat-card p-3 text-center"><span className="text-secondary small d-block">Total</span><span className="h5 mb-0 text-primary">{student.totalClasses}</span></div></div>
                            </div>
                            <div className="stat-card p-3 ai-card rounded-4 mt-3">
                                <div className="d-flex align-items-center justify-content-between mb-2"><h6 className="small fw-bold mb-0 text-primary">AI Smart Insight 🪄</h6><span className="ai-badge"><span className="ai-pulse-dot"></span>Active</span></div>
                                <p className="small text-secondary m-0">{aiAdvice}</p>
                            </div>
                            <div className="stat-card p-3 bg-secondary bg-opacity-10 border-0 rounded-4 mt-3"><h6 className="small fw-bold mb-2 text-primary">Trend Analysis 📈</h6><div style={{ height: '120px' }}><canvas id="studentTrendChart"></canvas></div></div>
                        </div>
                    </div>

                    <div className="col-lg-8">
                        <div className="glass-card p-0 overflow-hidden h-100 border-0">
                            <div className="p-4 border-bottom border-light border-opacity-10 d-flex justify-content-between align-items-center border-0">
                                <h5 className="m-0 d-flex align-items-center gap-2 text-primary border-0"><i className="bi bi-calendar-check text-primary"></i>My Attendance History</h5>
                            </div>
                            <div className="table-responsive" style={{ maxHeight: '600px' }}>
                                <table className="table table-hover align-middle m-0">
                                    <thead className="bg-primary bg-opacity-10 sticky-top"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3 text-center">Status</th></tr></thead>
                                    <tbody>
                                        {history?.map(record => (
                                            <tr key={record.id}>
                                                <td className="px-4 py-3 text-secondary">{new Date(record.date).toLocaleDateString()}</td>
                                                <td className="px-4 py-3 text-center"><span className={`badge py-2 px-3 rounded-3 ${record.status === 'PRESENT' ? 'bg-success text-success bg-opacity-10' : 'bg-danger text-danger bg-opacity-10'}`}><i className={`bi ${record.status === 'PRESENT' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'} me-1`}></i>{record.status}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
