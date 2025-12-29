import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const [requests, setRequests] = useState([]);

    useEffect(() => {
        fetchRequests();
    }, [user]);

    const fetchRequests = async () => {
        if (!user) return;
        const res = await fetch(`/api/leaves?role=admin`);
        const data = await res.json();
        setRequests(data);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="container mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-primary">Admin Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <span className="font-bold text-gray-700">Administrator</span>
                        <button onClick={logout} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">Logout</button>
                    </div>
                </header>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-6">All Leave Requests (Report)</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left">
                            <thead>
                                <tr className="bg-gray-100 border-b">
                                    <th className="py-3 px-4">Student</th>
                                    <th className="py-3 px-4">Type</th>
                                    <th className="py-3 px-4">Duration</th>
                                    <th className="py-3 px-4">Reason</th>
                                    <th className="py-3 px-4">Status</th>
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
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
