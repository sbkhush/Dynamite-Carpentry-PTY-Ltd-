import { ServiceOption } from '../lib/validation';
import heroDeckImg from '../assets/images/hero_architectural_deck_1798569647683.jpg';
import framingImg from '../assets/images/service_framing_timber_1798569647496.jpg';
import pergolaImg from '../assets/images/service_pergola_outdoor_1798569649930.jpg';
import joineryImg from '../assets/images/service_interior_joinery_1798569649325.jpg';
import claddingImg from '../assets/images/service_cladding_facade_1798569649025.jpg';
import workshopImg from '../assets/images/about_workshop_craft_1798569648482.jpg';
import kitchenImg from '../assets/images/service_kitchen_renovation_1798620731370.jpg';
import bathroomImg from '../assets/images/service_bathroom_renovation_1798620733291.jpg';
import galleryBeforeImg from '../assets/images/gallery_framing_before_1798620735342.jpg';
import galleryAfterImg from '../assets/images/gallery_interior_after_1798620736384.jpg';

export const IMAGES = {
  heroDeck: heroDeckImg,
  framing: framingImg,
  pergola: pergolaImg,
  joinery: joineryImg,
  cladding: claddingImg,
  workshop: workshopImg,
  kitchen: kitchenImg,
  bathroom: bathroomImg,
  galleryBefore: galleryBeforeImg,
  galleryAfter: galleryAfterImg,
} as const;

export type ServiceGroup =
  | 'Structural & Lockup'
  | 'Outdoor Structures'
  | 'Renovations & Extensions'
  | 'Interior Finishes'
  | 'Coordinated Licensed Trades';

export interface ServiceDetail {
  id: string;
  number: string;
  title: ServiceOption;
  group: ServiceGroup;
  summary: string;
  description: string;
  image?: string;
  imageAlt?: string;
  illustrativePhoto?: boolean;
  scopes: string[];
  materials: string[];
  timelineNote: string;
  licensedTradeNotice?: string;
  featuredSpan?: 'wide' | 'standard';
  featuredOnHome?: boolean;
}

export const SERVICE_GROUPS: ServiceGroup[] = [
  'Structural & Lockup',
  'Outdoor Structures',
  'Renovations & Extensions',
  'Interior Finishes',
  'Coordinated Licensed Trades',
];

