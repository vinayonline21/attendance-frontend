import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

const AdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { logout } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [aiInsight, setAiInsight] = useState("Analyzing overall student health...");
    const [showModal, setShowModal] = useState(false);
    const [newStudent, setNewStudent] = useState({ name: '', email: '', department: '' });

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const resp = await api.get('/admin/dashboard');
            const rawData = resp.data;
            
            // Normalize "Computer Science" to "CSE"
            if (rawData.deptStats) {
                if (rawData.deptStats['Computer Science'] && !rawData.deptStats['CSE']) {
                    rawData.deptStats['CSE'] = rawData.deptStats['Computer Science'];
                    delete rawData.deptStats['Computer Science'];
                } else if (rawData.deptStats['Computer Science'] && rawData.deptStats['CSE']) {
                    // Average them if both exist
                    rawData.deptStats['CSE'] = (rawData.deptStats['CSE'] + rawData.deptStats['Computer Science']) / 2;
                    delete rawData.deptStats['Computer Science'];
                }
            }

            if (rawData.students) {
                rawData.students = rawData.students.map(s => ({
                    ...s,
                    department: s.department === 'Computer Science' ? 'CSE' : s.department
                }));
                runAiScan(rawData.students);
            }

            setData(rawData);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const runAiScan = (students) => {
        const lowAttendance = students.filter(s => s.percentage < 75);
        if (lowAttendance.length > 0) {
            setAiInsight(`SYSTEM AI: Found ${lowAttendance.length} students below 75%. Critical action needed!`);
        } else {
            setAiInsight("SYSTEM AI: All students maintaining healthy attendance levels.");
        }
    };

    const markPresent = async (id) => {
        try {
            await api.post(`/admin/mark/${id}`);
            window.Swal.fire({ icon: 'success', title: 'Marked Present', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
            fetchDashboard();
        } catch (err) {
            window.Swal.fire({ icon: 'error', title: 'Failed to mark' });
        }
    };

    const markAbsent = async (id) => {
        try {
            await api.post(`/admin/absent/${id}`);
            window.Swal.fire({ icon: 'warning', title: 'Marked Absent', toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
            fetchDashboard();
        } catch (err) {
            window.Swal.fire({ icon: 'error', title: 'Failed to mark' });
        }
    };

    const deleteStudent = async (id) => {
        const result = await window.Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/admin/delete/${id}`);
                window.Swal.fire('Deleted!', 'User has been removed.', 'success');
                fetchDashboard();
            } catch (err) {
                window.Swal.fire('Error!', 'Failed to delete student.', 'error');
            }
        }
    };

    const handleSaveStudent = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/add', newStudent);
            window.Swal.fire({ icon: 'success', title: 'Student Added', showConfirmButton: false, timer: 1500 });
            setShowModal(false);
            fetchDashboard();
        } catch (err) {
            window.Swal.fire({ icon: 'error', title: 'Failed to add student' });
        }
    };

    const chartOptions = {
        responsive: true,
        plugins: { legend: { display: false } },
        maintainAspectRatio: false,
        scales: {
            y: { beginAtZero: true, max: 100, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
            x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
        }
    };

    useEffect(() => {
        if (!data || !data.deptStats || Object.keys(data.deptStats).length === 0) return;

        const initChart = () => {
            const ctx = document.getElementById('deptChart');
            if (ctx && window.Chart) {
                const existingChart = window.Chart.getChart('deptChart');
                if (existingChart) existingChart.destroy();

                new window.Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: Object.keys(data.deptStats),
                        datasets: [{
                            label: 'Avg Attendance %',
                            data: Object.values(data.deptStats),
                            backgroundColor: 'rgba(99, 102, 241, 0.6)',
                            borderColor: '#6366f1',
                            borderWidth: 2,
                            borderRadius: 10,
                            barThickness: 40
                        }]
                    },
                    options: chartOptions
                });
            } else {
                setTimeout(initChart, 500);
            }
        };

        initChart();
    }, [data]);

    if (loading) return <div className="loading-screen"><h3>Booting Admin System...</h3></div>;

    const filteredStudents = data.students.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="pb-5">
            <div className="bg-blobs">
                <div className="blob blob-1"></div>
                <div className="blob blob-2"></div>
            </div>

            <nav className="navbar glass-nav px-5 py-4 sticky-top">
                <div className="container-fluid">
                    <a className="navbar-brand d-flex align-items-center gap-2" href="#">
                        <i className="bi bi-clock-history text-gradient fs-3"></i>
                        <span className="fw-bold text-gradient">Attendance Pro</span>
                    </a>
                    <div className="d-flex align-items-center gap-3">
                        <ThemeToggle />
                        <span className="text-secondary small d-none d-md-block">Welcome, <strong className="text-primary">Admin</strong></span>
                        <button onClick={logout} className="btn-primary-custom py-2 px-3 fs-6 border-0">
                            <i className="bi bi-box-arrow-right"></i> Logout
                        </button>
                    </div>
                </div>
            </nav>

            <div className="container py-5">
                {/* Stats Grid */}
                <div className="row mb-5 g-4">
                    <div className="col-md-4">
                        <div className="stat-card">
                            <div className="d-flex align-items-center gap-3 mb-2">
                                <div className="p-2 rounded-3 bg-primary bg-opacity-10"><i className="bi bi-people text-primary fs-4"></i></div>
                                <span className="text-secondary small fw-medium">Total Students</span>
                            </div>
                            <h2 className="mb-0 text-primary">{data.totalStudents}</h2>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="stat-card">
                            <div className="d-flex align-items-center gap-3 mb-2">
                                <div className="p-2 rounded-3 bg-success bg-opacity-10"><i className="bi bi-graph-up-arrow text-success fs-4"></i></div>
                                <span className="text-secondary small fw-medium">Avg. Attendance</span>
                            </div>
                            <h2 className="mb-0 text-success">{data.avgAttendance}%</h2>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="stat-card">
                            <div className="d-flex align-items-center gap-3 mb-2">
                                <div className="p-2 rounded-3 bg-danger bg-opacity-10"><i className="bi bi-exclamation-circle text-danger fs-4"></i></div>
                                <span className="text-secondary small fw-medium">Below 75%</span>
                            </div>
                            <h2 className="mb-0 text-danger">{data.lowAttendanceCount}</h2>
                        </div>
                    </div>
                </div>

                {/* Chart Section */}
                <div className="row mb-5">
                    <div className="col-12">
                        <div className="glass-card p-4">
                             <h5 className="mb-4 d-flex align-items-center gap-2 text-primary">
                                <i className="bi bi-bar-chart-fill text-primary"></i>
                                Departmental Attendance Trends
                            </h5>
                            <div style={{ height: '300px' }}>
                                <canvas id="deptChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>

                {/* AI Notification Card */}
                <div className="row mb-4">
                    <div className="col-12">
                        <div className="stat-card ai-card border-0 py-3 d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center gap-3">
                                <div className="ai-badge ms-3"><i className="bi bi-robot me-1"></i>SYSTEM AI</div>
                                <div className="small fw-medium text-primary">{aiInsight}</div>
                            </div>
                            <button className="btn btn-sm btn-primary-custom me-3 py-1 px-3" onClick={() => { setAiInsight("Scanning..."); setTimeout(() => runAiScan(data.students), 1000); }}>
                                <i className="bi bi-magic me-1"></i> Scan
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table Section Header */}
                <div className="row mb-4">
                    <div className="col-12 d-flex flex-column flex-md-row justify-content-between align-items-md-center align-items-start gap-3">
                        <h2 className="m-0 text-gradient d-flex align-items-center gap-2">
                            <i className="bi bi-person-lines-fill"></i> Student Records
                        </h2>
                        <div className="d-flex align-items-center gap-2 w-100 w-md-auto">
                            <div className="input-group search-group" style={{ maxWidth: '300px' }}>
                                <span className="input-group-text bg-transparent border-end-0 border-secondary"><i className="bi bi-search text-secondary"></i></span>
                                <input 
                                    type="text" 
                                    className="form-control border-start-0 border-secondary bg-transparent text-primary" 
                                    placeholder="Search student..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <button className="btn-primary-custom px-3 border-0" onClick={() => setShowModal(true)}>
                                <i className="bi bi-plus-lg"></i> Add Student
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Table */}
                <div className="glass-card p-0 overflow-hidden">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle m-0">
                            <thead className="bg-primary bg-opacity-10">
                                <tr>
                                    <th className="px-4 py-3">Student Name</th>
                                    <th className="px-4 py-3">Department</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Attendance</th>
                                    <th className="px-4 py-3 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map(student => (
                                    <tr key={student.id}>
                                        <td className="px-4 py-3"><div className="fw-semibold text-primary">{student.name}</div></td>
                                        <td className="px-4 py-3 text-secondary">{student.department}</td>
                                        <td className="px-4 py-3 text-secondary">{student.email}</td>
                                        <td className="px-4 py-3">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="progress flex-grow-1" style={{ height: '6px', backgroundColor: 'rgba(255,255,255,0.05)' }}>
                                                    <div className={`progress-bar ${student.percentage < 75 ? 'bg-danger' : 'bg-primary'}`} style={{ width: `${student.percentage}%` }}></div>
                                                </div>
                                                <span className={`fw-bold ${student.percentage < 75 ? 'text-danger' : 'text-primary'}`}>{student.percentage}%</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="d-flex justify-content-center gap-2">
                                                <button onClick={() => markPresent(student.id)} className="btn btn-sm btn-success-custom p-2" title="Mark Present"><i className="bi bi-check-lg"></i></button>
                                                <button onClick={() => markAbsent(student.id)} className="btn btn-sm btn-danger-custom p-2" title="Mark Absent"><i className="bi bi-x-lg"></i></button>
                                                <button onClick={() => deleteStudent(student.id)} className="btn btn-sm btn-danger-custom p-2 bg-secondary opacity-50" title="Delete"><i className="bi bi-trash"></i></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content glass-card p-0 border-0" style={{ background: 'var(--bg-secondary)' }}>
                            <div className="modal-header border-0 px-4 pt-4">
                                <h5 className="modal-title fw-bold text-primary">Add New Student</h5>
                                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <form onSubmit={handleSaveStudent}>
                                    <div className="mb-3">
                                        <label className="form-label text-secondary">Full Name</label>
                                        <input type="text" className="form-control bg-primary bg-opacity-10 border-0 text-primary" required placeholder="Ex: John Doe" value={newStudent.name} onChange={(e) => setNewStudent({...newStudent, name: e.target.value})} />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-secondary">Email</label>
                                        <input type="email" className="form-control bg-primary bg-opacity-10 border-0 text-primary" required placeholder="Ex: john@college.edu" value={newStudent.email} onChange={(e) => setNewStudent({...newStudent, email: e.target.value})} />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-secondary">Department</label>
                                        <select className="form-control bg-primary bg-opacity-10 border-0 text-primary" required value={newStudent.department} onChange={(e) => setNewStudent({...newStudent, department: e.target.value})}>
                                            <option value="" disabled>Select Department</option>
                                            <option value="CSE">CSE</option>
                                            <option value="AI">AI</option>
                                            <option value="Mechanical">Mechanical</option>
                                            <option value="IT">IT</option>
                                        </select>
                                    </div>
                                    <div className="d-grid mt-4 pb-2">
                                        <button type="submit" className="btn-primary-custom border-0 py-3"><i className="bi bi-save me-2"></i> Save Student</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
