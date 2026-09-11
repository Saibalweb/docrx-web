import { Helmet } from "react-helmet-async";
import LandingNav from "@/components/landing/LandingNav";
import Hero from "@/components/landing/Hero";
import WorkflowSteps from "@/components/landing/WorkflowSteps";
import LivePreview from "@/components/landing/LivePreview";
import Features from "@/components/landing/Features";
import ComparisonTable from "@/components/landing/ComparisonTable";
import Testimonials from "@/components/landing/Testimonials";
import CtaSection from "@/components/landing/CtaSection";
import LandingFooter from "@/components/landing/LandingFooter";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>DocRx — Intelligent Prescription Creation for Modern Clinicians</title>
        <meta
          name="description"
          content="DocRx turns complex medication drafting into an effortless, structured workflow with live preview and instant patient autocomplete."
        />
        <link rel="canonical" href="/" />
      </Helmet>
      <div className="bg-[#f8fafc] text-slate-900 font-sans">
        <LandingNav />
        <Hero />
        <WorkflowSteps />
        <LivePreview />
        <Features />
        <ComparisonTable />
        <Testimonials />
        <CtaSection />
        <LandingFooter />
      </div>
    </>
  );
};

export default Index;
