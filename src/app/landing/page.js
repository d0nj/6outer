import Navigation from "./components/Navigation";
import HeroSection from "./components/HeroSection";
import HowItWorks from "./components/HowItWorks";
import Features from "./components/Features";
import GetStarted from "./components/GetStarted";
import Footer from "./components/Footer";

export default function LandingPage() {
  return (
    <div id="top" className="landing-shell min-h-dvh bg-bg text-text-main">
      <Navigation />
      <main>
        <HeroSection />
        <HowItWorks />
        <Features />
        <GetStarted />
      </main>
      <Footer />
    </div>
  );
}
