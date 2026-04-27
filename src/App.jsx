import { useState, useRef, useEffect, useCallback } from "react";

// ── PALETTE ──────────────────────────────────────────────────────────────────
const C = {
  bg:"#1c2130", surf:"#242938", surf2:"#2a3040", surf3:"#313849",
  bdr:"#3a4255", bdrL:"#4a5570",
  blue:"#5aaae8", blueDim:"#3a6fa0", blueBright:"#7ec8ff",
  text:"#d0dcea", textBright:"#eef2fa", textDim:"#7a8aa8",
  green:"#52c882", amber:"#f0b050", red:"#e86060",
  purple:"#9888e8", teal:"#50c8c8", olsson:"#e85a20"
};

// ── DATA ─────────────────────────────────────────────────────────────────────
const TABS = [
  {id:"overview",   label:"Overview"},
  {id:"faults",     label:"Fault Finder"},
  {id:"engine",     label:"Engine"},
  {id:"fuel",       label:"Fuel System"},
  {id:"cooling",    label:"Cooling"},
  {id:"electrical", label:"Electrical"},
  {id:"hydraulics", label:"Hydraulics"},
  {id:"transmission",label:"Transmission"},
  {id:"brakes",     label:"Brakes"},
  {id:"service",    label:"Service"},
  {id:"torque",     label:"Torque"},
  {id:"fluids",     label:"Fluids"},
  {id:"parts",      label:"Parts"},
  {id:"paint",      label:"Paint Codes"},
];

const FAULTS = {
  engine:{label:"Engine",symptoms:[
    {s:"Will not start — cranks well",causes:[
      {p:1,t:"No fuel reaching injectors",a:"Bleed full system. Check lift pump operation. Confirm fuel flow at pump inlet before investigating pump internals.",r:"See Fuel System → Bleeding procedure"},
      {p:1,t:"Rack not in delivery position",a:"Confirm rack moves freely by hand and clicks both stops. If rack stays where placed rather than springing to full fuel, governor spring is not engaging the rack — governor cover inspection required.",r:"Control rod 27, Rocking lever 121"},
      {p:2,t:"Excess fuel device not engaged",a:"Press cold start button fully in before cranking. Button must be in for cold start enrichment. Releases automatically when engine fires.",r:"Excess fuel device 96"},
      {p:2,t:"Low compression",a:"Compression test each cylinder — minimum ~300 PSI expected on 17.5:1 engine. Check valve clearances 0.013in. No glow plugs — relies entirely on compression.",r:""},
      {p:3,t:"Blocked fuel filter",a:"Replace both CAV filter elements. Prime and bleed full system.",r:"OEM: CAV 7111-296"},
    ]},
    {s:"Starts then stops",causes:[
      {p:1,t:"Air leak in fuel system",a:"Check all connections from tank to pump. Common at filter head, lift pump, banjo fittings. Air ingress causes intermittent starvation.",r:""},
      {p:1,t:"Fuel starvation — blocked filter",a:"Replace filter elements. Check tank vent not blocked.",r:"OEM: CAV 7111-296"},
      {p:2,t:"Lift pump failing",a:"Test delivery — should produce 4–6 PSI minimum. Check diaphragm.",r:"Repair kit: BBU3454"},
      {p:3,t:"Governor hunting",a:"Check governor spring condition. Inspect rocking lever pivot.",r:""},
    ]},
    {s:"Excessive black smoke",causes:[
      {p:1,t:"Over-fuelling — excess fuel device stuck in",a:"Cold start button must return fully OUT when engine running. If stuck in, cam may be holding rack in excess fuel position.",r:"Excess fuel shaft 96, O-seals 103/110"},
      {p:2,t:"Faulty injectors",a:"Identify dead/faulty cylinder by cracking pipes at idle. Send injectors for testing.",r:"Injector N1345 / Nozzle NL606"},
      {p:2,t:"Air filter blocked",a:"Replace air filter elements.",r:"OEM: 18A42505 / Kit: 1887575M91"},
      {p:3,t:"Late injection timing",a:"Check timing mark alignment. Advance pump if retarded.",r:""},
    ]},
    {s:"White smoke on cold start — clears when warm",causes:[
      {p:1,t:"Normal cold start characteristic",a:"Some white smoke is normal on cold start — water vapour and unburnt fuel. Should clear within 1–2 minutes.",r:""},
      {p:2,t:"Coolant entering combustion",a:"If white smoke persists when warm — head gasket failure. Check oil for white emulsion. Pressure test cooling system.",r:"Head gasket NKJ202"},
    ]},
    {s:"Engine overheats",causes:[
      {p:1,t:"Low coolant level",a:"Check and top up — 50/50 glycol/water. Inspect for leaks at hoses, head gasket, water pump.",r:""},
      {p:1,t:"Thermostat stuck closed",a:"Test thermostat — should open at 82°C. Replace if not opening.",r:"82°C thermostat"},
      {p:2,t:"Fan belt slipping or broken",a:"Check tension — 12mm deflection at longest run. Replace if cracked, glazed or frayed.",r:""},
      {p:3,t:"Head gasket failure",a:"Bubbles in coolant, oil/water mixing, loss of compression.",r:"OEM: NKJ202"},
    ]},
    {s:"Low oil pressure / warning light",causes:[
      {p:1,t:"Low oil level",a:"Check dipstick IMMEDIATELY. Stop engine if low. Top up to MAX with correct grade.",r:""},
      {p:1,t:"Wrong oil grade",a:"Drain and refill with grade for ambient temperature.",r:"See Fluids tab"},
      {p:2,t:"Oil filter blocked",a:"Replace oil filter element. Prime system.",r:"ABU8912 or MBU1011"},
      {p:3,t:"Oil pump worn",a:"Strip and inspect oil pump — check clearances.",r:""},
    ]},
    {s:"Valve clatter / noisy top end",causes:[
      {p:1,t:"Valve clearances incorrect",a:"Set to 0.013in (0.33mm) — both inlet and exhaust same — hot or cold.",r:"See Engine tab — Valve Clearance procedure"},
      {p:2,t:"Worn rocker shaft or arms",a:"Inspect for oval bore at rocker/shaft interface. Replace worn components.",r:""},
      {p:3,t:"Low oil pressure to head",a:"Check rocker cover breather not blocked.",r:""},
    ]},
  ]},
  fuel:{label:"Fuel System",symptoms:[
    {s:"No fuel at injector pipes — system bleeds OK to pump",causes:[
      {p:1,t:"Rocking lever not engaging control rod",a:"Governor cover inspection required. Rocking lever 121 upper end must engage control rod 27 AND pin 120 must seat in thrust pad groove. Rack staying where placed confirms this fault.",r:"Rocking lever 121, control rod 27"},
      {p:1,t:"Control rod / rack seized",a:"Check rack moves freely by hand and clicks both stops. Clean with diesel if sticky. Should spring toward full fuel when released.",r:""},
      {p:2,t:"Control forks 65 not engaging plunger arms",a:"Remove inspection cover. Check all 4 forks engaging plunger arms. End fork 0.5mm from square section. Others equidistant.",r:"Control forks 65"},
      {p:2,t:"Excess fuel device holding rack incorrectly",a:"Check button full travel in and out. If not returning fully, cam may hold rack off delivery.",r:"Excess shaft 96, O-seals 103/110, spring 97"},
      {p:3,t:"Delivery valves stuck closed",a:"Remove holders. Check valves move freely, no pitting. Assemble wet with new joint rings.",r:"Delivery valve 77, guide 71, joint ring 78"},
    ]},
    {s:"Engine runs rough — one or more cylinders not firing",causes:[
      {p:1,t:"Faulty injector",a:"Crack each pipe at injector in turn at idle. Dead cylinder identified when cracking that pipe makes no difference.",r:"Injector N1345"},
      {p:2,t:"Control fork displaced on rod",a:"Check forks equidistant in inspection cover. One displaced fork = uneven delivery.",r:"Control forks 65"},
      {p:2,t:"Plunger/barrel worn",a:"Deep scoring or ragged spill groove = renew element pair.",r:""},
      {p:3,t:"Phasing incorrect",a:"Requires calibration rig — specialist pump workshop needed.",r:""},
    ]},
    {s:"Engine hunts at idle",causes:[
      {p:1,t:"Idle speed incorrectly set",a:"Adjust idling stop screw 67 with engine fully warm.",r:""},
      {p:2,t:"Air leak in fuel system",a:"Air ingress causes hunting. Check all connections.",r:""},
      {p:2,t:"Governor spring weak",a:"Inspect leaf springs 134 and 135 for fatigue or distortion.",r:"Springs 134, 135"},
      {p:3,t:"Governor damper needs adjustment",a:"Adjust per procedure if damper is fitted.",r:""},
    ]},
    {s:"Fuel leaks from pump area",causes:[
      {p:1,t:"O-seals on excess fuel shaft worn",a:"Replace O-seals 103 and 110. Lubricate with grease before fitting.",r:"O-seals 103, 110"},
      {p:2,t:"Delivery valve joint rings leaking",a:"Replace joint rings 78. Check holder torque 40–45 lb·ft.",r:"Joint rings 78"},
      {p:2,t:"Control rod cover leaking",a:"Check expansion plug 22 and cover 19 sealing.",r:""},
      {p:3,t:"Pump body gasket leaking",a:"Remove and inspect mating faces. Apply fresh sealing compound.",r:""},
    ]},
  ]},
  cooling:{label:"Cooling",symptoms:[
    {s:"Engine overheats",causes:[
      {p:1,t:"Low coolant level",a:"Check level cold. Top up with 50/50 mix. Inspect all hoses.",r:""},
      {p:1,t:"Thermostat stuck closed",a:"Test in water at 82°C. Must open. Replace if not.",r:"82°C thermostat"},
      {p:2,t:"Fan belt slipping",a:"Check tension — 12mm deflection. Replace if worn.",r:""},
      {p:3,t:"Head gasket failure",a:"White smoke, oil/water mixing, bubbles in coolant.",r:"NKJ202"},
    ]},
    {s:"Engine runs cold — heater not effective",causes:[
      {p:1,t:"Thermostat stuck open",a:"Engine never reaches operating temperature. Remove and test — should be closed when cold.",r:""},
    ]},
    {s:"Coolant loss with no visible external leak",causes:[
      {p:1,t:"Head gasket leaking internally",a:"Oil shows white emulsion. Sweet smell from exhaust. Pressure test cooling system.",r:"NKJ202"},
      {p:2,t:"Cracked cylinder head",a:"Pressure test head off engine. Cracks usually near valve seats.",r:""},
      {p:3,t:"Weeping core/frost plug",a:"Inspect all core plugs. Replace any showing corrosion.",r:""},
    ]},
  ]},
  electrical:{label:"Electrical",symptoms:[
    {s:"Battery not charging — no-charge light on",causes:[
      {p:1,t:"Fan belt loose or broken",a:"Alternator not spinning at speed. Check belt tension.",r:""},
      {p:1,t:"IND terminal disconnected",a:"No-charge warning light MUST be connected between alternator IND terminal and ignition. Without it alternator cannot self-excite.",r:""},
      {p:2,t:"Alternator fault",a:"Test output — should give 13.8–14.4V at battery with engine above idle.",r:"Lucas A115"},
      {p:3,t:"Bad earth connection",a:"Check earth strap from block to battery negative.",r:""},
    ]},
    {s:"Engine will not crank",causes:[
      {p:1,t:"Battery flat or faulty",a:"Check voltage — below 12.2V flat. Load test. Charge or replace.",r:""},
      {p:1,t:"Safety start switch open",a:"In series with starter trigger — must be closed (not in gear). Test by temporarily bypassing.",r:"Safety start switch"},
      {p:2,t:"Poor battery connections",a:"Clean both terminals to bare metal. Check earth strap to block.",r:""},
      {p:2,t:"Starter solenoid faulty",a:"Confirm voltage at solenoid main and trigger terminals. Solenoid should click.",r:""},
      {p:3,t:"Starter motor faulty",a:"If solenoid clicks but motor does not spin — check brushes, commutator.",r:""},
    ]},
    {s:"Lights not working",causes:[
      {p:1,t:"Blown fuse",a:"Check relevant fuse. Sidelamps 5A, headlamps 10A, tail 5A, indicators 10A, horn 10A.",r:""},
      {p:1,t:"Bad earth at lamp",a:"Run dedicated black earth wire from lamp directly back to common earth point.",r:""},
      {p:2,t:"Faulty relay",a:"Swap relay with known good — Bosch 5-pin 12V type.",r:""},
      {p:3,t:"Broken wire",a:"Check continuity along circuit — common at connectors and bulkhead grommets.",r:""},
    ]},
    {s:"Indicators not flashing — all on or all off",causes:[
      {p:1,t:"Flasher unit faulty",a:"Replace flasher unit. LED lamps require electronic flasher, not thermal type.",r:"Flasher unit item 25"},
      {p:2,t:"Blown fuse",a:"Check 10A indicator fuse.",r:""},
      {p:3,t:"Indicator switch faulty",a:"Test continuity through switch in both positions.",r:""},
    ]},
  ]},
  hydraulics:{label:"Hydraulics",symptoms:[
    {s:"Lift not raising or very slow",causes:[
      {p:1,t:"Low hydraulic oil level",a:"Top up with SAE 90 EP gear oil. 56.5L total capacity.",r:""},
      {p:2,t:"Filter strainer blocked",a:"Service strainer — clean or replace. 1200 hour interval.",r:""},
      {p:3,t:"Relief valve or pump worn",a:"Internal leakage — specialist inspection.",r:""},
    ]},
    {s:"Implement drifts down under load",causes:[
      {p:1,t:"Non-return valve or ram seal leaking",a:"Internal leakage — overhaul required.",r:""},
      {p:2,t:"Drop rate valve open too far",a:"Turn drop rate valve clockwise to slow descent.",r:""},
    ]},
  ]},
  brakes:{label:"Brakes",symptoms:[
    {s:"Brakes pulling to one side",causes:[
      {p:1,t:"Brakes out of balance",a:"Slacken stronger side adjuster. Test on level surface at low speed.",r:"Manual section 33/B1"},
      {p:2,t:"Oil contamination on disc",a:"Inspect for axle seal leak contaminating brake. Replace seal and clean disc.",r:""},
    ]},
    {s:"Excessive pedal travel",causes:[
      {p:1,t:"Brakes need adjustment",a:"Adjust actuators to take up excess travel. Both sides — recheck balance.",r:""},
      {p:2,t:"Disc or pad worn",a:"Inspect — replace if below minimum thickness.",r:""},
    ]},
  ]},
  transmission:{label:"Transmission",symptoms:[
    {s:"Difficult to engage gears",causes:[
      {p:1,t:"Clutch not fully disengaging",a:"Check clutch adjustment — free play at pedal.",r:""},
      {p:2,t:"Selector rod/fork wear",a:"Inspect selector forks for wear. Check detent springs.",r:""},
    ]},
    {s:"Noisy gearbox",causes:[
      {p:1,t:"Low oil level",a:"Check transmission oil — 56.5 litres SAE 90 EP. Top up.",r:""},
      {p:2,t:"Bearing wear",a:"Identify bearing by speed at which noise occurs. Rebuild required.",r:""},
    ]},
  ]},
  steering:{label:"Steering",symptoms:[
    {s:"Heavy steering",causes:[
      {p:1,t:"Low front tyre pressure",a:"Check and inflate front tyres to correct pressure.",r:""},
      {p:2,t:"Dry steering swivel pins",a:"Grease all front axle nipples including swivel pins.",r:"Neste MP Grease NLGI 2"},
      {p:3,t:"Wheel bearing adjustment",a:"Check and adjust front hub bearings — minimal play without binding.",r:""},
    ]},
    {s:"Excessive steering play",causes:[
      {p:1,t:"Worn track rod ends",a:"Push/pull each end. Replace if movement felt.",r:""},
      {p:2,t:"Worn steering box",a:"Adjust preload if available — specialist if excessive.",r:""},
    ]},
  ]},
};

