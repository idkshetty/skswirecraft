// Authentic SKS Wirecraft India Private Limited content, India + global OEM globe hubs, and inner page data
// Source: https://skswirecraft.com/
import { assetUrl } from '../utils/assetUrl'

export interface AirportHub {
  text: string
  size: number
  country: string
  city: string
  lat: string
  lng: string
}

export interface FlightRoute {
  type: 'flight'
  order: number
  from: string
  to: string
  flightCode: string
  date: string
  status: boolean
  startLat: number
  startLng: number
  endLat: number
  endLng: number
  arcAlt: number
}

export const AIRPORTS: AirportHub[] = [
  { text: 'BLR', size: 1.4, country: 'Bengaluru HQ', city: 'Bengaluru', lat: '12.9716', lng: '77.5946' },
  { text: 'MAA', size: 1, country: 'Chennai', city: 'Chennai', lat: '13.0827', lng: '80.2707' },
  { text: 'PNQ', size: 1, country: 'Pune', city: 'Pune', lat: '18.5204', lng: '73.8567' },
  { text: 'HYD', size: 1, country: 'Hyderabad', city: 'Hyderabad', lat: '17.3850', lng: '78.4867' },
  { text: 'BOM', size: 1, country: 'Mumbai', city: 'Mumbai', lat: '19.0760', lng: '72.8777' },
  { text: 'DEL', size: 1, country: 'Delhi NCR', city: 'New Delhi', lat: '28.6139', lng: '77.2090' },
  { text: 'AMD', size: 1, country: 'Ahmedabad', city: 'Ahmedabad', lat: '23.0225', lng: '72.5714' },
  { text: 'COK', size: 1, country: 'Kochi', city: 'Kochi', lat: '9.9312', lng: '76.2673' },
  { text: 'FRA', size: 1, country: 'Germany', city: 'Frankfurt', lat: '50.1109', lng: '8.6821' },
  { text: 'LHR', size: 1, country: 'UK', city: 'London', lat: '51.5072', lng: '-0.1276' },
  { text: 'MIL', size: 1, country: 'Italy', city: 'Milan', lat: '45.4642', lng: '9.1900' },
  { text: 'DXB', size: 1, country: 'UAE', city: 'Dubai', lat: '25.2048', lng: '55.2708' },
  { text: 'SIN', size: 1, country: 'Singapore', city: 'Singapore', lat: '1.3521', lng: '103.8198' },
  { text: 'NRT', size: 1, country: 'Japan', city: 'Tokyo', lat: '35.6762', lng: '139.6503' },
  { text: 'ICN', size: 1, country: 'South Korea', city: 'Seoul', lat: '37.5665', lng: '126.9780' },
  { text: 'SZX', size: 1, country: 'China', city: 'Shenzhen', lat: '22.5431', lng: '114.0579' },
  { text: 'TPE', size: 1, country: 'Taiwan', city: 'Taipei', lat: '25.0330', lng: '121.5654' },
  { text: 'SFO', size: 1, country: 'USA', city: 'San Francisco', lat: '37.7749', lng: '-122.4194' },
  { text: 'ORD', size: 1, country: 'Chicago', city: 'Chicago', lat: '41.8781', lng: '-87.6298' },
  { text: 'SYD', size: 1, country: 'Australia', city: 'Sydney', lat: '-33.8688', lng: '151.2093' },
]

export const FLIGHTS: FlightRoute[] = [
  { type: 'flight', order: 1, from: 'BLR', to: 'MAA', flightCode: 'SKS-01', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 13.0827, endLng: 80.2707, arcAlt: 0.08 },
  { type: 'flight', order: 2, from: 'BLR', to: 'PNQ', flightCode: 'SKS-02', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 18.5204, endLng: 73.8567, arcAlt: 0.12 },
  { type: 'flight', order: 3, from: 'BLR', to: 'HYD', flightCode: 'SKS-03', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 17.385, endLng: 78.4867, arcAlt: 0.09 },
  { type: 'flight', order: 4, from: 'BLR', to: 'DEL', flightCode: 'SKS-04', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 28.6139, endLng: 77.209, arcAlt: 0.18 },
  { type: 'flight', order: 5, from: 'BLR', to: 'BOM', flightCode: 'SKS-05', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 19.076, endLng: 72.8777, arcAlt: 0.14 },
  { type: 'flight', order: 6, from: 'BLR', to: 'AMD', flightCode: 'SKS-06', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 23.0225, endLng: 72.5714, arcAlt: 0.16 },
  { type: 'flight', order: 7, from: 'BLR', to: 'COK', flightCode: 'SKS-07', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 9.9312, endLng: 76.2673, arcAlt: 0.08 },
  { type: 'flight', order: 8, from: 'BLR', to: 'FRA', flightCode: 'SKS-08', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 50.1109, endLng: 8.6821, arcAlt: 0.34 },
  { type: 'flight', order: 9, from: 'BLR', to: 'LHR', flightCode: 'SKS-09', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 51.5072, endLng: -0.1276, arcAlt: 0.36 },
  { type: 'flight', order: 10, from: 'BLR', to: 'DXB', flightCode: 'SKS-10', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 25.2048, endLng: 55.2708, arcAlt: 0.22 },
  { type: 'flight', order: 11, from: 'BLR', to: 'SIN', flightCode: 'SKS-11', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 1.3521, endLng: 103.8198, arcAlt: 0.24 },
  { type: 'flight', order: 12, from: 'BLR', to: 'NRT', flightCode: 'SKS-12', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 35.6762, endLng: 139.6503, arcAlt: 0.35 },
  { type: 'flight', order: 13, from: 'BLR', to: 'ICN', flightCode: 'SKS-13', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 37.5665, endLng: 126.978, arcAlt: 0.32 },
  { type: 'flight', order: 14, from: 'BLR', to: 'SZX', flightCode: 'SKS-14', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 22.5431, endLng: 114.0579, arcAlt: 0.26 },
  { type: 'flight', order: 15, from: 'BLR', to: 'TPE', flightCode: 'SKS-15', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 25.033, endLng: 121.5654, arcAlt: 0.28 },
  { type: 'flight', order: 16, from: 'BLR', to: 'MIL', flightCode: 'SKS-16', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: 45.4642, endLng: 9.19, arcAlt: 0.32 },
  { type: 'flight', order: 17, from: 'BLR', to: 'SYD', flightCode: 'SKS-17', date: '2026', status: true, startLat: 12.9716, startLng: 77.5946, endLat: -33.8688, endLng: 151.2093, arcAlt: 0.38 },
  { type: 'flight', order: 18, from: 'FRA', to: 'ORD', flightCode: 'SKS-18', date: '2026', status: true, startLat: 50.1109, startLng: 8.6821, endLat: 41.8781, endLng: -87.6298, arcAlt: 0.32 },
  { type: 'flight', order: 19, from: 'NRT', to: 'SFO', flightCode: 'SKS-19', date: '2026', status: true, startLat: 35.6762, startLng: 139.6503, endLat: 37.7749, endLng: -122.4194, arcAlt: 0.36 },
  { type: 'flight', order: 20, from: 'SIN', to: 'SYD', flightCode: 'SKS-20', date: '2026', status: true, startLat: 1.3521, startLng: 103.8198, endLat: -33.8688, endLng: 151.2093, arcAlt: 0.28 },
]

