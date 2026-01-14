import { Cuit, InvalidCuitError } from './cuit.vo';
import { VALID_CUITS, INVALID_CUITS } from '../../../test/fixtures/test.fixtures';

describe('Cuit Value Object', () => {
    describe('create', () => {
        it('should create a valid CUIT without dashes', () => {
            const cuit = Cuit.create(VALID_CUITS.PYME_1);
            expect(cuit.getValue()).toBe(VALID_CUITS.PYME_1);
        });

        it('should create a valid CUIT with dashes', () => {
            const cuit = Cuit.create(VALID_CUITS.PYME_1_WITH_DASHES);
            expect(cuit.getValue()).toBe(VALID_CUITS.PYME_1);
        });

        it('should throw error for CUIT with less than 11 digits', () => {
            expect(() => Cuit.create(INVALID_CUITS.TOO_SHORT)).toThrow(InvalidCuitError);
            expect(() => Cuit.create(INVALID_CUITS.TOO_SHORT)).toThrow('CUIT must be exactly 11 digits');
        });

        it('should throw error for CUIT with more than 11 digits', () => {
            expect(() => Cuit.create(INVALID_CUITS.TOO_LONG)).toThrow(InvalidCuitError);
        });

        it('should throw error for CUIT with invalid characters', () => {
            expect(() => Cuit.create(INVALID_CUITS.WITH_LETTERS)).toThrow(InvalidCuitError);
        });

        it('should throw error for CUIT with invalid checksum', () => {
            expect(() => Cuit.create(INVALID_CUITS.BAD_CHECKSUM)).toThrow(InvalidCuitError);
            expect(() => Cuit.create(INVALID_CUITS.BAD_CHECKSUM)).toThrow('Invalid CUIT checksum');
        });
    });

    describe('isValid', () => {
        it('should return true for valid CUIT', () => {
            expect(Cuit.isValid(VALID_CUITS.PYME_1)).toBe(true);
            expect(Cuit.isValid(VALID_CUITS.PYME_2)).toBe(true);
            expect(Cuit.isValid(VALID_CUITS.CORPORATE_1)).toBe(true);
        });

        it('should return false for invalid CUIT', () => {
            expect(Cuit.isValid(INVALID_CUITS.BAD_CHECKSUM)).toBe(false);
            expect(Cuit.isValid(INVALID_CUITS.TOO_SHORT)).toBe(false);
            expect(Cuit.isValid(INVALID_CUITS.WITH_LETTERS)).toBe(false);
        });
    });

    describe('getFormatted', () => {
        it('should return formatted CUIT with dashes', () => {
            const cuit = Cuit.create(VALID_CUITS.PYME_1);
            expect(cuit.getFormatted()).toBe('20-30405060-9');
        });
    });

    describe('equals', () => {
        it('should return true for equal CUITs', () => {
            const cuit1 = Cuit.create(VALID_CUITS.PYME_1);
            const cuit2 = Cuit.create(VALID_CUITS.PYME_1_WITH_DASHES);
            expect(cuit1.equals(cuit2)).toBe(true);
        });

        it('should return false for different CUITs', () => {
            const cuit1 = Cuit.create(VALID_CUITS.PYME_1);
            const cuit2 = Cuit.create(VALID_CUITS.PYME_2);
            expect(cuit1.equals(cuit2)).toBe(false);
        });
    });
});