const SERVICE = [
  {h:"Daily / Pre-use",tasks:["Check engine oil level — top up to MAX","Check coolant level (cold only)","Check for fuel, oil or coolant leaks under tractor","Check tyre pressures and condition","Check all lights and indicators working","Lower any implements — check hydraulic function"]},
  {h:"Every 100 Hours",tasks:["Change engine oil — drain warm — 9.0 litres total incl. filter","Replace oil filter element (ABU8912 or MBU1011)","Grease all nipples — Neste MP Grease NLGI 2","Check fan belt tension — 12mm deflection at longest run","Drain water sediment bowl on fuel filter","Check battery terminal security and condition"]},
  {h:"Every 200 Hours",tasks:["Replace both fuel filter elements (CAV 7111-296)","Check and adjust valve clearances — 0.013in (0.33mm) hot or cold both valves","Check and adjust clutch pedal free play","Check brake balance — adjust if uneven","Inspect coolant hoses — replace if cracking","Inspect electrical connections and earth straps"]},
  {h:"Every 400 Hours",tasks:["Drain and refill pump lubricating oil (if periodic fill type)","Check injector condition — clean/replace nozzles if smoking","Check front wheel bearing adjustment","Check steering linkage for wear","Inspect PTO shaft universal joints and guards","Check brake actuators for wear"]},
  {h:"Every 600 Hours",tasks:["Drain and flush cooling system — refill 50/50 — 13.6 litres","Check alternator output — 13.8–14.4V at battery","Inspect all fuel hoses for cracking or seepage","Check safety start switch operation","Inspect disc brake actuators for wear"]},
  {h:"Every 1200 Hours",tasks:["Service hydraulic filter strainer — clean or replace","Check and adjust injection timing — 20° BTDC","Have injectors pressure tested — specialist","Check governor calibration — pump specialist","Inspect timing gears for wear and backlash","Full brake system overhaul inspection"]},
];

const TORQUE = [
  {n:"Cylinder Head Nuts (cold)",s:"Spiral from centre — 5 passes minimum",lf:"100",nm:"136"},
  {n:"Cylinder Head Nuts (hot retorque)",s:"After first warm-up — mandatory — do not skip",lf:"90",nm:"122"},
  {n:"Big End / Rod Bolts",s:"Fit NEW bolts every time — never reuse",lf:"60",nm:"81"},
  {n:"Main Bearing Bolts (to eng 56130)",s:"",lf:"100",nm:"136"},
  {n:"Main Bearing Bolts (from eng 56131)",s:"",lf:"120",nm:"163"},
  {n:"Crankshaft Pulley Nut",s:"",lf:"260",nm:"353"},
  {n:"Flywheel Bolts",s:"",lf:"100",nm:"136"},
  {n:"Exhaust Manifold Nuts",s:"",lf:"50",nm:"68"},
  {n:"Injector Retaining Bolts",s:"Fit new copper sealing washers",lf:"12",nm:"16"},
  {n:"Injector Nozzle Nuts",s:"",lf:"60",nm:"81"},
  {n:"Fan/Water Pump Pulley Bolts",s:"",lf:"20",nm:"27"},
  {n:"Rocker Shaft Bolts (5/16 in dia.)",s:"",lf:"15",nm:"20"},
  {n:"Rocker Shaft Bolts (3/8 in dia.)",s:"",lf:"30",nm:"41"},
  {n:"Rocker Cover Screws",s:"Do not overtighten — crushes gasket",lf:"10–12",nm:"14–16"},
  {n:"Delivery Valve Holders",s:"Minimec items 75 — ring spanner required",lf:"40–45",nm:"55–61"},
  {n:"Pump Body Screws",s:"Items 15 — diagonal sequence",lf:"5",nm:"7"},
  {n:"Pump Camshaft Nut",s:"Items 50 — use holding wrench on flange",lf:"45.8",nm:"62"},
  {n:"Fulcrum Pin Nyloc Nut",s:"Rocking lever — always fit new Nyloc",lf:"15–17",nm:"20–23"},
  {n:"Inspection Cover Screws",s:"Simms logo cover — items 66",lf:"7",nm:"9.5"},
  {n:"Control Fork Screws",s:"Items 68 — calibration only",lf:"2",nm:"2.7"},
  {n:"Oil Pump Gear",s:"Without key",lf:"75",nm:"102"},
  {n:"Camshaft Timing Gear",s:"4/98NT from eng no. 36425",lf:"85",nm:"115"},
];

const FLUIDS = [
  {i:"🛢️",n:"Engine Oil",s:"SAE 30 above 1°C · SAE 20W from −1°C to 27°C · SAE 10W below −1°C",a:"9.0",u:"litres incl. filter"},
  {i:"❄️",n:"Coolant",s:"50% ethylene glycol + 50% clean water — protection to −40°C",a:"13.6",u:"litres total"},
  {i:"⚙️",n:"Transmission / Hydraulic Oil",s:"SAE 90 EP gear oil — gearbox, rear axle and hydraulics combined",a:"56.5",u:"litres (12.4 gal)"},
  {i:"⛽",n:"Diesel Fuel",s:"Standard road diesel. FAME biodiesel up to B7 acceptable. No petrol additions.",a:"—",u:"fill tank"},
  {i:"🔩",n:"Injection Pump Oil",s:"Same grade as engine oil — change with engine oil. Periodic fill type only.",a:"~0.35",u:"litres (4-cyl)"},
  {i:"💧",n:"Grease — All Nipples",s:"NLGI Grade 2 multipurpose lithium — Neste MP Grease or equivalent",a:"—",u:"to wipe-out"},
];

const PARTS = [
  {n:"Head Gasket",num:"NKJ202",d:"4/98T engine — fit BLOCK FACE side to block. One spec only.",a:"",b:"ENGINE"},
  {n:"Oil Filter Element (long)",num:"ABU8912",d:"139mm long — confirm which variant fitted",a:"Cross: Fleetguard LF566",b:"ENGINE"},
  {n:"Oil Filter Element (short)",num:"MBU1011",d:"110mm long",a:"",b:"ENGINE"},
  {n:"Top Gasket Set",num:"78G1395",d:"Rocker cover, exhaust manifold, push rod tube seals, tappet chest cover",a:"Also: AHM9075",b:"ENGINE"},
  {n:"Bottom Gasket Set",num:"78G1197",d:"Full bottom end gasket set",a:"Also: 78G1258 / AHM9076",b:"ENGINE"},
  {n:"Timing Cover Oil Seal",num:"57H7498",d:"Crankshaft front seal",a:"",b:"ENGINE"},
  {n:"Air Filter Kit",num:"1887575M91",d:"Inner and outer elements — canister type",a:"Outer only: 18A42505",b:"ENGINE"},
  {n:"Fan Belt",num:"—",d:"Measure old belt and match. Replace if cracked or glazed.",a:"",b:"ENGINE"},
  {n:"Fuel Filter Element x2",num:"CAV 7111-296",d:"Twin sediment type — replace both together",a:"Cross: Fleetguard FF167A / Mann P917X / Baldwin BF825",b:"FUEL"},
  {n:"Lift Pump Repair Kit",num:"BBU3454",d:"Diaphragm and valve kit",a:"",b:"FUEL"},
  {n:"Injector Assembly",num:"N1345",d:"Complete injector — 4 required",a:"Nozzle: NL606 / Holder: H.B.67.544",b:"FUEL"},
  {n:"Injector Copper Sealing Washers",num:"—",d:"One per injector — always replace when removed",a:"",b:"FUEL"},
  {n:"Minimec Seal Kit",num:"506800 / 506801",d:"Full seal kit for 4-cyl CAV Simms Minimec",a:"SKU 31501 at injectionpumps.co.uk",b:"FUEL PUMP"},
  {n:"Delivery Valve Joint Rings",num:"Item 78",d:"Fit new ring on each delivery valve guide on every reassembly",a:"",b:"FUEL PUMP"},
  {n:"Excess Fuel O-Seals",num:"Items 103+110",d:"Outer and inner O-seals on excess fuel shaft",a:"Included in seal kit",b:"FUEL PUMP"},
  {n:"Rocking Lever O-Seal",num:"Item 118",d:"O-seal on rocking lever pivot pin",a:"",b:"FUEL PUMP"},
  {n:"Top Radiator Hose",num:"ATJ3177",d:"Confirm ID at supplier",a:"",b:"COOLING"},
  {n:"Bottom Radiator Hose",num:"37D871",d:"ID 37mm both ends",a:"",b:"COOLING"},
  {n:"Bypass Hose",num:"37D3488",d:"ID 25mm — or CMK143 (ID 20mm)",a:"",b:"COOLING"},
];

const CIRCUITS = [
  {id:"—",  n:"Starter Circuit",     d:"Battery → 40A main fuse → Solenoid → Motor",         f:"No fuse — 70mm²"},
  {id:"TRIG",n:"Start Trigger",      d:"Master switch → Safety start sw → Solenoid coil",     f:"5A / Purple"},
  {id:"R11", n:"No-Charge Warning",  d:"Alternator IND → Warning light dash (must be connected)",f:"5A / White"},
  {id:"R1",  n:"Sidelamps",          d:"Fuse box → Lighting sw → L+R front sidelamps",        f:"5A / Green"},
  {id:"R2",  n:"Main/Dip Headlamps", d:"Fuse box → Lighting sw → L+R headlamps",              f:"10A / Green"},
  {id:"R3",  n:"Tail + Number Plate",d:"Fuse box → Lighting sw → Tail lamps + number plate",  f:"5A / Green"},
  {id:"R4",  n:"Indicators",         d:"Fuse box → Flasher unit → Indicator switch → L+R lamps",f:"10A / Orange"},
  {id:"R5",  n:"Horn",               d:"Fuse box → Horn push → Horn",                         f:"10A / Yellow"},
  {id:"R6",  n:"Work/Plough Lamp",   d:"Fuse box → Work lamp switch → Rear work lamp",        f:"10A / Purple"},
  {id:"R7",  n:"Instruments",        d:"Fuse box → Voltage stabiliser → Fuel gauge + temp + panel",f:"5A / White"},
  {id:"R8",  n:"Wiper Motor",        d:"Fuse box (IGN) → Wiper switch → Motor (1.5A draw)",   f:"5A / Blue"},
  {id:"R9",  n:"Cab Interior Light", d:"Fuse box → Cab light switch → Interior lamp",         f:"5A / Yellow"},
  {id:"R10", n:"Stop Lamps",         d:"Fuse box → Brake pedal switch → L+R stop lamps",      f:"5A / Red"},
  {id:"SOC", n:"Trailer Socket",     d:"Lighting circuits → 7-pin N-type socket",             f:"10A / Brown"},
  {id:"BAT", n:"Battery Condition Indicator",d:"Fuse box → Dash-mounted indicator",           f:"5A / Blue"},
];

