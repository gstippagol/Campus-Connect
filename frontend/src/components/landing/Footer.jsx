import { Link } from 'react-router-dom';
import { FaLinkedin, FaGithub, FaInstagram } from 'react-icons/fa';

const Footer = () => (
  <footer id="contact" className="border-t border-gray-200 dark:border-dark-border py-12 px-4">
    <div className="max-w-7xl mx-auto">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        <div>
          <Link to="/" className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CC</span>
            </div>
            <span className="font-bold gradient-text">Campus Connect</span>
          </Link>
          <p className="text-sm text-gray-500">AI-powered lost & found for campuses worldwide.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Links</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            <li><a href="#home" className="hover:text-primary-600">Home</a></li>
            <li><a href="#features" className="hover:text-primary-600">Features</a></li>
            <li><a href="#contact" className="hover:text-primary-600">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Legal</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            <li><a href="#" className="hover:text-primary-600">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-primary-600">Terms of Service</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Connect</h4>
          <div className="flex gap-3">
            {[FaLinkedin, FaGithub, FaInstagram].map((Icon, i) => (
              <a key={i} href="#" className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-dark-card flex items-center justify-center text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-gray-200 dark:border-dark-border pt-8 text-center text-sm text-gray-500">
        © 2026 Campus Connect. All Rights Reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
