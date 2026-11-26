const previousOperandEl = document.getElementById("previous-operand");
const currentOperandEl = document.getElementById("current-operand");
const buttonsContainer = document.querySelector(".buttons");
const operatorButtons = document.querySelectorAll("[data-operator]");

const OPERATOR_SYMBOLS = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

const state = {
  currentOperand: "0",
  previousOperand: "",
  operator: null,
  shouldResetCurrent: false,
  hasError: false,
};

/**
 * Formats a numeric string for display while preserving trailing decimals
 * when the user is mid-input (e.g., "12." or "0.050").
 */
function formatNumber(value) {
  if (value === "" || value === "-") {
    return value;
  }

  const [integerPart, decimalPart] = value.split(".");
  const parsedInteger = Number(integerPart);

  if (Number.isNaN(parsedInteger)) {
    return value;
  }

  const formattedInteger = parsedInteger.toLocaleString("en-US", {
    maximumFractionDigits: 0,
  });

  return decimalPart !== undefined
    ? `${formattedInteger}.${decimalPart}`
    : formattedInteger;
}

/**
 * Rounds floating-point results to avoid artifacts like 0.1 + 0.2 = 0.30000000000000004.
 */
function cleanResult(num) {
  return Number(num.toPrecision(12));
}

function setError(message) {
  state.currentOperand = message;
  state.previousOperand = "";
  state.operator = null;
  state.shouldResetCurrent = true;
  state.hasError = true;
  updateDisplay();
}

function clearAll() {
  state.currentOperand = "0";
  state.previousOperand = "";
  state.operator = null;
  state.shouldResetCurrent = false;
  state.hasError = false;
  updateDisplay();
}

function deleteLast() {
  if (state.hasError) {
    clearAll();
    return;
  }

  if (state.shouldResetCurrent) {
    state.currentOperand = "0";
    state.shouldResetCurrent = false;
    updateDisplay();
    return;
  }

  if (state.currentOperand.length <= 1) {
    state.currentOperand = "0";
  } else {
    state.currentOperand = state.currentOperand.slice(0, -1);
    if (state.currentOperand === "-") {
      state.currentOperand = "0";
    }
  }

  updateDisplay();
}

function appendNumber(digit) {
  if (state.hasError) {
    clearAll();
  }

  if (state.shouldResetCurrent) {
    state.currentOperand = digit === "." ? "0." : digit;
    state.shouldResetCurrent = false;
    updateDisplay();
    return;
  }

  if (digit === ".") {
    if (state.currentOperand.includes(".")) {
      return;
    }
    state.currentOperand += ".";
    updateDisplay();
    return;
  }

  if (state.currentOperand === "0") {
    state.currentOperand = digit;
  } else if (state.currentOperand.length < 16) {
    state.currentOperand += digit;
  }

  updateDisplay();
}

function applyPercent() {
  if (state.hasError) {
    clearAll();
    return;
  }

  const current = parseFloat(state.currentOperand);
  if (Number.isNaN(current)) {
    return;
  }

  const result = cleanResult(current / 100);
  state.currentOperand = String(result);
  state.shouldResetCurrent = false;
  updateDisplay();
}

function calculate(prevStr, currentStr, operator) {
  const prev = parseFloat(prevStr);
  const current = parseFloat(currentStr);

  if (Number.isNaN(prev) || Number.isNaN(current)) {
    return null;
  }

  let result;
  switch (operator) {
    case "+":
      result = prev + current;
      break;
    case "-":
      result = prev - current;
      break;
    case "*":
      result = prev * current;
      break;
    case "/":
      if (current === 0) {
        return { error: "Cannot divide by 0" };
      }
      result = prev / current;
      break;
    default:
      return null;
  }

  if (!Number.isFinite(result)) {
    return { error: "Result out of range" };
  }

  return { value: String(cleanResult(result)) };
}

function chooseOperator(nextOperator) {
  if (state.hasError) {
    clearAll();
    return;
  }

  // Allow switching operators before typing the second operand
  if (state.operator !== null && state.shouldResetCurrent) {
    state.operator = nextOperator;
    updateDisplay();
    return;
  }

  // Chain calculation if a previous operation is pending
  if (state.operator !== null && state.previousOperand !== "") {
    const outcome = calculate(
      state.previousOperand,
      state.currentOperand,
      state.operator
    );
    if (!outcome) {
      return;
    }
    if (outcome.error) {
      setError(outcome.error);
      return;
    }
    state.currentOperand = outcome.value;
  }

  state.previousOperand = state.currentOperand;
  state.operator = nextOperator;
  state.shouldResetCurrent = true;
  updateDisplay();
}

function computeEquals() {
  if (state.hasError || state.operator === null || state.previousOperand === "") {
    return;
  }

  const outcome = calculate(
    state.previousOperand,
    state.currentOperand,
    state.operator
  );
  if (!outcome) {
    return;
  }
  if (outcome.error) {
    setError(outcome.error);
    return;
  }

  state.currentOperand = outcome.value;
  state.previousOperand = "";
  state.operator = null;
  state.shouldResetCurrent = true;
  updateDisplay();
}

function updateDisplay() {
  currentOperandEl.classList.toggle("is-error", state.hasError);

  if (state.hasError) {
    currentOperandEl.textContent = state.currentOperand;
    previousOperandEl.textContent = "";
  } else {
    currentOperandEl.textContent = formatNumber(state.currentOperand);
    if (state.operator !== null && state.previousOperand !== "") {
      const symbol = OPERATOR_SYMBOLS[state.operator] || state.operator;
      previousOperandEl.textContent = `${formatNumber(state.previousOperand)} ${symbol}`;
    } else {
      previousOperandEl.textContent = "";
    }
  }

  operatorButtons.forEach((btn) => {
    btn.classList.toggle(
      "is-active",
      !state.hasError && state.operator === btn.dataset.operator
    );
  });
}

function flashButtonForKey(key) {
  const normalizedKey = key === "=" ? "Enter" : key === "Delete" ? "Escape" : key;
  const target = buttonsContainer.querySelector(`[data-key="${CSS.escape(normalizedKey)}"]`);
  if (!target) {
    return;
  }

  target.classList.add("is-pressed");
  setTimeout(() => target.classList.remove("is-pressed"), 120);
}

buttonsContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const { number, operator, action } = button.dataset;

  if (number !== undefined) {
    appendNumber(number);
  } else if (operator !== undefined) {
    chooseOperator(operator);
  } else if (action === "clear") {
    clearAll();
  } else if (action === "delete") {
    deleteLast();
  } else if (action === "percent") {
    applyPercent();
  } else if (action === "equals") {
    computeEquals();
  }
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if ((key >= "0" && key <= "9") || key === ".") {
    event.preventDefault();
    appendNumber(key);
    flashButtonForKey(key);
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    event.preventDefault();
    chooseOperator(key);
    flashButtonForKey(key);
  } else if (key === "%") {
    event.preventDefault();
    applyPercent();
    flashButtonForKey(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    computeEquals();
    flashButtonForKey(key);
  } else if (key === "Backspace") {
    event.preventDefault();
    deleteLast();
    flashButtonForKey(key);
  } else if (key === "Escape" || key === "Delete") {
    event.preventDefault();
    clearAll();
    flashButtonForKey(key);
  }
});

updateDisplay();