// ── SEARCH INDEX ─────────────────────────────────────────────────────────────
const SEARCH_IDX = [
  {sys:"Overview",page:"overview",title:"Tractor Specifications",body:"Leyland 384 4/98NT 3.77 litres 4 cylinder diesel 17.5:1 compression ratio 12V negative earth Lucas A115 alternator 34A CAV Simms Minimec SPGE-M injection pump firing order 1-3-4-2 no glow plugs cold start mechanical excess fuel button"},
  {sys:"Engine",page:"engine",title:"Engine Specifications — 4/98NT",body:"bore 98mm stroke 125mm 3.77 litres 231 cu in compression 16.8:1 firing order 1-3-4-2 max power 46hp 2000rpm idling 675-725rpm oil pressure 15-25 psi idling 55-65 psi running"},
  {sys:"Engine",page:"engine",title:"Valve Clearances",body:"valve clearance 0.013 inch 0.33mm inlet exhaust hot cold same both rocker adjuster locknut feeler gauge 200 hours"},
  {sys:"Engine",page:"engine",title:"Head Gasket NKJ202",body:"head gasket NKJ202 block face torque 100 lb ft 136 Nm cold retorque hot spiral sequence 5 passes"},
  {sys:"Engine",page:"engine",title:"Cylinder Head Specs",body:"cylinder head cast iron vertical valves separate inlet exhaust ports max bow 0.025mm per 304mm min head depth 90.1mm inlet port 40.39mm exhaust port 34.54mm seat angle 45 degrees face width 1.40-1.78mm stand proud 1.6-1.8mm"},
  {sys:"Engine",page:"engine",title:"Pistons and Rings",body:"pistons rings 3 compression 2 oil control ring groove clearance top 0.08-0.13mm ring gap top 0.36-0.51mm piston bore clearance 0.15-0.19mm piston crown TDC 0.30-0.61mm gudgeon pin"},
  {sys:"Engine",page:"engine",title:"Crankshaft and Main Bearings",body:"crankshaft journal 82.53-82.55mm crankpin 66.66-66.67mm undersizes 0.381mm 0.762mm 1.143mm main bearing clearance 0.07-0.10mm end float 0.20-0.38mm"},
  {sys:"Engine",page:"engine",title:"Cylinder Liners",body:"cylinder liner renewable wet type bore 97.99-98.02mm worn max 98.17mm taper 0.10mm ovality 0.05mm standing height 0.08-0.15mm shims 0.076 0.101 0.127mm"},
  {sys:"Engine",page:"engine",title:"Lubrication System",body:"oil filter ABU8912 MBU1011 oil pump rotor capacity 30.7 litres/min relief valve 4.137 bar 60 psi rotor end float sump 9.1 litres pressed steel 9.6 aluminium 11.5"},
  {sys:"Engine",page:"engine",title:"Camshaft",body:"camshaft gear driven 4 bearings journal 50.72-50.74mm bearing clearance end float 0.05-0.30mm thrust plate 7.14-7.24mm"},
  {sys:"Engine",page:"engine",title:"Connecting Rods",body:"connecting rod 207.90-207.95mm gudgeon pin clearance 0.013-0.033mm crankpin clearance 0.04-0.10mm big end bolt torque 81Nm 60lbft new bolts every time"},
  {sys:"Fuel System",page:"fuel",title:"Fuel System Overview",body:"CAV Simms Minimec SPGE-M injection pump 4 cylinder leaf spring governor fuel flow tank filter lift pump injectors firing order 1-3-4-2 20 degrees BTDC cold start excess fuel button no glow plugs"},
  {sys:"Fuel System",page:"fuel",title:"Fuel Filter CAV 7111-296",body:"fuel filter CAV 7111-296 Fleetguard FF167A Mann P917X Baldwin BF825 twin sediment paper elements replace 200 hours"},
  {sys:"Fuel System",page:"fuel",title:"Injectors N1345",body:"injector N1345 nozzle NL606 holder HB67544 copper sealing washer 175 atm opening pressure 400 hours service"},
  {sys:"Fuel System",page:"fuel",title:"Injection Timing — 20° BTDC",body:"injection timing 20 degrees BTDC 344 22 degrees BTDC timing pin AMK 9990 flywheel housing above starter motor 6mm drill timing pointer 18G 1114 pump camshaft timing mark Allen screws drive gear hub"},
  {sys:"Fuel System",page:"fuel",title:"Minimec Pump Components",body:"control rod 27 control forks 65 rocking lever 121 pin 120 thrust pad governor springs 134 135 leaf springs plunger barrel matched pairs delivery valves 77 joint rings 78 tappets 85 excess fuel shaft 96 O-seals 103 110"},
  {sys:"Cooling",page:"cooling",title:"Cooling System",body:"coolant capacity 13.6 litres 50% glycol water -40 degrees thermostat 82 degrees top hose ATJ3177 bottom hose 37D871 37mm bypass hose 37D3488 fan belt 12mm deflection change 600 hours"},
  {sys:"Electrical",page:"electrical",title:"Electrical System",body:"12V negative earth Lucas A115 alternator 34A charging voltage 13.8-14.4V 40A main fuse starter 70mm2 150-200A solenoid safety start switch item 22 no glow plugs cold start mechanical"},
  {sys:"Electrical",page:"electrical",title:"Cable Colours Lucas Standard",body:"cable colour red permanent battery positive 4mm2 white ignition switched green lighting circuits purple permanent accessories black earth negative 2.5mm2 blue alternator charging orange indicators yellow horn brown trailer socket red heavy starter 70mm2"},
  {sys:"Hydraulics",page:"hydraulics",title:"Hydraulic System",body:"hydraulic oil SAE 90 EP gear oil 56.5 litres 12.4 gallons transmission combined filter strainer 1200 hours three-point hitch category II draft control position control drop rate valve"},
  {sys:"Transmission",page:"transmission",title:"Gearbox",body:"gearbox 8-speed synchromesh high low range 8 forward 2 reverse SAE 90 EP gear oil 56.5 litres PTO 540 rpm independent"},
  {sys:"Brakes",page:"brakes",title:"Disc Brakes",body:"disc brakes internal expanding rear axle shafts independent left right headland turns pedals lock together road use adjusting screws balance"},
  {sys:"Service",page:"service",title:"100 Hour Service",body:"100 hour service oil change filter grease nipples NLGI 2 fan belt tension fuel filter sediment bowl battery terminals"},
  {sys:"Service",page:"service",title:"200 Hour Service",body:"200 hour service fuel filter elements valve clearances 0.013 inch clutch free play brake balance coolant hoses electrical"},
  {sys:"Torque",page:"torque",title:"Key Torque Settings",body:"cylinder head 100 lbft 136Nm cold big end 81Nm 60lbft new bolts main bearings 136Nm delivery valve holders 40-45 lbft pump body screws 5 lbft rocker cover 10-12 lbft"},
  {sys:"Fluids",page:"fluids",title:"Engine Oil",body:"engine oil SAE 30 above 1 degree SAE 20W SAE 10W 9.0 litres including filter"},
  {sys:"Fluids",page:"fluids",title:"Transmission Hydraulic Oil",body:"transmission hydraulic oil SAE 90 EP gear oil 56.5 litres 12.4 gallons gearbox rear axle combined"},
  {sys:"Parts",page:"parts",title:"OEM Part Numbers",body:"NKJ202 ABU8912 MBU1011 78G1395 78G1197 57H7498 CAV 7111-296 BBU3454 N1345 NL606 ATJ3177 37D871 37D3488 1887575M91 506800 506801"},
  {sys:"Paint Codes",page:"paint",title:"Leyland Light Blue",body:"light blue ICI CC94 Carrs Paints C 7364 AKJ 227 AKJ 228"},
  {sys:"Paint Codes",page:"paint",title:"Leyland Dark Blue",body:"dark blue ICI CC93 Carrs Paints C 7755 AKJ 229 AKJ 230"},
  {sys:"Paint Codes",page:"paint",title:"Golden Harvest",body:"golden harvest E5789 Carrs Paints ICI 7919 PPG DITZ 82018 Ditzer 30013 Dupont later Leyland white wheels"},
];