export const SERVICES: ServiceDetail[] = [
  {
    id: 'carpentry',
    number: '01',
    title: 'Carpentry',
    group: 'Structural & Lockup',
    summary: 'Residential and commercial framing, timber structures, alterations, and general carpentry delivered to drawing.',
    description:
      'From new wall framing and engineered beam installations to structural repairs and detailed timber modifications, we execute clean, square carpentry built strictly to plans and Australian site standards.',
    image: IMAGES.framing,
    imageAlt: 'Illustrative timber wall framing and engineered LVL beams',
    illustrativePhoto: true,
    scopes: [
      'New build residential timber wall and roof framing',
      'Load-bearing wall alterations with engineered LVL beams',
      'Floor joist layouts and structural subfloor sheeting',
      'Rectification of out-of-square walls before plastering',
      'General carpentry maintenance and structural repairs',
    ],
    materials: ['MGP10 / MGP12 framing pine', 'Engineered LVL & Glulam beams', 'Galvanised tie-downs', 'Structural ply bracing'],
    timelineNote: 'Scheduled after slab/footing sign-off and confirmed engineering drawings.',
    featuredSpan: 'wide',
    featuredOnHome: true,
  },
  {
    id: 'internal-lockup',
    number: '02',
    title: 'Internal Lockup',
    group: 'Structural & Lockup',
    summary: 'Internal wall set-out, door jambs, bath frames, plaster prep, and backing blocks ready for lining.',
    description:
      'A crisp finish depends on thorough internal lockup. We install plumb door jambs, solid noggings for fixtures and cabinetry, window reveals, and square frames so plasterers, tilers, and cabinetmakers work efficiently.',
    image: IMAGES.galleryBefore,
    imageAlt: 'Illustrative residential internal timber framing at lockup stage',
    illustrativePhoto: true,
    scopes: [
      'Internal door jamb supply and plumb installation',
      'Bath hob, shower niche, and vanity wall framing',
      'Solid backing noggings for TV brackets, rails, and cabinetry',
      'Pre-plaster straightening and stud packing',
      'Bulkhead and skylight shaft framing',
    ],
    materials: ['Primed pine jambs', 'MGP10 framing timber', 'Structural brackets & packers'],
    timelineNote: 'Typically completed immediately prior to electrical/plumbing rough-in and plastering.',
  },
  {
    id: 'fixing',
    number: '03',
    title: 'Fixing',
    group: 'Structural & Lockup',
    summary: 'Internal doors, architraves, skirtings, window reveals, and precision mitered finishing trims.',
    description:
      'Fixing carpentry defines how every room looks and feels every day. We hang doors with balanced reveals, scribe skirtings cleanly to floors, and deliver sharp mitered joints across every doorway and corner.',
    image: IMAGES.joinery,
    imageAlt: 'Illustrative interior Tasmanian oak slatted feature wall and flush trim',
    illustrativePhoto: true,
    scopes: [
      'Hinged, cavity sliding, and double internal door hanging',
      'Skirting boards, architraves, and shadow-line detailing',
      'Window reveal finishing and sill installation',
      'Timber stair trim and balustrade junctions',
      'Internal feature batten walls and alcove shelving',
    ],
    materials: ['Tasmanian Oak', 'Victorian Ash', 'Primed FJ Pine', 'Architectural MDF profiles'],
    timelineNote: 'Completed after plastering, prior to final painting and flooring fit-off.',
    featuredOnHome: true,
  },
  {
    id: 'external-lockup',
    number: '04',
    title: 'External Lockup',
    group: 'Structural & Lockup',
    summary: 'Exterior window installation, entry door frames, eaves lining, fascia carpentry, and weather-seal preparation.',
    description:
      'We seal the building envelope cleanly at external lockup stage — fitting exterior doors, flashing reveals, lining eaves and soffits, and preparing wall planes for cladding or render.',
    scopes: [
      'External entry door and hinged frame installation',
      'Fibre-cement eave and soffit lining',
      'Fascia, bargeboard, and gable framing',
      'Window sill and opening flashing carpentry',
      'Garage perimeter jambs and weather strips',
    ],
    materials: ['H3 treated pine', 'Fibre-cement eave sheets', 'Exterior weather membranes', 'Galvanised & stainless fasteners'],
    timelineNote: 'Seals the structure so internal trades can progress safely in all weather.',
  },
  {
    id: 'cladding',
    number: '05',
    title: 'Cladding',
    group: 'Structural & Lockup',
    summary: 'Vertical shiplap timber cladding, weatherboards, ventilated cavity battens, and crisp corner junctions.',
    description:
      'Exterior facades face harsh Victorian UV and rain cycles. We install continuous breather sarking, drained cavity battens, properly flashed openings, and corrosion-resistant fixings for long-lasting protection.',
    image: IMAGES.cladding,
    imageAlt: 'Illustrative vertical hardwood shiplap cladding meeting black metal fascia',
    illustrativePhoto: true,
    scopes: [
      'Vertical and horizontal timber shiplap cladding',
      'Fibre-cement weatherboard and architectural sheet cladding',
      'Cavity batten installation over breather sarking',
      'External mitered corners and metal stop-ends',
      'Timber entry soffits and feature screen facades',
    ],
    materials: ['Hardwood shiplap profiles', 'Fibre-cement boards', 'Breather sarking', '316 stainless steel fixings'],
    timelineNote: 'Coordinated with window installers, roof plumbers, and external painters.',
    featuredOnHome: true,
  },
  {
    id: 'fit-off',
    number: '06',
    title: 'Fit Off',
    group: 'Structural & Lockup',
    summary: 'Final door hardware, locks, stops, robes, towel rails, shelving, and handover snag rectification.',
    description:
      'At the final fit-off stage, every latch, handle, hinge, door stop, robe rail, and accessory is aligned and tested so the residence is spotless and ready for keys handover.',
    scopes: [
      'Door handles, privacy locks, deadbolts, and roller catches',
      'Door stops, buffers, and magnetic catches',
      'Bathroom hardware fixing (towel rails, holders, robe hooks)',
      'Shelf pins, pantry trims, and final door easing',
      'Pre-handover defect and alignment checklist',
    ],
    materials: ['Client- or builder-supplied hardware', 'Stainless steel screws and anchors'],
    timelineNote: 'Final carpentry visit following painting, flooring, and wet-area completion.',
  },
  {
    id: 'decking',
    number: '07',
    title: 'Decking',
    group: 'Outdoor Structures',
    summary: 'Hardwood and composite decking, level subframes, integrated steps, seating, and picture-frame borders.',
    description:
      'Every durable deck begins underneath. We construct level, well-ventilated bearers and joists on appropriate footings, allow for drainage fall, and finish with tightly spaced boards and crisp perimeter edges.',
    image: IMAGES.heroDeck,
    imageAlt: 'Illustrative spotted gum hardwood deck extending from a black steel and glass facade',
    illustrativePhoto: true,
    scopes: [
      'Ground-level and elevated hardwood timber decks',
      'Composite decking installed to manufacturer span tables',
      'Concealed fastener systems and mitered picture-frame borders',
      'Integrated timber steps, bench seating, and planter boxes',
      'Subframe repairs and weathered board replacement',
    ],
    materials: ['Spotted Gum', 'Blackbutt', 'Merbau', 'Treated Pine H3/H4 subframes', 'Composite decking'],
    timelineNote: 'On-site inspection confirms drainage heights, slab clearances, and footing scope.',
    featuredOnHome: true,
  },
  {
    id: 'pergolas',
    number: '08',
    title: 'Pergolas',
    group: 'Outdoor Structures',
    summary: 'Custom timber pergolas, alfresco roof frames, batten shade screens, and outdoor entertaining structures.',
    description:
      'Engineered for sun control and natural airflow, our pergolas tie seamlessly into your home roofline or stand independently to turn yards into usable year-round entertaining zones.',
    image: IMAGES.pergola,
    imageAlt: 'Illustrative hardwood batten pergola pavilion beside matte black residence',
    illustrativePhoto: true,
    scopes: [
      'Freestanding and attached hardwood or treated pine pergolas',
      'Insulated panel and polycarbonate alfresco roofing frames',
      'Horizontal and vertical timber privacy screens',
      'Outdoor kitchen framing and pool equipment enclosures',
      'Timber carports and breezeway canopies',
    ],
    materials: ['Kiln-dried hardwood posts', 'Painted laminated beams', 'Stainless stirrups', 'Weather-rated fixings'],
    timelineNote: 'Council/permit requirements are checked with you during initial site scoping.',
    featuredOnHome: true,
  },
  {
    id: 'house-renovations',
    number: '09',
    title: 'House Renovations',
    group: 'Renovations & Extensions',
    summary: 'Coordinated interior and exterior home renovations with clean site staging and reliable timelines.',
    description:
      'Whether refreshing living zones or reconfiguring a whole floorplan, we manage carpentry packages and coordinate licensed partner trades to keep your renovation structured, transparent, and tidy.',
    image: IMAGES.galleryAfter,
    imageAlt: 'Illustrative completed residential interior renovation with oak floors and slat wall',
    illustrativePhoto: true,
    scopes: [
      'Whole-home layout reconfigurations and internal strip-out',
      'Open-plan living openings with engineered beam installs',
      'Staged occupied renovations with daily pack-downs',
      'Window and door upgrades with full trim rectification',
      'Coordinated project management across finishing trades',
    ],
    materials: ['Structural & finishing timbers to architectural drawings', 'Engineered bracing systems'],
    timelineNote: 'Staged schedule provided with your formal written quotation.',
    featuredOnHome: true,
  },
  {
    id: 'extensions',
    number: '10',
    title: 'Extensions',
    group: 'Renovations & Extensions',
    summary: 'Rear additions, room expansions, studio builds, and structural tie-ins to existing rooflines.',
    description:
      'Expanding your home takes careful alignment between old and new structures. We execute subfloors, framing, roof tie-ins, cladding, and lockup packages accurately to your approved engineering drawings.',
    scopes: [
      'Rear living and bedroom extensions',
      'Second-storey and loft framing packages',
      'Seamless roofline tie-ins and flashing prep',
      'Detached backyard studios and home offices',
      'Full lockup-to-fix carpentry scopes',
    ],
    materials: ['MGP10/12 pine', 'Engineered LVL & steel connections', 'Specified facade claddings'],
    timelineNote: 'Requires approved architectural and engineering drawings before build commencement.',
  },
  {
    id: 'bathroom-renovations',
    number: '11',
    title: 'Bathroom Renovations',
    group: 'Renovations & Extensions',
    summary: 'Bathroom framing, shower niches, vanity backing, wet-area prep, and coordinated licensed trade delivery.',
    description:
      'From initial strip-out and framing adjustments to shower niches, wall bracing for floating vanities, and final hardware fit-off, we deliver structured bathroom renovations with licensed plumbing and electrical partners.',
    image: IMAGES.bathroom,
    imageAlt: 'Illustrative contemporary bathroom renovation with floating timber vanity and matte black fixtures',
    illustrativePhoto: true,
    scopes: [
      'Bathroom strip-out and substrate inspection',
      'Wall straightening, recessed shower niches, and bath hobs',
      'Solid backing framing for floating vanities and mirrors',
      'Cavity door conversions and moisture-resistant trim',
      'Final accessory and hardware fit-off',
    ],
    materials: ['Moisture-resistant lining prep', 'H2/MGP10 framing', 'Solid vanity backing timbers'],
    timelineNote: 'Coordinated closely with waterproofing, tiling, plumbing, and electrical stages.',
    licensedTradeNotice:
      'Waterproofing certification, plumbing, and electrical works are performed by appropriately licensed independent subcontractors.',
  },
  {
    id: 'kitchen-renovations',
    number: '12',
    title: 'Kitchen Renovations',
    group: 'Renovations & Extensions',
    summary: 'Kitchen structural prep, bulkhead framing, pantry fit-outs, wall openings, and finishing carpentry.',
    description:
      'Preparing a room cleanly makes cabinetry installation seamless. We handle layout demolition, plumb stud straightening, island framing, butler’s pantry trim, and coordinated rough-in scheduling.',
    image: IMAGES.kitchen,
    imageAlt: 'Illustrative modern Australian kitchen renovation with oak cabinetry and white stone benchtop',
    illustrativePhoto: true,
    scopes: [
      'Old kitchen strip-out and wall layout alterations',
      'Plumb and straight wall preparation for flat cabinetry installs',
      'Overhead bulkhead and rangehood framing',
      'Walk-in and butler’s pantry framing and shelving',
      'Skirting, architraves, and flooring threshold transitions',
    ],
    materials: ['MGP10 framing', 'Architectural trim profiles', 'Specified flooring transitions'],
    timelineNote: 'Scheduled around cabinetry manufacture lead times and benchtop templating.',
    licensedTradeNotice:
      'Gas fitting, plumbing, and electrical appliance connections are carried out by appropriately licensed independent subcontractors.',
  },
  {
    id: 'wardrobes',
    number: '13',
    title: 'Wardrobes',
    group: 'Interior Finishes',
    summary: 'Built-in and walk-in wardrobe framing, internal shelving, drawers, hanging rails, and doors.',
    description:
      'Maximise bedroom and storage spaces with tailored wardrobe carcasses, straight framed openings, hanging rails, shoe shelving, and flush sliding or hinged doors.',
    scopes: [
      'Built-in robe wall framing and bulkhead closures',
      'Walk-in wardrobe shelving, towers, and hanging layouts',
      'Linen cupboards and hallway storage fit-outs',
      'Sliding and hinged robe door installation',
      'Trim, cornice-line scribing, and hardware alignment',
    ],
    materials: ['Melamine shelving systems', 'Primed timber framing', 'Quality tracks and hinges'],
    timelineNote: 'On-site laser measurement ensures wall-to-wall square fit.',
  },
  {
    id: 'sliding-doors',
    number: '14',
    title: 'Sliding Doors',
    group: 'Interior Finishes',
    summary: 'Cavity sliders, barn doors, wardrobe sliders, and exterior stacking/sliding door opening framing.',
    description:
      'Smooth sliding doors require dead-level tracks and plumb jambs. We frame openings accurately, fit recessed cavity units cleanly, and tune rollers for effortless daily operation.',
    scopes: [
      'Internal cavity sliding door unit installation and finishing',
      'Exposed timber track and barn door mounting with backing',
      'Robe sliding door tracks and soft-close adjustments',
      'Exterior sliding and stacking door structural opening framing',
      'Roller, latch, and flush-pull hardware upgrades',
    ],
    materials: ['Cavity slider frames', 'Solid-core & glazed doors', 'Heavy-duty soft-close tracks'],
    timelineNote: 'Cavity units are installed at framing/internal lockup; doors hung at fixing.',
  },
  {
    id: 'flooring',
    number: '15',
    title: 'Flooring',
    group: 'Interior Finishes',
    summary: 'Engineered timber, laminate, hybrid, and hardwood strip flooring prep, laying, and scotia/skirting finish.',
    description:
      'A quiet, flat floor starts with proper subfloor preparation. We check flatness, install moisture barriers and acoustic underlays, lay boards with staggered clean lines, and finish tight perimeter trims.',
    scopes: [
      'Subfloor levelling check and acoustic underlay installation',
      'Engineered timber, hybrid, and laminate floating floors',
      'Glue-down timber flooring and stair nosings',
      'Square-edge skirting re-installation or matching scotia trim',
      'Door undercutting and metal threshold transitions',
    ],
    materials: ['Engineered Oak', 'Hybrid SPC planks', 'Laminate boards', 'Acoustic underlays'],
    timelineNote: 'Allow timber acclimatisation time on site as per manufacturer specification.',
  },
  {
    id: 'painting-plastering',
    number: '16',
    title: 'Painting & Plastering',
    group: 'Interior Finishes',
    summary: 'Patching, plasterboard lining, square-set corners, interior/exterior painting, and trim finishing.',
    description:
      'Keep your renovation clean between carpentry stages with coordinated plastering and painting finishes — from wall patching and ceiling lining to crisp satin enamel doors, skirtings, and exterior weatherboard coatings.',
    scopes: [
      'Plasterboard hanging, patching, and renovation repairs',
      'Square-set junctions, cornice installs, and sanding prep',
      'Interior wall, ceiling, door, and skirting painting',
      'Exterior cladding, fascia, eave, and timber priming/painting',
      'Final touch-ups prior to handover',
    ],
    materials: ['Low-VOC interior acrylics', 'Exterior UV-resistant coatings', 'Enamel trim paints'],
    timelineNote: 'Sequenced directly after fixing carpentry and prior to flooring/fit-off.',
  },
  {
    id: 'electrical-coordinated',
    number: '17',
    title: 'Electrical (Licensed Subcontractor)',
    group: 'Coordinated Licensed Trades',
    summary: 'Renovation electrical rough-in, lighting, and fit-off arranged through appropriately licensed subcontractors.',
    description:
      'Dynamite Carpentry PTY Ltd coordinates electrical timing seamlessly alongside our framing, internal lockup, and renovation schedule so you do not have to juggle multiple separate trades.',
    scopes: [
      'Rough-in coordination for lighting, power points, and switches',
      'Kitchen, bathroom, and alfresco electrical scheduling',
      'Ceiling fan, downlight, and outdoor pergola lighting prep',
      'Switchboard and safety compliance managed by licensed contractor',
    ],
    materials: ['Supplied and certified by the licensed electrical subcontractor'],
    timelineNote: 'Rough-in occurs post-frame/lockup; fit-off follows painting.',
    licensedTradeNotice:
      'All electrical work is performed and certified exclusively by appropriately licensed independent electrical subcontractors — never directly by Dynamite Carpentry PTY Ltd.',
  },
  {
    id: 'plumbing-coordinated',
    number: '18',
    title: 'Plumbing (Licensed Subcontractor)',
    group: 'Coordinated Licensed Trades',
    summary: 'Bathroom, kitchen, and renovation plumbing arranged through appropriately licensed subcontractors.',
    description:
      'During house, kitchen, and bathroom renovations or extensions, we align framing, wall niches, and access points with appropriately licensed plumbing subcontractors for clean rough-in and fit-off.',
    scopes: [
      'Bathroom and kitchen rough-in coordination',
      'Hot/cold mixer positioning inside framed niches and vanities',
      'Stormwater, gutter, and drainage scheduling around decks/extensions',
      'Compliance certification managed by licensed contractor',
    ],
    materials: ['Supplied and certified by the licensed plumbing subcontractor'],
    timelineNote: 'Rough-in precedes lining/waterproofing; fit-off follows tiling/cabinetry.',
    licensedTradeNotice:
      'All plumbing, drainage, and gas work is performed and certified exclusively by appropriately licensed independent plumbing subcontractors — never directly by Dynamite Carpentry PTY Ltd.',
  },
];

