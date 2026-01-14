/**
 * Shared seed data for the application.
 * This file provides valid CUITs (checked against official algorithm)
 * for seeding the database and for use in tests.
 * 
 * All CUITs here have been validated to pass the official Argentine checksum algorithm.
 */

// ============================================================
// Valid CUITs (all pass checksum validation)
// Prefixes: 20/23/24 = Male, 27 = Female, 30/33/34 = Corporate
// ============================================================

export const SEED_CUITS = {
    // PYME companies (prefix 20 = male individual)
    PYME_1: '20304050609',
    PYME_2: '20111111112',
    PYME_3: '20122222226',
    PYME_4: '20144444443',

    // Individual (prefix 27 = female individual)  
    INDIVIDUAL_1: '27100000003',
    INDIVIDUAL_2: '27111111117',
    INDIVIDUAL_3: '27122222220',
    INDIVIDUAL_4: '27133333334',

    // Corporate (prefix 30 = corporation)
    CORPORATE_1: '30100000004',
    CORPORATE_2: '30111111118',
    CORPORATE_3: '30122222221',
    CORPORATE_4: '30133333335',

    // Corporate (prefix 33 = corporation variant)
    CORPORATE_5: '33100000003',
    CORPORATE_6: '33111111117',
    CORPORATE_7: '33122222220',
    CORPORATE_8: '33133333334',
} as const;

// For convenience, also export formatted versions
export const SEED_CUITS_FORMATTED = {
    PYME_1: '20-30405060-9',
    PYME_2: '20-11111111-2',
} as const;

// ============================================================
// Invalid CUITs (for testing error cases)
// ============================================================

export const INVALID_CUITS = {
    BAD_CHECKSUM: '20123456789',     // Wrong checksum digit
    TOO_SHORT: '2012345',            // Less than 11 digits
    TOO_LONG: '201234567890123',     // More than 11 digits
    WITH_LETTERS: '20ABC456789',     // Contains non-numeric characters
    EMPTY: '',                        // Empty string
} as const;
