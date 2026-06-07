import { Navbar } from '@/components/Navbar'
import { HeroSection } from '@/components/HeroSection'
import { FeatureStrip } from '@/components/FeatureStrip'
import { HowItWorksSection } from '@/components/HowItWorksSection'
import { ModesSection } from '@/components/ModesSection'
import { CtaSection } from '@/components/CtaSection'
import { Footer } from '@/components/Footer'

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <FeatureStrip />
        <HowItWorksSection />
        <ModesSection />
        <CtaSection />
      </main>
      <Footer />
    </>
  )
}
