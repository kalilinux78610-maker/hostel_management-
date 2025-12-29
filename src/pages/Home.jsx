import { Link } from 'react-router-dom';
import collegeBg from '../assets/college_bg.png';

export default function Home() {
    return (
        <>
            {/* Hero Section */}
            <section className="relative h-[80vh] flex items-center justify-center text-center text-white bg-cover bg-center" style={{ backgroundImage: `linear-gradient(rgba(128, 0, 0, 0.9), rgba(128, 0, 0, 0.8)), url(${collegeBg})` }}>
                <div className="container mx-auto px-6">
                    <h1 className="text-4xl md:text-6xl font-bold mb-4 animate-[fadeInDown_1s_ease]">
                        Shaping the Future of Innovation
                    </h1>
                    <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto animate-[fadeInUp_1s_ease_0.5s_backwards] text-gray-200">
                        Join a community of scholars, innovators, and leaders at RNGPIT.
                    </p>
                    <Link to="/admissions" className="inline-block px-8 py-3 bg-secondary text-primary font-bold rounded hover:bg-yellow-500 hover:-translate-y-1 transition-all duration-300 shadow-lg">
                        Apply Now
                    </Link>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-bg-light">
                <div className="container mx-auto px-6">
                    <h2 className="text-3xl font-bold text-center text-primary mb-12">Why Choose RNGPIT?</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon="fa-graduation-cap"
                            title="Expert Faculty"
                            description="Learn from industry experts and distinguished professors dedicated to your success."
                        />
                        <FeatureCard
                            icon="fa-flask"
                            title="Modern Labs"
                            description="Access state-of-the-art laboratories and research facilities to enhance your practical skills."
                        />
                        <FeatureCard
                            icon="fa-globe"
                            title="Global Alumni"
                            description="Join a vast network of successful alumni working in top companies across the globe."
                        />
                    </div>
                </div>
            </section>

            {/* News Section */}
            <section className="py-20 bg-bg-off-white">
                <div className="container mx-auto px-6">
                    <h2 className="text-3xl font-bold text-center text-primary mb-12">Latest News</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <NewsCard
                            title="Ranked #1 in Innovation"
                            date="Dec 15, 2025"
                            description="We are proud to be recognized as the top institute for innovation and research this year."
                        />
                        <NewsCard
                            title="Tech Fest 2025"
                            date="Jan 20, 2026"
                            description="Get ready for the biggest technical festival in the region. Registration open now."
                        />
                        <NewsCard
                            title="New Campus Wing"
                            date="Feb 05, 2026"
                            description="Inauguration of the new Robotics and AI research center."
                        />
                    </div>
                </div>
            </section>
        </>
    );
}

function FeatureCard({ icon, title, description }) {
    return (
        <div className="bg-white p-8 rounded-lg shadow-md border-t-4 border-secondary hover:-translate-y-2 transition-transform duration-300">
            <div className="text-4xl text-primary mb-4">
                <i className={`fas ${icon}`}></i>
            </div>
            <h3 className="text-xl font-bold text-primary mb-2">{title}</h3>
            <p className="text-gray-600">{description}</p>
        </div>
    );
}

function NewsCard({ title, date, description }) {
    return (
        <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div className="text-sm text-secondary font-bold mb-2">{date}</div>
            <h3 className="text-xl font-bold text-primary mb-2">{title}</h3>
            <p className="text-gray-600">{description}</p>
            <a href="#" className="text-primary font-bold mt-4 inline-block hover:underline">Read More &rarr;</a>
        </div>
    );
}
