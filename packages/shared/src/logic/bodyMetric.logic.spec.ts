import { describe, test, expect } from 'vitest'
import { BodyMetricLogic } from './bodyMetric.logic.js'

describe('Body Metric Logic tests', () => {
	describe('BMI tests', () => {
		test('Should calculate BMI correctly', () => {
			const result = BodyMetricLogic.calculateBMI(70, 1.75)
			expect(result).toBe(22.9)
		})
		test('Should not divide by zero', () => {
			const result = BodyMetricLogic.calculateBMI(70, 0)
			expect(result).toBe(0)
		})
		test('Should not multiply by zero', () => {
			const result = BodyMetricLogic.calculateBMI(0, 1.75)
			expect(result).toBe(0)
		})
	})
	describe('BMR tests', () => {
		test('Should calculate Male BMR correctly', () => {
			const result = BodyMetricLogic.calculateBMR('MALE', 70, 175, 25)
			expect(result).toBe(1674)
		})
		test('Should calculate Female BMR correctly', () => {
			const result = BodyMetricLogic.calculateBMR('FEMALE', 70, 175, 25)
			expect(result).toBe(1508)
		})
		test('Should not divide by zero or negative weight', () => {
			const result = BodyMetricLogic.calculateBMR('MALE', 70, 0, 25)
			expect(result).toBe(0)
		})
		test('Should not multiply by zero or negative height', () => {
			const result = BodyMetricLogic.calculateBMR('MALE', 0, 175, 25)
			expect(result).toBe(0)
		})
		test('Should not multiply by zero or negative age', () => {
			const result = BodyMetricLogic.calculateBMR('MALE', 70, 175, 0)
			expect(result).toBe(0)
		})
		test('Should calculate OTHER BMR using average offset', () => {
			const result = BodyMetricLogic.calculateBMR('OTHER', 70, 175, 25)
			expect(result).toBe(1591)
		})
		test('Should return 0 for invalid gender', () => {
			const result = BodyMetricLogic.calculateBMR('INVALID' as any, 70, 175, 25)
			expect(result).toBe(0)
		})
	})
	describe('TDEE tests (FAO/WHO/UNU 2004 PAL midpoints)', () => {
		test('Should calculate TDEE correctly (level 0 - Sedentary/Light 1.55)', () => {
			// 1674 * 1.55 = 2594.7 -> 2595
			const result = BodyMetricLogic.calculateTDEE(1674, 0)
			expect(result).toBe(2595)
		})
		test('Should calculate TDEE correctly (level 1 - Active/Moderate 1.85)', () => {
			// 1674 * 1.85 = 3096.9 -> 3097
			const result = BodyMetricLogic.calculateTDEE(1674, 1)
			expect(result).toBe(3097)
		})
		test('Should calculate TDEE correctly (level 2 - Vigorous 2.20)', () => {
			// 1674 * 2.20 = 3682.8 -> 3683
			const result = BodyMetricLogic.calculateTDEE(1674, 2)
			expect(result).toBe(3683)
		})
		test('Should fallback to 1.55 (level 0) for out-of-range activity level', () => {
			const result = BodyMetricLogic.calculateTDEE(1674, 3)
			expect(result).toBe(2595)
		})
		test('Should fallback to 1.55 for negative activity level', () => {
			const result = BodyMetricLogic.calculateTDEE(1674, -1)
			expect(result).toBe(2595)
		})
		test('Should not calculate with negative BMR', () => {
			const result = BodyMetricLogic.calculateTDEE(-1674, 0)
			expect(result).toBe(0)
		})
	})
})
