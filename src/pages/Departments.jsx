export default function Departments() {
    const departments = [
        { name: "Computer Science", icon: "fa-laptop-code", desc: "Software engineering, AI, and cybersecurity." },
        { name: "Mechanical Engineering", icon: "fa-cogs", desc: "Robotics, thermodynamics, and design." },
        { name: "Civil Engineering", icon: "fa-building", desc: "Urban planning and structural integrity." },
        { name: "Business Administration", icon: "fa-chart-line", desc: "Marketing, finance, and management." },
        { name: "Fine Arts", icon: "fa-palette", desc: "Visual arts, design, and media." },
        { name: "Applied Sciences", icon: "fa-dna", desc: "Physics, chemistry, and biology research." }
    ];

    return (
        <div className="py-20 container mx-auto px-6">
            <h1 className="text-4xl font-bold text-primary mb-12 text-center">Academic Departments</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {departments.map((dept, index) => (
                    <div key={index} className="bg-white p-8 rounded-lg shadow-md hover:shadow-xl transition-shadow border-l-4 border-secondary">
                        <i className={`fas ${dept.icon} text-4xl text-primary mb-4`}></i>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">{dept.name}</h3>
                        <p className="text-gray-600">{dept.desc}</p>
                        <button className="mt-4 text-primary font-bold hover:text-secondary transition-colors">
                            View Programs &rarr;
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
