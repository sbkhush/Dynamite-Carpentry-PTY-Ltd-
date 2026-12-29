import { ServiceOption } from '../lib/validation';
import heroDeckImg from '../assets/images/hero_architectural_deck_1798569647683.jpg';
import framingImg from '../assets/images/service_framing_timber_1798569647496.jpg';
import pergolaImg from '../assets/images/service_pergola_outdoor_1798569649930.jpg';
import joineryImg from '../assets/images/service_interior_joinery_1798569649325.jpg';
import claddingImg from '../assets/images/service_cladding_facade_1798569649025.jpg';
import workshopImg from '../assets/images/about_workshop_craft_1798569648482.jpg';

export const IMAGES = {
  heroDeck: heroDeckImg,
  framing: framingImg,
  pergola: pergolaImg,
  joinery: joineryImg,
  cladding: claddingImg,
  workshop: workshopImg,
} as const;

export interface ServiceDetail {
  id: string;
  number: string;
  title: ServiceOption;
  summary: string;
  description: string;
  image?: string;
  imageAlt?: string;
  scopes: string[];
  materials: string[];
  featuredSpan?: 'wide' | 'standard';
}

export const SERVICES: ServiceDetail[] = [
  {
    id: 'decks',
    number: '01',
    title: 'Hardwood Decking',
    summary: 'Precision subframes, concealed fastening systems, integrated stairs, and picture-framed hardwood edges.',
    description:
      'Every deck starts below the boards. We set level, well-ventilated bearers and joists on appropriate footings, allow for proper fall and drainage, and finish with tightly gapped timber boards built for outdoor wear.',
    image: IMAGES.heroDeck,
    imageAlt: 'Spotted gum hardwood deck extending from a black steel and glass contemporary home',
    scopes: [
      'Ground-level and elevated hardwood decks',
      'Composite decking installations to manufacturer span tables',
      'Concealed fastener systems and mitered picture-frame borders',
      'Integrated timber steps, bench seating, and planter boxes',
      'Subframe remediation and weathered board replacement',
    ],
    materials: ['Spotted Gum', 'Blackbutt', 'Merbau', 'Treated Pine H3/H4 subframes', 'Composite boards'],
    featuredSpan: 'wide',
  },
  {
    id: 'framing',
    number: '02',
    title: 'Structural Framing',
    summary: 'Plumb, square wall framing, engineered LVL beams, roof trusses, and second-storey additions.',
    description:
      'Clean fix-out carpentry starts with accurate framing. We set out walls, lintels, bracing, and floor/roof systems strictly to architectural drawings and engineering schedules so downstream trades fit smoothly.',
    image: IMAGES.framing,
    imageAlt: 'Residential timber wall framing and engineered LVL roof beams aligned symmetrically',
    scopes: [
      'New build residential timber wall and roof framing',
      'Load-bearing wall alterations with engineered beams',
      'Floor joist layouts and structural subfloor sheeting',
      'Extensions, rear additions, and studio structures',
      'Rectification of out-of-square framing prior to lining',
    ],
    materials: ['MGP10 / MGP12 framing pine', 'Engineered LVL & Glulam beams', 'Galvanised tie-downs', 'Structural ply bracing'],
    featuredSpan: 'standard',
  },
  {
    id: 'pergolas',
    number: '03',
    title: 'Pergolas & Outdoor Living',
    summary: 'Custom timber pergolas, battened shade screens, alfresco roofs, and outdoor entertaining frames.',
    description:
      'Designed around sun orientation and roofline tie-ins, our outdoor structures extend interior living spaces without blocking natural airflow or light.',
    image: IMAGES.pergola,
    imageAlt: 'Custom hardwood pergola pavilion with spaced timber battens beside a matte black home',
    scopes: [
      'Freestanding and attached hardwood pergolas',
      'Insulated panel and polycarbonate alfresco roofing frames',
      'Horizontal and vertical timber privacy screening',
      'Outdoor kitchen framing and pool equipment enclosures',
      'Timber carports and breezeway structures',
    ],
    materials: ['Kiln-dried hardwood posts', 'Painted laminated beams', 'Stainless stirrups and brackets', 'Weather-rated fixings'],
    featuredSpan: 'standard',
  },
  {
    id: 'joinery',
    number: '04',
    title: 'Interior Joinery & Fix-Out',
    summary: 'Tight mitered architraves, shadow-line doors, slatted feature walls, and crisp finishing carpentry.',
    description:
      'Fix-out is where craftsmanship stays visible every day. We hang doors with even reveals, scribe skirtings cleanly to uneven walls, and detail architectural timber features with care.',
    image: IMAGES.joinery,
    imageAlt: 'Floor-to-ceiling Tasmanian oak slatted feature wall with flush matte black framing',
    scopes: [
      'Internal door hanging, cavity sliders, and hardware fitting',
      'Skirting boards, architraves, and shadow-line detailing',
      'Timber batten feature walls and acoustic slat panels',
      'Custom alcove shelving, window seats, and linen fit-outs',
      'Hardwood flooring prep and stair balustrade trim',
    ],
    materials: ['Tasmanian Oak', 'Victorian Ash', 'Primed FJ Pine', 'Architectural MDF profiles', 'Concealed hinges'],
    featuredSpan: 'standard',
  },
  {
    id: 'cladding',
    number: '05',
    title: 'Exterior Cladding',
    summary: 'Ventilated cavity battens, vertical shiplap timber cladding, eaves linings, and weather-tight junctions.',
    description:
      'Exterior timber faces constant UV and moisture cycles. We install continuous breather sarking, proper drained cavities, flashed transitions, and corrosion-resistant fasteners for long service life.',
    image: IMAGES.cladding,
    imageAlt: 'Vertical hardwood shiplap cladding meeting matte black standing-seam metal fascia',
    scopes: [
      'Vertical and horizontal timber shiplap cladding',
      'Fibre-cement weatherboard and architectural sheet cladding',
      'Soffit, gable, and eave lining installations',
      'Flashed window and door reveal carpentry',
      'Batten-screen facades and entry soffits',
    ],
    materials: ['Hardwood shiplap profiles', 'Fibre-cement boards', 'Breather membranes', '316 stainless steel fixings'],
    featuredSpan: 'standard',
  },
  {
    id: 'renovations',
    number: '06',
    title: 'Renovations & Extensions',
    summary: 'Coordinated carpentry packages for home upgrades, room reconfigurations, and structural openings.',
    description:
      'Working alongside homeowners, builders, and designers, we deliver reliable staged carpentry across occupied renovations and full-gut structural refurbishments with clean daily site pack-downs.',
    scopes: [
      'Internal layout reconfiguration and non-load-bearing demolition',
      'Framing for kitchen, bathroom, and laundry renovations',
      'Bi-fold, stacking, and wide sliding door opening framing',
      'Window replacements and sill rectification',
      'Staged lock-up and final fix-out carpentry packages',
    ],
    materials: ['Specified structural & finishing timbers to architectural drawings', 'Engineered bracing systems'],
    featuredSpan: 'standard',
  },
];

