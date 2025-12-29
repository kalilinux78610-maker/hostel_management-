import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();

            if (data.success) {
                login(data.user);
                // Redirect based on role
                if (data.user.role === 'student') navigate('/student-dashboard');
                else if (data.user.role === 'rector') navigate('/rector-dashboard');
                else if (data.user.role === 'warden') navigate('/warden-dashboard');
                else if (data.user.role === 'admin') navigate('/admin-dashboard');
                else navigate('/');
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Login failed. Please check backend connection.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md border-t-4 border-primary">
                <h2 className="text-2xl font-bold text-primary text-center mb-6">Hostel Login</h2>

                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 font-bold mb-2">Username</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border rounded focus:outline-none focus:border-primary"
                            placeholder="e.g. student"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 font-bold mb-2">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border rounded focus:outline-none focus:border-primary"
                            placeholder="******"
                            required
                        />
                    </div>
                    <button type="submit" className="w-full py-2 bg-primary text-white font-bold rounded hover:bg-opacity-90 transition-colors">
                        Login
                    </button>
                </form>

                <div className="mt-6 text-sm text-gray-500 text-center">
                    <p>Demo Credentials:</p>
                    <ul className="mt-2 text-left inline-block">
                        <li>Student: student / student123</li>
                        <li>Warden: warden / warden123</li>
                        <li>Admin: admin / admin123</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