export const PRELOADER_COUNTRIES = [
  'Bengaluru',
  'Chennai',
  'Pune',
  'Hyderabad',
  'Mumbai',
  'Delhi NCR',
  'Germany',
  'Japan',
  'USA',
]

export const PRELOADER_SERVICES = [
  'Wire Harness',
  'Insert Molding',
  'Crimp Tooling',
  'Design Service',
  'Expert Advice',
  'Power Distribution',
]

export const NEWS_TICKER_ITEMS = [
  {
    title: 'Precision wire harnesses & cable assemblies built in Bengaluru',
    slug: 'crimp-height-and-pull-force-discipline-in-ev-harnesses',
  },
  {
    title: 'Founded by engineers with experience at Molex and Bosch',
    slug: 'design-for-manufacturability-cutting-harness-bom-costs',
  },
  {
    title: 'Insert molding, overmolding & crimping applicator refurbishment',
    slug: 'insert-molding-vs-overmolding-for-harsh-environments',
  },
  {
    title: 'Custom Power Distribution Units (PDUs) — Job Works to Turnkey',
    slug: 'custom-power-distribution-units-thermal-and-safety-essentials',
  },
]

export const INTRO_STATS = [
  { target: 35, decimals: 0, display: '35+', suffix: '+', label: 'Skilled technicians & harness engineers on our Bengaluru floor' },
  { target: 99.4, decimals: 1, display: '99.4%', suffix: '%', label: 'First-pass continuity, crimp-height & pull-force validation' },
  { target: 6, decimals: 0, display: '6+', suffix: '+', label: 'Years powering OEMs across Automotive, Medical & Defence' },
]

export const HOME_SERVICES = [
  {
    title: 'Wire Harness',
    description:
      'Customized multi-pin wire harnesses and cable assemblies tailored for automotive, EV, medical, defence, consumer electronics, and industrial equipment.',
    imgUrl: assetUrl('images/cap-wire-harness.jpg'),
    slug: 'wire-harness',
  },
  {
    title: 'Molding Solutions',
    description:
      'Expertise in insert molding and overmolding for superior insulation, strain relief, and environmental protection across low- to high-volume runs.',
    imgUrl: assetUrl('images/cap-molding.png'),
    slug: 'molding-solutions',
  },
  {
    title: 'Crimp Tools & Accessories',
    description:
      'Specialized crimping applicator refurbishment, inspection, precision tool calibration, wear-part replacement, and OEM crimp validation.',
    imgUrl: assetUrl('images/cap-crimp-tooling.png'),
    slug: 'crimp-tools-accessories',
  },
  {
    title: 'Design Services',
    description:
      'End-to-end 2D/3D harness engineering, BOM & connector selection, nail-board layouts, and concept-to-prototype NPD support.',
    imgUrl: assetUrl('images/cap-engineering.png'),
    slug: 'design-services',
  },
  {
    title: 'Expert Advice',
    description:
      'Dedicated technical advisory backed by Molex & Bosch veterans — DFM reviews, harness cost optimization, and manufacturing line guidance.',
    imgUrl: assetUrl('images/cap-engineering.png'),
    slug: 'expert-advice',
  },
  {
    title: 'Power Distribution Units',
    description:
      'Custom-engineered PDUs and electrical power assemblies built for high-current reliability, thermal stability, and stringent safety standards.',
    imgUrl: assetUrl('images/cap-pdu.png'),
    slug: 'power-distribution-units',
  },
]

export const HOME_MILESTONES = [
  {
    title: '100% Continuity & Pull Testing',
    description:
      'Every harness undergoes pin-to-pin continuity, short/open checks, crimp-height measurement, and pull-force validation before dispatch.',
    iconUrl: 'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df6b/6a44eec1ed1af2c4c403df8d_Feature%20icon-2.png',
  },
  {
    title: 'Job Works to Turnkey Scale',
    description:
      'Flexible engagement from custom job-work processing and rapid prototypes to complete turnkey procurement, molding, and volume assembly.',
    iconUrl: 'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df6b/6a44eec1ed1af2c4c403df84_Feature%20icon-1.png',
  },
  {
    title: 'Molex & Bosch Engineering DNA',
    description:
      'Founded by engineers with hands-on experience at global interconnect and automotive leaders, bringing world-class rigor to every build.',
    iconUrl: 'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df6b/6a44eec1ed1af2c4c403df85_Feature%20icon.png',
  },
]

export const WHY_US_PILLARS = [
  {
    title: 'Molex & Bosch Engineering Heritage',
    description:
      'Direct access to engineers trained at global interconnect leaders — ensuring robust connector selection, routing, and DFM from day one.',
    iconUrl: 'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df6b/6a44eec1ed1af2c4c403e7d5_wu-1.png',
  },
  {
    title: 'Job Works to Turnkey Under One Roof',
    description:
      'Wire cutting, crimping, soldering, insert & overmolding, assembly, and 100% testing handled seamlessly at our Bengaluru facility.',
    iconUrl: 'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df6b/6a44eec1ed1af2c4c403e7d8_wu-2.png',
  },
  {
    title: 'In-House Applicator Refurbishment',
    description:
      'We inspect, recondition, replace wear parts, and calibrate crimping applicators to OEM tolerances — keeping your lines running with minimal downtime.',
    iconUrl: 'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df6b/6a44eec1ed1af2c4c403e7d7_wu-3.png',
  },
  {
    title: 'Quality at Competitive Cost',
    description:
      'Transparent BOM pricing, smart domestic/global sourcing, and lean floor operations deliver dependable assemblies without cost bloat.',
    iconUrl: 'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df6b/6a44eec1ed1af2c4c403e7d6_wu-4.png',
  },
  {
    title: 'Fast Turnaround & On-Time Delivery',
    description:
      'A 35+ member skilled workforce dedicated to rapid prototype turnarounds, consistent batch repeatability, and dependable delivery schedules.',
    iconUrl: 'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df6b/6a44eec1ed1af2c4c403e7d9_wu-5.png',
  },
]