// ── STYLES ───────────────────────────────────────────────────────────────────
const S = {
  app:{fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,sans-serif",fontSize:14,lineHeight:1.5,background:C.bg,color:C.text,minHeight:"100vh",overflowX:"hidden",width:"100%",maxWidth:"100%",boxSizing:"border-box"},
  header:{background:"linear-gradient(135deg,#1a2038,#232a40)",borderBottom:`2px solid ${C.blueDim}`,padding:"0 14px",position:"sticky",top:0,zIndex:200,display:"flex",alignItems:"center",justifyContent:"space-between",height:56,boxShadow:"0 2px 12px rgba(0,0,0,.4)",width:"100%",maxWidth:"100%",boxSizing:"border-box"},
  nav:{background:C.surf,borderBottom:`1px solid ${C.bdr}`,display:"flex",overflowX:"auto",scrollbarWidth:"none",msOverflowStyle:"none",position:"sticky",top:56,zIndex:190,width:"100%",maxWidth:"100%",flexShrink:0},
  content:{padding:14,maxWidth:"100%",width:"100%",boxSizing:"border-box",overflowX:"hidden"},
  card:{background:C.surf,border:`1px solid ${C.bdr}`,borderRadius:8,overflow:"hidden",marginBottom:10,width:"100%",maxWidth:"100%",boxSizing:"border-box"},
  cardHdr:{background:C.surf2,borderBottom:`1px solid ${C.bdr}`,padding:"10px 14px",display:"flex",alignItems:"center",justifyContent:"space-between"},
  cardTitle:{fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:700,fontSize:14,color:C.textBright,textTransform:"uppercase",letterSpacing:.5},
  cardBody:{padding:"12px 14px"},
  specRow:{display:"flex",borderBottom:`1px solid ${C.bdr}`,alignItems:"flex-start",minWidth:0},
  specKey:{fontFamily:"'Courier New',Courier,monospace",fontSize:10,color:C.blue,padding:"8px 12px",width:130,minWidth:90,maxWidth:"35%",background:C.surf2,borderRight:`1px solid ${C.bdr}`,flexShrink:0,textTransform:"uppercase",letterSpacing:.5,lineHeight:1.4,wordBreak:"break-word",overflowWrap:"break-word",boxSizing:"border-box"},
  specVal:{fontSize:12,color:C.text,padding:"8px 12px",flex:1,fontFamily:"'Courier New',Courier,monospace",lineHeight:1.5,wordBreak:"break-word",overflowWrap:"break-word",minWidth:0,boxSizing:"border-box"},
  sectionHdr:{display:"flex",alignItems:"center",gap:10,margin:"18px 0 10px"},
  sectionTitle:{fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:700,fontSize:15,color:C.textBright,textTransform:"uppercase",letterSpacing:1.5,whiteSpace:"nowrap"},
  sectionLine:{flex:1,height:1,background:C.bdr},
  note:(type)=>({borderRadius:"0 6px 6px 0",padding:"9px 13px",marginBottom:8,fontSize:12,color:C.text,lineHeight:1.6,borderLeft:`3px solid ${type==="warn"?C.amber:type==="crit"?C.red:type==="ok"?C.green:C.blueDim}`,background:type==="warn"?"rgba(240,176,80,.06)":type==="crit"?"rgba(232,96,96,.06)":type==="ok"?"rgba(82,200,130,.06)":C.surf,wordBreak:"break-word",overflowWrap:"break-word"}),
  badge:(type)=>({fontFamily:"'Courier New',Courier,monospace",fontSize:9,padding:"3px 8px",borderRadius:3,letterSpacing:.5,textTransform:"uppercase",wordBreak:"break-word",background:type==="green"?"rgba(82,200,130,.12)":type==="amber"?"rgba(240,176,80,.12)":type==="red"?"rgba(232,96,96,.12)":"rgba(90,170,232,.12)",color:type==="green"?C.green:type==="amber"?C.amber:type==="red"?C.red:C.blue,border:`1px solid ${type==="green"?"rgba(82,200,130,.25)":type==="amber"?"rgba(240,176,80,.25)":type==="red"?"rgba(232,96,96,.25)":"rgba(90,170,232,.25)"}`}),
  procCard:{background:C.surf,border:`1px solid ${C.bdr}`,borderRadius:8,overflow:"hidden",marginBottom:8,width:"100%",boxSizing:"border-box"},
  procHdr:{display:"flex",alignItems:"flex-start",justifyContent:"space-between",padding:"11px 14px",cursor:"pointer",gap:8},
  procTitle:{fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:700,fontSize:14,color:C.textBright,textTransform:"uppercase",letterSpacing:.5},
  procMeta:{fontSize:11,color:C.textDim,marginTop:3},
  step:{display:"flex",gap:10,marginBottom:12,alignItems:"flex-start"},
  stepNum:{width:24,height:24,minWidth:24,borderRadius:4,background:C.blueDim,color:"#fff",fontSize:12,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1},
  stepTitle:{fontSize:13,fontWeight:600,color:C.textBright,marginBottom:3},
  stepDetail:{fontSize:12,color:C.text,lineHeight:1.6,wordBreak:"break-word",overflowWrap:"break-word"},
  stepWarn:{fontSize:11,color:C.amber,marginTop:5},
  stepPart:{fontSize:11,color:C.teal,marginTop:4,wordBreak:"break-word",overflowWrap:"break-word"},
  overlay:{position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,.85)",zIndex:400,display:"flex",flexDirection:"column"},
  searchInput:{width:"100%",background:C.surf2,border:`1px solid ${C.bdrL}`,borderRadius:8,padding:"12px 16px",color:C.textBright,fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",fontSize:15,outline:"none",boxSizing:"border-box"},
};

// ── COMPONENTS ───────────────────────────────────────────────────────────────
function SectionHdr({title}) {
  return (
    <div style={S.sectionHdr}>
      <div style={S.sectionTitle}>{title}</div>
      <div style={S.sectionLine}/>
    </div>
  );
}

function BadgeRow({children}) {
  return <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>{children}</div>;
}

function Badge({type,children}) {
  return <span style={S.badge(type)}>{children}</span>;
}

function Card({title,children}) {
  return (
    <div style={S.card}>
      {title && <div style={S.cardHdr}><div style={S.cardTitle}>{title}</div></div>}
      {children}
    </div>
  );
}

function SpecTable({rows}) {
  return (
    <div style={{width:"100%"}}>
      {rows.map(([k,v],i) => (
        <div key={i} style={{...S.specRow,borderBottom:i<rows.length-1?`1px solid ${C.bdr}`:"none"}}>
          <div style={S.specKey}>{k}</div>
          <div style={S.specVal} dangerouslySetInnerHTML={{__html:v}}/>
        </div>
      ))}
    </div>
  );
}

function Note({type,children}) {
  return <div style={S.note(type)}>{children}</div>;
}

function ProcCard({title,meta,children}) {
  const [open,setOpen] = useState(false);
  return (
    <div style={{...S.procCard,border:`1px solid ${open?C.blueDim:C.bdr}`}}>
      <div style={S.procHdr} onClick={()=>setOpen(o=>!o)}>
        <div>
          <div style={S.procTitle}>{title}</div>
          {meta && <div style={S.procMeta}>{meta}</div>}
        </div>
        <div style={{color:C.textDim,fontSize:18,flexShrink:0,transform:open?"rotate(180deg)":"none",transition:"transform .2s"}}>▾</div>
      </div>
      {open && <div style={{padding:"0 14px 14px",borderTop:`1px solid ${C.bdr}`}}>{children}</div>}
    </div>
  );
}

function Step({num,title,detail,warn,part}) {
  return (
    <div style={S.step}>
      <div style={S.stepNum}>{num}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={S.stepTitle}>{title}</div>
        {detail && <div style={S.stepDetail}>{detail}</div>}
        {warn && <div style={S.stepWarn}>⚠ {warn}</div>}
        {part && <div style={S.stepPart}>▸ {part}</div>}
      </div>
    </div>
  );
}

// ── PAGES ────────────────────────────────────────────────────────────────────
function PageOverview({goTo}) {
  return (
    <div>
      <SectionHdr title="Leyland 384 — Key Specifications"/>
      <BadgeRow>
        <Badge type="blue">4/98NT Engine</Badge>
        <Badge type="blue">3.77L Diesel</Badge>
        <Badge type="blue">12V Neg Earth</Badge>
        <Badge type="green">Lucas A115 Alternator</Badge>
        <Badge type="amber">No Glow Plugs</Badge>
      </BadgeRow>
      <Card title="Engine — 4/98NT">
        <SpecTable rows={[
          ["Model","<strong>4/98NT</strong> — 4-cylinder naturally aspirated diesel"],
          ["Displacement","<strong>3.77 litres (231 cu in)</strong>"],
          ["Bore × Stroke","<strong>98mm × 125mm</strong> (3.858 × 4.921 in)"],
          ["Compression Ratio","<strong>16.8:1</strong>"],
          ["Firing Order","<strong>1 — 3 — 4 — 2</strong>"],
          ["Max Power","<strong>46 hp at 2000 rpm</strong>"],
          ["Max Torque","<strong>173 Nm (128 lbf·ft) at 1350 rpm</strong>"],
          ["Idling Speed","<strong>675–725 rpm</strong>"],
          ["Injection Timing","<strong>20° BTDC</strong>"],
          ["Valve Clearance","<strong>0.33mm (0.013 in)</strong> — inlet and exhaust, hot or cold"],
        ]}/>
      </Card>
      <Card title="Fuel System">
        <SpecTable rows={[
          ["Injection Pump","<strong>CAV Simms Minimec SPGE-M</strong> — 4-cyl, leaf spring governor"],
          ["Injector OEM","<strong>N1345</strong> complete — nozzle <strong>NL606</strong>"],
          ["Fuel Filter","<strong>CAV 7111-296</strong> — twin sediment — replace every 200 hours"],
          ["Cold Start","Mechanical excess fuel button only — <strong>no glow plugs</strong>"],
        ]}/>
      </Card>
      <Card title="Electrical">
        <SpecTable rows={[
          ["System","<strong>12V DC Negative Earth</strong>"],
          ["Alternator","<strong>Lucas A115 — 34A</strong>"],
          ["Charging Voltage","<strong>13.8–14.4V</strong> at battery"],
          ["Main Fuse","<strong>40A</strong> within 300mm of battery +"],
          ["Starter Cable","<strong>70mm²</strong> — NEVER fuse"],
        ]}/>
      </Card>
      <Card title="Fluids">
        <SpecTable rows={[
          ["Engine Oil","SAE 30 above 1°C · SAE 20W down to −1°C · SAE 10W below −1°C — <strong>9.0L incl. filter</strong>"],
          ["Coolant","<strong>50/50 ethylene glycol/water</strong> — 13.6L — protection to −40°C"],
          ["Transmission/Hydraulics","<strong>SAE 90 EP gear oil</strong> — 56.5L combined"],
        ]}/>
      </Card>
      <SectionHdr title="Navigate by System"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:8,marginBottom:14}}>
        {[
          {id:"faults",icon:"🔍",n:"Fault Finder",s:"Diagnose by symptom"},
          {id:"engine",icon:"⚙️",n:"Engine",s:"4/98NT full specs"},
          {id:"fuel",icon:"⛽",n:"Fuel System",s:"Minimec pump"},
          {id:"cooling",icon:"🌡️",n:"Cooling",s:"Thermostat, hoses"},
          {id:"electrical",icon:"⚡",n:"Electrical",s:"Lucas A115"},
          {id:"hydraulics",icon:"🔧",n:"Hydraulics",s:"3-point linkage"},
          {id:"transmission",icon:"🔄",n:"Transmission",s:"8-speed synchro"},
          {id:"brakes",icon:"🛑",n:"Brakes",s:"Disc brakes"},
          {id:"service",icon:"📋",n:"Service",s:"Intervals & checklist"},
          {id:"torque",icon:"🔩",n:"Torque",s:"All settings"},
          {id:"fluids",icon:"💧",n:"Fluids",s:"Grades & capacities"},
          {id:"parts",icon:"📦",n:"Parts",s:"OEM numbers"},
        ].map(item=>(
          <div key={item.id} onClick={()=>goTo(item.id)} style={{background:C.surf,border:`1px solid ${C.bdr}`,borderRadius:8,padding:"14px 10px",cursor:"pointer",textAlign:"center"}}>
            <div style={{fontSize:24,marginBottom:5}}>{item.icon}</div>
            <div style={{fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:700,fontSize:13,color:C.textBright,textTransform:"uppercase",letterSpacing:.5}}>{item.n}</div>
            <div style={{fontSize:10,color:C.textDim,marginTop:2}}>{item.s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PageEngine() {
  return (
    <div>
      <SectionHdr title="Engine — 4/98NT"/>
      <BadgeRow>
        <Badge type="blue">4-Cylinder</Badge>
        <Badge type="blue">3.77L / 231 cu in</Badge>
        <Badge type="blue">16.8:1 Compression</Badge>
        <Badge type="green">Firing Order 1-3-4-2</Badge>
      </BadgeRow>
      <Card title="General Specifications — 4/98NT">
        <SpecTable rows={[
          ["Bore × Stroke","<strong>98mm × 125mm</strong> (3.858 × 4.921 in)"],
          ["Displacement","<strong>3.77 litres (231 cu in)</strong>"],
          ["Compression","<strong>16.8:1</strong>"],
          ["Firing Order","<strong>1 — 3 — 4 — 2</strong>"],
          ["Max Power","<strong>46 hp at 2000 rpm</strong>"],
          ["Max Torque","<strong>173 Nm (128 lbf·ft) at 1350 rpm</strong>"],
          ["Idling Speed","<strong>675–725 rpm</strong>"],
          ["Valve Clearance","<strong>0.33mm (0.013 in)</strong> — inlet and exhaust, hot or cold"],
          ["Injection Timing","<strong>20° BTDC</strong>"],
          ["Oil Pressure (hot idle)","<strong>1.03–1.72 bar (15–25 psi)</strong>"],
          ["Oil Pressure (hot running)","<strong>3.79–4.48 bar (55–65 psi)</strong>"],
          ["Rotation","Clockwise viewed from front"],
        ]}/>
      </Card>
      <Card title="Cylinder Head — 4/98NT">
        <SpecTable rows={[
          ["Type","Cast iron, vertical valves, separate inlet/exhaust ports. Exhaust seats are inserts. Inlet seats integral."],
          ["Max Bow (flatness)","<strong>0.025mm per 304mm (0.001 in per foot)</strong> — all directions"],
          ["Min Head Depth After Machining","<strong>90.1mm (3.55 in)</strong>"],
          ["Inlet Port Diameter","<strong>40.39mm (1.590 in)</strong>"],
          ["Exhaust Port Diameter","<strong>34.54mm (1.360 in)</strong>"],
          ["Valve Seat Angle","<strong>45°</strong>"],
          ["Valve Seat Face Width","<strong>1.40–1.78mm (0.055–0.070 in)</strong>"],
          ["Valve Stand Proud","<strong>1.6–1.8mm (0.062–0.072 in)</strong>"],
          ["Head Gasket","Composition type, aluminium-coated steel around bores. Fit as marked. OEM: <strong>NKJ202</strong>"],
          ["Head Nut Torque","<strong>100 lbf·ft (136 Nm)</strong> cold. Retorque hot after first warm-up. Repeat after 50 hours."],
        ]}/>
      </Card>
      <Card title="Valves & Springs — 4/98NT">
        <SpecTable rows={[
          ["Valve Clearance","<strong>0.33mm (0.013 in)</strong> — inlet and exhaust, hot or cold"],
          ["Valve Lift","<strong>10.92mm (0.430 in)</strong>"],
          ["Valve Stem to Guide Clearance","<strong>0.02–0.06mm (0.001–0.0025 in)</strong>"],
          ["Valve Seat Angle","<strong>45°</strong>"],
          ["Inner Spring Free Length","<strong>45.72mm (1.8 in)</strong>"],
          ["Outer Spring Free Length","<strong>57.15mm (2.25 in)</strong>"],
          ["Inner Spring Pressure (valve open)","<strong>18.14 kg (40 lb)</strong>"],
          ["Outer Spring Pressure (valve open)","<strong>40.82 kg (90 lb)</strong>"],
        ]}/>
      </Card>
      <Card title="Pistons & Rings — 4/98NT">
        <SpecTable rows={[
          ["Number of Rings","<strong>3 compression + 2 (or 1) oil control</strong>"],
          ["Ring/Groove Clearance — Top","<strong>0.08–0.13mm (0.003–0.005 in)</strong>"],
          ["Ring/Groove Clearance — Remainder","<strong>0.05–0.10mm (0.002–0.004 in)</strong>"],
          ["Ring Gap — Top Compression","<strong>0.36–0.51mm (0.014–0.020 in)</strong>"],
          ["Ring Gap — Remainder","<strong>0.28–0.41mm (0.011–0.016 in)</strong>"],
          ["Piston to Bore Clearance","<strong>0.15–0.19mm (0.006–0.0075 in)</strong> — thrust face, bottom of skirt"],
          ["Piston Crown Height at TDC","<strong>0.30–0.61mm (0.012–0.024 in)</strong>"],
          ["Gudgeon Pin Fit","<strong>0.005mm interference to 0.006mm clearance</strong>"],
          ["Assembly Note","Fit with identification numbers and valve recess toward <strong>RH (inlet manifold) side</strong>. Space ring gaps at 90°."],
        ]}/>
      </Card>
      <Card title="Crankshaft & Main Bearings">
        <SpecTable rows={[
          ["Journal Diameter","<strong>82.53–82.55mm (3.249–3.250 in)</strong>"],
          ["Crankpin Diameter","<strong>66.66–66.67mm (2.6245–2.6250 in)</strong>"],
          ["Undersizes Available","1st: <strong>−0.381mm</strong> · 2nd: <strong>−0.762mm</strong> · 3rd: <strong>−1.143mm</strong>"],
          ["Main Bearing Clearance","<strong>0.07–0.10mm (0.003–0.004 in)</strong>"],
          ["Crankshaft End Float","<strong>0.20–0.38mm (0.008–0.015 in)</strong>"],
          ["Thrust Washer Thickness","<strong>2.31–2.36mm (0.091–0.093 in)</strong>"],
        ]}/>
      </Card>
      <Card title="Connecting Rods & Big End Bearings">
        <SpecTable rows={[
          ["Length Centre to Centre","<strong>207.90–207.95mm (8.185–8.187 in)</strong>"],
          ["Gudgeon Pin Clearance","<strong>0.013–0.033mm (0.0005–0.0013 in)</strong>"],
          ["Crankpin Clearance","<strong>0.04–0.10mm (0.0015–0.004 in)</strong>"],
          ["Crankpin End Float","<strong>0.2–0.3mm (0.008–0.012 in)</strong>"],
          ["Rod Bolt Torque","<strong>81 Nm · 60 lbf·ft</strong> — fit <strong>NEW bolts every time</strong>"],
        ]}/>
      </Card>
      <Card title="Cylinder Liners — 4/98NT">
        <SpecTable rows={[
          ["Type","Renewable wet type in monoblock casting"],
          ["New Liner Bore Diameter","<strong>97.99–98.02mm (3.8583–3.8591 in)</strong>"],
          ["Worn Bore Diameter (max)","<strong>98.17mm (3.8651 in)</strong>"],
          ["Max Worn Taper","<strong>0.10mm (0.004 in)</strong> over ring travel"],
          ["Max Worn Ovality","<strong>0.05mm (0.002 in)</strong> over ring travel"],
          ["Standing Height","<strong>0.08–0.15mm (0.003–0.006 in)</strong> above block face — adjust with shims"],
          ["Shim Sizes Available","<strong>0.076mm, 0.101mm and 0.127mm</strong>"],
        ]}/>
      </Card>
      <Card title="Camshaft">
        <SpecTable rows={[
          ["Drive","Gear driven — 4 bearings machined in crankcase"],
          ["Journal Diameter No.1","<strong>50.72–50.74mm (1.997–1.998 in)</strong>"],
          ["Journal Diameter Remainder","<strong>45.52–47.54mm</strong>"],
          ["Bearing Clearance","<strong>0.04–0.10mm (0.0015–0.004 in)</strong>"],
          ["End Float","<strong>0.05–0.30mm (0.002–0.012 in)</strong>"],
          ["Thrust Plate Thickness","<strong>7.14–7.24mm (0.281–0.285 in)</strong>"],
        ]}/>
      </Card>
      <Card title="Lubrication System">
        <SpecTable rows={[
          ["Oil Filter","External full flow — OEM <strong>ABU8912</strong> (139mm) or <strong>MBU1011</strong> (110mm)"],
          ["Oil Pump","Rotor type — capacity <strong>30.7 litres/min</strong> at 1000 rpm"],
          ["Relief Valve Pressure","<strong>4.137 bar (60 lbf/in²)</strong>"],
          ["Rotor End Float","<strong>0.05–0.11mm (0.002–0.0045 in)</strong>"],
          ["Sump Capacity — Cast Iron","<strong>9.1 litres (2.0 UK gal)</strong>"],
          ["Sump Capacity — Pressed Steel","<strong>9.6 litres (2.1 UK gal)</strong>"],
          ["Sump Capacity — Aluminium","<strong>11.5 litres (2.5 UK gal)</strong>"],
        ]}/>
      </Card>
      <Card title="Rocker Shaft & Rockers">
        <SpecTable rows={[
          ["Rocker Shaft Diameter","<strong>18.229–18.242mm (0.7177–0.7182 in)</strong>"],
          ["Shaft to Rocker Clearance","<strong>0.025–0.064mm (0.001–0.0025 in)</strong>"],
          ["Spacer Between Rockers","<strong>20.46–20.64mm (0.8055–0.8125 in)</strong>"],
          ["Oil Relief Valve Spring Free Length","<strong>19mm (0.75 in)</strong>"],
          ["Oil Relief Valve Spring Load","<strong>85 gm (3 oz)</strong>"],
        ]}/>
      </Card>
      <SectionHdr title="Procedures"/>
      <ProcCard title="Adjusting Valve Clearances" meta="Every 200 hours · 0.33mm (0.013 in) both valves hot or cold">
        <div style={{paddingTop:12}}>
          <Note type="warn">Cylinder positions are numbered from the timing cover end (front) of engine.</Note>
          <Step num={1} title="Stop engine and remove rocker cover" detail="Allow engine to cool if adjusting cold. Remove rocker cover and renew gasket on refitting."/>
          <Step num={2} title="Use the valve open / valve to adjust table" detail="Turn crankshaft until valve No.8 is fully open → adjust valve No.1. Valve 6 open → adjust 3. Valve 7 open → adjust 4. Valve 1 open → adjust 8. Valve 3 open → adjust 6. Valve 4 open → adjust 7. Valve 2 open → adjust 5. Valve 5 open → adjust 2."/>
          <Step num={3} title="Set clearance to 0.33mm (0.013 in)" detail="Slacken locknut and turn adjusting screw until a 0.013 in feeler gauge shows slight drag. Hold screw and tighten locknut. Recheck — locking can alter clearance." warn="Recheck after tightening locknut — locking often alters the setting."/>
          <Step num={4} title="Refit rocker cover with new gasket" detail="Fit new rocker cover gasket. Do not overtighten cover bolts." part="Top gasket set OEM: 78G1395"/>
        </div>
      </ProcCard>
      <ProcCard title="Cylinder Head Removal and Replacement" meta="For head gasket replacement, valve work or overhaul">
        <div style={{paddingTop:12}}>
          <Note type="crit">Never remove or refit the head when engine is hot — risk of distortion. Check head flatness before refitting: max 0.025mm per 304mm.</Note>
          <Step num={1} title="Drain and disconnect" detail="Drain cooling system. Remove top hose, bypass hose and heater hoses. Disconnect air cleaner, oil feed pipes, temperature sender and breather pipe."/>
          <Step num={2} title="Remove manifolds and fuel system" detail="Remove silencer, inlet manifold and exhaust manifold. Remove fuel filters, injector pipes and injectors."/>
          <Step num={3} title="Remove rocker gear and push rods" detail="Remove rocker cover. Remove rocker shaft support bolts and lift off rocker gear assembly. Extract push rods — keep in order."/>
          <Step num={4} title="Remove cylinder head" detail="Unscrew cylinder head nuts evenly in reverse of torque sequence. Remove head and gasket."/>
          <Step num={5} title="Check head flatness" detail="Check flatness — max 0.025mm per 304mm in all directions. Minimum depth after machining: 90.1mm. If head is skimmed, valve seat inserts must be renewed."/>
          <Step num={6} title="Refit with new gasket" detail="Fit new head gasket NKJ202 as marked. Tighten head nuts in sequence to 100 lbf·ft (136 Nm) cold. Run to normal operating temperature, run a further half hour, then retorque. Repeat retorque after 50 hours running." warn="Retorque procedure is mandatory — do not skip. Fit new injector seating washers." part="Head gasket OEM: NKJ202 · Torque: 100 lbf·ft cold · Retorque hot after first run + after 50 hours"/>
        </div>
      </ProcCard>
      <ProcCard title="Pistons and Connecting Rods — Removal and Refitting" meta="For bore inspection, piston ring replacement or big end bearing renewal">
        <div style={{paddingTop:12}}>
          <Step num={1} title="Prepare engine" detail="Remove rocker gear and cylinder head. Drain engine oil and remove sump."/>
          <Step num={2} title="Remove big ends" detail="Unscrew big end bolts and tap to release rods from caps. Keep caps and bearing shells in original order. Push piston and rod assembly upward and out."/>
          <Step num={3} title="Inspect piston markings" detail="Heavy marking above pin on one side and below pin on other = bent connecting rod. Check gudgeon pin clearance in little end bush — renew bush with tool 18G616 if worn."/>
          <Step num={4} title="Reassemble pistons to rods" detail="Fit piston to rod with valve clearance recess toward the cap side. Press new gudgeon pin bush with oil hole aligned."/>
          <Step num={5} title="Refit to engine" detail="Lubricate bores and all bearing surfaces. Space ring gaps at 90°. Use ring compressor 18G55. Fit with identification numbers toward RH (inlet manifold) side. Fit NEW big end bolts every time. Torque to 81 Nm / 60 lbf·ft." warn="Always fit new big end bolts — never reuse old ones." part="Big end bolt torque: 81 Nm / 60 lbf·ft · Ring compressor: 18G55"/>
        </div>
      </ProcCard>
      <ProcCard title="Valve Removal, Inspection and Replacement" meta="With head on bench after cylinder head removal">
        <div style={{paddingTop:12}}>
          <Step num={1} title="Remove valves" detail="Compress valve springs using tools LC6118 and LC6118-6. Remove spring clip A and split collets B. On inlet valves remove thimble H to allow key J removal."/>
          <Step num={2} title="Clean and inspect" detail="Clean all carbon from head face, valves and ports. If valve faces and seats not excessively pitted, regrind in existing seats. Maintain seat angle 45°, face width 1.40–1.78mm, stand proud 1.6–1.8mm."/>
          <Step num={3} title="Renew guides if needed" detail="Drive out old guides through upper face using tool 18G228. Drive new guides in until shoulder seats on head. After fitting to 38TD engines, ream through with tool 18G229A."/>
          <Step num={4} title="Refit valves" detail="Lubricate valve stems before installation. On inlet valves: polish and lap base of thimble H, seal with Loctite 275 or Hylomar. On exhaust valves: fit seal D with chamfer facing down."/>
        </div>
      </ProcCard>
    </div>
  );
}

function PageFuel() {
  return (
    <div>
      <SectionHdr title="Fuel System — CAV Simms Minimec"/>
      <BadgeRow>
        <Badge type="blue">SPGE-M Series</Badge>
        <Badge type="blue">4-Cylinder</Badge>
        <Badge type="blue">Leaf Spring Governor</Badge>
        <Badge type="green">No Glow Plugs — Mechanical Cold Start Only</Badge>
      </BadgeRow>
      <Card title="System Specifications">
        <SpecTable rows={[
          ["Pump Type","<strong>CAV Simms Minimec SPGE-M</strong> — 4-cyl, leaf spring governor"],
          ["Fuel Flow","Tank → primary filter → lift pump → CAV filter → pump inlet → injectors"],
          ["Injection Order","<strong>1 — 3 — 4 — 2</strong>"],
          ["Injection Timing","<strong>20° BTDC</strong>"],
          ["Cold Start","Excess fuel button (item 96) — press in before cranking, releases when engine fires"],
          ["Fuel Filter OEM","<strong>CAV 7111-296</strong> — twin sediment type — replace both at 200 hours"],
          ["Injector OEM","<strong>N1345</strong> complete — nozzle <strong>NL606</strong> — holder <strong>H.B.67.544</strong>"],
          ["Pump Oil","Same grade as engine oil — change with engine oil — approx 0.35L"],
        ]}/>
      </Card>
      <Card title="Minimec Pump — Key Component Reference">
        <SpecTable rows={[
          ["Control Rod (27)","Sliding fit in housing — must move freely and click both stops — springs to full fuel at rest under governor pressure"],
          ["Control Forks (65)","Clamped to rod — engage plunger arms. End fork 0.5mm from square section. Others equidistant."],
          ["Rocking Lever (121)","Upper end must engage control rod. Pin (120) must seat in thrust pad groove. Both confirmed before inserting pivot pin."],
          ["Gov. Springs (134/135)","Primary + secondary leaf springs — push rack to full fuel at rest. Rack staying put = spring not engaging rack."],
          ["Plunger/Barrel","Matched pairs — <strong>NEVER mix between bores</strong>. Plunger stroke 7mm. Assemble wet with clean diesel."],
          ["Delivery Valves (77)","In guide (71) — check for pitting. New joint rings (78) on each reassembly. Holder torque 40–45 lb·ft."],
          ["Tappets (85)","With roller (86), bush (87), pin (88). Return to original bores. T-pieces (29) locate between bores."],
          ["Excess Fuel Shaft (96)","Cold start button. O-seals (103+110). Return spring (97). Releases automatically on engine start."],
        ]}/>
      </Card>
      <Card title="Fuel Injectors">
        <SpecTable rows={[
          ["Type","4-hole, long stem"],
          ["Nozzle Opening Pressure","<strong>175 atm</strong>"],
          ["Protrusion After Machining Head","<strong>3.99–4.17mm (0.157–0.164 in)</strong>"],
          ["Service Interval","Clean and service every <strong>400 hours</strong>. Always renew seating washer on refitting. Torque retaining bolts to <strong>16 Nm / 12 lbf·ft</strong>."],
        ]}/>
      </Card>
      <SectionHdr title="Procedures"/>
      <ProcCard title="Bleeding the Fuel System" meta="After any fuel system work, filter change, or running dry">
        <div style={{paddingTop:12}}>
          <Step num={1} title="Check supply and open tap" detail="Confirm fuel in tank and fuel tap is open. Check for obvious leaks before starting."/>
          <Step num={2} title="Bleed at filter head" detail="Open bleed screw on CAV filter head. Operate hand primer on lift pump until fuel flows free of bubbles. Tighten screw."/>
          <Step num={3} title="Bleed at pump inlet" detail="Open air vent screw (item 13) on pump body. Continue priming until fuel flows free of air. Tighten."/>
          <Step num={4} title="Bleed injector pipes" detail="Crack each injector pipe union at the injector end — half a turn only. Crank on starter until fuel spurts from each pipe. Tighten each as it clears." warn="Fire risk from fuel under pressure — keep heat and ignition sources away."/>
          <Step num={5} title="Start engine" detail="Press cold start button fully in. Crank — engine should fire within seconds. Release cold start button when running. Allow to idle and check for leaks."/>
        </div>
      </ProcCard>
      <ProcCard title="Replacing Fuel Filter Elements" meta="Every 200 hours — both elements together">
        <div style={{paddingTop:12}}>
          <Step num={1} title="Close fuel tap" detail="Close fuel tap before starting. Have a container for residual fuel from filter bowls."/>
          <Step num={2} title="Remove and drain filter bowls" detail="Unscrew filter bowl assemblies. Drain. Note any water — if significant, investigate tank contamination."/>
          <Step num={3} title="Fit new elements" detail="Fit new elements CAV 7111-296. Lubricate O-rings with clean diesel. Refit bowls hand tight then quarter turn. Do not overtighten." part="OEM: CAV 7111-296 · Cross: Fleetguard FF167A / Mann P917X"/>
          <Step num={4} title="Open tap and bleed system" detail="Open fuel tap. Bleed full system per bleeding procedure."/>
        </div>
      </ProcCard>
      <ProcCard title="Minimec Pump — Removing Plungers and Tappets" meta="For element cleaning or replacement — keep matched pairs separate">
        <div style={{paddingTop:12}}>
          <Note type="crit">Each plunger/barrel pair is selectively matched. Use a separate labelled container for each element. Never mix pairs between bores.</Note>
          <Step num={1} title="Remove delivery valve holders and barrels" detail="Disconnect all four injector pipes. Remove delivery valve holders (75) with ring spanner. Remove volume reducers (76) and springs (72). Free each barrel (79) with a sharp mallet tap. Withdraw barrel, joint ring (78), delivery valve guide (71) with valve (77) as an assembly."/>
          <Step num={2} title="Remove inspection cover" detail="Remove the Simms inspection cover (64). This exposes the control rod and forks."/>
          <Step num={3} title="Separate pump body from housing" detail="Remove four pump body screws (15). Lift body (11) carefully — plunger arms must disengage forks. Remove plungers (80) with springs (81) and spring discs (82). Remove tappets (85) and T-pieces (29) from housing."/>
          <Step num={4} title="Clean and inspect" detail="Clean all parts in clean diesel or paraffin and dry with compressed air. Inspect plunger spill grooves — fine scoring is normal. Deep scoring or ragged groove edge = renew element pair."/>
          <Step num={5} title="Reassemble — critical checks" detail="Each barrel locates by missing serration matching body. T-pieces and tappets return to original positions. When lowering body onto housing, plunger arms MUST locate in control rod forks. Body screws to 5 lb·ft in diagonal sequence. Delivery valve holders to 40–45 lb·ft." warn="Confirm all forks engage plunger arms before tightening body screws — view through inspection cover opening."/>
        </div>
      </ProcCard>
      <ProcCard title="Setting Injection Timing — Timing Pin Method" meta="384 = 20° BTDC · 344 = 22° BTDC · Requires timing pin AMK 9990 or 6mm drill">
        <div style={{paddingTop:12}}>
          <Note type="crit">384 injection timing is 20° BTDC. 344 is 22° BTDC. These are different. REMOVE TIMING PIN BEFORE STARTING ENGINE.</Note>
          <Step num={1} title="Find TDC on No.1 cylinder" detail="Remove rocker cover to verify both valves on No.1 are closed (compression stroke). Insert timing pin AMK 9990 through flywheel housing hole above the starter motor. A 6mm drill substitutes for the special tool."/>
          <Step num={2} title="Access pump drive gear" detail="Remove pump drive inspection cover from timing case cover. Slacken the three Allen screws in the gear hub half a turn only."/>
          <Step num={3} title="Remove tractometer drive housing" detail="Remove the tractometer drive housing from the pump to access the pump camshaft end."/>
          <Step num={4} title="Fit timing pointer and align" detail="Fit timing pointer 18G 1114 to the pump camshaft. Rotate pump camshaft until pointer aligns with timing mark on pump body."/>
          <Step num={5} title="Tighten and refit" detail="Tighten the drive gear Allen screws. Refit the inspection cover. Refit the tractometer drive housing and cable."/>
          <Step num={6} title="Bleed and set speeds" detail="Thoroughly bleed the fuel system. If necessary, reset maximum running speed and engine idling speed." warn="REMOVE THE TIMING PIN FROM THE FLYWHEEL HOUSING BEFORE STARTING THE ENGINE."/>
        </div>
      </ProcCard>
      <ProcCard title="Identifying a Faulty Injector" meta="For rough running, misfiring, or excessive smoke on one cylinder">
        <div style={{paddingTop:12}}>
          <Step num={1} title="Run engine at idle" detail="Let engine reach normal operating temperature. Note any rough running, misfiring or uneven idle."/>
          <Step num={2} title="Crack pipes in turn" detail="With engine at idle, crack each injector pipe union at the injector — one at a time — by half a turn. When cracking a particular pipe makes NO difference to engine note — that cylinder is the dead one and the injector is suspect." warn="Fuel under injection pressure — keep hands away from crack."/>
          <Step num={3} title="Remove and send for testing" detail="Remove suspect injector. Send to a diesel specialist for pressure test and spray pattern check. Always fit a new copper sealing washer on refitting." part="Injector OEM: N1345 · Nozzle: NL606"/>
        </div>
      </ProcCard>
    </div>
  );
}

function PageCooling() {
  return (
    <div>
      <SectionHdr title="Cooling System"/>
      <Card title="Specifications">
        <SpecTable rows={[
          ["Capacity","<strong>13.6 litres</strong> total system"],
          ["Coolant Mix","<strong>50% ethylene glycol / 50% clean water</strong> — protection to −40°C"],
          ["Thermostat Opens","<strong>82°C</strong> — test in water — replace if not opening"],
          ["Top Hose OEM","<strong>ATJ3177</strong>"],
          ["Bottom Hose OEM","<strong>37D871</strong> — ID 37mm both ends"],
          ["Bypass Hose OEM","<strong>37D3488</strong> (ID 25mm) or <strong>CMK143</strong> (ID 20mm)"],
          ["Fan Belt Tension","<strong>12mm deflection</strong> at centre of longest run"],
          ["Change Interval","Every 600 hours or 2 years — flush when changing"],
          ["Water Pump Spindle","<strong>15.91–15.92mm (0.6262–0.6267 in)</strong>"],
        ]}/>
      </Card>
      <SectionHdr title="Procedures"/>
      <ProcCard title="Draining and Refilling Coolant" meta="Every 600 hours — flush when changing">
        <div style={{paddingTop:12}}>
          <Note type="crit">Always work on a cold engine. Pressurised hot coolant causes severe burns.</Note>
          <Step num={1} title="Drain radiator" detail="Place container of 15+ litres under radiator. Open petcock or remove brass drain plug (7/16″ spanner). Remove filler cap to break vacuum. Allow 10 minutes minimum."/>
          <Step num={2} title="Flush system" detail="Close drain. Pour 3–4 litres clean water into filler. Run engine 2–3 minutes. Drain again to flush block passages."/>
          <Step num={3} title="Mix new coolant" detail="Pre-mix in clean container: 6.8L glycol concentrate + 6.8L clean water = 13.6L of 50/50 mix."/>
          <Step num={4} title="Fill and purge air" detail="Pour mixed coolant slowly with cap off. Start engine — level drops as thermostat opens. Top up steadily until stable warm. Refit cap."/>
          <Step num={5} title="Check cold level" detail="Once fully cold, top up to just below filler neck. Inspect all hose connections for leaks."/>
          <Note type="warn"><strong>Disposal:</strong> Ethylene glycol is toxic hazardous waste. Take to a waste collection point. Never pour into drains, ground, or septic systems.</Note>
        </div>
      </ProcCard>
      <ProcCard title="Testing and Replacing Thermostat" meta="If engine runs cold or overheats">
        <div style={{paddingTop:12}}>
          <Step num={1} title="Partially drain coolant" detail="Drain to below thermostat housing level — no need to fully drain."/>
          <Step num={2} title="Remove thermostat housing" detail="Remove housing bolts. Note gasket type. Withdraw thermostat."/>
          <Step num={3} title="Test in hot water" detail="Suspend in water with thermometer. Heat — should begin opening at 82°C. Replace if not opening or stuck open when cold."/>
          <Step num={4} title="Refit with new gasket" detail="Fit new thermostat with spring toward engine. Refit housing with new gasket. Refill and bleed."/>
        </div>
      </ProcCard>
    </div>
  );
}

function PageElectrical() {
  return (
    <div>
      <SectionHdr title="Electrical System"/>
      <BadgeRow>
        <Badge type="blue">12V Negative Earth</Badge>
        <Badge type="blue">Lucas A115 — 34A</Badge>
        <Badge type="red">No Glow Plugs</Badge>
        <Badge type="green">40A Main Fuse at Battery</Badge>
      </BadgeRow>
      <Card title="System Specifications">
        <SpecTable rows={[
          ["Voltage / Earth","<strong>12V DC Negative Earth</strong> — battery negative to chassis/block"],
          ["Alternator","<strong>Lucas A115 — 34A</strong> — terminals: B+ (main), IND (warning), earth"],
          ["Charging Voltage","<strong>13.8–14.4V</strong> at battery with engine above idle"],
          ["Main Fuse","<strong>40A</strong> — within 300mm of battery positive terminal"],
          ["IND Terminal","Must connect to no-charge warning light via ignition — alternator cannot self-excite without it"],
          ["Starter Cable","<strong>70mm²</strong> — 150–200A peak — NEVER fuse or relay. Solenoid is the switch."],
          ["Safety Start Switch","Item 22 — in series with start trigger — prevents start in gear"],
          ["Cold Start","No glow plugs — confirmed factory wiring diagram. Cold start mechanical via Minimec excess fuel button only."],
          ["Fuse Box","12-way waterproof IP65 — 5-pin Bosch-type relays — 1.5mm² circuit wiring"],
        ]}/>
      </Card>
      <Note type="crit"><strong>Starter circuit:</strong> 150–200A peak. NEVER fuse or relay. Direct heavy cable from battery to solenoid only. Solenoid IS the switch.</Note>
      <Note type="warn"><strong>IND terminal:</strong> The no-charge warning light MUST be connected between alternator IND terminal and ignition. Without it the alternator cannot self-excite and will not charge.</Note>
      <Note><strong>Earth connections:</strong> Run dedicated BLACK 2.5mm² from every component back to a single clean earth point on bare metal. Never rely on paint or rust for earth.</Note>
      <SectionHdr title="Cable Colour Code — Lucas Standard"/>
      <Card>
        <div style={{padding:"12px 14px"}}>
          {[
            {col:"#e86060",n:"RED",d:"Permanent Battery +",g:"4mm²"},
            {col:"#d8dce8",n:"WHITE",d:"Ignition Switched +",g:"1.5mm²"},
            {col:"#52c882",n:"GREEN",d:"Lighting Circuits",g:"1.5mm²"},
            {col:"#9888e8",n:"PURPLE",d:"Perm Live Accessories",g:"1.5mm²"},
            {col:"#444",n:"BLACK",d:"Earth / Negative",g:"2.5mm²"},
            {col:"#5aaae8",n:"BLUE",d:"Alternator / Charging",g:"2.5mm²"},
            {col:"#f0a030",n:"ORANGE",d:"Indicators",g:"1.5mm²"},
            {col:"#f0d050",n:"YELLOW",d:"Horn / Cab Light",g:"1.5mm²"},
            {col:"#8B5E3C",n:"BROWN",d:"Trailer Socket",g:"1.5mm²"},
            {col:"#e86060",n:"RED HEAVY",d:"Starter Cable",g:"70mm²"},
          ].map((w,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"6px 0",borderBottom:i<9?`1px solid ${C.bdr}`:"none"}}>
              <div style={{width:16,height:16,minWidth:16,borderRadius:"50%",background:w.col,border:`1px solid ${C.bdrL}`,flexShrink:0}}/>
              <div style={{flex:1,fontSize:12,color:C.textBright,wordBreak:"break-word"}}>{w.n} — {w.d}</div>
              <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:10,color:C.textDim,flexShrink:0}}>{w.g}</div>
            </div>
          ))}
        </div>
      </Card>
      <SectionHdr title="Circuit Reference"/>
      <Card>
        {CIRCUITS.map((c,i)=>(
          <div key={i} style={{display:"grid",gridTemplateColumns:"48px 1fr auto",gap:"4px 8px",padding:"9px 12px",borderBottom:i<CIRCUITS.length-1?`1px solid ${C.bdr}`:"none",alignItems:"start"}}>
            <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:10,color:C.blue,fontWeight:700,wordBreak:"break-word"}}>{c.id}</div>
            <div>
              <div style={{fontSize:12,color:C.textBright,fontWeight:600,marginBottom:2,wordBreak:"break-word"}}>{c.n}</div>
              <div style={{fontSize:11,color:C.text,lineHeight:1.5,wordBreak:"break-word"}}>{c.d}</div>
            </div>
            <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:10,color:C.amber,textAlign:"right",wordBreak:"break-word",minWidth:60}}>{c.f}</div>
          </div>
        ))}
      </Card>
      <SectionHdr title="Factory Cable Colour Code Letters"/>
      <Card>
        <div style={{...S.cardBody}}>
          <div style={{fontSize:12,color:C.text,marginBottom:10}}>When a cable has two colour code letters, the <strong style={{color:C.textBright}}>first letter = main colour</strong>, <strong style={{color:C.textBright}}>second = tracer stripe</strong>. Example: UW = Blue with White tracer.</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"4px 20px",fontSize:12}}>
            {[["B","Black"],["N","Brown"],["U","Blue"],["G","Green"],["P","Purple"],["W","White"],["LG","Light Green"],["R","Red"],["Y","Yellow"]].map(([code,name])=>(
              <div key={code}><span style={{color:C.textBright}}>{code}</span> — {name}</div>
            ))}
          </div>
          <div style={{marginTop:10,fontSize:11,color:C.textDim}}>Common combinations: UW (Blue/White), UR (Blue/Red), GW (Green/White), GR (Green/Red), NB (Brown/Black), WR (White/Red)</div>
        </div>
      </Card>
      <SectionHdr title="Wiring Diagram — Factory E1045B Component Key"/>
      <Card title="Component Key — Factory Diagram E1045B">
        <SpecTable rows={[
          ["Item 1","Generator / Alternator (AC: Lucas A115)"],
          ["Item 2","Control box (DC only — replaced by regulator on AC)"],
          ["Item 3","Battery"],
          ["Item 4","Starter solenoid"],
          ["Item 5","Starter motor"],
          ["Item 6","Lighting switch"],
          ["Item 8 / 9","R/H and L/H headlamps"],
          ["Item 10","Main-beam warning lamp"],
          ["Item 11 / 12","R/H and L/H side lamps or work lamps"],
          ["Item 14","Panel lamps"],
          ["Item 15","Number-plate lamp"],
          ["Item 16 / 17","R/H and L/H tail lamps"],
          ["Item 23","Horn"],
          ["Item 24","Horn-push"],
          ["Item 25","Flasher unit"],
          ["Item 26","Direction indicator switch"],
          ["Item 27","Direction indicator warning lamp"],
          ["Item 28 / 29","R/H and L/H flasher lamps"],
          ["Item 34","Fuel gauge"],
          ["Item 35","Fuel gauge tank unit"],
          ["Item 38","Starter switch"],
          ["Item 46","Water temperature gauge"],
          ["Item 47","Water temperature transmitter"],
          ["Item 64","Bi-metal instrument voltage stabiliser"],
          ["Item 67","Line fuse (10 amps)"],
          ["Item 75","Safety start switch"],
          ["Item 79","Trailer socket"],
          ["Item 146","Battery condition indicator"],
          ["Item 157","Plough lamp"],
          ["Item 158","Printed circuit instrument panel"],
        ]}/>
      </Card>
    </div>
  );
}