export function getServiceById(id?: string): ServiceDetail | undefined {
  if (!id) return undefined;
  return SERVICES.find((s) => s.id === id);
}

export interface ProjectReference {
  id: string;
  title: string;
  category: 'Decking' | 'Framing' | 'Pergolas' | 'Joinery' | 'Cladding' | 'Renovations';
  scopeLabel: string;
  summary: string;
  serviceLink: ServiceOption;
  serviceSlug: string;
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
    scopeLabel: 'Illustrative Reference · Decking',
    summary:
      'Wide-format spotted gum platform wrapping a contemporary glass-and-steel elevation with mitered picture-frame border boards and integrated low-rise entry steps.',
    serviceLink: 'Decking',
    serviceSlug: 'decking',
    image: IMAGES.heroDeck,
    imageAlt: 'Illustrative spotted gum hardwood deck meeting glass sliding doors',
    deliverables: [
      'Levelled H4/H3 timber subframe with drainage clearance',
      'Spotted gum boards with clean shadow spacing',
      'Mitered perimeter fascia and box steps',
      'Threshold flush-finish aligned to sliding glass frames',
    ],
    materialSpec: 'Spotted Gum · Concealed fasteners · Treated pine subframe',
    note: 'Illustrative stock visual showing typical specification standard — not represented as a completed Dynamite Carpentry project.',
  },
  {
    id: 'engineered-lvl-roof-frame',
    title: 'Residential Wall & Engineered Roof Framing',
    category: 'Framing',
    scopeLabel: 'Illustrative Reference · Carpentry',
    summary:
      'Full timber wall set-out paired with deep engineered LVL ridge and rafter beams, braced to architectural window openings for clean downstream glazing installation.',
    serviceLink: 'Carpentry',
    serviceSlug: 'carpentry',
    image: IMAGES.framing,
    imageAlt: 'Illustrative timber stud wall framing and engineered LVL roof beams',
    deliverables: [
      'Plumb and braced stud framing set to plan dimensions',
      'LVL beam installation with specified tie-down hardware',
      'Accurate door and glazing rough openings',
      'Pre-handover straightness check across lining planes',
    ],
    materialSpec: 'MGP10/12 Pine · Engineered LVL · Structural bracing',
    note: 'Illustrative stock visual showing typical specification standard — not represented as a completed Dynamite Carpentry project.',
  },
  {
    id: 'hardwood-batten-pergola',
    title: 'Hardwood Batten Pergola & Pavilion',
    category: 'Pergolas',
    scopeLabel: 'Illustrative Reference · Pergolas',
    summary:
      'Freestanding outdoor timber pavilion with precision-spaced ceiling battens and matching vertical privacy screens, framed cleanly beside matte black standing-seam fascia.',
    serviceLink: 'Pergolas',
    serviceSlug: 'pergolas',
    image: IMAGES.pergola,
    imageAlt: 'Illustrative hardwood pergola pavilion with spaced timber battens',
    deliverables: [
      'Heavy-section hardwood posts anchored on steel stirrups',
      'Modular overhead batten framing for filtered daylight',
      'Matching vertical privacy screen along boundary side',
      'Consistent shadow lines aligned to adjacent residence fascia',
    ],
    materialSpec: 'Hardwood posts & battens · Galvanised & black steel brackets',
    note: 'Illustrative stock visual showing typical specification standard — not represented as a completed Dynamite Carpentry project.',
  },
  {
    id: 'tasmanian-oak-slat-wall',
    title: 'Tasmanian Oak Slatted Feature Wall & Trim',
    category: 'Joinery',
    scopeLabel: 'Illustrative Reference · Fixing',
    summary:
      'Full-height acoustic-backed Tasmanian oak vertical batten installation running floor to ceiling with crisp shadow-gap junctions against plasterboard and matte black glazing.',
    serviceLink: 'Fixing',
    serviceSlug: 'fixing',
    image: IMAGES.joinery,
    imageAlt: 'Illustrative Tasmanian oak slatted timber feature wall in minimalist corridor',
    deliverables: [
      'Laser-plumbed vertical timber battens on dark acoustic substrate',
      'Flush top and bottom junctions with zero visible pinning',
      'Consistent reveal alignment around adjacent door frame',
      'Low-sheen clear protective timber oil finish preparation',
    ],
    materialSpec: 'Tasmanian Oak battens · Dark backing · Concealed fixing',
    note: 'Illustrative stock visual showing typical specification standard — not represented as a completed Dynamite Carpentry project.',
  },
  {
    id: 'vertical-shiplap-facade',
    title: 'Vertical Shiplap Cladding & Soffit Junction',
    category: 'Cladding',
    scopeLabel: 'Illustrative Reference · Cladding',
    summary:
      'Exterior vertical hardwood shiplap cladding meeting matte black metal fascia and crisp white eave lining with flashed shadow gaps and clean mitered exterior corners.',
    serviceLink: 'Cladding',
    serviceSlug: 'cladding',
    image: IMAGES.cladding,
    imageAlt: 'Illustrative vertical shiplap timber cladding meeting black metal fascia',
    deliverables: [
      'Drained and ventilated cavity battens over breather sarking',
      'Vertical shiplap installation with expansion allowances',
      'Clean soffit lining and fascia junction flashing',
      'Exterior-grade stainless fastening schedule',
    ],
    materialSpec: 'Hardwood shiplap · Breather wrap · 316 stainless fixings',
    note: 'Illustrative stock visual showing typical specification standard — not represented as a completed Dynamite Carpentry project.',
  },
  {
    id: 'contemporary-kitchen-renovation',
    title: 'Oak & Stone Kitchen Renovation Scope',
    category: 'Renovations',
    scopeLabel: 'Illustrative Reference · Kitchen Renovations',
    summary:
      'Open-plan kitchen renovation demonstrating flush framing, crisp plaster prep, bulkhead lines, and coordinated plumbing/electrical rough-in readiness.',
    serviceLink: 'Kitchen Renovations',
    serviceSlug: 'kitchen-renovations',
    image: IMAGES.kitchen,
    imageAlt: 'Illustrative contemporary oak kitchen renovation with white stone benchtop',
    deliverables: [
      'Strip-out and wall layout realignment',
      'Laser-checked plumb wall prep for joinery',
      'Coordinated licensed plumbing and electrical scheduling',
      'Skirting, doorway, and floor transition finishing',
    ],
    materialSpec: 'Tasmanian oak finish · Engineered stone · Matte black fittings',
    note: 'Illustrative stock visual showing typical specification standard — not represented as a completed Dynamite Carpentry project.',
  },
  {
    id: 'minimal-bathroom-renovation',
    title: 'Timber Vanity Bathroom Renovation Scope',
    category: 'Renovations',
    scopeLabel: 'Illustrative Reference · Bathroom Renovations',
    summary:
      'Contemporary wet-area renovation combining framed recessed shower niches, heavy-duty vanity backing, and licensed waterproofing, tiling, and plumbing sequencing.',
    serviceLink: 'Bathroom Renovations',
    serviceSlug: 'bathroom-renovations',
    image: IMAGES.bathroom,
    imageAlt: 'Illustrative contemporary bathroom renovation with floating timber vanity',
    deliverables: [
      'Internal framing, shower niche, and vanity wall blocking',
      'Licensed subcontractor coordination for waterproofing & plumbing',
      'Moisture-resistant trim and cavity door integration',
      'Final towel rail and hardware fit-off',
    ],
    materialSpec: 'Porcelain tiles · Floating timber vanity · Matte black fixtures',
    note: 'Illustrative stock visual showing typical specification standard — not represented as a completed Dynamite Carpentry project.',
  },
];

