export default function Footer() {
    return (
        <footer className="bg-primary text-text-light pt-12 pb-4">
            <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                    <h3 className="text-xl font-bold text-secondary mb-4">RNGPIT</h3>
                    <p className="text-gray-300">
                        Empowering minds, transforming lives. A premier institution for higher learning committed to excellence.
                    </p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-secondary mb-4">Quick Links</h3>
                    <div className="flex flex-col gap-2">
                        <FooterLink href="/about" label="About Us" />
                        <FooterLink href="/admissions" label="Admissions" />
                        <FooterLink href="/contact" label="Contact" />
                        <FooterLink href="#" label="Student Portal" />
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-secondary mb-4">Contact Info</h3>
                    <div className="flex flex-col gap-2 text-gray-300">
                        <p><i className="fas fa-map-marker-alt mr-2 text-secondary"></i> 123 Education Lane, Knowledge City</p>
                        <p><i className="fas fa-phone mr-2 text-secondary"></i> +1 (555) 123-4567</p>
                        <p><i className="fas fa-envelope mr-2 text-secondary"></i> info@rngpit.edu</p>
                    </div>
                </div>
            </div>

            <div className="border-t border-white/10 mt-12 pt-4 text-center text-gray-400 text-sm">
                &copy; 2025 RNGPIT. All Rights Reserved.
            </div>
        </footer>
    );
}

function FooterLink({ href, label }) {
    return (
        <a href={href} className="text-gray-300 hover:text-secondary hover:pl-1 transition-all duration-300">
            {label}
        </a>
    );
}
