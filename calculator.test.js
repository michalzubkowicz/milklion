const assert = require('assert');
const {
    calculateBebicoPortion,
    calculatePowderGrams,
    calculateSpoonsExact,
    roundToNearestFraction,
    formatSpoons,
    calculateWaterMl,
    validateFeedPortion,
    validatePumpedMl,
    calculate
} = require('./calculator.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        console.log(`✓ ${name}`);
        passed++;
    } catch (error) {
        console.log(`✗ ${name}`);
        console.log(`  ${error.message}`);
        failed++;
    }
}

function assertEqual(actual, expected, message = '') {
    if (actual !== expected) {
        throw new Error(`Expected ${expected}, got ${actual}. ${message}`);
    }
}

function assertClose(actual, expected, tolerance = 0.01) {
    if (Math.abs(actual - expected) > tolerance) {
        throw new Error(`Expected ${expected} (±${tolerance}), got ${actual}`);
    }
}

console.log('\n=== calculateBebicoPortion ===');

test('100ml feed, 0ml pumped = 100ml bebico', () => {
    assertEqual(calculateBebicoPortion(100, 0), 100);
});

test('70ml feed, 20ml pumped = 50ml bebico', () => {
    assertEqual(calculateBebicoPortion(70, 20), 50);
});

test('70ml feed, 0ml pumped = 70ml bebico', () => {
    assertEqual(calculateBebicoPortion(70, 0), 70);
});

test('30ml feed, 10ml pumped = 20ml bebico', () => {
    assertEqual(calculateBebicoPortion(30, 10), 20);
});

test('90ml feed, 30ml pumped = 60ml bebico', () => {
    assertEqual(calculateBebicoPortion(90, 30), 60);
});

console.log('\n=== calculatePowderGrams ===');

test('100ml bebico = 13.8g powder', () => {
    assertEqual(calculatePowderGrams(100), 13.8);
});

test('50ml bebico = 6.9g powder', () => {
    assertEqual(calculatePowderGrams(50), 6.9);
});

test('70ml bebico = 9.66g powder', () => {
    assertEqual(calculatePowderGrams(70), 9.66);
});

test('20ml bebico = 2.76g powder', () => {
    assertEqual(calculatePowderGrams(20), 2.76);
});

test('60ml bebico = 8.28g powder', () => {
    assertEqual(calculatePowderGrams(60), 8.28);
});

console.log('\n=== calculateSpoonsExact ===');

test('13.8g = 3.0 spoons', () => {
    assertEqual(calculateSpoonsExact(13.8), 3);
});

test('6.9g = 1.5 spoons', () => {
    assertEqual(calculateSpoonsExact(6.9), 1.5);
});

test('9.66g = 2.1 spoons', () => {
    assertClose(calculateSpoonsExact(9.66), 2.1);
});

test('2.76g = 0.6 spoons', () => {
    assertEqual(calculateSpoonsExact(2.76), 0.6);
});

test('8.28g = 1.8 spoons', () => {
    assertEqual(calculateSpoonsExact(8.28), 1.8);
});

console.log('\n=== roundToNearestFraction ===');

test('3.0 rounds to 3', () => {
    assertEqual(roundToNearestFraction(3.0), 3);
});

test('1.5 rounds to 1.5', () => {
    assertEqual(roundToNearestFraction(1.5), 1.5);
});

test('2.1 rounds to 2 (nearest to 0)', () => {
    assertEqual(roundToNearestFraction(2.1), 2);
});

test('0.6 rounds to 0.5', () => {
    assertEqual(roundToNearestFraction(0.6), 0.5);
});

test('1.8 rounds to 1.75', () => {
    assertEqual(roundToNearestFraction(1.8), 1.75);
});

test('0.12 rounds to 0 (nearest)', () => {
    assertEqual(roundToNearestFraction(0.12), 0);
});

test('0.29 rounds to 0.25', () => {
    assertEqual(roundToNearestFraction(0.29), 0.25);
});

test('0.4 rounds to 0.33', () => {
    assertEqual(roundToNearestFraction(0.4), 0.33);
});

test('0.58 rounds to 0.5', () => {
    assertEqual(roundToNearestFraction(0.58), 0.5);
});

test('0.7 rounds to 0.67', () => {
    assertEqual(roundToNearestFraction(0.7), 0.67);
});

test('0.9 rounds to 1 (becomes next integer)', () => {
    assertEqual(roundToNearestFraction(0.9), 1);
});

test('2.9 rounds to 3', () => {
    assertEqual(roundToNearestFraction(2.9), 3);
});

console.log('\n=== formatSpoons ===');

test('3 formats as "3"', () => {
    assertEqual(formatSpoons(3), '3');
});

test('1.5 formats as "1 i 1/2"', () => {
    assertEqual(formatSpoons(1.5), '1 i 1/2');
});

test('2 formats as "2"', () => {
    assertEqual(formatSpoons(2), '2');
});

