const WATER_RATIO = 0.9;
const POWDER_RATIO = 0.138;
const SPOON_GRAMS = 4.6;

const FRACTION_VALUES = [0, 0.25, 0.33, 0.5, 0.67, 0.75, 1];
const FRACTION_DISPLAY = {
    0: '',
    0.25: '1/4',
    0.33: '1/3',
    0.5: '1/2',
    0.67: '2/3',
    0.75: '3/4',
    1: ''
};

function calculateBebicoPortion(feedPortion, pumpedMl) {
    return feedPortion - pumpedMl;
}

function calculatePowderGrams(bebicoPortion) {
    return Math.round(POWDER_RATIO * bebicoPortion * 100) / 100;
}

function calculateSpoonsExact(powderGrams) {
    return Math.round((powderGrams / SPOON_GRAMS) * 100) / 100;
}

function roundToNearestFraction(value) {
    const integerPart = Math.floor(value);
    const fractionalPart = value - integerPart;

    let bestFraction = 0;
    let minDiff = fractionalPart;

    for (const fraction of FRACTION_VALUES) {
        const diff = Math.abs(fractionalPart - fraction);
        const ROUND_DOWN_BIAS = 0.04;
        const adjustedDiff = fraction < fractionalPart ? diff : diff + ROUND_DOWN_BIAS;

        if (adjustedDiff < minDiff) {
            minDiff = adjustedDiff;
            bestFraction = fraction;
        }
    }

    if (bestFraction === 1) {
        return integerPart + 1;
    }

    return integerPart + bestFraction;
}

function formatSpoons(roundedValue) {
    const integerPart = Math.floor(roundedValue);
    const fractionalPart = Math.round((roundedValue - integerPart) * 100) / 100;

    const fractionKey = FRACTION_VALUES.find(f => Math.abs(f - fractionalPart) < 0.01) || 0;
    const fractionText = FRACTION_DISPLAY[fractionKey] || '';

    if (integerPart === 0 && fractionText) {
        return fractionText;
    }
    if (integerPart > 0 && fractionText) {
        return `${integerPart} i ${fractionText}`;
    }
    return `${integerPart}`;
}

function calculateWaterMl(bebicoPortion) {
    return Math.floor(WATER_RATIO * bebicoPortion);
}

function validateFeedPortion(value) {
    const num = parseInt(value, 10);
    return !isNaN(num) && num >= 1 && num <= 200;
}

function validatePumpedMl(value, feedPortion) {
    const num = parseInt(value, 10);
    return !isNaN(num) && num >= 0 && num <= feedPortion;
}

function calculate(feedPortion, pumpedMl) {
    const bebicoPortion = calculateBebicoPortion(feedPortion, pumpedMl);
    const powderGrams = calculatePowderGrams(bebicoPortion);
    const spoonsExact = calculateSpoonsExact(powderGrams);
    const spoonsRounded = roundToNearestFraction(spoonsExact);
    const spoonsFormatted = formatSpoons(spoonsRounded);
    const waterMl = calculateWaterMl(bebicoPortion);

    return {
        bebicoPortion,
        powderGrams,
        spoonsExact,
        spoonsRounded,
        spoonsFormatted,
        waterMl
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        WATER_RATIO,
        POWDER_RATIO,
        SPOON_GRAMS,
        calculateBebicoPortion,
        calculatePowderGrams,
        calculateSpoonsExact,
        roundToNearestFraction,
        formatSpoons,
        calculateWaterMl,
        validateFeedPortion,
        validatePumpedMl,
        calculate
    };
}
