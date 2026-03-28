let isDeg = true;
let calcString = "";
const resultEl = document.getElementById('result');
const historyEl = document.getElementById('history');
const degRadToggle = document.getElementById('deg-rad-toggle');

// Setup math.js instance
const mathObj = math.create(math.all);

// Helper to convert deg to rad
const toRad = x => (x * Math.PI) / 180;

// Override trigonometric functions depending on angle mode
const customTrig = {
    sin: mathObj.typed('sin', {
        'number': x => isDeg ? Math.sin(toRad(x)) : Math.sin(x),
        'Complex': x => mathObj.sin(x),
        'BigNumber': x => mathObj.sin(x)
    }),
    cos: mathObj.typed('cos', {
        'number': x => isDeg ? Math.cos(toRad(x)) : Math.cos(x)
    }),
    tan: mathObj.typed('tan', {
        'number': x => isDeg ? Math.tan(toRad(x)) : Math.tan(x)
    })
};
mathObj.import(customTrig, { override: true });

function updateDisplay() {
    resultEl.innerText = calcString === "" ? "0" : calcString;
    // Auto-scroll to end
    resultEl.scrollLeft = resultEl.scrollWidth;
}

document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        const val = button.getAttribute('data-val');
        
        if (button.id === 'deg-rad-toggle') {
            isDeg = !isDeg;
            button.innerText = isDeg ? 'DEG' : 'RAD';
            return;
        }

        if (button.id === 'clear') {
            calcString = "";
            historyEl.innerText = "";
            updateDisplay();
            return;
        }

        if (button.id === 'delete') {
            calcString = calcString.slice(0, -1);
            updateDisplay();
            return;
        }

        if (val === "=") {
            try {
                if (calcString.trim() === "") return;
                
                // Keep history
                historyEl.innerText = calcString + " =";
                
                // Evaluate using math.js
                // mathObj handles '!', '^', 'pi', 'e', 'log10', 'log' effectively.
                let ans = mathObj.evaluate(calcString);
                
                // Format safely to avoid long floats (e.g. 0.30000000000000004)
                ans = mathObj.format(ans, { precision: 14 });
                
                calcString = ans.toString();
                updateDisplay();
            } catch (err) {
                calcString = "Error";
                updateDisplay();
                setTimeout(() => {
                    if (calcString === "Error") {
                        calcString = "";
                        updateDisplay();
                    }
                }, 1500);
            }
            return;
        }

        if (val === "rand") {
            calcString += Math.random().toFixed(4);
            updateDisplay();
            return;
        }

        // Default append
        if (calcString === "Error") calcString = "";
        calcString += val;
        updateDisplay();
    });
});

// Keyboard support via event listeners
document.addEventListener('keydown', (e) => {
    const keyMap = {
        'Enter': '=',
        'Backspace': 'del',
        'Escape': 'clear',
        'Delete': 'del'
    };
    
    let key = keyMap[e.key] || e.key;

    // Trigger corresponding button click if it exists
    const btn = Array.from(document.querySelectorAll('.btn')).find(b => b.getAttribute('data-val') === key || b.id === key);
    
    if (btn) {
        btn.click();
        
        // Add active style briefly
        btn.style.transform = "scale(0.92)";
        btn.style.boxShadow = "0 2px 4px rgba(0, 0, 0, 0.2)";
        setTimeout(() => {
            btn.style.transform = "";
            btn.style.boxShadow = "";
        }, 150);
    }
});
