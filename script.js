// --- Global State Variables ---
const QUOTES = [
    "Strings in javascipt are contained within a pair of either single quotation marks.",
    "Programming is the art of telling a computer what to do.",
    "A journey of a thousand miles begins with a single step.",
    "JavaScript is the language of the web.",
    "Practice makes perfect, especially with typing."
];

let selectedQuote = "";
let timer = null; // Stores the interval ID for the timer
let startTime = null;
let totalTimeSeconds = 0;

// --- DOM Element References ---
const quoteDisplay = document.getElementById('quoteDisplay');
const quoteInput = document.getElementById('quoteInput');
const timeElapsedSpan = document.getElementById('timeElapsed');
const wpmResultSpan = document.getElementById('wpmResult');
const accuracyResultSpan = document.getElementById('accuracyResult');
const restartBtn = document.getElementById('restartBtn');

// --- Functions ---

/**
 * Loads a random quote from the QUOTES array and prepares the display.
 */
function loadNewQuote() {
    // 1. Reset State
    clearInterval(timer);
    timer = null;
    startTime = null;
    totalTimeSeconds = 0;
    quoteInput.value = "";
    quoteInput.disabled = false;
    timeElapsedSpan.textContent = "0 seconds";
    wpmResultSpan.textContent = "0";
    accuracyResultSpan.textContent = "100%";
    quoteInput.style.borderColor = '#bdc3c7'; // Reset border color

    // 2. Select and Display Quote
    const randomIndex = Math.floor(Math.random() * QUOTES.length);
    selectedQuote = QUOTES[randomIndex];
    
    // Split the quote into characters and wrap each in a span for styling
    quoteDisplay.innerHTML = '';
    selectedQuote.split('').forEach(char => {
        const charSpan = document.createElement('span');
        charSpan.textContent = char;
        quoteDisplay.appendChild(charSpan);
    });

    // Focus the input to allow immediate typing
    quoteInput.focus();
}

/**
 * Starts the timer and updates the display every second.
 */
function startTimer() {
    if (timer) return; // Prevent starting multiple timers

    startTime = Date.now();
    timer = setInterval(() => {
        totalTimeSeconds = Math.floor((Date.now() - startTime) / 1000);
        timeElapsedSpan.textContent = `${totalTimeSeconds} seconds`;
    }, 1000);
}

/**
 * Stops the timer and calculates the final metrics.
 */
function finishTest() {
    clearInterval(timer);
    timer = null;
    quoteInput.disabled = true; // Lock the input after finishing
    quoteInput.style.borderColor = '#2ecc71'; // Green border for success

    // Calculate WPM (Words Per Minute)
    // Formula: (Total Characters / 5) / (Time in Minutes)
    const totalWords = selectedQuote.split(' ').length; // Based on actual words in the quote
    const timeInMinutes = totalTimeSeconds / 60;
    
    // Use the actual number of words typed correctly for a more accurate WPM
    const correctWords = getCorrectWordsCount();

    // WPM Calculation (WPM = Correct Words / Time in Minutes)
    const wpm = timeInMinutes > 0 ? Math.round(correctWords / timeInMinutes) : 0;
    wpmResultSpan.textContent = wpm;

    // Calculate Accuracy
    const { totalChars, correctChars } = calculateAccuracy();
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
    accuracyResultSpan.textContent = `${accuracy}%`;

    alert(`Test Finished!\nWPM: ${wpm}\nAccuracy: ${accuracy}%`);
}

/**
 * Calculates the number of correct characters and the total length.
 * @returns {{totalChars: number, correctChars: number}}
 */
function calculateAccuracy() {
    const inputChars = quoteInput.value;
    const quoteChars = selectedQuote;
    let correctChars = 0;
    const totalChars = quoteChars.length;
    
    for (let i = 0; i < totalChars; i++) {
        if (inputChars[i] && inputChars[i] === quoteChars[i]) {
            correctChars++;
        }
    }
    return { totalChars, correctChars };
}

/**
 * Counts the number of complete words typed correctly.
 * @returns {number} The count of correctly typed words.
 */
function getCorrectWordsCount() {
    const quoteWords = selectedQuote.trim().split(/\s+/);
    const inputWords = quoteInput.value.trim().split(/\s+/);
    let correctWordCount = 0;

    for (let i = 0; i < inputWords.length; i++) {
        // Only count a word as correct if it matches the quote word AND it's a complete word in the quote
        if (quoteWords[i] && inputWords[i] === quoteWords[i]) {
            correctWordCount++;
        }
    }
    return correctWordCount;
}

/**
 * Handles input from the user, checking for correctness and test completion.
 */
function handleInput() {
    const input = quoteInput.value;
    const quoteSpans = quoteDisplay.querySelectorAll('span');

    // 1. Start Timer on the very first character
    if (!timer) {
        startTimer();
    }

    // 2. Character Matching and Styling
    let isCorrect = true;
    for (let i = 0; i < quoteSpans.length; i++) {
        const charSpan = quoteSpans[i];
        const quoteChar = charSpan.textContent;
        const inputChar = input[i];

        if (inputChar == null) {
            // Untyped character (grey/default)
            charSpan.className = '';
            isCorrect = false; // Input is incomplete
        } else if (inputChar === quoteChar) {
            // Correctly typed character
            charSpan.className = 'correct';
        } else {
            // Incorrectly typed character
            charSpan.className = 'incorrect';
            isCorrect = false; // Error detected
        }
    }

    // 3. Check for Completion (All characters typed and correct)
    const typedTextLength = input.length;
    const quoteLength = selectedQuote.length;

    if (typedTextLength === quoteLength && isCorrect) {
        finishTest();
    }
    
    // Update accuracy dynamically
    const { totalChars, correctChars } = calculateAccuracy();
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
    accuracyResultSpan.textContent = `${accuracy}%`;
}


// --- Event Listeners ---

quoteInput.addEventListener('input', handleInput);
restartBtn.addEventListener('click', loadNewQuote);

// Initialize the test on page load
window.onload = loadNewQuote;