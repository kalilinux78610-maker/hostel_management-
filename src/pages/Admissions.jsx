export default function Admissions() {
    return (
        <div className="py-20 container mx-auto px-6">
            <h1 className="text-4xl font-bold text-primary mb-8 text-center">Admissions</h1>

            <div className="flex flex-col md:flex-row gap-12 items-center mb-16">
                <div className="flex-1">
                    <h2 className="text-3xl font-bold mb-4">Join Our Community</h2>
                    <p className="text-lg text-gray-700 mb-6">
                        We are looking for students who are passionate, curious, and ready to make a difference. Our admission process is designed to identify potential and character.
                    </p>
                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center"><i className="fas fa-check-circle text-secondary mr-3"></i> Comprehensive Curriculum</li>
                        <li className="flex items-center"><i className="fas fa-check-circle text-secondary mr-3"></i> World-Class Faculty</li>
                        <li className="flex items-center"><i className="fas fa-check-circle text-secondary mr-3"></i> Dynamic Campus Life</li>
                    </ul>
                </div>
                <div className="flex-1">
                    <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80" alt="Students" className="rounded-lg shadow-lg w-full" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <AdmissionCard
                    title="Undergraduate"
                    desc="For high school graduates starting their journey."
                    reqs={["High School Diploma", "SAT/ACT Scores", "Motivation Letter"]}
                />
                <AdmissionCard
                    title="Postgraduate"
                    desc="For professionals seeking advanced degrees."
                    reqs={["Bachelor's Degree", "GRE/GMAT Scores", "2 Recommendations"]}
                />
                <AdmissionCard
                    title="International"
                    desc="For students from around the world."
                    reqs={["TOEFL/IELTS Scores", "Visa Support", "Global Scholarship"]}
                />
            </div>
        </div>
    );
}

function AdmissionCard({ title, desc, reqs }) {
    return (
        <div className="bg-bg-off-white p-8 rounded-lg text-center">
            <h3 className="text-2xl font-bold text-primary mb-2">{title}</h3>
            <p className="text-gray-600 mb-6 text-sm">{desc}</p>
            <div className="text-left mb-6">
                <strong className="block mb-2 text-gray-800">Requirements:</strong>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                    {reqs.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
            </div>
            <button className="px-6 py-2 bg-primary text-white rounded hover:bg-opacity-90 transition-colors w-full">
                Download Brochure
            </button>
        </div>
    );
}