export interface BeforeAfterComparison {
  id: string;
  title: string;
  category: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImage: string;
  afterImage: string;
  beforeAlt: string;
  afterAlt: string;
  caption: string;
  serviceSlug: string;
}

export const BEFORE_AFTER_COMPARISONS: BeforeAfterComparison[] = [
  {
    id: 'internal-framing-to-finish',
    title: 'From Internal Lockup Framing to Completed Living Space',
    category: 'Renovations & Fixing',
    beforeLabel: 'Framing Stage (Illustrative)',
    afterLabel: 'Finished Interior (Illustrative)',
    beforeImage: IMAGES.galleryBefore,
    afterImage: IMAGES.galleryAfter,
    beforeAlt: 'Illustrative residential room at exposed timber wall framing stage',
    afterAlt: 'Illustrative completed living interior with oak flooring, black framed door, and slat wall',
    caption:
      'Illustrative visual comparison demonstrating the transformation from structural lockup framing through plastering, flooring, doors, skirtings, and feature batten installation. Not a completed Dynamite Carpentry project photo.',
    serviceSlug: 'house-renovations',
  },
];

export const PROCESS_STEPS_12 = [
  { number: '01', phase: 'Discovery', title: 'Customer Enquiry', description: 'Submit your project details online, by phone (0490 076 650), or via WhatsApp with your suburb and rough scope.' },
  { number: '02', phase: 'Discovery', title: 'Initial Review', description: 'We review drawings, photos, service category, timeframe, and identify whether licensed partner trades are needed.' },
  { number: '03', phase: 'Discovery', title: 'Site Inspection', description: 'On-site measure in Werribee or across Victoria to confirm access, substrates, structural lines, and council requirements.' },
  { number: '04', phase: 'Pre-Build', title: 'Written Quotation', description: 'Detailed line-item quote covering labour, materials, subcontractor allowances, GST, exclusions, and payment schedule.' },
  { number: '05', phase: 'Pre-Build', title: 'Customer Approval', description: 'Client reviews and approves the written quotation and scope before materials are ordered or dates locked in.' },
  { number: '06', phase: 'Pre-Build', title: 'Project Creation', description: 'Approved quote converts directly into a tracked project record inside Dynamite Workspace with milestones and budget.' },
  { number: '07', phase: 'Execution', title: 'Team Assignment', description: 'Assigned carpenters, supervisors, and any licensed subcontractors receive instructions, drawings, and schedules.' },
  { number: '08', phase: 'Execution', title: 'Work in Progress', description: 'On-site carpentry progresses with daily logs, progress photos, material tracking, and tidy end-of-day pack-downs.' },
  { number: '09', phase: 'Handover', title: 'Quality Check', description: 'Structured inspection of plumb lines, door reveals, fasteners, finishes, and any coordinated licensed trade sign-offs.' },
  { number: '10', phase: 'Handover', title: 'Completion & Handover', description: 'Walkthrough with the homeowner or builder, clearing all waste/tools, and sharing care instructions.' },
  { number: '11', phase: 'Finance', title: 'Tax Invoice Issued', description: 'Final GST-compliant invoice generated directly from approved project value and recorded variations.' },
  { number: '12', phase: 'Finance', title: 'Payment Tracking', description: 'Payments recorded transparently against the invoice until balance is $0.00 and project is formally closed.' },
] as const;

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Enquiry & Site Inspection',
    description:
      'Share your drawings, photos, dimensions, or scope notes via our quote form, phone (0490 076 650), or WhatsApp. We review and inspect on site where required.',
  },
  {
    number: '02',
    title: 'Written Quote & Approval',
    description:
      'Receive a clear written breakdown covering carpentry labour, materials, GST, subcontractor allowances, and exclusions prior to approval.',
  },
  {
    number: '03',
    title: 'Scheduled Build Execution',
    description:
      'Your project is tracked through Dynamite Workspace with team assignment, daily progress reports, site photos, and clean end-of-day pack-downs.',
  },
  {
    number: '04',
    title: 'Quality Check & Handover',
    description:
      'We inspect every join, door reveal, and fastener with you before issuing final invoicing and care notes for natural timbers.',
  },
] as const;

