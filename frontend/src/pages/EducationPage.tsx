import React, { useState } from 'react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  BookOpen,
  Sparkles,
  Sun,
  Moon,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Info,
  Droplet,
  Layers,
  ArrowRight,
  X,
  Stethoscope,
  HeartHandshake,
  LucideIcon,
  HelpCircle,
  Smile,
  ShieldAlert,
} from 'lucide-react';

// --- DATA TYPES ---
export interface SkinConcern {
  id: string;
  name: string;
  subtitle: string;
  tag: string;
  tone: 'lavender' | 'sage';
  icon: LucideIcon;
  shortDescription: string;
  characteristics: string[];
  helpfulIngredients: string[];
  productTypes: string[];
  precautions: string;
  detailedClinicalOverview: string;
  routinePlacement: string;
  expectedTimeline: string;
  clinicalCaveat: string;
}

export interface IngredientDetail {
  id: string;
  name: string;
  category: string;
  tagline: string;
  tone: 'lavender' | 'sage';
  whatItDoes: string;
  concernsHelped: string[];
  howToUse: string;
  precautions: string;
}

// --- DATA DEFINITIONS ---

const SKIN_CONCERNS: SkinConcern[] = [
  {
    id: 'dark-spots',
    name: 'Dark Spots & Hyperpigmentation',
    subtitle: 'Post-inflammatory marks, melasma & sun spots',
    tag: 'Pigmentation Concern',
    tone: 'lavender',
    icon: Sun,
    shortDescription:
      'Flat patches of excess melanin resulting from past inflammation (PIH), hormonal fluctuations, or cumulative ultraviolet exposure.',
    characteristics: [
      'Flat surface (no textural indentation or bump)',
      'Range from light tan to dark brown/purple',
      'Darken noticeably when exposed to sunlight',
    ],
    helpfulIngredients: ['Azelaic Acid', 'Niacinamide', 'Vitamin C', 'Alpha Arbutin'],
    productTypes: ['Targeted Brightening Serums', 'Daily Broad-Spectrum SPF 30+ Sunscreens', 'Gentle Exfoliating Toners'],
    precautions: 'UV rays directly trigger melanin production. Without daily broad-spectrum sunscreen, dark marks will persist and darken.',
    detailedClinicalOverview:
      'Post-Inflammatory Hyperpigmentation (PIH) occurs when melanocytes overproduce melanin in response to epidermal injury or inflammatory breakouts. Unlike true scars, dark marks are flat discolorations in the skin layers that gradually fade over several months with photoprotection and pigment-modulating actives.',
    routinePlacement:
      'Apply antioxidant serums (Vitamin C, Niacinamide) in the morning under broad-spectrum SPF 30+. Azelaic acid can be used in either morning or evening routines.',
    expectedTimeline: 'Noticeable lightening typically takes 8 to 16 weeks of consistent daily photoprotection and gentle active use.',
    clinicalCaveat: 'Differentiate flat dark marks from textured scars. Sunscreen is non-negotiable for hyperpigmentation.',
  },
  {
    id: 'acne',
    name: 'Acne Vulgaris',
    subtitle: 'Multifactorial follicular breakouts & inflammation',
    tag: 'Inflammatory / Comedonal',
    tone: 'sage',
    icon: Sparkles,
    shortDescription:
      'A common condition occurring when pilosebaceous follicles become occluded by excess sebum and dead skin cells, fostering Cutibacterium acnes proliferation.',
    characteristics: [
      'Combination of comedones, papules, and occasional pustules',
      'Commonly localized on forehead, chin, nose, and cheeks',
      'Varies from mild congestion to moderate inflammatory bumps',
    ],
    helpfulIngredients: ['Benzoyl Peroxide', 'Adapalene (Retinoid)', 'Azelaic Acid', 'Salicylic Acid'],
    productTypes: ['Leave-on Acne Treatment Gels', 'Non-Stripping Foaming Cleansers', 'Oil-Free Non-Comedogenic Moisturisers'],
    precautions: 'Aggressive scrubbing damages the moisture barrier and worsens inflammation. Always introduce strong treatments gradually.',
    detailedClinicalOverview:
      'Acne involves four primary mechanisms: follicular hyperkeratinization (sticky skin cells clogging pores), excess androgen-mediated sebum excretion, bacterial colonization by C. acnes, and local immunological inflammation. Effective management focuses on normalizing shedding and calming bacterial inflammation.',
    routinePlacement:
      'Cleanse gently twice daily. Use a targeted leave-on gel (such as Benzoyl Peroxide in the morning or Adapalene at night), followed by a soothing moisturiser.',
    expectedTimeline: 'Acne treatments require 6 to 12 weeks of continuous use to assess efficacy as new microcomedones are prevented.',
    clinicalCaveat: 'For widespread, deep, or painful nodules, consult a qualified dermatologist for prescription guidance.',
  },
  {
    id: 'blackheads',
    name: 'Blackheads (Open Comedones)',
    subtitle: 'Widened pores with oxidized surface keratin',
    tag: 'Non-Inflammatory',
    tone: 'lavender',
    icon: Droplet,
    shortDescription:
      'Pores clogged with a mixture of sebum and desquamated keratinocytes. The dark appearance is caused by melanin oxidizing upon contact with atmospheric oxygen, not dirt.',
    characteristics: [
      'Open follicular orifice with dark central plug',
      'Non-inflammatory (no surrounding redness or swelling)',
      'Most concentrated on central T-zone (nose, chin, inner cheeks)',
    ],
    helpfulIngredients: ['Salicylic Acid (BHA)', 'Adapalene', 'Niacinamide'],
    productTypes: ['0.5%–2% Salicylic Acid Toners', 'BHA Cleansers', 'Lightweight Gel Moisturisers'],
    precautions: 'Avoid aggressive pore extraction strips; they can tear delicate capillaries and cause rebound inflammation.',
    detailedClinicalOverview:
      'Open comedones develop when the follicular canal widens. Because the pore remains open to the air, melanin and lipids oxidize, creating the characteristic dark color. Salicylic acid, being lipophilic (oil-soluble), penetrates deep into the sebaceous pore to dissolve the follicular plug.',
    routinePlacement:
      'Incorporate a leave-on 1%–2% BHA liquid or gel 2 to 3 evenings per week after gentle cleansing, followed by a light moisturiser.',
    expectedTimeline: 'Pores appear clearer within 4 to 8 weeks with regular chemical exfoliation.',
    clinicalCaveat: 'Distinguish true blackheads from normal sebaceous filaments, which are natural pore structures that line the follicular canal.',
  },
  {
    id: 'pimples',
    name: 'Inflammatory Pimples (Papules & Pustules)',
    subtitle: 'Tender, erythematous bumps with immune response',
    tag: 'Inflammatory Flare',
    tone: 'sage',
    icon: AlertCircle,
    shortDescription:
      'Raised, tender red bumps (papules) or bumps containing visible white/yellow exudate (pustules) triggered when blocked pore walls rupture under pressure.',
    characteristics: [
      'Surrounding ring of erythema (redness)',
      'Tender or mildly sore to the touch',
      'May form a superficial pustular head',
    ],
    helpfulIngredients: ['Benzoyl Peroxide', 'Adapalene', 'Hydrocolloid Patches', 'Azelaic Acid'],
    productTypes: ['Targeted 2.5%–5% Benzoyl Peroxide Gels', 'Hydrocolloid Blemish Dots', 'Gentle Soothing Washes'],
    precautions: 'Do not squeeze or pop pimples! Squeezing forces bacteria deeper into dermal tissue, prolonging healing and dramatically increasing scar risk.',
    detailedClinicalOverview:
      'When pressure inside a blocked follicle causes the follicular epithelium to rupture, bacteria and fatty acids spill into surrounding dermis. Neutrophils rush to the site, creating acute inflammation and visible redness. Benzoyl peroxide releases free radicals that rapidly eradicate C. acnes without bacterial resistance.',
    routinePlacement:
      'Apply a thin spot layer of 2.5% Benzoyl Peroxide in the morning after cleansing. At night, protect the area with a hydrocolloid patch to prevent touching.',
    expectedTimeline: 'Individual inflammatory bumps typically calm over 4 to 10 days; preventing new flares requires ongoing maintenance.',
    clinicalCaveat: 'Never pick or squeeze. Squeezing is the primary trigger converting a simple pimple into an atrophic indented scar.',
  },
  {
    id: 'acne-scars',
    name: 'Acne Scars vs. Dark Marks',
    subtitle: 'Understanding textural indentation vs. surface discoloration',
    tag: 'Textural & Structural',
    tone: 'lavender',
    icon: Layers,
    shortDescription:
      'True acne scars involve permanent dermal collagen loss (indented/atrophic) or excessive fibrous tissue (raised). They are fundamentally distinct from flat post-acne dark marks.',
    characteristics: [
      'Atrophic scars: Indented depressions (ice-pick, boxcar, or rolling)',
      'Hypertrophic scars: Raised, firm fibrous tissue',
      'Flat marks (PIH/PIE): Smooth skin with temporary red or brown color',
    ],
    helpfulIngredients: ['Adapalene / Retinoids', 'Broad-Spectrum SPF 30+', 'Professional Dermatologist Treatments'],
    productTypes: ['Over-The-Counter Retinoid Creams', 'Daily Sunscreens', 'In-Office Dermatologist Procedures'],
    precautions: 'Over-the-counter creams have minimal impact on deep indented scars. Professional in-clinic procedures are required for significant textural revision.',
    detailedClinicalOverview:
      'True atrophic scarring occurs when severe inflammation degrades subcutaneous tissue and deep collagen fibers, resulting in tethered depressions. In contrast, flat red (erythema) or brown (hyperpigmentation) spots are temporary surface pigment changes that respond well to topical skincare.',
    routinePlacement:
      'Use topical retinoids at night to encourage surface cell turnover and mild collagen synthesis. Apply SPF 30+ daily to prevent dark marks from becoming permanent.',
    expectedTimeline: 'Flat marks fade over 3 to 12 months. True structural indentations require in-office dermatology treatments (microneedling, subcision, lasers).',
    clinicalCaveat: 'Do not spend money on topical serums expecting them to fill deep ice-pick or rolling scars; consult a certified dermatologist for realistic procedural options.',
  },
  {
    id: 'whiteheads',
    name: 'Whiteheads (Closed Comedones)',
    subtitle: 'Small flesh-colored or pale bumps beneath the surface',
    tag: 'Non-Inflammatory',
    tone: 'sage',
    icon: CheckCircle2,
    shortDescription:
      'Pores completely capped by a thin layer of stratum corneum cells, trapping sebum and cellular debris beneath the skin surface without direct air exposure.',
    characteristics: [
      'Small, firm, non-tender bumps with no central pore opening',
      'Flesh-colored or pale cream/white appearance',
      'No active erythema or pain unless inflamed',
    ],
    helpfulIngredients: ['Salicylic Acid (BHA)', 'Adapalene', 'Azelaic Acid'],
    productTypes: ['Gentle Exfoliating Liquids', 'Topical Retinoid Creams', 'Lightweight Emulsions'],
    precautions: 'Do not attempt to scratch or lance closed comedones at home; this invites infection and leads to inflamed pustules.',
    detailedClinicalOverview:
      'Closed comedones form when microscopic pores are covered by a thin keratin lid. Because there is no opening for oxidation, they remain pale or flesh-toned. If left unmanaged, bacterial growth inside can rupture the wall into an inflammatory pimple.',
    routinePlacement:
      'Use a gentle BHA 2 evenings per week. Alternatively, nightly application of a topical retinoid like Adapalene helps normalize cellular shedding.',
    expectedTimeline: 'Closed comedones resolve over 6 to 10 weeks as epidermal turnover brings the trapped core to the surface.',
    clinicalCaveat: 'Avoid heavy occlusive balms or pore-clogging waxes if you are prone to closed comedones.',
  },
];

