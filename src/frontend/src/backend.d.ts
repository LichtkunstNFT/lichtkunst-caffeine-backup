import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Account {
    owner: Principal;
    subaccount?: Uint8Array;
}
export interface TransferArg {
    to: Account;
    token_id: bigint;
    memo?: Uint8Array;
    from_subaccount?: Uint8Array;
    created_at_time?: bigint;
}
export type TransferResult = {
    __kind__: "Ok";
    Ok: bigint;
} | {
    __kind__: "Err";
    Err: TransferError;
};
export interface NFTMetadata {
    categories: Array<bigint>;
    name: string;
    description: string;
    imageUrl: string;
    attributes: Array<[string, string]>;
}
export type Value = {
    __kind__: "Int";
    Int: bigint;
} | {
    __kind__: "Map";
    Map: Array<[string, Value]>;
} | {
    __kind__: "Nat";
    Nat: bigint;
} | {
    __kind__: "Blob";
    Blob: Uint8Array;
} | {
    __kind__: "Bool";
    Bool: boolean;
} | {
    __kind__: "Text";
    Text: string;
} | {
    __kind__: "Array";
    Array: Array<Value>;
};
export type TransferError = {
    __kind__: "GenericError";
    GenericError: {
        message: string;
        error_code: bigint;
    };
} | {
    __kind__: "Duplicate";
    Duplicate: {
        duplicate_of: bigint;
    };
} | {
    __kind__: "NonExistingTokenId";
    NonExistingTokenId: null;
} | {
    __kind__: "Unauthorized";
    Unauthorized: null;
} | {
    __kind__: "CreatedInFuture";
    CreatedInFuture: {
        ledger_time: bigint;
    };
} | {
    __kind__: "InvalidRecipient";
    InvalidRecipient: null;
} | {
    __kind__: "TooOld";
    TooOld: null;
};
export interface Category {
    id: bigint;
    order: bigint;
    name: string;
    description: string;
}
export interface backendInterface {
    addCategory(name: string, description: string): Promise<bigint>;
    assignCategories(tokenId: bigint, categoryIds: Array<bigint>): Promise<boolean>;
    clearAllNFTs(): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteCategory(id: bigint): Promise<boolean>;
    deleteSubscriber(email: string): Promise<void>;
    getCategories(): Promise<Array<Category>>;
    getNFTsByCategory(categoryId: bigint): Promise<Array<bigint>>;
    getSubscribers(): Promise<Array<string>>;
    icrc7_balance_of(accounts: Array<Account>): Promise<Array<bigint>>;
    icrc7_collection_metadata(): Promise<Array<[string, Value]>>;
    icrc7_name(): Promise<string>;
    icrc7_owner_of(tokenIds: Array<bigint>): Promise<Array<Account | null>>;
    icrc7_symbol(): Promise<string>;
    icrc7_token_metadata(tokenIds: Array<bigint>): Promise<Array<Array<[string, Value]> | null>>;
    icrc7_tokens(prev: bigint | null, take: bigint | null): Promise<Array<bigint>>;
    icrc7_tokens_of(account: Account, prev: bigint | null, take: bigint | null): Promise<Array<bigint>>;
    icrc7_total_supply(): Promise<bigint>;
    icrc7_transfer(args: Array<TransferArg>): Promise<Array<TransferResult | null>>;
    isAdmin(): Promise<boolean>;
    mint(to: Account, metadata: NFTMetadata): Promise<bigint>;
    subscribeEmail(email: string): Promise<string>;
    updateCategory(id: bigint, newName: string, newDescription: string): Promise<boolean>;
    updateCategoryOrder(orderedIds: Array<bigint>): Promise<boolean>;
}