test('0.5 formats as "1/2"', () => {
    assertEqual(formatSpoons(0.5), '1/2');
});

test('1.75 formats as "1 i 3/4"', () => {
    assertEqual(formatSpoons(1.75), '1 i 3/4');
});

test('0.25 formats as "1/4"', () => {
    assertEqual(formatSpoons(0.25), '1/4');
});

test('0.33 formats as "1/3"', () => {
    assertEqual(formatSpoons(0.33), '1/3');
});

test('2.67 formats as "2 i 2/3"', () => {
    assertEqual(formatSpoons(2.67), '2 i 2/3');
});

test('0 formats as "0"', () => {
    assertEqual(formatSpoons(0), '0');
});

console.log('\n=== calculateWaterMl ===');

test('100ml bebico = 90ml water', () => {
    assertEqual(calculateWaterMl(100), 90);
});

test('50ml bebico = 45ml water', () => {
    assertEqual(calculateWaterMl(50), 45);
});

test('70ml bebico = 63ml water', () => {
    assertEqual(calculateWaterMl(70), 63);
});

test('20ml bebico = 18ml water', () => {
    assertEqual(calculateWaterMl(20), 18);
});

test('60ml bebico = 54ml water', () => {
    assertEqual(calculateWaterMl(60), 54);
});

console.log('\n=== validateFeedPortion ===');

test('1 is valid', () => {
    assertEqual(validateFeedPortion(1), true);
});

test('200 is valid', () => {
    assertEqual(validateFeedPortion(200), true);
});

test('70 is valid', () => {
    assertEqual(validateFeedPortion(70), true);
});

test('0 is invalid', () => {
    assertEqual(validateFeedPortion(0), false);
});

test('201 is invalid', () => {
    assertEqual(validateFeedPortion(201), false);
});

test('-1 is invalid', () => {
    assertEqual(validateFeedPortion(-1), false);
});

test('NaN is invalid', () => {
    assertEqual(validateFeedPortion('abc'), false);
});

console.log('\n=== validatePumpedMl ===');

test('0 pumped with 70 feed is valid', () => {
    assertEqual(validatePumpedMl(0, 70), true);
});

test('20 pumped with 70 feed is valid', () => {
    assertEqual(validatePumpedMl(20, 70), true);
});

test('70 pumped with 70 feed is valid', () => {
    assertEqual(validatePumpedMl(70, 70), true);
});

test('71 pumped with 70 feed is invalid', () => {
    assertEqual(validatePumpedMl(71, 70), false);
});

test('-1 pumped is invalid', () => {
    assertEqual(validatePumpedMl(-1, 70), false);
});

console.log('\n=== Full calculation integration tests (from examples) ===');

test('Example 1: 100ml feed, 0ml pumped', () => {
    const result = calculate(100, 0);
    assertEqual(result.bebicoPortion, 100);
    assertEqual(result.waterMl, 90);
    assertEqual(result.powderGrams, 13.8);
    assertEqual(result.spoonsExact, 3);
    assertEqual(result.spoonsRounded, 3);
    assertEqual(result.spoonsFormatted, '3');
});

test('Example 2: 70ml feed, 20ml pumped', () => {
    const result = calculate(70, 20);
    assertEqual(result.bebicoPortion, 50);
    assertEqual(result.waterMl, 45);
    assertEqual(result.powderGrams, 6.9);
    assertEqual(result.spoonsExact, 1.5);
    assertEqual(result.spoonsRounded, 1.5);
    assertEqual(result.spoonsFormatted, '1 i 1/2');
});

test('Example 3: 70ml feed, 0ml pumped', () => {
    const result = calculate(70, 0);
    assertEqual(result.bebicoPortion, 70);
    assertEqual(result.waterMl, 63);
    assertEqual(result.powderGrams, 9.66);
    assertClose(result.spoonsExact, 2.1);
    assertEqual(result.spoonsRounded, 2);
    assertEqual(result.spoonsFormatted, '2');
});

test('Example 4: 30ml feed, 10ml pumped', () => {
    const result = calculate(30, 10);
    assertEqual(result.bebicoPortion, 20);
    assertEqual(result.waterMl, 18);
    assertEqual(result.powderGrams, 2.76);
    assertEqual(result.spoonsExact, 0.6);
    assertEqual(result.spoonsRounded, 0.5);
    assertEqual(result.spoonsFormatted, '1/2');
});

test('Example 5: 90ml feed, 30ml pumped', () => {
    const result = calculate(90, 30);
    assertEqual(result.bebicoPortion, 60);
    assertEqual(result.waterMl, 54);
    assertEqual(result.powderGrams, 8.28);
    assertEqual(result.spoonsExact, 1.8);
    assertEqual(result.spoonsRounded, 1.75);
    assertEqual(result.spoonsFormatted, '1 i 3/4');
});

console.log('\n========================================');
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log('========================================\n');

process.exit(failed > 0 ? 1 : 0);