const PLACEHOLDER_AVATAR = (num: string) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" fill="#111111"/><circle cx="60" cy="60" r="46" fill="none" stroke="#ff5500" stroke-width="2" stroke-opacity="0.55"/><text x="60" y="69" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#ffffff">${num}</text></svg>`,
  )

export const TESTIMONIALS = [
  {
    name: 'Client Name 01',
    role: 'Role / Title — Partner Company 01',
    avatarUrl: PLACEHOLDER_AVATAR('01'),
    quote:
      '[Placeholder review — replace with verified SKS Wirecraft customer feedback on wire harness quality, lead times, and engineering support.]',
  },
  {
    name: 'Client Name 02',
    role: 'Role / Title — Partner Company 02',
    avatarUrl: PLACEHOLDER_AVATAR('02'),
    quote:
      '[Placeholder review — replace with verified SKS Wirecraft customer feedback on insert/overmolding reliability and 100% continuity testing.]',
  },
  {
    name: 'Client Name 03',
    role: 'Role / Title — Partner Company 03',
    avatarUrl: PLACEHOLDER_AVATAR('03'),
    quote:
      '[Placeholder review — replace with verified SKS Wirecraft customer feedback on crimping applicator refurbishment or custom PDU builds.]',
  },
]

export interface InsightArticle {
  slug: string
  category: string
  bucket: 'articles' | 'ai-news' | 'social'
  date: string
  title: string
  excerpt: string
  thumbUrl: string
  readTime: string
  body: string[]
}

export const INSIGHTS: InsightArticle[] = [
  {
    slug: 'crimp-height-and-pull-force-discipline-in-ev-harnesses',
    category: 'Wire Harness',
    bucket: 'articles',
    date: 'December 15, 2026',
    title: 'Crimp height & pull-force discipline in high-vibration EV harnesses',
    excerpt:
      'Why micrometer crimp-height tracking and destructive pull testing prevent intermittent faults across automotive and EV electrical architectures.',
    thumbUrl:
      'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df68/6b2077fcd4514024108cc87c_earthquake.jpg',
    readTime: '4 min read',
    body: [
      'Electrical reliability in automotive and EV platforms begins at the terminal-to-conductor interface. Even a slight deviation in wire crimp height or insulation grip degrades mechanical retention and elevates contact resistance under thermal cycling.',
      'At SKS Wirecraft Bengaluru, every setup starts with calibrated crimp-height verification, visual cross-section checks when qualifying new terminals, and documented pull-force validation aligned to OEM standards.',
      'Consistent crimp geometry prevents field overheating, lowers warranty exposure, and ensures every production shift matches the golden sample.',
    ],
  },
  {
    slug: 'insert-molding-vs-overmolding-for-harsh-environments',
    category: 'Molding',
    bucket: 'articles',
    date: 'December 10, 2026',
    title: 'Insert molding vs overmolding: choosing environmental protection & strain relief',
    excerpt:
      'Engineering guide to sealing connectors, preventing flex fatigue, and boosting IP protection on medical, industrial, and outdoor cable assemblies.',
    thumbUrl:
      'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df68/6b1a1531531d544a210ca62a_Slate%20gray%20modular%20building%20on%20trailer-2.jpg',
    readTime: '5 min read',
    body: [
      'Cables deployed in diagnostic devices, outdoor EV chargers, and factory automation face constant flexing, moisture ingress, and chemical exposure where basic heat-shrink sleeves fall short.',
      'Insert molding encapsulates terminals and housings directly inside the resin cavity for compact mechanical strength, while overmolding builds tailored strain-relief boots over assembled connectors.',
      'Integrating molding directly into our wire harness line removes hand-off delays, tightens concentricity tolerances, and reduces total landed cost from pilot runs to high-volume production.',
    ],
  },
  {
    slug: 'extending-crimping-applicator-life-through-oem-refurbishment',
    category: 'Tooling',
    bucket: 'articles',
    date: 'December 9, 2026',
    title: 'Extending crimping applicator life through precision OEM refurbishment',
    excerpt:
      'How structured inspection, wear-part replacement, and recalibration restore worn applicators to like-new tolerances at a fraction of replacement cost.',
    thumbUrl:
      'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df68/6b18b5028eafb67c075e1ab6_Market%20update%20Thumbnail-p-1080.jpg',
    readTime: '4 min read',
    body: [
      'Worn wire crimpers, anvils, and feed fingers gradually drift out of spec long before a catastrophic blade fracture halts production.',
      'Our refurbishment service performs full tear-down diagnosis, replaces worn perishable tooling with precision-ground components, recalibrates shut-height and feed timing, and validates sample crimps before return.',
      'With turnaround measured in days rather than multi-month OEM lead times, manufacturing units cut capital spend and protect production uptime.',
    ],
  },
  {
    slug: 'ruggedized-defence-harness-turnkey-build-case-study',
    category: 'Case Studies',
    bucket: 'articles',
    date: 'December 8, 2026',
    title: 'Ruggedized defence & surveillance harness turnkey build',
    excerpt:
      'End-to-end engineering, EMI shielding, MIL-grade termination, and 100% continuity validation delivered under tight programme timelines.',
    thumbUrl:
      'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df68/6b18c090ec9135f8ffa36d05_IMG_0286-p-1080.jpeg',
    readTime: '4 min read',
    body: [
      'Mission-critical defence communication and surveillance equipment demand uncompromising signal integrity under shock, vibration, and extreme thermal swings.',
      'SKS Wirecraft managed connector sourcing, shielded twisted-pair routing, heat-shrink identification sleeves, and point-to-point continuity and insulation verification across the full build lot.',
      'Every harness shipped serialized with complete test traceability, helping the customer pass environmental qualification on the first attempt.',
    ],
  },
  {
    slug: 'design-for-manufacturability-cutting-harness-bom-costs',
    category: 'Case Studies',
    bucket: 'articles',
    date: 'December 8, 2026',
    title: 'DFM reviews: cutting custom wire harness BOM cost without compromising safety',
    excerpt:
      'How early 2D/3D harness drawings and smart connector standardization shorten lead times and simplify floor assembly.',
    thumbUrl:
      'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df68/6b1761599b207c6226062599_Reefer%20Container%20Yard%20Corridor-p-1080.png',
    readTime: '4 min read',
    body: [
      'Up to 70% of a wire harness manufacturing cost is locked in during initial schematic and connector selection.',
      'Drawing on engineering backgrounds from Molex and Bosch, our team reviews wire gauges, splice placements, alternate crimp-compatible terminals, and routing lengths before tooling starts.',
      'The result: simpler nail-board builds, fewer unique SKUs in inventory, faster lead times, and cleaner serviceability inside the end enclosure.',
    ],
  },
  {
    slug: 'custom-power-distribution-units-thermal-and-safety-essentials',
    category: 'PDU & Power',
    bucket: 'ai-news',
    date: 'November 25, 2026',
    title: 'Custom Power Distribution Units (PDUs): thermal & safety essentials',
    excerpt:
      'Balancing conductor sizing, busbar terminations, strain relief, and overload protection in industrial and equipment power assemblies.',
    thumbUrl:
      'https://cdn.prod.website-files.com/6a44eec1ed1af2c4c403df68/6b0648ed15040ebad980a5c4_%CE%A0%CE%BB%CE%BF%CE%B9%CC%81%CE%BF-%CE%95%CE%BC%CF%80%CE%BF%CF%81%CE%B5%CF%85%CE%BC%CE%B1%CF%84%CE%BF%CE%BA%CE%B9%CE%B2%CF%89%CF%84%CE%B9%CC%81%CF%89%CE%BD-%CE%BC%CE%B5-%CE%94%CE%B9%CC%81%CE%BA%CF%84%CF%85%CE%B1-%CE%95%CF%86%CE%BF%CE%B4%CE%B9%CE%B1%CF%83%CE%BC%CE%BF%CF%85%CC%81-cleaned-1536x864.jpg',
    readTime: '3 min read',
    body: [
      'Reliable power distribution requires far more than bundling heavy-gauge cables. Proper creepage/clearance spacing, lug crimping integrity, and thermal derating protect both equipment and operators.',
      'SKS Wirecraft designs and builds custom PDUs tailored to rack, kiosk, industrial control, and test-bench applications with clearly labeled harnesses and verified load continuity.',
      'Share your load schedule and enclosure constraints with our Bengaluru engineering team for a fast DFM check and quotation.',
    ],
  },
]