function PageHydraulics() {
  return (
    <div>
      <SectionHdr title="Hydraulics & Three-Point Linkage"/>
      <Card title="Specifications">
        <SpecTable rows={[
          ["Hydraulic Oil","Shared with transmission — <strong>SAE 90 EP gear oil</strong>"],
          ["Total Capacity","<strong>56.5 litres (12.4 gallons)</strong> — combined with transmission"],
          ["Filter Service","Clean or replace strainer at <strong>1200 hours</strong>"],
          ["Three-Point Hitch","Category II — top link, two lower links with stabilisers"],
          ["Draft Control","Automatic draft sensing via top link spring — adjust sensitivity via control lever"],
          ["Position Control","Fixed height via position control lever — implement raises and stays at set height"],
          ["Drop Speed","Adjustable via drop rate valve — turn clockwise to slow descent"],
        ]}/>
      </Card>
      <SectionHdr title="Procedures"/>
      <ProcCard title="Servicing Hydraulic Filter Strainer" meta="Every 1200 hours — remove, clean or replace">
        <div style={{paddingTop:12}}>
          <Step num={1} title="Lower implements" detail="Lower any attached implements fully to the ground to relieve hydraulic system pressure."/>
          <Step num={2} title="Locate filter access" detail="Filter strainer is within transmission/hydraulic housing. Access via removable plate or cover on transmission casing."/>
          <Step num={3} title="Remove and clean strainer" detail="Remove carefully. Wash in clean diesel or paraffin. Inspect for damage — replace if mesh is damaged. Blocked strainer causes slow or non-functioning hydraulics."/>
          <Step num={4} title="Refit and check oil" detail="Refit strainer with new gasket if required. Check transmission oil level — top up with SAE 90 EP if needed."/>
        </div>
      </ProcCard>
    </div>
  );
}

