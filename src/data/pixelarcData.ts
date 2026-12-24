export interface ServiceItem {
  id: string
  label: string
  tagline: string
  summary: string
  leftImage: string
  rightImage: string
  leftCaption: string
  rightCaption: string
}

export interface WorkCardItem {
  id: string
  client: string
  sector: string
  scope: string
  image: string
  accent: string
}

export interface ProcessStep {
  num: string
  title: string
  description: string
  image: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface TrackItem {
  id: string
  title: string
  artist: string
  duration: string
  bpm: number
  freq: number
}

export interface BlogPost {
  id: string
  slug: string
  categoryKey: 'engineering' | 'seo' | 'sales' | 'brand' | 'ai'
  categoryLabel: string
  author?: string
  date: string
  updatedDate?: string
  publishedIso?: string
  updatedIso?: string
  readTime: string
  title: string
  excerpt: string
  seoDescription?: string
  image: string
  body: string[]
}

export const SITE_INFO = {
  brand: 'pixelarc',
  fullBrand: 'Pixel Arc Digital Innovations',
  tagline: 'Build. Attract. Convert. Retain. Scale.',
  locations: 'Hyderabad · Cape Town',
  email: 'hello@pixelarc.co.in',
  phone: '+91 79933 38071',
  phoneHref: 'tel:+917993338071',
  whatsappHref:
    'https://wa.me/917993338071?text=Hello%20Pixel%20Arc%2C%20I%20would%20like%20to%20talk%20about%20a%20project.',
  linkedin: 'https://www.linkedin.com/company/pixel-arc-digital/',
  // TODO: Confirm official Instagram handle (pixelarcdigital vs pixelarc on live pixelarc.co.in)
  instagram: 'https://www.instagram.com/pixelarcdigital/',
  // TODO: Removed broken YouTube URL (https://www.youtube.com/@pixelarcdigital returned HTTP 404). Add confirmed URL when available.
  x: 'https://x.com/pixelarcdigital',
  facebook: 'https://www.facebook.com/pixelarcdigital/',
  copyright: '© 2026 PIXEL ARC DIGITAL INNOVATIONS',
}

export const HERO_MEDIA = [
  {
    src: '/images/hero-studio.webp',
    alt: 'Pixel Arc engineers and designers collaborating in the studio',
    tilt: '-6deg',
  },
  {
    src: '/images/hero-flatlay.webp',
    alt: 'Product architecture flat-lay with wireframe notebook and laptop',
    tilt: '2deg',
  },
  {
    src: '/images/hero-architecture.webp',
    alt: 'Minimalist glass and concrete creative headquarters',
    tilt: '5deg',
  },
]

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'ai-agents',
    label: 'ai & agents',
    tagline: 'Less repetitive work. More intelligent business.',
    summary:
      'Sales and lead-qualifying agents, customer support, RAG knowledge assistants, and automated document workflows.',
    leftImage: '/images/studio-setup.webp',
    rightImage: '/images/hero-studio.webp',
    leftCaption: 'Agentic AI & RAG',
    rightCaption: 'Human-reviewed intelligence',
  },
  {
    id: 'engineering',
    label: 'engineering',
    tagline: 'Build it fast. Engineer it right. Make it last.',
    summary:
      'Websites, enterprise web and mobile apps, commerce portals, and cloud modernisation connected to your existing tools.',
    leftImage: '/images/hero-flatlay.webp',
    rightImage: '/images/pod-review.webp',
    leftCaption: 'Platform Engineering',
    rightCaption: 'Cloud & API Systems',
  },
  {
    id: 'branding',
    label: 'branding',
    tagline: 'Don’t just show up. Stand out.',
    summary:
      'Brand strategy, naming, visual identity, product launches, packaging, and 3D/CGI creative innovation.',
    leftImage: '/images/brand-showcase.webp',
    rightImage: '/images/hero-architecture.webp',
    leftCaption: 'Brand & Identity',
    rightCaption: 'Content & Video Studio',
  },
  {
    id: 'discovery',
    label: 'discovery',
    tagline: 'Being good isn’t enough. Being discovered matters.',
    summary:
      'GEO, AEO, LLMO, technical and semantic SEO, creator networks, and AI-visibility tracking across Google and AI answers.',
    leftImage: '/images/hero-architecture.webp',
    rightImage: '/images/hero-flatlay.webp',
    leftCaption: 'GEO & Search Lab',
    rightCaption: 'Creator Partnerships',
  },
  {
    id: 'revenue',
    label: 'revenue',
    tagline: 'Attention is good. Revenue is better.',
    summary:
      'CRM & pipeline automation, Click-to-WhatsApp journeys, paid media performance, and full revenue attribution.',
    leftImage: '/images/pod-review.webp',
    rightImage: '/images/brand-showcase.webp',
    leftCaption: 'Paid Media & CRO',
    rightCaption: 'Conversational Lifecycle',
  },
  {
    id: 'transform',
    label: 'transform',
    tagline: 'Rewire how the business runs.',
    summary:
      'SME ERP, inventory and finance ops, executive BI dashboards, digital twins, and industry-specific platforms.',
    leftImage: '/images/hero-studio.webp',
    rightImage: '/images/studio-setup.webp',
    leftCaption: 'Connected Operations',
    rightCaption: 'Enterprise Transformation',
  },
]

