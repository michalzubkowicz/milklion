const STORAGE_KEY_FEED_PORTION = 'bebico_feed_portion';
const STORAGE_KEY_HISTORY = 'bebico_history';
const MAX_HISTORY_RECORDS = 50;

document.addEventListener('DOMContentLoaded', init);

function init() {
    loadSavedFeedPortion();
    loadHistory();
    setupEventListeners();
}

function loadSavedFeedPortion() {
    const saved = localStorage.getItem(STORAGE_KEY_FEED_PORTION);
    if (saved) {
        document.getElementById('feedPortion').value = saved;
    }
}

function saveFeedPortion(value) {
    localStorage.setItem(STORAGE_KEY_FEED_PORTION, value);
}

function loadHistory() {
    const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (saved) {
        try {
            const history = JSON.parse(saved);
            renderHistory(history);
        } catch (e) {
            renderHistory([]);
        }
    }
}

function saveHistory(history) {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
}

function getHistory() {
    const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            return [];
        }
    }
    return [];
}

function addHistoryRecord(feedPortion, bebicoPortion, pumpedMl) {
    const history = getHistory();
    const record = {
        timestamp: new Date().toISOString(),
        feedPortion,
        bebicoPortion,
        pumpedMl
    };
    history.unshift(record);

    if (history.length > MAX_HISTORY_RECORDS) {
        history.splice(MAX_HISTORY_RECORDS);
    }

    saveHistory(history);
    renderHistory(history);
}

function formatDate(isoString) {
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}.${month} ${hours}:${minutes}`;
}

function renderHistory(history) {
    const tbody = document.getElementById('historyBody');

    if (!history || history.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-gray-400 py-4">
                    Brak historii
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = history.map(record => `
        <tr class="border-b border-gray-100">
            <td class="py-2 px-1">${formatDate(record.timestamp)}</td>
            <td class="text-right py-2 px-1">${record.feedPortion}</td>
            <td class="text-right py-2 px-1">${record.bebicoPortion}</td>
            <td class="text-right py-2 px-1">${record.pumpedMl}</td>
        </tr>
    `).join('');
}

function setupEventListeners() {
    const form = document.getElementById('calculator-form');
    const feedPortionInput = document.getElementById('feedPortion');
    const pumpedMlInput = document.getElementById('pumpedMl');
    const clearFormBtn = document.getElementById('clearFormBtn');

    feedPortionInput.addEventListener('input', function() {
        validateFeedPortionField();
        validatePumpedMlField();
    });

    clearFormBtn.addEventListener('click', clearForm);

    pumpedMlInput.addEventListener('input', function() {
        validatePumpedMlField();
        updatePumpedSuccessMessage();
    });

    feedPortionInput.addEventListener('focus', clearZeroOnFocus);
    pumpedMlInput.addEventListener('focus', clearZeroOnFocus);

    form.addEventListener('submit', handleSubmit);
}

function clearZeroOnFocus(event) {
    if (event.target.value === '0') {
        event.target.value = '';
    }
}

function clearForm() {
    document.getElementById('feedPortion').value = '';
    document.getElementById('pumpedMl').value = '0';
    document.getElementById('result').classList.add('hidden');
    document.getElementById('resultNoFormula').classList.add('hidden');
    document.getElementById('feedPortionError').classList.add('hidden');
    document.getElementById('pumpedError').classList.add('hidden');
    document.getElementById('pumpedSuccess').classList.add('invisible');
    document.getElementById('feedPortion').classList.remove('border-red-500');
    document.getElementById('pumpedMl').classList.remove('border-red-500');
}

function validateFeedPortionField() {
    const input = document.getElementById('feedPortion');
    const error = document.getElementById('feedPortionError');
    const value = parseInt(input.value, 10);

    if (!validateFeedPortion(value)) {
        error.classList.remove('hidden');
        input.classList.add('border-red-500');
        return false;
    }

    error.classList.add('hidden');
    input.classList.remove('border-red-500');
    return true;
}

function validatePumpedMlField() {
    const feedInput = document.getElementById('feedPortion');
    const pumpedInput = document.getElementById('pumpedMl');
    const error = document.getElementById('pumpedError');
    const feedValue = parseInt(feedInput.value, 10);
    const pumpedValue = parseInt(pumpedInput.value, 10);

    if (!validatePumpedMl(pumpedValue, feedValue)) {
        error.classList.remove('hidden');
        pumpedInput.classList.add('border-red-500');
        return false;
    }

    error.classList.add('hidden');
    pumpedInput.classList.remove('border-red-500');
    return true;
}

function updatePumpedSuccessMessage() {
    const input = document.getElementById('pumpedMl');
    const success = document.getElementById('pumpedSuccess');
    const value = parseInt(input.value, 10);

    if (value > 0) {
        success.classList.remove('invisible');
    } else {
        success.classList.add('invisible');
    }
}

function handleSubmit(event) {
    event.preventDefault();

    const feedPortionValid = validateFeedPortionField();
    const pumpedMlValid = validatePumpedMlField();

    if (!feedPortionValid || !pumpedMlValid) {
        return;
    }

    const feedPortion = parseInt(document.getElementById('feedPortion').value, 10);
    const pumpedMl = parseInt(document.getElementById('pumpedMl').value, 10);

    saveFeedPortion(feedPortion);

    const result = calculate(feedPortion, pumpedMl);
    displayResult(result);
    addHistoryRecord(feedPortion, result.bebicoPortion, pumpedMl);
}

function displayResult(result) {
    const resultDiv = document.getElementById('result');
    const resultNoFormula = document.getElementById('resultNoFormula');

    if (result.bebicoPortion === 0) {
        resultDiv.classList.add('hidden');
        resultNoFormula.classList.remove('hidden');
        resultNoFormula.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
        document.getElementById('resultBebico').textContent = result.bebicoPortion;
        document.getElementById('resultWater').textContent = result.waterMl;
        document.getElementById('resultSpoons').textContent = result.spoonsFormatted;
        document.getElementById('resultPowder').textContent = result.powderGrams;

        resultNoFormula.classList.add('hidden');
        resultDiv.classList.remove('hidden');
        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}
