// =====================================================================
//  POXIT PRICING  (file: PoxitPricing.gs)
//  GENERATED from the quote tool (index.html) by tools/build-pricing.js.
//  Do not edit by hand: paste the new version whenever the tool's pricing changes.
//  Pricing version: 7e674a849825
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
  micro: 200,
  steelPrep: 250,
  // QBCC licence: 0 = not issued yet (signing a domestic job over the limit shows a warning), 1 = issued
  qbcc: { licensed:0, domesticLimit:3300, number:'' },
  // Work contract details. The warranty address is typed into the Price Table, never into this file: the repo is public.
  contract: { warrantyAddress:'', waitingFee:150 },
  // Workmanship warranty on products outside the standard 5 years (years). Line marking: delamination only.
  warranty: { micro:3, skim:2, lm:1 },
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
    'Casuarina':54.4, 'Bogangar':56.8, 'Cabarita Beach':57.5, 'Pottsville':62.9
  },
  nswSuburbs: ['Tweed Heads','Tweed Heads West','Bilambil','Tweed Heads South','Banora Point','Fingal Head','Terranora','Chinderah',
               'Tumbulgum','Cudgen','Kingscliff','Murwillumbah','Casuarina','Bogangar','Cabarita Beach','Pottsville'],
  travelFreeKm: 25, travelRate: 1.75,
  gs: { 'Premium Grind & Seal':85, 'Elite Grind & Seal':90 },
  // Pressure washing, Standard (chlorine) tier: the whole area drops to this rate once a job is over the threshold
  pwBulk: { over:100, rate:6 },
  // Offers, upgrades and deposits (all editable in the Price Table)
  offers: { warrantyStdYears:5, warrantyExtYears:5, warrantyPct:10, warrantyCap:0,
            priorityPct:5, priorityMin:250, priorityMax:1500, priorityDays:7,
            bundlePct:10, onsitePct:15, bookNowPct:2, promoPct:10, newServicePct:10, showcaseFlakeM2:10, priceLockDays:14, maxOffers:2,
            earlyPct:3, earlyMin:3000, depositCommercialPct:50,
            domTier1Max:3300, domTier1Pct:20, domTier2Max:19999, domTier2Pct:10, domTier3Pct:5, domNswPct:10 },
  // Basic Care Plan price by floor size (the Care Plan sign up credit)
  careBasic: [ {max:30, price:89}, {max:60, price:129}, {max:100, price:169}, {max:150, price:189}, {max:200, price:219} ],
  // Matte topcoat for epoxy: matting agent added to the Armourthane topcoat, priced per m² from the kit cost
  matte: { kitCost:0, kitM2:100, markup:2 },
  gsMin: { 'Premium Grind & Seal':450, 'Elite Grind & Seal':450 },
  gsDesc: { 'Premium Grind & Seal':'Grind prep + Premium matte seal · complete finish', 'Elite Grind & Seal':'Grind prep + Elite matte seal · complete finish' },
  aqua: 20,
  grindType: { 'Light Surface Prep':40, 'Medium Grind':45, 'Heavy Grind/Levelling':65 },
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
  rampEpoxyBatchKg: 22.2, rampEpoxyBatchCost: 55, rampEpoxyCoverage: 1.8, rampEpoxyMultiplier: 3, rampMin: 250,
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
  waste: { 'Light':0.39, 'Medium':0.86, 'Heavy':1.57 },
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
    { path:['benchtopMin'], label:'Benchtop minimum charge', unit:'$' }, { path:['micro'], label:'Microcement (Solidro)', unit:'$/m²' }, { path:['steelPrep'], label:'Stainless steel prep and metal primer', unit:'$' } ] });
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
    { path:['rampEpoxyMultiplier'], label:'Ramping epoxy + sand: labour multiplier on batch cost', unit:'×' },
    { path:['rampEpoxyBatchCost'], label:'Ramping epoxy + sand: material cost per batch', unit:'$' }, { path:['rampMin'], label:'Ramping minimum per ramp', unit:'$' } ] });
  const O = function(k, label, unit){ return { path:['offers',k], label:label, unit:unit }; };
  g.push({ title:'Upgrades (paid)', rows: [ O('warrantyStdYears','Standard workmanship warranty','yrs'), O('warrantyExtYears','Extended workmanship warranty','yrs'),
    O('warrantyPct','Warranty extension, % of job ex GST','%'), O('warrantyCap','Warranty extension cap (0 = no cap)','$'),
    O('priorityPct','Priority booking, % of job ex GST','%'), O('priorityMin','Priority booking minimum','$'), O('priorityMax','Priority booking maximum','$'),
    O('priorityDays','Priority start within','days') ] });
  g.push({ title:'Discounts & credits', note:'At most this many discounts or credits per job (paid upgrades never count).', rows: [ O('maxOffers','Offer limit per job','#'),
    O('bundlePct','Bundle discount on each area after the first','%'), O('onsitePct','On site add-on discount','%'), O('bookNowPct','Book today, % of total inc GST','%'),
    O('promoPct','Promotion: % off the job','%'), O('newServicePct','New service promotion: % off metallic and microcement','%'), O('showcaseFlakeM2','Showcase flake promotion: off per m² of flake','$/m²'),
    O('priceLockDays','Price lock (0 = off)','days'), O('earlyPct','Early payment discount, % of contract inc GST','%'), O('earlyMin','Early payment only on contracts from','$') ]
    .concat((PRICE.careBasic || []).map(function(t, i){ return { path:['careBasic', i, 'price'], label:'Care Plan credit (Basic price) up to ' + t.max + 'm²', unit:'$' }; })) });
  g.push({ title:'Deposits', note:'Domestic QLD deposits follow the QBCC limits by contract price inc GST. NSW suburbs use the NSW maximum.', rows: [ O('depositCommercialPct','Commercial deposit','%'),
    O('domTier1Max','Domestic tier 1: contracts up to','$'), O('domTier1Pct','Domestic tier 1 maximum deposit','%'),
    O('domTier2Max','Domestic tier 2: contracts up to','$'), O('domTier2Pct','Domestic tier 2 maximum deposit','%'), O('domTier3Pct','Domestic above tier 2 maximum deposit','%'), O('domNswPct','Domestic NSW (Tweed suburbs) maximum deposit','%') ] });
  g.push({ title:'Licensing', note:'Until the QBCC licence is issued, signing a domestic job over the limit shows a warning first.', rows: [
    { path:['qbcc','licensed'], label:'QBCC licence issued (1 = yes, 0 = not yet)', unit:'#' }, { path:['qbcc','domesticLimit'], label:'Domestic jobs need a QBCC licence over (inc GST)', unit:'$' },
    { path:['qbcc','number'], label:'QBCC licence number (prints on the work contract)', unit:'text', text:true } ] });
  g.push({ title:'Work contract', note:'The warranty address prints in the warranty section of the contract only, never on the quote or the invoice page.', rows: [
    { path:['contract','warrantyAddress'], label:'Registered office address for warranty claims', unit:'text', text:true }, { path:['contract','waitingFee'], label:'Waiting fee when held up on site', unit:'$/hr' },
    { path:['warranty','micro'], label:'Microcement workmanship warranty', unit:'yrs' }, { path:['warranty','skim'], label:'Skim coat workmanship warranty', unit:'yrs' }, { path:['warranty','lm'], label:'Line marking warranty (delamination only)', unit:'yrs' } ] });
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
  { key:'micro',    icon:'🪣', name:'Microcement', rate:'Solidro by Ideal Work — $200/m²' },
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
    client: { first:'', last:'', phone:'', email:'', address:'', suburb:'', location:'', entity:'Company', jobType:'Domestic', area:'', date:'', valid:'', ref:'', internalNotes:'', clientNotes:'', businessName:'', abn:'', customDeposit:'', priorityMode:'commence', addendum:false, startDate:'', completionDate:'' },
    services: {},
    docService: '',
    epoxyZones: [], tintedZones: [], sealZones: [], gsZones: [], aquaZones: [], grindZones: [], polishedZones: [], careZones: [], shineZones: [], sandtopZones: [], microZones: [],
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
    waste: { enabled:false, m2:0, tier:'Medium', runFee:true, runs:1 },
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
  if (list === 'microZones') return PRICE.micro || 200;
  return 0;
}
function zoneWallRate(list, z) {
  const r = parseFloat(z.wallRate);
  return (z.wallRate !== '' && z.wallRate !== undefined && z.wallRate !== null && isFinite(r)) ? r : zoneFloorRate(list, z);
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
function isNswJob() { return !!S.client && (PRICE.nswSuburbs || []).indexOf(S.client.suburb) > -1; }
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
  if (type === 'gs') return { name:'', type:'Premium Grind & Seal', area:0, finish:'Matte', walls:false, wallM2:0, wallRate:'' };
  if (type === 'aqua') return { name:'', area:0, walls:false, wallM2:0, wallRate:'' };
  if (type === 'micro') return { name:'', area:0, coat:'None', finish:'Matte', steel:false, walls:false, wallM2:0, wallRate:'' };
  if (type === 'sandtop') return { name:'', area:0, top:'UV Topcoat', finish:'Gloss', second:false, nonslip:false, pwFirst:false };
  if (type === 'grind') return { name:'', type:'Light Surface Prep', area:0, mvb:false };
  if (type === 'polished') return { name:'', gloss:'Satin', area:0 };
  if (type === 'care') return { name:'', type:'Level 2 Refresh Coat', area:0, nonslip:false };
  if (type === 'shine') return { name:'', tier:'Standard — Clean, Apply & Light Buff', area:0 };
  if (type === 'pw') return { name:'', area:0 };
  if (type === 'comm') return { name:'', system:'Hychem Premium', floor:0, wall:0, coving:0, joints:0, jointType:'Hyflex NS', routing:false, qty:1 };
  return null;
}
const ZONE_LISTS = { micro:'microZones', epoxy:'epoxyZones', tinted:'tintedZones', seal:'sealZones', gs:'gsZones', aqua:'aquaZones', grind:'grindZones', polished:'polishedZones', care:'careZones', shine:'shineZones', sandtop:'sandtopZones', pw:'pwZones', comm:'commAreas' };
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
  const lengthM = riseM * (r.ratio||12);
  const footprintM2 = lengthM * (r.width||0);
  const avgThicknessMm = (r.rise||0) / 2;
  const material = r.material || 'epoxysand';
  if (material === 'rapidset') {
    const kgNeeded = PRICE.rampCoverage * avgThicknessMm * footprintM2;
    const buckets = kgNeeded > 0 ? Math.ceil(kgNeeded / PRICE.rampMortarBucketKg) : 0;
    const cost = buckets * PRICE.rampMortarBucketCost;
    return { material:material, lengthM:lengthM, footprintM2:footprintM2, kgNeeded:kgNeeded, buckets:buckets, materialsCost:cost, cost:cost };
  }
  const kgNeeded = PRICE.rampEpoxyCoverage * avgThicknessMm * footprintM2;
  const batches = kgNeeded > 0 ? Math.ceil(kgNeeded / PRICE.rampEpoxyBatchKg) : 0;
  const materialsCost = batches * PRICE.rampEpoxyBatchCost;
  const byBatch = materialsCost * PRICE.rampEpoxyMultiplier;
  const cost = batches > 0 ? Math.max(byBatch, PRICE.rampMin) : 0;
  return { minApplied: batches > 0 && byBatch < PRICE.rampMin, material:material, lengthM:lengthM, footprintM2:footprintM2, kgNeeded:kgNeeded, batches:batches, materialsCost:materialsCost, cost:cost };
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
function pwPlanCalc() {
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
  gs:[2,80], grind:[1,80], polished:[3,60], aqua:[1,200], care:[1,100], shine:[1,150], sandtop:[1,150], comm:[3,60], pw:[1,300]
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
  const heavy = S.epoxyZones.some(function(z){ return hasCoat(z, 'Epoxy Removal'); }) || S.grindZones.some(function(z){ return /^Heavy/.test(z.type); });
  const med = S.epoxyZones.some(function(z){ return hasCoat(z, 'Single Paint') || hasCoat(z, 'Multi-Paint'); }) || S.grindZones.some(function(z){ return /^Medium/.test(z.type); });
  if (heavy) tier = 'Heavy'; else if (med) tier = 'Medium';
  return { m2: m2, tier: tier, runs: Math.max(1, Math.ceil(m2 / 150)) };
}
function applyAutoSite() {
  const a = autoFlags();
  if (!S.travel) S.travel = { mode:'suburb', place:'', km:0 };
  if (S.travel.mode === 'custom') S.client.suburb = S.travel.place || '';
  if (a.days) S.custom.travelDays = estimateDays().days;
  if (a.travel) S.custom.travelKm = travelBillableAuto();
  if (a.waste) {
    const w = wasteAuto();
    S.waste.enabled = w.m2 > 0; S.waste.m2 = w.m2; S.waste.tier = w.tier; S.waste.runFee = true; S.waste.runs = w.runs;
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
  const onsite = {}; onsiteZones().forEach(function(o){ onsite[o.key] = 1; });
  const yrs = warrantyYears();
  return applyLineEdits(buildSectionsRaw()).filter(function(x){ return !onsite[x.key]; }).map(function(x) {
    const g = warrantyGroup(x.key), W = PRICE.warranty;
    if (g === 'coat') x.warranty = 'Workmanship warranty: ' + yrs + ' year' + (yrs > 1 ? 's' : '');
    else if (g === 'micro') x.warranty = 'Workmanship warranty: ' + yearsText(W.micro) + ', on top of the manufacturer\'s product warranty';
    else if (g === 'skim') x.warranty = 'Workmanship warranty: ' + yearsText(W.skim);
    else if (g === 'lm') x.warranty = 'Warranty: ' + yearsText(W.lm) + ' against delamination only, normal wear excluded';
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
    if (!z.area && !wallM2(z)) desc = 'Edges and add ons';
    else desc += ' · ' + (z.area || 0) + 'm²' + finishText(z) + (z.sys === 'Microcement' ? '' : ' · Diamond Grind Included');
    const t = zoneTier(z);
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
    sections.push({ key:'gs-'+i, category:'🪓 Grind &amp; Seal', zoneName:z.name||('Zone '+(i+1)), desc:z.type + ' · ' + area + 'm²' + (area > 0 && area*rate < min ? ' (min charge $' + min + ')' : '') + finishText(z), addons:wa ? [wa] : [], subtotal:sub + (wa?wa.price:0) });
  });
  (S.microZones || []).forEach(function(z,i) {
    if (!z.area && !wallM2(z)) return;
    const area = z.area || 0;
    const addons = microLines(z);
    let sub = area * (PRICE.micro || 200) + addons.reduce(function(t, x){ return t + x.price; }, 0);
    const bt = benchtopTopUp(z, sub); if (bt > 0) { addons.push({ label:'Benchtop minimum charge ($' + PRICE.benchtopMin + ')', price: bt }); sub += bt; }
    sections.push({ key:'micro-'+i, category:'🪣 Microcement', zoneName:z.name||('Zone '+(i+1)), desc:'Solidro by Ideal Work · ' + area + 'm²' + finishText(z), addons:addons, subtotal:sub });
  });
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
    const base = z.area*(PRICE.grindType[z.type]||40);
    gSub += base;
    gAdd.push({ label:z.type + ' — ' + (z.name||'Zone '+(i+1)) + ' (' + z.area + 'm²)', price:base });
    if (z.mvb) { const m = z.area*PRICE.grindMvb; gSub += m; gAdd.push({ label:'MVB — ' + (z.name||'Zone '+(i+1)), price:m }); }
  });
  if (S.grindExtras.trip > 0) { const t = S.grindExtras.trip*PRICE.trip; gSub += t; gAdd.push({ label:'Trip Hazard Removal × ' + S.grindExtras.trip, price:t }); }
  if (S.grindExtras.lip > 0) { const l = S.grindExtras.lip*PRICE.lip; gSub += l; gAdd.push({ label:'Expansion Joint Lip Grind × ' + S.grindExtras.lip, price:l }); }
  if (gSub > 0) sections.push({ key:'grind', category:'⚙️ Concrete Grinding', zoneName:'', desc:'', addons:gAdd, subtotal:gSub });
  S.polishedZones.forEach(function(z,i) {
    if (!z.area) return;
    sections.push({ key:'polished-'+i, category:'✨ Polished Concrete', zoneName:z.name||('Zone '+(i+1)), desc:'Mechanical Polish · ' + z.gloss + ' · ' + z.area + 'm²', addons:[], subtotal:z.area*PRICE.polished });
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
    const matLabel = c.material === 'rapidset' ? (c.buckets + ' × 10kg Rapidset bucket' + (c.buckets===1?'':'s')) : ('Epoxy + Sand Build-Up, ' + c.batches + ' batch' + (c.batches===1?'':'es'));
    rampAdd.push({ label:(r.name||'Ramp '+(i+1)) + ' — ' + r.rise + 'mm rise × ' + r.width + 'm wide (' + matLabel + ')', price:c.cost });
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
    sections.push({ key:'travel', category:'🚗 Travel', zoneName:'', desc:where + S.custom.travelKm + 'km each way beyond ' + PRICE.travelFreeKm + 'km free zone, return trip x ' + tDays + ' day' + (tDays>1?'s':'') + ' = ' + tKm.toFixed(1) + 'km @ $' + PRICE.travelRate + '/km', addons:[], subtotal:tCost });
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
  const exGst = base + customItems + adjustment;
  return { exGst: exGst, gst: exGst * 0.1, incGst: exGst * 1.1 };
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
function spallingOptionsDocHTML() {
  const o = spallingOptions();
  if (!o) return '';
  const other = o.options[2 - o.include];
  let h = '<div class="payment-box" style="margin-top:16px;"><div class="payment-title">Spalling Repair Options</div>';
  o.options.forEach(function(x) {
    const inc = x.n === o.include;
    h += '<div class="payment-row"><div><strong>Option ' + x.n + ': ' + x.name + '</strong>' + (inc ? ' (included in the Contract Price)' : '') +
      '<br><span style="font-size:10.5px;color:#777;">' + x.section.addons.map(function(a){ return a.label; }).join(' · ') + '</span></div>' +
      '<div class="p-amount">' + fmt(x.price) + ' ex GST</div></div>' +
      '<div class="payment-row"><div>Quote total with Option ' + x.n + ' (inc GST)</div><div class="p-amount">' + fmt(x.totals.incGst) + '</div></div>';
  });
  h += '<p style="font-size:11px;line-height:1.6;color:#555;margin:8px 0 0;">The Contract Price above includes Option ' + o.include + '. Choose Option ' + other.n + ' instead and the total becomes ' + fmt(other.totals.incGst) + ' inc GST.</p></div>';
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
function customRowsHTML() {
  return S.custom.items.map(function(ci) {
    if (!ci.price) return '';
    const qt = lineQtyText(leNum(ci.qty), ci.unit, leNum(ci.rate));
    return '<tr class="zone-row"><td><span class="zone-cat">' + (ci.desc || 'Custom Item') + '</span>' +
      (ci.note ? '<br><span class="zone-desc">' + String(ci.note).replace(/\n/g, '<br>') + '</span>' : '') +
      (qt ? '<br><span class="zone-desc">' + qt + '</span>' : '') +
      '</td><td class="price-col zone-price">' + fmt(ci.price) + '</td></tr>';
  }).join('');
}
function effSub(sec) {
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
function fmt(n) { return (n < 0 ? '-$' : '$') + Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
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
const DOM_SIGNATURE = 'data:image/png;base64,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';
function domSignatureImg() {
  return /^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(DOM_SIGNATURE)
    ? '<img class="dom-sig" src="' + DOM_SIGNATURE + '" alt="Signature of Dominic Amsteins" width="170" height="37" style="display:block;width:170px;height:37px;">' : '';
}
function docSignOffHTML() {
  const E = docEntity();
  return '<div class="doc-signoff" style="margin-top:22px;page-break-inside:avoid;break-inside:avoid;">' + domSignatureImg() +
    '<div style="border-top:1px solid #333;width:260px;margin-top:4px;padding-top:5px;font-size:11.5px;color:#111;"><strong>' + E.director + '</strong><br>' + E.directorTitle + ', ' + E.legalName + '</div></div>';
}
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
  return sections.map(function(sec) {
    const addonRows = sec.addons.map(function(a) {
      return withPrices
        ? '<tr class="addon-row"><td class="addon-label">↳ ' + a.label + '</td><td class="addon-price price-col">' + fmt(a.price) + '</td></tr>'
        : '<tr class="addon-row"><td class="addon-label" colspan="2">↳ ' + a.label + '</td></tr>';
    }).join('');
    return '<tr class="zone-row"><td><span class="zone-cat">' + sec.category + '</span>' +
      (sec.zoneName ? '<span class="zone-name"> — ' + sec.zoneName + '</span>' : '') +
      (sec.desc ? '<br><span class="zone-desc">' + String(sec.desc).replace(/\n/g, '<br>') + '</span>' : '') +
      (sec.finish ? '<br><span class="zone-desc" style="font-style:normal;color:#333;"><strong>' + sec.finish.name + ' finish:</strong> ' + sec.finish.desc + '</span>' : '') +
      (sec.qtyText ? '<br><span class="zone-desc">' + sec.qtyText + '</span>' : '') +
      (sec.warranty ? '<br><span class="zone-desc" style="font-style:normal;color:#0a8f8a;">' + sec.warranty + '</span>' : '') + '</td>' +
      '<td class="price-col zone-price">' + fmt(effSub(sec)) + '</td></tr>' + addonRows;
  }).join('<tr class="spacer-row"><td colspan="2"></td></tr>');
}
function quoteDocHtml() {
  const c = S.client;
  const client = (c.first + ' ' + c.last).trim() || '—';
  const money = quoteMoney();
  const sections = money.sections, adjustment = money.adjustment;
  const total = money.totalEx;
  const gst = total*0.1, incGst = total+gst;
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
    '<tr class="total-dep"><td>Deposit to confirm booking: ' + (money.deposit.custom ? money.deposit.actualPct + '%' : money.deposit.pct + '%' + (money.deposit.domestic ? ' (' + depositLimitName() + ' maximum)' : '')) + '</td><td class="price-col">' + fmt(money.deposit.amount) + '</td></tr></table>' +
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
    docSignOffHTML() +
    '</div>' + docFooter() +
    '<scr' + 'ipt>window.onload = function(){ window.print(); };</scr' + 'ipt></body></html>';
  return html;
}
const WORK_TERMS = [
  ["S", "ACCEPTANCE OF CONTRACT"],
  ["H", "19.1 Written Contract Requirement"],
  ["P", "For domestic building work where the contract price exceeds $3,300 (including GST), this contract must be signed by both parties before work commences. The Client must receive a fully signed copy within 5 business days of signing and before any work starts. This requirement is consistent with the Queensland Building and Construction Commission Act 1991."],
  ["H", "19.2 How to Accept This Contract"],
  ["P", "You may accept this contract in any of the following ways:"],
  ["T", [["Option 1 (Preferred):", "Sign and return this contract by email or post. Both parties must sign before work begins on domestic jobs over $3,300."], ["Option 2 (Electronic):", "Sign electronically using an electronic signature service. Where section 19.1 does not require signatures, you may instead reply to the email or text message delivering this contract with the words \"I accept\". Electronic acceptance carries the same legal effect as a handwritten signature."], ["Option 3 (By Conduct):", "For domestic jobs of $3,300 or less and for commercial jobs: paying the deposit OR allowing work to begin on site means you have accepted all terms in this contract. You must have received this contract before making any payment."]]],
  ["H", "19.3 No Acceptance, No Deposit, No Start Date"],
  ["P", "No deposit will be accepted and no start date will be booked until we have received a signed copy of this contract, an electronic signature or, where section 19.2 allows it, a written acceptance by email or text message. We reserve the right to offer your scheduled date to another client until acceptance is received."],
  ["H", "19.4 Receipt Required Before Payment"],
  ["P", "By making the deposit payment you confirm that you have received, read, and understood this contract. If you have not received a copy of this contract, do not make any payment. Contact us to request a copy before proceeding."],
  ["H", "19.5 Domestic Jobs of $20,000 or More"],
  ["P", "For domestic building work with a contract price of $20,000 or more (including GST), each item below must be completed before this contract is signed and before any deposit is paid:"],
  ["T", [["[ ]", "The Client has been given the QBCC Consumer Building Guide before signing this contract."], ["[ ]", "The estimated start date and the practical completion date are filled in on the cover page of this contract."], ["[ ]", "The contract price is stated and the deposit is within the limit set out in section 3.1."], ["[ ]", "This contract has been signed by both the Client and Poxit Flooring Pty Ltd."]]],
  ["P", "Client initials: ____________"],
  ["S", "1. SCOPE OF WORK"],
  ["P", "The works to be carried out by Poxit Flooring Pty Ltd (\"Contractor\") are described in the attached Quote or Schedule of Works. Any item not specifically listed in the Quote is excluded from the contract price. The Contractor reserves the right to adjust methods and materials where site conditions reasonably require, provided the agreed outcome is achieved."],
  ["S", "2. CONTRACT PRICE"],
  ["P", "The contract price is the amount stated in the attached Quote, inclusive of GST unless otherwise stated. The contract price is based on the site conditions and scope described at the time of quoting. Changes to scope, unforeseen site conditions, or variations requested by the Client may alter the final price in accordance with Sections 4 and 5 of this contract."],
  ["S", "3. PAYMENT TERMS"],
  ["H", "3.1 Deposit"],
  ["P", "A deposit is required before any materials are ordered or a start date is confirmed. The deposit amount is stated in the Quote and on the deposit invoice, and is set by the type of job and the contract price including GST:"],
  ["T", [["Domestic, Queensland", "Contract price $3,300 or less (inc GST): up to 20% of the contract price"], ["Domestic, Queensland", "Contract price $3,301 to $19,999 (inc GST): no more than 10% of the contract price"], ["Domestic, Queensland", "Contract price $20,000 or more (inc GST): no more than 5% of the contract price"], ["Domestic, New South Wales", "Any contract price: no more than 10% of the contract price"], ["Commercial", "50% of the contract price"]]],
  ["P", "For domestic jobs, the deposit is applied to the contract price and is dealt with in accordance with this contract and the law of the state where the site is located. For commercial jobs, the deposit is non refundable once materials have been ordered or work has commenced, except as required by law."],
  ["H", "3.2 Progress Payments"],
  ["P", "For contracts with a value over $10,000, progress payments will be invoiced at stages agreed in the Quote or Schedule of Works. Each progress payment relates directly to work already carried out on site and is in proportion to it. Each progress payment is due by the due date on its invoice. Work will not continue to the next stage until the preceding progress payment has been received."],
  ["H", "3.3 Final Payment"],
  ["P", "The final balance is due and payable on the day of practical completion, prior to the Contractor vacating the site. If payment is not received on the day of completion, the Contractor may keep possession of any uninstalled materials and its own equipment until payment is made. If the final invoice shows a later due date, interest under section 3.4 runs from that later date."],
  ["H", "3.4 Late Payment"],
  ["P", "Invoices not paid by the due date will accrue interest at the rate of 10% per annum, calculated daily. The Contractor may suspend works and remove uninstalled materials from site if payment remains outstanding for more than 5 business days after the due date, without liability to the Client for any resulting delay or loss."],
  ["H", "3.5 GST"],
  ["P", "All prices include GST unless stated otherwise. Care Plan prices are shown plus GST. A tax invoice will be issued for each payment milestone."],
  ["H", "3.6 Payment Method"],
  ["P", "Payment by direct bank transfer to the account stated in the Payment Details section of this contract. Cash payments are not accepted. The Contractor does not accept liability for payments sent to incorrect account details provided by a third party."],
  ["H", "3.7 Early Payment Discount"],
  ["P", "This discount applies where the contract total (the contract price plus approved variations, including GST) is $3,000 or more. If the full final balance is received by 11:59pm on the completion date shown on the final invoice, 3% of the contract total comes off that invoice. If the balance is received after that time, the full amount is payable. The discount counts as one of the maximum of two discounts or credits allowed on any job."],
  ["S", "4. VARIATIONS AND UNFORESEEN WORKS"],
  ["H", "4.1 Variations"],
  ["P", "Any change to the scope of work requested by the Client after this contract is accepted constitutes a variation. Variations must be agreed in writing before the varied work commences. The Contractor is not obliged to carry out variation work until a variation agreement is signed or confirmed by both parties."],
  ["H", "4.2 Unforeseen Site Conditions"],
  ["P", "If the Contractor encounters site conditions that were not reasonably foreseeable at the time of quoting (including but not limited to: contaminated substrate, hidden structural defects, excessive moisture, or buried services), the Contractor will notify the Client in writing. The cost of addressing these conditions will be agreed as a variation before any additional work proceeds."],
  ["H", "4.3 Substrate Preparation"],
  ["P", "The contract price includes standard substrate preparation as described in the Quote. If additional grinding, patching, levelling or repair is required beyond what was reasonably foreseeable, this will be quoted and agreed as a variation before proceeding."],
  ["H", "4.4 Concealed Services"],
  ["P", "The Client is responsible for identifying and marking all concealed services (water pipes, electrical conduits, gas lines) prior to work commencing. The Contractor accepts no liability for damage to unmarked services."],
  ["H", "4.5 Price Increases on Extended Projects"],
  ["P", "If commencement is delayed by more than 60 days from the original agreed start date due to circumstances outside the Contractor's control, the Contractor may review the contract price to reflect any material price increases incurred during that period. The Contractor will give the Client the revised price in writing first. The Client may accept it or end this contract without penalty, in which case any deposit paid will be refunded less reasonable costs already incurred."],
  ["H", "4.6 Agreed Variations in Writing"],
  ["P", "All variations must be documented in writing (including by email or text message) and accepted by both parties before the varied work is performed. The Client will be given a copy within 5 business days of agreeing to it and before the varied work starts. Verbal agreements for variations will not be binding on the Contractor."],
  ["H", "4.7 Disclosure of Known Issues"],
  ["P", "The Client must disclose to the Contractor, before work commences, any known issues with the substrate or site that may affect the works, including previous coatings, repairs, moisture ingress, chemical exposure, or structural movement. Failure to disclose known issues may void any warranty applying to the affected area and may give rise to additional costs charged as a variation."],
  ["S", "5. MOISTURE TESTING AND RETURN VISIT FEES"],
  ["P", "Concrete substrates must meet acceptable moisture levels before coatings are applied. If moisture testing at commencement reveals readings above the acceptable threshold for the specified product, work will not proceed on that day. A return visit fee to cover travel, labour and mobilisation costs applies only where the amount is stated in the Quote or agreed in writing before the return visit. This fee is payable before the return visit is scheduled. The Contractor will recommend appropriate remediation but does not guarantee moisture levels will reduce within any specific timeframe."],
  ["S", "6. TIMEFRAMES"],
  ["H", "6.1 Estimated Dates"],
  ["P", "Start and completion dates stated in the Quote are estimates only and are not guaranteed unless expressly stated as fixed dates in writing. Dates are subject to receipt of the deposit, acceptable site conditions, and weather."],
  ["P", "The estimated start date and the practical completion date for the works are recorded on the cover page of this contract. For domestic jobs over $3,300 (including GST), the practical completion date must be filled in before this contract is signed. For domestic jobs of $20,000 or more, both dates must be filled in."],
  ["H", "6.2 Delays Outside Our Control"],
  ["P", "The Contractor is not liable for delays caused by weather, supply chain disruptions, acts of government, site access issues, or any cause outside the Contractor's reasonable control. The Contractor will notify the Client of any anticipated delay as soon as practicable."],
  ["H", "6.3 Practical Completion"],
  ["P", "Practical completion occurs when the works described in the Quote have been substantially completed to the standard described in this contract, allowing for minor defects that do not prevent normal use of the area. The Contractor will notify the Client in writing when practical completion is reached."],
  ["S", "7. CLIENT RESPONSIBILITIES"],
  ["H", "7.1 Site Access"],
  ["P", "The Client must provide the Contractor with clear, unobstructed access to the work area by the agreed start time on each day of the works. If access is not available by the agreed time, a waiting fee of {{WAITING_FEE}} per hour may apply after a 30 minute grace period."],
  ["H", "7.2 Furniture and Contents"],
  ["P", "The Client is responsible for removing all furniture, floor coverings, rugs, and personal items from the work area prior to the Contractor's arrival. The Contractor will not move furniture or personal items unless specifically agreed in the Quote. The Contractor accepts no liability for damage to items left in the work area."],
  ["H", "7.3 Utilities"],
  ["P", "The Client must ensure that power and water are available at the site for the duration of the works at no charge to the Contractor."],
  ["H", "7.4 Travel Fees"],
  ["P", "If the site is located beyond the standard service area, a travel fee as stated in the Quote will apply. If the Client requests rescheduling within 48 hours of the agreed start date, a call out fee may apply."],
  ["S", "8. SITE CONDITIONS"],
  ["P", "The Client warrants that the substrate and surrounding area are in a suitable condition to receive the works as described in the Quote. The Contractor will carry out an inspection before commencement and may decline to commence work if site conditions are, in the Contractor's professional judgement, unsuitable. If work cannot commence due to unsuitable site conditions caused by the Client, a mobilisation fee may be charged."],
  ["S", "9. CURING AND ACCESS RESTRICTIONS"],
  ["H", "9.1 Curing Periods"],
  ["P", "All coatings, epoxies, and polished concrete finishes require a curing period before foot or vehicle traffic is permitted. Minimum curing periods are specified in the product data sheets and will be advised in writing at practical completion. Typical minimum periods are:"],
  ["T", [["Foot traffic:", "24 to 48 hours (product and temperature dependent)"], ["Light vehicle:", "5 to 7 days"], ["Full vehicle load:", "28 days"], ["Chemical exposure:", "As per product data sheet"]]],
  ["H", "9.2 Client Responsibility During Curing"],
  ["P", "The Client is responsible for ensuring the cured area is not accessed before the stated curing period has elapsed. The Contractor accepts no liability for damage to the finish caused by premature access, contamination, or chemical exposure during the curing period."],
  ["S", "10. WARRANTY"],
  ["H", "10.1 General Warranty Statement"],
  ["P", "The Contractor warrants that the works will be carried out in a professional manner using materials suitable for the specified application, and that finishes will substantially conform to the agreed specification at the time of practical completion."],
  ["H", "10.2 Coating Systems and Grind and Seal"],
  ["P", "Warranty period: 5 years from practical completion, included in the contract price. This workmanship warranty covers flake, quartz, metallic and solid colour epoxy systems, polyurethane and polyaspartic topcoats, and grind and seal. It covers delamination, peeling (including hot tyre pickup) and bubbling not caused by moisture, contamination, or misuse. This warranty applies only where the substrate met the required preparation standard and moisture readings were within acceptable limits at the time of application."],
  ["H", "10.3 Polished Concrete"],
  ["P", "Mechanically polished concrete does not carry a workmanship warranty period, because no product is put down on the concrete. Natural aggregate variation, colour differences between slabs or pours, and minor surface undulations inherent in the original concrete are not defects. The rights in section 10.8 still apply."],
  ["H", "10.4 Concrete Repairs and Patching"],
  ["P", "Epoxy mortar repairs: 6 months for structural bonding of the repair mortar to the host concrete. Cementitious repairs: the workmanship warranty does not cover the repaired areas, or any coating failure caused by them. Cracking due to underlying structural movement, thermal expansion, or slab settlement is excluded from warranty."],
  ["H", "10.5 Grinding and Surface Preparation Only"],
  ["P", "No coating or finish warranty applies where the Contractor has been engaged solely for grinding and surface preparation, and coatings are to be applied by others."],
  ["H", "10.6 Warranty Exclusions"],
  ["P", "The following are expressly excluded from the warranties in this section:"],
  ["L", "(a) Damage caused by incorrect cleaning products, chemicals, or abrasive tools."],
  ["L", "(b) Damage caused by impacts, heavy dragging of furniture or equipment, or sharp objects."],
  ["L", "(c) Deterioration caused by exposure to temperatures outside the product's specified operating range."],
  ["L", "(d) Defects caused by movement, settlement, or cracking in the underlying structure."],
  ["L", "(e) Damage arising from flooding, water ingress from external sources, or ongoing moisture migration through the slab."],
  ["L", "(f) Normal wear and tear consistent with the expected durability of the finish."],
  ["L", "(g) Any defect that was visible and accepted by the Client at practical completion."],
  ["H", "10.7 Warranty Claim Process"],
  ["P", "To make a warranty claim the Client must notify the Contractor in writing within the warranty period, describing the defect and providing photographs. Send claims to Poxit Flooring Pty Ltd, {{WARRANTY_ADDRESS}}, dominic@poxitflooring.com.au, 0478 495 995. The Contractor will inspect within 10 business days of receiving the notice. If the defect is covered, the Contractor will repair or recoat the affected area at no charge, including the cost of the inspection. The Client pays their own cost of sending the claim."],
  ["H", "10.8 Statutory Warranties"],
  ["P", "Nothing in this warranty limits any right the Client may have under the Queensland Building and Construction Commission Act 1991, the Australian Consumer Law, or any other applicable legislation that cannot be excluded by contract. The warranties in this section are in addition to those rights."],
  ["P", "Our goods and services come with guarantees that cannot be excluded under the Australian Consumer Law. For major failures with the service, you are entitled:"],
  ["L", "(a) to cancel your service contract with us; and"],
  ["L", "(b) to a refund for the unused portion, or to compensation for its reduced value."],
  ["P", "You are also entitled to choose a refund or replacement for major failures with goods. If a failure with the goods or a service does not amount to a major failure, you are entitled to have the failure rectified in a reasonable time. If this is not done you are entitled to a refund for the goods and to cancel the contract for the service and obtain a refund of any unused portion. You are also entitled to be compensated for any other reasonably foreseeable loss or damage from a failure in the goods or service."],
  ["H", "10.9 Sealers"],
  ["P", "Sealer work (tinted sealer, clean and seal, AquaSeal and other sealer only work) does not carry a workmanship warranty. Grind and seal is the exception and is covered by section 10.2. The rights in section 10.8 still apply."],
  ["H", "10.10 Microcement, Skim Coats and Line Marking"],
  ["T", [["Microcement:", "3 years from practical completion for workmanship. This is on top of the manufacturer's product warranty."], ["Skim coats:", "2 years from practical completion for workmanship. The exclusion for cementitious repairs in section 10.4 does not apply to skim coats."], ["Line marking:", "12 months from practical completion against delamination only. Normal wear is not covered."]]],
  ["P", "The exclusions in section 10.6 apply to this section. The rights in section 10.8 still apply."],
  ["S", "11. INSURANCE"],
  ["P", "The Contractor holds current public liability insurance of not less than $20,000,000 per occurrence. Evidence of current insurance will be provided to the Client upon request. The Client is responsible for ensuring that the site and any contents not directly forming part of the works are covered by the Client's own insurance during the works."],
  ["S", "12. SURFACE FINISH AND COLOUR"],
  ["P", "Concrete and epoxy finishes are subject to natural variation in colour, texture, and aggregate distribution. The Client acknowledges that:"],
  ["L", "(a) Samples and photos provided during quoting are indicative only and the final finish may vary due to the characteristics of the specific substrate."],
  ["L", "(b) Colour and gloss levels may vary between pours, bays, or sections of the same floor."],
  ["L", "(c) Variations of this nature are inherent in the product and are not considered defects."],
  ["P", "The Client confirms they have viewed representative samples and accepted the natural variation inherent in the chosen finish prior to signing this contract."],
  ["S", "12A. PHOTOGRAPHY AND SOCIAL MEDIA CONSENT"],
  ["P", "The Contractor may photograph or video the works before, during, and after completion for quality assurance, portfolio, and marketing purposes. By accepting this contract the Client consents to the use of these images and videos on the Contractor's website and social media platforms. Images will not include identifying information about the Client or the specific address without separate written consent. The Client may withdraw this consent at any time by written notice to the Contractor."],
  ["S", "12B. SITE SIGNAGE"],
  ["P", "The Contractor may erect a company sign or branded board at or near the site entrance during the works. The Client consents to the placement of such signage. The Contractor will remove all signage upon completion of the works or earlier upon written request from the Client."],
  ["S", "13. CLIENT INTERFERENCE"],
  ["P", "The Client must not direct or instruct the Contractor's employees or subcontractors on site. All directions regarding the works must be given to the Contractor's nominated site supervisor. The Client must not interfere with the Contractor's methods, materials, or equipment. If the Client directs or performs work on the substrate or finished surface without the Contractor's written consent, all warranties for the affected area will be voided."],
  ["S", "14. PRICE VALIDITY"],
  ["P", "The price in the Quote is valid for 14 days from the date of the Quote and is locked in once the deposit is received. If the Client has not accepted and paid the deposit within those 14 days, the Contractor may revise the price before acceptance. The Contractor will notify the Client in writing of any proposed price revision before proceeding. The Client may accept the revised price or withdraw without penalty, in which case any deposit paid will be refunded less reasonable costs already incurred. Delays to the start date after acceptance are covered by section 4.5."],
  ["S", "15. SUSPENSION AND TERMINATION"],
  ["H", "15.1 Suspension by Contractor"],
  ["P", "The Contractor may suspend works immediately if: (a) any payment under this contract is overdue by more than 5 business days; (b) the Client fails to provide site access; (c) the site presents an immediate safety risk; or (d) the Client materially breaches this contract. The Contractor will not be liable for any loss caused by a suspension made on reasonable grounds."],
  ["H", "15.2 Termination for Non Payment"],
  ["P", "If any payment under this contract remains unpaid for more than 10 business days after the due date, the Contractor may terminate this contract by written notice. On termination the Client remains liable for the value of all work completed to the date of termination, plus any restocking or demobilisation costs reasonably incurred."],
  ["H", "15.3 Termination by Client"],
  ["P", "The Client may terminate this contract by giving written notice to the Contractor. If the Client terminates before work has commenced, any deposit paid will be refunded less reasonable costs already incurred, unless section 3.1 says otherwise for a commercial job. If the Client terminates after work has commenced, the Client is liable for the value of all work and materials supplied to the date of termination, plus a reasonable amount for lost profit on the uncompleted work to a maximum of 10% of the remaining contract value."],
  ["S", "15A. RETENTION OF TITLE"],
  ["P", "Title to all materials supplied by the Contractor remains with the Contractor until full payment for those materials has been received. Until title passes, the Client must not sell, encumber, or otherwise deal with the materials. The Contractor may enter the site to recover uninstalled materials if payment is not made by the due date. This clause does not apply to materials that have been incorporated into the substrate in a manner that makes removal impractical."],
  ["S", "16. LIMITATION OF LIABILITY"],
  ["P", "To the maximum extent permitted by law:"],
  ["L", "(a) The Contractor's total liability to the Client under or in connection with this contract is limited to the contract price paid by the Client."],
  ["L", "(b) The Contractor is not liable for any indirect, consequential, or economic loss, including loss of use, loss of profit, or costs of alternative accommodation."],
  ["L", "(c) The Contractor is not liable for damage to the substrate caused by existing conditions, including latent defects, concealed moisture, or contamination not disclosed by the Client."],
  ["P", "Nothing in this section limits the Client's rights under the Queensland Building and Construction Commission Act 1991 or the Australian Consumer Law."],
  ["S", "17. DISPUTE RESOLUTION"],
  ["P", "If a dispute arises under or in connection with this contract, the parties agree to first attempt to resolve it by direct negotiation. If the dispute cannot be resolved within 10 business days of one party giving written notice of the dispute to the other, either party may refer the dispute to the Queensland Building and Construction Commission (QBCC) or to mediation. The parties agree not to commence litigation without first exhausting these steps, except where urgent interlocutory relief is required."],
  ["P", "For an unpaid invoice, a written reminder or letter of demand that states the amount owing counts as written notice under this section. If the Client does not dispute the amount in writing within 10 business days of that notice, the Contractor may take recovery action without taking any further step under this section."],
  ["S", "18. RECOVERY AND LEGAL COSTS"],
  ["P", "If an amount under this contract is overdue and is not genuinely in dispute, the Client agrees to pay the reasonable costs the Contractor incurs in recovering it, including debt recovery fees, solicitor fees, and court costs, whether or not court proceedings are started."],
  ["S", "18A. GOVERNING LAW"],
  ["P", "This contract is governed by the law of the state where the site is located, being Queensland or New South Wales. The parties submit to the courts and tribunals of that state. Where the site is in New South Wales, references in this contract to Queensland legislation or the QBCC are to be read as references to the equivalent New South Wales legislation and authority, including the Home Building Act 1989 (NSW) and NSW Fair Trading."]
];
const COOLING_OFF_NOTICE = "Under the Queensland Building and Construction Commission Act 1991, if this is a regulated domestic building contract, you have a right to a cooling off period of 5 business days. It starts the day after you receive this signed contract and, for contracts of $20,000 or more, the QBCC Consumer Building Guide. During this period you may withdraw from the contract by giving the Contractor a signed written notice saying you are withdrawing under section 35 of Schedule 1B of that Act. If you withdraw, you must pay the Contractor $100 plus any out of pocket expenses the Contractor reasonably incurred before you withdrew, and the Contractor must refund anything you have paid above that amount. The Contractor must not carry out any building work during the cooling off period. Contact the QBCC on 139 333 or visit qbcc.qld.gov.au for information about your rights.";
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
    '<div class="sig-imgwrap sig-dom">' + domSignatureImg() + '</div>' + '<div class="sig-label">Signature</div>' +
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
  const ss = '<style>body{font-family:Arial,sans-serif;font-size:11px;color:#222;margin:0;padding:0;} .wc-page{max-width:780px;margin:0 auto;padding:32px 36px 24px;} h1{font-size:15px;text-transform:uppercase;letter-spacing:1px;color:#0ABAB5;margin:0 0 4px;} .wc-ref{font-size:11px;color:#555;margin-bottom:16px;} h2{font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:#333;margin:16px 0 4px;border-bottom:1px solid #ddd;padding-bottom:2px;} p{margin:4px 0 8px;line-height:1.65;} .sig-box{margin-top:32px;display:flex;gap:40px;flex-wrap:wrap;} .sig-party{flex:1;min-width:220px;border-top:2px solid #0ABAB5;padding-top:12px;} .sig-title{font-weight:bold;font-size:11.5px;margin-bottom:12px;text-transform:uppercase;letter-spacing:.5px;} .sig-line{border-bottom:1px solid #333;height:28px;margin-bottom:6px;} .sig-label{font-size:10px;color:#555;margin-bottom:12px;} .sig-imgwrap{border-bottom:1px solid #333;height:56px;margin-bottom:6px;} .sig-img{display:block;height:54px;max-width:240px;object-fit:contain;object-position:left bottom;} .sig-dom{padding-top:12px;box-sizing:border-box;} .sig-filled{border-bottom:1px solid #333;min-height:22px;padding:6px 0 2px;font-size:11.5px;margin-bottom:6px;color:#111;} .sig-e{font-size:10.5px;color:#333;border-bottom:1px solid #333;padding:8px 0 4px;margin-bottom:6px;} .wc-footer{margin-top:28px;font-size:9.5px;color:#888;text-align:center;border-top:1px solid #eee;padding-top:8px;} h3{font-size:11px;color:#111;margin:10px 0 2px;} .wc-page h2{margin-top:18px;} .wc-page h2,.wc-page h3{page-break-after:avoid;break-after:avoid;} .wc-t{width:100%;border-collapse:collapse;margin:4px 0 10px;} .wc-t td{padding:5px 8px;border-bottom:1px solid #ddd;background:#f6f6f6;vertical-align:top;line-height:1.5;font-size:11px;} .wc-t tr{page-break-inside:avoid;break-inside:avoid;} .wc-t td.wc-k{font-weight:bold;width:150px;} .wc-page .wc-li{margin:2px 0 4px 14px;} @media print{body{margin:0;} .wc-page{padding:24px 28px 16px;}}</style>';
  const esc = function(v){ return String(v === undefined || v === null ? '' : v).replace(/[&<>"]/g, function(ch){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[ch]; }); };
  const fill = function(t) {
    const addr = String(PRICE.contract.warrantyAddress || '').trim();
    return esc(String(t).replace('{{WARRANTY_ADDRESS}}, ', addr ? addr + ', ' : '').replace('{{WAITING_FEE}}', '$' + PRICE.contract.waitingFee)
      .replace(/Poxit Flooring Pty Ltd/g, E.legalName));
  };
  const table = function(rows) { return '<table class="wc-t">' + rows.map(function(r){ return '<tr><td class="wc-k"' + (/^\[/.test(r[0]) ? ' style="width:30px;white-space:nowrap;"' : '') + '>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; };
  const line = '____________________';
  const jobType = !isDomestic() ? 'Commercial' : isNswJob() ? 'Domestic NSW' : 'Domestic QLD';
  const licence = String(PRICE.qbcc.number || '').trim();
  const site = [c.address, c.suburb].filter(Boolean).join(', ');
  const cover = '<h2>COVER PAGE</h2>' + table([
    ['Client', client + (c.businessName ? ', ' + c.businessName : '') + (c.abn ? ' (ABN ' + c.abn + ')' : '')],
    ['Client phone and email', [c.phone, c.email].filter(Boolean).join(', ') || line],
    ['Site address', site || line],
    ['Contract date', esc(sig.contractorDate || fmtAUDate(new Date()))],
    ['Quote', 'Reference ' + (c.ref || '—') + ', dated ' + (c.date || '—')],
    ['Contract value', '<strong>' + fmt(incGst) + ' (inc GST)</strong>'],
    ['Deposit', '<strong>' + fmt(dep.amount) + ' (inc GST)</strong>' + (dep.custom ? '' : ', ' + dep.pct + '% of the contract price')],
    ['Job type', jobType],
    ['Estimated start date', esc(c.startDate) || line],
    ['Practical completion date', esc(c.completionDate) || line],
    [isNswJob() ? 'Licence No.' : 'QBCC Licence No.', esc(licence) || line]
  ]) + '<h2>PARTIES TO THIS CONTRACT</h2>' + table([
    ['Contractor', E.legalName + ', ABN ' + E.abn + (E.acn ? ', ACN ' + E.acn : '')],
    [E.directorTitle, E.director],
    ['Contact', E.phone + ', ' + E.email + ', ' + E.web],
    ['Address', E.office]
  ]) + '<h2>PAYMENT DETAILS</h2><p>All payments must be made by direct bank transfer to the ' + E.bankAccountName + ' account printed on your Poxit Flooring invoice. Please include your name and job address as the payment reference. Payments are due by the date stated on each invoice. Work will not commence or continue until the required deposit or progress payment has been received and cleared.</p>';
  const terms = cover + WORK_TERMS.map(function(b) {
    if (b[0] === 'S') return '<h2>' + fill(b[1]) + '</h2>';
    if (b[0] === 'H') return '<h3>' + fill(b[1]) + '</h3>';
    if (b[0] === 'L') return '<p class="wc-li">' + fill(b[1]) + '</p>';
    if (b[0] === 'T') return table(b[1].map(function(r){ return [fill(r[0]), fill(r[1])]; }));
    return '<p>' + fill(b[1]) + '</p>';
  }).join('');

  const sigBox = contractSigBox(E, client, c, sig);

  const coolingOff = isDomestic()
    ? '<div class="wc-keep" style="margin-top:16px;padding:10px;background:#fff8e1;border:1px solid #f0c040;border-radius:4px;font-size:10.5px;line-height:1.65;page-break-inside:avoid;break-inside:avoid;"><strong>Important notice to the owner: your cooling off rights.</strong> ' + COOLING_OFF_NOTICE + '</div>'
    : '';

  const addendumNote = c.addendum
    ? '<p style="margin-top:14px;border-left:3px solid #0ABAB5;padding-left:10px;font-size:10.5px;">Addendum attached: any addendum provided alongside this document forms part of this contract and, to the extent of any inconsistency, prevails over these terms.</p>'
    : '';

  return '<div class="wc-break" style="page-break-before:always;"></div>' +
    '<!---wc--->' +
    '<div class="wc-page">' +
    ss +
    docHeader('WORK CONTRACT') +
    '<div style="margin-top:12px;">' +
    '<p style="font-size:11.5px;"><strong>Quote Ref:</strong> ' + (c.ref||'—') + ' &nbsp;&nbsp; <strong>Date:</strong> ' + (c.date||'—') + ' &nbsp;&nbsp; <strong>Client:</strong> ' + client + (c.businessName ? ' (' + c.businessName + ')' : '') + '</p>' +
    '<p style="font-size:11px;color:#555;">The works and price under this contract are as set out in the attached Quote (reference ' + (c.ref||'—') + '). This document and the Quote together form the entire agreement between the parties.</p>' +
    terms +
    addendumNote +
    '<h2>EXECUTION OF CONTRACT</h2><p>By signing below, the parties agree to be bound by all terms of this contract. For domestic jobs over $3,300 both parties must sign before work commences.</p>' +
    sigBox +
    coolingOff +
    '<div class="wc-footer">' + E.legalName + ' &middot; ABN ' + E.abn + ' &middot; ' + E.office + ' &middot; ' + E.phone + ' &middot; ' + E.email + '</div>' +
    '</div>';
}
function freshOffers() {
  return { warranty:'standard', priority:false, bundle:false, careCredit:false, bookNow:false, promo:false, newService:false, showcaseFlake:false, carePlan:'Basic' };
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
function warrantyGroup(key) {
  key = String(key);
  const ez = key.match(/^epoxy-(\d+)$/);
  if (/^micro-\d+$/.test(key) || (ez && ((S.epoxyZones || [])[ez[1]] || {}).sys === 'Microcement')) return 'micro';
  if (key === 'skim' || key === 'lm' || key === 'grind') return key;
  if (/^polished-\d+$/.test(key)) return 'polished';
  if (WARRANTY_KEY_RE.test(key)) return 'coat';
  if (SEALER_KEY_RE.test(key)) return 'sealer';
  return '';
}
function warrantyGroupsOnQuote() {
  const g = {};
  buildSections().forEach(function(x){ g[warrantyGroup(x.key) || 'other'] = true; });
  return g;
}
function yearsText(y) { return y === 1 ? '12 months' : y + ' years'; }
const NO_PRODUCT_WARRANTY = { sealer:'sealer work', polished:'polished concrete', grind:'grinding only work' };
const NO_WARRANTY_NOTES = {
  polished: 'Polished concrete does not carry a workmanship warranty because no product is put down. Statutory warranties under Queensland law still apply.',
  grind: 'Grinding only work does not carry a workmanship warranty because no product is put down. Statutory warranties under Queensland law still apply.'
};
const CONTRACT_WARRANTY_TEXT = 'Workmanship warranty as set out in section 10 of the work contract';
function otherWarranties(g) {
  const W = PRICE.warranty, out = [];
  if (g.micro) out.push({ short:'microcement ' + yearsText(W.micro), alone:W.micro + ' year workmanship warranty on microcement' });
  if (g.skim) out.push({ short:'skim coat ' + yearsText(W.skim), alone:W.skim + ' year workmanship warranty on the skim coat' });
  if (g.lm) out.push({ short:'line marking ' + yearsText(W.lm) + ' against delamination only', alone:yearsText(W.lm) + ' warranty on line marking against delamination only' });
  return out;
}
function warrantyText() {
  const g = warrantyGroupsOnQuote(), others = otherWarranties(g);
  const none = ['sealer', 'polished', 'grind'].filter(function(k){ return g[k]; }).map(function(k){ return NO_PRODUCT_WARRANTY[k]; });
  if (g.coat) {
    return [warrantyTextBase()].concat(others.map(function(o){ return o.short; }), none.filter(function(t){ return t !== NO_PRODUCT_WARRANTY.grind; }).map(function(t){ return t + ' excluded'; })).join(', ');
  }
  if (others.length) return others.map(function(o){ return o.alone; }).concat(none.map(function(t){ return t + ' excluded'; })).join(', ');
  if (none.length) return 'No workmanship warranty on ' + none.join(' or ');
  return Object.keys(g).length ? CONTRACT_WARRANTY_TEXT : warrantyTextBase();
}
function quoteWarrantyHTML() {
  const g = warrantyGroupsOnQuote(), W = PRICE.warranty, P = PRICE.offers, out = [];
  if (!Object.keys(g).length) g.coat = true;
  const mixed = g.sealer || g.micro || g.skim || g.lm || g.polished || g.grind;
  if (g.coat) out.push((mixed ? 'Every coating system' : 'Every system') + ' on this quote includes a <strong>' + P.warrantyStdYears + ' year workmanship warranty</strong>, included in the price.' + (warrantyUpgradeOn() ? ' Your warranty: <strong>' + warrantyText() + '</strong>.' : ''));
  if (g.micro) out.push('Microcement includes a <strong>' + W.micro + ' year workmanship warranty</strong>, on top of the manufacturer\'s product warranty.');
  if (g.skim) out.push('The skim coat includes a <strong>' + W.skim + ' year workmanship warranty</strong>.');
  if (g.lm) out.push('Line marking is covered for <strong>' + yearsText(W.lm) + '</strong> against delamination only. Normal wear is not covered.');
  if (g.sealer) out.push(SEALER_WARRANTY_NOTE);
  if (g.polished) out.push(NO_WARRANTY_NOTES.polished);
  if (g.grind && !warrantedOnQuote()) out.push(NO_WARRANTY_NOTES.grind);
  if (!out.length) out.push(CONTRACT_WARRANTY_TEXT + '.');
  return out.join(' ');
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
const SEALER_KEY_RE = /^(tinted|seal|aqua|shine|care)-\d+$/;
const SEALER_WARRANTY_NOTE = 'Sealer work is not covered by a workmanship warranty. Statutory warranties under Queensland law still apply.';
function warrantedOnQuote() { const g = warrantyGroupsOnQuote(); return !!(g.coat || g.micro || g.skim || g.lm); }
function coatingWarrantyOnQuote() { const g = warrantyGroupsOnQuote(); return !!g.coat || !Object.keys(g).length; }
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
function quoteMoney() {
  const sections = buildSections();
  let base = 0; sections.forEach(function(s){ base += effSub(s); });
  let customItems = 0; S.custom.items.forEach(function(ci){ customItems += (ci.price || 0); });
  const adjustment = getAdjustment(base + customItems);
  const jobEx = base + customItems + adjustment;
  const o = offersState(), P = PRICE.offers;
  const extras = [];
  if (o.warranty === 'extended' && warrantyUpgradeOn() && coatingWarrantyOnQuote()) extras.push({ key:'warranty', kind:'upgrade', label:P.warrantyExtYears + ' year workmanship warranty (extended from ' + P.warrantyStdYears + ' year)', ex: warrantyPrice(jobEx) });
  if (o.priority) { const _pmode = (S.client && S.client.priorityMode) || 'commence'; extras.push({ key:'priority', kind:'upgrade', label:'Priority booking: ' + (_pmode === 'complete' ? 'complete' : 'commence') + ' within ' + P.priorityDays + ' days of deposit', ex: priorityPrice(jobEx) }); }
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
  let totalEx = jobEx; extras.forEach(function(x){ totalEx += x.ex; });
  const incGst = totalEx * 1.1;
  return { sections:sections, base:base, customItems:customItems, adjustment:adjustment, jobEx:jobEx, extras:extras,
           totalEx:totalEx, gst:totalEx * 0.1, incGst:incGst, deposit:depositInfo(incGst), discounts:activeDiscounts() };
}
function isDomestic() { return (S.client && S.client.jobType) !== 'Commercial'; }
function depositPct(contractInc) {
  const P = PRICE.offers;
  if (!isDomestic()) return P.depositCommercialPct;
  if (isNswJob()) return P.domNswPct; // NSW: one maximum at any price
  if (contractInc <= P.domTier1Max) return P.domTier1Pct;
  if (contractInc < P.domTier2Max + 1) return P.domTier2Pct;  // under $20,000 (tier 2 max is $19,999)
  return P.domTier3Pct;
}
function depositLimitName() { return isNswJob() ? 'NSW' : 'QBCC'; }
function depositLimitText() { return isNswJob() ? 'in line with the NSW deposit limit for home building work' : 'in line with QBCC deposit limits for domestic building work'; }
const COMMERCIAL_DEPOSIT_TEXT = 'non refundable once materials are ordered or work starts';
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
  return 'All quotes are valid for <strong>14 days</strong> from the date of issue. A ' + dep + ' is required to confirm booking and reserve the job date' +
    (d.domestic ? (d.overQbcc ? '' : ', ' + depositLimitText()) : ', ' + COMMERCIAL_DEPOSIT_TEXT) +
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
  return { days: days, lockDate: fmtAUDate(lock), expiry: S.client.valid || '', locked: t0 <= lock };
}
function priceLockText(now) {
  const p = priceLockInfo(now);
  if (!p) return S.client.valid ? 'This quote expires on ' + S.client.valid + '.' : '';
  if (!p.locked) return 'This quote expires on ' + p.expiry + '.';
  if (p.lockDate === p.expiry) return 'Accept within ' + p.days + ' days (by ' + p.lockDate + ') to lock in this price. This quote expires after that.';
  return 'Accept within ' + p.days + ' days (by ' + p.lockDate + ') to lock in this price. After that, pricing may be reviewed until this quote expires on ' + p.expiry + '.';
}
function bookingText() {
  if (!offersState().priority) return 'Start date confirmed on deposit.';
  const mode = (S.client && S.client.priorityMode) || 'commence';
  const verb = mode === 'complete' ? 'complete' : 'commence';
  return 'Priority booking: ' + verb + ' within ' + PRICE.offers.priorityDays + ' days of deposit.';
}
function offerRowsHTML(m) {
  return m.extras.map(function(x) {
    return '<tr class="zone-row"><td><span class="zone-cat">' + x.label + '</span></td><td class="price-col zone-price">' + (x.ex < 0 ? '-' : '+') + fmt(Math.abs(x.inc !== undefined ? x.inc / 1.1 : x.ex)) + '</td></tr>';
  }).join('');
}
function upgradesDocHTML(m) {
  const o = offersState(), P = PRICE.offers;
  const box = function(on){ return '<span style="display:inline-block;width:12px;height:12px;border:1.5px solid ' + (on ? '#0ABAB5' : '#111') + ';background:' + (on ? '#0ABAB5' : 'transparent') + ';color:#fff;margin-right:8px;text-align:center;line-height:12px;font-size:9px;font-weight:700;vertical-align:-2px;">' + (on ? 'X' : '') + '</span>'; };
  const row = function(on, text, price) {
    return '<tr><td style="padding:6px 0;font-size:11.5px;color:#333;">' + box(on) + text + '</td><td class="price-col" style="font-size:11.5px;white-space:nowrap;">' + (price || '') + '</td></tr>';
  };
  return '<div class="section-heading"><span class="section-num">4.</span><span class="section-title">Warranty &amp; Booking</span></div>' +
    '<p style="font-size:11.5px;line-height:1.7;color:#333;margin-bottom:6px;">' + quoteWarrantyHTML() + '</p>' +
    fitoutTermsHTML() +
    '<table style="width:100%;border-collapse:collapse;margin-bottom:6px;">' +
    (warrantyUpgradeOn() && coatingWarrantyOnQuote() ? row(o.warranty === 'extended', 'Extend to ' + P.warrantyExtYears + ' year workmanship warranty', '+' + fmt(warrantyPrice(m.jobEx)) + ' ex GST') +
    row(o.warranty === 'careplan', 'Or get the ' + P.warrantyExtYears + ' year warranty included with our top Care Plan (includes a maintenance topcoat)', '') : '') +
    row(!!o.priority, 'Priority Booking: ' + ((S.client && S.client.priorityMode) === 'complete' ? 'complete' : 'commence') + ' within ' + PRICE.offers.priorityDays + ' days of deposit, ahead of our standard booking queue.', '+' + fmt(priorityPrice(m.jobEx)) + ' ex GST') +
    '</table>' +
    '<p style="font-size:11.5px;line-height:1.7;color:#333;"><strong>' + bookingText() + '</strong>' + (priceLockText() ? ' ' + priceLockText() : '') + '</p>' +
    (S.accepted && S.accepted.date ? '<p style="font-size:11.5px;color:#333;"><strong>Accepted ' + S.accepted.date + '</strong> (' + (S.accepted.how || 'in person') + '). Warranty: ' + (S.accepted.warranty || warrantyText()) + '.</p>' : '');
}
function variationList() {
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
    g.discountEx = allow ? -r2(g.ex * PRICE.offers.onsitePct / 100) : 0;
    g.totalEx = g.ex + g.discountEx;
    g.inc = r2(g.totalEx * 1.1);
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
  let t = 'All quotes are valid for <strong>14 days</strong> from the date of issue. ';
  if (stage === 'full') t += 'Payment in full is required to confirm your booking.';
  else if (stage === 'deposit') {
    t += 'A <strong>' + (k.depCustom ? 'deposit' : d.pct + '% deposit') + ' of ' + fmt(k.amount) + '</strong> is required to confirm your booking' +
      (k.depWithinQbcc ? (isNswJob() ? ', ' + depositLimitText() : ', in line with the QBCC deposit limits for domestic building work') : (!isDomestic() ? ', ' + COMMERCIAL_DEPOSIT_TEXT : '')) +
      '. The balance is due on completion, less any progress payments.';
  }
  else if (stage === 'progress') t += '<strong>Progress payment of ' + fmt(k.amount) + '</strong> is due now. The balance of <strong>' + fmt(k.balanceAfter) + '</strong> is due on completion of work before Poxit leaves the site.';
  else if (stage === 'final') t += 'The final balance of <strong>' + fmt(k.amount) + '</strong> is due by <strong>' + fmtAUDate(due) + '</strong>.';
  else t += 'This job has been paid in full. Thank you.';
  return t;
}
function acceptedOnOldTerms() { return !!(S.accepted && S.accepted.date && !S.accepted.terms); }
function invoiceHasContract(stage) { return !acceptedOnOldTerms() && (stage === 'deposit' || !!(S.accepted && S.accepted.date)); }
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
    rows += '<tr class="zone-row"><td><span class="zone-cat">Approved variation ' + v.vid + '</span><br><span class="zone-desc">' + v.sections.map(lineName).join(', ') + (v.discountEx ? ' (on site add-on, ' + PRICE.offers.onsitePct + '% off)' : '') + '</span></td><td class="price-col zone-price">' + fmt(v.totalEx) + '</td></tr>';
  });
  const hist = function(label, amt, cls) { return '<div class="payment-row' + (cls ? ' ' + cls : '') + '"><div>' + label + '</div><div class="p-amount">' + amt + '</div></div>'; };
  let ph = hist('Contract total inc GST', fmt(k.contractInc));
  // The deposit rule only shows until a deposit invoice exists; after that the history shows what was actually invoiced and paid
  if (!k.history.some(function(h){ return h.type === 'Deposit'; }) && (stage === 'deposit' || !k.history.length))
    ph += hist('Deposit to confirm booking: ' + (m.deposit.custom ? m.deposit.actualPct + '%' : m.deposit.pct + '%' + (m.deposit.domestic ? ' (' + depositLimitName() + ' maximum)' : '')), fmt(m.deposit.amount));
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
    '<p style="font-size:11.5px;line-height:1.7;color:#333;">' + invoiceTermsHTML(stage, k, due) + ' Warranty: <strong>' + (acceptedOnOldTerms() && S.accepted.warranty ? S.accepted.warranty + '</strong>. The work contract you accepted on ' + S.accepted.date + ' still applies.' : warrantyText() + '</strong>.') + '</p>' +
    pwPlanDocHTML(S.pwPlan && S.pwPlan.showInvoice) +
    '<div class="bank-box"><strong>Bank Transfer:</strong><br>Account Name: <strong>' + docEntity().bankAccountName + '</strong><br>BSB: <strong>' + (docEntity().bankBSB || '[FILL IN]') + '</strong>&nbsp;&nbsp;&nbsp;Account: <strong>' + (docEntity().bankAccount || '[FILL IN]') + '</strong>' + (docEntity().payId ? '<br>PayID: <strong>' + docEntity().payId + '</strong>' : '') + '<br>Reference: <strong>' + invNo + '</strong></div>' +
    (m.sections.some(function(x){ return x.key === 'spallCem'; }) ? cemWarrantyHTML() : '') +
    (opts.notes ? '<div class="section-heading"><span class="section-num">4.</span><span class="section-title">Notes</span></div><div class="notes-box">' + String(opts.notes).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>') + '</div>' : '') +
    '<div class="disclaimer">Payment is due as per the terms above. ' + docEntity().legalName + ' ABN ' + docEntity().abn + '</div>' +
    docSignOffHTML() +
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
function docJobLabel() {
  const names = quoteServiceNames({ state:S });
  if (!names.length) return '';
  const pick = names.indexOf(S.docService) > -1 ? S.docService : names[0];
  return DOC_SHORT[pick] || pick;
}
function docAreaLabel() {
  const a = (S.client.area || '').trim();
  if (a) return a;
  const arrs = ['epoxyZones','microZones','tintedZones','sealZones','gsZones','grindZones','polishedZones','careZones','shineZones','aquaZones','sandtopZones'];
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
  return [c.ref, (c.first + ' ' + c.last).trim(), addr]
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
  const lines = sections.map(function(sec) {
    return { category: cleanSnapText(sec.category), zoneName: cleanSnapText(sec.zoneName), desc: cleanSnapText(sec.desc),
             amount: r2(effSub(sec)), addons: sec.addons.map(function(a){ return cleanSnapText(a.label); }) };
  });
  S.custom.items.forEach(function(ci) {
    if (ci.price) lines.push({ category: cleanSnapText(ci.desc) || 'Custom Item', zoneName:'', desc: cleanSnapText([ci.note, lineQtyText(leNum(ci.qty), ci.unit, leNum(ci.rate))].filter(Boolean).join(' · ')), amount: r2(ci.price), addons: [] });
  });
  const so = spallingOptions();
  const options = so ? so.options.map(function(x){ return { option: x.n, name: x.name, exGst: r2(x.price), quoteIncGst: r2(x.totals.incGst), inTotal: x.n === so.include }; }) : [];
  const notes = sections.some(function(x){ return x.key === 'spallCem'; }) ? [CEM_WARRANTY_NOTE] : [];
  money.extras.forEach(function(x){ lines.push({ category: cleanSnapText(x.label), zoneName:'', desc:'', amount: r2(x.ex), addons: [] }); });
  return { exGst: r2(total), gst: r2(total * 0.1), incGst: r2(total * 1.1), adjustment: r2(adjustment), lines: lines, options: options, notes: notes,
           jobType: c.jobType || 'Domestic', deposit: money.deposit, warranty: warrantyText(), priority: !!offersState().priority,
           offers: money.discounts, variationsInc: approvedVariationsInc(), accepted: S.accepted || null,
           ref: c.ref, service: docJobLabel(),
           client: { name: (c.first + ' ' + c.last).replace(/\s+/g, ' ').trim(), phone: c.phone, email: c.email,
                     address: c.address, suburb: c.suburb, area: c.area } };
}
function applyRestoredPayload(payload) {
  if (payload.state) {
    S = Object.assign(freshState(), payload.state);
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
    if (!S.fitout) S.fitout = freshState().fitout;
    if (!S.lmLines) S.lmLines = [];
    if (!S.lmJob) S.lmJob = freshState().lmJob;
    if (!S.waste) S.waste = freshState().waste;
    (S.epoxyZones || []).forEach(normalizeEpoxyZone);
    S.sealZones.forEach(function(z){ if (z.regrout === undefined) { z.regrout=false; z.regroutSurface='porcelain'; z.regroutOption='overtop'; z.regroutM2=0; } });
    measureShapes = payload.measureShapes || [];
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
const QUOTE_VALID_DAYS = 14;
function stampQuoteDates() {
  // Quote date is always the day it was last saved or updated; validity runs for the price lock (14 days) from then
  const today = new Date();
  function f(d) { return d.toLocaleDateString('en-AU'); }
  const valid = new Date(today); valid.setDate(valid.getDate() + QUOTE_VALID_DAYS);
  S.client.date = f(today);
  S.client.valid = f(valid);
}
  // ---- server entry point: one quote in, lines, totals, snapshot and document out
  function run(input) {
    input = input || {};
    applyPriceOverrides(input.prices || {});
    applyRestoredPayload({ state: JSON.parse(JSON.stringify(input.state || {})), measureShapes: input.measureShapes || [] });
    if (input.saveKey) S.saveKey = input.saveKey;
    showPricingBreakdown = !!input.showPrices;
    var money = quoteMoney();
    var sections = money.sections, adj = money.adjustment, ex = money.totalEx;
    return {
      state: JSON.parse(JSON.stringify(S)), measureShapes: measureShapes,
      lines: sections.map(function (x) { return { key: x.key, category: cleanSnapText(x.category), zoneName: cleanSnapText(x.zoneName), desc: cleanSnapText(x.desc), amount: r2(effSub(x)), addons: x.addons.map(function (a) { return { label: cleanSnapText(a.label), price: r2(a.price) }; }) }; }),
      totals: { exGst: r2(ex), gst: r2(ex * 0.1), incGst: r2(ex * 1.1), adjustment: r2(adj) },
      snapshot: quoteSnapshot(),
      html: input.withHtml === false ? '' : quoteDocHtml(),
      driveName: driveQuoteName(),
      days: S.custom.travelDays
    };
  }
  // ---- server invoice: same document and payment history as the tool
  function invoice(input) {
    input = input || {};
    applyPriceOverrides(input.prices || {});
    applyRestoredPayload({ state: JSON.parse(JSON.stringify(input.state || {})), measureShapes: input.measureShapes || [] });
    if (input.saveKey) S.saveKey = input.saveKey;
    var opts = { ledger: input.ledger || [], amount: input.amount, invNo: input.invNo, date: new Date(input.date || Date.now()), completion: input.completion, notes: input.notes, noEarly: !!input.noEarly };
    var doc = invoiceDocHtml(input.stage || 'deposit', input.invNo || '', opts);
    var k = doc.calc;
    return { html: doc.html, title: doc.title, type: doc.type, amount: k.amount, gst: k.gst, totalInc: k.totalInc, contractInc: k.contractInc,
             paidToDate: k.paidToDate, balanceBefore: k.balanceBefore, balanceAfter: k.balanceAfter, progressNo: k.progressNo,
             earlyDiscount: k.early ? k.early.discount : 0, deposit: k.money.deposit };
  }
  function priceTable() {
    applyPriceOverrides({});
    return priceTableSpec().map(function (g) { return { title: g.title, rows: g.rows.map(function (r) { return { key: priceKey(r.path), label: r.label, unit: r.unit, text: !!r.text, original: priceGet(PRICE_DEFAULTS, r.path) }; }) }; });
  }
  return { version: '7e674a849825', run: run, invoice: invoice, priceTable: priceTable, zoneDefaults: zoneDefaults, zoneLists: ZONE_LISTS, freshState: freshState,
           setPath: setPath, getPath: getPath, locations: LOCATIONS, services: SERVICES.map(function (x) { return x.key; }) };
})();
