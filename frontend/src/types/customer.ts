export interface Address {
    id?: number;
    addressLine1: string;
    addressLine2: string;
    cityId: string | number;
    countryId: string | number;
    cityName?: string;
    countryName?: string;
}

export interface Customer {
    id?: number;
    name: string;
    dateOfBirth: string | Date | null;
    nicNumber: string;
    mobileNumbers: string[];
    addresses: Address[];
    familyMemberIds?: number[];
    familyMembers?: Customer[];
}

export interface BulkImportResult {
    totalRows: number;
    successCount: number;
    failedCount: number;
    errors: string[];
    logs: string[];
}

export interface Country {
    id: number;
    name: string;
    code: string;
}

export interface City {
    id: number;
    name: string;
    countryId: number;
}
export interface PagedResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    currentPage: number;
    pageSize: number;
}
