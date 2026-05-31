import { useActor } from "@caffeineai/core-infrastructure";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import type {
  Account,
  Category,
  NFTMetadata,
  TransferArg,
  Value,
} from "../backend";
import { createActor } from "../backend";

// ─── Type helpers ──────────────────────────────────────────────

export interface ParsedNFTMetadata {
  name: string;
  description: string;
  imageUrl: string;
  attributes: Array<[string, string]>;
  categories: bigint[];
  tokenId?: bigint;
}

export function parseNFTMetadata(
  metadata: Array<[string, Value]>,
  tokenId?: bigint,
): ParsedNFTMetadata {
  const get = (key: string): string => {
    const entry = metadata.find(([k]) => k === key);
    if (!entry) return "";
    const val = entry[1];
    if (val.__kind__ === "Text") return val.Text;
    if (val.__kind__ === "Nat") return val.Nat.toString();
    if (val.__kind__ === "Int") return val.Int.toString();
    return "";
  };

  const rawAttrs = metadata.find(([k]) => k === "attributes")?.[1];
  const attributes: Array<[string, string]> = [];
  if (rawAttrs && rawAttrs.__kind__ === "Array") {
    for (const item of rawAttrs.Array) {
      if (item.__kind__ === "Map") {
        const traitType = item.Map.find(([k]) => k === "trait_type")?.[1];
        const traitValue = item.Map.find(([k]) => k === "value")?.[1];
        const t = traitType?.__kind__ === "Text" ? traitType.Text : "";
        const v = traitValue?.__kind__ === "Text" ? traitValue.Text : "";
        if (t) attributes.push([t, v]);
      }
    }
  }

  // Parse categories field: stored as Array of Nat values
  const rawCats = metadata.find(([k]) => k === "categories")?.[1];
  const categories: bigint[] = [];
  if (rawCats && rawCats.__kind__ === "Array") {
    for (const item of rawCats.Array) {
      if (item.__kind__ === "Nat") categories.push(item.Nat);
    }
  }

  return {
    name: get("name") || `Token #${tokenId ?? "?"}`,
    description: get("description"),
    imageUrl: get("icrc7:image") || get("imageUrl") || get("image") || "",
    attributes,
    categories,
    tokenId,
  };
}

// ─── Admin principals ──────────────────────────────────────────

const ADMIN_PRINCIPALS = new Set([
  "uorkh-nazas-r5n3p-kj44w-gwm4i-liaj3-jqjll-ws44w-7dlve-3mshw-sae",
  "kcznz-vfjcj-xmtzc-aw23m-th6f7-43fd3-ytu3i-ot3ig-nuwnj-oba6h-fqe",
  "d5t6k-adjdl-ak3tk-xi2mp-lpwl2-wx2mt-35n2k-xy7nd-l5kbv-cyb6v-mqe",
  "3v75a-wjltj-sunb6-sasdr-dqqeh-ckksg-tchoh-dhopt-ufuqd-fiezq-kqe",
  "22kws-4bakc-bygdt-7v6cz-zd6xa-asw3m-bzgau-fxyln-7hljo-vlcp3-kqe",
]);

// ─── Admin check ───────────────────────────────────────────────

export function useIsAdmin() {
  const { identity, loginStatus } = useInternetIdentity();
  const lastKnownAdmin = useRef<boolean | null>(null);
  const hasInitialized = useRef<boolean>(false);

  if (loginStatus !== "initializing" && loginStatus !== "logging-in") {
    hasInitialized.current = true;
  }

  const principalStr = identity?.getPrincipal().toString() ?? null;
  const isRealIdentity = !!principalStr && principalStr !== "2vxsx-fae";

  if (isRealIdentity) {
    lastKnownAdmin.current = ADMIN_PRINCIPALS.has(principalStr);
    return { data: lastKnownAdmin.current, isLoading: false };
  }

  if (lastKnownAdmin.current === true) {
    return { data: true, isLoading: false };
  }

  const isStillLoading =
    loginStatus === "initializing" ||
    loginStatus === "logging-in" ||
    !hasInitialized.current;

  return { data: false, isLoading: isStillLoading };
}

