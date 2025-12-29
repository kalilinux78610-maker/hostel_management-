import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { QRCodeCanvas } from 'qrcode.react';


export default function StudentDashboard() {
    const { user, logout } = useAuth();
    const [leaves, setLeaves] = useState([]);
    const [newLeave, setNewLeave] = useState({ type: 'home', start_date: '', end_date: '', start_time: '', end_time: '', reason: '' });

    const [complaints, setComplaints] = useState([]);
    const [newComplaint, setNewComplaint] = useState({ category: 'Maintenance', description: '' });
    const [activeTab, setActiveTab] = useState('leaves'); // 'leaves' | 'complaints'

    useEffect(() => {
        fetchLeaves();
        fetchComplaints();
    }, [user]);

    const fetchLeaves = async () => {
        if (!user) return;
        const res = await fetch(`/api/leaves?role=student&user_id=${user.id}`);
        const data = await res.json();
        setLeaves(data);
    };

    const fetchComplaints = async () => {
        if (!user) return;
        const res = await fetch(`/api/complaints?role=student&student_id=${user.id}`);
        const data = await res.json();
        setComplaints(data);
    };

    const handleApply = async (e) => {
        e.preventDefault();
        if (!user) return;

        const body = {
            ...newLeave,
            student_id: user.id,
            student_name: user.name
        };

        const res = await fetch('/api/leaves', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        const data = await res.json();
        if (res.ok) {
            alert(data.message);
            setNewLeave({ type: 'home', start_date: '', end_date: '', start_time: '', end_time: '', reason: '' });
            fetchLeaves();
        } else {
            alert('Failed to apply');
        }
    };

    const handleComplaint = async (e) => {
        e.preventDefault();
        const res = await fetch('/api/complaints', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                student_id: user.id,
                student_name: user.name,
                ...newComplaint
            })
        });
        if (res.ok) {
            alert("Complaint submitted!");
            setNewComplaint({ category: 'Maintenance', description: '' });
            fetchComplaints();
        }
    };

    const handleSOS = async () => {
        if (!confirm("⚠️ ARE YOU SURE? This will send an IMMEDIATE EMERGENCY ALERT to the Warden and Security.")) return;

        try {
            const res = await fetch('/api/sos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    student_id: user.id,
                    student_name: user.name,
                    room_number: user.room_number,
                    hostel_block: user.hostel_block
                })
            });
            const data = await res.json();
            if (data.success) {
                alert("🚨 SOS ALERT LOGGED! Help is on the way.");
            }
        } catch (err) {
            alert("Connection error. Call security immediately!");
        }
    };

    const [selectedPass, setSelectedPass] = useState(null);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header with Gradient */}
            <header className="bg-gradient-to-r from-primary to-blue-700 text-white p-6 shadow-lg">
                <div className="container mx-auto flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-2">
                            <span>🛡️</span> RNGPIT Student Hub
                        </h1>
                        <p className="text-blue-100 opacity-80 mt-1">Room {user?.room_number} | Block {user?.hostel_block}</p>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className={`px-4 py-1.5 rounded-full text-sm font-bold shadow-inner ${leaves.some(l => l.actual_out_time && !l.actual_in_time)
                            ? 'bg-red-500 text-white'
                            : 'bg-green-500 text-white'
                            }`}>
                            {leaves.some(l => l.actual_out_time && !l.actual_in_time) ? '● OUTSIDE' : '● IN HOSTEL'}
                        </div>
                        <button onClick={logout} className="px-4 py-2 bg-white text-primary font-bold rounded-lg hover:bg-opacity-90 transition-all">
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <div className="container mx-auto p-6 flex-1">
                {/* Tabs */}
                <div className="flex gap-4 mb-8 border-b">
                    <button
                        onClick={() => setActiveTab('leaves')}
                        className={`pb-4 px-6 font-bold transition-all ${activeTab === 'leaves' ? 'border-b-4 border-primary text-primary' : 'text-gray-500'}`}
                    >
                        📝 Leave Management
                    </button>
                    <button
                        onClick={() => setActiveTab('complaints')}
                        className={`pb-4 px-6 font-bold transition-all ${activeTab === 'complaints' ? 'border-b-4 border-primary text-primary' : 'text-gray-500'}`}
                    >
                        🛠️ Digital Complaint Box
                    </button>
                </div>

                {activeTab === 'leaves' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Apply for Leave Form */}
                        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-800">
                                <span className="p-2 bg-blue-50 text-blue-600 rounded-lg">📄</span>
                                Apply for Leave
                            </h2>
                            <form onSubmit={handleApply} className="space-y-4">
                                <div>
                                    <label className="block text-gray-600 text-sm font-bold mb-2">Leave Type</label>
                                    <select
                                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-primary transition-all"
                                        value={newLeave.type}
                                        onChange={(e) => setNewLeave({ ...newLeave, type: e.target.value })}
                                    >
                                        <option value="home">Home Visit</option>
                                        <option value="outing">Outing</option>
                                        <option value="emergency">Emergency</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-1 gap-4">
                                    <div className="bg-gray-50 p-4 rounded-xl">
                                        <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Start</p>
                                        <div className="flex gap-2">
                                            <input type="date" className="flex-1 bg-transparent border-none p-0 focus:ring-0" value={newLeave.start_date} onChange={(e) => setNewLeave({ ...newLeave, start_date: e.target.value })} required />
                                            <input type="time" className="w-24 bg-transparent border-none p-0 focus:ring-0" value={newLeave.start_time} onChange={(e) => setNewLeave({ ...newLeave, start_time: e.target.value })} required />
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-xl">
                                        <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">End</p>
                                        <div className="flex gap-2">
                                            <input type="date" className="flex-1 bg-transparent border-none p-0 focus:ring-0" value={newLeave.end_date} onChange={(e) => setNewLeave({ ...newLeave, end_date: e.target.value })} required />
                                            <input type="time" className="w-24 bg-transparent border-none p-0 focus:ring-0" value={newLeave.end_time} onChange={(e) => setNewLeave({ ...newLeave, end_time: e.target.value })} required />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-gray-600 text-sm font-bold mb-2">Detailed Reason</label>
                                    <textarea
                                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl h-24 focus:ring-2 focus:ring-primary transition-all"
                                        placeholder="Explain the reason for your leave request..."
                                        value={newLeave.reason}
                                        onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
                                        required
                                    ></textarea>
                                </div>
                                <button type="submit" className="w-full py-4 bg-primary text-white font-bold rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all">
                                    Submit Request
                                </button>
                            </form>
                        </div>

                        {/* Leave History List */}
                        <div className="lg:col-span-2 space-y-6">
                            <h2 className="text-xl font-bold text-gray-800">Your Leave Passes</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {leaves.length === 0 ? <p className="text-gray-500">No leave requests found.</p> : (
                                    leaves.map(leave => (
                                        <div key={leave.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:border-primary transition-all group relative overflow-hidden">
                                            <div className={`absolute top-0 right-0 w-2 h-full ${leave.status === 'Approved' ? 'bg-green-500' : leave.status === 'Rejected' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">📅</div>
                                                    <div>
                                                        <h3 className="font-bold text-gray-800 capitalize">{leave.type}</h3>
                                                        <p className="text-xs text-gray-500">ID: #{leave.id}</p>
                                                    </div>
                                                </div>
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest 
                                                    ${leave.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                        leave.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                            'bg-yellow-100 text-yellow-700'}`}>
                                                    {leave.status}
                                                </span>
                                            </div>
                                            <div className="space-y-2 mb-4">
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-gray-400">Duration:</span>
                                                    <span className="font-bold text-gray-700">{leave.start_date} → {leave.end_date}</span>
                                                </div>
                                                <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded-lg line-clamp-1">{leave.reason}</p>
                                            </div>
                                            {leave.status === 'Approved' && (
                                                <button
                                                    onClick={() => setSelectedPass(leave)}
                                                    className="w-full py-2 bg-blue-50 text-primary text-sm font-bold rounded-xl hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2"
                                                >
                                                    ✨ View Gate Pass
                                                </button>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* New Complaint Form */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                            <h2 className="text-2xl font-bold mb-6 text-gray-800">Submit a Complaint</h2>
                            <form onSubmit={handleComplaint} className="space-y-6">
                                <div>
                                    <label className="block text-gray-600 font-bold mb-2">Category</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {['Maintenance', 'Food', 'Wifi', 'Other'].map(cat => (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => setNewComplaint({ ...newComplaint, category: cat })}
                                                className={`py-3 rounded-xl font-bold border-2 transition-all ${newComplaint.category === cat ? 'border-primary bg-blue-50 text-primary' : 'border-gray-100 text-gray-500 hover:border-gray-200'}`}
                                            >
                                                {cat}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-gray-600 font-bold mb-2">Describe the issue</label>
                                    <textarea
                                        className="w-full px-4 py-4 bg-gray-50 border-none rounded-xl h-32 focus:ring-2 focus:ring-primary"
                                        placeholder="Be specific (e.g., Tap leaking in Room 101)..."
                                        value={newComplaint.description}
                                        onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
                                        required
                                    ></textarea>
                                </div>
                                <button type="submit" className="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg ring-offset-2 hover:opacity-90">
                                    Post Complaint
                                </button>
                            </form>
                        </div>

                        {/* Complaint History */}
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold text-gray-800">Tracking Your Issues</h2>
                            <div className="space-y-4">
                                {complaints.length === 0 ? <p className="text-gray-500">No complaints logged yet.</p> : (
                                    complaints.map(c => (
                                        <div key={c.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center group">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl ${c.status === 'Resolved' ? 'bg-green-50 text-green-500' : 'bg-orange-50 text-orange-500'}`}>
                                                    {c.category === 'Maintenance' ? '🔧' : c.category === 'Food' ? '🍱' : '💡'}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-800">{c.description}</p>
                                                    <p className="text-xs text-gray-500">{new Date(c.created_at).toLocaleDateString()} • {c.category}</p>
                                                </div>
                                            </div>
                                            <span className={`px-4 py-2 rounded-xl text-xs font-bold ${c.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                                {c.status}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Gate Pass Modal - Enhanced */}
            {selectedPass && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
                    <div className="bg-white rounded-3xl max-w-md w-full relative overflow-hidden shadow-2xl">
                        <div className="bg-primary p-6 text-center text-white">
                            <h2 className="text-2xl font-bold uppercase tracking-widest">Digital Gate Pass</h2>
                            <p className="text-blue-200 text-xs mt-1">Official ID: #{selectedPass.id}8823</p>
                        </div>
                        <div className="p-8">
                            <div className="grid grid-cols-2 gap-6 mb-8 text-sm">
                                <div>
                                    <p className="text-gray-400 font-bold uppercase text-[10px] mb-1">Student</p>
                                    <p className="font-black text-gray-800">{user.name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 font-bold uppercase text-[10px] mb-1">Room</p>
                                    <p className="font-black text-gray-800">{user.room_number}/{user.hostel_block}</p>
                                </div>
                                <div className="col-span-2 p-3 bg-blue-50 rounded-xl flex justify-between items-center">
                                    <div>
                                        <p className="text-blue-400 font-bold uppercase text-[10px]">Valid Until</p>
                                        <p className="font-black text-blue-900">{selectedPass.end_date} @ {selectedPass.end_time}</p>
                                    </div>
                                    <div className="px-3 py-1 bg-blue-200 text-blue-900 rounded-lg font-black text-[10px]">ACTIVE</div>
                                </div>
                            </div>
                            <div className="flex flex-col items-center bg-gray-50 p-6 rounded-2xl border-2 border-dashed border-gray-200">
                                <QRCodeCanvas value={selectedPass.id.toString()} size={160} />
                                <p className="text-xs text-gray-400 font-bold mt-4 uppercase tracking-tighter">Scan ID at Gate Controller</p>
                            </div>
                            <div className="mt-8 flex gap-3">
                                <button onClick={() => window.print()} className="flex-1 py-4 bg-gray-800 text-white rounded-2xl font-bold hover:opacity-90 transition-all">Download</button>
                                <button onClick={() => setSelectedPass(null)} className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200">Dismiss</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* SOS Button - Enhanced */}
            <button
                onClick={handleSOS}
                className="fixed bottom-10 right-10 bg-red-600 text-white px-8 py-4 rounded-full flex items-center gap-3 shadow-[0_0_30px_rgba(220,38,38,0.5)] hover:bg-red-700 hover:scale-110 transition-all border-4 border-white z-50 group"
            >
                <span className="text-2xl group-hover:animate-bounce">🆘</span>
                <span className="font-black text-lg tracking-tighter">EMERGENCY SOS</span>
            </button>
        </div>
    );
}