export const WORK_CARDS: WorkCardItem[] = [
  {
    id: 'crystal-decors',
    client: 'Crystal Decors',
    sector: 'Home Décor',
    scope: 'Identity, art direction and a catalogue-first website.',
    image: '/images/brand-showcase.webp',
    accent: '#FFD83D',
  },
  {
    id: 'slv-scaffolding',
    client: 'SLV Scaffolding',
    sector: 'Industrial',
    scope: 'Identity and digital presence built for scale.',
    image: '/images/hero-architecture.webp',
    accent: '#FFFFFF',
  },
  {
    id: 'river-express',
    client: 'River Express Trading',
    sector: 'Trading · South Africa',
    scope: 'Built from a blank page: identity, website and social channels.',
    image: '/images/hero-studio.webp',
    accent: '#FFD83D',
  },
  {
    id: 'gray-matter',
    client: 'Gray Matter Technologies',
    sector: 'Technology · Group Company',
    scope: 'Editorial line, engineering partnership and repeatable content formats.',
    image: '/images/studio-setup.webp',
    accent: '#FFFFFF',
  },
]

export const PROCESS_STEPS: ProcessStep[] = [
  {
    num: '1',
    title: 'Discover & Architect',
    description:
      'We start with the business reality: mapping workflows, discovery, and system architecture before writing a single line of code.',
    image: '/images/hero-flatlay.webp',
  },
  {
    num: '2',
    title: 'Build the Pod',
    description:
      'A dedicated pod of 5–6 engineers, AI specialists, designers, and growth strategists owns your outcome from scope to launch.',
    image: '/images/pod-review.webp',
  },
  {
    num: '3',
    title: 'Own the Loop',
    description:
      'Launch is the start of the job. We run, measure, and optimise the connected engine across build, attract, convert, and retain.',
    image: '/images/hero-studio.webp',
  },
]

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-0',
    question: 'Why "3 days to build a product, 365 days to fix it"?',
    answer:
      'AI has made prototyping fast, but unarchitected sites and apps break under real users, integrations, and scale. We engineer systems that hold up on day 365, not just day 1.',
  },
  {
    id: 'faq-1',
    question: 'How is Pixel Arc different from a traditional agency or dev shop?',
    answer:
      'We do not separate software, AI, brand, and revenue into disconnected vendors. One pod owns the entire loop, from platform engineering to customer acquisition and CRM conversion.',
  },
  {
    id: 'faq-2',
    question: 'What is "Four companies. One front door."?',
    answer:
      'Pixel Arc leads client transformation and growth, backed by GrayMatter Technologies (custom software & AI engineering), Forgent Global (enterprise automation), and Pyramid (talent & training).',
  },
  {
    id: 'faq-3',
    question: 'How do you use AI without blindly trusting it?',
    answer:
      'AI writes code, drafts content, and automates workflows, but people architect the system, understand the audience, build the conversion strategy, and review every output.',
  },
  {
    id: 'faq-4',
    question: 'What is GEO / AEO and why does it matter?',
    answer:
      'Generative Engine Optimisation (GEO) and Answer Engine Optimisation (AEO) structure your brand, schema, and knowledge graph so your business is cited in AI answers as well as Google search.',
  },
  {
    id: 'faq-5',
    question: 'Which industries do you work with?',
    answer:
      'We serve 12+ sectors including Schools, Colleges, Hospitals & Clinics, Manufacturers, Real Estate, Retail Chains, Logistics, Hotels, Distributors, SMEs, Professional Services, and Financial Services.',
  },
  {
    id: 'faq-6',
    question: 'How does an engagement start?',
    answer:
      'Every engagement follows a clear path: First call → Written proposal → Small pilot → Build → Switch-over → Keep going with ongoing pod support.',
  },
  {
    id: 'faq-7',
    question: 'Where are your teams located?',
    // TODO: Confirm Hyderabad street address/PIN (500081 vs live 500084) and Cape Town street address
    answer:
      'Our primary innovation hub and 25+ open roles are in Hyderabad, India (Jayabheri Silicon Towers, Hitech City), alongside our office in Cape Town, South Africa.',
  },
]

