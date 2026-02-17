/**
 * Engineer Hub - Master Calculation & UI Logic
 * Author: Md Osama (Chandigarh University)
 * Focus: Electrical Panel, Motor & Lighting Tools
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log("Engineering Hub JS Loaded Successfully.");

    // --- 1. COOL MOVEMENT: SCROLL REVEAL ---
    // This makes cards "fade up" as you scroll down the page
    const revealElements = () => {
        const elements = document.querySelectorAll('.card');
        const windowHeight = window.innerHeight;

        elements.forEach(el => {
            const elementTop = el.getBoundingClientRect().top;
            const elementVisible = 100;

            if (elementTop < windowHeight - elementVisible) {
                el.classList.add('reveal');
            }
        });
    };

    window.addEventListener('scroll', revealElements);
    revealElements(); // Run once on load

    // --- 2. INPUT VALIDATION ---
    // Prevents engineers from entering negative power or current values
    const allNumericInputs = document.querySelectorAll('input[type="number"]');
    allNumericInputs.forEach(input => {
        input.addEventListener('change', (e) => {
            if (e.target.value < 0) {
                e.target.value = 0;
                alert("Technical error: Values cannot be negative in electrical calculations.");
            }
        });
    });

    // --- 3. LIVE UTILITY CALCULATOR: kW to HP ---
    // If you add an ID 'kw-input' and 'hp-output' to your HTML, this will update live
    const kwInput = document.getElementById('kw-input');
    const hpOutput = document.getElementById('hp-output');

    if (kwInput && hpOutput) {
        kwInput.addEventListener('input', (e) => {
            const kw = parseFloat(e.target.value) || 0;
            const hp = (kw * 1.341).toFixed(2); // 1 kW = 1.341 HP
            hpOutput.innerText = `${hp} HP`;
        });
    }

    // --- 4. DATA PROTECTION: FORM HANDLING ---
    // Adds a "Calculating..." effect to the buttons for a professional feel
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', () => {
            const submitBtn = form.querySelector('button');
            if (submitBtn) {
                submitBtn.innerHTML = '<span class="loader"></span> Processing...';
                submitBtn.style.opacity = '0.7';
                submitBtn.style.cursor = 'not-allowed';
            }
        });
    });

    // --- 5. LOGO INTERACTION ---
    // Makes your logo pulse slightly when hovered
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('mouseover', () => {
            logo.style.transform = 'scale(1.1) rotate(2deg)';
            logo.style.transition = '0.3s';
        });
        logo.addEventListener('mouseout', () => {
            logo.style.transform = 'scale(1) rotate(0deg)';
        });
    }
});

/**
 * PRO-TIP: You can use this function to eventually connect 
 * to your Patent-pending Smart Shoe GPS API!
 */
function fetchGpsData() {
    console.log("Awaiting connection to Patent No: 202411050218 hardware...");
}