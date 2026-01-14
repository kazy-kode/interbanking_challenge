export enum CompanyFilter {
    ADHERED_LAST_MONTH = 'adhered-last-month',
    WITH_TRANSFERS_LAST_MONTH = 'with-transfers-last-month',
}

export class GetCompaniesQuery {
    constructor(
        public readonly filter?: CompanyFilter,
    ) { }
}
