import { useCallback, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { ExactPreloader } from './components/ExactPreloader'
import { Layout } from './components/Layout'
import { CustomCursor } from './components/motion/CustomCursor'
import { PageTransitionCurtain } from './components/motion/PageTransitionCurtain'
import { SmoothScrollProvider } from './components/motion/SmoothScrollProvider'
import { AboutPage } from './pages/AboutPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { ContactPage } from './pages/ContactPage'
import { HomePage } from './pages/HomePage'
import { IndustriesPage } from './pages/IndustriesPage'
import { InfoPage } from './pages/InfoPage'
import { InsightsPage } from './pages/InsightsPage'
import { MerchandisePage } from './pages/MerchandisePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ServicesPage } from './pages/ServicesPage'

export function App() {
  const [heroReady, setHeroReady] = useState(false)
  const [loaderKey, setLoaderKey] = useState(0)

  const handleHeroStart = useCallback(() => {
    setHeroReady(true)
  }, [])

  const handlePreloaderDone = useCallback(() => {
    setHeroReady(true)
  }, [])

  const handleReplayIntro = useCallback(() => {
    setHeroReady(false)
    setLoaderKey((k) => k + 1)
  }, [])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <CartProvider>
        <SmoothScrollProvider>
          <CustomCursor />
          <ExactPreloader
            triggerKey={loaderKey}
            onHeroStart={handleHeroStart}
            onDone={handlePreloaderDone}
          />
          <PageTransitionCurtain />
          <Routes>
            <Route element={<Layout onReplayIntro={handleReplayIntro} />}>
              <Route path="/" element={<HomePage heroReady={heroReady} />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/industries" element={<IndustriesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/insights/:slug" element={<InsightsPage />} />
              <Route path="/articles/:category" element={<InsightsPage />} />
              <Route path="/ai-news/:region" element={<InsightsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/merchandises" element={<MerchandisePage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route
                path="/careers"
                element={
                  <InfoPage
                    eyebrow="Join the Team"
                    title="Careers"
                    summary="Build your engineering and manufacturing career with SKS Wirecraft's 35+ member team in Bengaluru."
                    paragraphs={[
                      'SKS Wirecraft India Private Limited hires skilled wire harness technicians, crimp-tooling specialists, CAD/harness design engineers, and quality inspectors who take pride in precision.',
                      'Interested in joining our Seetharamapalya, Mahadevapura facility? Reach out via our contact form and select Careers as your reason of enquiry.',
                    ]}
                  />
                }
              />
              <Route
                path="/community"
                element={
                  <InfoPage
                    eyebrow="Impact & Craft"
                    title="Community"
                    summary="Empowering local technical talent, RoHS-compliant manufacturing, and safe electrical assemblies across India."
                    paragraphs={[
                      'Through continuous hands-on training led by engineers with Molex and Bosch experience, SKS Wirecraft develops high-skill manufacturing talent in Bengaluru while adhering to responsible, lead-free RoHS assembly practices.',
                    ]}
                  />
                }
              />
              <Route
                path="/qhse"
                element={
                  <InfoPage
                    eyebrow="Compliance"
                    title="Quality & Safety Policy"
                    summary="Zero-defect electrical integrity, worker safety, and environmental compliance embedded across every harness build."
                    paragraphs={[
                      'SKS Wirecraft India Private Limited maintains strict incoming material inspection, calibrated crimp-height and pull-force verification, 100% electrical continuity testing, and RoHS-compliant wire processing.',
                    ]}
                  />
                }
              />
              <Route
                path="/privacy-policy"
                element={
                  <InfoPage
                    eyebrow="Legal"
                    title="Privacy Policy"
                    summary="How SKS Wirecraft India Private Limited collects, protects, and handles enquiry drawings, BOMs, and commercial data."
                    paragraphs={[
                      'Customer CAD drawings, BOMs, schematics, and contact details shared with SKS Wirecraft are held strictly confidential and used solely to prepare engineering quotations and execute manufacturing orders.',
                    ]}
                  />
                }
              />
              <Route
                path="/terms-conditions"
                element={
                  <InfoPage
                    eyebrow="Legal"
                    title="Terms & Conditions"
                    summary="Standard commercial terms governing custom wire harnesses, job works, tooling refurbishment, and turnkey PDU orders."
                    paragraphs={[
                      'All manufacturing, design, and refurbishment services are supplied subject to SKS Wirecraft India Private Limited standard quotation terms. Bengaluru, Karnataka, India.',
                    ]}
                  />
                }
              />
              <Route
                path="/payment-policy"
                element={
                  <InfoPage
                    eyebrow="Commerce"
                    title="Payment Policy"
                    summary="All prices displayed in INR (₹), inclusive of applicable GST with formal tax invoicing."
                    paragraphs={[
                      'Standard engineering kits and production orders are invoiced in INR (₹) by SKS Wirecraft India Private Limited. Purchase order and milestone terms apply for custom OEM builds.',
                    ]}
                  />
                }
              />
              <Route
                path="/delivery-shipping-policy"
                element={
                  <InfoPage
                    eyebrow="Commerce"
                    title="Delivery & Shipping Policy"
                    summary="Dispatch schedules from our Bengaluru plant to OEM units across India and export destinations."
                    paragraphs={[
                      'Standard stocked kits dispatch from Seetharamapalya, Bengaluru within 2–3 business days via insured courier. Custom wire harnesses and PDUs ship on confirmed PO lead times.',
                    ]}
                  />
                }
              />
              <Route
                path="/refund-returns-policy"
                element={
                  <InfoPage
                    eyebrow="Commerce"
                    title="Warranty & Returns Policy"
                    summary="100% pre-dispatch testing backed by responsive engineering replacement support."
                    paragraphs={[
                      'Every assembly undergoes continuity and quality validation prior to dispatch. Standard unused catalog items may be returned within 14 days; any manufacturing non-conformance on custom builds is rectified on priority.',
                    ]}
                  />
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </SmoothScrollProvider>
      </CartProvider>
    </BrowserRouter>
  )
}

export default App
