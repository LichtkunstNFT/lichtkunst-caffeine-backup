import type { Principal } from "@icp-sdk/core/principal";
import type { Account, Category, backendInterface } from "../backend";

const MOCK_CATEGORIES: Category[] = [
  { id: BigInt(0), name: "Lichtkunstprojekte", description: "", order: BigInt(0) },
  { id: BigInt(1), name: "Tafelmalerei", description: "", order: BigInt(1) },
  { id: BigInt(2), name: "Grafische Werke", description: "", order: BigInt(2) },
  { id: BigInt(3), name: "Plastik", description: "", order: BigInt(3) },
  { id: BigInt(4), name: "Sky Art", description: "", order: BigInt(4) },
  { id: BigInt(5), name: "Land Art", description: "", order: BigInt(5) },
];

export const mockBackend: backendInterface = {
  addCategory: async (_name, _description) => BigInt(MOCK_CATEGORIES.length),

  assignCategories: async (_tokenId, _categoryIds) => true,

  deleteCategory: async (_id) => true,

  deleteSubscriber: async (_email: string) => undefined,

  getCategories: async () => MOCK_CATEGORIES,

  getNFTsByCategory: async (_categoryId) => [BigInt(0), BigInt(1)],

  getSubscribers: async () => ["visitor@example.com", "art@lover.net"],

  icrc7_balance_of: async (_accounts) => [BigInt(2)],

  icrc7_collection_metadata: async () => [
    ["icrc7:name", { __kind__: "Text", Text: "Lichtkunst - Istvan Seidel" }],
    ["icrc7:symbol", { __kind__: "Text", Text: "LICHT" }],
    [
      "icrc7:description",
      {
        __kind__: "Text",
        Text: "Unique NFTs from ephemeral light art phenomena by Istvan Seidel (Lichtkünstler). Each artwork captures a moment where light portrays itself.",
      },
    ],
    ["icrc7:total_supply", { __kind__: "Nat", Nat: BigInt(2) }],
  ],

  icrc7_name: async () => "Lichtkunst - Istvan Seidel",

  icrc7_owner_of: async (_tokenIds) => [
    {
      owner: {
        _isPrincipal: true,
        toText: () =>
          "uorkh-nazas-r5n3p-kj44w-gwm4i-liaj3-jqjll-ws44w-7dlve-3mshw-sae",
        toUint8Array: () => new Uint8Array(),
        compareTo: () => "eq" as const,
        isAnonymous: () => false,
      } as unknown as Principal,
    } satisfies Account,
  ],

  icrc7_symbol: async () => "LICHT",

  icrc7_token_metadata: async (_tokenIds) => [
    [
      ["icrc7:token_id", { __kind__: "Nat", Nat: BigInt(0) }],
      ["icrc7:name", { __kind__: "Text", Text: "Amber Trails #001" }],
      [
        "icrc7:description",
        {
          __kind__: "Text",
          Text: "Light trails captured in a long-exposure moment, where photons trace their own path through darkness.",
        },
      ],
      [
        "icrc7:image",
        {
          __kind__: "Text",
          Text: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600",
        },
      ],
      [
        "icrc7:attributes",
        {
          __kind__: "Array",
          Array: [
            {
              __kind__: "Map",
              Map: [
                ["trait_type", { __kind__: "Text", Text: "Medium" }],
                ["value", { __kind__: "Text", Text: "Long Exposure" }],
              ],
            },
          ],
        },
      ],
    ],
    [
      ["icrc7:token_id", { __kind__: "Nat", Nat: BigInt(1) }],
      ["icrc7:name", { __kind__: "Text", Text: "Geometry of Light #002" }],
      [
        "icrc7:description",
        {
          __kind__: "Text",
          Text: "Sacred geometry emerges from spiraling amber light — an eternal form captured in a single breath.",
        },
      ],
      [
        "icrc7:image",
        {
          __kind__: "Text",
          Text: "https://images.unsplash.com/photo-1518655048521-f130df041f66?w=600",
        },
      ],
      [
        "icrc7:attributes",
        {
          __kind__: "Array",
          Array: [
            {
              __kind__: "Map",
              Map: [
                ["trait_type", { __kind__: "Text", Text: "Medium" }],
                ["value", { __kind__: "Text", Text: "Light Painting" }],
              ],
            },
          ],
        },
      ],
    ],
  ],

  icrc7_tokens: async (_prev, _take) => [BigInt(0), BigInt(1)],

  icrc7_tokens_of: async (_account, _prev, _take) => [BigInt(0), BigInt(1)],

  icrc7_total_supply: async () => BigInt(2),

  icrc7_transfer: async (_args) => [{ __kind__: "Ok", Ok: BigInt(0) }],

  isAdmin: async () => false,

  mint: async (_to, _metadata) => BigInt(2),

  subscribeEmail: async (_email: string) => "subscribed",

  updateCategory: async (_id, _newName, _newDescription) => true,

  updateCategoryOrder: async (_orderedIds) => true,

  clearAllNFTs: async () => ({ __kind__: "ok" as const, ok: "All NFTs cleared" }),
};