export interface ProjectReference {
  id: string;
  title: string;
  category: 'Decking' | 'Framing' | 'Pergolas' | 'Joinery' | 'Cladding';
  scopeLabel: string;
  summary: string;
  serviceLink: ServiceOption;
  image?: string;
  imageAlt?: string;
  deliverables: string[];
  materialSpec: string;
  note: string;
}

export const PROJECT_REFERENCES: ProjectReference[] = [
  {
    id: 'wrap-around-spotted-gum-deck',
    title: 'Wrap-Around Architectural Hardwood Deck',
    category: 'Decking',
    scopeLabel: 'Reference Scope · Decking',
    summary:
      'Wide-format spotted gum platform wrapping a contemporary glass-and-steel elevation with mitered picture-frame border boards and integrated low-rise entry steps.',
    serviceLink: 'Hardwood Decking',
    image: IMAGES.heroDeck,
    imageAlt: 'Wrap-around spotted gum hardwood deck meeting glass sliding doors',
    deliverables: [
      'Levelled H4/H3 timber subframe with drainage clearance',
      'Spotted gum boards with clean shadow spacing',
      'Mitered perimeter fascia and box steps',
      'Threshold flush-finish aligned to sliding glass frames',
    ],
    materialSpec: 'Spotted Gum · Concealed fasteners · Treated pine subframe',
    note: 'Representative architectural carpentry scope illustrating our specification standard.',
  },
  {
    id: 'engineered-lvl-roof-frame',
    title: 'Residential Wall & Engineered Roof Framing',
    category: 'Framing',
    scopeLabel: 'Reference Scope · Framing',
    summary:
      'Full timber wall set-out paired with deep engineered LVL ridge and rafter beams, braced to architectural window openings for clean downstream glazing installation.',
    serviceLink: 'Structural Framing',
    image: IMAGES.framing,
    imageAlt: 'Timber stud wall framing and engineered LVL roof beams',
    deliverables: [
      'Plumb and braced stud framing set to plan dimensions',
      'LVL beam installation with specified tie-down hardware',
      'Accurate door and glazing rough openings',
      'Pre-handover straightness check across lining planes',
    ],
    materialSpec: 'MGP10/12 Pine · Engineered LVL · Structural bracing',
    note: 'Representative architectural carpentry scope illustrating our specification standard.',
  },
  {
    id: 'hardwood-batten-pergola',
    title: 'Hardwood Batten Pergola & Pavilion',
    category: 'Pergolas',
    scopeLabel: 'Reference Scope · Pergolas',
    summary:
      'Freestanding outdoor timber pavilion with precision-spaced ceiling battens and matching vertical privacy screens, framed cleanly beside matte black standing-seam fascia.',
    serviceLink: 'Pergolas & Outdoor Living',
    image: IMAGES.pergola,
    imageAlt: 'Hardwood pergola pavilion with spaced timber battens and vertical privacy screen',
    deliverables: [
      'Heavy-section hardwood posts anchored on steel stirrups',
      'Modular overhead batten framing for filtered daylight',
      'Matching vertical privacy screen along boundary side',
      'Consistent shadow lines aligned to adjacent residence fascia',
    ],
    materialSpec: 'Hardwood posts & battens · Galvanised & black steel brackets',
    note: 'Representative architectural carpentry scope illustrating our specification standard.',
  },
  {
    id: 'tasmanian-oak-slat-wall',
    title: 'Tasmanian Oak Slatted Feature Wall & Trim',
    category: 'Joinery',
    scopeLabel: 'Reference Scope · Joinery',
    summary:
      'Full-height acoustic-backed Tasmanian oak vertical batten installation running floor to ceiling with crisp shadow-gap junctions against plasterboard and matte black glazing.',
    serviceLink: 'Interior Joinery & Fix-Out',
    image: IMAGES.joinery,
    imageAlt: 'Tasmanian oak slatted timber feature wall in minimalist interior corridor',
    deliverables: [
      'Laser-plumbed vertical timber battens on dark acoustic substrate',
      'Flush top and bottom junctions with zero visible pinning',
      'Consistent reveal alignment around adjacent door frame',
      'Low-sheen clear protective timber oil finish preparation',
    ],
    materialSpec: 'Tasmanian Oak battens · Dark backing · Concealed fixing',
    note: 'Representative architectural carpentry scope illustrating our specification standard.',
  },
  {
    id: 'vertical-shiplap-facade',
    title: 'Vertical Shiplap Cladding & Soffit Junction',
    category: 'Cladding',
    scopeLabel: 'Reference Scope · Cladding',
    summary:
      'Exterior vertical hardwood shiplap cladding meeting matte black metal fascia and crisp white eave lining with flashed shadow gaps and clean mitered exterior corners.',
    serviceLink: 'Exterior Cladding',
    image: IMAGES.cladding,
    imageAlt: 'Vertical shiplap timber cladding meeting black metal fascia and white soffit',
    deliverables: [
      'Drained and ventilated cavity battens over breather sarking',
      'Vertical shiplap installation with expansion allowances',
      'Clean soffit lining and fascia junction flashing',
      'Exterior-grade stainless fastening schedule',
    ],
    materialSpec: 'Hardwood shiplap · Breather wrap · 316 stainless fixings',
    note: 'Representative architectural carpentry scope illustrating our specification standard.',
  },
  {
    id: 'custom-internal-fixout-package',
    title: 'Whole-Home Internal Fix-Out Package',
    category: 'Joinery',
    scopeLabel: 'Reference Scope · Joinery',
    summary:
      'Coordinated installation of solid-core internal doors, square-set architraves, flush skirting boards, and bespoke hallway joinery trim across a renovated residence.',
    serviceLink: 'Interior Joinery & Fix-Out',
    deliverables: [
      'Solid-core hinged and cavity sliding door installation',
      'Balanced 2–3 mm hinge and latch reveals across all doorways',
      'Mitered and coped skirting junctions scribed to floor finishes',
      'Hardware mortising and latch alignment check',
    ],
    materialSpec: 'Solid-core doors · Primed hardwood/MDF trim · Quality hardware',
    note: 'Representative architectural carpentry scope illustrating our specification standard.',
  },
];

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Inquiry & Site Review',
    description:
      'Share your drawings, photos, rough dimensions, or scope notes via our online quote form, phone, or WhatsApp. For structural or complex works, we arrange an on-site measure.',
  },
  {
    number: '02',
    title: 'Written Scope & Quote',
    description:
      'You receive a clear written breakdown covering carpentry labour, nominated timber species, fixings, site assumptions, and exclusions before committing.',
  },
  {
    number: '03',
    title: 'Materials & Build Execution',
    description:
      'Timber is ordered to match the specified grade and moisture conditions. On site, we maintain clean work zones, accurate set-out, and consistent communication around schedule changes.',
  },
  {
    number: '04',
    title: 'Walkthrough & Handover',
    description:
      'We inspect joins, clearances, fasteners, and finish quality with you before clearing tools and waste, and share practical care notes for natural exterior timbers.',
  },
] as const;