const INGREDIENTS_LIST: IngredientDetail[] = [
  {
    id: 'niacinamide',
    name: 'Niacinamide (Vitamin B3)',
    category: 'Barrier & Sebum Regulation',
    tagline: 'Multi-benefit calming and sebum-balancing active',
    tone: 'lavender',
    whatItDoes:
      'Supports epidermal ceramide synthesis, reinforces moisture barrier resilience, modulates surface sebum excretion, and soothes blotchy redness.',
    concernsHelped: ['Dark Spots & Hyperpigmentation', 'Enlarged Pores', 'Mild Redness', 'Excess Oiliness'],
    howToUse: 'Well tolerated at 2% to 5% concentrations. Can be applied in both morning and evening routines before moisturiser.',
    precautions: 'Very high concentrations (>10%) offer no clinical advantage and frequently cause transient flushing in sensitive individuals.',
  },
  {
    id: 'salicylic-acid',
    name: 'Salicylic Acid (BHA)',
    category: 'Lipophilic Chemical Exfoliant',
    tagline: 'Oil-soluble acid that penetrates deep into clogged pores',
    tone: 'sage',
    whatItDoes:
      'Dissolves the intercellular bonds holding dead cells together inside sebaceous follicles, clearing blackheads, whiteheads, and surface roughness.',
    concernsHelped: ['Blackheads', 'Whiteheads', 'Surface Congestion', 'Rough Texture'],
    howToUse: 'Commonly formulated at 0.5%–2% in leave-on solutions or cleansers. Begin 2 to 3 times weekly and build tolerance.',
    precautions: 'Do not combine aggressively with strong retinoids or physical facial scrubs to prevent moisture barrier compromise.',
  },
  {
    id: 'benzoyl-peroxide',
    name: 'Benzoyl Peroxide',
    category: 'Targeted Antimicrobial Agent',
    tagline: 'Rapidly reduces acne-causing bacteria without resistance',
    tone: 'lavender',
    whatItDoes:
      'Releases oxygen free radicals directly inside the pore canal, rapidly decreasing Cutibacterium acnes bacterial populations and reducing inflammatory bumps.',
    concernsHelped: ['Inflammatory Pimples', 'Acne Vulgaris', 'Pustules'],
    howToUse: 'Use 2.5% to 5% water-based gel formulas. Apply a thin layer to clean skin in the morning, followed by moisturiser.',
    precautions: 'Will bleach colored towels, pillowcases, and clothing. May cause dryness or peeling initially; start with alternate-day use.',
  },
  {
    id: 'azelaic-acid',
    name: 'Azelaic Acid',
    category: 'Multitasking Dicarboxylic Acid',
    tagline: 'Gentle clarifying active for redness, blemishes & pigment',
    tone: 'sage',
    whatItDoes:
      'Gently normalizes keratin shedding, inhibits tyrosinase to lighten post-inflammatory dark marks, and exerts anti-inflammatory soothing action.',
    concernsHelped: ['Dark Spots & Marks', 'Mild Acne', 'Facial Redness', 'Uneven Tone'],
    howToUse: 'Available at 10% OTC and 15%–20% by prescription. Can be applied once or twice daily after cleansing.',
    precautions: 'Transient mild tingling or itching during the first 1–2 weeks of use is common and typically subsides.',
  },
  {
    id: 'vitamin-c',
    name: 'Vitamin C (L-Ascorbic Acid)',
    category: 'Potent Antioxidant',
    tagline: 'Brightens skin tone and neutralizes environmental free radicals',
    tone: 'lavender',
    whatItDoes:
      'Neutralizes reactive oxygen species (ROS) from UV and pollution, inhibits melanin synthesis enzymes, and supports healthy dermal collagen.',
    concernsHelped: ['Dull Complexion', 'Dark Spots', 'Photo-Protection Boost', 'Uneven Tone'],
    howToUse: 'Best used in morning routines directly after cleansing, immediately preceding moisturiser and broad-spectrum SPF 30+.',
    precautions: 'Pure L-Ascorbic Acid can be sensitizing to reactive skin. Sensitive skin types should consider buffered derivatives (e.g., Sodium Ascorbyl Phosphate).',
  },
  {
    id: 'adapalene',
    name: 'Adapalene / Retinoids',
    category: 'Cellular Turnover Regulator',
    tagline: 'Gold standard topical retinoid for comedones & cellular renewal',
    tone: 'sage',
    whatItDoes:
      'Binds selectively to retinoic acid nuclear receptors (RAR-beta/gamma), accelerating epidermal renewal, clearing microcomedones, and improving skin texture.',
    concernsHelped: ['Acne Vulgaris', 'Blackheads', 'Whiteheads', 'Mild Post-Acne Texture'],
    howToUse: 'Apply a pea-sized amount strictly at night to completely dry skin. Start 2 nights per week, building up as tolerated.',
    precautions:
      'May trigger temporary dryness, flaking, or purging. Strict daily broad-spectrum SPF is required. RETINOIDS MUST BE AVOIDED DURING PREGNANCY unless explicitly directed by a physician.',
  },
  {
    id: 'hyaluronic-acid',
    name: 'Hyaluronic Acid',
    category: 'Essential Humectant',
    tagline: 'Hydrates surface layers and plumps the stratum corneum',
    tone: 'lavender',
    whatItDoes:
      'Attracts and binds up to 1,000 times its molecular weight in water, infusing epidermal cells with moisture and improving elasticity.',
    concernsHelped: ['Dehydration', 'Tight Skin Feeling', 'Fine Surface Crepiness', 'Post-Treatment Dryness'],
    howToUse: 'Apply to slightly damp skin immediately after washing, then seal with an emollient moisturiser.',
    precautions: 'In arid or dry climates, applying to dry skin without a sealing moisturiser can draw water out of deeper layers.',
  },
  {
    id: 'ceramides',
    name: 'Ceramides (NP, AP, EOP)',
    category: 'Barrier Lipid Matrix',
    tagline: 'The structural mortar that keeps moisture in and irritants out',
    tone: 'sage',
    whatItDoes:
      'Constitutes 50% of the natural skin barrier lipid bilayer, repairing barrier breakdown, preventing transepidermal water loss, and soothing irritation.',
    concernsHelped: ['Over-Exfoliated Skin', 'Flaking', 'Stinging Sensation', 'Dryness & Redness'],
    howToUse: 'Essential component of daily morning and evening barrier creams. Ideal when formulating with cholesterol and fatty acids.',
    precautions: 'Universally biocompatible and non-comedogenic; suitable for all skin types including reactive skin.',
  },
];