export const HOME_FAQS = [
  {
    q: 'What does SKS Wirecraft do?',
    a: 'SKS Wirecraft India Private Limited designs and manufactures custom wire harnesses, cable assemblies, insert & overmolded interconnects, Power Distribution Units (PDUs), and provides crimping applicator refurbishment and engineering design services from Bengaluru.',
  },
  {
    q: 'Which industries do you serve?',
    a: 'We serve Automotive & EV, Medical Devices, Consumer Electronics, Defence Electronics, Industrial Automation, Aerospace, Robotics, Energy & Power Distribution, and OEM equipment builders.',
  },
  {
    q: 'Do you handle both job works and turnkey projects?',
    a: 'Yes. We support custom job works (using customer-supplied materials) as well as end-to-end turnkey projects covering BOM sourcing, wire processing, molding, assembly, testing, and packed delivery.',
  },
  {
    q: 'What crimping applicator refurbishment services do you offer?',
    a: 'We inspect and diagnose worn applicators, recondition mechanical assemblies, replace worn blades and anvils, calibrate crimp height and feed precision, and validate sample crimps to OEM standards.',
  },
  {
    q: 'Can you help design a wire harness from scratch?',
    a: 'Yes. Our engineering team — with experience at global leaders like Molex and Bosch — provides concept-to-prototype design, 2D/3D harness drawings, connector/BOM selection, and DFM optimization.',
  },
  {
    q: 'How is quality verified before dispatch?',
    a: 'Assemblies undergo incoming component checks, crimp-height and pull-force verification, visual workmanship inspection, and 100% electrical continuity / short-open testing before shipment.',
  },
  {
    q: 'What batch sizes or MOQs do you support?',
    a: 'We support low-volume prototypes, NPD engineering builds, and scalable medium-to-high-volume production runs with consistent process controls.',
  },
  {
    q: 'Where is SKS Wirecraft located and how can I request a quote?',
    a: 'We are located at #31/1, Bldg No. 3, Seetharamapalya, Mahadevapura Post, Bengaluru – 560048. Email info@skswirecraft.com, call/WhatsApp +91 73497 31672, or submit drawings through our Contact page.',
  },
]

export const FOOTER_INDUSTRIES = [
  'Automotive & EV',
  'Medical Devices',
  'Consumer Electronics',
  'Defence Electronics',
  'Industrial Automation',
  'Aerospace & Avionics',
  'Energy & Power',
  'Robotics & Mechatronics',
  'Telecom & RF Systems',
  'Rail & Heavy Equipment',
  'HVAC & Appliances',
  'Test & Instrumentation',
]

export const FOOTER_SERVICES = [
  'Wire Harness',
  'Cable Assemblies',
  'Insert Molding',
  'Overmolding',
  'Applicator Refurbishment',
  'Crimp Tools & Accessories',
  '2D/3D Design Services',
  'Expert Engineering Advice',
  'Power Distribution Units',
  'Job Works',
  'Turnkey Projects',
  '100% Continuity Testing',
]

export interface ServiceDetail {
  id: string
  group: 'core' | 'integrated'
  title: string
  tagline: string
  paragraphs: string[]
  highlights: string[]
  imgUrl?: string
}