// ─── Collection metadata ───────────────────────────────────────

export function useCollectionMetadata() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Array<[string, Value]>>({
    queryKey: ["collection-metadata"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.icrc7_collection_metadata();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTotalSupply() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<bigint>({
    queryKey: ["total-supply"],
    queryFn: async () => {
      if (!actor) return 0n;
      return actor.icrc7_total_supply();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── All NFTs ──────────────────────────────────────────────────

export interface NFTItem {
  tokenId: bigint;
  metadata: ParsedNFTMetadata;
}

export function useAllNFTs() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<NFTItem[]>({
    queryKey: ["nfts"],
    queryFn: async () => {
      if (!actor) return [];
      const tokenIds = await actor.icrc7_tokens(null, null);
      if (tokenIds.length === 0) return [];
      const metadataList = await actor.icrc7_token_metadata(tokenIds);
      return tokenIds
        .map((tokenId, i) => {
          const raw = metadataList[i];
          if (!raw) return null;
          return {
            tokenId,
            metadata: parseNFTMetadata(raw, tokenId),
          };
        })
        .filter((x): x is NFTItem => x !== null);
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Single NFT ────────────────────────────────────────────────

export function useNFT(tokenId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ParsedNFTMetadata | null>({
    queryKey: ["nft", tokenId?.toString()],
    queryFn: async () => {
      if (!actor || tokenId === null) return null;
      const metadataList = await actor.icrc7_token_metadata([tokenId]);
      const raw = metadataList[0];
      if (!raw) return null;
      return parseNFTMetadata(raw, tokenId);
    },
    enabled: !!actor && !isFetching && tokenId !== null,
  });
}

export function useNFTOwner(tokenId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Account | null>({
    queryKey: ["nft-owner", tokenId?.toString()],
    queryFn: async () => {
      if (!actor || tokenId === null) return null;
      const owners = await actor.icrc7_owner_of([tokenId]);
      return owners[0] ?? null;
    },
    enabled: !!actor && !isFetching && tokenId !== null,
  });
}

// ─── Balance & tokens of ──────────────────────────────────────

export function useBalance(account: Account | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<bigint>({
    queryKey: ["balance", account?.owner.toString()],
    queryFn: async () => {
      if (!actor || !account) return 0n;
      const balances = await actor.icrc7_balance_of([account]);
      return balances[0] ?? 0n;
    },
    enabled: !!actor && !isFetching && account !== null,
  });
}

export function useTokensOf(account: Account | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<bigint[]>({
    queryKey: ["tokens-of", account?.owner.toString()],
    queryFn: async () => {
      if (!actor || !account) return [];
      return actor.icrc7_tokens_of(account, null, null);
    },
    enabled: !!actor && !isFetching && account !== null,
  });
}

// ─── Categories ────────────────────────────────────────────────

export function useGetCategories() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCategories();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

/** @alias useGetCategories */
export const useCategories = useGetCategories;

export function useNFTsByCategory(categoryId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<bigint[]>({
    queryKey: ["nfts-by-category", categoryId?.toString()],
    queryFn: async () => {
      if (!actor || categoryId === null) return [];
      return actor.getNFTsByCategory(categoryId);
    },
    enabled: !!actor && !isFetching && categoryId !== null,
  });
}

export function useAssignCategories() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      tokenId,
      categoryIds,
    }: {
      tokenId: bigint;
      categoryIds: bigint[];
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.assignCategories(tokenId, categoryIds);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["nfts"] });
      void qc.invalidateQueries({ queryKey: ["nfts-by-category"] });
    },
  });
}

export function useAddCategory() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
    }: {
      name: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.addCategory(name, description);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useUpdateCategory() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      newName,
      newDescription,
    }: {
      id: bigint;
      newName: string;
      newDescription: string;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updateCategory(id, newName, newDescription);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useDeleteCategory() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteCategory(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["categories"] });
      void qc.invalidateQueries({ queryKey: ["nfts-by-category"] });
    },
  });
}