// --- DECORATIVE EDITORIAL SKINCARE SVGS FOR HERO ---

const SerumDropperBottle: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 90 180" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="serumBody" x1="0" y1="50" x2="90" y2="170" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
        <stop offset="45%" stopColor="#EDE7FF" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#D8CBF8" stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id="serumLiquid" x1="10" y1="85" x2="80" y2="165" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#C4B4F5" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#957DE0" stopOpacity="0.75" />
      </linearGradient>
      <linearGradient id="bulbGrad" x1="30" y1="0" x2="60" y2="35" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F9F7FF" />
        <stop offset="100%" stopColor="#D5C7F5" />
      </linearGradient>
    </defs>
    <ellipse cx="45" cy="172" rx="28" ry="4.5" fill="#7C69C9" fillOpacity="0.12" />
    <path d="M36 34 C36 14, 54 14, 54 34 Z" fill="url(#bulbGrad)" stroke="#B7A4F0" strokeWidth="1.5" />
    <rect x="32" y="34" width="26" height="7" rx="2" fill="#EAE3FA" stroke="#A894E6" strokeWidth="1.2" />
    <rect x="30" y="41" width="30" height="9" rx="2" fill="#D3C3F5" stroke="#9B85DE" strokeWidth="1.2" />
    <rect x="14" y="50" width="62" height="116" rx="16" fill="url(#serumBody)" stroke="#C4B3F2" strokeWidth="1.5" />
    <rect x="18" y="86" width="54" height="74" rx="11" fill="url(#serumLiquid)" />
    <rect x="42" y="50" width="6" height="92" rx="2" fill="#FFFFFF" fillOpacity="0.75" stroke="#BFAEF0" strokeWidth="1" />
    <polygon points="42,142 48,142 46,150 44,150" fill="#FFFFFF" fillOpacity="0.8" stroke="#BFAEF0" strokeWidth="1" />
    <rect x="23" y="98" width="44" height="40" rx="5" fill="#FFFFFF" fillOpacity="0.9" stroke="#E2D9F7" strokeWidth="1" />
    <line x1="30" y1="108" x2="60" y2="108" stroke="#7C69C9" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="33" y1="115" x2="57" y2="115" stroke="#BFAEF0" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="36" y1="122" x2="54" y2="122" stroke="#D3C7F5" strokeWidth="1" strokeLinecap="round" />
    <circle cx="45" cy="129" r="1.8" fill="#7C69C9" fillOpacity="0.6" />
    <path d="M20 62 C20 58 24 56 30 56 L30 156 C24 156 20 152 20 148 Z" fill="#FFFFFF" fillOpacity="0.5" />
    <ellipse cx="66" cy="68" rx="2.5" ry="8" fill="#FFFFFF" fillOpacity="0.4" />
  </svg>
);