export const ALL_SERVICES: ServiceDetail[] = [
  {
    id: 'wire-harness',
    group: 'core',
    title: 'Wire Harness',
    tagline: 'Customized multi-pin harnesses engineered for zero defects',
    imgUrl: assetUrl('images/cap-wire-harness.jpg'),
    paragraphs: [
      'At SKS Wirecraft, we manufacture customized wire harnesses and multi-pin cable assemblies tailored to the electrical, mechanical, and environmental requirements of diverse OEM sectors.',
      'From engine, lighting, infotainment, and EV systems to diagnostic medical cables and ruggedized defence interconnects, every harness is routed on precision fixtures and 100% tested prior to dispatch.',
    ],
    highlights: [
      'Automotive, EV, Medical, Defence & Industrial',
      'Discrete, ribbon & shielded twisted-pair assemblies',
      'Crimp-height & pull-force documented checks',
      '100% pin-to-pin continuity & short/open testing',
    ],
  },
  {
    id: 'molding-solutions',
    group: 'core',
    title: 'Molding Solutions',
    tagline: 'Insert molding & overmolding for rugged reliability',
    imgUrl: assetUrl('images/cap-molding.png'),
    paragraphs: [
      'Protect critical terminations against moisture, dust, vibration, and flex fatigue with our integrated insert molding and overmolding capabilities.',
      'Seamless co-location alongside our wire harness lines eliminates vendor hand-offs and supports smooth scaling from low-volume prototypes to high-volume production runs.',
    ],
    highlights: [
      'Precision insert molding & overmolding',
      'Superior electrical insulation & strain relief',
      'Environmental sealing for harsh field conditions',
      'Low- to high-volume production capability',
    ],
  },
  {
    id: 'crimp-tools-accessories',
    group: 'core',
    title: 'Crimp Tools & Accessories',
    tagline: 'Crimping applicator refurbishment that keeps lines moving',
    imgUrl: assetUrl('images/cap-crimp-tooling.png'),
    paragraphs: [
      'We specialize in crimping applicator refurbishment — restoring, servicing, and optimizing applicators so your tooling delivers precision crimps and extended service life.',
      'Cost-effective reconditioning backed by Molex & Bosch tooling know-how cuts downtime and avoids expensive new-applicator lead times.',
    ],
    highlights: [
      'Inspection & diagnosis of worn applicators',
      'Full refurbishment & reconditioning',
      'Precision shut-height & feed calibration',
      'OEM-grade wear-part replacement & validation',
    ],
  },
  {
    id: 'design-services',
    group: 'core',
    title: 'Design Services',
    tagline: 'From concept schematic to production-ready prototypes',
    imgUrl: assetUrl('images/cap-engineering.png'),
    paragraphs: [
      'SKS Wirecraft goes beyond manufacturing with end-to-end engineering design support. Our team helps OEMs build optimized harness architectures that are reliable, serviceable, and cost-effective.',
      'We support new product development (NPD) from wire routing and connector selection through 2D/3D harness drawings, BOM structuring, and fast functional prototypes.',
    ],
    highlights: [
      'Concept-to-prototype NPD support',
      '2D/3D harness drawings & nail-board layouts',
      'Connector, wire & sleeve BOM optimization',
      'DFM checks for faster, lower-cost assembly',
    ],
  },
  {
    id: 'expert-advice',
    group: 'core',
    title: 'Expert Advice',
    tagline: 'Hands-on technical advisory from Molex & Bosch veterans',
    imgUrl: assetUrl('images/cap-engineering.png'),
    paragraphs: [
      'Leverage decades of collective interconnect, automotive, and manufacturing-unit expertise to solve tricky crimp failures, thermal issues, or sourcing bottlenecks.',
      'We partner directly with engineering and operations teams to improve first-pass yield, troubleshoot tooling wear, and standardize harness specifications across product lines.',
    ],
    highlights: [
      'Root-cause crimp & continuity troubleshooting',
      'Alternate component & cost-down engineering',
      'Manufacturing unit process & tooling guidance',
      'Direct engineer-to-engineer support',
    ],
  },
  {
    id: 'power-distribution-units',
    group: 'core',
    title: 'Power Distribution Units',
    tagline: 'Safe, reliable electrical power distribution assemblies',
    imgUrl: assetUrl('images/cap-pdu.png'),
    paragraphs: [
      'Our custom Power Distribution Units (PDUs) deliver safe, organized, and thermally robust power delivery across industrial automation, racks, kiosks, EV infrastructure, and test rigs.',
      'Built with heavy-gauge precision terminations, clear circuit labeling, protective sleeving, and verified electrical continuity prior to shipment.',
    ],
    highlights: [
      'Custom rack, panel & enclosure PDU builds',
      'Heavy-gauge lugging & busbar terminations',
      'Clear labeling, sleeving & strain relief',
      'Safety-focused testing & verification',
    ],
  },
  {
    id: 'job-works',
    group: 'integrated',
    title: 'Custom Job Works',
    tagline: 'Precision processing with your supplied material',
    paragraphs: [
      'Send your kitted wires, connectors, and terminals to our Bengaluru floor for rapid, accurate cut-strip-crimp, tinning, soldering, and harness assembly execution.',
      'Ideal for OEMs needing flexible surge capacity without adding fixed capital equipment or headcount.',
    ],
    highlights: [
      'Strict material reconciliation & traceability',
      'Fast batch turnaround on surge orders',
      'Consistent calibrated crimp quality',
      'End-of-line continuity verification',
    ],
  },
  {
    id: 'turnkey-projects',
    group: 'integrated',
    title: 'Turnkey Projects',
    tagline: 'Single-PO ownership from BOM sourcing to boxed delivery',
    paragraphs: [
      'Hand us your drawing and BOM — SKS Wirecraft manages approved sourcing, wire processing, molding, sleeving, labeling, testing, and kitted delivery under one accountable team.',
    ],
    highlights: [
      'Authorized global & domestic component sourcing',
      'Consolidated single-invoice procurement',
      'Built-in incoming & outgoing QC gates',
      'Dependable scheduled replenishment',
    ],
  },
  {
    id: 'rf-cable-assemblies',
    group: 'integrated',
    title: 'RF & Coaxial Assemblies',
    tagline: 'Low-loss signal assemblies for telecom & defence',
    paragraphs: [
      'Precision coaxial stripping, crimping, soldering, and connector termination for RF, antenna, telemetry, and instrumentation links demanding clean impedance control.',
    ],
    highlights: [
      'Low-loss coaxial & shielded signal routing',
      'Controlled strip-length & ferrule termination',
      'Heat-shrink strain relief & labeling',
      'Continuity & isolation verification',
    ],
  },
  {
    id: 'prototyping-npd',
    group: 'integrated',
    title: 'Rapid Prototyping & NPD',
    tagline: 'Accelerate validation samples before volume tooling',
    paragraphs: [
      'Move swiftly from schematic freeze to fit-check prototypes for enclosure trials, EMC testing, and pilot builds with responsive engineering iterations.',
    ],
    highlights: [
      'Low-MOQ engineering validation builds',
      'Iterative length & breakout adjustments',
      'First-article inspection documentation',
      'Smooth handover to volume line fixtures',
    ],
  },
  {
    id: 'quality-testing',
    group: 'integrated',
    title: 'Testing & Validation',
    tagline: '100% electrical verification on every shipped lot',
    paragraphs: [
      'Every harness and PDU undergoes structured mechanical and electrical inspection to catch pin-out errors, intermittent crimps, or insulation defects before leaving our facility.',
    ],
    highlights: [
      '100% pin-to-pin continuity & short/open tests',
      'Crimp-height micrometer checks',
      'Terminal pull-force validation',
      'Lot-level test traceability',
    ],
  },
  {
    id: 'kitting-labeling',
    group: 'integrated',
    title: 'Sub-Assembly & Kitting',
    tagline: 'Line-side ready packs for faster OEM installation',
    paragraphs: [
      'Assemblies arrive serialized, heat-shrink labeled, braided or corrugated-loom protected, and bagged in sequence to accelerate final assembly on your production floor.',
    ],
    highlights: [
      'Custom heat-shrink & thermal wire markers',
      'Braided sleeve, tape & conduit protection',
      'Sequenced line-side kitting & packing',
      'RoHS-compliant materials & processes',
    ],
  },
]

