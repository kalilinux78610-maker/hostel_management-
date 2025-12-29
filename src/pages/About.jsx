export default function About() {
    return (
        <div className="py-20 container mx-auto px-6">
            <h1 className="text-4xl font-bold text-primary mb-8 text-center">About RNGPIT</h1>

            <div className="max-w-4xl mx-auto">
                <div className="mb-12">
                    <img
                        src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
                        alt="Campus"
                        className="w-full h-96 object-cover rounded-lg shadow-lg mb-8"
                    />
                    <p className="text-lg text-gray-700 leading-relaxed mb-6">
                        Founded in 1985, RNGPIT has been a beacon of knowledge and innovation for over four decades. We are committed to fostering an environment where critical thinking, creativity, and technical excellence thrive.
                    </p>
                    <p className="text-lg text-gray-700 leading-relaxed">
                        Our campus is home to over 10,000 students from 50+ countries, creating a vibrant and diverse community. With state-of-the-art facilities and a faculty comprising of industry leaders, we ensure that our students are ready to tackle the challenges of tomorrow.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                    <div className="p-6 bg-bg-off-white rounded-lg">
                        <i className="fas fa-bullseye text-4xl text-primary mb-4"></i>
                        <h3 className="text-xl font-bold mb-2">Our Mission</h3>
                        <p className="text-gray-600">To empower students to become leaders and innovators.</p>
                    </div>
                    <div className="p-6 bg-bg-off-white rounded-lg">
                        <i className="fas fa-eye text-4xl text-primary mb-4"></i>
                        <h3 className="text-xl font-bold mb-2">Our Vision</h3>
                        <p className="text-gray-600">To be a globally recognized center of excellence in education.</p>
                    </div>
                    <div className="p-6 bg-bg-off-white rounded-lg">
                        <i className="fas fa-heart text-4xl text-primary mb-4"></i>
                        <h3 className="text-xl font-bold mb-2">Our Values</h3>
                        <p className="text-gray-600">Integrity, Excellence, Innovation, and Inclusivity.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
