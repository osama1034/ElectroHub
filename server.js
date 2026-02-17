const express = require('express');
const app = express();

// --- 1. SETTINGS (The CSS & Logic Switch) ---
app.use(express.static('public')); 
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// --- 2. ROUTES (The Pages) ---

// Home
app.get('/', (req, res) => res.render('index'));

// --- MOTOR CALCULATION ROUTE ---
// --- MOTOR SECTION ---

// 1. GET Request: This SHOWS the blank form to the user
app.get('/motor', (req, res) => {
    res.render('motor', { result: null });
});

// 2. POST Request: This HANDLES the calculation when they click "Calculate"
app.post('/motor', (req, res) => {
    const { power, voltage, pf } = req.body;
    
    // Safety check: Ensure inputs exist
    if (!power || !voltage || !pf) {
        return res.render('motor', { result: "Error: Missing Input" });
    }

    // Convert inputs to numbers
    const P = parseFloat(power);
    const V = parseFloat(voltage);
    const PF = parseFloat(pf);

    // Calculation: I = (kW * 1000) / (1.732 * V * PF)
    const current = (P * 1000) / (1.732 * V * PF);

    res.render('motor', { result: current.toFixed(2) });
});

// Voltage Drop Section
app.get('/voltage-drop', (req, res) => res.render('voltage-drop', { result: null }));
app.post('/voltage-drop', (req, res) => {
    const { current, length, area, phase } = req.body;
    const rho = 0.0172; // Copper resistivity
    let drop = (phase === "1") ? (2 * length * current * rho) / area : (1.732 * length * current * rho) / area;
    res.render('voltage-drop', { result: drop.toFixed(2), phaseType: phase });
});

/// --- LIGHTING CALCULATION ROUTE ---
// --- LIGHTING SECTION ---
// 1. GET Request: This commands the server to SHOW the form
app.get('/lighting', (req, res) => {
    res.render('lighting', { result: null });
});
app.post('/lighting-calc', (req, res) => {
    // 1. Get the data from the form
    const { length, width, targetLux, bulbLumens } = req.body;

    // 2. Define the constants
    const area = parseFloat(length) * parseFloat(width);
    const uf = 0.6; // Utilization Factor (Standard Room)
    const mf = 0.8; // Maintenance Factor (Dust/Aging)

    // 3. CALCULATE 'numLights' (This was missing or broken!)
    const numLights = (parseFloat(targetLux) * area) / (parseFloat(bulbLumens) * uf * mf);

    // 4. Send the result to the page
    res.render('lighting', { 
        result: Math.ceil(numLights), // Round up to nearest whole light
        area: area.toFixed(2)
    });
});

// Portfolio
app.get('/portfolio', (req, res) => res.render('portfolio'));
// --- 1. THE DATA TABLE (IEC 60502 - XLPE/PVC Copper) ---
// We use a simplified standard table for "Cables in Free Air"
const cableTable = [
    { size: "1.5", amps: 24 },
    { size: "2.5", amps: 33 },
    { size: "4", amps: 45 },
    { size: "6", amps: 57 },
    { size: "10", amps: 76 },
    { size: "16", amps: 101 },
    { size: "25", amps: 135 },
    { size: "35", amps: 169 },
    { size: "50", amps: 207 },
    { size: "70", amps: 268 },
    { size: "95", amps: 328 },
    { size: "120", amps: 382 },
    { size: "150", amps: 441 },
    { size: "185", amps: 506 },
    { size: "240", amps: 599 },
    { size: "300", amps: 693 }
];

// --- 2. THE ROUTES ---

// GET: Show the form
app.get('/cable', (req, res) => {
    res.render('cable', { result: null, current: null, cableAmps: null });
});

// POST: Calculate the size
app.post('/cable-calc', (req, res) => {
    // 1. Get User Input
    const loadCurrent = parseFloat(req.body.current);
    
    // 2. Apply Safety Factor (Engineering Standard: 1.25x for Breaker matching)
    // If load is 100A, we design for 125A to prevent overheating.
    const designCurrent = loadCurrent * 1.25;

    console.log("--------------------------------");
    console.log(`User Input: ${loadCurrent} A`);
    console.log(`Design Current (w/ Safety): ${designCurrent} A`);
    console.log("--------------------------------");
    // 3. Find the Cable (The Loop)
    let selectedSize = "Consult Engineer"; // Default if too big
    let selectedAmps = 0;

    for (let i = 0; i < cableTable.length; i++) {
        // If this cable's capacity is bigger than our design current...
        if (cableTable[i].amps >= designCurrent) {
            selectedSize = cableTable[i].size;
            selectedAmps = cableTable[i].amps;
            break; // STOP LOOKING! We found the smallest safe one.
        }
    }

    // 4. Send Result
    res.render('cable', { 
        result: selectedSize, 
        current: loadCurrent, 
        cableAmps: selectedAmps 
    });
});
// --- SLD ROUTE ---
app.get('/sld', (req, res) => {
    res.render('sld'); // This looks for views/sld.ejs
});
// --- IR TEST (MEGGER) ROUTE ---

// 1. Show the Form
app.get('/ir', (req, res) => {
    res.render('ir', { result: null });
});

// 2. Calculate Pass/Fail
app.post('/ir-calc', (req, res) => {
    const type = req.body.type;
    const voltageKV = parseFloat(req.body.voltage);
    const measuredMOhm = parseFloat(req.body.measured);

    // STANDARD IEEE 43 / IEC 60076 LIMITS
    let minAcceptable = 0;
    let recommendation = "";
    let status = "";
    let statusColor = "";

    // A. MOTORS (IEEE 43-2000)
    if (type === "motor") {
        minAcceptable = voltageKV + 1; // Basic Rule: kV + 1
        if (voltageKV < 1) minAcceptable = 1; // For 415V, modern motors should be >1 MΩ
    } 
    // B. TRANSFORMERS (IEC 60076)
    else if (type === "transformer") {
        minAcceptable = (voltageKV * 1000) / 1000 + 1; // Simplified kV+1 Rule
        if (measuredMOhm > 100) minAcceptable = 100; // Aim for GigaOhms
    } 
    // C. VCB (Vacuum Interrupter)
    else if (type === "vcb") {
        minAcceptable = voltageKV * 1000; // VCBs must have very high IR
    }

    // ANALYZE CONDITION
    if (measuredMOhm >= minAcceptable) {
        status = "TEST PASSED (Healthy)";
        statusColor = "#64ffda"; // Green
        recommendation = "Insulation is in good condition. Safe to energize.";
    } else {
        status = "TEST FAILED (Critical)";
        statusColor = "#ff6b6b"; // Red
        recommendation = "Do NOT Energize. Check for moisture, dust, or carbon tracks. Dry out required.";
    }

    res.render('ir', { 
        result: true,
        status: status,
        statusColor: statusColor,
        minReq: minAcceptable,
        measured: measuredMOhm,
        recommendation: recommendation
    });
});
// --- 3. START SERVER ---
const PORT = 8080;
app.listen(PORT, () => console.log(`SUCCESS: Engineer Hub is live at http://localhost:${PORT}`));