function PageTransmission() {
  return (
    <div>
      <SectionHdr title="Transmission & Clutch"/>
      <Card title="Gearbox Specifications">
        <SpecTable rows={[
          ["Type","8-speed synchromesh with high/low range — 8 forward, 2 reverse"],
          ["Oil Type","<strong>SAE 90 EP gear oil</strong>"],
          ["Oil Capacity","<strong>56.5 litres (12.4 gallons)</strong> — transmission and rear axle combined with hydraulics"],
          ["PTO","Independent 540 rpm PTO — engagement via dedicated lever"],
        ]}/>
      </Card>
      <Card title="Clutch">
        <SpecTable rows={[
          ["Type","Single dry plate — cable or rod operated"],
          ["Free Play","Adjust periodically — too much causes incomplete disengagement, too little causes slipping"],
          ["Adjustment","Via adjustable rod or cable at clutch fork on gearbox"],
        ]}/>
      </Card>
      <SectionHdr title="Procedures"/>
      <ProcCard title="Adjusting Clutch Free Play" meta="Every 200 hours or if clutch slips/drags">
        <div style={{paddingTop:12}}>
          <Step num={1} title="Measure free play at pedal" detail="With engine stopped, press clutch pedal by hand. Measure free movement before resistance is felt."/>
          <Step num={2} title="Locate adjuster" detail="Follow clutch linkage from pedal to clutch fork on gearbox. Locate rod with locknut and adjuster, or cable adjuster."/>
          <Step num={3} title="Adjust and recheck" detail="Slacken locknut. Turn adjuster to achieve correct free play. Tighten locknut. Recheck. Test clutch action at low speed before returning to work."/>
        </div>
      </ProcCard>
    </div>
  );
}

