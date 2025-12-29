import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="bg-primary text-text-light sticky top-0 z-50 shadow-md">
            <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                <Link to="/" className="text-xl font-bold">
                    RNGPIT
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex gap-8 items-center">
                    <NavLink to="/" label="Home" />
                    <NavLink to="/about" label="About" />

                    {user ? (
                        <>
                            {user.role === 'student' && <NavLink to="/student-dashboard" label="Dashboard" />}
                            {user.role === 'rector' && <NavLink to="/rector-dashboard" label="Rector Panel" />}
                            {user.role === 'warden' && <NavLink to="/warden-dashboard" label="Warden Panel" />}
                            {user.role === 'admin' && <NavLink to="/admin-dashboard" label="Admin Panel" />}
                            {user.role === 'security' && <NavLink to="/security-dashboard" label="Security Gate" />}
                            <button onClick={handleLogout} className="font-medium hover:text-secondary transition-colors">Logout</button>
                        </>
                    ) : (
                        <Link to="/login" className="px-4 py-2 bg-secondary text-primary font-bold rounded hover:bg-yellow-500 transition-colors">
                            Login
                        </Link>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden text-2xl focus:outline-none"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <i className={`fas ${isOpen ? 'fa-times' : 'fa-bars'}`}></i>
                </button>

                {/* Mobile Menu */}
                <div className={`absolute top-full left-0 w-full bg-primary flex flex-col items-center gap-6 py-8 md:hidden transition-all duration-300 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
                    <NavLink to="/" label="Home" onClick={() => setIsOpen(false)} />
                    <NavLink to="/about" label="About Us" onClick={() => setIsOpen(false)} />

                    {user ? (
                        <>
                            {user.role === 'student' && <NavLink to="/student-dashboard" label="Dashboard" onClick={() => setIsOpen(false)} />}
                            {user.role === 'warden' && <NavLink to="/warden-dashboard" label="Warden Panel" onClick={() => setIsOpen(false)} />}
                            {user.role === 'rector' && <NavLink to="/rector-dashboard" label="Rector Panel" onClick={() => setIsOpen(false)} />}
                            {user.role === 'admin' && <NavLink to="/admin-dashboard" label="Admin Panel" onClick={() => setIsOpen(false)} />}
                            {user.role === 'security' && <NavLink to="/security-dashboard" label="Security Gate" onClick={() => setIsOpen(false)} />}
                            <button onClick={handleLogout} className="font-medium text-white hover:text-secondary transition-colors">Logout</button>
                        </>
                    ) : (
                        <Link to="/login" className="px-4 py-2 bg-secondary text-primary font-bold rounded hover:bg-yellow-500 transition-colors" onClick={() => setIsOpen(false)}>
                            Login
                        </Link>
                    )}
                </div>
            </nav>
        </header>
    );
}

function NavLink({ to, label, onClick }) {
    return (
        <Link
            to={to}
            className="relative font-medium hover:text-secondary transition-colors duration-300 group"
            onClick={onClick}
        >
            {label}
            <span className="absolute left-0 bottom-[-5px] w-0 h-0.5 bg-secondary transition-all duration-300 group-hover:w-full"></span>
        </Link>
    );
}
