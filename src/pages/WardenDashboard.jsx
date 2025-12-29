import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function WardenDashboard() {
    const { user, logout } = useAuth();
    const [requests, setRequests] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [activeTab, setActiveTab] = useState('leaves');

    useEffect(() => {
        fetchRequests();
        fetchComplaints();
    }, [user]);

    const fetchRequests = async () => {
        if (!user) return;
        const res = await fetch(`/api/leaves?role=warden&hostel_block=${user.hostel_block}`);
        const data = await res.json();
        setRequests(data);
    };

    const fetchComplaints = async () => {
        if (!user) return;
        const res = await fetch(`/api/complaints`);
        const data = await res.json();
        setComplaints(data);
    };

    const handleStatusUpdate = async (id, action) => {
        const res = await fetch(`/api/leaves/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, role: 'warden' })
        });
        const data = await res.json();
        if (res.ok) {
            alert(data.message);
            fetchRequests();
        } else {
            alert('Failed to update status');
        }
    };

    const handleComplaintResolve = async (id) => {
        const res = await fetch(`/api/complaints/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Resolved' })
        });
        if (res.ok) {
            alert("Complaint marked as resolved!");
            fetchComplaints();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="container mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-primary">Warden Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <span className="font-bold text-gray-700">Block {user?.hostel_block}</span>
                        <button onClick={logout} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">Logout</button>
                    </div>
                </header>

                <div className="flex gap-4 mb-8 border-b">
                    <button
                        onClick={() => setActiveTab('leaves')}
                        className={`pb-4 px-6 font-bold transition-all ${activeTab === 'leaves' ? 'border-b-4 border-primary text-primary' : 'text-gray-500'}`}
                    >
                        📝 Leave Requests
                    </button>
                    <button
                        onClick={() => setActiveTab('complaints')}
                        className={`pb-4 px-6 font-bold transition-all ${activeTab === 'complaints' ? 'border-b-4 border-primary text-primary' : 'text-gray-500'}`}
                    >
                        🛠️ Student Complaints
                    </button>
                </div>

                {activeTab === 'leaves' ? (
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-6">Pending Requests</h2>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left">
                                <thead>
                                    <tr className="bg-gray-100 border-b">
                                        <th className="py-3 px-4">Student</th>
                                        <th className="py-3 px-4">Type</th>
                                        <th className="py-3 px-4">Duration</th>
                                        <th className="py-3 px-4">Reason</th>
                                        <th className="py-3 px-4">Status</th>
                                        <th className="py-3 px-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requests.map(req => (
                                        <tr key={req.id} className="border-b hover:bg-gray-50">
                                            <td className="py-3 px-4 font-bold">{req.student_name}</td>
                                            <td className="py-3 px-4 capitalize">{req.type}</td>
                                            <td className="py-3 px-4 text-sm">{req.start_date} to {req.end_date}</td>
                                            <td className="py-3 px-4">{req.reason}</td>
                                            <td className="py-3 px-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold 
                                            ${req.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                        req.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                            'bg-yellow-100 text-yellow-700'}`}>
                                                    {req.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4">
                                                {req.status === 'Pending' && (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleStatusUpdate(req.id, 'approve')}
                                                            className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusUpdate(req.id, 'reject')}
                                                            className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {requests.length === 0 && <p className="text-center py-8 text-gray-500">No requests found.</p>}
                        </div>
                    </div>
                ) : (
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-6">Service & Maintenance Tickets</h2>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left">
                                <thead>
                                    <tr className="bg-gray-100 border-b">
                                        <th className="py-3 px-4">Student</th>
                                        <th className="py-3 px-4">Category</th>
                                        <th className="py-3 px-4">Description</th>
                                        <th className="py-3 px-4">Date</th>
                                        <th className="py-3 px-4">Status</th>
                                        <th className="py-3 px-4">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {complaints.map(c => (
                                        <tr key={c.id} className="border-b hover:bg-gray-50">
                                            <td className="py-3 px-4 font-bold">{c.student_name}</td>
                                            <td className="py-3 px-4">
                                                <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-bold">{c.category}</span>
                                            </td>
                                            <td className="py-3 px-4">{c.description}</td>
                                            <td className="py-3 px-4 text-sm text-gray-500">{new Date(c.created_at).toLocaleDateString()}</td>
                                            <td className="py-3 px-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${c.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                                    {c.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4">
                                                {c.status === 'Pending' && (
                                                    <button
                                                        onClick={() => handleComplaintResolve(c.id)}
                                                        className="px-3 py-1 bg-primary text-white rounded text-sm hover:bg-opacity-90"
                                                    >
                                                        Mark Resolved
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {complaints.length === 0 && <p className="text-center py-8 text-gray-500">No complaints found.</p>}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