export interface IndustryItem {
  index: string
  title: string
  subtitle: string
  description: string
  whyChooseUs: string[]
}

export const INDUSTRIES_LIST: IndustryItem[] = [
  {
    index: '01',
    title: 'Automotive & EV',
    subtitle: 'Engine, lighting, infotainment & EV systems.',
    description:
      'High-reliability automotive wire harnesses engineered for performance, safety, and long-term durability across passenger vehicles, commercial fleets, and electric mobility platforms.',
    whyChooseUs: [
      'Vibration-resistant crimp & strain-relief design',
      'EV low- & high-voltage harness capability',
      'OEM-aligned crimp height & pull-force checks',
      'Scalable prototype-to-production support',
    ],
  },
  {
    index: '02',
    title: 'Medical Devices',
    subtitle: 'Safe, precise, life-critical connections.',
    description:
      'Precision wire harnesses and overmolded cable assemblies built to stringent healthcare standards for diagnostic equipment, patient monitoring systems, and life-support machinery.',
    whyChooseUs: [
      'Meticulous workmanship & clean routing',
      'Overmolded strain relief for repeated flexing',
      '100% electrical integrity & continuity testing',
      'Full lot traceability for critical builds',
    ],
  },
  {
    index: '03',
    title: 'Consumer Electronics',
    subtitle: 'Compact, efficient & cost-effective wiring.',
    description:
      'Precision-engineered wire harnesses tailored for household appliances, smart devices, and personal electronics — combining reliability with production-ready cost efficiency.',
    whyChooseUs: [
      'Fine-pitch multi-pin connector expertise',
      'DFM-optimized BOMs for competitive unit cost',
      'Repeatable automated cut-strip-crimp quality',
      'Dependable volume replenishment schedules',
    ],
  },
  {
    index: '04',
    title: 'Defence Electronics',
    subtitle: 'Ruggedized harnesses for mission-critical gear.',
    description:
      'Robust, high-performance cable assemblies engineered to withstand extreme shock, vibration, and thermal environments for communication, surveillance, and tactical systems.',
    whyChooseUs: [
      'EMI-shielded & ruggedized jacket assemblies',
      'Stringent inspection & serialization protocols',
      'Confidential handling of technical drawings',
      'Reliable delivery on milestone timelines',
    ],
  },
  {
    index: '05',
    title: 'Industrial Automation',
    subtitle: 'Heavy-duty control & PLC cabinet wiring.',
    description:
      'Durable harnesses, sensor leads, and power distribution assemblies engineered for factories, CNC machines, robotics cells, and continuous-duty control panels.',
    whyChooseUs: [
      'Oil- & abrasion-resistant industrial cabling',
      'Clear circuit marking for rapid field service',
      'Custom control-panel sub-assembly kits',
      'Insert molded sensor & M-series connectors',
    ],
  },
  {
    index: '06',
    title: 'Aerospace & Avionics',
    subtitle: 'Lightweight precision under tight tolerances.',
    description:
      'High-integrity interconnect assemblies featuring controlled routing, precision stripping, and meticulous inspection for UAVs, ground-support rigs, and avionics test benches.',
    whyChooseUs: [
      'Tight strip-length & shield-termination control',
      'Low-weight protective sleeving & lacing',
      'Documented continuity & pull-force records',
      'Fast NPD support for test-rig harnesses',
    ],
  },
  {
    index: '07',
    title: 'Energy & Power Distribution',
    subtitle: 'Custom PDUs, switchgear & inverter wiring.',
    description:
      'Heavy-gauge power harnesses and custom Power Distribution Units for solar inverters, battery storage cabinets, UPS systems, and charging infrastructure.',
    whyChooseUs: [
      'Heavy-current lugging & thermal awareness',
      'Proper creepage, clearance & insulation control',
      'Integrated circuit labeling & sleeving',
      '100% electrical verification pre-dispatch',
    ],
  },
  {
    index: '08',
    title: 'Robotics & Mechatronics',
    subtitle: 'High-flex routing for dynamic motion.',
    description:
      'Flexible, strain-relieved wire harnesses engineered to survive continuous bending, torsion, and tight packaging inside robotic arms and autonomous mobile robots (AMRs).',
    whyChooseUs: [
      'Flex-rated conductor & jacket selection',
      'Overmolded stress-relief transition boots',
      'Compact routing for tight internal envelopes',
      'Rapid iteration during prototype sprints',
    ],
  },
  {
    index: '09',
    title: 'Telecom & RF Systems',
    subtitle: 'Clean signal integrity & low-loss links.',
    description:
      'Precision coaxial, RF, and power harnesses built for base stations, wireless gateways, networking racks, and high-frequency communication enclosures.',
    whyChooseUs: [
      'Clean RF coaxial termination practices',
      'Shielded twisted-pair EMI protection',
      'Rack-ready PDU power whips',
      'Consistent batch-to-batch repeatability',
    ],
  },
  {
    index: '10',
    title: 'Rail & Heavy Machinery',
    subtitle: 'Built for shock, dust & outdoor duty.',
    description:
      'Ruggedized power and signal looms protected by heavy conduit, sealed connectors, and abrasion-resistant sleeving for off-highway and transit applications.',
    whyChooseUs: [
      'Sealed environmental connector expertise',
      'Heavy-duty corrugated loom & braiding',
      'Pull-force tested terminals for high vibration',
      'Turnkey kitting for field retrofits',
    ],
  },
  {
    index: '11',
    title: 'HVAC & Smart Appliances',
    subtitle: 'Safe, neat, high-volume appliance looms.',
    description:
      'Color-coded internal wiring harnesses for air-conditioning units, commercial refrigeration, water systems, and smart kitchen appliances.',
    whyChooseUs: [
      'Fast plug-and-play installation on OEM lines',
      'Flame-retardant insulation & heat sleeves',
      'Lean costing for recurring high-volume orders',
      'Zero-defect continuity verification',
    ],
  },
  {
    index: '12',
    title: 'Test & Instrumentation',
    subtitle: 'Precision breakout looms & lab fixtures.',
    description:
      'Custom test-bench harnesses, sensor breakouts, and low-volume diagnostic cables crafted for R&D labs, automated EOL testers, and calibration systems.',
    whyChooseUs: [
      'Exact schematic adherence & pin labeling',
      'Low-MOQ custom fixture build speed',
      'Clean braided & heat-shrink finishing',
      'Direct collaboration with test engineers',
    ],
  },
]