function PageBrakes() {
  return (
    <div>
      <SectionHdr title="Brakes"/>
      <BadgeRow>
        <Badge type="blue">Disc Brakes</Badge>
        <Badge type="blue">Independent L+R Operation</Badge>
        <Badge type="amber">Adjust for Even Braking</Badge>
      </BadgeRow>
      <Card title="System Overview">
        <SpecTable rows={[
          ["Type","<strong>Disc brakes</strong> — internal expanding type on rear axle shafts"],
          ["Operation","Independent left and right for tight headland turns. Pedals lock together for road use."],
          ["Adjustment","Disc brake actuators have adjusting screws — adjust when excessive pedal travel develops"],
          ["Balance","Left and right must be balanced — uneven braking causes dangerous pulling under heavy application"],
          ["Manual Reference","33/B1 disc brakes · 33/B2 independent · 33/C2 actuator overhaul"],
        ]}/>
      </Card>
      <SectionHdr title="Procedures"/>
      <ProcCard title="Checking and Adjusting Brake Balance" meta="Critical safety item — check regularly">
        <div style={{paddingTop:12}}>
          <Note type="crit">Unbalanced brakes are dangerous. Always test on a level surface at low speed after adjustment.</Note>
          <Step num={1} title="Test current balance" detail="On a level surface, lock brake pedals together. Drive slowly and apply brakes firmly — tractor should stop straight. Pulling indicates imbalance."/>
          <Step num={2} title="Adjust stronger side" detail="The side that the tractor pulls toward is braking too hard. Locate brake adjuster on disc brake actuator on that side. Back off slightly."/>
          <Step num={3} title="Retest and fine adjust" detail="Retest in straight line. Make small adjustments until both sides stop evenly. Maintain overall braking performance — do not adjust to minimum effective."/>
        </div>
      </ProcCard>
    </div>
  );
}

function PageService() {
  const [open,setOpen] = useState({0:true});
  const [checked,setChecked] = useState({});
  return (
    <div>
      <SectionHdr title="Service Intervals"/>
      <div style={{fontSize:12,color:C.textDim,marginBottom:12}}>Per Leyland 384 workshop manual. Tap items to check off.</div>
      {SERVICE.map((s,si)=>(
        <div key={si} style={{...S.card,marginBottom:8}}>
          <div style={{...S.cardHdr,cursor:"pointer"}} onClick={()=>setOpen(o=>({...o,[si]:!o[si]}))}>
            <div style={{...S.cardTitle,color:C.green}}>{s.h}</div>
            <div style={{color:C.textDim,fontSize:18,transform:open[si]?"rotate(180deg)":"none",transition:"transform .2s"}}>▾</div>
          </div>
          {open[si] && (
            <div style={{padding:"6px 14px 12px"}}>
              {s.tasks.map((t,ti)=>{
                const key=`${si}-${ti}`;
                return (
                  <div key={ti} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"7px 0",borderBottom:ti<s.tasks.length-1?`1px solid ${C.bdr}`:"none"}}>
                    <div onClick={()=>setChecked(c=>({...c,[key]:!c[key]}))} style={{width:18,height:18,minWidth:18,borderRadius:3,border:`2px solid ${checked[key]?C.green:C.bdrL}`,background:checked[key]?C.green:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",marginTop:1,flexShrink:0}}>
                      {checked[key] && <span style={{color:"#fff",fontSize:12,fontWeight:900}}>✓</span>}
                    </div>
                    <div style={{fontSize:12,color:checked[key]?C.textDim:C.text,textDecoration:checked[key]?"line-through":"none",lineHeight:1.5,wordBreak:"break-word",flex:1}}>{t}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function PageTorque() {
  return (
    <div>
      <SectionHdr title="Torque Settings"/>
      <Note type="warn"><strong>Use a calibrated torque wrench.</strong> Values from Leyland 384 and CAV Minimec workshop manuals. Apply in correct sequence where specified. All 'mean' figures — may vary ±3%.</Note>
      <Card>
        {TORQUE.map((t,i)=>(
          <div key={i} style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10,padding:"10px 14px",borderBottom:i<TORQUE.length-1?`1px solid ${C.bdr}`:"none"}}>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:600,color:C.textBright,wordBreak:"break-word"}}>{t.n}</div>
              {t.s && <div style={{fontSize:11,color:C.textDim,marginTop:3,wordBreak:"break-word"}}>{t.s}</div>}
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:13,color:C.amber,fontWeight:700}}>{t.lf} lb·ft</div>
              <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:11,color:C.textDim}}>{t.nm} Nm</div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function PageFluids() {
  return (
    <div>
      <SectionHdr title="Fluid Specifications"/>
      {FLUIDS.map((f,i)=>(
        <div key={i} style={{background:C.surf,border:`1px solid ${C.bdr}`,borderRadius:8,padding:"13px 14px",marginBottom:8,display:"flex",alignItems:"flex-start",gap:12}}>
          <div style={{fontSize:28,flexShrink:0}}>{f.i}</div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:14,fontWeight:700,color:C.textBright,fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",textTransform:"uppercase",letterSpacing:.5}}>{f.n}</div>
            <div style={{fontSize:12,color:C.text,lineHeight:1.5,marginTop:4,wordBreak:"break-word"}}>{f.s}</div>
          </div>
          <div style={{textAlign:"right",flexShrink:0}}>
            <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:16,fontWeight:700,color:C.blue}}>{f.a}</div>
            <div style={{fontSize:10,color:C.textDim,wordBreak:"break-word",maxWidth:70}}>{f.u}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PageParts() {
  const [q,setQ] = useState("");
  const filtered = PARTS.filter(p=>{
    if(!q) return true;
    const h=(p.n+" "+p.d+" "+p.num+" "+p.b+" "+(p.a||"")).toLowerCase();
    return q.toLowerCase().split(" ").every(w=>h.includes(w));
  });
  return (
    <div>
      <SectionHdr title="Parts Reference"/>
      <div style={{background:"linear-gradient(135deg,rgba(232,90,32,.12),rgba(232,90,32,.06))",border:"1px solid rgba(232,90,32,.3)",borderRadius:8,padding:"13px 16px",marginBottom:14,display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:700,fontSize:14,color:C.textBright,textTransform:"uppercase"}}>Olsson Parts — Leyland 384 Catalogue</div>
          <div style={{fontSize:11,color:C.textDim,marginTop:2}}>Full parts catalogue with diagrams, OEM numbers and pricing. Ships internationally.</div>
        </div>
        <a href="https://www.olssonparts.com/com/en/vehicles/Traktor/LEYLAND/384/" target="_blank" rel="noopener noreferrer" style={{background:C.olsson,color:"#fff",borderRadius:5,padding:"8px 14px",fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:700,fontSize:13,textTransform:"uppercase",letterSpacing:.5,textDecoration:"none",flexShrink:0,display:"inline-block"}}>Open Catalogue →</a>
      </div>
      <SectionHdr title="Browse by System"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:7,marginBottom:14}}>
        {[
          {icon:"⚙️",n:"Engine",s:"Gaskets, seals, pistons"},
          {icon:"⛽",n:"Fuel System",s:"Filters, injectors, lift pump"},
          {icon:"🌡️",n:"Cooling",s:"Hoses, thermostat, radiator"},
          {icon:"⚡",n:"Electrical",s:"Alternator, starter, switches"},
          {icon:"🔧",n:"Hydraulics",s:"Seals, pump, control valves"},
          {icon:"🔄",n:"Transmission",s:"Clutch, gears, PTO"},
          {icon:"🛑",n:"Brakes",s:"Discs, actuators, pads"},
          {icon:"🔗",n:"Linkage",s:"Link arms, pins, chains"},
        ].map((c,i)=>(
          <a key={i} href="https://www.olssonparts.com/com/en/vehicles/Traktor/LEYLAND/384/" target="_blank" rel="noopener noreferrer" style={{background:C.surf,border:`1px solid ${C.bdr}`,borderRadius:6,padding:"12px 10px",textAlign:"center",textDecoration:"none",display:"block"}}>
            <span style={{fontSize:22,display:"block",marginBottom:5}}>{c.icon}</span>
            <div style={{fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:700,fontSize:12,color:C.textBright,textTransform:"uppercase",letterSpacing:.5}}>{c.n}</div>
            <div style={{fontSize:10,color:C.textDim,marginTop:2}}>{c.s}</div>
            <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:8,color:C.olsson,marginTop:4}}>↗ OLSSON PARTS</div>
          </a>
        ))}
      </div>
      <SectionHdr title="Quick Reference — OEM Numbers"/>
      <div style={{marginBottom:10}}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search parts…" style={{width:"100%",background:C.surf,border:`1px solid ${C.bdrL}`,borderRadius:6,padding:"9px 13px",color:C.textBright,fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",fontSize:13,outline:"none",boxSizing:"border-box"}}/>
      </div>
      {filtered.map((p,i)=>(
        <div key={i} style={{background:C.surf,border:`1px solid ${C.bdr}`,borderRadius:6,padding:"11px 13px",marginBottom:5,display:"grid",gridTemplateColumns:"1fr auto",gap:"3px 10px"}}>
          <div style={{fontSize:13,color:C.textBright,fontWeight:500,wordBreak:"break-word"}}>{p.n}</div>
          <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:8,padding:"2px 5px",borderRadius:2,background:"rgba(90,170,232,.12)",color:C.blue,border:"1px solid rgba(90,170,232,.2)",alignSelf:"start",whiteSpace:"nowrap"}}>{p.b}</div>
          <div style={{fontSize:11,color:C.textDim,wordBreak:"break-word"}}>{p.d}</div>
          <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:11,color:C.teal,textAlign:"right",wordBreak:"break-word"}}>{p.num}</div>
          {p.a && <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:10,color:C.blueDim,gridColumn:1,marginTop:2,wordBreak:"break-word"}}>{p.a}</div>}
        </div>
      ))}
      {filtered.length===0 && <div style={{textAlign:"center",padding:24,color:C.textDim,fontSize:13}}>No parts found for "{q}"</div>}
      <Note style={{marginTop:12}}>Additional suppliers: <strong>injectionpumps.co.uk</strong> for Minimec seal kits and exchange pumps. <strong>Charnleys / classictractors.co.uk</strong> for Leyland-specific parts. <strong>Jensales</strong> for service manuals.</Note>
    </div>
  );
}