export function useUpdateCategoryOrder() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (orderedIds: bigint[]) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updateCategoryOrder(orderedIds);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

// ─── Image upload ──────────────────────────────────────────────

/** Compress a File via canvas to keep base64 output under ~3 MB.
 *  Resizes to max 1500 px on either axis (preserving ratio) then
 *  re-encodes as JPEG @ 0.85 quality.  GIF/WebP are also accepted –
 *  they are re-encoded as JPEG after drawing onto the canvas. */
async function compressImage(
  file: File,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const MAX_DIMENSION = 1500;
  const JPEG_QUALITY = 0.85;
  // ~3 MB ceiling for the base64 string (raw bytes ≈ 3/4 of base64 length)
  const MAX_BASE64_BYTES = 3 * 1024 * 1024;

  if (onProgress) onProgress(10);

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error("Bild konnte nicht geladen werden"));
      image.src = objectUrl;
    });

    if (onProgress) onProgress(40);

    let { width, height } = img;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      if (width >= height) {
        height = Math.round((height * MAX_DIMENSION) / width);
        width = MAX_DIMENSION;
      } else {
        width = Math.round((width * MAX_DIMENSION) / height);
        height = MAX_DIMENSION;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas-Kontext nicht verfügbar");
    ctx.drawImage(img, 0, 0, width, height);

    if (onProgress) onProgress(70);

    // Try at decreasing quality until under limit
    let quality = JPEG_QUALITY;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    while (dataUrl.length > MAX_BASE64_BYTES && quality > 0.3) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }

    if (onProgress) onProgress(100);
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** Convert a File to a compressed base64 data URL for storage in NFT metadata.
 *  Images are resized to max 1500 px and re-encoded as JPEG @ 0.85 quality
 *  so the final payload stays under the 4 MB canister limit. */
export function useUploadImage() {
  return useMutation({
    mutationFn: async ({
      file,
      onProgress,
    }: {
      file: File;
      onProgress?: (pct: number) => void;
    }): Promise<string> => {
      return compressImage(file, onProgress);
    },
  });
}

// ─── Mint ──────────────────────────────────────────────────────

export function useMintNFT() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      to,
      metadata,
    }: {
      to: Account;
      metadata: NFTMetadata;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.mint(to, metadata);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["nfts"] });
      void qc.invalidateQueries({ queryKey: ["total-supply"] });
    },
  });
}

// ─── Transfer ─────────────────────────────────────────────────

export function useTransferNFT() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: TransferArg[]) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.icrc7_transfer(args);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["nfts"] });
      void qc.invalidateQueries({ queryKey: ["nft-owner"] });
      void qc.invalidateQueries({ queryKey: ["tokens-of"] });
    },
  });
}

// ─── Newsletter / Subscribers ──────────────────────────────────

export function useSubscribeEmail() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (email: string) => {
      if (!actor)
        throw new Error("Verbindung wird aufgebaut, bitte kurz warten");
      return actor.subscribeEmail(email);
    },
  });
}

export function useGetSubscribers() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<string[]>({
    queryKey: ["subscribers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSubscribers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDeleteSubscriber() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (email: string) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteSubscriber(email);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["subscribers"] });
    },
  });
}

// ─── Clear all NFTs (admin) ────────────────────────────────────

export function useClearAllNFTs() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not authenticated");
      // clearAllNFTs is defined in backend but not yet in generated bindings
      const a = actor as unknown as {
        clearAllNFTs: () => Promise<
          { __kind__: "Ok"; Ok: string } | { __kind__: "Err"; Err: string }
        >;
      };
      return a.clearAllNFTs();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["nfts"] });
      void qc.invalidateQueries({ queryKey: ["total-supply"] });
      void qc.invalidateQueries({ queryKey: ["nfts-by-category"] });
    },
  });
}
