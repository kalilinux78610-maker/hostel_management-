import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { QRCodeCanvas } from 'qrcode.react';

export default function SecurityDashboard() {
    const { user, logout } = useAuth();
    const [scanId, setScanId] = useState('');
    const [scannedLeave, setScannedLeave] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [recentLogs, setRecentLogs] = useState([]);
    const [sosAlerts, setSosAlerts] = useState([]);
    const [stats, setStats] = useState({ totalExits: 0, totalEntries: 0, currentlyOut: 0 });

    // Fetch recent activity on load
    useEffect(() => {
        fetchRecentActivity();
        const sosInterval = setInterval(fetchSOS, 5000); // Poll SOS every 5s
        return () => clearInterval(sosInterval);
    }, []);

    const fetchSOS = async () => {
        try {
            const res = await fetch('/api/sos');
            const data = await res.json();
            setSosAlerts(data);
        } catch (err) {
            console.error('SOS fetch failed:', err);
        }
    };

    const resolveSOS = async (id) => {
        try {
            await fetch(`/api/sos/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'Resolved' })
            });
            fetchSOS();
        } catch (err) {
            alert("Failed to resolve SOS");
        }
    };

    const fetchRecentActivity = async () => {
        try {
            // Use role=security to get all student activity
            const res = await fetch('/api/leaves?role=security');
            const data = await res.json();

            // Filter only approved leaves with actual activity
            const logsWithActivity = data.filter(l => l.actual_out_time || l.actual_in_time);
            setRecentLogs(logsWithActivity.slice(0, 10)); // Last 10

            // Get Today's date string (matching DB format if needed, but here we just check if it contains today's date)
            const todayStr = new Date().toLocaleDateString();

            // Calculate stats (Today's exits and entries)
            const exitsToday = logsWithActivity.filter(l =>
                l.actual_out_time && l.actual_out_time.includes(todayStr)
            ).length;

            const entriesToday = logsWithActivity.filter(l =>
                l.actual_in_time && l.actual_in_time.includes(todayStr)
            ).length;

            const currentlyOut = logsWithActivity.filter(l =>
                l.actual_out_time && !l.actual_in_time
            ).length;

            setStats({ totalExits: exitsToday, totalEntries: entriesToday, currentlyOut });
        } catch (err) {
            console.error('Failed to fetch activity:', err);
        }
    };

    const handleScan = async () => {
        setError('');
        setMessage('');
        setScannedLeave(null);

        if (!scanId.trim()) {
            setError('Please enter a Pass ID');
            return;
        }

        try {
            const res = await fetch('/api/security/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ leave_id: scanId })
            });

            const data = await res.json();

            if (data.success) {
                setScannedLeave(data.leave);
                setMessage(`✅ Valid Pass - ${data.leave.student_name}`);
            } else {
                setError(data.message || 'Invalid or Not Approved');
            }
        } catch (err) {
            setError('Failed to scan. Check connection.');
        }
    };


    const handleLog = async (action) => {
        if (!scannedLeave) return;

        try {
            const res = await fetch('/api/security/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ leave_id: scannedLeave.id, action })
            });

            const data = await res.json();

            if (data.success) {
                setMessage(data.message);

                // Re-scan the same pass to show updated status
                const scanRes = await fetch('/api/security/scan', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ leave_id: scannedLeave.id })
                });
                const scanData = await scanRes.json();
                if (scanData.success) {
                    setScannedLeave(scanData.leave);
                }

                // Refresh activity with a small delay to ensure DB is updated
                setTimeout(() => {
                    fetchRecentActivity();
                }, 500);
            } else {
                setError('Failed to log action');
            }
        } catch (err) {
            setError('Network error');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="container mx-auto max-w-7xl">
                {/* Header */}
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-primary">🛡️ Security Dashboard</h1>
                        <p className="text-gray-600 mt-1">Gate Pass Verification & Entry Logs</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="font-bold text-gray-700">Officer: {user?.name}</span>
                        <button onClick={logout} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
                            Logout
                        </button>
                    </div>
                </header>

                {/* --- EMERGENCY SOS ALERTS (FLASHING) --- */}
                {sosAlerts.length > 0 && (
                    <div className="mb-8 space-y-4">
                        {sosAlerts.map(sos => (
                            <div key={sos.id} className="bg-red-600 text-white p-6 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.5)] flex justify-between items-center animate-pulse border-4 border-white">
                                <div className="flex items-center gap-6">
                                    <span className="text-5xl">🚨</span>
                                    <div>
                                        <h2 className="text-2xl font-black uppercase tracking-tighter">EMERGENCY SOS ALERT</h2>
                                        <p className="text-lg font-bold">Student: {sos.student_name} | Room: {sos.room_number} | Block: {sos.hostel_block}</p>
                                        <p className="text-sm opacity-80 mt-1">Triggered: {new Date(sos.created_at).toLocaleTimeString()}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => resolveSOS(sos.id)}
                                    className="px-8 py-3 bg-white text-red-600 font-black rounded-lg hover:bg-gray-100 transition-all uppercase"
                                >
                                    Mark Resolved
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Total Exits Today</p>
                                <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalExits}</p>
                            </div>
                            <div className="text-4xl text-blue-500">🚪</div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Total Entries Today</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">{stats.totalEntries}</p>
                            </div>
                            <div className="text-4xl text-green-500">✅</div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Currently Out</p>
                                <p className="text-3xl font-bold text-orange-600 mt-2">{stats.currentlyOut}</p>
                            </div>
                            <div className="text-4xl text-orange-500">🚶</div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Scanner Section */}
                    <div className="bg-white p-8 rounded-lg shadow-md border-t-4 border-primary">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <span>📷</span> Scan Gate Pass
                        </h2>

                        {/* Input */}
                        <div className="mb-6">
                            <label className="block text-gray-700 font-bold mb-2">Pass ID / QR Code</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none text-lg"
                                    placeholder="Enter Pass ID..."
                                    value={scanId}
                                    onChange={(e) => setScanId(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleScan()}
                                />
                                <button
                                    onClick={handleScan}
                                    className="px-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-opacity-90 transition-all"
                                >
                                    Scan
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        {message && (
                            <div className="mb-4 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded">
                                {message}
                            </div>
                        )}

                        {error && (
                            <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded">
                                {error}
                            </div>
                        )}

                        {/* Scanned Leave Details - Enhanced Gate Pass Display */}
                        {scannedLeave && (
                            <div className="border-2 border-green-500 rounded-lg p-6 bg-white shadow-lg">
                                {/* Header */}
                                <div className="text-center border-b-2 border-primary pb-4 mb-6">
                                    <h2 className="text-2xl font-bold text-primary uppercase tracking-wide">Gate Pass</h2>
                                    <p className="text-sm text-gray-500">Official Hostel Leave Pass</p>
                                    <div className="mt-3 inline-block bg-green-50 px-4 py-2 rounded-lg border border-green-200">
                                        <p className="text-green-800 font-bold text-lg">✅ VERIFIED & APPROVED</p>
                                        <p className="text-xs text-green-600">Pass ID: #{scannedLeave.id}8823</p>
                                    </div>
                                </div>

                                {/* Pass Details */}
                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="font-bold text-gray-600">Student Name:</span>
                                        <span className="font-bold text-gray-900">{scannedLeave.student_name}</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="font-bold text-gray-600">Leave Type:</span>
                                        <span className="capitalize font-semibold text-gray-900">{scannedLeave.type}</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="font-bold text-gray-600">Valid From:</span>
                                        <span className="text-gray-900">{scannedLeave.start_date} {scannedLeave.start_time}</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="font-bold text-gray-600">Valid To:</span>
                                        <span className="text-gray-900">{scannedLeave.end_date} {scannedLeave.end_time}</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="font-bold text-gray-600">Reason:</span>
                                        <span className="text-right text-gray-900">{scannedLeave.reason}</span>
                                    </div>

                                    {/* Entry/Exit Status */}
                                    {(scannedLeave.actual_out_time || scannedLeave.actual_in_time) && (
                                        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                            <p className="font-bold text-blue-800 mb-2">📋 Activity Log:</p>
                                            {scannedLeave.actual_out_time && (
                                                <p className="text-sm text-blue-700">🚪 Exit: {scannedLeave.actual_out_time}</p>
                                            )}
                                            {scannedLeave.actual_in_time && (
                                                <p className="text-sm text-blue-700">✅ Entry: {scannedLeave.actual_in_time}</p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* QR Code */}
                                <div className="flex flex-col items-center mb-6 p-4 bg-gray-50 rounded-lg">
                                    <QRCodeCanvas value={scannedLeave.id.toString()} size={150} />
                                    <p className="text-xs text-gray-500 mt-3">QR Code for Verification</p>
                                    <p className="text-xs font-bold text-gray-700">Pass ID: {scannedLeave.id}</p>
                                </div>

                                {/* Action Buttons */}
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        onClick={() => handleLog('exit')}
                                        disabled={scannedLeave.actual_out_time}
                                        className={`py-3 rounded-lg font-bold transition-all ${scannedLeave.actual_out_time
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-orange-500 text-white hover:bg-orange-600 shadow-md hover:shadow-lg'
                                            }`}
                                    >
                                        {scannedLeave.actual_out_time ? '✓ Already Exited' : '🚪 Log Exit'}
                                    </button>
                                    <button
                                        onClick={() => handleLog('entry')}
                                        disabled={!scannedLeave.actual_out_time || scannedLeave.actual_in_time}
                                        className={`py-3 rounded-lg font-bold transition-all ${!scannedLeave.actual_out_time || scannedLeave.actual_in_time
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-green-500 text-white hover:bg-green-600 shadow-md hover:shadow-lg'
                                            }`}
                                    >
                                        {scannedLeave.actual_in_time ? '✓ Already Entered' : '✅ Log Entry'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <span>📋</span> Recent Activity
                        </h2>
                        <div className="space-y-3 max-h-[600px] overflow-y-auto">
                            {recentLogs.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">No activity yet</p>
                            ) : (
                                recentLogs.map((log) => (
                                    <div
                                        key={log.id}
                                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="font-bold text-gray-800">{log.student_name}</p>
                                                <p className="text-xs text-gray-500 capitalize">
                                                    {log.type} - Pass #{log.id}
                                                </p>
                                            </div>
                                            <span
                                                className={`px-2 py-1 rounded text-xs font-bold ${log.actual_in_time
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-orange-100 text-orange-700'
                                                    }`}
                                            >
                                                {log.actual_in_time ? '✅ Returned' : '🚪 Out'}
                                            </span>
                                        </div>
                                        {log.actual_out_time && (
                                            <p className="text-xs text-gray-600">
                                                🚪 Exit: {log.actual_out_time}
                                            </p>
                                        )}
                                        {log.actual_in_time && (
                                            <p className="text-xs text-gray-600">
                                                ✅ Entry: {log.actual_in_time}
                                            </p>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
