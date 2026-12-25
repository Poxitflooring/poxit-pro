// =====================================================================
//  POXIT PRICING  (file: PoxitPricing.gs)
//  GENERATED from the quote tool (index.html) by tools/build-pricing.js.
//  Do not edit by hand: paste the new version whenever the tool's pricing changes.
//  Pricing version: 754bed6aa773
// =====================================================================
var PXP = (function () {
  // No screen on the server: anything that would touch it is never called here
  var window = {}, document = undefined, navigator = {}, alert = function () {};
  var localStorage = { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} };
  var measureShapes = [];
  var showPricingBreakdown = false;
const PRICE = {
  epoxy: { 'Flake Internal':90, 'Flake External':110, 'Quartz Internal':90, 'Metallic Internal':150, 'Solid Colour — Full System':75, 'Solid Colour — No Topcoat':65 },
  flakeUp: { 'Standard':0, 'Marble Tone':5, 'Stone Grip':5, 'Natural Stone':10, 'Classic XL':8, 'Special Blend':12 },
  conc: { 'Hard':0, 'Medium':0, 'Soft':20 },
  coat: { 'None':0, 'Single Paint':10, 'Multi-Paint':20, 'Epoxy Removal':40, 'Over Existing Tiles':30, 'Poxit Overlay':0 },
  tileOverlayMin: 300,  // Over Existing Tiles: grind the glaze, fill grout lines, prime; minimum per area
  addons: { nonslip:10, mvb:20, xtopcoat:15, glitter:10, turnup:30, silicone:18, coving:50, border:35, kickboard:45 },
  benchtopMin: 750,
  micro: 250,          // microcement floors $/m² (market sweep 23 Dec 2026)
  microWall: 290,      // microcement walls $/m²
  microWet: 350,       // showers and wet areas $/m² (membrane by a licensed waterproofer, not included)
  microMin: 2500,      // microcement minimum job
  spray: { 'Standard':85, 'Stencil':95 }, // spraycrete resurfacing $/m², sealed
  sprayMin: 1500,
  paint: { 'Bare':35, 'Painted':28 }, // wall painting $/m² of wall: bare block or render = primer + 2 coats; already painted = 2 coats
  paintMin: 450,
  paintLicence: 3300,  // QBCC painting licence needed over this, inc GST (warning only)
  steelPrep: 250,
  // QBCC licence: 0 = not issued yet (signing a domestic job over the limit shows a warning), 1 = issued
  qbcc: { licensed:0, domesticLimit:3300 },
  regrout: {
    porcelain: { overtop:20, grindout:65 },
    stone: { overtop:25, grindout:85 }
  },
  fastcure: { '1':20, '2':40 },  // Platinum finish: polyaspartic topcoat, 1 or 2 coats
  // Finish tiers for flake and quartz zones: uplift $/m² on top of the zone's rate (non slip, flake range etc still stack)
  finish: { classic:0, gold:15, blackLabel:50, floodLm2:1, floodWastePct:10 },
  finishName: { classic:'Classic', gold:'Gold', platinum:'Platinum', blackLabel:'Black Label' },
  finishDesc: { classic:'a durable textured finish, ideal for garages and outdoor areas.',
                gold:'a subtle gloss with a light texture, great for interiors like kitchens and hallways.',
                platinum:'a premium fast curing topcoat with superior UV and scuff resistance.',
                blackLabel:'our flagship. A smooth, deep, high gloss finish for living areas and showpiece garages.' },
  logo: { '150':'Over-Flake Small — $150', '250':'Over-Flake Medium — $250', '200':'Flat/Dead-Flat Small — $200', '350':'Flat/Dead-Flat Medium — $350' },
  stencil: { '25':'Easy — $25/m²', '40':'Medium — $40/m²', '60':'Hard — $60/m²', '85':'Very Hard — $85/m²' },
  tintedPrep: { 'Pressure Wash':40, 'Grind Prep':70 },
  seal: { 'Same-Day Sealer':20, 'Premium Next-Day Sealer':30, 'Essential Seal':20, 'Premium Matte':30, 'Premium Gloss':35, 'Elite Matte':40, 'Elite Gloss':45 },
  sealMin: { 'Same-Day Sealer':200, 'Premium Next-Day Sealer':300, 'Essential Seal':200, 'Premium Matte':250, 'Premium Gloss':280, 'Elite Matte':300, 'Elite Gloss':350 },
  sealDesc: { 'Same-Day Sealer':'Clean and seal, finished the same day', 'Premium Next-Day Sealer':'Premium sealer, final coat the next day for a tougher, longer lasting finish', 'Essential Seal':'Entry · damp-tolerant penetrating · satin', 'Premium Matte':'Solvent acrylic · natural/low sheen', 'Premium Gloss':'Solvent wet-look enhancer', 'Elite Matte':'Semi-penetrating · tough · longest matte life', 'Elite Gloss':'2-pack UV gloss · max durability' },
  coatingMinJob: 1800, coatingMinArea: 20,
  suburbKm: {
    'Upper Coomera':0, 'Oxenford':2.5, 'Coomera':4, 'Maudsland':5.2, 'Helensvale':5.5,
    'Wongawallan':5.6, 'Hope Island':6, 'Pacific Pines':6, 'Pimpama':6.3, 'Willow Vale':6.6,
    'Gaven':7.5, 'Guanaba':8.3, 'Coombabah':8.5, 'Arundel':9.5, 'Paradise Point':9.6,
    'Mount Nathan':10, 'Norwell':10.1, 'Runaway Bay':10.4, 'Hollywell':10.4, 'Ormeau Hills':10.5,
    'Clagiraba':10.7, 'Parkwood':11.3, 'Jacobs Well':12.1, 'Ormeau':12.3, 'Biggera Waters':12.5,
    'Molendinar':13.4, 'Labrador':13.6, 'Nerang':13.9, 'Highland Park':14.4, 'Southport':14.6,
    'Yatala':14.9, 'Tamborine Mountain':15, 'Ashmore':15.7, 'Stapylton':15.8, 'Gilston':16.4,
    'Benowa':16.9, 'Main Beach':17.2, 'Carrara':17.3, 'Bundall':18.5, 'Advancetown':18.6,
    'Surfers Paradise':19.5, 'Worongary':19.5, 'Merrimac':20.5, 'Canungra':20.8, 'Tallai':21.1,
    'Clear Island Waters':21.2, 'Broadbeach':21.8, 'Mermaid Waters':22.5, 'Mermaid Beach':23.3,
    'Robina':23.8, 'Mudgeeraba':24.1, 'Nobby Beach':24.7, 'Varsity Lakes':25.5, 'Miami':25.9,
    'Reedy Creek':27.4, 'Bonogin':27.7, 'Burleigh Waters':28, 'Burleigh Heads':28.5,
    'Tallebudgera':30.5, 'Elanora':31.1, 'Palm Beach':31.8, 'Tallebudgera Valley':32.2,
    'Currumbin Waters':33.8, 'Currumbin':34.2, 'Tugun':36.4, 'Currumbin Valley':37.6,
    'Bilinga':38.3, 'Kirra':39.5, 'Coolangatta':40.4, 'Tweed Heads':41.3,
    // Northern Gold Coast, Logan, Redlands, hinterland and Scenic Rim (added Dec 2026)
    'Sanctuary Cove':6.2, 'Kingsholme':9.7, 'Luscombe':12.8, 'Steiglitz':14.9, 'Woongoolba':15.1, 'Wolffdene':15.2,
    'Bannockburn':16.6, 'Tamborine':16.7, 'Mount Warren Park':18.3, 'Alberton':18.9, 'Beenleigh':20, 'Lower Beechmont':20.3,
    'Yarrabilba':20.7, 'Eagleby':20.9, 'Holmview':21.6, 'Logan Village':22.2, 'Carbrook':22.6, 'Edens Landing':22.7,
    'Loganholme':24.1, 'Bethania':24.6, 'Cornubia':24.8, 'Waterford':25.5, 'Tanah Merah':26.1, 'Jimboomba':27.2,
    'Shailer Park':27.5, 'Loganlea':27.6, 'Meadowbrook':27.9, 'Mount Cotton':29, 'Redland Bay':29.1, 'Marsden':29.7,
    'Kingston':29.9, 'Daisy Hill':30.3, 'Beechmont':30.5, 'Slacks Creek':30.8, 'Logan Central':32.1, 'Park Ridge':32.1,
    'Beaudesert':32.3, 'Victoria Point':32.3, 'Springwood':33.4, 'Browns Plains':34.2, 'Underwood':34.7, 'Rochedale':35.2,
    'Springbrook':35.4, 'Numinbah Valley':37.2, 'Cleveland':38.7, 'Capalaba':40.3, 'Kooralbyn':50.9,
    // Tweed (NSW)
    'Tweed Heads West':40.9, 'Bilambil':42.4, 'Tweed Heads South':43.1, 'Banora Point':44.4, 'Fingal Head':45.3,
    'Terranora':45.3, 'Chinderah':47.3, 'Tumbulgum':47.8, 'Cudgen':50.3, 'Kingscliff':50.7, 'Murwillumbah':51.3,
    'Casuarina':54.4, 'Bogangar':56.8, 'Cabarita Beach':57.5, 'Pottsville':62.9,
    // More suburbs (added 23 Dec 2026, approximate straight line km from Upper Coomera)
    'Cedar Creek':10.3, 'Eagle Heights':10.3, 'North Tamborine':11.9, 'Gilberton':16.1, 'Belivah':16.3, 'Bahrs Scrub':18.8, 'Buccan':19.8, 'Mundoolun':22.3, 'Logan Reserve':25.4, 'Chambers Flat':25.5, 'Waterford West':25.6, 'Crestmead':29.3, 'Heritage Park':31.2, 'Austinville':31.4, 'Woodridge':32.6, 'Regents Park':33.3, 'Sheldon':33.4, 'Boronia Heights':34.0, 'Thornlands':34.4, 'Hillcrest':35.0, 'Greenbank':35.1, 'Calamvale':37.4, 'Eight Mile Plains':37.9, 'Alexandra Hills':38.8, 'Natural Bridge':39.1, 'Ormiston':40.0, 'Sunnybank':40.0, 'Mount Gravatt':42.7, 'Birkdale':42.8, 'Wellington Point':43.5, 'Carindale':45.2, 'Brisbane City':52.1, 'Tyalgum':54.3, 'Ipswich':60.0, 'Uki':60.3, 'Hastings Point':60.7, 'Boonah':61.8,
  },
  nswSuburbs: ['Hastings Point','Uki','Tyalgum','Tweed Heads','Tweed Heads West','Bilambil','Tweed Heads South','Banora Point','Fingal Head','Terranora','Chinderah',
               'Tumbulgum','Cudgen','Kingscliff','Murwillumbah','Casuarina','Bogangar','Cabarita Beach','Pottsville'],
  travelFreeKm: 25, travelRate: 2,
  gs: { 'Premium Grind & Seal':85, 'Elite Grind & Seal':90 },
  // Pressure washing, Standard (chlorine) tier: the whole area drops to this rate once a job is over the threshold
  pwBulk: { over:100, rate:6 },
  // Offers, upgrades and deposits (all editable in the Price Table)
  offers: { warrantyStdYears:5, warrantyExtYears:10, warrantyPct:10, warrantyCap:0,
            priorityPct:5, priorityMin:250, priorityMax:1500, priorityDays:7,
            bundlePct:10, onsitePct:15, bookNowPct:2, promoPct:10, newServicePct:10, showcaseFlakeM2:10, priceLockDays:30, maxOffers:2,
            earlyPct:3, earlyMin:3000, depositCommercialPct:50, referralPer:100, referralMax:300, afterEveningPct:20, afterWeekendPct:20, afterNightPct:30, shiftMaxHours:10, dayHours:8,
            domTier1Max:3300, domTier1Pct:20, domTier2Max:19999, domTier2Pct:10, domTier3Pct:5 },
  // Basic Care Plan price by floor size (the Care Plan sign up credit)
  careBasic: [ {max:30, price:89}, {max:60, price:129}, {max:100, price:169}, {max:150, price:189}, {max:200, price:219} ],
  // Matte topcoat for epoxy: matting agent added to the Armourthane topcoat, priced per m² from the kit cost
  matte: { kitCost:0, kitM2:100, markup:2 },
  gsMin: { 'Premium Grind & Seal':450, 'Elite Grind & Seal':450 },
  gsDesc: { 'Premium Grind & Seal':'Grind prep + Premium matte seal · complete finish', 'Elite Grind & Seal':'Grind prep + Elite matte seal · complete finish' },
  aqua: 20,
  grindType: { 'Light Surface Prep':25, 'Medium Grind':35, 'Heavy Grind/Levelling':45 },
  grindMvb: 20, trip: 80, lip: 60,
  polished: 120,
  joint: 40, routing: 8, softcut: 12,
  silJoint: 8, polyJoint: 18,
  crackRate: 40, crackMin: 120,
  spall: { small:35, med:55, large:90, area:110 },
  // Cementitious spalling: Large = 70% of the epoxy Large rate ($90), rounded to the nearest $5
  spallCem: { small:25, med:40, large:65 },
  // Commercial & Chemical Resistant Systems (ex GST). mat = internal material cost, never printed.
  comm: {
    'Hychem Premium': { floor:120, wall:100, coving:80, mat:{ floor:27, wall:25, coving:8 } },
    'Sika Standard':  { floor:75,  wall:50,  coving:80, mat:{ floor:0,  wall:0,  coving:0 } }
  },
  commJoint: { 'Hyflex NS':35, 'Hyflex FC':25 },
  commRouting: 8,
  demo: { carpet:15, laminate:28, vinyl:40, tile:45, tileMosaic:60, tileDouble:70, cabinetry:60 },
  kitchenStrip: [ {max:6, price:1200}, {max:10, price:2800}, {max:Infinity, price:4800} ],
  pwUpsell: {
    single: { '2':400, '3':480, '4':560, '5':650 },
    double: { '2':480, '3':570, '4':700, '5':820 }
  },
  pwUpsellMods: { diffAccess:120 },
  roofWash: {
    single: { '2':700, '3':850, '4':1000, '5':1200 },
    double: { '2':850, '3':1000, '4':1150, '5':1350 }
  },
  rampMortarBucketKg: 10, rampMortarBucketCost: 48.74, rampCoverage: 1.4,
  rampEpoxyBatchKg: 22.2, rampEpoxyBatchCost: 55, rampEpoxyCoverage: 1.8, rampEpoxyMultiplier: 3, rampMin: 450,
  rampEpoxyRateL: 28, rampEpoxyTierL: 50, rampEpoxyRateL2: 14, rampMixCostL: 5.6,
  coreDrill: { '25mm (Weep Hole)': 220, 'Up to 75mm': 250, 'Up to 102mm': 300, 'Up to 152mm': 380 },
  coreDrillPvc: 45, coreDrillSilicone: 25,
  care: { 'Level 2 Refresh Coat': {rate:20,min:500}, 'Level 3 Full Rejuvenation': {rate:32,min:900}, 'Level 3 + Reflake': {rate:44,min:900} },
  careNonslip: 10,
  shine: { 'Standard — Clean, Apply & Light Buff':15, 'Premium — Clean, Apply & Full Machine Post-Buff':20 },
  cancer: { rate:1800, min:450, rebar:150 },
  skim: 20, skimMin: 400,
  // Sanding and topcoat: sand back an existing coated floor and recoat it
  sandtop: { 'UV Topcoat':30, 'Polyaspartic Topcoat':45 }, sandtopMin: 500,
  sandtopSecond: { 'UV Topcoat':15, 'Polyaspartic Topcoat':20 },
  // Post fit out check: come back after the other trades, walk the floor, photos, touch ups
  fitout: { visit:250, hourly:200 },
  pw: { 'Basic':5, 'Standard':8, 'Heavy':15 },
  pwDesc: { 'Basic':'Plain water, no product', 'Standard':'Liquid chlorine, dwell time, no scrubbing', 'Heavy':'Degrease' },
  pwMin: 250, pwAqua: 10,
  // Pressure Clean Plan: recurring maintenance. Per visit = area x tier rate x (1 - discount), never below pwMin. Client sees monthly (annual / 12).
  // months = minimum commitment. Annual needs 24 months (2 visits) or it's just a discounted one off wash.
  pwPlan: { 'Monthly':{visits:12,disc:0.25,months:12}, 'Quarterly':{visits:4,disc:0.20,months:12}, 'Six Monthly':{visits:2,disc:0.15,months:12}, 'Annual':{visits:1,disc:0.10,months:24} },
  pwPlanUpfront: 0.05, // pay the year upfront
  pwPlanPay: ['Client Chooses','Monthly','Yearly Upfront'],
  // Line marking: rates are NEW SET-OUT. Re-mark over an existing layout = lmRemark x rate (lines, hatching, bays only).
  // Market basis: Gold Coast Oct 2026 warehouse lines $4-$20/lm, bays $15-$50, accessible bay $200-$400, stencils $50-$400, removal $8-$20/lm, mobilisation $250-$800 (all inc GST).
  lmItems: {
    safety:     { label:'Safety / Aisle Line (up to 100mm)', unit:'lm',  Paint:9,   Epoxy:15,  remark:true },
    walkway:    { label:'Walkway / Wide Line (150mm)',       unit:'lm',  Paint:12,  Epoxy:20,  remark:true },
    hatch:      { label:'Hazard Hatching',                   unit:'m²',  Paint:30,  Epoxy:45,  remark:true },
    bay:        { label:'Car Park Bay',                      unit:'bay', Paint:40,  Epoxy:90,  remark:true },
    accessible: { label:'Accessible Bay with Symbol',        unit:'bay', Paint:290, Epoxy:400, remark:true },
    stencil:    { label:'Stencil (arrow, number, letter)',   unit:'each',Paint:120, Epoxy:150, remark:false },
    custom:     { label:'Custom Symbol / Logo Stencil',      unit:'each',Paint:250, Epoxy:300, remark:false },
    removal:    { label:'Old Line Removal (grind off)',      unit:'lm',  Paint:14,  Epoxy:14,  remark:false }
  },
  lmRemark: 0.75, lmMin: 450,
  waste: { 'Light':1, 'Medium':2, 'Heavy':3 },
  wasteRun: 150
};
const FINISH_TIERS = ['classic','gold','platinum','blackLabel'];
const PRICE_DEFAULTS = JSON.parse(JSON.stringify(PRICE, function(k, v){ return v === Infinity ? 'Infinity' : v; }));
function priceTableSpec() {
  const g = [];
  function keys(title, base, unit, label) {
    const o = PRICE[base]; if (!o) return;
    g.push({ title:title, rows: Object.keys(o).filter(function(k){ return typeof o[k] === 'number'; }).map(function(k){ return { path:[base,k], label: label ? label(k) : k, unit:unit }; }) });
  }
  keys('Epoxy systems', 'epoxy', '$/m²');
  keys('Flake range upgrade', 'flakeUp', '$/m²');
  g.push({ title:'Surface prep (added to epoxy)', rows: [{ path:['conc','Soft'], label:'Soft concrete + densifier', unit:'$/m²' }]
    .concat(Object.keys(PRICE.coat).filter(function(k){ return k !== 'None' && k !== 'Poxit Overlay'; }).map(function(k){ return { path:['coat',k], label:k, unit:'$/m²' }; }))
    .concat([{ path:['tileOverlayMin'], label:'Over Existing Tiles minimum (per area)', unit:'$' }]) });
  g.push({ title:'Epoxy add-ons', rows: [
    { path:['addons','nonslip'], label:'Non-slip aggregate', unit:'$/m²' }, { path:['addons','mvb'], label:'Moisture vapour barrier', unit:'$/m²' },
    { path:['addons','xtopcoat'], label:'Extra topcoat', unit:'$/m²' }, { path:['addons','glitter'], label:'Glitter in the topcoat (provisional)', unit:'$/m²' }, { path:['addons','turnup'], label:'Turn-ups 100mm', unit:'$/lm' },
    { path:['addons','silicone'], label:'Silicone bead', unit:'$/lm' }, { path:['addons','coving'], label:'Coving (standard)', unit:'$/lm' },
    { path:['addons','border'], label:'Border / banding', unit:'$/lm' }, { path:['addons','kickboard'], label:'Kickboards, supply and fit with silicone bead on the top edge (coving charged separately)', unit:'$/lm' },
    { path:['benchtopMin'], label:'Benchtop minimum charge', unit:'$' }, { path:['steelPrep'], label:'Stainless steel prep and metal primer', unit:'$' } ] });
  g.push({ title:'Microcement and spraycrete', note:'Minimums apply to the whole job for each service.', rows: [
    { path:['micro'], label:'Microcement floors (Solidro)', unit:'$/m²' }, { path:['microWall'], label:'Microcement walls', unit:'$/m²' },
    { path:['microWet'], label:'Microcement showers and wet areas', unit:'$/m²' }, { path:['microMin'], label:'Microcement minimum', unit:'$' },
    { path:['spray','Standard'], label:'Spraycrete, plain finish', unit:'$/m²' }, { path:['spray','Stencil'], label:'Spraycrete, stencil pattern', unit:'$/m²' },
    { path:['sprayMin'], label:'Spraycrete minimum', unit:'$' } ] });
  g.push({ title:'Wall painting', note:'Rates are per m² of wall. Minimum applies to the whole job. A warning shows over the licence limit.', rows: [
    { path:['paint','Bare'], label:'Bare block or render: primer plus two coats', unit:'$/m²' }, { path:['paint','Painted'], label:'Already painted: two coats', unit:'$/m²' },
    { path:['paintMin'], label:'Wall painting minimum', unit:'$' }, { path:['paintLicence'], label:'QBCC painting licence limit (inc GST, warning only)', unit:'$' } ] });
  g.push({ title:'Sanding and topcoat', note:'Sand back an existing coated floor and recoat it. Minimum applies to the whole job.', rows: [
    { path:['sandtop','UV Topcoat'], label:'Sand + UV topcoat', unit:'$/m²' }, { path:['sandtop','Polyaspartic Topcoat'], label:'Sand + polyaspartic topcoat', unit:'$/m²' },
    { path:['sandtopSecond','UV Topcoat'], label:'Second UV topcoat', unit:'$/m²' }, { path:['sandtopSecond','Polyaspartic Topcoat'], label:'Second polyaspartic topcoat', unit:'$/m²' },
    { path:['sandtopMin'], label:'Sanding and topcoat minimum', unit:'$' } ] });
  g.push({ title:'Post fit out check', note:'Visit fee covers the walkthrough, dated photos and the first hour of touch ups.', rows: [
    { path:['fitout','visit'], label:'Visit (includes first hour)', unit:'$' }, { path:['fitout','hourly'], label:'Extra touch ups', unit:'$/hr' } ] });
  g.push({ title:'Epoxy finish (flake and quartz)', note:'Uplift per m² on top of the zone rate. Names and descriptions print on the quote. Fast cure polyaspartic is the Platinum finish (Metallic and Solid Colour zones still have it as an add-on).', rows: [
    { path:['finish','classic'], label:'Classic', unit:'$/m²' }, { path:['finish','gold'], label:'Gold (extra build coat, +1 day)', unit:'$/m²' },
    { path:['fastcure','1'], label:'Platinum, 1 coat polyaspartic topcoat', unit:'$/m²' }, { path:['fastcure','2'], label:'Platinum, 2 coats polyaspartic topcoat', unit:'$/m²' },
    { path:['finish','blackLabel'], label:'Black Label (flood coat, +1 day)', unit:'$/m²' },
    { path:['finish','floodLm2'], label:'Black Label clear flood epoxy', unit:'L/m²' }, { path:['finish','floodWastePct'], label:'Black Label flood epoxy waste', unit:'%' } ]
    .concat(FINISH_TIERS.map(function(k){ return { path:['finishName',k], label:'Name: ' + PRICE_DEFAULTS.finishName[k], unit:'text', text:true }; }))
    .concat(FINISH_TIERS.map(function(k){ return { path:['finishDesc',k], label:'Description: ' + PRICE_DEFAULTS.finishName[k], unit:'text', text:true }; })) });
  g.push({ title:'Matte topcoat (epoxy)', note:'Price per m² = kit cost ÷ kit coverage × markup. Default mix: 500 g matting agent per 20 L Armourthane kit.', rows: [
    { path:['matte','kitCost'], label:'Matting agent cost per 20 L kit', unit:'$' }, { path:['matte','kitM2'], label:'Coverage per kit', unit:'m²' },
    { path:['matte','markup'], label:'Markup', unit:'×' } ] });
  g.push({ title:'Clean & seal', rows: SEAL_TIERS.map(function(k){ return { path:['seal',k], label:k, unit:'$/m²' }; })
    .concat(SEAL_TIERS.map(function(k){ return { path:['sealMin',k], label:k + ' minimum', unit:'$' }; })) });
  keys('Tinted sealant', 'tintedPrep', '$/m²');
  g.push({ title:'Grind & seal', rows: Object.keys(PRICE.gs).map(function(k){ return { path:['gs',k], label:k, unit:'$/m²' }; })
    .concat(Object.keys(PRICE.gsMin).map(function(k){ return { path:['gsMin',k], label:k + ' minimum', unit:'$' }; })) });
  g.push({ title:'Grinding, polishing, AquaSeal', rows: Object.keys(PRICE.grindType).map(function(k){ return { path:['grindType',k], label:k, unit:'$/m²' }; })
    .concat([{ path:['grindMvb'], label:'Grinding MVB', unit:'$/m²' }, { path:['polished'], label:'Polished concrete', unit:'$/m²' }, { path:['aqua'], label:'AquaSeal', unit:'$/m²' }]) });
  g.push({ title:'Commercial systems', rows: [].concat.apply([], Object.keys(PRICE.comm).map(function(sys) {
    return [{ path:['comm',sys,'floor'], label:sys + ' floor', unit:'$/m²' }, { path:['comm',sys,'wall'], label:sys + ' walls', unit:'$/m²' },
            { path:['comm',sys,'coving'], label:sys + ' coving', unit:'$/lm' }];
  })).concat([{ path:['comm','Hychem Premium','mat','floor'], label:'Hychem material cost, floor', unit:'$/m²' },
              { path:['comm','Hychem Premium','mat','wall'], label:'Hychem material cost, walls', unit:'$/m²' },
              { path:['comm','Hychem Premium','mat','coving'], label:'Hychem material cost, coving', unit:'$/lm' }])
    .concat(Object.keys(PRICE.commJoint).map(function(k){ return { path:['commJoint',k], label:'Joint sealant ' + k, unit:'$/lm' }; })) });
  g.push({ title:'Repairs', rows: [
    { path:['crackRate'], label:'Crack repair', unit:'$/lm' }, { path:['crackMin'], label:'Crack repair minimum', unit:'$' },
    { path:['spall','small'], label:'Spalling epoxy, small', unit:'$ ea' }, { path:['spall','med'], label:'Spalling epoxy, medium', unit:'$ ea' },
    { path:['spall','large'], label:'Spalling epoxy, large', unit:'$ ea' }, { path:['spall','area'], label:'Spalling epoxy, patched area', unit:'$/m²' },
    { path:['spallCem','small'], label:'Spalling cementitious, small', unit:'$ ea' }, { path:['spallCem','med'], label:'Spalling cementitious, medium', unit:'$ ea' },
    { path:['spallCem','large'], label:'Spalling cementitious, large', unit:'$ ea' }, { path:['skim'], label:'Skim coat', unit:'$/m²' },
    { path:['skimMin'], label:'Skim coat minimum', unit:'$' }, { path:['cancer','rate'], label:'Concrete cancer', unit:'$/m²' },
    { path:['cancer','min'], label:'Concrete cancer minimum', unit:'$' }, { path:['cancer','rebar'], label:'New rebar', unit:'$/lm' },
    { path:['rampEpoxyRateL'], label:'Ramping epoxy + sand: price per litre of mortar', unit:'$/L' },
    { path:['rampEpoxyTierL'], label:'Ramping epoxy + sand: litres at the full rate', unit:'L' }, { path:['rampEpoxyRateL2'], label:'Ramping epoxy + sand: price per litre past that', unit:'$/L' },
    { path:['rampMixCostL'], label:'Ramping epoxy + sand: product cost per litre of mortar', unit:'$/L' }, { path:['rampMin'], label:'Ramping minimum per ramp', unit:'$' } ] });
  const O = function(k, label, unit){ return { path:['offers',k], label:label, unit:unit }; };
  g.push({ title:'Upgrades (paid)', rows: [ O('warrantyStdYears','Standard workmanship warranty','yrs'), O('warrantyExtYears','Extended workmanship warranty','yrs'),
    O('warrantyPct','Warranty extension, % of job ex GST','%'), O('warrantyCap','Warranty extension cap (0 = no cap)','$'),
    O('priorityPct','Priority booking, % of job ex GST','%'), O('priorityMin','Priority booking minimum','$'), O('priorityMax','Priority booking maximum','$'),
    O('priorityDays','Priority start within','days') ] });
  g.push({ title:'Discounts & credits', note:'At most this many discounts or credits per job (paid upgrades never count).', rows: [ O('maxOffers','Offer limit per job','#'),
    O('bundlePct','Bundle discount on each area after the first','%'), O('onsitePct','On site add-on discount','%'), O('bookNowPct','Book today, % of total inc GST','%'), O('referralPer','Referral credit per friend who books','$'), O('afterEveningPct','After hours, evening (5pm to midnight)','%'), O('afterWeekendPct','After hours, weekends','%'), O('afterNightPct','After hours, overnight (midnight to 6am)','%'), O('referralMax','Referral credit maximum per job','$'),
    O('promoPct','Promotion: % off the job','%'), O('newServicePct','New service promotion: % off metallic and microcement','%'), O('showcaseFlakeM2','Showcase flake promotion: off per m² of flake','$/m²'),
    O('priceLockDays','Price lock (0 = off)','days'), O('earlyPct','Early payment discount, % of contract inc GST','%'), O('earlyMin','Early payment only on contracts from','$') ]
    .concat((PRICE.careBasic || []).map(function(t, i){ return { path:['careBasic', i, 'price'], label:'Care Plan credit (Basic price) up to ' + t.max + 'm²', unit:'$' }; })) });
  g.push({ title:'Deposits', note:'Domestic deposits follow the QBCC limits by contract price inc GST.', rows: [ O('depositCommercialPct','Commercial deposit','%'),
    O('domTier1Max','Domestic tier 1: contracts up to','$'), O('domTier1Pct','Domestic tier 1 maximum deposit','%'),
    O('domTier2Max','Domestic tier 2: contracts up to','$'), O('domTier2Pct','Domestic tier 2 maximum deposit','%'), O('domTier3Pct','Domestic above tier 2 maximum deposit','%') ] });
  g.push({ title:'Licensing', note:'Until the QBCC licence is issued, signing a domestic job over the limit shows a warning first.', rows: [
    { path:['qbcc','licensed'], label:'QBCC licence issued (1 = yes, 0 = not yet)', unit:'#' }, { path:['qbcc','domesticLimit'], label:'Domestic jobs need a QBCC licence over (inc GST)', unit:'$' } ] });
  g.push({ title:'Joints & cuts', rows: [
    { path:['joint'], label:'Control joint', unit:'$/lm' }, { path:['routing'], label:'Routing', unit:'$/lm' }, { path:['softcut'], label:'Soft cut', unit:'$/lm' },
    { path:['silJoint'], label:'Silicone joint filling', unit:'$/lm' }, { path:['polyJoint'], label:'Polyurethane joint filling', unit:'$/lm' } ] });
  g.push({ title:'Pressure washing', rows: Object.keys(PRICE.pw).map(function(k){ return { path:['pw',k], label:k, unit:'$/m²' }; })
    .concat([{ path:['pwBulk','over'], label:'Standard tier: full rate up to', unit:'m²' }, { path:['pwBulk','rate'], label:'Standard tier rate beyond that', unit:'$/m²' },
             { path:['pwMin'], label:'Wash minimum', unit:'$' }, { path:['pwAqua'], label:'AquaSeal after wash', unit:'$/m²' }]) });
  g.push({ title:'Site & travel', rows: [
    { path:['travelFreeKm'], label:'Free travel zone', unit:'km' }, { path:['travelRate'], label:'Travel rate', unit:'$/km' },
    { path:['waste','Light'], label:'Waste, light grind', unit:'$/m²' }, { path:['waste','Medium'], label:'Waste, medium grind', unit:'$/m²' },
    { path:['waste','Heavy'], label:'Waste, heavy grind', unit:'$/m²' }, { path:['wasteRun'], label:'Tip run', unit:'$' },
    { path:['coatingMinJob'], label:'Small job minimum', unit:'$' } ] });
  return g;
}
function priceGet(obj, path) { return path.reduce(function(o, k){ return o === undefined || o === null ? undefined : o[k]; }, obj); }
function priceSet(obj, path, v) { let o = obj; for (let i = 0; i < path.length - 1; i++) { if (!o[path[i]]) return; o = o[path[i]]; } o[path[path.length - 1]] = v; }
function priceKey(path) { return path.join('|'); }
let PRICE_OVERRIDES = {};
function applyPriceOverrides(map) {
  const ok = {};
  priceTableSpec().forEach(function(g){ g.rows.forEach(function(r) {
    const k = priceKey(r.path);
    const def = priceGet(PRICE_DEFAULTS, r.path);
    if (r.text) {
      const t = map && map[k] !== undefined && map[k] !== null ? String(map[k]).replace(/\s+/g, ' ').trim() : '';
      if (t && t !== def) { priceSet(PRICE, r.path, t); ok[k] = t; } else priceSet(PRICE, r.path, def);
      return;
    }
    const v = map && map[k] !== undefined && map[k] !== '' ? parseFloat(map[k]) : NaN;
    if (isFinite(v) && v >= 0 && v !== def) { priceSet(PRICE, r.path, v); ok[k] = v; }
    else priceSet(PRICE, r.path, def);
  }); });
  PRICE_OVERRIDES = ok;
  return ok;
}
const SERVICES = [
  { key:'epoxy',    icon:'🪨', name:'Epoxy Flooring', rate:'Flake / Quartz / Metallic / Solid Colour — from $65/m²' },
  { key:'micro',    icon:'🪣', name:'Microcement', rate:'Solidro · Floors $250/m² · Walls $290/m² · Wet areas $350/m²' },
  { key:'paint',    icon:'🖌', name:'Wall Painting', rate:'Bare block or render $35/m² (primer + 2 coats) · Repaint $28/m² (2 coats)' },
  { key:'spray',    icon:'🧱', name:'Spraycrete Resurfacing', rate:'Spray on resurfacing, sealed · Plain $85/m² · Stencil $95/m²' },
  { key:'tinted',   icon:'🎨', name:'Tinted Sealant', rate:'Pressure wash $40/m² · Grind prep $70/m²' },
  { key:'seal',     icon:'💧', name:'Cleaning &amp; Sealing', rate:'Premium next-day sealer $30/m²' },
  { key:'gs',       icon:'🪓', name:'Grind &amp; Seal', rate:'Prep + seal — Premium $85/m² · Elite $90/m²' },
  { key:'grind',    icon:'⚙️', name:'Concrete Grinding', rate:'$40–$50/m²' },
  { key:'polished', icon:'✨', name:'Polished Concrete', rate:'Mechanical polish — $120/m²' },
  { key:'care',     icon:'♻️', name:'Care Plan Refresh', rate:'Existing care plan clients' },
  { key:'shine',    icon:'🧽', name:'Clean Grip & Shine', rate:'Standard $15/m² · Premium post-buff $20/m²' },
  { key:'sandtop',  icon:'🔁', name:'Sanding &amp; Topcoat', rate:'Sand back + new topcoat · UV $30/m² · Polyaspartic $45/m²' },
];
function freshState() {
  return {
    client: { first:'', last:'', phone:'', email:'', address:'', suburb:'', location:'', entity:'Company', jobType:'Domestic', area:'', date:'', valid:'', ref:'', internalNotes:'', clientNotes:'', businessName:'', abn:'', customDeposit:'', priorityMode:'commence', addendum:false },
    services: {},
    docService: '',
    epoxyZones: [], tintedZones: [], sealZones: [], gsZones: [], aquaZones: [], grindZones: [], polishedZones: [], careZones: [], shineZones: [], sandtopZones: [], microZones: [], sprayZones: [], paintZones: [],
    fitout: { trades:false, on:false, hours:0 },
    grindExtras: { trip:0, lip:0 },
    cracks: [], spalling: { small:0, med:0, large:0, area:0 },
    spallingCem: { small:0, med:0, large:0 },
    spallingOpt: { alternatives:false, include:'epoxy' },
    commAreas: [],
    commDiscount: { type:'none', amount:0, label:'' },
    commSikaSpec: 'Sika commercial epoxy floor and wall system',
    lineEdits: {},
    skim: { area:0, note:'' },
    joints: [], softCuts: [], siliconeJoints: [], polyJoints: [], coreHoles: [],
    ramps: [],
    cancerPatches: [], cancerRebarLm: 0,
    pwZones: [], pwJob: { tier:'Standard', oil:false, aqua:false },
    pwPlan: { enabled:false, area:0, freq:'Six Monthly', tier:'Standard', reward:true, pay:'Client Chooses', showQuote:false, showInvoice:false },
    lmLines: [], lmJob: { material:'Epoxy', remark:false },
    waste: { enabled:false, m2:0, tier:'Medium', runFee:false, runs:1 },
    demo: { carpet:0, laminate:0, vinyl:0, tile:0, tileMosaic:0, tileDouble:0, clientSkip:false, kitchenArea:0, cabinetryLm:0 },
    pwUpsell: { enabled:false, beds:'3', doubleStorey:false, diffAccess:false },
    roofWash: { enabled:false, beds:'3', doubleStorey:false },
    coatingMinOn: true,
    saveKey: '',
    custom: { adjustType:'none', adjustAmount:0, items: [], travelKm:0, travelDays:1, carePromo:false },
    generalAddons: { nonslip:false, nonslipM2:0, mvb:false, mvbM2:0, xtopcoat:false, xtopcoatM2:0, fastcure:false, fastcureCoats:'2', fastcureM2:0, turnup:false, turnupLm:0, silicone:false, silicLm:0, coving:false, covingLm:0, border:false, borderLm:0, kickboard:false, kickboardLm:0, logo:false, logoType:'150', stencil:false, stencilM2:0, stencilDiff:'25' },
    overrides: {},
    // Site step: what is filled in automatically (any manual change switches that one off)
    auto: { days:true, travel:true, waste:true },
    travel: { mode:'suburb', place:'', km:0 },
    offers: freshOffers(),
    accepted: null
  };
}
let S = freshState();


function setPath(obj, path, value) {
  const parts = path.split('.');
  let o = obj;
  for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
  o[parts[parts.length-1]] = value;
}
function getPath(obj, path) {
  return path.split('.').reduce(function(o,k){ return (o !== undefined && o !== null) ? o[k] : undefined; }, obj);
}
function subOfKey(key) {
  const k = String(key || '');
  if (/^(travel|waste|wasteRun)$/.test(k)) return 'site';
  if (/^comm-/.test(k)) return 'comm';
  if (/^(pw|pwPlan|pwUpsell|roofWash)/.test(k)) return 'pw';
  if (/^lm/.test(k)) return 'lm';
  if (/^demo/.test(k)) return 'demo';
  if (/^(joints|softcuts|silJoints|polyJoints|coreDrill)/.test(k)) return 'joints';
  if (/^(cracks|spall|skim|cancer|ramp)/.test(k)) return 'repairs';
  return 'floors';
}
const SEAL_TIERS = ['Same-Day Sealer','Premium Next-Day Sealer'];
function finishText(z) { return z && z.finish ? ' · ' + z.finish + ' finish' : ''; }
function noFlakeSys(sys) { sys = sys || ''; return sys === 'Metallic Internal' || sys === 'Microcement' || sys.indexOf('Solid Colour') === 0; }
function tierApplies(z) { return !!z && !!PRICE.epoxy[z.sys]; }
function isFlakeSys(z) { return !!z && /^(Flake|Quartz) /.test(z.sys || ''); }
function quoteFinishTier(z) { const t = zoneTier(z); return t === 'classic' && noFlakeSys(z.sys) ? '' : t; }
function migrateMicroZones() {
  if (!S.microZones) S.microZones = [];
  const keep = [];
  (S.epoxyZones || []).forEach(function(z) {
    if (z && z.sys === 'Microcement') {
      S.microZones.push({ name:z.name || '', area:z.area || 0, coat:z.coat || 'None', finish:z.finish || 'Matte', steel:false, benchtop:z.benchtop, walls:!!z.walls, wallM2:z.wallM2 || 0, wallRate:z.wallRate || '' });
      if (!S.services) S.services = {};
      S.services.micro = true;
    } else keep.push(z);
  });
  if (keep.length !== (S.epoxyZones || []).length) { S.epoxyZones = keep; if (!keep.length) S.services.epoxy = false; }
}
function normalizeEpoxyZone(z) {
  if (!z) return z;
  if (FINISH_TIERS.indexOf(z.tier) < 0) z.tier = 'classic';
  if (z.platCoats !== '2') z.platCoats = '1';
  const a = z.addons || (z.addons = {});
  if (tierApplies(z)) {
    if (a.fastcure) { z.tier = 'platinum'; z.platCoats = a.fastcureCoats === '1' ? '1' : '2'; a.fastcure = false; }
    if (z.tier === 'blackLabel') a.nonslip = false;
  }
  return z;
}
function zoneTier(z) { return tierApplies(z) ? z.tier : ''; }
function tierRate(z) {
  const t = zoneTier(z);
  if (t === 'platinum') return PRICE.fastcure[z.platCoats] || 0;
  return t ? (PRICE.finish[t] || 0) : 0;
}
function tierName(t) { return (PRICE.finishName && PRICE.finishName[t]) || t; }
function tierLine(z) {
  const t = zoneTier(z), area = z.area || 0, r = tierRate(z);
  if (!t || !(r > 0) || !(area > 0)) return null;
  return { label: tierName(t) + ' finish' + (t === 'platinum' ? ', ' + z.platCoats + ' coat' + (z.platCoats === '2' ? 's' : '') + ' polyaspartic topcoat' : '') + ' (' + area + 'm² @ $' + r + '/m²)', price: area * r };
}
function tierSpec(z) {
  const t = zoneTier(z), area = parseFloat(z.area) || 0;
  const extraCoat = t === 'gold' || t === 'blackLabel' ? 1 : 0;
  const floodL = t === 'blackLabel' ? Math.ceil(area * (PRICE.finish.floodLm2 || 0) * (1 + (PRICE.finish.floodWastePct || 0) / 100) * 10 - 1e-9) / 10 : 0;
  return { tier:t, extraCoat:extraCoat, extraDay: extraCoat > 0 && area > 0, floodL:floodL };
}
function zoneFloorRate(list, z) {
  if (list === 'epoxyZones') { let r = PRICE.epoxy[z.sys] || 85; if (!noFlakeSys(z.sys)) r += PRICE.flakeUp[z.flake] || 0; return r; }
  if (list === 'tintedZones') return PRICE.tintedPrep[z.prep] || 40;
  if (list === 'sealZones') return PRICE.seal[z.type] || 20;
  if (list === 'gsZones') return PRICE.gs[z.type] || 75;
  if (list === 'aquaZones') return PRICE.aqua;
  if (list === 'microZones') return microFloorRate(z);
  return 0;
}
function microFloorRate(z) { return z && z.wet ? (PRICE.microWet || 350) : (PRICE.micro || 250); }
function zoneWallDefault(list, z) {
  if (list === 'microZones') return z && z.wet ? (PRICE.microWet || 350) : (PRICE.microWall || 290);
  return zoneFloorRate(list, z);
}
function zoneWallRate(list, z) {
  const r = parseFloat(z.wallRate);
  return (z.wallRate !== '' && z.wallRate !== undefined && z.wallRate !== null && isFinite(r)) ? r : zoneWallDefault(list, z);
}
function wallM2(z) { return z && z.walls ? (parseFloat(z.wallM2) || 0) : 0; }
function wallAddon(list, z) {
  const m = wallM2(z);
  if (!(m > 0)) return null;
  const r = zoneWallRate(list, z);
  return { label:'Walls (' + m + 'm² @ $' + r + '/m²)', price: m * r };
}
function matteRate() {
  const m = PRICE.matte || {};
  const cost = parseFloat(m.kitCost) || 0, cov = parseFloat(m.kitM2) || 0, mk = parseFloat(m.markup) || 0;
  return cov > 0 ? Math.round(cost / cov * mk * 100) / 100 : 0;
}
function matteAddon(z) {
  if (!z || z.finish !== 'Matte') return null;
  const m2 = (z.area || 0) + wallM2(z);
  const r = matteRate();
  if (!(m2 > 0) || !(r > 0)) return null;
  return { label:'Matte Topcoat (' + m2 + 'm² @ $' + r.toFixed(2) + '/m²)', price: m2 * r };
}
function regroutPrice(z) {
  if (!z.regrout || !(z.regroutM2 > 0)) return 0;
  const surf = z.regroutSurface || 'porcelain';
  const opt = z.regroutOption || 'overtop';
  return z.regroutM2 * (PRICE.regrout[surf][opt] || 0);
}
function regroutLabel(z) {
  const surf = (z.regroutSurface === 'stone') ? 'Natural Stone' : 'Porcelain/Ceramic';
  const opt = (z.regroutOption === 'grindout') ? 'grind out & regrout' : 'grout over top';
  return 'Regrouting — ' + surf + ', ' + opt + ' (' + z.regroutM2 + 'm²)';
}
function sandtopLines(z) {
  const area = parseFloat(z.area) || 0, list = [];
  if (!(area > 0)) return { base:0, list:list };
  if (z.second) list.push({ label:'Second ' + (z.top === 'Polyaspartic Topcoat' ? 'polyaspartic' : 'UV') + ' topcoat (' + area + 'm² @ $' + PRICE.sandtopSecond[z.top] + '/m²)', price: area * (PRICE.sandtopSecond[z.top] || 0) });
  if (z.nonslip) list.push({ label:'Non-slip Aggregate', price: area * PRICE.addons.nonslip });
  if (z.pwFirst) list.push({ label:'Pressure clean first (' + area + 'm² @ $' + PRICE.pw['Standard'] + '/m²)', price: area * PRICE.pw['Standard'] });
  return { base: area * (PRICE.sandtop[z.top] || PRICE.sandtop['UV Topcoat']), list:list };
}
function paintArea(z) {
  const w = (z && z.walls) || [];
  if (w.length) return Math.round(w.reduce(function(t, x){ return t + (parseFloat(x.l) || 0) * (parseFloat(x.h) || 0); }, 0) * 100) / 100;
  return parseFloat(z && z.area) || 0;
}
function microLines(z) {
  const list = coatLines(z);
  if (z.steel) list.push({ label:'Stainless steel prep: degrease, abrade and metal primer', price: PRICE.steelPrep || 250 });
  const wa = wallAddon('microZones', z); if (wa) list.push(wa);
  return list;
}
function zoneDefaults(type) {
  if (type === 'epoxy') return { name:'', sys:'Flake Internal', flake:'Standard', conc:'Hard', coat:'None', area:0, finish:'Gloss', tier:'classic', platCoats:'1', walls:false, wallM2:0, wallRate:'',
    addons:{ nonslip:false, mvb:false, xtopcoat:false, fastcure:false, fastcureCoats:'2', turnup:false, turnupLm:0, silicone:false, silicLm:0, coving:false, covingLm:0, border:false, borderLm:0, kickboard:false, kickboardLm:0, logo:false, logoType:'150', stencil:false, stencilM2:0, stencilDiff:'25' } };
  if (type === 'tinted') return { name:'', prep:'Pressure Wash', colour:'', coats:'2', area:0, finish:'Gloss', walls:false, wallM2:0, wallRate:'' };
  if (type === 'seal') return { name:'', type:'Premium Next-Day Sealer', area:0, finish:'Matte', walls:false, wallM2:0, wallRate:'', regrout:false, regroutSurface:'porcelain', regroutOption:'overtop', regroutM2:0 };
  if (type === 'gs') return { name:'', type:'Premium Grind & Seal', area:0, coat:'None', nonslip:false, finish:'Matte', walls:false, wallM2:0, wallRate:'' };
  if (type === 'aqua') return { name:'', area:0, walls:false, wallM2:0, wallRate:'' };
  if (type === 'micro') return { name:'', area:0, coat:'None', finish:'Matte', steel:false, wet:false, walls:false, wallM2:0, wallRate:'' };
  if (type === 'spray') return { name:'', area:0, finish:'Standard', pattern:'', colour:'' };
  if (type === 'paint') return { name:'', area:0, walls:[], surface:'Bare', colour:'' };
  if (type === 'sandtop') return { name:'', area:0, top:'UV Topcoat', finish:'Gloss', second:false, nonslip:false, pwFirst:false };
  if (type === 'grind') return { name:'', type:'Light Surface Prep', area:0, mvb:false };
  if (type === 'polished') return { name:'', gloss:'Satin', area:0 };
  if (type === 'care') return { name:'', type:'Level 2 Refresh Coat', area:0, nonslip:false };
  if (type === 'shine') return { name:'', tier:'Standard — Clean, Apply & Light Buff', area:0 };
  if (type === 'pw') return { name:'', area:0 };
  if (type === 'comm') return { name:'', system:'Hychem Premium', floor:0, wall:0, coving:0, joints:0, jointType:'Hyflex NS', routing:false, qty:1 };
  return null;
}
const ZONE_LISTS = { micro:'microZones', spray:'sprayZones', paint:'paintZones', epoxy:'epoxyZones', tinted:'tintedZones', seal:'sealZones', gs:'gsZones', aqua:'aquaZones', grind:'grindZones', polished:'polishedZones', care:'careZones', shine:'shineZones', sandtop:'sandtopZones', pw:'pwZones', comm:'commAreas' };
function fitoutPrice() { const f = S.fitout || {}; return f.on ? PRICE.fitout.visit + (parseFloat(f.hours) || 0) * PRICE.fitout.hourly : 0; }
function fitoutSection() {
  const f = S.fitout || {};
  if (!f.on) return null;
  const h = parseFloat(f.hours) || 0, add = [{ label:'Return visit, walkthrough, dated photos and the first hour of touch ups', price: PRICE.fitout.visit }];
  if (h > 0) add.push({ label:'Extra touch ups (' + h + ' hr @ $' + PRICE.fitout.hourly + '/hr)', price: h * PRICE.fitout.hourly });
  return { key:'fitout', category:'🏗 Post Fit Out Check', zoneName:'',
    desc:'Once the other trades have finished we come back, walk the floor with you and touch up any marks so it is handed over looking brand new. Any further touch ups are $' + PRICE.fitout.hourly + ' per hour.',
    addons:add, subtotal: fitoutPrice() };
}
function fitoutTermsHTML() {
  const f = S.fitout || {};
  if (!f.trades) return '';
  return '<p style="font-size:11.5px;line-height:1.7;color:#333;margin-bottom:6px;"><strong>Other trades:</strong> our workmanship warranty covers our work, not damage caused by other trades after we hand over the floor. Floor protection (such as Ram Board) is to be laid by the builder or client before other trades start. ' +
    (f.on ? 'Your Post Fit Out Check is booked: once the trades are done we come back and touch up any marks.' : 'Add a Post Fit Out Check and we come back once the trades are done to touch up any marks.') + '</p>';
}
function generalAddonsList() {
  const g = S.generalAddons; const list = [];
  if (g.nonslip && g.nonslipM2 > 0) list.push({ label:'Non-slip Aggregate (' + g.nonslipM2 + 'm²)', price: g.nonslipM2*PRICE.addons.nonslip });
  if (g.mvb && g.mvbM2 > 0) list.push({ label:'Moisture Vapour Barrier (' + g.mvbM2 + 'm²)', price: g.mvbM2*PRICE.addons.mvb });
  if (g.xtopcoat && g.xtopcoatM2 > 0) list.push({ label:'Extra Topcoat (' + g.xtopcoatM2 + 'm²)', price: g.xtopcoatM2*PRICE.addons.xtopcoat });
  if (g.fastcure && g.fastcureM2 > 0) list.push({ label:'Fast-Cure Polyaspartic (' + g.fastcureCoats + ' Coat' + (g.fastcureCoats==='2'?'s':'') + ', ' + g.fastcureM2 + 'm²)', price: g.fastcureM2*(PRICE.fastcure[g.fastcureCoats]||40) });
  if (g.turnup && g.turnupLm > 0) list.push({ label:'Turn-ups 100mm (' + g.turnupLm + 'lm)', price: g.turnupLm*PRICE.addons.turnup });
  if (g.silicone && g.silicLm > 0) list.push({ label:'Silicone Bead (' + g.silicLm + 'lm)', price: g.silicLm*PRICE.addons.silicone });
  if (g.coving && g.covingLm > 0) list.push({ label:'Coving (' + g.covingLm + 'lm)', price: g.covingLm*PRICE.addons.coving });
  if (g.border && g.borderLm > 0) list.push({ label:'Border/Banding (' + g.borderLm + 'lm)', price: g.borderLm*PRICE.addons.border });
  if (g.kickboard && g.kickboardLm > 0) list.push({ label:'Supply and fit kickboards with silicone bead on the top edge (' + g.kickboardLm + 'lm)', price: g.kickboardLm*(PRICE.addons.kickboard||0) });
  if (g.logo) list.push({ label:'Vinyl Logo — ' + (PRICE.logo[g.logoType]||'').split('—')[0].trim(), price: parseFloat(g.logoType)||0 });
  if (g.stencil && g.stencilM2 > 0) list.push({ label:'Stencil (' + g.stencilM2 + 'm²)', price: g.stencilM2*(parseFloat(g.stencilDiff)||25) });
  return list;
}
function coreHolePrice(h) {
  const base = PRICE.coreDrill[h.size] || 220;
  const per = base + (h.pvc ? PRICE.coreDrillPvc : 0) + (h.silicone ? PRICE.coreDrillSilicone : 0);
  return per * (h.qty || 1);
}
function calcRamp(r) {
  const riseM = (r.rise||0) / 1000;
  const lengthM = (r.runM > 0) ? r.runM : riseM * (r.ratio||12);
  const footprintM2 = lengthM * (r.width||0);
  const avgThicknessMm = (r.rise||0) / 2;
  const material = r.material || 'epoxysand';
  if (material === 'rapidset') {
    const kgNeeded = PRICE.rampCoverage * avgThicknessMm * footprintM2;
    const buckets = kgNeeded > 0 ? Math.ceil(kgNeeded / PRICE.rampMortarBucketKg) : 0;
    const cost = buckets * PRICE.rampMortarBucketCost;
    return { material:material, lengthM:lengthM, footprintM2:footprintM2, kgNeeded:kgNeeded, buckets:buckets, materialsCost:cost, cost:cost };
  }
  // Epoxy + sand priced per litre of mortar: width x total run x half the rise (wedge taper).
  // Calibrated on Lawrence's Drewvale ramp: about 25L of mortar = 3L GP binder ($350/13L) + 1 bag each F4 and F6 ($30 each).
  const litres = footprintM2 * avgThicknessMm;
  const materialsCost = litres * PRICE.rampMixCostL;
  const tierL = PRICE.rampEpoxyTierL || 0;
  const byLitre = (tierL > 0 && litres > tierL)
    ? tierL * PRICE.rampEpoxyRateL + (litres - tierL) * PRICE.rampEpoxyRateL2
    : litres * PRICE.rampEpoxyRateL;
  const cost = litres > 0 ? Math.max(byLitre, PRICE.rampMin) : 0;
  return { minApplied: litres > 0 && byLitre < PRICE.rampMin, material:material, lengthM:lengthM, footprintM2:footprintM2, litres:litres, materialsCost:materialsCost, cost:cost };
}
function cancerPatchArea(p) { return ((p.lengthMm||0) * (p.widthMm||0) * (p.qty||1)) / 1e6; }
function cancerCalc() {
  let area = 0;
  S.cancerPatches.forEach(function(p){ area += cancerPatchArea(p); });
  const byArea = area * PRICE.cancer.rate;
  const base = area > 0 ? Math.max(byArea, PRICE.cancer.min) : 0;
  const rebar = base > 0 ? (S.cancerRebarLm||0) * PRICE.cancer.rebar : 0;
  return { area:area, byArea:byArea, base:base, minApplied: area > 0 && byArea < PRICE.cancer.min, rebar:rebar, total:base + rebar };
}
function cancerSection() {
  const c = cancerCalc();
  if (c.base <= 0) return null;
  const add = [];
  S.cancerPatches.forEach(function(p,i) {
    const a = cancerPatchArea(p);
    if (a <= 0) return;
    add.push({ label:(p.name||'Patch '+(i+1)) + ' — ' + p.lengthMm + ' × ' + p.widthMm + 'mm' + ((p.qty||1) > 1 ? ' × ' + p.qty : '') + ' (' + a.toFixed(3) + 'm²)', price:a*PRICE.cancer.rate });
  });
  if (c.minApplied) add.push({ label:'Minimum callout top-up ($' + PRICE.cancer.min + ' min)', price:c.base - c.byArea });
  if (c.rebar > 0) add.push({ label:'New rebar welded in — ' + S.cancerRebarLm + 'lm @ $' + PRICE.cancer.rebar + '/lm', price:c.rebar });
  return { key:'cancer', category:'🔧 Concrete Cancer Repair', zoneName:'', desc:'Chop out affected concrete, clean rebar, epoxy rust-inhibiting primer, patch · ' + c.area.toFixed(3) + 'm² total', addons:add, subtotal:c.total };
}
function pwTier() { return S.pwJob.oil ? 'Heavy' : S.pwJob.tier; }
function pwRateFor(tier) { return PRICE.pw[tier] || PRICE.pw['Standard']; }
function pwBulkM2(tier, area) {
  const b = PRICE.pwBulk || {};
  return (tier === 'Standard' && b.over > 0 && b.rate > 0 && area > b.over) ? r2(area - b.over) : 0;
}
function pwCalc() {
  let area = 0;
  S.pwZones.forEach(function(z){ area += (z.area||0); });
  const tier = pwTier();
  const rate = pwRateFor(tier);
  const bulkM2 = pwBulkM2(tier, area);
  const byArea = (area - bulkM2) * rate + bulkM2 * (bulkM2 > 0 ? PRICE.pwBulk.rate : 0);
  const wash = area > 0 ? Math.max(byArea, PRICE.pwMin) : 0;
  const aqua = (S.pwJob.aqua && area > 0) ? area * PRICE.pwAqua : 0;
  return { area:area, tier:tier, rate:rate, bulkM2:bulkM2, byArea:byArea, wash:wash, minApplied: area > 0 && byArea < PRICE.pwMin, aqua:aqua, total:wash + aqua };
}
function pwSection() {
  const c = pwCalc();
  if (c.total <= 0) return null;
  const add = [];
  if (c.bulkM2 > 0) {
    const first = r2(c.area - c.bulkM2);
    add.push({ label:'First ' + first + 'm² @ $' + c.rate + '/m²', price:first*c.rate });
    add.push({ label:'Next ' + c.bulkM2 + 'm² @ $' + PRICE.pwBulk.rate + '/m²', price:c.bulkM2*PRICE.pwBulk.rate });
  } else S.pwZones.forEach(function(z,i) {
    if (!(z.area > 0)) return;
    add.push({ label:(z.name||'Area '+(i+1)) + ' — ' + z.area + 'm² @ $' + c.rate + '/m²', price:z.area*c.rate });
  });
  if (c.minApplied) add.push({ label:'Minimum callout top-up ($' + PRICE.pwMin + ' min)', price:c.wash - c.byArea });
  if (c.aqua > 0) add.push({ label:'AquaSeal after wash — ' + c.area + 'm² @ $' + PRICE.pwAqua + '/m²', price:c.aqua });
  return { key:'pw', category:'🧼 Pressure Washing', zoneName:'', desc:c.tier + ' tier (' + PRICE.pwDesc[c.tier].toLowerCase() + ')' + (S.pwJob.oil ? ', oil stains' : '') + ' · ' + c.area + 'm²', addons:add, subtotal:c.total };
}
function r2(n) { return Math.round(n * 100) / 100; }
function totalsOf(ex) { const e = r2(ex), inc = r2(ex * 1.1); return { ex:e, gst:r2(inc - e), inc:inc }; }
function pwPlanCalc() {
  if (priceHeld() && S.acceptedPrice.plan && S.acceptedPrice.planFor === planKey()) return S.acceptedPrice.plan;
  const p = S.pwPlan || freshState().pwPlan;
  const f = PRICE.pwPlan[p.freq] || PRICE.pwPlan['Six Monthly'];
  const rate = PRICE.pw[p.tier] || PRICE.pw['Standard'];  // plan visits keep the per-visit tier rate (no over 100m² rate)
  const area = parseFloat(p.area) || 0;
  const full = area * rate;
  const byArea = full * (1 - f.disc);
  const perVisit = area > 0 ? Math.max(byArea, PRICE.pwMin) : 0;
  const rewardVisit = area > 0 ? Math.max(full * (1 - 2 * f.disc), PRICE.pwMin) : 0;
  const credit = (p.reward && area > 0) ? Math.max(0, perVisit - rewardVisit) : 0;
  const annual = perVisit * f.visits;
  const monthly = r2(annual / 12);
  const upfront = r2(annual * (1 - PRICE.pwPlanUpfront));
  const minVisits = Math.round(f.visits * f.months / 12);
  return { on: !!p.enabled && area > 0, area:area, freq:p.freq, tier:p.tier, rate:rate, disc:f.disc, visits:f.visits,
    full:full, byArea:byArea, perVisit:perVisit, minApplied: area > 0 && byArea < PRICE.pwMin,
    reward: !!p.reward, rewardDisc: 2 * f.disc, rewardVisit:rewardVisit, credit:credit,
    annual:annual, monthly:monthly, monthlyInc: r2(annual * 1.1 / 12),
    upfront:upfront, upfrontInc: r2(annual * (1 - PRICE.pwPlanUpfront) * 1.1),
    minMonths:f.months, minVisits:minVisits, termValue: perVisit * minVisits - credit };
}
function pwPlanDocHTML(withBreakdown) {
  const c = pwPlanCalc();
  if (!c.on) return '';
  const freqTxt = { 'Monthly':'a maintenance clean every month', 'Quarterly':'four maintenance cleans a year, one every three months', 'Six Monthly':'two maintenance cleans a year, one every six months', 'Annual':'a maintenance clean every year' }[c.freq] || '';
  const pay = (S.pwPlan && S.pwPlan.pay) || 'Client Chooses';
  const save = Math.round(PRICE.pwPlanUpfront*100);
  let rows = '';
  if (pay === 'Monthly') rows = '<div class="payment-row due"><div>Plan Price, Paid Monthly (Inc GST)</div><div class="p-amount">' + fmt(c.monthlyInc) + ' per month</div></div>';
  else if (pay === 'Yearly Upfront') rows = '<div class="payment-row due"><div>Plan Price, Paid Yearly Upfront with ' + save + '% Saving (Inc GST)</div><div class="p-amount">' + fmt(c.upfrontInc) + ' per year</div></div>';
  else rows = '<div class="payment-row due"><div>Pay Monthly (Inc GST)</div><div class="p-amount">' + fmt(c.monthlyInc) + ' per month</div></div>' +
    '<div class="payment-row"><div>Or Pay Yearly Upfront and Save ' + save + '% (Inc GST)</div><div class="p-amount">' + fmt(c.upfrontInc) + ' per year</div></div>';
  if (withBreakdown) rows += '<div class="payment-row"><div>Per Visit (Ex GST), ' + c.visits + ' visit' + (c.visits>1?'s':'') + ' a year</div><div class="p-amount">' + fmt(c.perVisit) + '</div></div>' +
    '<div class="payment-row"><div>Annual (Ex GST)</div><div class="p-amount">' + fmt(c.annual) + '</div></div>';
  if (c.credit > 0) rows += '<div class="payment-row"><div><strong>Sign Up Bonus:</strong> your second visit is ' + Math.round(c.rewardDisc*100) + '% off, credited to that visit\'s bill</div><div class="p-amount">' + fmt(c.credit * 1.1) + ' off</div></div>';
  rows += '<div class="payment-row"><div>Minimum Commitment</div><div class="p-amount">' + c.minMonths + ' months (' + c.minVisits + ' visits)</div></div>';
  return '<div class="payment-box" style="margin-top:16px;"><div class="payment-title">Poxit Pressure Clean Plan: ' + c.freq + '</div>' +
    '<p style="font-size:11.5px;line-height:1.7;color:#333;margin-bottom:8px;">Keep your ' + c.area + 'm² looking freshly cleaned all year round with ' + freqTxt + ', booked in for you so you never have to think about it.</p>' +
    rows +
    '<p style="font-size:10.5px;line-height:1.6;color:#555;margin-top:8px;">The plan covers routine maintenance cleaning. Your first visit is charged at full price as quoted above. If a surface has built up substantial dirt or staining between visits, an additional charge may apply on the day where deemed necessary, and we will always let you know before any extra work goes ahead. Full terms are set out in the Poxit Pressure Clean Plan Agreement.</p></div>';
}
function lmRate(type) {
  const it = PRICE.lmItems[type];
  if (!it) return 0;
  const base = it[S.lmJob.material] || 0;
  return (S.lmJob.remark && it.remark) ? Math.round(base * PRICE.lmRemark * 100) / 100 : base;
}
function lmCalc() {
  let byItems = 0;
  S.lmLines.forEach(function(l){ byItems += (parseFloat(l.qty)||0) * lmRate(l.type); });
  const total = byItems > 0 ? Math.max(byItems, PRICE.lmMin) : 0;
  return { byItems:byItems, total:total, minApplied: byItems > 0 && byItems < PRICE.lmMin };
}
function lmSection() {
  const c = lmCalc();
  if (c.total <= 0) return null;
  const add = [];
  S.lmLines.forEach(function(l, i) {
    const q = parseFloat(l.qty) || 0;
    if (!(q > 0)) return;
    const it = PRICE.lmItems[l.type];
    add.push({ label:it.label + (l.name ? ' (' + l.name + ')' : '') + ' — ' + q + ' ' + it.unit + ' @ $' + lmRate(l.type) + '/' + it.unit, price:q * lmRate(l.type) });
  });
  if (c.minApplied) add.push({ label:'Minimum callout top-up ($' + PRICE.lmMin + ' min)', price:c.total - c.byItems });
  return { key:'lm', category:'🦺 Line Marking', zoneName:'', desc:S.lmJob.material + ' line marking' + (S.lmJob.remark ? ', re-mark over existing layout' : ', new set-out'), addons:add, subtotal:c.total };
}
function jobGrindArea() {
  let a = 0;
  ['epoxyZones','gsZones','grindZones','polishedZones'].forEach(function(l){ S[l].forEach(function(z){ if (!isOnsiteZone(z)) a += (z.area||0); }); });
  S.tintedZones.forEach(function(z){ if (z.prep === 'Grind Prep' && !isOnsiteZone(z)) a += (z.area||0); });
  (S.commAreas || []).forEach(function(c){ a += commNum(c.floor) * commQty(c); });
  return Math.round(a*100)/100;
}
function autoFlags() {
  if (!S.auto || typeof S.auto !== 'object') S.auto = { days:false, travel:false, waste:false };
  return S.auto;
}
const DAY_RULES = {
  epoxy:[2,80], metallic:[3,60], solidNoTop:[1,80], tinted:[1,100], sealSame:[1,150], sealNext:[2,150],
  gs:[2,80], grind:[1,80], polished:[3,60], aqua:[1,200], care:[1,100], shine:[1,150], sandtop:[1,150], spray:[2,80], paint:[1,80], comm:[3,60], pw:[1,300]
};
function daysFor(rule, m2) {
  if (!(m2 > 0)) return 0;
  const r = DAY_RULES[rule];
  return r[0] + Math.max(0, Math.ceil((m2 - r[1]) / r[1] - 1e-9));
}
function sumArea(list, filter) {
  let t = 0;
  (S[list] || []).forEach(function(z){ if (!isOnsiteZone(z) && (!filter || filter(z))) t += (parseFloat(z.area) || 0) + wallM2(z); });
  return Math.round(t*100)/100;
}
function estimateDays() {
  const parts = [];
  function add(label, rule, m2) { const d = daysFor(rule, m2); if (d > 0) parts.push({ label:label, m2:m2, days:d }); }
  add('Metallic epoxy', 'metallic', sumArea('epoxyZones', function(z){ return z.sys === 'Metallic Internal' || z.sys === 'Microcement'; }));
  add('Solid colour, no topcoat', 'solidNoTop', sumArea('epoxyZones', function(z){ return z.sys === 'Solid Colour — No Topcoat'; }));
  add('Epoxy', 'epoxy', sumArea('epoxyZones', function(z){ return z.sys !== 'Metallic Internal' && z.sys !== 'Microcement' && z.sys !== 'Solid Colour — No Topcoat'; }));
  add('Tinted seal', 'tinted', sumArea('tintedZones'));
  add('Same-day seal', 'sealSame', sumArea('sealZones', function(z){ return z.type !== 'Premium Next-Day Sealer'; }));
  add('Premium next-day seal', 'sealNext', sumArea('sealZones', function(z){ return z.type === 'Premium Next-Day Sealer'; }));
  add('Grind & seal', 'gs', sumArea('gsZones'));
  add('Grinding', 'grind', sumArea('grindZones'));
  add('Polished concrete', 'polished', sumArea('polishedZones'));
  add('AquaSeal', 'aqua', sumArea('aquaZones'));
  add('Microcement', 'metallic', sumArea('microZones'));
  add('Spraycrete', 'spray', sumArea('sprayZones'));
  add('Wall painting', 'paint', Math.round((S.paintZones || []).reduce(function(t, z){ return t + paintArea(z); }, 0) * 100) / 100);
  add('Care plan refresh', 'care', sumArea('careZones'));
  add('Grip & shine', 'shine', sumArea('shineZones'));
  add('Sanding and topcoat', 'sandtop', sumArea('sandtopZones'));
  let comm = 0; (S.commAreas || []).forEach(function(c){ comm += (commNum(c.floor) + commNum(c.wall)) * commQty(c); });
  add('Commercial system', 'comm', Math.round(comm*100)/100);
  add('Pressure washing', 'pw', sumArea('pwZones'));
  let days = parts.reduce(function(m, x){ return Math.max(m, x.days); }, 0);
  const tierDay = (S.epoxyZones || []).filter(function(z){ return !isOnsiteZone(z) && tierSpec(z).extraDay; });
  if (days > 0 && tierDay.length) {
    days += 1;
    parts.push({ label: tierDay.map(function(z){ return tierName(z.tier); }).filter(function(v, k, arr){ return arr.indexOf(v) === k; }).join(' and ') + ' finish extra coat', m2:0, days:1, extra:true });
  }
  const d = S.demo || {};
  const heavyDemo = (parseFloat(d.tile)||0) + (parseFloat(d.tileMosaic)||0) + (parseFloat(d.vinyl)||0) + (parseFloat(d.kitchenArea)||0);
  if (heavyDemo > 20) { days += 1; parts.push({ label:'Tile, vinyl or kitchen removal first', m2:heavyDemo, days:1, extra:true }); }
  if (days === 0) {
    const other = (S.lmLines || []).length || (S.cracks || []).length || (S.joints || []).length || (S.softCuts || []).length ||
      (S.coreHoles || []).length || (S.ramps || []).length || (S.cancerPatches || []).length || (S.skim && S.skim.area > 0) || heavyDemo > 0;
    if (other) parts.push({ label:'Repairs, joints or line marking', m2:0, days:1 });
    days = 1;
  }
  return { days: days, parts: parts };
}
function travelOneWayKm() {
  const t = S.travel || {};
  if (t.mode === 'custom') return parseFloat(t.km) || 0;
  const d = PRICE.suburbKm[S.client.suburb];
  return d === undefined ? 0 : d;
}
function travelBillableAuto() {
  return Math.max(0, +(travelOneWayKm() - PRICE.travelFreeKm).toFixed(1));
}
function wasteAuto() {
  const m2 = jobGrindArea();
  let tier = 'Light';
  const heavy = S.epoxyZones.concat(S.gsZones || [], S.grindZones || [], S.polishedZones || [], S.tintedZones || []).some(function(z){ return hasCoat(z, 'Epoxy Removal'); }) || S.grindZones.some(function(z){ return /^Heavy/.test(z.type); });
  const med = S.epoxyZones.concat(S.gsZones || [], S.grindZones || [], S.polishedZones || [], S.tintedZones || []).some(function(z){ return hasCoat(z, 'Single Paint') || hasCoat(z, 'Multi-Paint'); }) || S.grindZones.some(function(z){ return /^Medium/.test(z.type); });
  if (heavy) tier = 'Heavy'; else if (med) tier = 'Medium';
  return { m2: m2, tier: tier, runs: Math.max(1, Math.ceil(m2 / 150)) };
}
function applyAutoSite() {
  if (priceHeld()) return;   // accepted: days, travel, waste and tip runs stay as they were agreed
  const a = autoFlags();
  if (!S.travel) S.travel = { mode:'suburb', place:'', km:0 };
  if (S.travel.mode === 'custom') S.client.suburb = S.travel.place || '';
  if (a.days) S.custom.travelDays = estimateDays().days;
  if (a.travel) S.custom.travelKm = travelBillableAuto();
  if (a.waste) {
    const w = wasteAuto();
    S.waste.enabled = w.m2 > 0; S.waste.m2 = w.m2; S.waste.tier = w.tier; S.waste.runs = w.runs; S.waste.runFee = false;   // tip run is a manual toggle: waste usually goes out with a later run
  }
}
function wasteSections() {
  const w = S.waste, out = [];
  if (!w.enabled) return out;
  const rate = PRICE.waste[w.tier] || 0;
  const fee = (w.m2||0) * rate;
  if (fee > 0) out.push({ key:'waste', category:'🚛 Waste Disposal', zoneName:'', desc:w.tier + ' grind · ' + w.m2 + 'm² @ $' + rate + '/m²', addons:[], subtotal:fee });
  const runs = Math.max(0, Math.round(w.runs||0));
  if (w.runFee && runs > 0) out.push({ key:'wasteRun', category:'🚛 Disposal Run Travel', zoneName:'', desc:runs + ' tip run' + (runs===1?'':'s') + ' @ $' + PRICE.wasteRun + '/run', addons:[], subtotal:runs*PRICE.wasteRun });
  return out;
}
function epoxyZoneTotal(z) { const b = epoxyZoneBase(z); return b + benchtopTopUp(z, b); }
function epoxyZoneBase(z) {
  normalizeEpoxyZone(z);
  const area = z.area || 0;
  const a = z.addons;
  let rate = PRICE.epoxy[z.sys] || 85;
  if (!noFlakeSys(z.sys)) rate += PRICE.flakeUp[z.flake] || 0;
  rate += PRICE.conc[z.conc] || 0;
  rate += coatRate(z);
  let total = area * rate + tileOverlayTopUp(z);
  const tl = tierLine(z); if (tl) total += tl.price;
  if (a.nonslip && zoneTier(z) !== 'blackLabel') total += area * PRICE.addons.nonslip;
  if (a.mvb) total += area * PRICE.addons.mvb;
  if (a.xtopcoat) total += area * PRICE.addons.xtopcoat;
  if (a.glitter) total += area * PRICE.addons.glitter;
  if (a.fastcure) total += area * (PRICE.fastcure[a.fastcureCoats] || 40);
  if (a.turnup) total += (a.turnupLm||0) * PRICE.addons.turnup;
  if (a.silicone) total += (a.silicLm||0) * PRICE.addons.silicone;
  if (a.coving) total += (a.covingLm||0) * PRICE.addons.coving;
  if (a.border) total += (a.borderLm||0) * PRICE.addons.border;
  if (a.kickboard) total += (a.kickboardLm||0) * (PRICE.addons.kickboard||0);
  if (a.logo) total += parseFloat(a.logoType) || 0;
  if (a.stencil) total += (a.stencilM2||0) * (parseFloat(a.stencilDiff)||25);
  const wa = wallAddon('epoxyZones', z); if (wa) total += wa.price;
  const ma = matteAddon(z); if (ma) total += ma.price;
  return total;
}
function isBenchtop(z) { return !!z && (z.benchtop === true || (z.benchtop === undefined && /bench/i.test(z.name || '') && (parseFloat(z.area) || 0) > 0)); }
function benchtopTopUp(z, total) {
  if (!isBenchtop(z) || !((parseFloat(z.area) || 0) > 0)) return 0;
  return Math.max(0, (PRICE.benchtopMin || 0) - total);
}
function epoxyHasExtras(z) {
  const a = (z && z.addons) || {};
  return (a.turnup && a.turnupLm > 0) || (a.coving && a.covingLm > 0) || (a.silicone && a.silicLm > 0) || (a.border && a.borderLm > 0) ||
    (a.kickboard && a.kickboardLm > 0) || !!a.logo || (a.stencil && a.stencilM2 > 0);
}
function coatList(z) {
  return String((z && z.coat) || 'None').split(' + ').filter(function(k){ return k && k !== 'None' && PRICE.coat[k] !== undefined; });
}
function hasCoat(z, k) { return coatList(z).indexOf(k) > -1; }
function coatRate(z) { return coatList(z).reduce(function(t, k){ return t + (PRICE.coat[k] || 0); }, 0); }
function coatLines(z) {
  const area = (z && z.area) || 0; const list = [];
  coatList(z).forEach(function(k) {
    if (k === 'Over Existing Tiles') { if (area > 0) list.push({ label:'Over existing tiles: grind the tile glaze, fill the grout lines and prime (' + area + 'm² @ $' + PRICE.coat[k] + '/m²' + (tileOverlayTopUp(z) > 0 ? ', $' + PRICE.tileOverlayMin + ' minimum' : '') + ')', price: area*PRICE.coat[k] + tileOverlayTopUp(z) }); }
    else if (PRICE.coat[k] > 0) list.push({ label: k + ' (Coating Removal)', price: area*PRICE.coat[k] });
  });
  return list;
}
function tintedLines(z) {
  const area = z.area || 0; const list = [];
  if (z.coats === '3' && area > 0) list.push({ label:'3rd Coat', price: area*10 });
  coatLines(z).forEach(function(x){ list.push(x); });
  if (z.nonslip && area > 0) list.push({ label:'Non-slip Aggregate', price: area*PRICE.addons.nonslip });
  const wa = wallAddon('tintedZones', z); if (wa) list.push(wa);
  return list;
}
function tileOverlayTopUp(z) {
  if (!z || !hasCoat(z, 'Over Existing Tiles')) return 0;
  const area = parseFloat(z.area) || 0;
  if (!(area > 0)) return 0;
  return Math.max(0, (PRICE.tileOverlayMin || 0) - area * (PRICE.coat['Over Existing Tiles'] || 0));
}
function epoxyAddonsList(z) {
  normalizeEpoxyZone(z);
  const area = z.area || 0; const a = z.addons; const list = [];
  const tl = tierLine(z); if (tl) list.push(tl);
  if (PRICE.conc[z.conc] > 0) list.push({ label:'Soft Concrete + Densifier', price: area*PRICE.conc[z.conc] });
  coatLines(z).forEach(function(x){ list.push(x); });
  if (a.nonslip && zoneTier(z) !== 'blackLabel') list.push({ label:'Non-slip Aggregate', price: area*PRICE.addons.nonslip });
  if (a.mvb) list.push({ label:'Moisture Vapour Barrier', price: area*PRICE.addons.mvb });
  if (a.xtopcoat) list.push({ label:'Extra Topcoat (Smoothness)', price: area*PRICE.addons.xtopcoat });
  if (a.glitter) list.push({ label:'Glitter in the Topcoat', price: area*PRICE.addons.glitter });
  if (a.fastcure) list.push({ label:'Fast-Cure Polyaspartic (' + a.fastcureCoats + ' Coat' + (a.fastcureCoats==='2'?'s':'') + ')', price: area*(PRICE.fastcure[a.fastcureCoats]||40) });
  if (a.turnup && a.turnupLm > 0) list.push({ label:'Turn-ups 100mm (' + a.turnupLm + 'lm)', price: a.turnupLm*PRICE.addons.turnup });
  if (a.silicone && a.silicLm > 0) list.push({ label:'Silicone Bead (' + a.silicLm + 'lm)', price: a.silicLm*PRICE.addons.silicone });
  if (a.coving && a.covingLm > 0) list.push({ label:'Coving (' + a.covingLm + 'lm)', price: a.covingLm*PRICE.addons.coving });
  if (a.border && a.borderLm > 0) list.push({ label:'Border/Banding (' + a.borderLm + 'lm)', price: a.borderLm*PRICE.addons.border });
  if (a.kickboard && a.kickboardLm > 0) list.push({ label:'Supply and fit kickboards with silicone bead on the top edge (' + a.kickboardLm + 'lm)', price: a.kickboardLm*(PRICE.addons.kickboard||0) });
  if (a.logo) list.push({ label:'Vinyl Logo — ' + (PRICE.logo[a.logoType]||'').split('—')[0].trim(), price: parseFloat(a.logoType)||0 });
  if (a.stencil && a.stencilM2 > 0) list.push({ label:'Stencil (' + a.stencilM2 + 'm²)', price: a.stencilM2*(parseFloat(a.stencilDiff)||25) });
  const wa = wallAddon('epoxyZones', z); if (wa) list.push(wa);
  const ma = matteAddon(z); if (ma) list.push(ma);
  const bt = benchtopTopUp(z, epoxyZoneBase(z)); if (bt > 0) list.push({ label:'Benchtop minimum charge ($' + PRICE.benchtopMin + ')', price: bt });
  return list;
}
function buildSections() {
  if (priceHeld()) return heldSections();
  if (priceOpened()) return openedSections();
  return liveSections();
}
function liveSections() {
  const onsite = {}; onsiteZones().forEach(function(o){ onsite[o.key] = 1; });
  const yrs = warrantyYears();
  return applyLineEdits(buildSectionsRaw()).filter(function(x){ return !onsite[x.key]; }).map(function(x) {
    if (WARRANTY_KEY_RE.test(x.key)) x.warranty = 'Workmanship warranty: ' + yrs + ' year' + (yrs > 1 ? 's' : '');
    return x;
  });
}
function buildSectionsRaw() {
  applyAutoSite();
  const sections = [];
  S.epoxyZones.forEach(function(z,i) {
    if (!z.area && !wallM2(z) && !epoxyHasExtras(z)) return;
    let desc = z.sys;
    if (!noFlakeSys(z.sys) && z.flake !== 'Standard') desc += ' — ' + z.flake;
    if (z.colour && String(z.colour).trim()) desc += ' · Colour: ' + String(z.colour).trim();
    if (!z.area && !wallM2(z)) desc = 'Edges and add ons';
    else desc += ' · ' + (z.area || 0) + 'm²' + finishText(z) + (z.sys === 'Microcement' ? '' : ' · Diamond Grind Included');
    const t = quoteFinishTier(z);
    sections.push({ key:'epoxy-'+i, category:'🪨 Epoxy Floor System', zoneName:z.name||('Zone '+(i+1)), desc:desc, addons:epoxyAddonsList(z), subtotal:epoxyZoneTotal(z),
      finish: t ? { tier:t, name:tierName(t), desc:PRICE.finishDesc[t] || '' } : null });
  });
  S.tintedZones.forEach(function(z,i) {
    if (!z.area && !wallM2(z)) return;
    const area = z.area || 0;
    const rate = PRICE.tintedPrep[z.prep] || 40;
    const addons = tintedLines(z);
    sections.push({ key:'tinted-'+i, category:'🎨 Tinted Sealant', zoneName:z.name||('Zone '+(i+1)), desc:z.prep + ' + Tinted Seal · ' + (z.colour||'Colour TBC') + ' · ' + z.coats + ' coats · ' + area + 'm²' + finishText(z), addons:addons, subtotal:area*rate + addons.reduce(function(t, x){ return t + x.price; }, 0) });
  });
  S.sealZones.forEach(function(z,i) {
    if (!z.area && !wallM2(z)) return;
    var area = z.area || 0;
    var rate = PRICE.seal[z.type] || 20;
    var min = PRICE.sealMin[z.type] || 0;
    var sub = area > 0 ? Math.max(area*rate, min) : 0;
    var rg = regroutPrice(z);
    var addons = [];
    if (rg > 0) addons.push({ label:regroutLabel(z), price:rg });
    var wa = wallAddon('sealZones', z); if (wa) addons.push(wa);
    sections.push({ key:'seal-'+i, category:'💧 Cleaning &amp; Sealing', zoneName:z.name||('Zone '+(i+1)), desc:z.type + ' · ' + area + 'm²' + (area > 0 && area*rate < min ? ' (min charge $' + min + ')' : '') + finishText(z), addons:addons, subtotal:sub + rg + (wa?wa.price:0) });
  });
  S.gsZones.forEach(function(z,i) {
    if (!z.area && !wallM2(z)) return;
    var area = z.area || 0;
    var rate = PRICE.gs[z.type] || 75;
    var min = PRICE.gsMin[z.type] || 0;
    var sub = area > 0 ? Math.max(area*rate, min) : 0;
    var wa = wallAddon('gsZones', z);
    var gsAdd = coatLines(z).filter(function(x){ return !/^Over existing tiles/.test(x.label); });
    if (z.nonslip && area > 0) gsAdd.push({ label:'Non-slip Aggregate', price: area*PRICE.addons.nonslip });
    if (wa) gsAdd.push(wa);
    sections.push({ key:'gs-'+i, category:'🪓 Grind &amp; Seal', zoneName:z.name||('Zone '+(i+1)), desc:z.type + ' · ' + area + 'm²' + (area > 0 && area*rate < min ? ' (min charge $' + min + ')' : '') + finishText(z), addons:gsAdd, subtotal:sub + gsAdd.reduce(function(t, x){ return t + x.price; }, 0) });
  });
  (function(){
    const mc = [];
    (S.microZones || []).forEach(function(z,i) {
      if (!z.area && !wallM2(z)) return;
      const area = z.area || 0;
      const addons = microLines(z);
      const rate = microFloorRate(z);
      let sub = area * rate + addons.reduce(function(t, x){ return t + x.price; }, 0);
      const bt = benchtopTopUp(z, sub); if (bt > 0) { addons.push({ label:'Benchtop minimum charge ($' + PRICE.benchtopMin + ')', price: bt }); sub += bt; }
      mc.push({ key:'micro-'+i, category:'🪣 Microcement', zoneName:z.name||('Zone '+(i+1)), desc:'Solidro by Ideal Work · ' + (z.wet ? 'Shower or wet area · ' : '') + area + 'm²' + finishText(z) + (z.wet ? ' · Waterproofing membrane by a licensed waterproofer, not included' : ''), addons:addons, subtotal:sub });
    });
    const tot = mc.reduce(function(t,x){ return t + x.subtotal; }, 0);
    if (mc.length && tot > 0 && tot < PRICE.microMin) {
      mc[0].addons = mc[0].addons.concat([{ label:'Microcement minimum job charge ($' + PRICE.microMin.toLocaleString() + ')', price: PRICE.microMin - tot }]);
      mc[0].subtotal += PRICE.microMin - tot;
    }
    mc.forEach(function(x){ sections.push(x); });
  })();
  (function(){
    const sp = [];
    (S.sprayZones || []).forEach(function(z,i) {
      const area = parseFloat(z.area) || 0;
      if (!(area > 0)) return;
      const fin = z.finish === 'Stencil' ? 'Stencil' : 'Standard';
      const rate = PRICE.spray[fin] || PRICE.spray.Standard;
      const desc = 'Spray on resurfacing over the existing concrete, finished and sealed · ' + (fin === 'Stencil' ? 'Stencil pattern' + (z.pattern ? ': ' + z.pattern : '') : 'Plain finish') + (z.colour ? ' · Colour: ' + z.colour : '') + ' · ' + area + 'm²';
      sp.push({ key:'spray-'+i, category:'🧱 Spraycrete Resurfacing', zoneName:z.name||('Zone '+(i+1)), desc:desc, addons:[], subtotal:area * rate });
    });
    const tot = sp.reduce(function(t,x){ return t + x.subtotal; }, 0);
    if (sp.length && tot < PRICE.sprayMin) {
      sp[0].addons = [{ label:'Spraycrete minimum job charge ($' + PRICE.sprayMin.toLocaleString() + ')', price: PRICE.sprayMin - tot }];
      sp[0].subtotal += PRICE.sprayMin - tot;
    }
    sp.forEach(function(x){ sections.push(x); });
  })();
  (function(){
    const pt = [];
    (S.paintZones || []).forEach(function(z,i) {
      const area = paintArea(z);
      if (!(area > 0)) return;
      const bare = z.surface !== 'Painted';
      const rate = PRICE.paint[bare ? 'Bare' : 'Painted'];
      const desc = (bare ? 'Bare block or render · Sealer and primer coat plus two top coats' : 'Previously painted walls · Two top coats') + (z.colour ? ' · Colour: ' + z.colour : '') + ' · ' + area + 'm² of wall';
      pt.push({ key:'paint-'+i, category:'🖌 Wall Painting', zoneName:z.name||('Zone '+(i+1)), desc:desc, addons:[], subtotal:area * rate });
    });
    const tot = pt.reduce(function(t,x){ return t + x.subtotal; }, 0);
    if (pt.length && tot < PRICE.paintMin) {
      pt[0].addons = [{ label:'Wall painting minimum job charge ($' + PRICE.paintMin + ')', price: PRICE.paintMin - tot }];
      pt[0].subtotal += PRICE.paintMin - tot;
    }
    pt.forEach(function(x){ sections.push(x); });
  })();
  S.aquaZones.forEach(function(z,i) {
    if (!z.area && !wallM2(z)) return;
    var area = z.area || 0;
    var wa = wallAddon('aquaZones', z);
    sections.push({ key:'aqua-'+i, category:'🌧 AquaSeal Penetrating Sealer', zoneName:z.name||('Zone '+(i+1)), desc:area + 'm²', addons:wa ? [wa] : [], subtotal:area*PRICE.aqua + (wa?wa.price:0) });
  });
  (function(){
    const st = [];
    (S.sandtopZones || []).forEach(function(z,i) {
      const L = sandtopLines(z);
      if (!(L.base > 0)) return;
      const area = parseFloat(z.area) || 0;
      st.push({ key:'sandtop-'+i, category:'🔁 Sanding &amp; Topcoat', zoneName:z.name||('Zone '+(i+1)),
        desc: area + 'm² · ' + (z.top === 'Polyaspartic Topcoat' ? 'Existing floor machine sanded and cleaned, then recoated with a fast curing polyaspartic topcoat' : 'Existing floor machine sanded and cleaned, then recoated with a fresh UV stable topcoat') + finishText(z),
        addons:L.list, subtotal: L.base + L.list.reduce(function(t,x){ return t + x.price; }, 0) });
    });
    const tot = st.reduce(function(t,x){ return t + x.subtotal; }, 0);
    if (st.length && tot < PRICE.sandtopMin) {
      st[0].addons = st[0].addons.concat([{ label:'Minimum job charge ($' + PRICE.sandtopMin + ')', price: PRICE.sandtopMin - tot }]);
      st[0].subtotal += PRICE.sandtopMin - tot;
    }
    st.forEach(function(x){ sections.push(x); });
  })();
  let gSub = 0; const gAdd = [];
  S.grindZones.forEach(function(z,i) {
    if (!z.area) return;
    const nm = z.name||'Zone '+(i+1), own = [{ label:z.type + ' — ' + nm + ' (' + z.area + 'm²)', price:z.area*(PRICE.grindType[z.type]||40) }];
    if (z.mvb) own.push({ label:'MVB — ' + nm, price:z.area*PRICE.grindMvb });
    coatLines(z).forEach(function(x){ if (!/^Over existing tiles/.test(x.label)) own.push({ label:x.label + ' — ' + nm, price:x.price }); });
    // added on site: its own line, so it goes on as a variation instead of into the original price
    if (isOnsiteZone(z)) { sections.push({ key:'grind-'+i, category:'⚙️ Concrete Grinding', zoneName:nm, desc:z.area + 'm²', addons:own, subtotal:own.reduce(function(t, x){ return t + x.price; }, 0) }); return; }
    own.forEach(function(x){ gSub += x.price; gAdd.push(x); });
  });
  if (S.grindExtras.trip > 0) { const t = S.grindExtras.trip*PRICE.trip; gSub += t; gAdd.push({ label:'Trip Hazard Removal × ' + S.grindExtras.trip, price:t }); }
  if (S.grindExtras.lip > 0) { const l = S.grindExtras.lip*PRICE.lip; gSub += l; gAdd.push({ label:'Expansion Joint Lip Grind × ' + S.grindExtras.lip, price:l }); }
  if (gSub > 0) sections.push({ key:'grind', category:'⚙️ Concrete Grinding', zoneName:'', desc:'', addons:gAdd, subtotal:gSub });
  S.polishedZones.forEach(function(z,i) {
    if (!z.area) return;
    const plAdd = coatLines(z).filter(function(x){ return !/^Over existing tiles/.test(x.label); });
    sections.push({ key:'polished-'+i, category:'✨ Polished Concrete', zoneName:z.name||('Zone '+(i+1)), desc:'Mechanical Polish · ' + z.gloss + ' · ' + z.area + 'm²', addons:plAdd, subtotal:z.area*PRICE.polished + plAdd.reduce(function(t, x){ return t + x.price; }, 0) });
  });
  S.careZones.forEach(function(z,i) {
    if (!z.area) return;
    const cfg = PRICE.care[z.type] || PRICE.care['Level 2 Refresh Coat'];
    const ns = z.nonslip ? z.area*PRICE.careNonslip : 0;
    const addons = ns > 0 ? [{label:'Non-slip Add-on', price:ns}] : [];
    sections.push({ key:'care-'+i, category:'♻️ Care Plan Refresh', zoneName:z.name||('Zone '+(i+1)), desc:z.type + ' · ' + z.area + 'm²', addons:addons, subtotal:Math.max(cfg.min, z.area*cfg.rate)+ns });
  });
  S.shineZones.forEach(function(z,i) {
    if (!z.area) return;
    const rate = PRICE.shine[z.tier] || 15;
    sections.push({ key:'shine-'+i, category:'🧽 Clean Grip & Shine', zoneName:z.name||('Zone '+(i+1)), desc:z.tier + ' · ' + z.area + 'm²', addons:[], subtotal:z.area*rate });
  });
  let cSub = 0; const cAdd = [];
  S.cracks.forEach(function(c,i) {
    const p = Math.max(PRICE.crackMin, (c.lm||0)*PRICE.crackRate) * (c.qty||1);
    cSub += p;
    cAdd.push({ label:'Crack — ' + c.lm + 'lm × ' + c.qty, price:p });
  });
  if (cSub > 0) sections.push({ key:'cracks', category:'🔧 Concrete Crack Repair', zoneName:'', desc:'', addons:cAdd, subtotal:cSub });
  // Spalling: epoxy mortar and cementitious. Quoted as alternatives, only the chosen one is in the total.
  const spOpt = spallingOptionsActive();
  const spEp = spallingEpoxySection(spOpt), spCm = spallingCemSection(spOpt);
  if (spEp && (!spOpt || S.spallingOpt.include !== 'cem')) sections.push(spEp);
  if (spCm && (!spOpt || S.spallingOpt.include === 'cem')) sections.push(spCm);
  const skA = (S.skim && parseFloat(S.skim.area)) || 0;
  if (skA > 0) {
    const skBy = skA * PRICE.skim, skTot = Math.max(skBy, PRICE.skimMin);
    const skAdd = [{ label:'Skim coat ' + skA + 'm² @ $' + PRICE.skim + '/m²', price:skBy }];
    if (skTot > skBy) skAdd.push({ label:'Minimum callout top-up ($' + PRICE.skimMin + ' min)', price:skTot - skBy });
    sections.push({ key:'skim', category:'🔧 Skim Coat', zoneName:'', desc:'Thin cementitious skim to restore a smooth, even surface' + (S.skim.note ? ' (' + S.skim.note + ')' : ''), addons:skAdd, subtotal:skTot });
  }
  let jSub = 0; const jAdd = [];
  S.joints.forEach(function(j,i) {
    if (!j.lm) return;
    const p = j.lm * (PRICE.joint + (j.routed ? PRICE.routing : 0));
    jSub += p;
    jAdd.push({ label:(j.name||'Joint '+(i+1)) + ' — ' + j.lm + 'lm' + (j.routed?' (incl. routing)':''), price:p });
  });
  if (jSub > 0) sections.push({ key:'joints', category:'📐 Control Joints', zoneName:'', desc:'', addons:jAdd, subtotal:jSub });
  let scSub = 0; const scAdd = [];
  S.softCuts.forEach(function(s,i) {
    if (!s.lm) return;
    const p = s.lm*PRICE.softcut;
    scSub += p;
    scAdd.push({ label:(s.name||'Soft Cut '+(i+1)) + ' — ' + s.lm + 'lm @ $12/lm', price:p });
  });
  if (scSub > 0) sections.push({ key:'softcuts', category:'🔪 Soft Cuts', zoneName:'', desc:'', addons:scAdd, subtotal:scSub });
  let silSub = 0; const silAdd = [];
  S.siliconeJoints.forEach(function(j,i) {
    if (!j.lm) return;
    const p = j.lm * PRICE.silJoint;
    silSub += p;
    silAdd.push({ label:(j.name||'Silicone Joint '+(i+1)) + ' — ' + j.lm + 'lm @ $8/lm', price:p });
  });
  if (silSub > 0) sections.push({ key:'silJoints', category:'📐 Silicone Joint Filling', zoneName:'', desc:'', addons:silAdd, subtotal:silSub });
  let polySub = 0; const polyAdd = [];
  S.polyJoints.forEach(function(j,i) {
    if (!j.lm) return;
    const p = j.lm * PRICE.polyJoint;
    polySub += p;
    polyAdd.push({ label:(j.name||'Polyurethane Joint '+(i+1)) + ' — ' + j.lm + 'lm @ $18/lm', price:p });
  });
  if (polySub > 0) sections.push({ key:'polyJoints', category:'📐 Polyurethane Joint Filling', zoneName:'', desc:'', addons:polyAdd, subtotal:polySub });
  let coreSub = 0; const coreAdd = [];
  S.coreHoles.forEach(function(h,i) {
    if (!(h.qty > 0)) return;
    const p = coreHolePrice(h);
    coreSub += p;
    let lbl = (h.name||'Core Hole '+(i+1)) + ' — ' + h.size + ' × ' + h.qty;
    const extras = [];
    if (h.pvc) extras.push('PVC pipe fitted');
    if (h.silicone) extras.push('silicone sealed');
    if (extras.length) lbl += ' (' + extras.join(', ') + ')';
    coreAdd.push({ label:lbl, price:p });
  });
  if (coreSub > 0) sections.push({ key:'coreDrill', category:'🕳 Core Drilling', zoneName:'', desc:'', addons:coreAdd, subtotal:coreSub });
  let rampSub = 0; const rampAdd = [];
  S.ramps.forEach(function(r,i) {
    if (!r.rise || !r.width) return;
    const c = calcRamp(r);
    rampSub += c.cost;
    const matLabel = c.material === 'rapidset' ? (c.buckets + ' × 10kg Rapidset bucket' + (c.buckets===1?'':'s')) : 'Epoxy + Sand Build-Up';
    rampAdd.push({ label:(r.name||'Ramp '+(i+1)) + ' — ' + r.rise + 'mm rise × ' + r.width + 'm wide' + (c.material !== 'rapidset' ? ' × ' + r2(c.lengthM) + 'm run' : '') + ' (' + matLabel + ')', price:c.cost });
  });
  const cancerSec = cancerSection(); if (cancerSec) sections.push(cancerSec);
  if (rampSub > 0) sections.push({ key:'ramping', category:'🛠 Ramping / Build-Up Repair', zoneName:'', desc:'', addons:rampAdd, subtotal:rampSub });
  const d = S.demo; const dAdd = []; let dSub = 0;
  if (d.carpet > 0) { const p = d.carpet*PRICE.demo.carpet; dSub += p; dAdd.push({label:'Carpet & Underlay — ' + d.carpet + 'm²', price:p}); }
  if (d.laminate > 0) { const p = d.laminate*PRICE.demo.laminate; dSub += p; dAdd.push({label:'Laminate/Floating Floor — ' + d.laminate + 'm²', price:p}); }
  if (d.vinyl > 0) { const p = d.vinyl*PRICE.demo.vinyl; dSub += p; dAdd.push({label:'Glued Vinyl Removal — ' + d.vinyl + 'm²', price:p}); }
  if (d.tile > 0) { const p = d.tile*PRICE.demo.tile; dSub += p; dAdd.push({label:'Tile Removal, Standard/Large (Glued) — ' + d.tile + 'm²', price:p}); }
  if (d.tileMosaic > 0) { const p = d.tileMosaic*PRICE.demo.tileMosaic; dSub += p; dAdd.push({label:'Tile Removal, Mosaic/Small (Glued) — ' + d.tileMosaic + 'm²', price:p}); }
  if (d.tileDouble > 0) { const p = d.tileDouble*PRICE.demo.tileDouble; dSub += p; dAdd.push({label:'Tile Removal, Double Layer (Two tile beds, Glued) — ' + d.tileDouble + 'm²', price:p}); }
  if (d.clientSkip) {
    const tileArea = (d.tile||0) + (d.tileMosaic||0) + (d.tileDouble||0);
    if (tileArea > 0) { const p = -tileArea * 10; dSub += p; dAdd.push({label:'Client Supplies Skip (tile area ' + tileArea + 'm²)', price:p}); }
  }
  if (d.kitchenArea > 0) {
    const bracket = PRICE.kitchenStrip.find(function(b){ return d.kitchenArea <= b.max; });
    const p = bracket ? bracket.price : 0;
    dSub += p;
    dAdd.push({label:'Kitchen Strip-Out — ' + d.kitchenArea + 'm²', price:p});
  }
  if (d.cabinetryLm > 0) { const p = d.cabinetryLm*PRICE.demo.cabinetry; dSub += p; dAdd.push({label:'Overhead/Upper Cabinetry — ' + d.cabinetryLm + 'lm', price:p}); }
  if (dSub > 0) sections.push({ key:'demo', category:'🔨 Demolition & Strip-Out', zoneName:'', desc:'', addons:dAdd, subtotal:dSub });
  wasteSections().forEach(function(s){ sections.push(s); });
  const pwSec = pwSection(); if (pwSec) sections.push(pwSec);
  const lmSec = lmSection(); if (lmSec) sections.push(lmSec);
  const foSec = fitoutSection(); if (foSec) sections.push(foSec);
  const gaList = generalAddonsList();
  if (gaList.length > 0) {
    const gaSub = gaList.reduce(function(s,x){ return s + x.price; }, 0);
    sections.push({ key:'generalAddons', category:'➕ Add-Ons', zoneName:'', desc:'', addons:gaList, subtotal:gaSub });
  }
  if (S.pwUpsell.enabled) {
    const p = S.pwUpsell;
    const pwTierKey = p.doubleStorey ? 'double' : 'single';
    const pwTierLabel = p.doubleStorey ? 'Double Storey' : 'Single Storey';
    let pwSub = PRICE.pwUpsell[pwTierKey][p.beds] || 0;
    const pwAdd = [{ label:pwTierLabel + ' ' + (p.beds==='5'?'5+':p.beds) + ' Bedroom Wash', price:pwSub }];
    if (p.diffAccess) { pwSub += PRICE.pwUpsellMods.diffAccess; pwAdd.push({label:'Difficult Access', price:PRICE.pwUpsellMods.diffAccess}); }
    if (pwSub > 0) sections.push({ key:'pwUpsell', category:'🧼 Pressure Cleaning Upsell', zoneName:'', desc:'Full external house wash — offered post-site-clean', addons:pwAdd, subtotal:pwSub });
  }
  if (S.roofWash.enabled) {
    const r = S.roofWash;
    const roofTierKey = r.doubleStorey ? 'double' : 'single';
    const roofTierLabel = r.doubleStorey ? 'Double Storey' : 'Single Storey';
    let roofSub = PRICE.roofWash[roofTierKey][r.beds] || 0;
    const roofAdd = [{ label:roofTierLabel + ' ' + (r.beds==='5'?'5+':r.beds) + ' Bedroom Roof Wash', price:roofSub }];
    if (roofSub > 0) sections.push({ key:'roofWash', category:'🏠 Roof Cleaning Upsell', zoneName:'', desc:'Soft wash roof clean — offered alongside house wash', addons:roofAdd, subtotal:roofSub });
  }
  commSections().forEach(function(sec){ sections.push(sec); });
  if (S.custom.travelKm > 0) {
    const tDays = Math.max(1, parseInt(S.custom.travelDays) || 1);
    const tKm = S.custom.travelKm * 2 * tDays;
    const tCost = tKm * PRICE.travelRate;
    const tr = S.travel || {};
    const where = tr.mode === 'custom' ? ((tr.place || 'Custom location') + ' — ' + (parseFloat(tr.km) || 0) + 'km one way, ') : (S.client.suburb ? S.client.suburb + ' — ' : '');
    sections.push({ key:'travel', category:'🚗 Travel', zoneName:'', place:(tr.mode === 'custom' ? (tr.place || '') : (S.client.suburb || '')), desc:where + S.custom.travelKm + 'km each way beyond ' + PRICE.travelFreeKm + 'km free zone, return trip x ' + tDays + ' day' + (tDays>1?'s':'') + ' = ' + tKm.toFixed(1) + 'km @ $' + PRICE.travelRate + '/km', addons:[], subtotal:tCost });
  }

  (function(){
    if (!S.coatingMinOn) return;
    var prefixes = ['epoxy-','tinted-','gs-','polished-'];
    var area = 0, sub = 0;
    S.epoxyZones.forEach(function(z){ area += (z.area||0); });
    S.tintedZones.forEach(function(z){ area += (z.area||0); });
    S.gsZones.forEach(function(z){ area += (z.area||0); });
    S.polishedZones.forEach(function(z){ area += (z.area||0); });
    if (area <= 0 || area >= PRICE.coatingMinArea) return;
    sections.forEach(function(sec){
      prefixes.forEach(function(pfx){ if (sec.key.indexOf(pfx) === 0) sub += sec.subtotal; });
    });
    if (sub <= 0 || sub >= PRICE.coatingMinJob) return;
    sections.push({ key:'coatingMin', category:'📏 Small Job Minimum', zoneName:'',
      desc:'Coating work under ' + PRICE.coatingMinArea + 'm² (' + area + 'm²) — minimum charge $' + PRICE.coatingMinJob,
      addons:[], subtotal: PRICE.coatingMinJob - sub });
  })();
  return sections;
}
const CEM_WARRANTY_NOTE = "Cementitious repairs: Poxit Flooring's workmanship warranty does not cover the repaired areas, or any coating failure caused by them. Statutory warranties under Queensland law still apply.";
function spallingEpoxySection(asOption) {
  const sp = S.spalling || {};
  const sub = (sp.small||0)*PRICE.spall.small + (sp.med||0)*PRICE.spall.med + (sp.large||0)*PRICE.spall.large + (sp.area||0)*PRICE.spall.area;
  if (!(sub > 0)) return null;
  const sa = [];
  if (sp.small>0) sa.push({label:'Small × ' + sp.small, price:sp.small*PRICE.spall.small});
  if (sp.med>0) sa.push({label:'Medium × ' + sp.med, price:sp.med*PRICE.spall.med});
  if (sp.large>0) sa.push({label:'Large × ' + sp.large, price:sp.large*PRICE.spall.large});
  if (sp.area>0) sa.push({label:'Patched Area ' + sp.area + 'm²', price:sp.area*PRICE.spall.area});
  return { key:'spalling', category:'🔧 Spalling Repair (Epoxy Mortar)' + (asOption ? ': Option 1' : ''), zoneName:'', desc:'', addons:sa, subtotal:sub };
}
function spallingCemSection(asOption) {
  const sp = S.spallingCem || {};
  const sub = (sp.small||0)*PRICE.spallCem.small + (sp.med||0)*PRICE.spallCem.med + (sp.large||0)*PRICE.spallCem.large;
  if (!(sub > 0)) return null;
  const sa = [];
  if (sp.small>0) sa.push({label:'Small × ' + sp.small, price:sp.small*PRICE.spallCem.small});
  if (sp.med>0) sa.push({label:'Medium × ' + sp.med, price:sp.med*PRICE.spallCem.med});
  if (sp.large>0) sa.push({label:'Large × ' + sp.large, price:sp.large*PRICE.spallCem.large});
  return { key:'spallCem', category:'🔧 Spalling Repair (Cementitious)' + (asOption ? ': Option 2' : ''), zoneName:'', desc:'', addons:sa, subtotal:sub };
}
function spallingOptionsActive() {
  return !!(S.spallingOpt && S.spallingOpt.alternatives && spallingEpoxySection() && spallingCemSection());
}
function totalsFor(sections) {
  let base = 0; sections.forEach(function(s){ base += effSub(s); });
  let customItems = 0; S.custom.items.forEach(function(ci){ customItems += (ci.price||0); });
  const adjustment = getAdjustment(base + customItems);
  const exGst = base + customItems + adjustment, t = totalsOf(exGst);
  return { exGst: exGst, gst: t.gst, incGst: t.inc };
}
function spallingOptions() {
  if (!spallingOptionsActive()) return null;
  const others = buildSections().filter(function(s){ return s.key !== 'spalling' && s.key !== 'spallCem'; });
  const ep = spallingEpoxySection(true), cm = spallingCemSection(true);
  const include = S.spallingOpt.include === 'cem' ? 2 : 1;
  return { include: include, options: [
    { n:1, key:'epoxy', name:'Spalling Repair (Epoxy Mortar)', section:ep, price:effSub(ep), totals:totalsFor(others.concat([ep])) },
    { n:2, key:'cem', name:'Spalling Repair (Cementitious)', section:cm, price:effSub(cm), totals:totalsFor(others.concat([cm])) }
  ]};
}
function cementitiousOnQuote() { return !!spallingCemSection(); }
function cemWarrantyHTML() {
  return '<p style="font-size:11.5px;line-height:1.7;color:#333;margin-top:8px;"><strong>Cementitious repairs:</strong>' + CEM_WARRANTY_NOTE.replace(/^Cementitious repairs:/, '') + '</p>';
}
function optionList() {
  if (priceHeld()) return S.acceptedPrice.options || [];
  const kept = priceOpened() ? openedOptions() : null;
  if (kept) return kept;
  const o = spallingOptions();
  return o ? o.options.map(function(x){ return { option: x.n, name: x.name, items: x.section.addons.map(function(a){ return a.label; }).join(' · '), exGst: r2(x.price), quoteIncGst: r2(x.totals.incGst), inTotal: x.n === o.include }; }) : [];
}
function spallingOptionsDocHTML() {
  const list = optionList();
  if (list.length < 2) return '';
  const inc = list.filter(function(x){ return x.inTotal; })[0] || list[0], other = list.filter(function(x){ return x !== inc; })[0];
  let h = '<div class="payment-box" style="margin-top:16px;"><div class="payment-title">Spalling Repair Options</div>';
  list.forEach(function(x) {
    h += '<div class="payment-row"><div><strong>Option ' + x.option + ': ' + x.name + '</strong>' + (x === inc ? ' (included in the Contract Price)' : '') +
      '<br><span style="font-size:10.5px;color:#777;">' + (x.items || '') + '</span></div>' +
      '<div class="p-amount">' + fmt(x.exGst) + ' ex GST</div></div>' +
      '<div class="payment-row"><div>Quote total with Option ' + x.option + ' (inc GST)</div><div class="p-amount">' + fmt(x.quoteIncGst) + '</div></div>';
  });
  h += '<p style="font-size:11px;line-height:1.6;color:#555;margin:8px 0 0;">The Contract Price above includes Option ' + inc.option + '. Choose Option ' + other.option + ' instead and the total becomes ' + fmt(other.quoteIncGst) + ' inc GST.</p></div>';
  return h;
}
const COMM_SYSTEMS = ['Hychem Premium', 'Sika Standard'];
const HYCHEM_SPEC = '4 coat floor system, approx 2 mm build with sand broadcast. Walls 3 coats plus filler. Coved junctions. Hyflex NS sealed joints. 15 to 20 year design life.';
function commNum(v) { const n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; }
function commQty(a) { return Math.max(1, Math.floor(commNum(a.qty) || 1)); }
function commUnit(a, system) {
  const P = PRICE.comm[system] || PRICE.comm['Hychem Premium'];
  const floor = commNum(a.floor) * P.floor, wall = commNum(a.wall) * P.wall, coving = commNum(a.coving) * P.coving;
  const jRate = (PRICE.commJoint[a.jointType] || PRICE.commJoint['Hyflex NS']) + (a.routing ? PRICE.commRouting : 0);
  const joints = commNum(a.joints) * jRate;
  return { floor: floor, wall: wall, coving: coving, joints: joints, jRate: jRate, total: floor + wall + coving + joints };
}
function commDiscountFor(areaTotals, unitTotals) {
  const d = S.commDiscount || {}, sub = areaTotals.reduce(function(t, x){ return t + x; }, 0);
  if (!sub) return 0;
  if (d.type === 'lastfree') return unitTotals.length ? unitTotals[unitTotals.length - 1] : 0; // one unit of the last area
  if (d.type === 'flat') return Math.min(commNum(d.amount), sub);
  if (d.type === 'pct') return sub * Math.min(commNum(d.amount), 100) / 100;
  return 0;
}
function commDiscountLabel() {
  const d = S.commDiscount || {};
  if (d.label && d.label.trim()) return d.label.trim();
  if (d.type === 'lastfree') return 'Discount: last area free';
  if (d.type === 'pct') return 'Discount (' + commNum(d.amount) + '%)';
  return 'Discount';
}
function commAreaDesc(a) {
  const parts = [];
  if (commNum(a.floor)) parts.push('Floor ' + commNum(a.floor) + 'm²');
  if (commNum(a.wall)) parts.push('Walls ' + commNum(a.wall) + 'm²');
  if (commNum(a.coving)) parts.push('Coving ' + commNum(a.coving) + 'lm');
  if (commNum(a.joints)) parts.push('Joints ' + commNum(a.joints) + 'lm ' + (a.jointType || 'Hyflex NS') + (a.routing ? ' (routed)' : ''));
  return parts.join(' · ');
}
function commSections(forceSystem) {
  const areas = (S.commAreas || []).filter(function(a){ return commUnit(a, a.system).total > 0; });
  if (!areas.length) return [];
  const secs = [], totals = [], units = [];
  areas.forEach(function(a) {
    const sys = forceSystem || (COMM_SYSTEMS.indexOf(a.system) > -1 ? a.system : 'Hychem Premium');
    const P = PRICE.comm[sys], u = commUnit(a, sys), q = commQty(a);
    const add = [];
    if (u.floor) add.push({ label:'Floor ' + commNum(a.floor) + 'm² @ $' + P.floor + '/m²', price: u.floor * q });
    if (u.wall) add.push({ label:'Walls ' + commNum(a.wall) + 'm² @ $' + P.wall + '/m²', price: u.wall * q });
    if (u.coving) add.push({ label:'Coving ' + commNum(a.coving) + 'lm @ $' + P.coving + '/lm', price: u.coving * q });
    if (u.joints) add.push({ label:'Joints ' + (a.jointType || 'Hyflex NS') + ' ' + commNum(a.joints) + 'lm @ $' + u.jRate + '/lm' + (a.routing ? ' incl. routing' : ''), price: u.joints * q });
    if (q > 1) add.push({ label:q + ' identical areas at ' + fmt(u.total) + ' each', price: u.total * q });
    const i = S.commAreas.indexOf(a);
    secs.push({ key:'comm-' + i, category:'🏭 ' + sys + ' System', zoneName:(a.name || 'Area ' + (i + 1)) + (q > 1 ? ' × ' + q : ''),
                desc: commAreaDesc(a), addons: add, subtotal: u.total * q, commSystem: sys });
    totals.push(u.total * q); units.push(u.total);
  });
  const disc = commDiscountFor(totals, units);
  if (disc > 0) secs.push({ key:'comm-discount', category: commDiscountLabel(), zoneName:'', desc:'', addons:[], subtotal: -disc });
  return secs;
}
function commComparison() {
  if (!commSections().length) return null;
  const others = buildSections().filter(function(s){ return s.key.indexOf('comm-') !== 0; });
  const chosen = {}; (S.commAreas || []).forEach(function(a){ if (commUnit(a, a.system).total > 0) chosen[a.system] = 1; });
  const picked = Object.keys(chosen).length === 1 ? Object.keys(chosen)[0] : '';
  return { picked: picked, systems: COMM_SYSTEMS.map(function(sys) {
    // the picked system uses the quote's own (possibly edited) lines so it matches the Quote Total
    const secs = sys === picked ? buildSections().filter(function(s){ return s.key.indexOf('comm-') === 0; }) : commSections(sys);
    const sub = secs.reduce(function(t, x){ return t + effSub(x); }, 0);
    return { system: sys, sections: secs, subtotal: sub, totals: totalsFor(others.concat(secs)) };
  })};
}
function commComparisonDocHTML() {
  if (priceHeld()) return S.acceptedPrice.systems || '';
  const cmp = commComparison();
  if (!cmp) return '';
  const H = cmp.systems[0], K = cmp.systems[1];
  const areaRows = H.sections.filter(function(x){ return x.key !== 'comm-discount'; }).map(function(h) {
    const k = K.sections.filter(function(x){ return x.key === h.key; })[0];
    return '<tr><td>' + (h.zoneName || h.category) + '</td><td class="price-col">' + fmt(effSub(h)) + '</td><td class="price-col">' + (k ? fmt(effSub(k)) : '') + '</td></tr>';
  }).join('');
  const hd = H.sections.filter(function(x){ return x.key === 'comm-discount'; })[0], kd = K.sections.filter(function(x){ return x.key === 'comm-discount'; })[0];
  const discRow = (hd || kd) ? '<tr><td>' + (hd || kd).category + '</td><td class="price-col">' + (hd ? fmt(effSub(hd)) : '') + '</td><td class="price-col">' + (kd ? fmt(effSub(kd)) : '') + '</td></tr>' : '';
  const note = cmp.picked ? 'The Quote Total above is based on ' + cmp.picked + '.' : 'The Quote Total above is based on the system shown for each area.';
  return '<div class="payment-box" style="margin-top:16px;"><div class="payment-title">Choose Your System</div>' +
    '<table class="totals-table" style="width:100%;"><tr><td><strong>Area</strong></td><td class="price-col"><strong>Hychem Premium</strong></td><td class="price-col"><strong>Sika Standard</strong></td></tr>' +
    areaRows + discRow +
    '<tr class="total-ex"><td>System subtotal (ex GST)</td><td class="price-col">' + fmt(H.subtotal) + '</td><td class="price-col">' + fmt(K.subtotal) + '</td></tr>' +
    '<tr class="total-inc"><td>Quote Total (inc GST)</td><td class="price-col">' + fmt(H.totals.incGst) + '</td><td class="price-col">' + fmt(K.totals.incGst) + '</td></tr></table>' +
    '<p style="font-size:11px;line-height:1.6;color:#555;margin:8px 0 0;">' + note + '</p></div>';
}
function commSpecDocHTML() {
  if (!commSections().length) return '';
  const esc = function(t){ return String(t || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
  return '<div class="section-heading"><span class="section-title">System Specifications</span></div>' +
    '<div class="notes-box"><strong>Hychem Premium</strong><br>' + esc(HYCHEM_SPEC) + '</div>' +
    '<div class="notes-box" style="margin-top:8px;"><strong>Sika Standard</strong><br>' + esc(S.commSikaSpec || 'Sika commercial epoxy floor and wall system').replace(/\n/g, '<br>') + '</div>';
}
function leNum(v) { if (v === '' || v === null || v === undefined) return null; const n = parseFloat(v); return isFinite(n) ? n : null; }
function lineQtyText(qty, unit, rate) {
  if (qty === null || qty === undefined) return '';
  return qty + (unit ? ' ' + unit : '') + (rate !== null && rate !== undefined ? ' @ ' + fmt(rate) + (unit ? '/' + unit : '') : '');
}
const GRIND_LEVEL_RE = /\b(?:Light Surface Prep|Heavy Grind\s*\/\s*Levelling|(?:Light|Medium|Heavy)\s+Grind(?:ing)?)\b/gi;
const RATE_UNIT = '(?:m²|m2|sqm|lm|km|m|run|runs|hr|hour|L|litre|kg|each|ea|day|visit|bag|kit|tile)';
const RATE_PAREN_RE = new RegExp('\\s*\\(\\s*\\+?\\$[\\d,]+(?:\\.\\d+)?\\s*(?:\\/|per\\s+)\\s*' + RATE_UNIT + '(?![A-Za-z])[^)]*\\)', 'gi');
const RATE_AT_RE = /\s*@\s*\+?\$[\d,]+(?:\.\d+)?(?:\s*(?:\/|per\s+)\s*[A-Za-z²³0-9]+)?/gi;
const RATE_BARE_RE = new RegExp('\\s*\\+?\\$[\\d,]+(?:\\.\\d+)?\\s*(?:\\/|per\\s+)\\s*' + RATE_UNIT + '(?![A-Za-z])', 'gi');
function clientDocText(s) {
  if (s === null || s === undefined || s === '') return s;
  let t = String(s).replace(RATE_PAREN_RE, '').replace(RATE_AT_RE, '').replace(RATE_BARE_RE, '').replace(GRIND_LEVEL_RE, 'Concrete grinding');
  // tidy separators left behind by anything removed
  t = t.replace(/(\s*[·—–-]\s*)+$/g, '').replace(/^(\s*[·—–-]\s*)+/g, '').replace(/\s*·\s*(?:·\s*)+/g, ' · ').replace(/\(\s*\)/g, '').replace(/[ \t]{2,}/g, ' ');
  return t.trim();
}
function clientQtyText(qty, unit) { return (qty === null || qty === undefined) ? '' : qty + (unit ? ' ' + unit : ''); }
function clientSection(sec) {
  const x = Object.assign({}, sec);
  x.category = clientDocText(sec.category);
  x.zoneName = clientDocText(sec.zoneName);
  x.desc = clientDocText(sec.desc);
  x.qtyText = sec.qtyText ? ((sec.qty !== null && sec.qty !== undefined) ? clientQtyText(sec.qty, sec.unit) : clientDocText(sec.qtyText)) : '';
  x.addons = (sec.addons || []).map(function(a){ return Object.assign({}, a, { label: clientDocText(a.label) }); });
  // a grind level swapped out can leave the description just repeating the line name
  if (/^concrete grinding$/i.test(x.desc || '') && /grind/i.test(String(x.category) + ' ' + String(x.zoneName))) x.desc = '';
  if (sec.key === 'travel') {
    const named = sec.edited && S.lineEdits && S.lineEdits.travel && S.lineEdits.travel.name !== undefined;
    x.zoneName = named ? '' : clientDocText(sec.place || '');
    x.desc = ''; x.qtyText = '';
  } else if (sec.key === 'waste') {
    x.desc = x.desc.replace(/^Concrete grinding\s*·\s*/i, '');
  }
  return x;
}
function applyLineEdits(sections) {
  const E = S.lineEdits || {};
  const out = [];
  sections.forEach(function(sec) {
    const e = E[sec.key];
    if (!e) { out.push(sec); return; }
    if (e.deleted) return;
    const x = Object.assign({}, sec, { addons: sec.addons.slice(), edited: true, originalSubtotal: sec.subtotal });
    if (e.name !== undefined) { x.category = e.name; x.zoneName = ''; }
    if (e.desc !== undefined) x.desc = e.desc;
    const q = leNum(e.qty), r = leNum(e.rate), a = leNum(e.amount);
    // a typed amount wins and the rate is worked back from it; otherwise qty × rate
    if (q !== null) { x.qty = q; x.unit = e.unit || ''; x.rate = (a !== null && q) ? a / q : r; }
    if (a !== null) x.subtotal = a; else if (q !== null && r !== null) x.subtotal = q * r;
    x.qtyText = lineQtyText(x.qty, x.unit, x.rate);
    out.push(x);
  });
  return out;
}
function quoteCustomItems() { return priceHeld() ? (S.acceptedPrice.custom || []) : ((S.custom && S.custom.items) || []); }
function moneyCell(v) { return v === null || v === undefined ? '' : fmt(v); }
function customRowsHTML() {
  return quoteCustomItems().map(function(ci) {
    if (!ci.price) return '';
    const qt = clientQtyText(leNum(ci.qty), ci.unit);
    return '<tr class="zone-row"><td><span class="zone-cat">' + (clientDocText(ci.desc) || 'Custom Item') + '</span>' +
      (ci.note ? '<br><span class="zone-desc">' + clientDocText(String(ci.note)).replace(/\n/g, '<br>') + '</span>' : '') +
      (qt ? '<br><span class="zone-desc">' + qt + '</span>' : '') +
      '</td><td class="price-col zone-price">' + fmt(ci.price) + '</td></tr>';
  }).join('');
}
function effSub(sec) {
  if (sec.held) return sec.subtotal;   // an accepted line keeps its own amount
  const ov = S.overrides[sec.key];
  return (ov !== undefined && ov !== null && ov !== '') ? parseFloat(ov) : sec.subtotal;
}
function getAdjustment(base) {
  const t = S.custom.adjustType, a = S.custom.adjustAmount || 0;
  if (t === 'none' || a === 0) return 0;
  if (t === 'discount_pct') return -(base*a/100);
  if (t === 'discount_flat') return -a;
  if (t === 'markup_pct') return base*a/100;
  if (t === 'markup_flat') return a;
  return 0;
}
function fmt(n) { return (n < 0 ? '-$' : '$') + r2(Math.abs(n)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function docCSS() {
  return "@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;600;700&display=swap');" +
  "*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}" +
  "body{font-family:'Open Sans',sans-serif;font-size:12px;color:#1a1a1a;background:#fff;max-width:800px;margin:0 auto;}" +
  ".doc-header{background:#0a0a0a;padding:32px 40px 24px;text-align:center;}" +
  ".logo-main{font-family:'Montserrat',sans-serif;font-size:38px;font-weight:800;color:#fff;letter-spacing:4px;line-height:1;}" +
  ".logo-sub{font-family:'Montserrat',sans-serif;font-size:11px;font-weight:600;color:#fff;letter-spacing:5px;margin-top:2px;}" +
  ".doc-type-gold{font-family:'Montserrat',sans-serif;font-size:10px;font-weight:700;color:#0ABAB5;letter-spacing:3px;text-transform:uppercase;margin-top:10px;}" +
  ".doc-type-white{font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:#fff;letter-spacing:2px;text-transform:uppercase;margin-top:4px;}" +
  ".doc-company{font-family:'Open Sans',sans-serif;font-size:10px;color:#bbb;letter-spacing:0.5px;margin-top:10px;}" +
  ".gold-rule{height:4px;background:#0ABAB5;}" +
  ".doc-body{padding:28px 40px;}" +
  ".inv-badge{display:inline-block;background:#0ABAB5;color:white;font-family:'Montserrat',sans-serif;font-weight:700;font-size:11px;letter-spacing:2px;padding:4px 12px;border-radius:4px;margin-bottom:16px;}" +
  ".client-box{border:1px solid #ccc;border-radius:3px;margin-bottom:24px;overflow:hidden;}" +
  ".client-row{display:flex;border-bottom:1px solid #e8e8e8;align-items:baseline;padding:7px 14px;}" +
  ".client-row:last-child{border-bottom:none;}" +
  ".client-label{font-family:'Montserrat',sans-serif;font-weight:700;font-size:11px;min-width:140px;flex-shrink:0;}" +
  ".client-value{font-size:12px;color:#333;border-bottom:1px solid #999;flex:1;padding-bottom:1px;min-height:16px;}" +
  ".section-heading{display:flex;align-items:center;gap:8px;margin:22px 0 8px;padding-bottom:5px;border-bottom:1.5px solid #0ABAB5;}" +
  ".section-num{font-family:'Montserrat',sans-serif;font-weight:800;font-size:13px;color:#0ABAB5;}" +
  ".section-title{font-family:'Montserrat',sans-serif;font-weight:800;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;}" +
  ".scope-table{width:100%;border-collapse:collapse;margin-bottom:8px;}" +
  ".scope-table td{padding:5px 4px;vertical-align:top;}" +
  ".price-col{text-align:right;white-space:nowrap;min-width:80px;}" +
  ".zone-row td{padding-top:8px;}" +
  ".zone-cat{font-family:'Montserrat',sans-serif;font-weight:700;font-size:11.5px;}" +
  ".zone-name{font-family:'Montserrat',sans-serif;font-weight:600;font-size:11.5px;color:#555;}" +
  ".zone-desc{font-size:10.5px;color:#777;font-style:italic;}" +
  ".zone-price{font-family:'Montserrat',sans-serif;font-weight:600;font-size:12px;}" +
  ".addon-row td{padding:2px 4px 2px 16px;}" +
  ".addon-label{font-size:11px;color:#555;}" +
  ".addon-price{font-size:11px;color:#555;}" +
  ".spacer-row td{height:6px;}" +
  ".totals-table{width:100%;border-collapse:collapse;margin-top:8px;}" +
  ".totals-table td{padding:5px 4px;}" +
  ".totals-table .price-col{font-family:'Montserrat',sans-serif;font-weight:700;}" +
  ".total-ex{font-size:12px;color:#555;border-top:1px solid #e0e0e0;}" +
  ".total-gst{font-size:11px;color:#888;}" +
  ".total-dep td{font-size:12px;color:#0a7d79;font-weight:700;padding-top:8px;}.total-inc{font-size:15px;font-family:'Montserrat',sans-serif;font-weight:800;border-top:2px solid #0ABAB5;padding-top:8px;}" +
  ".total-inc .price-col{color:#0ABAB5;font-size:16px;}" +
  ".payment-box{border:1.5px solid #0ABAB5;border-radius:6px;padding:14px 16px;margin-top:8px;}" +
  ".payment-title{font-family:'Montserrat',sans-serif;font-weight:700;font-size:12px;color:#0ABAB5;margin-bottom:8px;text-transform:uppercase;}" +
  ".payment-row{display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #f0f0f0;font-size:12px;}" +
  ".payment-row:last-child{border-bottom:none;font-weight:700;}" +
  ".payment-row .p-amount{font-family:'Montserrat',sans-serif;font-weight:700;}" +
  ".payment-row.due .p-amount{color:#0ABAB5;font-size:14px;}" +
  ".bank-box{background:#f9f8f6;border:1px solid #e0ddd8;border-radius:4px;padding:10px 14px;margin-top:10px;font-size:11.5px;line-height:1.8;}" +
  ".terms-select{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;}" +
  ".terms-btn{padding:6px 14px;border:1.5px solid #0ABAB5;border-radius:20px;font-family:'Montserrat',sans-serif;font-size:11px;font-weight:600;cursor:pointer;background:white;color:#0ABAB5;}" +
  ".terms-btn.active{background:#0ABAB5;color:white;}" +
  ".disclaimer{font-size:10px;color:#999;font-style:italic;margin-top:6px;line-height:1.5;}" +
  ".notes-box{background:#f9f8f6;border:1px solid #e0ddd8;border-radius:3px;padding:10px 14px;margin-top:8px;font-size:11.5px;line-height:1.6;color:#333;}" +
  ".doc-footer{margin-top:28px;padding:12px 40px;border-top:1px solid #e0e0e0;text-align:center;font-size:10px;color:#aaa;line-height:1.8;}" +
  "@media print{.terms-select{display:none !important;}body{max-width:100%;}.doc-body{padding:20px 30px;}}";
}
const COMPANY = {
  legalName:   'Poxit Flooring Pty Ltd',
  tradingName: 'Poxit Flooring',
  abn:         '23 702 727 535',
  acn:         '702 727 535',
  gstRegistered: true,
  office:      'Gold Coast, QLD',
  director:    'Dominic Amsteins',
  directorTitle: 'Director',
  phone:       '0478 495 995',
  email:       'dominic@poxitflooring.com.au',
  web:         'www.poxitflooring.com.au',
  bankAccountName: 'Poxit Flooring Pty Ltd',
  bankBSB:     '067 873',
  bankAccount: '26553862',
  payId:       ''   // PayID for deposits (phone, email or ABN). Waiting on Dom.
};
const DOM_SIGNATURE = '';
const SOLE_TRADER = {
  legalName:   'Poxit Flooring',
  tradingName: 'Poxit Flooring',
  abn:         '11 743 009 073',
  acn:         '',
  gstRegistered: true,
  office:      'Gold Coast, QLD',
  director:    'Dominic Amsteins',
  directorTitle: 'Sole Trader',
  phone:       '0478 495 995',
  email:       'dominic@poxitflooring.com.au',
  web:         'www.poxitflooring.com.au',
  bankAccountName: 'Poxit Flooring',
  bankBSB:     '067 873',
  bankAccount: '17789072',
  payId:       ''
};
const ENTITIES = { 'Company': COMPANY, 'Sole Trader': SOLE_TRADER };
const ENTITY_CHANGEOVER_MS = Date.UTC(2026, 9, 14, 14, 0, 0);
function entityForKey(key) {
  const m = String(key || '').match(/^PXT-(\d{12,})$/);
  if (!m) return 'Company';
  return parseInt(m[1], 10) < ENTITY_CHANGEOVER_MS ? 'Sole Trader' : 'Company';
}
function docEntity() { return ENTITIES[S.client && S.client.entity] || COMPANY; }
function companyIdLine() {
  const E = docEntity();
  return E.legalName + '&nbsp;&nbsp;|&nbsp;&nbsp;ABN ' + E.abn + (E.acn ? '&nbsp;&nbsp;|&nbsp;&nbsp;ACN ' + E.acn : '');
}
function docHeader(docType) {
  return '<div class="doc-header"><div class="logo-main">POXIT</div><div class="logo-sub">FLOORING</div>' +
    '<div class="doc-type-gold">CONCRETE REPAIR &amp; COATING SPECIALISTS</div><div class="doc-type-white">' + docType + '</div>' +
    '<div class="doc-company">' + companyIdLine() + '</div></div><div class="gold-rule"></div>';
}
function docFooter() {
  const E = docEntity();
  return '<div class="doc-footer"><span>' + E.legalName + '</span> · <span>ABN ' + E.abn + '</span>' + (E.acn ? ' · <span>ACN ' + E.acn + '</span>' : '') + ' · <span>' + E.office + '</span> · <span>' + E.phone + '</span> · <span>' + E.email + '</span> · <span>' + E.web + '</span></div>';
}
function scopeRowsHTML(sections, withPrices) {
  return sections.map(function(raw) {
    const sec = clientSection(raw);
    const addonRows = sec.addons.map(function(a) {
      return withPrices
        ? '<tr class="addon-row"><td class="addon-label">↳ ' + a.label + '</td><td class="addon-price price-col">' + moneyCell(a.price) + '</td></tr>'
        : '<tr class="addon-row"><td class="addon-label" colspan="2">↳ ' + a.label + '</td></tr>';
    }).join('');
    return '<tr class="zone-row"><td><span class="zone-cat">' + sec.category + '</span>' +
      (sec.zoneName ? '<span class="zone-name"> — ' + sec.zoneName + '</span>' : '') +
      (sec.desc ? '<br><span class="zone-desc">' + String(sec.desc).replace(/\n/g, '<br>') + '</span>' : '') +
      (sec.finish ? '<br><span class="zone-desc" style="font-style:normal;color:#333;"><strong>' + sec.finish.name + ' finish:</strong> ' + sec.finish.desc + '</span>' : '') +
      (sec.qtyText ? '<br><span class="zone-desc">' + sec.qtyText + '</span>' : '') +
      (sec.warranty ? '<br><span class="zone-desc" style="font-style:normal;color:#0a8f8a;">' + sec.warranty + '</span>' : '') + '</td>' +
      '<td class="price-col zone-price">' + moneyCell(effSub(raw)) + '</td></tr>' + addonRows;
  }).join('<tr class="spacer-row"><td colspan="2"></td></tr>');
}
function quoteDocHtml() {
  const c = S.client;
  const client = (c.first + ' ' + c.last).trim() || '—';
  const money = quoteMoney();
  const sections = money.sections, adjustment = money.adjustment;
  const total = money.totalEx, gst = money.gst, incGst = money.incGst;
  let rows = scopeRowsHTML(sections, showPricingBreakdown);
  rows += customRowsHTML();
  if (adjustment !== 0) rows += '<tr class="zone-row"><td><span class="zone-cat">' + (adjustment<0?'Discount':'Markup') + '</span></td><td class="price-col zone-price">' + (adjustment<0?'-':'+') + fmt(Math.abs(adjustment)) + '</td></tr>';
  rows += offerRowsHTML(money);
  const html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">' +
    '<title>' + docFileName('Quote', c.ref) + '</title><style>' + docCSS() + '</style></head><body>' +
    docHeader('QUOTE / SCOPE OF WORKS') +
    '<div class="doc-body"><div class="client-box">' +
    '<div class="client-row"><div class="client-label">Client Full Name:</div><div class="client-value">' + client + '</div></div>' +
    '<div class="client-row"><div class="client-label">Phone:</div><div class="client-value">' + (c.phone||'—') + '</div></div>' +
    '<div class="client-row"><div class="client-label">Email:</div><div class="client-value">' + (c.email||'—') + '</div></div>' +
    '<div class="client-row"><div class="client-label">Site Address:</div><div class="client-value">' + ((c.address||'') + (c.suburb ? (c.address ? ', ' : '') + c.suburb : '') || '—') + '</div></div>' +
    '<div class="client-row"><div class="client-label">Quote Reference #:</div><div class="client-value">' + (c.ref||'—') + '</div></div>' +
    '<div class="client-row"><div class="client-label">Date:</div><div class="client-value">' + (c.date||'—') + '</div></div>' +
    '<div class="client-row"><div class="client-label">Quote Valid Until:</div><div class="client-value">' + (c.valid||'—') + '</div></div></div>' +
    '<div class="section-heading"><span class="section-num">1.</span><span class="section-title">Scope of Work</span></div>' +
    '<table class="scope-table">' + rows + '</table>' +
    '<div class="section-heading"><span class="section-num">2.</span><span class="section-title">Contract Price</span></div>' +
    '<table class="totals-table">' +
    '<tr class="total-ex"><td>Total (Ex-GST)</td><td class="price-col">' + fmt(total) + '</td></tr>' +
    '<tr class="total-gst"><td>GST (10%)</td><td class="price-col">' + fmt(gst) + '</td></tr>' +
    '<tr class="total-inc"><td>Quote Total (Inc GST)</td><td class="price-col">' + fmt(incGst) + '</td></tr>' +
    '<tr class="total-dep"><td>Deposit to confirm booking: ' + (money.deposit.custom ? money.deposit.actualPct + '%' : money.deposit.pct + '%' + (money.deposit.domestic ? ' (QBCC maximum)' : '')) + '</td><td class="price-col">' + fmt(money.deposit.amount) + '</td></tr></table>' +
    '<div class="disclaimer">This price is based on visible and reasonably assessable conditions at the time of quoting only. Price does not account for hidden subsurface conditions, scope changes, or variations.</div>' +
    commComparisonDocHTML() +
    spallingOptionsDocHTML() +
    '<div class="section-heading"><span class="section-num">3.</span><span class="section-title">Payment Terms</span></div>' +
    '<p style="font-size:11.5px;line-height:1.7;color:#333;">' + paymentTermsHTML(money) + '</p>' +
    (cementitiousOnQuote() ? cemWarrantyHTML() : '') +
    upgradesDocHTML(money) +
    pwPlanDocHTML(S.pwPlan && S.pwPlan.showQuote) +
    (c.clientNotes ? '<div class="section-heading"><span class="section-num">5.</span><span class="section-title">Notes</span></div><div class="notes-box">' + c.clientNotes.replace(/\n/g,'<br>') + '</div>' : '') +
    (S.custom.carePromo ? '<div class="payment-box" style="margin-top:16px;"><div class="payment-title">Protect Your New Floor — Poxit Care Plan</div><p style="font-size:11.5px;line-height:1.7;color:#333;">Keep your floor protected and looking brand new with a Poxit Care Plan — scheduled professional maintenance visits, priority booking, and member-only rates. Ask your Poxit specialist for details or reply to this quote to find out more.</p></div>' : '') +
    commSpecDocHTML() +
    '</div>' + docFooter() +
    '<scr' + 'ipt>window.onload = function(){ window.print(); };</scr' + 'ipt></body></html>';
  return html;
}
function contractSigBox(E, client, c, sig) {
  const esc = function(v){ return String(v === undefined || v === null ? '' : v).replace(/[&<>"]/g, function(ch){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[ch]; }); };
  const cDate = sig.contractorDate || fmtAUDate(new Date());
  const cs = sig.client || null;
  const acc = S.accepted && S.accepted.signedBy ? S.accepted : null;
  const imgOk = function(u){ return /^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(String(u || '')); };
  let clientSide;
  if (cs && imgOk(cs.img)) {
    clientSide = '<div class="sig-imgwrap"><img class="sig-img" src="' + cs.img + '" alt="Client signature"></div><div class="sig-label">Signature</div>' +
      '<div class="sig-filled">' + esc(cs.name) + (c.businessName ? ', ' + esc(c.businessName) : '') + '</div><div class="sig-label">Name</div>' +
      (c.abn ? '<div class="sig-label" style="margin-top:-8px;">ABN ' + esc(c.abn) + '</div>' : '') +
      '<div class="sig-filled">' + esc(cs.at) + '</div><div class="sig-label">Date and time signed</div>';
  } else if (acc) {
    clientSide = '<div class="sig-e">Signed electronically by ' + esc(acc.signedBy) + '</div><div class="sig-label">Signature (signed copy held on file)</div>' +
      '<div class="sig-filled">' + esc(acc.signedBy) + (c.businessName ? ', ' + esc(c.businessName) : '') + '</div><div class="sig-label">Name</div>' +
      '<div class="sig-filled">' + esc(acc.signedAt || acc.date) + '</div><div class="sig-label">Date and time signed</div>';
  } else {
    clientSide = '<div class="sig-line"></div><div class="sig-label">Signature</div>' +
      '<div class="sig-line"></div><div class="sig-label">' + client + (c.businessName ? ', ' + c.businessName : '') + '</div>' +
      (c.abn ? '<div class="sig-label" style="margin-top:-8px;">ABN ' + c.abn + '</div>' : '') +
      '<div class="sig-line"></div><div class="sig-label">Date</div>';
  }
  return '<div class="sig-box">' +
    '<div class="sig-party"><div class="sig-title">Contractor: ' + E.legalName + '</div>' +
    (imgOk(DOM_SIGNATURE) ? '<div class="sig-imgwrap"><img class="sig-img" src="' + DOM_SIGNATURE + '" alt="Contractor signature"></div>' : '<div class="sig-imgwrap"></div>') + '<div class="sig-label">Signature</div>' +
    '<div class="sig-filled">' + E.director + ', ' + E.directorTitle + '</div><div class="sig-label">Name and title</div>' +
    '<div class="sig-filled">' + esc(cDate) + '</div><div class="sig-label">Date</div></div>' +
    '<div class="sig-party"><div class="sig-title">Client</div>' + clientSide + '</div>' +
    '</div>';
}
function workContractHTML(money, c, sig) {
  const E = docEntity();
  sig = sig || {};
  const client = (c.first + ' ' + c.last).trim() || '—';
  const incGst = money.incGst;
  const dep = money.deposit;
  const depLine = dep.custom
    ? 'A deposit of <strong>' + fmt(dep.amount) + ' (inc GST)</strong> is required to confirm booking.'
    : 'A deposit of <strong>' + dep.pct + '% (' + fmt(dep.amount) + ' inc GST)</strong> is required to confirm booking' + (dep.domestic ? ', in line with QBCC deposit limits for domestic building work' : ', non-refundable') + '.';
  const ss = '<style>body{font-family:Arial,sans-serif;font-size:11px;color:#222;margin:0;padding:0;} .wc-page{max-width:780px;margin:0 auto;padding:32px 36px 24px;} h1{font-size:15px;text-transform:uppercase;letter-spacing:1px;color:#0ABAB5;margin:0 0 4px;} .wc-ref{font-size:11px;color:#555;margin-bottom:16px;} h2{font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:#333;margin:16px 0 4px;border-bottom:1px solid #ddd;padding-bottom:2px;} p{margin:4px 0 8px;line-height:1.65;} .sig-box{margin-top:32px;display:flex;gap:40px;flex-wrap:wrap;} .sig-party{flex:1;min-width:220px;border-top:2px solid #0ABAB5;padding-top:12px;} .sig-title{font-weight:bold;font-size:11.5px;margin-bottom:12px;text-transform:uppercase;letter-spacing:.5px;} .sig-line{border-bottom:1px solid #333;height:28px;margin-bottom:6px;} .sig-label{font-size:10px;color:#555;margin-bottom:12px;} .sig-imgwrap{border-bottom:1px solid #333;height:56px;margin-bottom:6px;} .sig-img{display:block;height:54px;max-width:240px;object-fit:contain;object-position:left bottom;} .sig-filled{border-bottom:1px solid #333;min-height:22px;padding:6px 0 2px;font-size:11.5px;margin-bottom:6px;color:#111;} .sig-e{font-size:10.5px;color:#333;border-bottom:1px solid #333;padding:8px 0 4px;margin-bottom:6px;} .wc-footer{margin-top:28px;font-size:9.5px;color:#888;text-align:center;border-top:1px solid #eee;padding-top:8px;} @media print{body{margin:0;} .wc-page{padding:24px 28px 16px;}}</style>';
  const terms = [
    ['1. Parties', 'This contract is between <strong>' + E.legalName + '</strong> (ABN ' + E.abn + ') ("Contractor") and <strong>' + client + '</strong>' + (c.businessName ? ' of <strong>' + c.businessName + '</strong>' : '') + (c.abn ? ' (ABN ' + c.abn + ')' : '') + ' ("Client").'],
    ['2. Works', 'The Contractor agrees to carry out the works described in the attached Quote / Scope of Works (reference ' + (c.ref||'—') + ', dated ' + (c.date||'—') + ') at the site address stated in the Quote ("the Works").'],
    ['3. Price', 'The total price for the Works is <strong>' + fmt(incGst) + ' (inc GST)</strong> as set out in the attached Quote. All prices include GST unless stated otherwise.'],
    ['4. Deposit', depLine + ' The balance is due on completion of work before Poxit leaves the site' + (dep.domestic ? ', less any progress payments made' : '') + '.'],
    ['5. Quote Validity', 'This quote is valid for 30 days from the date of issue. Accept within 30 days to lock in the quoted price. After that, pricing may be reviewed before acceptance. The price is locked once the deposit is received.'],
    ['6. Scope Changes', 'Any change to the scope of works must be agreed in writing (email or text is sufficient) before the variation is carried out. Variations are charged at the rates set out in the Quote or, if not listed, at a reasonable rate.'],
    ['7. Site Access and Conditions', 'The Client must ensure the Contractor has safe, clear and unobstructed access to the work area on the agreed start date. If access is not available the Contractor may charge a call-out fee of $' + callOutFee() + '. Hidden or subsurface conditions not visible or assessable at the time of quoting (including, but not limited to, moisture, contaminants, unstable substrate or structural defects) may require a variation.'],
    ['8. Client Obligations', 'The Client must: (a) clear the work area of furniture, vehicles, loose items and obstacles before the start date; (b) ensure adequate power and water supply is available at the site at no cost to the Contractor; (c) keep children and animals away from the work area during works and cure periods; and (d) notify the Contractor of any known hazards (asbestos, electrical, structural) before works commence.'],
    ['9. Commencement and Completion', 'The Contractor will make reasonable efforts to start and complete the Works on the agreed dates. Completion dates are estimates only. The Contractor is not liable for delays caused by weather, substrate conditions, access issues, material supply, or events outside its control.'],
    ['10. Cure and Re-entry', 'Coated floors require a minimum cure period before foot traffic, vehicles or heavy loads are reintroduced. The Contractor will advise the Client of the required cure period on completion. Early entry that damages the finished surface is at the Client\'s risk and is not covered under warranty.'],
    ['11. Warranty', warrantyClauseHTML()],
    ['12. Liability', 'The Contractor\'s liability for any claim arising under this contract is limited to the contract price. The Contractor is not liable for any indirect, consequential or economic loss. The Contractor holds current public liability insurance.'],
    ['13. Dispute Resolution', 'If a dispute arises, both parties agree to attempt resolution by direct negotiation first. If unresolved within 14 days either party may refer the dispute to the Queensland Building and Construction Commission (QBCC) or relevant tribunal.'],
    ['14. Cancellation', 'If the Client cancels after the deposit is paid and before works commence, the Contractor may retain the deposit as reasonable compensation for lost booking time and preliminary costs. If the Contractor cancels (other than due to substrate or access issues) the deposit will be refunded in full.'],
    ['15. Electronic Acceptance', 'This contract may be accepted by: (a) signing the signature page below; (b) paying the deposit; or (c) sending written confirmation by email or text to <strong>' + E.email + '</strong> or <strong>' + E.phone + '</strong>. Any of these acts constitutes binding acceptance of these terms.'],
    ['16. Governing Law', 'This contract is governed by the laws of Queensland, Australia.'],
  ].map(function(t){ return '<h2>' + t[0] + '</h2><p>' + t[1] + '</p>'; }).join('');

  const sigBox = contractSigBox(E, client, c, sig);

  const coolingOff = isDomestic()
    ? '<p style="margin-top:16px;padding:10px;background:#fff8e1;border:1px solid #f0c040;border-radius:4px;font-size:10.5px;line-height:1.65;"><strong>Cooling-Off Period:</strong> You have a 5-business-day cooling-off period after signing. Cancel in writing within this period and no work will commence. A cancellation fee of up to $100 or 0.2% of the contract price (whichever is greater) may apply.</p>'
    : '';

  const addendumNote = c.addendum
    ? '<p style="margin-top:14px;border-left:3px solid #0ABAB5;padding-left:10px;font-size:10.5px;">Addendum attached: any addendum provided alongside this document forms part of this contract and, to the extent of any inconsistency, prevails over these terms.</p>'
    : '';

  return '<div style="page-break-before:always;"></div>' +
    '<!---wc--->' +
    '<div class="wc-page">' +
    ss +
    docHeader('WORK CONTRACT') +
    '<div style="margin-top:12px;">' +
    '<p style="font-size:11.5px;"><strong>Quote Ref:</strong> ' + (c.ref||'—') + ' &nbsp;&nbsp; <strong>Date:</strong> ' + (c.date||'—') + ' &nbsp;&nbsp; <strong>Client:</strong> ' + client + (c.businessName ? ' (' + c.businessName + ')' : '') + '</p>' +
    '<p style="font-size:11px;color:#555;">The works and price under this contract are as set out in the attached Quote (reference ' + (c.ref||'—') + '). This document and the Quote together form the entire agreement between the parties.</p>' +
    terms +
    addendumNote +
    coolingOff +
    sigBox +
    '<div class="wc-footer">' + E.legalName + ' &middot; ABN ' + E.abn + ' &middot; ' + E.office + ' &middot; ' + E.phone + ' &middot; ' + E.email + '</div>' +
    '</div>';
}
function isCommercialJob() { try { return !!(S && S.client && S.client.jobType === 'Commercial'); } catch (e) { return false; } }
function freshOffers() {
  const com = isCommercialJob();
  return { afterHours:'none', ahOption: com ? 'evening' : 'none', referral: !com, warranty:'standard', priority:false, bundle:false, careCredit:false, bookNow:false, promo:false, newService:false, showcaseFlake:false, carePlan:'Basic' };
}
function offersState() {
  if (!S.offers || typeof S.offers !== 'object') S.offers = freshOffers();
  const f = freshOffers();
  Object.keys(f).forEach(function(k){ if (S.offers[k] === undefined) S.offers[k] = f[k]; });
  return S.offers;
}
const ONSITE_LISTS = ['epoxyZones','tintedZones','sealZones','gsZones','polishedZones','grindZones','aquaZones','sandtopZones'];
const ONSITE_TYPES = { epoxyZones:'epoxy', tintedZones:'tinted', sealZones:'seal', gsZones:'gs', polishedZones:'polished', grindZones:'grind', aquaZones:'aqua', sandtopZones:'sandtop' };
function isOnsiteZone(z) { return !!(z && z.onsite && z.onsite.vid); }
function onsiteZones() {
  const out = [];
  ONSITE_LISTS.forEach(function(l){ (S[l] || []).forEach(function(z, i){ if (isOnsiteZone(z)) out.push({ list:l, i:i, z:z, key:ONSITE_TYPES[l] + '-' + i }); }); });
  return out;
}
function requestedDiscounts() {
  const o = offersState(), a = [];
  if (o.bundle) a.push('bundle');
  if (o.careCredit) a.push('careCredit');
  if (o.promo) a.push('promo');
  if (o.newService) a.push('newService');
  if (o.showcaseFlake) a.push('showcaseFlake');
  if (o.bookNow) a.push('bookNow');
  if (onsiteZones().length) a.push('onsite');
  return a;
}
function activeDiscounts() { return requestedDiscounts().slice(0, Math.max(0, PRICE.offers.maxOffers)); }
function discountApplies(k) { return activeDiscounts().indexOf(k) > -1; }
function canAddDiscount(k) { const a = activeDiscounts(); return a.indexOf(k) > -1 || a.length < PRICE.offers.maxOffers; }
function warrantyPrice(jobEx) {
  const P = PRICE.offers, cap = parseFloat(P.warrantyCap) || 0;
  let v = jobEx * P.warrantyPct / 100;
  if (cap > 0) v = Math.min(v, cap);
  return r2(Math.max(0, v));
}
function priorityPrice(jobEx) {
  const P = PRICE.offers;
  return r2(Math.min(P.priorityMax, Math.max(P.priorityMin, jobEx * P.priorityPct / 100)));
}
function warrantyUpgradeOn() { return PRICE.offers.warrantyExtYears > PRICE.offers.warrantyStdYears; }
function warrantyYears() {
  const w = warrantyUpgradeOn() ? offersState().warranty : 'standard';
  return (w === 'extended' || w === 'careplan') ? PRICE.offers.warrantyExtYears : PRICE.offers.warrantyStdYears;
}
function warrantyText() { const w = heldWarranty(); return w ? w.text : liveWarrantyText(); }
function warrantyParaHTML() { const w = heldWarranty(); return w ? w.para : liveWarrantyPara(); }
function warrantyClauseHTML() { const w = heldWarranty(); return w ? w.clause : liveWarrantyClause(); }
const WARRANTY_TERMS = '. The warranty covers workmanship defects only. It does not cover damage caused by substrate failure, impact, chemical exposure, flooding, improper cleaning, early re-entry, or events outside the Contractor\'s control. Warranty claims must be submitted in writing within the warranty period.';
function liveWarrantyPara() {
  return sealerOnlyQuote() ? sealerWarrantyNote() :
    (sealerOnQuote() ? 'Every coating system' : 'Every system') + ' on this quote includes a <strong>' + PRICE.offers.warrantyStdYears + ' year workmanship warranty</strong>, included in the price.' + (warrantyUpgradeOn() ? ' Your warranty: <strong>' + liveWarrantyText() + '</strong>.' : '') +
    (sealerOnQuote() ? ' ' + sealerWarrantyNote() : '');
}
function liveWarrantyClause() { return sealerOnlyQuote() ? sealerWarrantyNote() : liveWarrantyText() + WARRANTY_TERMS; }
function liveWarrantyText() {
  const sealer = sealerOnQuote();
  if (sealer && !warrantedOnQuote()) return 'No workmanship warranty on ' + noWarrantyWork().toLowerCase();
  const t = warrantyTextBase();
  return sealer ? t + ', ' + noWarrantyWork().toLowerCase() + ' excluded' : t;
}
function warrantyTextBase() {
  const w = warrantyUpgradeOn() ? offersState().warranty : 'standard', y = warrantyYears();
  if (w === 'careplan') return y + ' year workmanship warranty, included with your top Care Plan (includes a maintenance topcoat)';
  if (w === 'extended') return y + ' year workmanship warranty (extended)';
  return y + ' year workmanship warranty';
}
function coatingFloorM2() {
  let t = 0;
  ['epoxyZones','tintedZones','sealZones','gsZones','polishedZones','aquaZones','sandtopZones'].forEach(function(l) {
    (S[l] || []).forEach(function(z){ if (!isOnsiteZone(z)) t += parseFloat(z.area) || 0; });
  });
  (S.commAreas || []).forEach(function(c){ t += commNum(c.floor) * commQty(c); });
  return Math.round(t * 100) / 100;
}
function careBasicPrice(m2) {
  const tiers = PRICE.careBasic || [];
  if (!tiers.length) return 0;
  for (let i = 0; i < tiers.length; i++) if (m2 <= tiers[i].max) return tiers[i].price;
  return tiers[tiers.length - 1].price;
}
function careCreditAmount() { return careBasicPrice(coatingFloorM2()); }
const WARRANTY_KEY_RE = /^(epoxy|gs|sandtop|comm)-\d+$/;
const SEALER_KEY_RE = /^(tinted|seal|aqua|shine|care|polished)-\d+$/;
function polishedOnQuote() { return buildSections().some(function(x){ return /^polished-\d+$/.test(x.key); }); }
function sealerOnlyOnQuote() { return buildSections().some(function(x){ return /^(tinted|seal|aqua|shine|care)-\d+$/.test(x.key); }); }
function noWarrantyWork() { const p = polishedOnQuote(), s = sealerOnlyOnQuote(); return p && s ? 'Polished concrete and sealer work' : p ? 'Polished concrete' : 'Sealer work'; }
function sealerWarrantyNote() { const w = noWarrantyWork(); return w + ' ' + (w.indexOf(' and ') >= 0 ? 'are' : 'is') + ' not covered by a workmanship warranty. Statutory warranties under Queensland law still apply.'; }
function sealerOnQuote() { return buildSections().some(function(x){ return SEALER_KEY_RE.test(x.key); }); }
function warrantedOnQuote() { return buildSections().some(function(x){ return WARRANTY_KEY_RE.test(x.key); }); }
function sealerOnlyQuote() { return sealerOnQuote() && !warrantedOnQuote(); }
function lineName(sec) { return String(sec.zoneName || sec.category || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/^[^A-Za-z0-9]+/, '').trim(); }
function bundleLines(sections) {
  const elig = sections.filter(function(x){ return subOfKey(x.key) !== 'site' && x.key !== 'coatingMin' && x.key !== 'fitout' && effSub(x) > 0; });
  return elig.slice(1).map(function(x) {
    return { key:'bundle-' + x.key, kind:'discount', offer:'bundle', label:'Bundle discount: ' + PRICE.offers.bundlePct + '% off ' + lineName(x), ex: -r2(effSub(x) * PRICE.offers.bundlePct / 100) };
  });
}
function newServiceZones() { return (S.epoxyZones || []).map(function(z, i){ return { z:z, key:'epoxy-' + i }; }).filter(function(x){ return !isOnsiteZone(x.z) && x.z.sys === 'Metallic Internal'; }).concat((S.microZones || []).map(function(z, i){ return { z:z, key:'micro-' + i }; })); }
function newServiceSave(sections) {
  const keys = newServiceZones().map(function(x){ return x.key; });
  return r2(sections.filter(function(x){ return keys.indexOf(x.key) > -1; }).reduce(function(t, x){ return t + effSub(x); }, 0) * PRICE.offers.newServicePct / 100);
}
function showcaseFlakeM2() { return (S.epoxyZones || []).reduce(function(t, z){ return t + (!isOnsiteZone(z) && isFlakeSys(z) ? (parseFloat(z.area) || 0) : 0); }, 0); }
function showcaseFlakeSave() { return r2(showcaseFlakeM2() * PRICE.offers.showcaseFlakeM2); }
function bookNowInc(runningEx) { return Math.round(Math.max(0, runningEx) * 1.1 * PRICE.offers.bookNowPct / 100); }
function hhmm(t) { const m = String(t || '').match(/^(\d{1,2}):(\d{2})/); return m ? (parseInt(m[1], 10) + parseInt(m[2], 10) / 60) : null; }
function timeLabel(h) { h = ((h % 24) + 24) % 24; const hr = Math.floor(h), mi = Math.round((h - hr) * 60); const ap = hr < 12 ? 'am' : 'pm'; const h12 = hr % 12 === 0 ? 12 : hr % 12; return h12 + (mi ? ':' + String(mi).padStart(2, '0') : '') + ap; }
function tradingHoursInfo() {
  const P = PRICE.offers, c = S.client || {};
  const close = hhmm(c.closeTime), open = hhmm(c.openTime);
  if (close === null || open === null) return null;
  const windowH = ((open - close) + 24) % 24 || 24;
  const shiftH = Math.min(windowH, P.shiftMaxHours || 10);
  let ev = 0, nt = 0, nm = 0;
  for (let t = 0; t < shiftH - 1e-9; t += 0.25) {
    const h = (close + t) % 24;
    if (h >= 17) ev += 0.25; else if (h < 6) nt += 0.25; else nm += 0.25;
  }
  const pct = shiftH > 0 ? Math.round((ev * P.afterEveningPct + nt * P.afterNightPct) / shiftH * 10) / 10 : 0;
  const jobH = Math.max(1, parseInt(S.custom && S.custom.travelDays) || 1) * (P.dayHours || 8);
  const shifts = Math.ceil(jobH / shiftH);
  return { label:'to suit trading hours (site closes ' + timeLabel(close) + ', opens ' + timeLabel(open) + ', about ' + shifts + ' shift' + (shifts === 1 ? '' : 's') + ' of ' + r2(shiftH) + ' hours)', pct:pct, shifts:shifts, shiftH:shiftH, eveningH:ev, nightH:nt, normalH:nm };
}
function afterHoursInfo(v) {
  const P = PRICE.offers;
  if (v === 'evening') return { label:'evening (5pm to midnight)', pct:P.afterEveningPct };
  if (v === 'weekend') return { label:'weekend', pct:P.afterWeekendPct };
  if (v === 'trading') return tradingHoursInfo();
  if (v === 'night') return { label:'overnight (midnight to 6am)', pct:P.afterNightPct };
  return null;
}
function quoteMoney() {
  if (priceHeld()) return heldMoney();
  if (priceOpened()) return openedMoney();
  return priceUp(buildSections());
}
function priceUp(sections) {
  let base = 0; sections.forEach(function(s){ base += effSub(s); });
  let customItems = 0; S.custom.items.forEach(function(ci){ customItems += (ci.price || 0); });
  const adjustment = getAdjustment(base + customItems);
  const jobEx = base + customItems + adjustment;
  const o = offersState(), P = PRICE.offers;
  const extras = [];
  if (o.warranty === 'extended' && warrantyUpgradeOn() && !sealerOnlyQuote()) extras.push({ key:'warranty', kind:'upgrade', label:P.warrantyExtYears + ' year workmanship warranty (extended from ' + P.warrantyStdYears + ' year)', ex: warrantyPrice(jobEx) });
  if (o.priority) { const _pmode = (S.client && S.client.priorityMode) || 'commence'; extras.push({ key:'priority', kind:'upgrade', label:'Priority booking: ' + (_pmode === 'complete' ? 'complete' : 'commence') + ' within ' + P.priorityDays + ' days of deposit', ex: priorityPrice(jobEx) }); }
  const ah = afterHoursInfo(o.afterHours);
  if (ah && jobEx > 0) extras.push({ key:'afterHours', kind:'upgrade', label:'After hours works, ' + ah.label + ' (' + ah.pct + '% loading)', ex: r2(jobEx * ah.pct / 100) });
  if (discountApplies('bundle')) bundleLines(sections).forEach(function(b){ extras.push(b); });
  if (discountApplies('careCredit')) {
    const cc = careCreditAmount();
    if (cc > 0) extras.push({ key:'careCredit', kind:'discount', offer:'careCredit', label:'Care Plan sign up credit', ex: -cc });
  }
  if (discountApplies('promo') && jobEx > 0) extras.push({ key:'promo', kind:'discount', offer:'promo', label:'Promotion: ' + P.promoPct + '% off', ex: -r2(jobEx * P.promoPct / 100) });
  if (discountApplies('newService')) { const ns = newServiceSave(sections); if (ns > 0) extras.push({ key:'newService', kind:'discount', offer:'newService', label:'New service promotion: ' + P.newServicePct + '% off metallic and microcement', ex: -ns }); }
  if (discountApplies('showcaseFlake')) { const sf = showcaseFlakeSave(); if (sf > 0) extras.push({ key:'showcaseFlake', kind:'discount', offer:'showcaseFlake', label:'Showcase flake promotion: $' + P.showcaseFlakeM2 + '/m² off for choosing one of our showcase flakes (' + r2(showcaseFlakeM2()) + 'm²)', ex: -sf }); }
  if (discountApplies('bookNow')) {
    let run = jobEx; extras.forEach(function(x){ run += x.ex; });
    const inc = bookNowInc(run);
    if (inc > 0) extras.push({ key:'bookNow', kind:'discount', offer:'bookNow', label:'Book today discount', ex: -inc / 1.1, inc: -inc });
  }
  return addUp({ sections:sections, base:base, customItems:customItems, adjustment:adjustment, jobEx:jobEx, extras:extras, discounts:activeDiscounts() });
}
function addUp(m, odd) {
  let ex = m.jobEx + (odd || 0); m.extras.forEach(function(x){ ex += x.ex; });
  const t = totalsOf(ex);
  m.totalEx = ex; m.gst = t.gst; m.incGst = t.inc; m.deposit = depositInfo(t.inc);
  return m;
}
const ACCEPTED_STATUS_RE = /^\s*(accepted|invoiced|paid)\s*$/i;
function statusAccepted(v) { return ACCEPTED_STATUS_RE.test(String(v === undefined || v === null ? '' : v)); }
let HOLD = { open:false, base:'', sig:'', off:false };
function resetHold() { HOLD = { open:false, base:'', sig:'', off:false }; }
function stillAccepted() {
  if (S.accepted) return true;
  if (HOLD.yes !== undefined) return HOLD.yes;
  if (statusAccepted(S.quoteStatus)) return true;
  return !!S.acceptedPrice && S.acceptedPrice.by !== 'accepted';
}
function priceHeld() { return !!S.acceptedPrice && !HOLD.off && !HOLD.open && stillAccepted(); }
function priceOpened() { return !!S.acceptedPrice && !HOLD.off && HOLD.open && stillAccepted(); }
function atTodaysPrices(fn, state) {
  const keepS = S, keepOff = HOLD.off;
  S = JSON.parse(JSON.stringify(state || S)); HOLD.off = true;
  try { return fn(); } finally { S = keepS; HOLD.off = keepOff; }
}
function todaysMoney() { return atTodaysPrices(function(){ return priceUp(liveSections()); }); }
function depositKey() { return ((S.client && S.client.jobType) || 'Domestic') + '|' + ((S.client && parseFloat(S.client.customDeposit)) || 0); }
function planKey() { const p = Object.assign({}, S.pwPlan); delete p.showQuote; delete p.showInvoice; return JSON.stringify(p); }
function callOutFee() { return ((priceHeld() || priceOpened()) && S.acceptedPrice.callOut) || PRICE.trip || 80; }
function zoneOfKey(key) {
  const m = String(key || '').match(/^([a-z]+)-(\d+)$/), l = m && ZONE_LISTS[m[1]];
  return (l && S[l] && S[l][parseInt(m[2], 10)]) || null;
}
function heldLine(x) {
  const amt = effSub(x), z = zoneOfKey(x.key);
  const l = { key:x.key, category:x.category || '', zoneName:x.zoneName || '', desc:x.desc || '', amount:amt === null || amt === undefined ? null : r2(amt),
    addons:(x.addons || []).map(function(a){ const y = { label:a.label }; if (typeof a.price === 'number') y.price = r2(a.price); return y; }) };
  ['place','unit','qtyText','commSystem','warranty','finish'].forEach(function(k){ if (x[k]) l[k] = x[k]; });
  ['qty','rate'].forEach(function(k){ if (x[k] !== undefined && x[k] !== null) l[k] = x[k]; });
  if (x.edited) l.edited = true;
  if (z) l.colour = String(z.colour || '').trim();
  return l;
}
function heldSection(l) {
  const x = Object.assign({}, l, { addons:(l.addons || []).map(function(a){ return Object.assign({}, a); }), subtotal:l.amount === undefined ? null : l.amount, held:true });
  delete x.amount;
  // the colour is often picked after the job is accepted: it changes the words, never the price
  const z = l.colour !== undefined ? zoneOfKey(l.key) : null, now = z ? String(z.colour || '').trim() : '';
  if (now && now !== l.colour) x.desc = recolour(l.desc, l.colour, now);
  return x;
}
function recolour(desc, was, now) {
  const d = String(desc || ''), put = function(){ return now; };
  if (was && d.indexOf(was) > -1) return d.replace(was, put);
  if (d.indexOf('Colour TBC') > -1) return d.replace('Colour TBC', put);
  return d + (d ? ' · ' : '') + 'Colour: ' + now;
}
function heldSections() { return S.acceptedPrice.lines.map(heldSection); }
function sumOf(list, k) { return (list || []).reduce(function(t, x){ return t + (parseFloat(x[k]) || 0); }, 0); }
function heldMoney() {
  const h = S.acceptedPrice, sections = heldSections();
  return { sections:sections, base:sumOf(sections, 'subtotal'), customItems:sumOf(h.custom, 'price'), adjustment:h.adjustment || 0, jobEx:h.jobEx || 0,
           extras:(h.extras || []).map(function(x){ return Object.assign({}, x); }), totalEx:h.exact, gst:h.gst, incGst:h.inc,
           deposit:h.deposit && h.depositFor === depositKey() ? Object.assign({}, h.deposit) : depositInfo(h.inc), discounts:(h.discounts || []).slice(), held:true };
}
function holdPrice(m, o) {
  o = o || {};
  const t = totalsOf(m.totalEx);
  const h = { v:1, on:o.on || '', by:o.by || 'accepted', why:o.why || '', src:o.src || 'quote', ex:t.ex, gst:t.gst, inc:t.inc, exact:m.totalEx,
    jobEx:m.jobEx, adjustment:m.adjustment || 0, lines:m.sections.map(heldLine), custom:JSON.parse(JSON.stringify(quoteCustomItems())),
    extras:m.extras.map(function(x){ return Object.assign({}, x); }), discounts:(m.discounts || []).slice(),
    deposit:Object.assign({}, m.deposit), depositFor:depositKey(), warranty:o.warranty || liveWarranty(), callOut:PRICE.trip || 80 };
  const options = optionList(), systems = commComparisonDocHTML();
  if (options.length) h.options = options;
  if (systems) h.systems = systems;
  if (S.pwPlan && S.pwPlan.enabled) { h.plan = pwPlanCalc(); h.planFor = planKey(); }
  return h;
}
function plainWords(t) { return String(clientDocText(cleanSnapText(t || '')) || '').toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim(); }
const OFFER_LINES = [['warranty', /^\d+ year workmanship warranty \(extended/i], ['priority', /^Priority booking/i], ['afterHours', /^After hours works/i],
  ['bundle', /^Bundle discount/i], ['careCredit', /^Care Plan sign up credit/i], ['promo', /^Promotion:/i], ['newService', /^New service promotion/i],
  ['showcaseFlake', /^Showcase flake promotion/i], ['bookNow', /^Book today discount/i]];
function readSavedLines(snap, ex) {
  const L = snap && Array.isArray(snap.lines) ? snap.lines.filter(function(l){ return l && typeof l === 'object'; }) : [];
  if (!L.length || L.some(function(l){ return !isFinite(parseFloat(l.amount)); })) return null;
  const adjustment = parseFloat(snap.adjustment) || 0;
  if (Math.abs(sumOf(L, 'amount') + adjustment - ex) > 0.011 + 0.005 * L.length) return null;   // each line was rounded to the cent
  const lines = L.slice(), extras = [];
  while (lines.length) {
    const l = lines[lines.length - 1], amt = parseFloat(l.amount);
    const hit = !l.zoneName && !l.desc ? OFFER_LINES.filter(function(o){ return o[1].test(String(l.category || '')); })[0] : null;
    if (!hit) break;
    lines.pop();
    extras.unshift({ key:hit[0] === 'bundle' ? 'bundle-' + lines.length : hit[0], kind:amt < 0 ? 'discount' : 'upgrade', offer:hit[0], label:String(l.category), ex:amt });
  }
  const typed = ((S.custom && S.custom.items) || []).filter(function(ci){ return ci.price; }), tail = typed.length ? lines.slice(-typed.length) : [];
  const fits = tail.length > 0 && tail.length === typed.length && tail.every(function(l, i){ return Math.abs(parseFloat(l.amount) - typed[i].price) < 0.006; });
  if (fits) lines.splice(-typed.length);
  return { lines:lines, custom:fits ? JSON.parse(JSON.stringify(S.custom.items)) : [], extras:extras, adjustment:adjustment };
}
const OWN_LINES = { 'travel':'travel', 'waste disposal':'waste', 'disposal run travel':'wasteRun', 'small job minimum':'coatingMin' };
function pairSavedLines(saved, now) {
  const marks = saved.map(function(l){ return { category:plainWords(l.category), zoneName:plainWords(l.zoneName), desc:plainWords(l.desc) }; });
  const left = now.slice(), pair = saved.map(function(){ return null; }), own = function(n){ return n.x.key in { travel:1, waste:1, wasteRun:1, coatingMin:1 }; };
  const take = function(score) {   // best match first, and each line is only used once
    marks.forEach(function(m, i) {
      let at = -1, best = 0;
      if (!pair[i]) left.forEach(function(n, k){ const s = score(n, m); if (s > best) { best = s; at = k; } });
      if (at > -1) pair[i] = left.splice(at, 1)[0];
    });
  };
  take(function(n, m){ return n.category === m.category ? 4 + (n.zoneName === m.zoneName ? 2 : 0) + (n.desc === m.desc ? 1 : 0) : 0; });
  // the tool may have renamed a line since: go by the area's name, then by the order they are in
  take(function(n, m){ return !own(n) && !OWN_LINES[m.category] && m.zoneName && n.zoneName === m.zoneName ? 1 : 0; });
  const a = marks.map(function(m, i){ return i; }).filter(function(i){ return !pair[i] && !OWN_LINES[marks[i].category]; }), b = left.filter(function(n){ return !own(n); });
  if (a.length === b.length) a.forEach(function(i, k){ pair[i] = b[k]; });
  const used = {}; pair.forEach(function(n){ if (n) used[n.x.key] = 1; });
  return pair.map(function(n, i) {
    let key = n ? n.x.key : OWN_LINES[marks[i].category];
    if (!n && (!key || used[key])) key = 'saved-' + i;
    used[key] = 1;
    return { n:n, key:key };
  });
}
function exactFor(ex, inc) {
  if (totalsOf(ex).inc === inc) return ex;
  const lo = Math.max(r2(ex) - 0.005, (inc - 0.005) / 1.1), hi = Math.min(r2(ex) + 0.005, (inc + 0.005) / 1.1);
  return hi > lo ? (lo + hi) / 2 : 0;
}
function priceFromSaved(saved, o) {
  saved = saved || {}; o = o || {};
  const raw = parseFloat(saved.ex) || 0, snap = saved.snapshot || null;
  // the job exactly as saved, with the automatic lines left the way they were then, at today's prices
  const as = JSON.parse(JSON.stringify(S)); as.auto = { days:false, travel:false, waste:false }; delete as.acceptedPrice;
  const now = atTodaysPrices(function() {
    const m = priceUp(liveSections());
    return { h:holdPrice(m, o), lines:m.sections.map(function(x){ const c = clientSection(x); return { x:x, amount:r2(effSub(x)), category:plainWords(c.category), zoneName:plainWords(c.zoneName), desc:plainWords(c.desc) }; }) };
  }, as);
  const h = now.h, kept = readSavedLines(snap, raw);
  let inc = r2(parseFloat(saved.inc) || 0), exact = inc > 0 ? exactFor(raw, inc) : 0;
  if (!exact) { inc = h.ex === r2(raw) ? h.inc : totalsOf(raw).inc; exact = exactFor(raw, inc) || raw; }
  const unmoved = h.inc === inc && (!kept || (kept.lines.length === now.lines.length && kept.lines.every(function(l, i){ return Math.abs(parseFloat(l.amount) - now.lines[i].amount) < 0.006; })));
  if (unmoved) h.src = 'quote';   // nothing has moved since it was saved: the full detail is still right
  else if (kept) {
    h.src = 'saved';
    const pair = pairSavedLines(kept.lines, now.lines);
    h.lines = kept.lines.map(function(l, i) {
      const n = pair[i].n, x = n ? n.x : {}, amount = r2(parseFloat(l.amount)), tr = S.travel || {};
      const y = { key:pair[i].key, category:n ? x.category : String(l.category || ''), zoneName:String(l.zoneName || ''), desc:String(l.desc || ''), amount:amount,
        addons:(l.addons || []).map(function(a, k){ const q = { label:String((a && a.label) || a || '') }; if (n && n.amount === amount && x.addons.length === l.addons.length) q.price = r2(x.addons[k].price || 0); return q; }) };
      if (y.key === 'travel') y.place = y.zoneName || x.place || (tr.mode === 'custom' ? tr.place : (S.client || {}).suburb) || '';
      ['commSystem','finish','edited'].forEach(function(k){ if (x[k]) y[k] = x[k]; });
      const zn = n && zoneOfKey(x.key); if (zn) y.colour = String(zn.colour || '').trim();
      return y;
    });
    h.custom = kept.custom; h.extras = kept.extras; h.adjustment = kept.adjustment;
    h.jobEx = sumOf(h.lines, 'amount') + sumOf(h.custom, 'price') + h.adjustment;
    h.discounts = Array.isArray(snap.offers) ? snap.offers.slice() : h.discounts;
    const was = h.options || []; delete h.options; delete h.systems;
    if (Array.isArray(snap.options) && snap.options.length > 1) h.options = snap.options.map(function(x, i){ return Object.assign({ items:(was[i] && was[i].items) || '' }, x); });
  } else {
    // the lines were never kept: hold the total and leave the line amounts blank rather than guess them
    h.src = 'total';
    h.lines = h.lines.map(function(l){ return Object.assign(l, { amount:null, addons:l.addons.map(function(a){ return { label:a.label }; }) }); })
      .concat(h.extras.map(function(x){ return { key:'offer-' + x.key, category:x.label, zoneName:'', desc:'', amount:null, addons:[] }; }));
    if (h.adjustment) h.lines.push({ key:'adjustment', category:h.adjustment < 0 ? 'Discount' : 'Markup', zoneName:'', desc:'', amount:null, addons:[] });
    h.extras = []; h.adjustment = 0; h.jobEx = raw; delete h.options; delete h.systems;
  }
  h.ex = r2(raw); h.inc = inc; h.gst = r2(inc - h.ex); h.exact = exact;
  // the deposit that was quoted, when it was kept with these lines
  if (kept && snap.deposit && snap.deposit.amount > 0) h.deposit = Object.assign({}, snap.deposit); else if (h.src !== 'quote') h.deposit = depositInfo(inc);
  const words = warrantyFromWords(o.warranty || (S.accepted && S.accepted.warranty) || (snap && snap.warranty));
  if (words && words.text !== h.warranty.text) h.warranty = words;
  putLineWarranty(h);
  if (o.note) h.note = String(o.note);
  return h;
}
function liveWarranty() { return { text:liveWarrantyText(), para:liveWarrantyPara(), clause:liveWarrantyClause() }; }
function warrantyFromWords(words) {
  const t = String(words || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').replace(/[\s.]+$/, '').trim();
  if (!t) return null;
  if (/^no\b/i.test(t)) { const n = t + '. Statutory warranties under Queensland law still apply.'; return { text:t, para:n, clause:n }; }
  return { text:t, para:'Your warranty: <strong>' + t + '</strong>, included in the price.', clause:t + WARRANTY_TERMS };
}
function putLineWarranty(h) {
  const m = String(h.warranty.text).match(/^(\d+) year/), t = m ? 'Workmanship warranty: ' + m[1] + ' year' + (m[1] === '1' ? '' : 's') : '';
  h.lines.forEach(function(l){ if (!WARRANTY_KEY_RE.test(l.key)) return; if (t) l.warranty = t; else delete l.warranty; });
}
function heldWarranty() {
  if (priceHeld()) return S.acceptedPrice.warranty;
  if (priceOpened() && atTodaysPrices(liveWarrantyText) === atTodaysPrices(liveWarrantyText, JSON.parse(HOLD.base))) return S.acceptedPrice.warranty;
  return null;
}
function setHeldWarranty(words) {
  const h = S.acceptedPrice, w = warrantyFromWords(words);
  if (!h || !w) return false;
  const now = atTodaysPrices(liveWarranty);
  h.warranty = w.text === now.text ? now : w;
  putLineWarranty(h);
  if (S.accepted) S.accepted.warranty = w.text;
  return true;
}
const FREE_KEYS = ['client','services','docService','saveKey','accepted','acceptedPrice','quoteStatus','pwPlan','commSikaSpec'];
const FREE_OFFERS = ['referral','ahOption','carePlan'];
function stableText(v) {
  if (Array.isArray(v)) return '[' + v.map(stableText).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter(function(k){ return v[k] !== undefined; }).map(function(k){ return JSON.stringify(k) + ':' + stableText(v[k]); }).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
}
function fixedZone(z) { return !isOnsiteZone(z) || !!z.onsite.approved; }
function pricedSig(st, jobOnly) {
  const o = JSON.parse(JSON.stringify(st || S)), fixed = jobOnly ? function(z){ return !isOnsiteZone(z); } : fixedZone, au = o.auto || {};
  // days, travel and waste the tool fills in by itself are not a change anyone made
  if (o.custom && au.days) delete o.custom.travelDays;
  if (o.custom && au.travel) delete o.custom.travelKm;
  if (au.waste) delete o.waste;
  FREE_KEYS.forEach(function(k){ delete o[k]; });
  if (o.custom) delete o.custom.carePromo;
  if (o.offers) FREE_OFFERS.forEach(function(k){ delete o.offers[k]; });
  Object.keys(ZONE_LISTS).forEach(function(t) {
    const l = ZONE_LISTS[t];
    if (Array.isArray(o[l])) o[l] = o[l].filter(fixed).map(function(z){ if (z) delete z.colour; return z; });
  });
  return stableText(o);
}
function clientSig(st) {
  const s = st || S, c = s.client || {};
  return stableText([(s.auto || {}).travel ? c.suburb || '' : '', c.closeTime || '', c.openTime || '']);
}
function keepPriced(was, now) {
  const out = JSON.parse(JSON.stringify(was)), n = JSON.parse(JSON.stringify(now));
  FREE_KEYS.forEach(function(k){ if (n[k] === undefined) delete out[k]; else out[k] = n[k]; });
  // a service that is part of the accepted job stays ticked
  if (was.services && out.services) Object.keys(was.services).forEach(function(k){ if (was.services[k]) out.services[k] = true; });
  if (out.custom && n.custom) out.custom.carePromo = !!n.custom.carePromo;
  if (out.offers && n.offers) FREE_OFFERS.forEach(function(k){ out.offers[k] = n.offers[k]; });
  const on = {}; ONSITE_LISTS.forEach(function(l){ (out[l] || []).forEach(function(z){ if (isOnsiteZone(z) && z.onsite.approved) on[z.onsite.vid] = 1; }); });
  Object.keys(ZONE_LISTS).forEach(function(t) {
    const l = ZONE_LISTS[t], a = (out[l] || []).filter(fixedZone), b = Array.isArray(n[l]) ? n[l] : [], bf = b.filter(fixedZone);
    if (!out[l] && !n[l]) return;
    if (a.length === bf.length) a.forEach(function(z, i){ if (bf[i] && bf[i].colour !== undefined) z.colour = bf[i].colour; });
    out[l] = a.concat(b.filter(function(z){ return !fixedZone(z) && !on[z.onsite.vid]; }));   // approved in was: never in twice
  });
  return out;
}
function captureHold() { HOLD.base = JSON.stringify(S); HOLD.sig = pricedSig(S); }
function openPrice() {
  if (!priceHeld()) return false;
  HOLD.auto = S.auto;
  S.auto = { days:false, travel:false, waste:false };   // nothing moves by itself while the price is open
  captureHold();
  HOLD.open = true;
  return true;
}
function markLines(st) {
  const plain = JSON.parse(JSON.stringify(st));
  Object.keys(ZONE_LISTS).forEach(function(t){ (plain[ZONE_LISTS[t]] || []).forEach(function(z){ if (z) delete z.colour; }); });
  const typed = function(k){ const e = (st.lineEdits || {})[k] || {}, v = (st.overrides || {})[k]; return stableText([e.amount, e.qty, e.rate, v].map(function(n){ return n === undefined || n === null || n === '' ? '' : String(n); })); };
  const marks = atTodaysPrices(function() {
    return liveSections().map(function(x) {
      const cost = [r2(effSub(x)), (x.addons || []).map(function(a){ return r2(a.price || 0); }).join(' '), typed(x.key)].join(' / ');
      return { cost:cost, mark:[cost, x.category, /^Zone \d+$/.test(x.zoneName || '') ? '' : x.zoneName, x.desc, x.qtyText, (x.addons || []).map(function(a){ return a.label; }).join(', ')].join(' / ') };
    });
  }, plain);
  return atTodaysPrices(function(){ return liveSections().map(function(x, i){ return { cost:marks[i].cost, mark:marks[i].mark, key:x.key, x:Object.assign({}, x, { subtotal:effSub(x) }), used:false }; }); }, st);
}
function openedSections() {
  const h = S.acceptedPrice, base = JSON.parse(HOLD.base), now = markLines(S), was = markLines(base);
  const at = {}, made = {}; h.lines.forEach(function(l, i){ at[l.key] = i; }); was.concat(now).forEach(function(w){ made[w.key] = 1; });
  const out = [];
  now.forEach(function(n, i) {
    const pick = function(fn){ return was.filter(function(o){ return !o.used && fn(o); })[0]; };
    const w = pick(function(o){ return o.mark === n.mark && o.key === n.key; }) || pick(function(o){ return o.mark === n.mark; });
    const reworded = w ? null : pick(function(o){ return o.key === n.key && o.cost === n.cost && o.key in at; });
    if (!w && !reworded) { out.push({ x:n.x, i:n.key in at ? at[n.key] : 1000 + i }); return; }
    (w || reworded).used = true;
    if (reworded) {
      const l = h.lines[at[n.key]], fit = (l.addons || []).length === n.x.addons.length;
      out.push({ x:Object.assign({}, n.x, { subtotal:l.amount, held:true, addons:n.x.addons.map(function(a, k){ return Object.assign({}, a, { price:fit ? l.addons[k].price : undefined }); }) }), i:at[n.key] });
      return;
    }
    // no accepted line for it: the tool adds this line by itself these days, so it stays off
    if (w.key in at) out.push({ x:heldSection(Object.assign({}, h.lines[at[w.key]], { key:n.key })), i:at[w.key] });
  });
  // accepted lines the tool no longer makes by itself (an old tip run) stay on until they are deleted
  const was0 = base.lineEdits || {}, now0 = S.lineEdits || {};
  h.lines.forEach(function(l, i) {
    if (made[l.key]) return;
    const touched = stableText(now0[l.key] || null) !== stableText(was0[l.key] || null);
    const x = touched ? applyLineEdits([Object.assign(heldSection(l), { held:false })])[0] : heldSection(l);
    if (x) out.push({ x:x, i:i });
  });
  return out.sort(function(a, b){ return a.i - b.i; }).map(function(o){ return o.x; });
}
function openedMoney() {
  const h = S.acceptedPrice, kept = heldMoney();
  if (pricedSig(S) === HOLD.sig) return kept;   // nothing changed yet
  const now = todaysMoney(), was = atTodaysPrices(function(){ return priceUp(liveSections()); }, JSON.parse(HOLD.base));
  const sections = openedSections();
  if (h.src === 'total') {
    // only the accepted total is known: the change goes on top of it
    const m = addUp({ sections:sections.map(function(x){ return Object.assign(x, { subtotal:null, held:true }); }), base:0, customItems:sumOf(S.custom.items, 'price'), adjustment:0,
      jobEx:h.jobEx + now.jobEx - was.jobEx, extras:[], discounts:activeDiscounts() }, (h.exact - h.jobEx) + (now.totalEx - now.jobEx) - (was.totalEx - was.jobEx));
    return m;
  }
  const m = priceUp(sections);
  m.extras = openedExtras(kept, m, now.extras, was.extras);
  m.discounts = m.extras.filter(function(x){ return x.kind === 'discount'; }).map(function(x){ return x.offer || x.key; }).filter(function(k, i, l){ return l.indexOf(k) === i; });
  // the odd cents rounding left between the accepted lines and the accepted total
  return addUp(m, h.exact - (kept.base + kept.customItems + kept.adjustment + sumOf(kept.extras, 'ex')));
}
const JOB_PCT_OFFERS = { warranty:1, priority:1, afterHours:1, promo:1, bookNow:1 };
function openedExtras(kept, m, now, was) {
  const base = (JSON.parse(HOLD.base).offers) || {}, cur = S.offers || {}, of = function(x){ return x.offer || x.key; };
  const setting = function(o, k){ return k === 'warranty' ? o.warranty || 'standard' : k === 'afterHours' ? o.afterHours || 'none' : !!o[k]; };
  const touched = function(x){ return setting(base, of(x)) !== setting(cur, of(x)); };
  const match = function(list, x){ return list.filter(function(y){ return y.key === x.key; })[0] || list.filter(function(y){ return of(y) === of(x) && y.label === x.label; })[0]; };
  const out = [];
  kept.extras.forEach(function(x) {
    if (touched(x)) return;
    const n = match(now, x), w = match(was, x);
    if (JOB_PCT_OFFERS[x.key]) {
      const by = kept.jobEx ? m.jobEx / kept.jobEx : 1, capped = n && w && Math.abs(n.ex - w.ex) < 0.005;   // a set minimum or maximum does not grow with the job
      if (capped) out.push(x);
      else if (x.key === 'bookNow') { const inc = Math.round((x.inc !== undefined ? x.inc : x.ex * 1.1) * by); out.push(Object.assign({}, x, { ex:inc / 1.1, inc:inc })); }
      else out.push(Object.assign({}, x, { ex:r2(x.ex * by) }));
    } else if (w && !n) return;                                          // the line it was for is gone
    else out.push(n && w && Math.abs(n.ex - w.ex) > 0.005 ? n : x);      // the line it is for was changed
  });
  m.extras.forEach(function(x){ if (touched(x) || (!match(kept.extras, x) && !match(was, x))) out.push(x); });
  return out;
}
function openedOptions() {
  const list = S.acceptedPrice.options, base = JSON.parse(HOLD.base), part = function(s){ return stableText([s.spalling, s.spallingCem, s.spallingOpt]); };
  if (!list || part(base) !== part(S)) return null;
  const by = totalsOf(openedMoney().jobEx).inc - totalsOf(S.acceptedPrice.jobEx).inc;
  return list.map(function(x){ return Object.assign({}, x, { quoteIncGst:r2(x.quoteIncGst + by) }); });
}
function relockPrice(on) {
  const was = S.acceptedPrice, moved = pricedSig(S) !== HOLD.sig;
  if (moved) {
    const h = holdPrice(openedMoney(), { on:was.on, by:was.by, why:was.why, src:was.src === 'total' ? 'total' : 'quote', warranty:heldWarranty() || atTodaysPrices(liveWarranty) });
    if (was.vars) h.vars = was.vars;
    h.log = (was.log || []).concat(h.inc === was.inc ? [] : [{ on:on || '', from:was.inc, to:h.inc }]).slice(-12);
    S.acceptedPrice = h;
  } else if (HOLD.auto) S.auto = HOLD.auto;
  HOLD.open = false;
  captureHold();
  return moved;
}
function variationMark(vid, st) {
  const out = [];
  ONSITE_LISTS.forEach(function(l) {
    ((st || S)[l] || []).forEach(function(z) {
      if (!isOnsiteZone(z) || z.onsite.vid !== vid) return;
      const c = JSON.parse(JSON.stringify(z)); delete c.colour; delete c.onsite.approved;
      out.push(l + ' ' + stableText(c));
    });
  });
  return out.sort().join(' + ');
}
function keepsVariations(was, now) {
  const on = {}; let ok = true;
  const each = function(st, fn){ ONSITE_LISTS.forEach(function(l){ (st[l] || []).forEach(function(z){ if (isOnsiteZone(z)) fn(z.onsite); }); }); };
  each(was, function(v){ on[v.vid] = (on[v.vid] === undefined || on[v.vid]) && !!v.approved; });
  each(now, function(v){ if (on[v.vid] && !v.approved) ok = false; });
  return ok && Object.keys(on).every(function(vid){ return !on[vid] || variationMark(vid, was) === variationMark(vid, now); });
}
function syncHeldVariations(savedInc) {
  const h = S.acceptedPrice;
  if (!h) return;
  const kept = h.vars || {}, vars = {}, list = liveVariationList().filter(function(v){ return v.approved; });
  list.forEach(function(v) {
    const mark = variationMark(v.vid);
    if (kept[v.vid] && kept[v.vid].mark === mark) { vars[v.vid] = kept[v.vid]; return; }
    const k = { mark:mark, lines:v.sections.map(heldLine), days:v.days, pct:v.pct, ex:v.ex, discountEx:v.discountEx, totalEx:v.totalEx, inc:v.inc };
    if (list.length === 1 && parseFloat(savedInc) > 0 && Math.abs(savedInc - v.inc) > 0.005) { k.inc = r2(parseFloat(savedInc)); k.totalEx = k.inc / 1.1; k.ex = k.totalEx - k.discountEx; k.lines.forEach(function(l){ l.amount = null; }); }
    vars[v.vid] = k;
  });
  if (list.length) h.vars = vars; else delete h.vars;
}
function isDomestic() { return (S.client && S.client.jobType) !== 'Commercial'; }
function depositPct(contractInc) {
  const P = PRICE.offers;
  if (!isDomestic()) return P.depositCommercialPct;
  if (contractInc <= P.domTier1Max) return P.domTier1Pct;
  if (contractInc < P.domTier2Max + 1) return P.domTier2Pct;  // under $20,000 (tier 2 max is $19,999)
  return P.domTier3Pct;
}
function depositInfo(contractInc) {
  const pct = depositPct(contractInc);
  const defaultAmount = r2(contractInc * pct / 100);
  const custom = S.client && parseFloat(S.client.customDeposit);
  const amount = (custom > 0) ? r2(custom) : defaultAmount;
  const domestic = isDomestic();
  return { pct: pct, amount: amount, domestic: domestic, custom: !!(custom > 0), max: defaultAmount,
           actualPct: contractInc > 0 ? Math.round(amount / contractInc * 1000) / 10 : 0,
           overQbcc: domestic && custom > 0 && r2(custom) > defaultAmount + 0.005 };
}
function paymentTermsHTML(m) {
  const d = m.deposit;
  const dep = '<strong>' + (d.custom ? 'deposit of ' + fmt(d.amount) + ' (' + d.actualPct + '% of the contract price)' : d.pct + '% deposit (' + fmt(d.amount) + ')') + '</strong>';
  return 'All quotes are valid for <strong>30 days</strong> from the date of issue. A ' + dep + ' is required to confirm booking and reserve the job date' +
    (d.domestic ? (d.overQbcc ? '' : ', in line with QBCC deposit limits for domestic building work') : ', non-refundable') +
    '. The balance' + (d.domestic || d.custom ? '' : ' (' + (100 - d.pct) + '%)') + ' is due on <strong>completion of work before Poxit leaves the site</strong>' +
    (d.domestic ? ', less any progress payments made' : '') + '.';
}
function parseAUDate(s) {
  const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10)) : null;
}
function fmtAUDate(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
function priceLockInfo(now) {
  const days = parseInt(PRICE.offers.priceLockDays, 10) || 0;
  const qd = parseAUDate(S.client.date);
  if (!days || !qd) return null;
  const lock = new Date(qd.getFullYear(), qd.getMonth(), qd.getDate() + days);
  const today = now || new Date();
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  // A lock that runs to the expiry date or past it covers the whole life of the quote
  const exp = parseAUDate(S.client.valid);
  const whole = !!exp && lock >= exp;
  return { days: whole ? Math.round((exp - qd) / 86400000) : days, lockDate: fmtAUDate(whole ? exp : lock), expiry: S.client.valid || '', locked: t0 <= (whole ? exp : lock), whole: whole };
}
function priceLockText(now) {
  if (priceHeld()) return 'This price is accepted and locked in.';   // no "accept by" date once it is accepted
  const p = priceLockInfo(now);
  if (!p) return S.client.valid ? 'This quote expires on ' + S.client.valid + '.' : '';
  if (!p.locked) return 'This quote expires on ' + p.expiry + '.';
  if (p.whole) return 'Your price is locked in for ' + p.days + ' days. Accept by ' + p.lockDate + ' to keep it. After that, this quote expires.';
  return 'Accept within ' + p.days + ' days (by ' + p.lockDate + ') to lock in this price. After that, pricing may be reviewed until this quote expires on ' + p.expiry + '.';
}
function acceptedExtra(key) { return priceHeld() || priceOpened() ? (S.acceptedPrice.extras || []).filter(function(x){ return x.key === key; })[0] || null : null; }
function priorityDays() { const x = offersState().priority ? acceptedExtra('priority') : null, d = x && String(x.label).match(/within ([\d.]+) days/); return d ? d[1] : PRICE.offers.priorityDays; }
function bookingText() {
  if (!offersState().priority) return 'Start date confirmed on deposit.';
  const mode = (S.client && S.client.priorityMode) || 'commence';
  const verb = mode === 'complete' ? 'complete' : 'commence';
  return 'Priority booking: ' + verb + ' within ' + priorityDays() + ' days of deposit.';
}
function offerRowsHTML(m) {
  return m.extras.map(function(x) {
    return '<tr class="zone-row"><td><span class="zone-cat">' + x.label + '</span></td><td class="price-col zone-price">' + (x.ex < 0 ? '-' : '+') + fmt(Math.abs(x.inc !== undefined ? x.inc / 1.1 : x.ex)) + '</td></tr>';
  }).join('');
}
function upgradesDocHTML(m) {
  const o = offersState(), P = PRICE.offers;
  const box = function(on){ return '<span style="display:inline-block;width:12px;height:12px;border:1.5px solid ' + (on ? '#0ABAB5' : '#111') + ';background:' + (on ? '#0ABAB5' : 'transparent') + ';color:#fff;margin-right:8px;text-align:center;line-height:12px;font-size:9px;font-weight:700;vertical-align:-2px;">' + (on ? 'X' : '') + '</span>'; };
  const taken = function(key, price) { const x = acceptedExtra(key); return x ? x.ex : price; };   // an upgrade already accepted shows the amount it went in at
  const row = function(on, text, price) {
    return '<tr><td style="padding:6px 0;font-size:11.5px;color:#333;">' + box(on) + text + '</td><td class="price-col" style="font-size:11.5px;white-space:nowrap;">' + (price || '') + '</td></tr>';
  };
  return '<div class="section-heading"><span class="section-num">4.</span><span class="section-title">Warranty &amp; Booking</span></div>' +
    '<p style="font-size:11.5px;line-height:1.7;color:#333;margin-bottom:6px;">' + warrantyParaHTML() + '</p>' +
    fitoutTermsHTML() +
    // Every quote carries the three upgrades and the two ways to save, ticked when the client has chosen them
    '<div style="font-size:12px;font-weight:700;color:#111;margin:10px 0 2px;">Optional upgrades</div>' +
    '<table style="width:100%;border-collapse:collapse;margin-bottom:6px;">' +
    row(!!o.priority, 'Priority Booking: ' + ((S.client && S.client.priorityMode) === 'complete' ? 'complete' : 'commence') + ' within ' + priorityDays() + ' days of deposit, ahead of our standard booking queue.', '+' + fmt(taken('priority', priorityPrice(m.jobEx))) + ' ex GST') +
    (warrantyUpgradeOn() && !sealerOnlyQuote() ? row(o.warranty === 'extended', 'Extend to ' + P.warrantyExtYears + ' year workmanship warranty', '+' + fmt(taken('warranty', warrantyPrice(m.jobEx))) + ' ex GST') : '') +
    (function(){ const ao = (o.afterHours || 'none') === 'none' ? afterHoursInfo(o.ahOption) : null; return ao && m.jobEx > 0 ? row(false, 'After hours works if needed: ' + ao.label + ' (' + ao.pct + '% loading)', '+' + fmt(r2(m.jobEx * ao.pct / 100)) + ' ex GST') : ''; })() +
    (careCreditAmount() > 0 ? row(o.warranty === 'careplan' || !!o.careCredit, 'Poxit Care Plan: scheduled maintenance visits to keep your floor looking brand new' + (warrantyUpgradeOn() && !sealerOnlyQuote() ? ', with the ' + P.warrantyExtYears + ' year warranty included on our top plan' : ''), 'from ' + fmt(careCreditAmount()).replace('.00', '') + ' a visit') : '') +
    '</table>' +
    '<div style="font-size:12px;font-weight:700;color:#111;margin:10px 0 2px;">Ways to save</div>' +
    '<table style="width:100%;border-collapse:collapse;margin-bottom:6px;">' +
    row(!!o.bookNow, 'Book today: accept this quote on the quote date', 'Save ' + fmt(acceptedExtra('bookNow') ? Math.round(taken('bookNow', 0) * -1.1) : bookNowInc(m.jobEx)).replace('.00', '') + ' inc GST') +
    (o.referral !== false ? row(false, 'Refer a friend: ' + fmt(P.referralPer).replace('.00', '') + ' off your job for every friend you refer who books with us, up to ' + fmt(P.referralMax).replace('.00', ''), '') : '') +
    '</table>' +
    '<p style="font-size:11.5px;line-height:1.7;color:#333;"><strong>' + bookingText() + '</strong>' + (priceLockText() ? ' ' + priceLockText() : '') + '</p>' +
    (S.accepted && S.accepted.date ? '<p style="font-size:11.5px;color:#333;"><strong>Accepted ' + S.accepted.date + '</strong> (' + (S.accepted.how || 'in person') + '). Warranty: ' + (S.accepted.warranty || warrantyText()) + '.</p>' : '');
}
function variationList() {
  const kept = (S.acceptedPrice && !HOLD.off && S.acceptedPrice.vars) || {};
  return liveVariationList().map(function(g) {
    const k = g.approved && kept[g.vid], as = k && k.mark === variationMark(g.vid);
    return as ? Object.assign({}, g, { sections:k.lines.map(heldSection), days:k.days, pct:k.pct, ex:k.ex, discountEx:k.discountEx, totalEx:k.totalEx, inc:k.inc, held:true }) : g;
  });
}
function liveVariationList() {
  const raw = applyLineEdits(buildSectionsRaw());
  const byKey = {}; raw.forEach(function(x){ byKey[x.key] = x; });
  const groups = {};
  onsiteZones().forEach(function(o) {
    const sec = byKey[o.key];
    if (!sec) return;
    const v = o.z.onsite;
    const g = groups[v.vid] || (groups[v.vid] = { vid: v.vid, approved: !!v.approved, date: v.date || '', days: 0, sections: [], ex: 0, discountEx: 0 });
    g.sections.push(sec);
    g.days += parseFloat(v.days) || 0;
    g.ex += effSub(sec);
    g.approved = g.approved && !!v.approved;
  });
  const allow = discountApplies('onsite');
  return Object.keys(groups).sort().map(function(k) {
    const g = groups[k];
    g.pct = PRICE.offers.onsitePct;
    g.discountEx = allow ? -r2(g.ex * g.pct / 100) : 0;
    g.totalEx = g.ex + g.discountEx;
    g.inc = totalsOf(g.totalEx).inc;
    return g;
  });
}
function approvedVariationsInc() { return r2(variationList().filter(function(v){ return v.approved; }).reduce(function(t, v){ return t + v.inc; }, 0)); }
const BILL_TYPES = { 'Deposit':1, 'Progress':1, 'Final':1, 'Full Payment':1 };
function isVoidRow(r) { return !!r && (r.void === true || String(r.void).toUpperCase() === 'TRUE' || String(r.type) === 'Void'); }
function invoiceCalc(stage, opts) {
  opts = opts || {};
  const m = quoteMoney();
  const contractInc = r2(m.incGst);
  const varInc = approvedVariationsInc();
  const totalInc = r2(contractInc + varInc);
  const ledger = (opts.ledger || []).filter(function(r){ return BILL_TYPES[r.type] && r.invNo !== opts.invNo && !isVoidRow(r); });
  let pn = 0;
  const history = ledger.map(function(r) {
    const progressNo = r.type === 'Progress' ? (r.progressNo || ++pn) : 0;
    if (r.type === 'Progress' && r.progressNo) pn = Math.max(pn, r.progressNo);
    const early = r.type === 'Final' && r.paid && r.onTime ? r2(parseFloat(r.earlyDiscount) || 0) : 0;
    const amt = r2(parseFloat(r.amount) || 0);
    return { invNo: r.invNo, type: r.type, date: r.date || '', amount: amt, received: r2(amt - early), paid: !!r.paid, early: early,
             label: r.type === 'Deposit' ? (r.paid ? 'Less deposit' : 'Deposit') + (contractInc > 0 ? ', ' + (Math.round(amt / contractInc * 1000) / 10) + '% of contract' : '') : r.type === 'Progress' ? 'Less progress payment ' + progressNo : r.type === 'Final' ? 'Less final payment' : 'Less payment' };
  });
  // a paid invoice clears its whole amount; paid on time means part of it was the early payment discount
  const paidToDate = r2(history.filter(function(h){ return h.paid; }).reduce(function(t, h){ return t + h.amount; }, 0));
  const discountsTaken = r2(history.reduce(function(t, h){ return t + h.early; }, 0));
  const balanceBefore = r2(totalInc - paidToDate);
  let amount = 0, progressNo = 0;
  let depCustom = false;
  if (stage === 'deposit') {
    const ca = parseFloat(opts.amount);
    if (ca > 0) { amount = Math.min(ca, balanceBefore); depCustom = true; } else { amount = m.deposit.amount; depCustom = !!m.deposit.custom; }
  }
  else if (stage === 'progress') { amount = r2(Math.min(parseFloat(opts.amount) || 0, balanceBefore)); progressNo = pn + 1; }
  else if (stage === 'final' || stage === 'full') amount = Math.max(0, balanceBefore);
  amount = r2(amount);
  let early = null;
  if (stage === 'final' && !opts.noEarly && totalInc >= PRICE.offers.earlyMin && amount > 0 && canAddDiscount('earlyPay')) {
    const disc = r2(totalInc * PRICE.offers.earlyPct / 100);
    early = { discount: Math.min(disc, amount), payBy: r2(amount - Math.min(disc, amount)), date: opts.completion || fmtAUDate(opts.date || new Date()) };
  }
  return { money: m, contractInc: contractInc, variationsInc: varInc, totalInc: totalInc, history: history, paidToDate: paidToDate, discountsTaken: discountsTaken, received: r2(paidToDate - discountsTaken),
           balanceBefore: balanceBefore, amount: amount, gst: r2(amount / 11), balanceAfter: r2(balanceBefore - amount),
           progressNo: progressNo, early: early, unpaid: history.filter(function(h){ return !h.paid; }),
           depCustom: depCustom, depWithinQbcc: stage === 'deposit' && isDomestic() && amount <= r2(contractInc * depositPct(contractInc) / 100) + 0.005 };
}
function invoiceTermsHTML(stage, k, due) {
  const d = k.money.deposit;
  let t = 'All quotes are valid for <strong>30 days</strong> from the date of issue. ';
  if (stage === 'full') t += 'Payment in full is required to confirm your booking.';
  else if (stage === 'deposit') {
    t += 'A <strong>' + (k.depCustom ? 'deposit' : d.pct + '% deposit') + ' of ' + fmt(k.amount) + '</strong> is required to confirm your booking' +
      (k.depWithinQbcc ? ', in line with the QBCC deposit limits for domestic building work' : '') +
      '. The balance is due on completion, less any progress payments.';
  }
  else if (stage === 'progress') t += '<strong>Progress payment of ' + fmt(k.amount) + '</strong> is due now. The balance of <strong>' + fmt(k.balanceAfter) + '</strong> is due within 7 days of practical completion.';
  else if (stage === 'final') t += 'The final balance of <strong>' + fmt(k.amount) + '</strong> is due by <strong>' + fmtAUDate(due) + '</strong>.';
  else t += 'This job has been paid in full. Thank you.';
  return t;
}
function invoiceHasContract(stage) { return stage === 'deposit' || !!(S.accepted && S.accepted.date); }
const INVOICE_TITLES = { deposit:'Deposit Invoice', progress:'Progress Invoice', final:'Final Invoice', full:'Full Payment Invoice', paid:'Paid Invoice' };
const INVOICE_TYPES = { deposit:'Deposit', progress:'Progress', final:'Final', full:'Full Payment', paid:'Paid' };
function invoiceDocHtml(stage, invNo, opts) {
  opts = opts || {};
  if (!/^INV-\d{4}-\d+$/.test(String(invNo || ''))) throw new Error('Invoice number missing (got "' + invNo + '"). Nothing was made.');
  const k = invoiceCalc(stage, opts);
  const m = k.money, c = S.client;
  const client = (c.first + ' ' + c.last).trim() || '—';
  const date = opts.date || new Date();
  const due = new Date(date.getTime() + 7 * 86400000);
  const title = docFileName(INVOICE_TITLES[stage] + (stage === 'progress' && k.progressNo ? ' ' + k.progressNo : ''), invNo);
  let rows = scopeRowsHTML(m.sections, false) + customRowsHTML();
  if (m.adjustment !== 0) rows += '<tr class="zone-row"><td><span class="zone-cat">' + (m.adjustment < 0 ? 'Discount' : 'Markup') + '</span></td><td class="price-col zone-price">' + (m.adjustment < 0 ? '-' : '+') + fmt(Math.abs(m.adjustment)) + '</td></tr>';
  rows += offerRowsHTML(m);
  const vars = variationList().filter(function(v){ return v.approved; });
  vars.forEach(function(v) {
    rows += '<tr class="zone-row"><td><span class="zone-cat">Approved variation ' + v.vid + '</span><br><span class="zone-desc">' + v.sections.map(function(x){ return lineName(clientSection(x)); }).join(', ') + (v.discountEx ? ' (on site add-on, ' + v.pct + '% off)' : '') + '</span></td><td class="price-col zone-price">' + fmt(v.totalEx) + '</td></tr>';
  });
  const hist = function(label, amt, cls) { return '<div class="payment-row' + (cls ? ' ' + cls : '') + '"><div>' + label + '</div><div class="p-amount">' + amt + '</div></div>'; };
  let ph = hist('Contract total inc GST', fmt(k.contractInc));
  // The deposit rule only shows until a deposit invoice exists; after that the history shows what was actually invoiced and paid
  if (!k.history.some(function(h){ return h.type === 'Deposit'; }) && (stage === 'deposit' || !k.history.length))
    ph += hist('Deposit to confirm booking: ' + (m.deposit.custom ? m.deposit.actualPct + '%' : m.deposit.pct + '%' + (m.deposit.domestic ? ' (QBCC maximum)' : '')), fmt(m.deposit.amount));
  if (k.variationsInc) ph += hist('Approved variations inc GST', '+' + fmt(k.variationsInc));
  k.history.forEach(function(h) {
    const meta = ' (' + h.invNo + (h.date ? ', ' + h.date : '') + ', ' + (h.paid ? 'paid' : 'unpaid') + ')';
    ph += h.paid ? hist(h.label + meta, '-' + fmt(h.received)) : hist(h.label + meta + ' <span style="color:#c0392b;font-weight:700;">OUTSTANDING, not deducted</span>', '(' + fmt(h.amount) + ')');
    if (h.early) ph += hist('Early payment discount on ' + h.invNo, '-' + fmt(h.early));
  });
  ph += hist('Balance remaining', fmt(k.balanceBefore), 'due');
  const stageLabel = stage === 'deposit' ? (k.depCustom ? 'Deposit' : k.money.deposit.pct + '% deposit') + ' (due to confirm booking)'
    : stage === 'progress' ? 'Progress payment ' + k.progressNo
    : stage === 'final' ? 'Final balance (due on completion)'
    : stage === 'full' ? 'Full payment' : 'Paid in full';
  let thisInv = stage === 'paid'
    ? '<div class="payment-box"><div class="payment-title" style="color:#4caf6e;">✓ Paid in Full</div>' + hist('Total amount paid', fmt(k.received)) + '</div>'
    : '<div class="payment-box"><div class="payment-title">This Invoice</div>' + hist(stageLabel, fmt(k.amount)) + hist('GST included', fmt(k.gst)) +
      hist('Amount due by ' + fmtAUDate(due), fmt(k.amount), 'due') + hist('Balance after this invoice', fmt(k.balanceAfter)) + '</div>';
  if (k.early) {
    thisInv += '<div class="payment-box" style="border:2px solid #0ABAB5;background:#effaf9;"><div class="payment-title">Early Payment Discount</div>' +
      '<p style="font-size:13px;margin:4px 0;"><strong>Pay ' + fmt(k.early.payBy) + ' by 11:59pm on ' + k.early.date + ' and save ' + fmt(k.early.discount) + '.</strong></p>' +
      '<p style="font-size:10.5px;color:#555;margin:0;">Early payment discount applies only if the full balance is received by 11:59pm on the completion date. After that the full balance applies.</p></div>';
  }
  const html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">' +
    '<title>' + title + '</title><style>' + docCSS() + '</style></head><body>' +
    docHeader('TAX INVOICE') +
    '<div class="doc-body"><div class="inv-badge">TAX INVOICE · ' + invNo + '</div>' +
    '<div class="client-box">' +
    '<div class="client-row"><div class="client-label">Invoice To:</div><div class="client-value"><strong>' + client + '</strong></div></div>' +
    '<div class="client-row"><div class="client-label">Phone:</div><div class="client-value">' + (c.phone||'—') + '</div></div>' +
    '<div class="client-row"><div class="client-label">Email:</div><div class="client-value">' + (c.email||'—') + '</div></div>' +
    '<div class="client-row"><div class="client-label">Site Address:</div><div class="client-value">' + ((c.address||'') + (c.suburb ? (c.address ? ', ' : '') + c.suburb : '') || '—') + '</div></div>' +
    '<div class="client-row"><div class="client-label">Quote Reference:</div><div class="client-value">' + (c.ref||'—') + '</div></div>' +
    '<div class="client-row"><div class="client-label">Invoice Date:</div><div class="client-value">' + fmtAUDate(date) + '</div></div>' +
    '<div class="client-row"><div class="client-label">Due Date:</div><div class="client-value">' + fmtAUDate(due) + '</div></div></div>' +
    '<div class="section-heading"><span class="section-num">1.</span><span class="section-title">Scope of Works</span></div>' +
    '<table class="scope-table">' + rows + '</table>' +
    '<div class="section-heading"><span class="section-num">2.</span><span class="section-title">Payment History</span></div>' +
    '<div class="payment-box">' + ph + '</div>' + thisInv +
    '<div class="section-heading"><span class="section-num">3.</span><span class="section-title">Terms &amp; Warranty</span></div>' +
    '<p style="font-size:11.5px;line-height:1.7;color:#333;">' + invoiceTermsHTML(stage, k, due) + ' Warranty: <strong>' + warrantyText() + '</strong>.</p>' +
    pwPlanDocHTML(S.pwPlan && S.pwPlan.showInvoice) +
    '<div class="bank-box"><strong>Bank Transfer:</strong><br>Account Name: <strong>' + docEntity().bankAccountName + '</strong><br>BSB: <strong>' + (docEntity().bankBSB || '[FILL IN]') + '</strong>&nbsp;&nbsp;&nbsp;Account: <strong>' + (docEntity().bankAccount || '[FILL IN]') + '</strong>' + (docEntity().payId ? '<br>PayID: <strong>' + docEntity().payId + '</strong>' : '') + '<br>Reference: <strong>' + invNo + '</strong></div>' +
    (m.sections.some(function(x){ return x.key === 'spallCem'; }) ? cemWarrantyHTML() : '') +
    (opts.notes ? '<div class="section-heading"><span class="section-num">4.</span><span class="section-title">Notes</span></div><div class="notes-box">' + String(opts.notes).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>') + '</div>' : '') +
    '<div class="disclaimer">Payment is due as per the terms above. ' + docEntity().legalName + ' ABN ' + docEntity().abn + '</div>' +
    '</div>' + docFooter() + (invoiceHasContract(stage) ? workContractHTML(m, c, { contractorDate: fmtAUDate(date) }) : '') + '</body></html>';
  return { html: html, calc: k, title: title, type: INVOICE_TYPES[stage], due: fmtAUDate(due) };
}
function quoteServiceNames(payload) {
  try {
    const st = (typeof payload === 'string' ? JSON.parse(payload) : payload);
    const sv = (st && st.state && st.state.services) || {};
    const names = SERVICES.filter(function(x){ return sv[x.key]; })
      .map(function(x){ return x.name.replace(/&amp;/g,'&'); });
    if (st && st.state) {
      const ex = st.state;
      if (ex.pwJob && ex.pwZones && ex.pwZones.length) names.push('Pressure Washing');
      if (ex.pwPlan && ex.pwPlan.enabled && ex.pwPlan.area > 0) names.push('Pressure Clean Plan');
      if (ex.lmLines && ex.lmLines.length) names.push('Line Marking');
      if (ex.commAreas && ex.commAreas.length) names.push('Commercial & Chemical Resistant Systems');
      if (ex.skim && ex.skim.area > 0) names.push('Skim Coat');
      if (ex.cancerPatches && ex.cancerPatches.length) names.push('Concrete Cancer');
      if (ex.demo && Object.keys(ex.demo).some(function(k){ return ex.demo[k] > 0; })) names.push('Demolition');
    }
    return names;
  } catch(e) { return []; }
}
const DOC_SHORT = { 'Commercial & Chemical Resistant Systems':'Commercial System', 'Epoxy Flooring':'Epoxy', 'Cleaning & Sealing':'Clean and Seal', 'Grind & Seal':'Grind and Seal', 'Concrete Grinding':'Grinding', 'Polished Concrete':'Polished Concrete', 'Care Plan Refresh':'Care Plan', 'Clean Grip & Shine':'Grip and Shine', 'Pressure Clean Plan':'Clean Plan', 'Concrete Cancer':'Concrete Repair' };
function epoxySystemLabel(sys) {
  sys = sys || '';
  if (sys.indexOf('Metallic') === 0) return 'Metallic Epoxy';
  if (sys.indexOf('Flake') === 0) return 'Flake Epoxy';
  if (sys.indexOf('Quartz') === 0) return 'Quartz Epoxy';
  if (sys.indexOf('Solid Colour') === 0) return 'Solid Colour Epoxy';
  if (sys === 'Microcement') return 'Microcement';
  return 'Epoxy';
}
function epoxySystemsLabel() {
  const seen = [];
  (S.epoxyZones || []).forEach(function(z){ if (z && (z.area > 0 || z.name)) {
    const t = (typeof zoneTier === 'function') ? zoneTier(z) : z.tier;
    const l = epoxySystemLabel(z.sys) + (t && t !== 'classic' && /^(Flake|Quartz)/.test(z.sys || '') ? ' ' + tierName(t) : '');
    if (seen.indexOf(l) < 0) seen.push(l); } });
  return seen.join(' and ');
}
function docJobLabel() {
  const names = quoteServiceNames({ state:S });
  if (!names.length) return '';
  const pick = names.indexOf(S.docService) > -1 ? S.docService : names[0];
  if (pick === 'Epoxy Flooring') { const e = epoxySystemsLabel(); if (e) return e; }
  return DOC_SHORT[pick] || pick;
}
function docAreaLabel() {
  const a = (S.client.area || '').trim();
  if (a) return a;
  const arrs = ['epoxyZones','microZones','sprayZones','paintZones','tintedZones','sealZones','gsZones','grindZones','polishedZones','careZones','shineZones','aquaZones','sandtopZones'];
  for (let i = 0; i < arrs.length; i++) {
    const z = (S[arrs[i]] || []).find(function(x){ return x && x.name && x.name.trim(); });
    if (z) return z.name.trim();
  }
  return '';
}
function docFileName(kind, ref) {
  const c = S.client;
  const job = docJobLabel();
  const parts = [ (c.first + ' ' + c.last).trim(), docAreaLabel(), (job ? job + ' ' : '') + kind, ref || '' ]
    .map(function(x){ return String(x).replace(/[\/\\:*?"<>|]/g,'').replace(/\s+/g,' ').trim(); })
    .filter(Boolean);
  return parts.join(' - ');
}
function driveQuoteName() {
  const c = S.client;
  const addr = [c.address, c.suburb].map(function(x){ return String(x || '').trim(); }).filter(Boolean).join(', ');
  const what = [docJobLabel(), docAreaLabel()].filter(Boolean).join(' ');
  return [c.ref, (c.first + ' ' + c.last).trim(), what, addr]
    .map(function(x){ return String(x || '').replace(/[\/\\:*?"<>|]/g,'').replace(/\s+/g,' ').trim(); })
    .filter(Boolean).join(' - ') + '.pdf';
}
const LOCATIONS = ['Internal','External','Both'];
function cleanSnapText(v) {
  return String(v || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
    .replace(/^[^A-Za-z0-9$(]+/, '').replace(/\s+/g, ' ').trim();
}
function quoteSnapshot() {
  const c = S.client;
  const money = quoteMoney();
  const sections = money.sections, adjustment = money.adjustment;
  const total = money.totalEx;
  const lines = sections.map(function(raw) {
    const sec = clientSection(raw);
    const amt = effSub(raw);
    return { category: cleanSnapText(sec.category), zoneName: cleanSnapText(sec.zoneName), desc: cleanSnapText(sec.desc),
             amount: amt === null ? null : r2(amt), addons: sec.addons.map(function(a){ return cleanSnapText(a.label); }) };
  });
  quoteCustomItems().forEach(function(ci) {
    if (ci.price) lines.push({ category: cleanSnapText(clientDocText(ci.desc)) || 'Custom Item', zoneName:'', desc: cleanSnapText([clientDocText(ci.note), clientQtyText(leNum(ci.qty), ci.unit)].filter(Boolean).join(' · ')), amount: r2(ci.price), addons: [] });
  });
  const options = optionList().map(function(x){ return { option: x.option, name: x.name, exGst: x.exGst, quoteIncGst: x.quoteIncGst, inTotal: x.inTotal }; });
  const notes = sections.some(function(x){ return x.key === 'spallCem'; }) ? [CEM_WARRANTY_NOTE] : [];
  money.extras.forEach(function(x){ lines.push({ category: cleanSnapText(x.label), zoneName:'', desc:'', amount: r2(x.ex), addons: [] }); });
  return { exGst: r2(total), gst: money.gst, incGst: money.incGst, adjustment: r2(adjustment), lines: lines, options: options, notes: notes,
           jobType: c.jobType || 'Domestic', deposit: money.deposit, warranty: warrantyText(), priority: !!offersState().priority,
           offers: money.discounts, variationsInc: approvedVariationsInc(), accepted: S.accepted || null,
           ref: c.ref, service: docJobLabel(),
           client: { name: (c.first + ' ' + c.last).replace(/\s+/g, ' ').trim(), phone: c.phone, email: c.email,
                     address: c.address, suburb: c.suburb, area: c.area } };
}
let LAST_SAVED_SIG = '';
function quoteSig() {
  try {
    const c = JSON.parse(JSON.stringify(S));
    delete c.saveKey; delete c.acceptedPrice;
    if (c.client) { delete c.client.ref; delete c.client.date; delete c.client.valid; }
    return JSON.stringify({ s: c, m: measureShapes || [] });
  } catch (e) { return ''; }
}
function applyRestoredPayload(payload) {
  resetHold();
  if (payload.state) {
    S = Object.assign(freshState(), payload.state);
    if (S.acceptedPrice && !(S.acceptedPrice.v && Array.isArray(S.acceptedPrice.lines) && S.acceptedPrice.inc > 0)) delete S.acceptedPrice;
    if (!S.overrides) S.overrides = {};
    if (!S.custom) S.custom = { adjustType:'none', adjustAmount:0, items: [], travelKm:0, travelDays:1, carePromo:false };
    if (S.custom.travelKm === undefined) S.custom.travelKm = 0;
    if (!S.custom.travelDays || S.custom.travelDays < 1) S.custom.travelDays = 1;
    if (S.coatingMinOn === undefined) S.coatingMinOn = true;
    if (S.client && S.client.suburb === undefined) S.client.suburb = '';
    if (S.client && S.client.area === undefined) S.client.area = '';
    if (S.client && LOCATIONS.indexOf(S.client.location) < 0) S.client.location = '';
    if (S.client && !ENTITIES[S.client.entity]) S.client.entity = entityForKey(S.saveKey);
    if (S.docService === undefined) S.docService = '';
    migrateMicroZones();
    if (S.saveKey === undefined) S.saveKey = '';
    if (S.custom.carePromo === undefined) S.custom.carePromo = false;
    if (!S.coreHoles) S.coreHoles = [];
    if (!payload.state.auto) S.auto = { days:false, travel:false, waste:false };
    if (!S.travel || typeof S.travel !== 'object') S.travel = { mode:'suburb', place:'', km:0 };
    if (!S.client.jobType) S.client.jobType = 'Domestic';
    offersState();
    if (!S.generalAddons) S.generalAddons = freshState().generalAddons;
    if (!S.roofWash) S.roofWash = freshState().roofWash;
    if (!S.cancerPatches) S.cancerPatches = [];
    if (S.cancerRebarLm === undefined) S.cancerRebarLm = 0;
    if (!S.pwZones) S.pwZones = [];
    if (!S.pwJob) S.pwJob = freshState().pwJob;
    if (!S.pwPlan) S.pwPlan = freshState().pwPlan;
    if (S.pwPlan.reward === undefined) S.pwPlan.reward = true;
    if (PRICE.pwPlanPay.indexOf(S.pwPlan.pay) < 0) S.pwPlan.pay = 'Client Chooses';
    if (!PRICE.pwPlan[S.pwPlan.freq]) S.pwPlan.freq = 'Six Monthly';
    if (!S.skim) S.skim = freshState().skim;
    if (!S.sandtopZones) S.sandtopZones = [];
    if (!S.sprayZones) S.sprayZones = [];
    if (!S.paintZones) S.paintZones = [];
    if (!S.fitout) S.fitout = freshState().fitout;
    if (!S.lmLines) S.lmLines = [];
    if (!S.lmJob) S.lmJob = freshState().lmJob;
    if (!S.waste) S.waste = freshState().waste;
    (S.epoxyZones || []).forEach(normalizeEpoxyZone);
    S.sealZones.forEach(function(z){ if (z.regrout === undefined) { z.regrout=false; z.regroutSurface='porcelain'; z.regroutOption='overtop'; z.regroutM2=0; } });
    measureShapes = payload.measureShapes || [];
    LAST_SAVED_SIG = quoteSig();
  } else if (payload.client) {
    const old = payload;
    S = freshState();
    S.client.first = old.client.clientFirst || '';
    S.client.last = old.client.clientLast || '';
    S.client.phone = old.client.clientPhone || '';
    S.client.email = old.client.clientEmail || '';
    S.client.address = old.client.clientAddress || '';
    S.client.date = old.client.quoteDate || '';
    S.client.valid = old.client.quoteValid || '';
    S.client.ref = old.client.quoteRef || '';
    S.client.internalNotes = old.client.internalNotes || '';
    S.client.clientNotes = old.client.clientNotes || '';
    return true;
  }
  return false;
}
function stampQuoteDates() {
  // Quote date is always the day it was last saved or updated; validity runs 30 days from then
  const today = new Date();
  function f(d) { return d.toLocaleDateString('en-AU'); }
  const valid = new Date(today); valid.setDate(valid.getDate() + 30);
  S.client.date = f(today);
  S.client.valid = f(valid);
}
  // ---- loads one saved quote. Accepted jobs keep the price the client accepted:
  //   accepted    true or false: what the sheet says (its status column and its invoices)
  //   hold        accepted, but its price was never locked: { on, by, why, note, total: { ex, inc }, snapshot } locks it at the
  //               total and lines it was saved with. With no total it locks at the price just worked out
  //   openedFrom  the quote before a deliberate change to its accepted price: only what changed moves, then it locks again
  //   warranty    the warranty words the accepted quote carried
  //   today       true: leave the lock out of it and give today's prices
  function loadQuote(input) {
    applyPriceOverrides(input.prices || {});
    applyRestoredPayload({ state: JSON.parse(JSON.stringify(input.state || {})), measureShapes: input.measureShapes || [] });
    if (input.saveKey) S.saveKey = input.saveKey;
    if (input.today) { HOLD.off = true; return; }
    if (input.accepted !== undefined) HOLD.yes = !!input.accepted;
    if (!stillAccepted() && !input.hold) { delete S.acceptedPrice; return; }
    var changed = null;
    if (input.openedFrom) {
      changed = S;
      applyRestoredPayload({ state: JSON.parse(JSON.stringify(input.openedFrom)), measureShapes: measureShapes });
      S.saveKey = changed.saveKey; HOLD.yes = true;
    }
    var h = input.hold;
    if (h && !S.acceptedPrice) {
      HOLD.yes = true;
      var p = h.total && h.total.ex > 0 ? priceFromSaved({ ex: h.total.ex, inc: h.total.inc, snapshot: h.snapshot }, h) : holdPrice(quoteMoney(), h);
      if (p.inc > 0) S.acceptedPrice = p;
    }
    syncHeldVariations(h && h.snapshot ? h.snapshot.variationsInc : 0);
    if (changed && S.acceptedPrice) {
      var was = S.auto || {}, auto = changed.auto || {}, moved = stableText([S.travel, S.client.suburb]) !== stableText([changed.travel, changed.client.suburb]);
      openPrice();
      changed.acceptedPrice = S.acceptedPrice;
      changed.auto = { days: !!auto.days && !was.days, travel: !!auto.travel && (!was.travel || moved), waste: !!auto.waste && !was.waste };
      S = changed;
      relockPrice(input.on || '');
      syncHeldVariations();
    }
    if (input.warranty) setHeldWarranty(input.warranty);
  }
  function acceptedInfo() {
    var h = priceHeld() ? S.acceptedPrice : null;
    return h ? { incGst: h.inc, exGst: h.ex, since: h.on, why: h.why, from: h.src, note: h.note || '', changes: h.log || [], warranty: warrantyText() } : null;
  }
  // ---- server entry point: one quote in, lines, totals, snapshot and document out
  function run(input) {
    input = input || {};
    loadQuote(input);
    showPricingBreakdown = !!input.showPrices;
    var money = quoteMoney();
    var sections = money.sections, adj = money.adjustment, ex = money.totalEx;
    var cents = function (v) { return v === null || v === undefined ? null : r2(v); };
    return {
      state: JSON.parse(JSON.stringify(S)), measureShapes: measureShapes,
      lines: sections.map(function (x) { return { key: x.key, category: cleanSnapText(x.category), zoneName: cleanSnapText(x.zoneName), desc: cleanSnapText(x.desc), amount: cents(effSub(x)), addons: x.addons.map(function (a) { return { label: cleanSnapText(a.label), price: cents(a.price) }; }) }; }),
      totals: { exGst: r2(ex), gst: money.gst, incGst: money.incGst, adjustment: r2(adj) },
      accepted: acceptedInfo(),
      snapshot: quoteSnapshot(),
      html: input.withHtml === false ? '' : quoteDocHtml(),
      driveName: driveQuoteName(),
      days: S.custom.travelDays
    };
  }
  // ---- server invoice: same document and payment history as the tool
  function invoice(input) {
    input = input || {};
    loadQuote(input);
    var opts = { ledger: input.ledger || [], amount: input.amount, invNo: input.invNo, date: new Date(input.date || Date.now()), completion: input.completion, notes: input.notes, noEarly: !!input.noEarly };
    var doc = invoiceDocHtml(input.stage || 'deposit', input.invNo || '', opts);
    var k = doc.calc;
    return { html: doc.html, title: doc.title, type: doc.type, amount: k.amount, gst: k.gst, totalInc: k.totalInc, contractInc: k.contractInc,
             paidToDate: k.paidToDate, balanceBefore: k.balanceBefore, balanceAfter: k.balanceAfter, progressNo: k.progressNo,
             earlyDiscount: k.early ? k.early.discount : 0, deposit: k.money.deposit, acceptedPrice: S.acceptedPrice || null };
  }
  // Everything that prices the job, as text (variations left out): two copies of a quote price the same when these match.
  // open: not accepted yet, so the client details that move a price count too
  function sigOf(state, open) { applyRestoredPayload({ state: JSON.parse(JSON.stringify(state || {})) }); return pricedSig(S, true) + (open ? clientSig(S) : ''); }
  function priceTable() {
    applyPriceOverrides({});
    return priceTableSpec().map(function (g) { return { title: g.title, rows: g.rows.map(function (r) { return { key: priceKey(r.path), label: r.label, unit: r.unit, text: !!r.text, original: priceGet(PRICE_DEFAULTS, r.path) }; }) }; });
  }
  return { version: '754bed6aa773', run: run, invoice: invoice, priceTable: priceTable, zoneDefaults: zoneDefaults, zoneLists: ZONE_LISTS, freshState: freshState,
           setPath: setPath, getPath: getPath, locations: LOCATIONS, services: SERVICES.map(function (x) { return x.key; }),
           statusAccepted: statusAccepted, sigOf: sigOf, keepPriced: keepPriced, keepsVariations: keepsVariations };
})();