function PagePaint() {
  return (
    <div>
      <SectionHdr title="Paint Codes & Colour Reference"/>
      <Note type="ok">Colour codes from the Nuffield and Leyland Tractor Club paint reference. Note that 50+ years of weathering makes original colour matching difficult — professional computer colour matching from an unfaded panel is recommended.</Note>
      <BadgeRow>
        <Badge type="blue">Leyland 384 = Light Blue + Dark Blue + Silver Wheels</Badge>
        <Badge type="amber">Last Leylands = Golden Harvest + White Wheels</Badge>
      </BadgeRow>
      <SectionHdr title="Leyland Blue Colours"/>
      <Card>
        <SpecTable rows={[
          ["Light Blue","<strong>ICI Code: CC94</strong> · Manufacturer spec: <strong>C 7364</strong> · Carrs Paints, Birmingham · OEM: AKJ 227 (1 pint), AKJ 228 (4 pint)"],
          ["Dark Blue","<strong>ICI Code: CC93</strong> · Manufacturer spec: <strong>C 7755</strong> · Carrs Paints, Birmingham · OEM: AKJ 229 (1 pint), AKJ 230 (4 pint)"],
          ["Silver Wheels","Silver Mist <strong>3227-6050</strong> · Pinchin & Johnson Paint, London (now International Paint Ltd, Gateshead)"],
          ["Highway Yellow","<strong>206F 4140</strong> · Pinchin & Johnson Paint"],
          ["Leyland White","<strong>FA78</strong> · Shade no. BLVC243 · ICI Ltd (now PPG)"],
          ["Semi Gloss Black","<strong>P.P. 293</strong> · Dufay Titanine Ltd"],
        ]}/>
      </Card>
      <SectionHdr title="Golden Harvest (Later Models)"/>
      <Card>
        <SpecTable rows={[
          ["Golden Harvest (1)","<strong>E5789</strong> · Carrs Paints, Birmingham"],
          ["Golden Harvest (2)","<strong>ICI 7919</strong> · ICI Ltd / PPG"],
          ["Golden Harvest (3)","<strong>DITZ 82018</strong> · Ditzer Paints · also Marshall Golden Harvest 82018 (PPG)"],
          ["Golden Harvest (4)","<strong>30013</strong> · Dupont Paints · also Marshall 30013"],
        ]}/>
      </Card>
      <SectionHdr title="Nuffield Colours (for reference)"/>
      <Card>
        <SpecTable rows={[
          ["Poppy Orange","<strong>ICI: AD49</strong> · PPG: <strong>EFT41850</strong> · Also from Witham Oil & Paint. Note: appears red after 50+ years — it is orange, not red."],
          ["Old English White","<strong>WT/3</strong> · Sparex Paint Distributors No. S89550"],
          ["Primer for Orange","Use red coloured primer under Nuffield Poppy Orange"],
        ]}/>
      </Card>
      <SectionHdr title="Paint Types & Application Notes"/>
      {[
        {t:"Nitro-Cellulose Paint",b:"The most common classic/older paint finish. Ease of use and relatively hardwearing. Although toxic, can be applied with basic breathing apparatus. Not designed to produce a final finish from the spray gun — requires polishing to achieve high gloss. Can be applied by brush. Dries through evaporation. This is the type originally used on Leyland tractors."},
        {t:"Two-Pack / Isocyanate Paint",b:"First used extensively 1970s–1980s. Extremely toxic — isocyanate is a respiratory sensitiser with potentially fatal results. Requires special breathing equipment — not suitable for DIY. Very hardwearing, produces finish straight from spray gun. Dries with hardener (second pack) plus evaporation, ideally in heated booth."},
        {t:"Water-Based Paint (Modern)",b:"Most common type in use today. Colour coat is water based but requires two-pack clear or lacquer protection coat. More environmentally friendly. Repair can be difficult for DIY. All new paint must be VOC compliant under EU/UK regulations since 2007."},
      ].map((item,i)=>{
        const [open,setOpen] = useState(false);
        return (
          <div key={i} style={{...S.card,marginBottom:6}}>
            <div style={{padding:"11px 14px",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center"}} onClick={()=>setOpen(o=>!o)}>
              <div style={{fontSize:13,fontWeight:600,color:C.textBright,wordBreak:"break-word"}}>{item.t}</div>
              <div style={{color:C.textDim,flexShrink:0,transform:open?"rotate(180deg)":"none",transition:"transform .2s"}}>▾</div>
            </div>
            {open && <div style={{padding:"0 14px 12px",fontSize:12,color:C.text,lineHeight:1.6,borderTop:`1px solid ${C.bdr}`,paddingTop:10,wordBreak:"break-word"}}>{item.b}</div>}
          </div>
        );
      })}
      <Note type="warn" style={{marginTop:12}}><strong>Best match method:</strong> Remove a dash side panel and T-cut the inside to reveal unfaded original paint. Take this to an automotive paint supplier with a computer colour matching machine for the closest possible match. No guarantee can be given on accuracy of any listed code.</Note>
    </div>
  );
}

function PageFaults({goTo}) {
  const [selSys, setSelSys] = useState(null);
  const [selSymp, setSelSymp] = useState(null);

  const systems = Object.entries(FAULTS).map(([k,v])=>({id:k,...v}));

  return (
    <div>
      <SectionHdr title="Fault Finder"/>
      <div style={{marginBottom:12}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:7,marginBottom:12}}>
          {systems.map(sys=>(
            <div key={sys.id} onClick={()=>{setSelSys(selSys===sys.id?null:sys.id);setSelSymp(null);}} style={{background:selSys===sys.id?C.surf2:C.surf,border:`1px solid ${selSys===sys.id?C.blue:C.bdr}`,borderRadius:6,padding:"11px 8px",cursor:"pointer",textAlign:"center",color:selSys===sys.id?C.blueBright:C.text}}>
              <div style={{fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:600,fontSize:12,textTransform:"uppercase",letterSpacing:.5}}>{sys.label}</div>
            </div>
          ))}
        </div>
        {selSys && (()=>{
          const sys = FAULTS[selSys];
          return (
            <div>
              <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:9,color:C.blue,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>{sys.label} — select symptom:</div>
              {sys.symptoms.map((s,i)=>(
                <div key={i} onClick={()=>setSelSymp(selSymp===i?null:i)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",background:selSymp===i?C.surf2:C.surf,border:`1px solid ${selSymp===i?C.blueDim:C.bdr}`,borderRadius:6,padding:"10px 13px",marginBottom:5,cursor:"pointer",fontSize:12,color:C.text,wordBreak:"break-word",boxSizing:"border-box"}}>
                  <span style={{flex:1,wordBreak:"break-word"}}>{s.s}</span>
                  <span style={{color:C.textDim,fontSize:15,flexShrink:0,marginLeft:8}}>›</span>
                </div>
              ))}
              {selSymp!==null && (()=>{
                const sym = sys.symptoms[selSymp];
                return (
                  <div style={{background:C.surf,border:`1px solid ${C.blueDim}`,borderRadius:8,overflow:"hidden",marginBottom:14}}>
                    <div style={{background:C.surf2,borderBottom:`1px solid ${C.bdr}`,padding:"11px 14px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                      <div style={{fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:700,fontSize:14,color:C.textBright,textTransform:"uppercase",wordBreak:"break-word",flex:1}}>{sym.s}</div>
                      <button onClick={()=>setSelSymp(null)} style={{background:"none",border:"none",color:C.textDim,cursor:"pointer",fontSize:20,marginLeft:10,flexShrink:0}}>×</button>
                    </div>
                    {sym.causes.map((c,ci)=>(
                      <div key={ci} style={{borderBottom:ci<sym.causes.length-1?`1px solid ${C.bdr}`:"none",padding:"12px 14px"}}>
                        <div style={{display:"inline-block",fontFamily:"'Courier New',Courier,monospace",fontSize:9,fontWeight:500,padding:"2px 6px",borderRadius:3,marginBottom:5,textTransform:"uppercase",letterSpacing:.5,...(c.p===1?{background:"rgba(232,96,96,.15)",color:C.red,border:"1px solid rgba(232,96,96,.3)"}:c.p===2?{background:"rgba(240,176,80,.15)",color:C.amber,border:"1px solid rgba(240,176,80,.3)"}:{background:"rgba(90,170,232,.15)",color:C.blue,border:"1px solid rgba(90,170,232,.3)"})}}>{c.p===1?"Check First":c.p===2?"Check Second":"Less Likely"}</div>
                        <div style={{fontWeight:600,fontSize:13,color:C.textBright,marginBottom:4,wordBreak:"break-word"}}>{c.t}</div>
                        <div style={{fontSize:12,color:C.text,lineHeight:1.6,wordBreak:"break-word"}}>{c.a}</div>
                        {c.r && <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:10,color:C.teal,marginTop:5,wordBreak:"break-word"}}>▸ Ref: {c.r}</div>}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// ── SEARCH OVERLAY ────────────────────────────────────────────────────────────
function SearchOverlay({onClose,goTo}) {
  const [q,setQ] = useState("");
  const inputRef = useRef();
  useEffect(()=>{setTimeout(()=>inputRef.current?.focus(),100);},[]);
  useEffect(()=>{
    const h = e => { if(e.key==="Escape") onClose(); };
    document.addEventListener("keydown",h);
    return ()=>document.removeEventListener("keydown",h);
  },[onClose]);

  const results = (() => {
    const trimmed = q.trim();
    if(trimmed.length < 2) return null;
    const terms = trimmed.toLowerCase().split(/\s+/);
    const scored = [];
    SEARCH_IDX.forEach(item => {
      const haystack = (item.title + " " + item.body).toLowerCase();
      let score = 0, allMatch = true;
      terms.forEach(t => {
        const count = (haystack.match(new RegExp(t,"g"))||[]).length;
        if(count===0) allMatch = false;
        if(item.title.toLowerCase().includes(t)) score += count * 3;
        else score += count;
      });
      if(allMatch && score > 0) scored.push({item,score});
    });
    scored.sort((a,b)=>b.score-a.score);
    return scored.slice(0,15);
  })();

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={{padding:"12px 14px 0"}} onClick={e=>e.stopPropagation()}>
        <input ref={inputRef} value={q} onChange={e=>setQ(e.target.value)} placeholder="Search specs, procedures, part numbers…" style={{...S.searchInput}}/>
        <div style={{display:"flex",justifyContent:"space-between",padding:"6px 0",fontSize:11,color:C.textDim}}>
          <span>{results?`${results.length} result${results.length!==1?"s":""}`:"Type at least 2 characters"}</span>
          <button onClick={onClose} style={{background:"none",border:"none",color:C.textDim,cursor:"pointer",fontSize:12}}>Close ×</button>
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"0 14px 20px"}} onClick={e=>e.stopPropagation()}>
        {results && results.length===0 && <div style={{textAlign:"center",padding:32,color:C.textDim,fontSize:13}}>No results found for "{q.trim()}"</div>}
        {results && results.map(({item},i)=>(
          <div key={i} onClick={()=>{goTo(item.page);onClose();}} style={{background:C.surf,border:`1px solid ${C.bdr}`,borderRadius:8,padding:"12px 14px",marginBottom:8,cursor:"pointer"}}>
            <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:9,color:C.blue,textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>{item.sys}</div>
            <div style={{fontSize:13,fontWeight:600,color:C.textBright,marginBottom:4,wordBreak:"break-word"}}>{item.title}</div>
            <div style={{fontSize:11,color:C.textDim,lineHeight:1.5,wordBreak:"break-word"}}>{item.body.slice(0,120)}…</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("overview");
  const [search, setSearch] = useState(false);
  const navRef = useRef();

  const goTo = useCallback((id) => {
    setTab(id);
    window.scrollTo(0,0);
    // Scroll nav tab into view
    setTimeout(()=>{
      if(navRef.current){
        const activeBtn = navRef.current.querySelector(`[data-id="${id}"]`);
        if(activeBtn) activeBtn.scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"});
      }
    },50);
  },[]);

  return (
    <div style={S.app}>
      {/* Header */}
      <div style={S.header}>
        <div style={{display:"flex",alignItems:"center",gap:10,minWidth:0,flex:1}}>
          <div style={{minWidth:0}}>
            <div style={{fontFamily:"'Arial Narrow','Arial Narrow Bold',Impact,sans-serif",fontWeight:800,fontSize:18,color:C.textBright,letterSpacing:1,textTransform:"uppercase",lineHeight:1,wordBreak:"break-word"}}>
              Leyland <span style={{color:C.blue}}>384</span>
            </div>
            <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:9,color:C.textDim,letterSpacing:1.5,textTransform:"uppercase",marginTop:2,wordBreak:"break-word"}}>Digital Workshop Manual</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
          <div style={{fontFamily:"'Courier New',Courier,monospace",fontSize:9,color:C.textDim,lineHeight:1.6,textAlign:"right",wordBreak:"break-word"}}>
            <div>4/98NT · <strong style={{color:C.blue}}>3.77L</strong></div>
            <div>12V · <strong style={{color:C.blue}}>A115</strong></div>
          </div>
          <button onClick={()=>setSearch(true)} style={{background:"rgba(90,170,232,.15)",border:`1px solid ${C.blueDim}`,borderRadius:6,padding:"7px 10px",color:C.blue,cursor:"pointer",fontSize:14,flexShrink:0}}>🔍</button>
        </div>
      </div>

      {/* Nav */}
      <div ref={navRef} style={S.nav}>
        {TABS.map(t=>(
          <button key={t.id} data-id={t.id} onClick={()=>goTo(t.id)} style={{flexShrink:0,padding:"11px 14px",fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",fontWeight:600,fontSize:12,letterSpacing:.8,textTransform:"uppercase",color:tab===t.id?C.blue:C.textDim,cursor:"pointer",border:"none",background:"none",borderBottom:`3px solid ${tab===t.id?C.blue:"transparent"}`,whiteSpace:"nowrap"}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={S.content}>
        {tab==="overview"    && <PageOverview goTo={goTo}/>}
        {tab==="faults"      && <PageFaults goTo={goTo}/>}
        {tab==="engine"      && <PageEngine/>}
        {tab==="fuel"        && <PageFuel/>}
        {tab==="cooling"     && <PageCooling/>}
        {tab==="electrical"  && <PageElectrical/>}
        {tab==="hydraulics"  && <PageHydraulics/>}
        {tab==="transmission"&& <PageTransmission/>}
        {tab==="brakes"      && <PageBrakes/>}
        {tab==="service"     && <PageService/>}
        {tab==="torque"      && <PageTorque/>}
        {tab==="fluids"      && <PageFluids/>}
        {tab==="parts"       && <PageParts/>}
        {tab==="paint"       && <PagePaint/>}
      </div>

      {/* Search overlay */}
      {search && <SearchOverlay onClose={()=>setSearch(false)} goTo={(id)=>{goTo(id);setSearch(false);}}/>}
    </div>
  );
}