export const ABOUT_DIFFERENCE = [
  { label: 'Not just a job shop', highlight: 'Engineering Partner' },
  { label: 'Backed by experience from', highlight: 'Molex & Bosch' },
  { label: 'From prototypes to scale', highlight: 'Job Works & Turnkey' },
  { label: 'Every shipped assembly', highlight: '100% Tested' },
]

export const ABOUT_VMS = [
  {
    key: 'Vision',
    title: 'World-class wire harnesses built with uncompromising quality.',
    desc: 'SKS Wirecraft was founded with a vision of manufacturing world-class wire harnesses to the highest quality standards — adding lasting electrical reliability and value to every product they are assembled into.',
  },
  {
    key: 'Mission',
    title: 'Highest quality cable harnesses at accessible, fair prices.',
    desc: 'We believe safe, dependable electrical assemblies should be accessible to every OEM. We work tirelessly to give our customers the engineering design, tooling, products, and responsive support to get every job done right.',
  },
  {
    key: 'Team',
    title: 'Powered by a 35+ member skilled workforce in Bengaluru.',
    desc: 'Our floor combines trained technicians and engineers specialized across multi-pin harnesses, insert/overmolding, PDUs, and crimping applicator refurbishment — focused on quality, cost efficiency, and on-time delivery.',
  },
]

export const ABOUT_VALUES = [
  { title: 'Precision', desc: 'Calibrated tooling, micrometer crimp checks, and disciplined workmanship on every wire.' },
  { title: 'Reliability', desc: 'Electrical assemblies engineered to endure vibration, heat, moisture, and years of duty.' },
  { title: 'Expertise', desc: 'Engineering decisions grounded in hands-on experience from Molex and Bosch.' },
  { title: 'Agility', desc: 'Rapid prototype builds, fast applicator turnarounds, and flexible job-work capacity.' },
  { title: 'Accountability', desc: 'Clear communication, honest pricing, and on-time delivery owned end to end.' },
]

export const LEADERSHIP_TEAM = [
  {
    name: 'Siddanth S.',
    role: 'Founder & Director — Engineering',
    location: 'Bengaluru HQ',
    bio: 'Leads engineering strategy, turnkey OEM development, and customer partnerships at SKS Wirecraft India Private Limited. Brings deep interconnect and manufacturing discipline honed at global industry leaders.',
  },
  {
    name: 'Wire Harness Operations',
    role: 'Production & Floor Leadership',
    location: 'Seetharamapalya Plant',
    bio: 'Oversees our 35+ member team of skilled technicians managing automated wire processing, nail-board routing, soldering, molding, and scheduled batch dispatch.',
  },
  {
    name: 'Tooling & Applicator Desk',
    role: 'Refurbishment & Calibration Lead',
    location: 'Bengaluru HQ',
    bio: 'Specializes in crimping applicator inspection, wear-part replacement, precision shut-height calibration, and OEM crimp-force validation across major applicator families.',
  },
  {
    name: 'Quality & Testing Cell',
    role: 'Continuity, Pull-Force & Compliance',
    location: 'Bengaluru HQ',
    bio: 'Drives incoming inspection, 100% electrical continuity/short-open testing, pull-force verification, and RoHS-compliant manufacturing records before every shipment.',
  },
]

export const OFFICE_LOCATIONS = [
  {
    title: 'Registered Office & Plant',
    city: 'Bengaluru, Karnataka',
    address: '#31/1, Bldg No. 3 (Shed No. 2, 1st Floor), Seetharamapalya, Mahadevapura Post, Bengaluru – 560048, India',
    mapsUrl: 'https://maps.google.com/?q=Seetharamapalya+Mahadevapura+Bengaluru+560048',
  },
  {
    title: 'South India OEM Corridor',
    city: 'Chennai & Coimbatore',
    address: 'Direct dispatch serving automotive, EV, medical device, and industrial equipment manufacturers across Tamil Nadu.',
    mapsUrl: 'https://maps.google.com/?q=Chennai+Tamil+Nadu',
  },
  {
    title: 'West India OEM Corridor',
    city: 'Pune & Mumbai',
    address: 'Scheduled supply supporting EV powertrains, automation integrators, and electronics OEMs across Maharashtra.',
    mapsUrl: 'https://maps.google.com/?q=Pune+Maharashtra',
  },
  {
    title: 'Defence & Global Export',
    city: 'Hyderabad / Delhi NCR / Export',
    address: 'Packed, serialized wire harnesses and PDUs shipped across India and international OEM assembly hubs.',
    mapsUrl: 'https://maps.google.com/?q=Hyderabad+Telangana',
  },
]