export const FAQS = [
  {
    question: 'Do you handle electrical and plumbing work directly?',
    answer:
      'No. Electrical and plumbing are regulated specialist trades. Where your renovation, kitchen, bathroom, or extension requires them, we coordinate appropriately licensed independent subcontractors and schedule their rough-in and fit-off around our carpentry.',
  },
  {
    question: 'What details help you prepare an accurate quote?',
    answer:
      'Include your suburb, the service type, approximate dimensions or architectural drawings if available, preferred timber species, and site access details. Photos sent via WhatsApp to 0490 076 650 after submitting the form also speed up review.',
  },
  {
    question: 'Do you supply materials as well as labour?',
    answer:
      'Yes, we quote either supply-and-install (timber, hardware, fasteners, fixings) or labour-only for builders and owner-builders supplying their own materials.',
  },
  {
    question: 'Which areas do you service?',
    answer:
      'Based at 55 Rubus Walk, Werribee, VIC, we service Werribee, Melbourne West, and Greater Victoria. Contact us with your suburb to confirm scheduling availability.',
  },
  {
    question: 'Are the photographs on this website completed company projects?',
    answer:
      'Any illustrative stock visuals currently displayed are explicitly labelled as illustrative examples showing typical architectural finishes and carpentry scopes. Authentic site photos uploaded by Dynamite Carpentry PTY Ltd are clearly distinguished when published.',
  },
] as const;