export const TRACKS: TrackItem[] = [
  {
    id: 't1',
    title: 'Midnight Architecture',
    artist: 'Pixel Arc Studio',
    duration: '3:12',
    bpm: 88,
    freq: 220,
  },
  {
    id: 't2',
    title: '365 Day Loop',
    artist: 'Hyderabad Sessions',
    duration: '2:48',
    bpm: 94,
    freq: 246.94,
  },
  {
    id: 't3',
    title: 'Blouberg Horizon',
    artist: 'Cape Town Tape',
    duration: '3:35',
    bpm: 82,
    freq: 196,
  },
  {
    id: 't4',
    title: 'Pod Velocity',
    artist: 'GrayMatter FM',
    duration: '2:56',
    bpm: 100,
    freq: 261.63,
  },
  {
    id: 't5',
    title: 'Signal Over Noise',
    artist: 'Innovations Lab',
    duration: '3:04',
    bpm: 90,
    freq: 293.66,
  },
]

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'b1',
    slug: 'website-launch-is-only-the-beginning',
    categoryKey: 'engineering',
    categoryLabel: 'Engineering & Growth',
    author: 'Pixel Arc Engineering Team',
    date: '1 Dec 2026',
    updatedDate: '23 Dec 2026',
    publishedIso: '2026-12-01',
    updatedIso: '2026-12-23',
    readTime: '5 min read',
    title: 'Why a website launch is only the beginning',
    excerpt:
      'A site is the start of the work, not the end of it. Here is how discovery, enquiry and follow-up connect to turn traffic into measurable pipeline.',
    seoDescription:
      'A website launch is the start of growth, not the finish line. Learn how discovery, CRM routing, and follow-up connect to turn organic traffic into pipeline.',
    image: '/images/hero-flatlay.webp',
    body: [
      'A website only earns its keep when prospective customers find it through search, understand what you do, submit a clear enquiry, and receive a timely, informed follow-up.',
      'From discovery and qualification to CRM routing, onboarding and analytics, every step after launch determines whether a digital presence produces measurable growth.',
      'At Pixel Arc, we pair rapid build velocity with disciplined system architecture so every component survives day 365, not just day 1.',
    ],
  },
  {
    id: 'b2',
    slug: 'making-your-business-visible-in-ai-answers',
    categoryKey: 'seo',
    categoryLabel: 'Discovery & SEO',
    author: 'Pixel Arc Search & GEO Team',
    date: '1 Dec 2026',
    updatedDate: '23 Dec 2026',
    publishedIso: '2026-12-01',
    updatedIso: '2026-12-23',
    readTime: '4 min read',
    title: 'Making your business visible in AI answers',
    excerpt:
      'How people now find businesses across search and AI assistants, and what clear structure, semantic markup and verified authority do for you.',
    seoDescription:
      'How buyers discover businesses across Google and AI assistants, and how clear entity structure, schema markup, and verified authority earn citations.',
    image: '/images/hero-architecture.webp',
    body: [
      'Buyers increasingly ask AI assistants for shortlists before they ever click ten blue links. If your positioning, schema, and proof points are vague, your business is invisible.',
      'Generative Engine Optimisation (GEO) and Answer Engine Optimisation (AEO) focus on entity clarity, structured knowledge graphs, and authoritative documentation that models can verify and cite.',
    ],
  },
  {
    id: 'b3',
    slug: 'from-enquiry-to-customer',
    categoryKey: 'sales',
    categoryLabel: 'Sales Acceleration',
    author: 'Pixel Arc Revenue Systems Team',
    date: '1 Dec 2026',
    updatedDate: '23 Dec 2026',
    publishedIso: '2026-12-01',
    updatedIso: '2026-12-23',
    readTime: '5 min read',
    title: 'From enquiry to customer: connecting your sales process',
    excerpt:
      'Where leads go cold between a contact form and a conversation, and how connected CRM routing and structured handoffs help teams close faster.',
    seoDescription:
      'Where high-intent leads go cold between a contact form and a sales call, and how connected CRM routing and structured handoffs help teams close faster.',
    image: '/images/pod-review.webp',
    body: [
      'High-intent enquiries go cold when they sit unrouted in a shared inbox. Connected CRM routing and Click-to-WhatsApp qualification cut response times from hours to seconds.',
      'Every enquiry should arrive with full context: what the buyer needs, where they came from, and which pod or salesperson owns the next step.',
    ],
  },
  {
    id: 'b4',
    slug: 'design-systems-that-survive-handoff',
    categoryKey: 'brand',
    categoryLabel: 'Brand & Craft',
    author: 'Pixel Arc Brand & Design Team',
    date: '28 Nov 2026',
    updatedDate: '23 Dec 2026',
    publishedIso: '2026-11-28',
    updatedIso: '2026-12-23',
    readTime: '4 min read',
    title: 'Design systems that survive handoff to engineering',
    excerpt:
      'Why static brand guidelines collect dust, and how shared design tokens, WCAG contrast checks and component libraries keep product and marketing aligned.',
    seoDescription:
      'Why static PDF brand guidelines collect dust, and how shared design tokens, WCAG contrast checks, and component libraries keep product and marketing aligned.',
    image: '/images/brand-showcase.webp',
    body: [
      'Static PDF brand books break the moment a product team ships under deadline. Shared CSS tokens, accessible component primitives, and clear motion rules keep engineering and brand in lockstep.',
      'When typography, spacing, and contrast live in code, every new page inherits the same craft automatically.',
    ],
  },
  {
    id: 'b5',
    slug: 'practical-ai-automation-without-black-box-risk',
    categoryKey: 'ai',
    categoryLabel: 'AI & Automation',
    author: 'Pixel Arc AI Systems Team',
    date: '24 Nov 2026',
    updatedDate: '23 Dec 2026',
    publishedIso: '2026-11-24',
    updatedIso: '2026-12-23',
    readTime: '6 min read',
    title: 'Practical AI automation without black-box risk',
    excerpt:
      'How operations teams use human-in-the-loop document triage and internal knowledge lookup with strict data boundaries and measurable time savings.',
    seoDescription:
      'How operations teams deploy human-in-the-loop document triage and RAG knowledge lookup with strict data boundaries and measurable time savings.',
    image: '/images/studio-setup.webp',
    body: [
      'We love AI, but we never blindly trust it. Production AI systems need clear data boundaries, retrieval-augmented grounding over verified records, and human review on high-stakes actions.',
      'The result is faster response times for customers and fewer repetitive manual tasks for your team, without losing accountability.',
    ],
  },
  {
    id: 'b6',
    slug: 'replacing-fragile-spreadsheets',
    categoryKey: 'engineering',
    categoryLabel: 'Engineering & Growth',
    author: 'Pixel Arc Engineering Team',
    date: '19 Nov 2026',
    updatedDate: '23 Dec 2026',
    publishedIso: '2026-11-19',
    updatedIso: '2026-12-23',
    readTime: '5 min read',
    title: 'Replacing fragile spreadsheets without halting operations',
    excerpt:
      'A phased parallel-run approach to migrating billing, dispatch and inventory off legacy tools while keeping daily teams running at full speed.',
    seoDescription:
      'A phased parallel-run approach to migrating billing, dispatch, and inventory off fragile spreadsheets and legacy tools without halting daily operations.',
    image: '/images/hero-studio.webp',
    body: [
      'Growing teams outgrow spreadsheets long before they can afford operational downtime. A phased parallel-run migration lets teams validate real billing, dispatch, and inventory data alongside existing tools.',
      'Once every workflow is verified in production, switch-over happens cleanly without halting the floor.',
    ],
  },
]