export const CONTACT_REASONS = [
  'Custom Wire Harness RFQ',
  'Insert / Overmolding',
  'Crimping Applicator Refurbishment',
  'Power Distribution Unit (PDU)',
  'Design & Prototyping (NPD)',
  'Expert Engineering Advice',
  'Job Work Processing',
  'Turnkey Project',
  'RF / Coaxial Cable Assembly',
  'Automotive / EV Inquiry',
  'Careers',
  'General Inquiry',
]

export const ABOUT_FAQ_CATEGORIES = [
  {
    category: 'Company & Heritage',
    items: [
      {
        q: 'Who is SKS Wirecraft India Private Limited?',
        a: 'A Bengaluru-based precision manufacturer of custom wire harnesses, cable assemblies, insert & overmolded interconnects, Power Distribution Units, and crimping applicator refurbishment services.',
      },
      {
        q: 'What experience backs the founding team?',
        a: 'SKS Wirecraft was founded by engineers with hands-on experience at global leaders like Molex and Bosch, powered today by a 35+ member skilled workforce.',
      },
    ],
  },
  {
    category: 'Wire Harnesses',
    items: [
      {
        q: 'What types of wire harnesses do you build?',
        a: 'Multi-pin discrete wire harnesses, shielded twisted-pair cables, RF/coaxial leads, EV/automotive looms, medical assemblies, appliance harnesses, and ruggedized defence interconnects.',
      },
      {
        q: 'Can you work from our existing drawings or physical samples?',
        a: 'Yes. We can manufacture directly from customer 2D/3D drawings and BOMs, or reverse-engineer a golden sample to prepare clean production documentation.',
      },
    ],
  },
  {
    category: 'Molding & Sealing',
    items: [
      {
        q: 'What molding capabilities do you offer?',
        a: 'We provide both insert molding and overmolding to add superior electrical insulation, mechanical strain relief, and environmental sealing integrated right onto your wire harness.',
      },
    ],
  },
  {
    category: 'Crimp Tooling',
    items: [
      {
        q: 'Do you refurbish third-party crimping applicators?',
        a: 'Yes. We inspect, clean, replace worn blades/anvils/feed parts, recalibrate crimp geometry, and validate sample crimps across a wide range of applicator models.',
      },
    ],
  },
  {
    category: 'Design & NPD',
    items: [
      {
        q: 'Can you assist with connector selection and DFM?',
        a: 'Yes. Our engineering team helps pick reliable, readily available terminals and housings, optimize wire lengths, and lower unit cost before volume ramp-up.',
      },
    ],
  },
  {
    category: 'Power Distribution Units',
    items: [
      {
        q: 'Are PDUs customized to our enclosure?',
        a: 'Yes. Every PDU assembly is built to your current load, lugging, connector interface, mounting footprint, and labeling requirements.',
      },
    ],
  },
  {
    category: 'Quality & Testing',
    items: [
      {
        q: 'How do you test finished assemblies?',
        a: 'We perform incoming inspection, crimp-height and pull-force validation, visual workmanship checks, and 100% electrical continuity / short-open testing before dispatch.',
      },
    ],
  },
  {
    category: 'Engagement Models',
    items: [
      {
        q: 'Do you accept both Job Works and Turnkey orders?',
        a: 'Yes — whether you supply kitted materials for job-work processing or prefer a single-PO turnkey build including sourcing, molding, and testing, we support both.',
      },
    ],
  },
  {
    category: 'Location & Quotes',
    items: [
      {
        q: 'How do I submit an RFQ?',
        a: 'Email your drawings/BOM to info@skswirecraft.com, WhatsApp +91 73497 31672, or use the Contact page form. We respond promptly during Mon–Sat, 9:00AM – 5:30PM IST.',
      },
    ],
  },
]

export interface MerchProduct {
  id: string
  title: string
  category: string
  priceAud: number
  description: string
  variants: string[]
  image: string
  accent: string
}

export const MERCH_PRODUCTS: MerchProduct[] = [
  {
    id: 'sks-connector-kit',
    title: 'SKS Multi-Pin Prototype Harness Kit',
    category: 'Wire Harness',
    priceAud: 2499,
    description: 'Bench-ready assortment of pre-crimped 2- to 12-pin discrete wire leads with color-coded silicone and PVC insulation for rapid prototyping.',
    variants: ['22 AWG', '20 AWG', '18 AWG', 'Mixed'],
    image: assetUrl('images/cap-wire-harness.jpg'),
    accent: '#111111',
  },
  {
    id: 'sks-crimp-gauge',
    title: 'Applicator Calibration & Pull-Test Service Pack',
    category: 'Tooling',
    priceAud: 8500,
    description: 'Full tear-down inspection, wear diagnosis, shut-height calibration, and certified pull-force sample report for one standard crimping applicator.',
    variants: ['End-Feed', 'Side-Feed'],
    image: assetUrl('images/cap-crimp-tooling.png'),
    accent: '#FF5500',
  },
  {
    id: 'sks-overmold-sample',
    title: 'Overmolded Strain-Relief Sample Pack',
    category: 'Molding',
    priceAud: 1850,
    description: 'Engineering evaluation box featuring insert-molded and overmolded connector samples across straight and right-angle strain-relief boots.',
    variants: ['Standard', 'Sealed IP67'],
    image: assetUrl('images/cap-molding.png'),
    accent: '#0016CB',
  },
  {
    id: 'sks-pdu-module',
    title: 'Compact Bench Power Distribution Assembly',
    category: 'PDU & Power',
    priceAud: 4950,
    description: 'Labeled industrial PDU breakout assembly with heavy-gauge lug terminations, protective sleeving, and 100% continuity verification.',
    variants: ['6-Way', '10-Way'],
    image: assetUrl('images/cap-pdu.png'),
    accent: '#111111',
  },
]
