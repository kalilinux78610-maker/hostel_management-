import { useState } from 'react';
export default function Contact() {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                alert('Message Sent Successfully! ID: ' + data.id);
                setFormData({ name: '', email: '', subject: '', message: '' });
            } else {
                alert('Error: ' + data.error);
            }
        } catch (err) {
            console.error(err);
            alert('Failed to send message.');
        }
    };

    return (
        <div className="py-20 container mx-auto px-6">
            <h1 className="text-4xl font-bold text-primary mb-12 text-center">Get In Touch</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Contact Info */}
                <div>
                    <h2 className="text-2xl font-bold text-primary mb-6">Contact Information</h2>
                    <div className="space-y-6">
                        <div className="flex items-start">
                            <i className="fas fa-map-marker-alt text-secondary text-2xl mr-4 mt-1"></i>
                            <div>
                                <h4 className="font-bold">Address</h4>
                                <p className="text-gray-600">RNGPIT<br />123 Education Lane, Knowledge City<br />State, Country - 123456</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <i className="fas fa-phone text-secondary text-2xl mr-4 mt-1"></i>
                            <div>
                                <h4 className="font-bold">Phone</h4>
                                <p className="text-gray-600">+1 (555) 123-4567</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <i className="fas fa-envelope text-secondary text-2xl mr-4 mt-1"></i>
                            <div>
                                <h4 className="font-bold">Email</h4>
                                <p className="text-gray-600">info@rngpit.edu</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 h-64 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500">
                        Google Maps Placeholder
                    </div>
                </div>

                {/* Form */}
                <div className="bg-white p-8 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold text-primary mb-6">Send us a Message</h2>
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div>
                            <label className="block text-gray-700 font-bold mb-2">Full Name</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2 border rounded focus:outline-none focus:border-primary" placeholder="Your Name" required />
                        </div>
                        <div>
                            <label className="block text-gray-700 font-bold mb-2">Email Address</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-2 border rounded focus:outline-none focus:border-primary" placeholder="your@email.com" required />
                        </div>
                        <div>
                            <label className="block text-gray-700 font-bold mb-2">Subject</label>
                            <input type="text" name="subject" value={formData.subject} onChange={handleChange} className="w-full px-4 py-2 border rounded focus:outline-none focus:border-primary" placeholder="Inquiry Subject" required />
                        </div>
                        <div>
                            <label className="block text-gray-700 font-bold mb-2">Message</label>
                            <textarea name="message" value={formData.message} onChange={handleChange} className="w-full px-4 py-2 border rounded focus:outline-none focus:border-primary h-32" placeholder="Your Message..." required></textarea>
                        </div>
                        <button type="submit" className="w-full py-3 bg-primary text-white font-bold rounded hover:bg-opacity-90 transition-colors">
                            Send Message
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