const PumpBottle: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 85 190" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="pumpBody" x1="10" y1="60" x2="75" y2="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
        <stop offset="45%" stopColor="#F2F8F0" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#D6E9D0" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id="pumpLiquid" x1="15" y1="95" x2="70" y2="175" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#C6E2BD" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#80B574" stopOpacity="0.75" />
      </linearGradient>
    </defs>
    <ellipse cx="42" cy="182" rx="28" ry="4.5" fill="#4E7A49" fillOpacity="0.12" />
    <path d="M22 24 C22 19 28 17 42 17 C48 17 52 19 52 23 L52 28 C52 30 50 31 46 31 L18 31 C15 31 14 28 16 26 Z" fill="#E4F0DF" stroke="#87B97B" strokeWidth="1.5" />
    <circle cx="16" cy="28" r="1.5" fill="#4E7A49" />
    <rect x="37" y="31" width="10" height="15" fill="#FFFFFF" stroke="#A9C7A1" strokeWidth="1.2" />
    <rect x="30" y="46" width="24" height="11" rx="2" fill="#DDEBD8" stroke="#87B97B" strokeWidth="1.2" />
    <rect x="13" y="57" width="58" height="120" rx="15" fill="url(#pumpBody)" stroke="#A9C7A1" strokeWidth="1.5" />
    <rect x="17" y="90" width="50" height="80" rx="10" fill="url(#pumpLiquid)" />
    <rect x="40" y="57" width="4" height="108" rx="1.5" fill="#FFFFFF" fillOpacity="0.7" stroke="#A9C7A1" strokeWidth="0.8" />
    <rect x="20" y="103" width="44" height="44" rx="5" fill="#FFFFFF" fillOpacity="0.92" stroke="#DDEBD8" strokeWidth="1" />
    <line x1="28" y1="114" x2="56" y2="114" stroke="#4E7A49" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="32" y1="121" x2="52" y2="121" stroke="#87B97B" strokeWidth="1.1" strokeLinecap="round" />
    <line x1="30" y1="128" x2="54" y2="128" stroke="#CBE3C3" strokeWidth="1" strokeLinecap="round" />
    <circle cx="42" cy="136" r="1.8" fill="#4E7A49" fillOpacity="0.6" />
    <path d="M19 68 C19 62 23 60 30 60 L30 166 C23 166 19 162 19 156 Z" fill="#FFFFFF" fillOpacity="0.5" />
  </svg>
);

const MoisturiserJar: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 110 95" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="jarLid" x1="15" y1="18" x2="95" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="50%" stopColor="#F9F5EE" />
        <stop offset="100%" stopColor="#EDE5D7" />
      </linearGradient>
      <linearGradient id="jarBody" x1="10" y1="38" x2="100" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="60%" stopColor="#FDF4F6" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#F9DBE2" stopOpacity="0.85" />
      </linearGradient>
    </defs>
    <ellipse cx="55" cy="87" rx="40" ry="5.5" fill="#876878" fillOpacity="0.1" />
    <rect x="13" y="38" width="84" height="46" rx="13" fill="url(#jarBody)" stroke="#E8BCC8" strokeWidth="1.4" />
    <path d="M23 53 C36 49 48 56 65 51 C76 48 83 51 87 54 L87 72 C87 76 79 80 55 80 C31 80 23 76 23 72 Z" fill="#FFFFFF" fillOpacity="0.95" />
    <path d="M34 57 C45 53 58 59 72 55" stroke="#F5C0CD" strokeWidth="1.2" strokeLinecap="round" />
    <rect x="9" y="20" width="92" height="19" rx="6" fill="url(#jarLid)" stroke="#D6C6B2" strokeWidth="1.4" />
    <line x1="17" y1="24" x2="93" y2="24" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
    <rect x="18" y="36" width="74" height="3" fill="#E8DEC8" />
    <rect x="33" y="57" width="44" height="17" rx="3.5" fill="#FFFFFF" fillOpacity="0.92" stroke="#F4CCD6" strokeWidth="0.9" />
    <line x1="39" y1="64" x2="71" y2="64" stroke="#C86A82" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="43" y1="68" x2="67" y2="68" stroke="#EAA6BA" strokeWidth="0.9" strokeLinecap="round" />
    <path d="M17 45 C17 41 21 39 26 39 L26 76 C21 76 17 73 17 68 Z" fill="#FFFFFF" fillOpacity="0.5" />
  </svg>
);

const GlassEssenceBottle: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 70 165" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="essenceBody" x1="10" y1="50" x2="60" y2="155" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
        <stop offset="60%" stopColor="#FFFDF6" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#EDE5FF" stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id="essenceCap" x1="20" y1="12" x2="50" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8F4EC" />
        <stop offset="100%" stopColor="#D9CFC0" />
      </linearGradient>
    </defs>
    <ellipse cx="35" cy="157" rx="23" ry="4" fill="#5B4B9E" fillOpacity="0.1" />
    <rect x="23" y="14" width="24" height="33" rx="3.5" fill="url(#essenceCap)" stroke="#C8BDAA" strokeWidth="1.4" />
    <line x1="27" y1="18" x2="27" y2="43" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
    <rect x="11" y="47" width="48" height="104" rx="12" fill="url(#essenceBody)" stroke="#CFC4EC" strokeWidth="1.4" />
    <rect x="15" y="74" width="40" height="71" rx="8" fill="#EDE7FF" fillOpacity="0.75" />
    <circle cx="28" cy="95" r="1.8" fill="#FFFFFF" fillOpacity="0.8" />
    <circle cx="37" cy="108" r="2.2" fill="#FFFFFF" fillOpacity="0.8" />
    <circle cx="24" cy="122" r="1.4" fill="#FFFFFF" fillOpacity="0.7" />
    <circle cx="43" cy="130" r="1.8" fill="#FFFFFF" fillOpacity="0.8" />
    <rect x="22" y="82" width="26" height="38" rx="3" fill="#FFFFFF" fillOpacity="0.92" stroke="#E2D9F7" strokeWidth="0.8" />
    <line x1="27" y1="91" x2="43" y2="91" stroke="#7C69C9" strokeWidth="1.3" strokeLinecap="round" />
    <line x1="29" y1="98" x2="41" y2="98" stroke="#A495DE" strokeWidth="1" strokeLinecap="round" />
    <line x1="30" y1="105" x2="40" y2="105" stroke="#C4B7ED" strokeWidth="0.9" strokeLinecap="round" />
    <line x1="15" y1="55" x2="15" y2="144" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
  </svg>
);

