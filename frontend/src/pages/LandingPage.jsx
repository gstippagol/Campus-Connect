import Navbar from '../components/landing/Navbar';
import HeroSection from '../components/landing/HeroSection';
import TrustSection from '../components/landing/TrustSection';
import HowItWorks from '../components/landing/HowItWorks';
import FeaturesSection from '../components/landing/FeaturesSection';
import AIVerification from '../components/landing/AIVerification';
import Comparison from '../components/landing/Comparison';
import Statistics from '../components/landing/Statistics';
import Testimonials from '../components/landing/Testimonials';
import FAQ from '../components/landing/FAQ';
import CTA from '../components/landing/CTA';
import Footer from '../components/landing/Footer';

const LandingPage = () => (
  <>
    <Navbar />
    <HeroSection />
    <TrustSection />
    <HowItWorks />
    <FeaturesSection />
    <AIVerification />
    <Comparison />
    <Statistics />
    <Testimonials />
    <FAQ />
    <CTA />
    <Footer />
  </>
);

export default LandingPage;
