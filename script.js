
// Selecting HTML Elements
const currentOperand = document.getElementById("currentOperand");
const previousOperand = document.getElementById("previousOperand");
const buttons = document.querySelectorAll(".buttons button");

const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");

// Calculator Variables
let currentValue = "0";
let previousValue = "";
let operator = null;
let shouldResetScreen = false;

// Load History from Local Storage
let calculationHistory = JSON.parse(
    localStorage.getItem("calculatorHistory") || "[]"
);


// Update Display
function updateDisplay() {
    currentOperand.textContent = currentValue;

    previousOperand.textContent = operator
        ? `${previousValue} ${operator}`
        : "";
}


// Number Input
function appendNumber(number) {

    if (currentValue === "Error") {
        currentValue = number;
        shouldResetScreen = false;
    }
    else if (shouldResetScreen) {
        currentValue = number;
        shouldResetScreen = false;
    }
    else if (currentValue === "0") {
        currentValue = number;
    }
    else {
        currentValue += number;
    }

    updateDisplay();
}


// Choose Operator
function chooseOperator(selectedOperator) {

    if (currentValue === "Error") return;

    if (operator !== null) {
        calculate();

        if (currentValue === "Error") return;
    }

    previousValue = currentValue;
    operator = selectedOperator;

    shouldResetScreen = true;

    updateDisplay();
}


// Calculate Result
function calculate() {

    if (operator === null || previousValue === "") return;

    const first = Number(previousValue);
    const second = Number(currentValue);

    let result;

    switch (operator) {

        case "+":
            result = first + second;
            break;

        case "-":
            result = first - second;
            break;

        case "*":
            result = first * second;
            break;

        case "/":
            result = first / second;
            break;

        default:
            return;
    }

    if (!Number.isFinite(result)) {
        currentValue = "Error";
    }
    else {
        currentValue = String(
            Number(result.toPrecision(12))
        );

        addToHistory(
            `${first} ${operator} ${second} = ${currentValue}`
        );
    }

    previousValue = "";
    operator = null;
    shouldResetScreen = true;

    updateDisplay();
}


// Clear Calculator
function clearCalculator() {

    currentValue = "0";
    previousValue = "";
    operator = null;
    shouldResetScreen = false;

    updateDisplay();
}


// Delete Last Digit
function deleteNumber() {

    if (currentValue === "Error" || shouldResetScreen) {
        currentValue = "0";
        shouldResetScreen = false;
    }
    else if (currentValue.length === 1) {
        currentValue = "0";
    }
    else {
        currentValue = currentValue.slice(0, -1);
    }

    updateDisplay();
}


// Add Decimal
function addDecimal() {

    if (currentValue === "Error") return;

    if (shouldResetScreen) {
        currentValue = "0";
        shouldResetScreen = false;
    }

    if (!currentValue.includes(".")) {
        currentValue += ".";
    }

    updateDisplay();
}


// Percentage
function calculatePercentage() {

    if (currentValue === "Error") return;

    currentValue = String(Number(currentValue) / 100);
    shouldResetScreen = false;

    updateDisplay();
}


// Change Sign
function changeSign() {

    if (currentValue === "Error" || Number(currentValue) === 0) return;

    currentValue = String(Number(currentValue) * -1);

    updateDisplay();
}



// Add Calculation to History
function addToHistory(calculation) {

    calculationHistory.unshift(calculation);

    // Keep latest 20 calculations
    calculationHistory = calculationHistory.slice(0, 20);

    saveHistory();
    displayHistory();
}


// Save History
function saveHistory() {

    localStorage.setItem(
        "calculatorHistory",
        JSON.stringify(calculationHistory)
    );
}


// Display History
function displayHistory() {

    historyList.innerHTML = "";

    calculationHistory.forEach((calculation, index) => {

        const item = document.createElement("li");
        const button = document.createElement("button");

        const expression = typeof calculation === "string"
            ? calculation
            : `${calculation.first} ${calculation.operator} ${calculation.second} = ${calculation.result}`;

        button.textContent = expression;
        button.classList.add("history-item");

        button.addEventListener("click", () => {
            loadCalculation(index);
        });

        item.appendChild(button);
        historyList.appendChild(item);

    });
}


// Load Previous Calculation
function loadCalculation(index) {

    let calculation = calculationHistory[index];

    // Support older history entries
    if (typeof calculation === "string") {

        const match = calculation.match(
            /^(-?(?:\d+(?:\.\d*)?|\.\d+)) ([+\-*/]) (-?(?:\d+(?:\.\d*)?|\.\d+)) = (.+)$/
        );

        if (!match) return;

        calculation = {
            first: match[1],
            operator: match[2],
            second: match[3],
            result: match[4]
        };
    }

    previousValue = String(calculation.first);
    operator = calculation.operator;
    currentValue = String(calculation.second);

    shouldResetScreen = false;

    updateDisplay();
}



// Clear History
clearHistoryButton.addEventListener("click", () => {

    calculationHistory = [];

    saveHistory();
    displayHistory();

});


// Button Event Handling
buttons.forEach(button => {

    button.addEventListener("click", () => {

        if (button.dataset.number !== undefined) {
            appendNumber(button.dataset.number);
        }

        if (button.dataset.operator) {
            chooseOperator(button.dataset.operator);
        }

        switch (button.dataset.action) {

            case "clear":
                clearCalculator();
                break;

            case "delete":
                deleteNumber();
                break;

            case "decimal":
                addDecimal();
                break;

            case "percentage":
                calculatePercentage();
                break;

            case "sign":
                changeSign();
                break;

            case "calculate":
                calculate();
                break;
        }

    });

});


// Keyboard Support
document.addEventListener("keydown", event => {

    const key = event.key;

    if (key >= "0" && key <= "9") {
        appendNumber(key);
    }

    else if (["+", "-", "*", "/"].includes(key)) {
        event.preventDefault();
        chooseOperator(key);
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (key === "Backspace") {
        deleteNumber();
    }

    else if (key === "Escape") {
        clearCalculator();
    }

    else if (key === ".") {
        addDecimal();
    }

    else if (key === "%") {
        calculatePercentage();
    }

});


// Initial Setup
displayHistory();
updateDisplay();