const BotanicalSprig: React.FC<{ className?: string; flipped?: boolean; tone?: 'sage' | 'lavender' }> = ({
  className = '',
  flipped = false,
  tone = 'sage',
}) => {
  const strokeColor = tone === 'sage' ? '#7CA774' : '#9683DE';
  const leafFill = tone === 'sage' ? '#E4F0DF' : '#EDE7FF';
  const leafStroke = tone === 'sage' ? '#9DC195' : '#B8A6EE';

  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${flipped ? '-scale-x-100' : ''}`}
      aria-hidden="true"
    >
      <path d="M20 110 C35 85, 45 55, 75 15" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M40 78 C25 72, 22 55, 34 50 C44 55, 44 68, 40 78 Z" fill={leafFill} stroke={leafStroke} strokeWidth="1.2" />
      <path d="M50 62 C62 55, 68 40, 56 34 C46 40, 48 52, 50 62 Z" fill={leafFill} stroke={leafStroke} strokeWidth="1.2" />
      <path d="M60 42 C50 34, 46 18, 60 14 C68 20, 66 32, 60 42 Z" fill={leafFill} stroke={leafStroke} strokeWidth="1.2" />
      <path d="M75 15 C85 6, 88 2, 85 1 C78 4, 73 10, 75 15 Z" fill={leafFill} stroke={leafStroke} strokeWidth="1" />
    </svg>
  );
};

const SparkleStar: React.FC<{ className?: string; color?: string }> = ({ className = '', color = '#7C69C9' }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <path
      d="M12 0 C12 7, 17 12, 24 12 C17 12, 12 17, 12 24 C12 17, 7 12, 0 12 C7 12, 12 7, 12 0 Z"
      fill={color}
    />
  </svg>
);

const DewDropAccent: React.FC<{ className?: string; tone?: 'lavender' | 'sage' | 'pink' }> = ({
  className = '',
  tone = 'lavender',
}) => {
  const fill = tone === 'lavender' ? '#EDE7FF' : tone === 'sage' ? '#E4F0DF' : '#FCEEF2';
  const stroke = tone === 'lavender' ? '#C2B1F0' : tone === 'sage' ? '#A9C7A1' : '#F5BCC9';

  return (
    <svg viewBox="0 0 20 28" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path
        d="M10 2 C10 2, 18 13, 18 19 C18 23.4, 14.4 27, 10 27 C5.6 27, 2 23.4, 2 19 C2 13, 10 2, 10 2 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.2"
      />
      <ellipse cx="7.5" cy="18" rx="2" ry="4" fill="#FFFFFF" fillOpacity="0.75" />
    </svg>
  );
};

export const EducationPage: React.FC = () => {
  const [selectedConcern, setSelectedConcern] = useState<SkinConcern | null>(null);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const navOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="ss min-h-screen pb-24">
      {/* SECTION 1: HERO */}
      <section className="relative max-w-6xl mx-auto px-5 pt-12 pb-20 text-center overflow-hidden">
        {/* Soft Multi-Tonal Skincare Editorial Background Washes */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {/* Pastel Aura Halo - Lavender (Left) */}
          <div className="absolute top-2 left-6 lg:left-14 w-80 h-80 rounded-full bg-gradient-to-br from-[#EDE7FF] via-[#F4EFFF] to-transparent opacity-75 blur-3xl" />
          {/* Pastel Aura Halo - Sage (Right) */}
          <div className="absolute top-4 right-6 lg:right-14 w-80 h-80 rounded-full bg-gradient-to-bl from-[#E4F0DF] via-[#EEF6EB] to-transparent opacity-75 blur-3xl" />
          {/* Subtle Warm Blush / Cream Halo (Center) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[34rem] h-52 rounded-full bg-gradient-to-t from-[#FFF9F5] via-[#FDF5F7] to-transparent opacity-70 blur-2xl" />
          
          {/* Delicate Geometric Arch Frame Accent */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[92%] max-w-4xl h-[92%] rounded-[3rem] border border-[#F2ECFA]/60" />
        </div>

        {/* LEFT DECORATIVE CLUSTER (Editorial Skincare Bottles & Botanicals) */}
        <div className="pointer-events-none select-none absolute top-0 left-0 bottom-0 w-1/4 sm:w-1/3 max-w-[240px] hidden sm:block">
          {/* Upper Left: Serum Dropper Bottle + Botanical Sprig */}
          <div className="absolute top-6 left-3 sm:left-6 lg:left-10 z-0">
            <BotanicalSprig
              tone="lavender"
              className="w-16 sm:w-20 lg:w-24 opacity-70 -rotate-12 absolute -top-4 -left-4"
            />
            <div className="ss-bob relative">
              <SerumDropperBottle className="w-16 sm:w-20 lg:w-24 drop-shadow-[0_12px_24px_rgba(124,105,201,0.18)]" />
              {/* Suspended dewdrop accent */}
              <DewDropAccent
                tone="lavender"
                className="w-3.5 h-5 absolute -right-2 top-14 animate-pulse opacity-85"
              />
            </div>
          </div>

          {/* Lower Left: Moisturiser Pot Jar + Sparkle */}
          <div className="absolute bottom-6 left-2 sm:left-5 lg:left-8 z-0">
            <div className="relative transform -rotate-3 hover:rotate-0 transition-transform">
              <MoisturiserJar className="w-20 sm:w-24 lg:w-28 drop-shadow-[0_10px_20px_rgba(180,140,160,0.16)]" />
              <SparkleStar
                color="#7C69C9"
                className="w-3.5 h-3.5 absolute -top-2 right-3 opacity-75"
              />
            </div>
          </div>
        </div>

        {/* RIGHT DECORATIVE CLUSTER (Editorial Skincare Bottles & Botanicals) */}
        <div className="pointer-events-none select-none absolute top-0 right-0 bottom-0 w-1/4 sm:w-1/3 max-w-[240px] hidden sm:block">
          {/* Upper Right: Pump Bottle + Sage Botanical Sprig */}
          <div className="absolute top-4 right-3 sm:right-6 lg:right-10 z-0">
            <BotanicalSprig
              tone="sage"
              flipped
              className="w-16 sm:w-20 lg:w-24 opacity-70 rotate-12 absolute -top-3 -right-4"
            />
            <div
              className="ss-bob relative"
              style={{ animationDuration: '5.5s', animationDelay: '1.2s' }}
            >
              <PumpBottle className="w-16 sm:w-20 lg:w-24 drop-shadow-[0_12px_24px_rgba(78,122,73,0.18)]" />
              <SparkleStar
                color="#4E7A49"
                className="w-3.5 h-3.5 absolute -left-2 top-10 opacity-70"
              />
            </div>
          </div>

          {/* Lower Right: Glass Essence Bottle + Dewdrop */}
          <div className="absolute bottom-5 right-2 sm:right-6 lg:right-9 z-0">
            <div className="relative transform rotate-3">
              <GlassEssenceBottle className="w-14 sm:w-16 lg:w-20 drop-shadow-[0_10px_20px_rgba(91,75,158,0.15)]" />
              <DewDropAccent
                tone="sage"
                className="w-3 h-4.5 absolute -left-2 top-8 opacity-85"
              />
            </div>
          </div>
        </div>

        {/* Mobile-Only Ambient Sparkle Accents (Non-intrusive) */}
        <div className="pointer-events-none select-none sm:hidden absolute inset-0 -z-10">
          <SparkleStar color="#B7A4F0" className="w-4 h-4 absolute top-10 left-6 opacity-40" />
          <SparkleStar color="#A9C7A1" className="w-3.5 h-3.5 absolute top-14 right-6 opacity-40" />
          <DewDropAccent tone="lavender" className="w-3 h-4 absolute bottom-8 left-8 opacity-40" />
          <DewDropAccent tone="sage" className="w-3 h-4 absolute bottom-12 right-8 opacity-40" />
        </div>

        {/* CENTRAL HERO CONTENT (Strictly Preserved Wording & Badges) */}
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EDE7FF] text-[#6D5BBA] text-xs font-bold mb-5 shadow-xs">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Skin Concern & Care Guide</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-[#2E2A4A] tracking-tight leading-[1.1] max-w-3xl mx-auto">
            Understand Your Skin. <br className="hidden sm:inline" />
            <span className="text-[#7C69C9]">Care for It Better.</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#5A576E] max-w-2xl mx-auto leading-relaxed">
            Learn about common skin concerns, skincare ingredients, and simple routines that support healthy-looking, balanced skin.
          </p>

          {/* Feature Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-[#2E2A4A]">
            <button
              type="button"
              onClick={() => scrollToSection('skin-concerns')}
              className="bg-white/90 backdrop-blur px-4 py-2 rounded-full border border-[#F0ECFA] shadow-xs flex items-center gap-1.5 cursor-pointer hover:border-[#D5C7F5] hover:bg-white hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#7C69C9]/50"
              title="Jump to 6 Common Concerns Explained"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7C69C9]" /> 6 Common Concerns Explained
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('active-ingredients')}
              className="bg-white/90 backdrop-blur px-4 py-2 rounded-full border border-[#F0ECFA] shadow-xs flex items-center gap-1.5 cursor-pointer hover:border-[#C4DFC0] hover:bg-white hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#4E7A49]/50"
              title="Jump to 8 Key Active Ingredients"
            >
              <Droplet className="w-3.5 h-3.5 text-[#4E7A49]" /> 8 Key Active Ingredients
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('skincare-routines')}
              className="bg-white/90 backdrop-blur px-4 py-2 rounded-full border border-[#F0ECFA] shadow-xs flex items-center gap-1.5 cursor-pointer hover:border-[#D5C7F5] hover:bg-white hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#7C69C9]/50"
              title="Jump to Evidence-Based Routines"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#7C69C9]" /> Evidence-Based Routines
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: EXPLORE SKIN CONCERNS */}
      <section id="skin-concerns" className="max-w-6xl mx-auto px-5 py-12 scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block bg-[#EDE7FF] text-[#6D5BBA] rounded-full px-4 py-1.5 text-xs font-bold mb-3">
            Dermatological Literacy
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#2E2A4A] leading-tight">
            Explore Common Skin Concerns
          </h2>
          <p className="mt-3 text-sm text-[#5A576E]">
            Tap on any concern card to open detailed dermatological characteristics, ingredient pairing advice, and routine guidance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SKIN_CONCERNS.map((concern) => {
            const Icon = concern.icon;
            const isLavender = concern.tone === 'lavender';
            return (
              <div
                key={concern.id}
                className="ss-card bg-white rounded-[2rem] p-7 border border-[#F0ECFA] flex flex-col justify-between"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className={`w-12 h-12 rounded-2xl grid place-items-center ${
                        isLavender ? 'bg-[#EDE7FF] text-[#6D5BBA]' : 'bg-[#E4F0DF] text-[#4E7A49]'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                        isLavender ? 'bg-[#EDE7FF] text-[#5B4B9E]' : 'bg-[#E4F0DF] text-[#3F6B3A]'
                      }`}
                    >
                      {concern.tag}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-xl text-[#2E2A4A] mb-1">{concern.name}</h3>
                  <p className="text-xs text-[#7C69C9] font-semibold mb-3">{concern.subtitle}</p>
                  <p className="text-xs text-[#5A576E] leading-relaxed mb-4">{concern.shortDescription}</p>

                  {/* Key Characteristics */}
                  <div className="space-y-1.5 mb-5 pt-3 border-t border-[#F0ECFA]">
                    <div className="text-[11px] font-extrabold text-[#2E2A4A] uppercase tracking-wider">
                      Key Characteristics:
                    </div>
                    {concern.characteristics.slice(0, 2).map((char, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-[#5A576E]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7C69C9] mt-1.5 shrink-0" />
                        <span>{char}</span>
                      </div>
                    ))}
                  </div>

                  {/* Helpful Ingredients */}
                  <div className="space-y-1.5 mb-5">
                    <div className="text-[11px] font-extrabold text-[#2E2A4A] uppercase tracking-wider">
                      Key Ingredients:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {concern.helpfulIngredients.map((ing) => (
                        <span
                          key={ing}
                          className="bg-[#F6F3FF] text-[#5B4B9E] text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#E8E1F8]"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Learn More Action Button */}
                <button
                  onClick={() => setSelectedConcern(concern)}
                  className="w-full mt-2 py-3 rounded-full bg-[#F6F3FF] hover:bg-[#EDE7FF] text-[#5B4B9E] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-[#E8E1F8]"
                >
                  <span>Learn more & see routine</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* MODAL: CONCERN DETAIL VIEW */}
      {selectedConcern && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E2A4A]/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-10 shadow-2xl border border-[#F0ECFA] space-y-6 relative">
            {/* Close Button */}
            <button
              onClick={() => setSelectedConcern(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-[#F6F3FF] text-[#2E2A4A] hover:bg-[#EDE7FF] cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center">
                {React.createElement(selectedConcern.icon, { className: 'w-6 h-6' })}
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7C69C9]">
                  {selectedConcern.tag}
                </span>
                <h3 className="text-2xl font-extrabold text-[#2E2A4A]">{selectedConcern.name}</h3>
              </div>
            </div>

            {/* Clinical Overview */}
            <div className="p-5 rounded-2xl bg-[#F6F3FF] border border-[#E8E1F8] space-y-2">
              <h4 className="font-extrabold text-sm text-[#2E2A4A] flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#7C69C9]" />
                <span>What Happens Physiologically?</span>
              </h4>
              <p className="text-xs sm:text-sm text-[#5A576E] leading-relaxed">
                {selectedConcern.detailedClinicalOverview}
              </p>
            </div>

            {/* Characteristics Checklist */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-sm text-[#2E2A4A]">Common Characteristics:</h4>
              <div className="grid sm:grid-cols-2 gap-2">
                {selectedConcern.characteristics.map((c, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-3 rounded-xl bg-white border border-[#F0ECFA] text-xs text-[#5A576E]">
                    <CheckCircle2 className="w-4 h-4 text-[#4E7A49] shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Routine & Placement */}
            <div className="p-5 rounded-2xl bg-[#E4F0DF]/60 border border-[#C9DCC2] space-y-2">
              <h4 className="font-extrabold text-sm text-[#3F6B3A] flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-[#4E7A49]" />
                <span>Routine Placement & Product Formats</span>
              </h4>
              <p className="text-xs sm:text-sm text-[#3F6B3A] leading-relaxed">
                {selectedConcern.routinePlacement}
              </p>
              <div className="pt-2 flex flex-wrap gap-2 text-xs font-semibold text-[#2E2A4A]">
                <strong>Look for:</strong>
                {selectedConcern.productTypes.map((pt) => (
                  <span key={pt} className="bg-white/80 px-2.5 py-0.5 rounded-full border border-[#C9DCC2]">
                    {pt}
                  </span>
                ))}
              </div>
            </div>

            {/* Precautions Callout */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Important Precaution:</strong>
                <span className="leading-relaxed">{selectedConcern.precautions}</span>
              </div>
            </div>

            {/* Expected Timeline */}
            <div className="text-xs text-[#5A576E] border-t border-[#F0ECFA] pt-4 flex items-center justify-between">
              <span><strong>Expected Timeline:</strong> {selectedConcern.expectedTimeline}</span>
              <Button size="sm" variant="primary" onClick={() => setSelectedConcern(null)}>
                Got it
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: KNOW YOUR INGREDIENTS */}
      <section id="active-ingredients" className="bg-[#F6F3FF] py-20 rounded-[2.5rem] my-10 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block bg-[#E4F0DF] text-[#4E7A49] rounded-full px-4 py-1.5 text-xs font-bold mb-3">
              Cosmetic Chemistry Guide
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#2E2A4A] leading-tight">
              Know Your Active Ingredients
            </h2>
            <p className="mt-3 text-sm text-[#5A576E]">
              Evidence-based overview of what popular skincare ingredients actually do, their suitable use cases, and essential precautions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {INGREDIENTS_LIST.map((ing) => {
              const isLavender = ing.tone === 'lavender';
              return (
                <div
                  key={ing.id}
                  className="ss-card bg-white rounded-[2rem] p-6 border border-[#F0ECFA] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          isLavender ? 'bg-[#EDE7FF] text-[#6D5BBA]' : 'bg-[#E4F0DF] text-[#4E7A49]'
                        }`}
                      >
                        {ing.category}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-lg text-[#2E2A4A] mb-1">{ing.name}</h3>
                    <p className="text-xs text-[#7C69C9] font-medium mb-3">{ing.tagline}</p>
                    <p className="text-xs text-[#5A576E] leading-relaxed mb-4">{ing.whatItDoes}</p>

                    <div className="space-y-1 mb-4 pt-3 border-t border-[#F0ECFA]">
                      <span className="text-[11px] font-bold text-[#2E2A4A] block">Helps with:</span>
                      <div className="flex flex-wrap gap-1">
                        {ing.concernsHelped.map((c) => (
                          <span
                            key={c}
                            className="bg-[#F6F3FF] text-[#5B4B9E] text-[10px] font-semibold px-2 py-0.5 rounded-full"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-[#FAF8FF] rounded-xl border border-[#E8E1F8] text-[11px] text-[#5A576E] space-y-1 mt-2">
                    <div>
                      <strong className="text-[#2E2A4A]">How to use:</strong> {ing.howToUse}
                    </div>
                    <div className="text-amber-900 font-medium pt-1">
                      <strong>Note:</strong> {ing.precautions}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: BUILD A SIMPLE ROUTINE */}
      <section id="skincare-routines" className="max-w-6xl mx-auto px-5 py-12 scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block bg-[#EDE7FF] text-[#6D5BBA] rounded-full px-4 py-1.5 text-xs font-bold mb-3">
            Daily Skincare Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#2E2A4A] leading-tight">
            Build a Simple, Balanced Routine
          </h2>
          <p className="mt-3 text-sm text-[#5A576E]">
            A sustainable routine focuses on consistency over complexity. Always introduce active ingredients gradually and avoid layering too many potent treatments at once.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* MORNING ROUTINE */}
          <div className="ss-card bg-gradient-to-br from-[#FAF8FF] to-[#F3F8F1] rounded-[2.5rem] p-8 sm:p-10 border border-[#E4F0DF] space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#DDEBD8]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E4F0DF] text-[#4E7A49] grid place-items-center">
                  <Sun className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-extrabold text-[#4E7A49] uppercase tracking-wider">
                    Step-by-Step AM
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#2E2A4A]">Morning Routine</h3>
                </div>
              </div>
              <Badge variant="sage" size="sm">Focus: Protection</Badge>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/90 border border-[#E4F0DF] shadow-xs">
                <span className="w-7 h-7 rounded-full bg-[#E4F0DF] text-[#4E7A49] font-bold text-xs grid place-items-center shrink-0">
                  1
                </span>
                <div>
                  <h4 className="font-extrabold text-sm text-[#2E2A4A]">Gentle Cleanser</h4>
                  <p className="text-xs text-[#5A576E] mt-0.5">
                    Wash with a non-stripping cleanser (or simply rinse with lukewarm water if your skin is dry or sensitized).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/90 border border-[#E4F0DF] shadow-xs">
                <span className="w-7 h-7 rounded-full bg-[#E4F0DF] text-[#4E7A49] font-bold text-xs grid place-items-center shrink-0">
                  2
                </span>
                <div>
                  <h4 className="font-extrabold text-sm text-[#2E2A4A]">Suitable Treatment Serum (Optional)</h4>
                  <p className="text-xs text-[#5A576E] mt-0.5">
                    Apply an antioxidant serum such as Vitamin C or Niacinamide to protect against environmental oxidative stress.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/90 border border-[#E4F0DF] shadow-xs">
                <span className="w-7 h-7 rounded-full bg-[#E4F0DF] text-[#4E7A49] font-bold text-xs grid place-items-center shrink-0">
                  3
                </span>
                <div>
                  <h4 className="font-extrabold text-sm text-[#2E2A4A]">Moisturiser</h4>
                  <p className="text-xs text-[#5A576E] mt-0.5">
                    Replenish hydration with a lightweight emulsion or ceramide lotion suited to your skin type.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#E4F0DF] text-[#25421F] border border-[#A9C7A1] shadow-xs">
                <span className="w-7 h-7 rounded-full bg-[#4E7A49] text-white font-bold text-xs grid place-items-center shrink-0">
                  4
                </span>
                <div>
                  <h4 className="font-extrabold text-sm text-[#25421F]">Broad-Spectrum SPF 30+ Sunscreen</h4>
                  <p className="text-xs text-[#3F6B3A] mt-0.5 font-medium">
                    The indispensable final step. Protects collagen, prevents dark spot darkening, and preserves healthy barrier function.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* NIGHT ROUTINE */}
          <div className="ss-card bg-gradient-to-br from-[#FAF8FF] to-[#EDE7FF]/60 rounded-[2.5rem] p-8 sm:p-10 border border-[#E8E1F8] space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#DCD3F8]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center">
                  <Moon className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-extrabold text-[#7C69C9] uppercase tracking-wider">
                    Step-by-Step PM
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#2E2A4A]">Night Routine</h3>
                </div>
              </div>
              <Badge variant="purple" size="sm">Focus: Repair</Badge>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/90 border border-[#E8E1F8] shadow-xs">
                <span className="w-7 h-7 rounded-full bg-[#EDE7FF] text-[#5B4B9E] font-bold text-xs grid place-items-center shrink-0">
                  1
                </span>
                <div>
                  <h4 className="font-extrabold text-sm text-[#2E2A4A]">Gentle Cleanser</h4>
                  <p className="text-xs text-[#5A576E] mt-0.5">
                    Thoroughly wash away daytime sunscreen, excess sebum, and particulate pollution without stripping the acid mantle.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/90 border border-[#E8E1F8] shadow-xs">
                <span className="w-7 h-7 rounded-full bg-[#EDE7FF] text-[#5B4B9E] font-bold text-xs grid place-items-center shrink-0">
                  2
                </span>
                <div>
                  <h4 className="font-extrabold text-sm text-[#2E2A4A]">One Targeted Treatment Product</h4>
                  <p className="text-xs text-[#5A576E] mt-0.5">
                    Apply a single targeted active (e.g., Adapalene/Retinoid, Salicylic Acid, or Azelaic Acid). Never layer multiple potent exfoliants simultaneously.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/90 border border-[#E8E1F8] shadow-xs">
                <span className="w-7 h-7 rounded-full bg-[#EDE7FF] text-[#5B4B9E] font-bold text-xs grid place-items-center shrink-0">
                  3
                </span>
                <div>
                  <h4 className="font-extrabold text-sm text-[#2E2A4A]">Moisturiser</h4>
                  <p className="text-xs text-[#5A576E] mt-0.5">
                    Apply a barrier-supporting cream containing ceramides, hyaluronic acid, or squalane to seal in moisture and soothe the skin overnight.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#EDE7FF] text-[#3B3A4F] border border-[#DCD3F8] text-xs">
                <strong className="block font-bold text-[#2E2A4A] mb-1">Golden Rule for Actives:</strong>
                <span>Introduce new active treatments 1 to 2 nights per week initially. Gradually increase frequency as your barrier adapts.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: SKINCARE DO'S AND DON'TS */}
      <section className="max-w-6xl mx-auto px-5 py-12">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block bg-[#E4F0DF] text-[#4E7A49] rounded-full px-4 py-1.5 text-xs font-bold mb-3">
            Best Practice Habits
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#2E2A4A] leading-tight">
            Skincare Do&apos;s and Don&apos;ts
          </h2>
          <p className="mt-3 text-sm text-[#5A576E]">
            Evidence-conscious guidelines to protect your epidermal barrier and avoid self-induced irritation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* THE DO'S */}
          <div className="ss-card bg-[#F3F8F1] rounded-[2.5rem] p-8 sm:p-10 border border-[#DDEBD8] space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-[#C9DCC2]">
              <div className="w-10 h-10 rounded-xl bg-[#E4F0DF] text-[#4E7A49] grid place-items-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-extrabold text-[#25421F]">Skincare Do&apos;s</h3>
            </div>

            <div className="space-y-3.5 text-xs text-[#3F6B3A]">
              <div className="flex items-start gap-3 p-3.5 bg-white/80 rounded-2xl border border-[#DDEBD8]">
                <CheckCircle2 className="w-4 h-4 text-[#4E7A49] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#25421F] block text-sm mb-0.5">Wear Broad-Spectrum SPF 30+ Daily</strong>
                  <span>Sunscreen is essential all year round to prevent premature collagen degradation and post-inflammatory dark marks from worsening.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-white/80 rounded-2xl border border-[#DDEBD8]">
                <CheckCircle2 className="w-4 h-4 text-[#4E7A49] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#25421F] block text-sm mb-0.5">Patch Test New Products</strong>
                  <span>Apply a small amount of new active product behind your ear or inner forearm for 24–48 hours before applying across your entire face.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-white/80 rounded-2xl border border-[#DDEBD8]">
                <CheckCircle2 className="w-4 h-4 text-[#4E7A49] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#25421F] block text-sm mb-0.5">Introduce Actives Gradually</strong>
                  <span>Start retinoids or chemical acids 1–2 times weekly. Give your skin 3–4 weeks to acclimate before increasing frequency.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-white/80 rounded-2xl border border-[#DDEBD8]">
                <CheckCircle2 className="w-4 h-4 text-[#4E7A49] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#25421F] block text-sm mb-0.5">Prioritize Barrier Hydration</strong>
                  <span>Keep a nourishing ceramide and hyaluronic acid moisturiser as your foundation to support cellular resilience.</span>
                </div>
              </div>
            </div>
          </div>

          {/* THE DON'TS */}
          <div className="ss-card bg-[#FFF7F7] rounded-[2.5rem] p-8 sm:p-10 border border-[#FCDADA] space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-[#F8C8C8]">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 grid place-items-center">
                <XCircle className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-extrabold text-rose-950">Skincare Don&apos;ts</h3>
            </div>

            <div className="space-y-3.5 text-xs text-rose-900">
              <div className="flex items-start gap-3 p-3.5 bg-white/80 rounded-2xl border border-[#FCDADA]">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-rose-950 block text-sm mb-0.5">Don&apos;t Pick, Squeeze or Pop Pimples</strong>
                  <span>Squeezing ruptures follicular walls into deeper dermis, spreading bacterial inflammation and transforming minor blemishes into permanent indented scars.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-white/80 rounded-2xl border border-[#FCDADA]">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-rose-950 block text-sm mb-0.5">Don&apos;t Use Harsh Physical Scrubs</strong>
                  <span>Abrasive walnut shells or stiff brushes create micro-fissures in the stratum corneum, compromising the acid mantle and worsening breakouts.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-white/80 rounded-2xl border border-[#FCDADA]">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-rose-950 block text-sm mb-0.5">Don&apos;t Layer Multiple Potent Actives</strong>
                  <span>Avoid combining Retinoids, Salicylic Acid, and Benzoyl Peroxide in the same routine window without professional medical direction.</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-white/80 rounded-2xl border border-[#FCDADA]">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-rose-950 block text-sm mb-0.5">Don&apos;t Skip Moisturiser on Oily Skin</strong>
                  <span>Dehydrated oily skin often compensates by producing more sebum. Use an oil-free, non-comedogenic hydrating gel instead.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: WHEN TO SEE A DERMATOLOGIST */}
      <section className="max-w-6xl mx-auto px-5 py-8">
        <div className="rounded-[2.5rem] bg-gradient-to-br from-[#EDE7FF] via-[#F4F0FF] to-[#E4F0DF] p-8 sm:p-12 border border-[#E8E1F8] shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white text-[#6D5BBA] grid place-items-center shadow-xs">
                <Stethoscope className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#6D5BBA] uppercase tracking-wider">
                  Professional Clinical Guidance
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#2E2A4A]">
                  When to Consult a Dermatologist
                </h3>
              </div>
            </div>
            <span className="bg-white/90 text-[#5B4B9E] text-xs font-bold px-4 py-1.5 rounded-full border border-[#DCD3F8] self-start sm:self-auto">
              Medical Boundary
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[#5A576E] leading-relaxed max-w-3xl">
            Over-the-counter skincare is effective for mild congestion and daily maintenance, but it is not a replacement for medical diagnosis or clinical treatment. You should seek evaluation from a board-certified dermatologist if you experience:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-white/90 border border-[#F0ECFA] space-y-1.5 shadow-2xs">
              <div className="font-extrabold text-[#2E2A4A] flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                Painful or Cystic Acne
              </div>
              <p className="text-[#5A576E] leading-relaxed">
                Deep, painful nodules or cysts below the skin surface require oral or prescription topical intervention to prevent scarring.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/90 border border-[#F0ECFA] space-y-1.5 shadow-2xs">
              <div className="font-extrabold text-[#2E2A4A] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#7C69C9]" />
                True Textural Scarring
              </div>
              <p className="text-[#5A576E] leading-relaxed">
                Indented ice-pick, boxcar, or rolling scars require procedural clinical treatments (e.g., microneedling, subcision, lasers).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/90 border border-[#F0ECFA] space-y-1.5 shadow-2xs">
              <div className="font-extrabold text-[#2E2A4A] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                Persistent Unresponsive Breakouts
              </div>
              <p className="text-[#5A576E] leading-relaxed">
                Breakouts that do not show improvement after 8 to 12 weeks of consistent over-the-counter care.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/90 border border-[#F0ECFA] space-y-1.5 shadow-2xs">
              <div className="font-extrabold text-[#2E2A4A] flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-[#4E7A49]" />
                Severe Irritation or Allergic Flares
              </div>
              <p className="text-[#5A576E] leading-relaxed">
                Spreading rash, intense burning, or allergic dermatitis warrants immediate clinical assessment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: DISCLAIMER */}
      <section className="max-w-4xl mx-auto px-5 pt-8">
        <DisclaimerBanner />
      </section>
    </div>
  );
};

export default EducationPage;