export const FAQS = [
  {
    question: 'What details help you prepare an accurate carpentry quote?',
    answer:
      'Include your suburb, the service type, approximate length/width dimensions or architectural plans if available, preferred timber species, and whether site access is tight or elevated. Photos sent via WhatsApp after submitting the form also speed up review.',
  },
  {
    question: 'Do you supply materials as well as labour?',
    answer:
      'Yes, we can quote either supply-and-install (timber, hardware, fasteners, and fixings) or labour-only for builders and owner-builders supplying their own timber package.',
  },
  {
    question: 'Are quotes fixed price or estimates?',
    answer:
      'Online inquiries receive an initial review and, where required, a site inspection before issuing a formal written quote detailing inclusions, allowances, and any site-dependent variations such as unforeseen substrate rot.',
  },
  {
    question: 'Do you handle permits or structural engineering?',
    answer:
      'We build strictly to approved drawings and engineering specifications provided by your architect, draftsman, or engineer. Where structural sign-off or council approval applies, we flag this early during scoping so approvals are in place prior to construction.',
  },
  {
    question: 'How do I reach you urgently about an active site?',
    answer:
      'Use the direct Call or WhatsApp links in the Contact page or Quote receipt to reach us quickly with your suburb and site timeframe.',
  },
] as const;
