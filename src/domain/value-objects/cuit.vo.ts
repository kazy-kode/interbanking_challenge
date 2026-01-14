export class InvalidCuitError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'InvalidCuitError';
    }
}

/**
 * CUIT Value Object
 * Validates and normalizes Argentine CUIT (Clave Única de Identificación Tributaria)
 * Format: XX-XXXXXXXX-X (11 digits total)
 * https://es.wikipedia.org/wiki/Clave_%C3%9Anica_de_Identificaci%C3%B3n_Tributaria
 */
export class Cuit {
    private readonly value: string;

    private constructor(value: string) {
        this.value = value;
    }

    /**
     * Creates a CUIT value object with validation
     * @param input - CUIT string (with or without dashes)
     * @returns Cuit instance
     * @throws InvalidCuitError if validation fails
     */
    static create(input: string): Cuit {
        const normalized = Cuit.normalize(input);

        if (!Cuit.isValidFormat(normalized)) {
            throw new InvalidCuitError('CUIT must be exactly 11 digits');
        }

        if (!Cuit.isValidChecksum(normalized)) {
            throw new InvalidCuitError('Invalid CUIT checksum');
        }

        return new Cuit(normalized);
    }

    static isValid(input: string): boolean {
        try {
            Cuit.create(input);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Removes dashes and whitespace from CUIT
     */
    private static normalize(input: string): string {
        return input.replace(/[-\s]/g, '');
    }

    /**
     * Checks if CUIT has exactly 11 digits
     */
    private static isValidFormat(value: string): boolean {
        return /^\d{11}$/.test(value);
    }

    /**
     * Validates CUIT checksum using the official algorithm
     * The verification digit is calculated using weights: 5,4,3,2,7,6,5,4,3,2
     */
    private static isValidChecksum(value: string): boolean {
        const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
        const digits = value.split('').map(Number);

        let sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += digits[i] * weights[i];
        }

        const remainder = sum % 11;
        const expectedCheckDigit = remainder === 0 ? 0 : 11 - remainder;

        // If expected check digit is 10, CUIT is invalid
        if (expectedCheckDigit === 10) {
            return false;
        }

        return digits[10] === expectedCheckDigit;
    }

    /**
     * Returns the normalized CUIT value (11 digits, no dashes)
     */
    getValue(): string {
        return this.value;
    }

    /**
     * Returns formatted CUIT with dashes (XX-XXXXXXXX-X)
     */
    getFormatted(): string {
        return `${this.value.slice(0, 2)}-${this.value.slice(2, 10)}-${this.value.slice(10)}`;
    }

    toString(): string {
        return this.value;
    }

    equals(other: Cuit): boolean {
        return this.value === other.value;
    }
}
