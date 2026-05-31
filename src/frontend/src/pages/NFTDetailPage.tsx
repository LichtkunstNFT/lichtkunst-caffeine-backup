import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Principal } from "@icp-sdk/core/principal";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  ExternalLink,
  Hash,
  Loader2,
  Send,
  Tag,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { TransferArg } from "../backend";
import {
  useCategories,
  useIsAdmin,
  useNFT,
  useNFTOwner,
  useTransferNFT,
} from "../hooks/useQueries";

/** Load the backend canister ID once from env.json (same source as the platform infra). */
let _cachedCanisterId: string | null = null;
async function loadBackendCanisterId(): Promise<string | null> {
  if (_cachedCanisterId) return _cachedCanisterId;
  try {
    const res = await fetch("/env.json");
    const json = (await res.json()) as { backend_canister_id?: string };
    const id = json.backend_canister_id;
    if (id && id !== "undefined") {
      _cachedCanisterId = id;
      return id;
    }
  } catch {
    // ignore — canister ID simply won't be shown
  }
  return null;
}

function truncatePrincipal(principal: string): string {
  if (principal.length <= 20) return principal;
  return `${principal.slice(0, 10)}...${principal.slice(-8)}`;
}

// Amber-toned palette cycling for category badges
const BADGE_COLORS = [
  "border-amber-500/50 text-amber-400 bg-amber-500/10",
  "border-cyan-500/50 text-cyan-400 bg-cyan-500/10",
  "border-violet-500/50 text-violet-400 bg-violet-500/10",
  "border-rose-500/50 text-rose-400 bg-rose-500/10",
  "border-emerald-500/50 text-emerald-400 bg-emerald-500/10",
  "border-orange-500/50 text-orange-400 bg-orange-500/10",
];

export function NFTDetailPage() {
  const { tokenId: tokenIdStr } = useParams({ from: "/nft/$tokenId" });
  const tokenId = BigInt(tokenIdStr);

  const { data: metadata, isLoading } = useNFT(tokenId);
  const { data: ownerAccount } = useNFTOwner(tokenId);
  const { data: isAdmin } = useIsAdmin();
  const { data: categories } = useCategories();
  const { identity } = useInternetIdentity();
  const transferMutation = useTransferNFT();
  const navigate = useNavigate();
  const [recipientInput, setRecipientInput] = useState("");
  const [backendCanisterId, setBackendCanisterId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    void loadBackendCanisterId().then(setBackendCanisterId);
  }, []);

  const handleTransfer = async () => {
    const toOwner = recipientInput.trim();
    if (!toOwner) return;
    try {
      let toPrincipal: Principal;
      try {
        toPrincipal = Principal.fromText(toOwner);
      } catch {
        toast.error("Ungültige Principal ID");
        return;
      }
      const args: TransferArg[] = [
        {
          token_id: tokenId,
          to: { owner: toPrincipal },
        },
      ];
      const fromPrincipal = identity?.getPrincipal();
      if (fromPrincipal) {
        args[0] = { ...args[0] };
      }
      await transferMutation.mutateAsync(args);
      toast.success("NFT erfolgreich übertragen!");
      setRecipientInput("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Fehler beim Übertragen: ${msg}`);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-12">
        <Skeleton className="h-4 w-24 bg-secondary mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <Skeleton className="aspect-square w-full bg-secondary rounded" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4 bg-secondary" />
            <Skeleton className="h-4 w-full bg-secondary" />
            <Skeleton className="h-4 w-2/3 bg-secondary" />
          </div>
        </div>
      </div>
    );
  }

  if (!metadata) {
    return (
      <div className="container mx-auto px-4 py-24 text-center text-muted-foreground">
        NFT not found.
      </div>
    );
  }

  const ownerStr = ownerAccount?.owner.toString() ?? null;

  // Resolve category names for assigned categories
  const assignedCategories = metadata.categories
    .map((catId) => {
      const cat = categories?.find((c) => c.id === catId);
      return cat ? { id: catId, name: cat.name } : null;
    })
    .filter((c): c is { id: bigint; name: string } => c !== null);

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-accent transition-colors mb-8"
        data-ocid="nav.gallery_link"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Gallery
      </Link>

      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        data-ocid="nft.detail_panel"
      >
        {/* Image */}
        <motion.div
          className="relative rounded overflow-hidden bg-muted/10 shadow-card glow-amber"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {metadata.imageUrl ? (
            <img
              src={metadata.imageUrl}
              alt={metadata.name}
              className="w-full h-auto object-contain max-h-[70vh]"
            />
          ) : (
            <div className="aspect-square w-full flex items-center justify-center bg-gradient-to-br from-muted/30 to-card">
              <span className="text-6xl opacity-10">✦</span>
            </div>
          )}
        </motion.div>

        {/* Details */}
        <motion.div
          className="flex flex-col gap-6 py-2"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <div>
            <h1 className="heading-display text-3xl sm:text-4xl text-foreground text-glow-amber mb-3 leading-tight">
              {metadata.name}
            </h1>
            <Badge
              variant="outline"
              className="border-accent/50 text-accent text-xs"
            >
              ICRC-7
            </Badge>
          </div>

          {metadata.description && (
            <p className="font-body text-muted-foreground text-sm sm:text-base leading-relaxed">
              {metadata.description}
            </p>
          )}

          {/* Category Badges */}
          {assignedCategories.length > 0 && (
            <div
              className="flex flex-wrap gap-2"
              data-ocid="nft.category_badges"
            >
              <Tag className="w-3.5 h-3.5 text-muted-foreground/50 shrink-0 mt-0.5" />
              {assignedCategories.map((cat, idx) => (
                <button
                  key={cat.id.toString()}
                  type="button"
                  onClick={() =>
                    void navigate({
                      to: "/",
                      search: { categories: cat.id.toString() },
                    })
                  }
                  data-ocid={`nft.category_badge.${cat.id}`}
                  className={[
                    "px-2.5 py-1 rounded-full text-xs font-medium border transition-all duration-200 hover:opacity-80 cursor-pointer",
                    BADGE_COLORS[idx % BADGE_COLORS.length],
                  ].join(" ")}
                  title={`Alle NFTs in "${cat.name}" anzeigen`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-3 pt-2 border-t border-border/40">
            <div className="flex items-center gap-3">
              <Hash className="w-4 h-4 text-accent shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  Token ID
                </p>
                <p className="text-sm text-foreground font-mono">
                  #{tokenIdStr}
                </p>
              </div>
            </div>

            {backendCanisterId && (
              <a
                href={`https://dashboard.internetcomputer.org/canister/${backendCanisterId}`}
                target="_blank"
                rel="noopener noreferrer"
                data-ocid="nft.blockchain_link"
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs text-muted-foreground border-border/50 hover:text-accent hover:border-accent/40 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Auf ICP Blockchain anzeigen
                </Button>
              </a>
            )}

            {ownerStr && (
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-accent shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    Owner
                  </p>
                  <p
                    className="text-xs font-mono text-foreground/80 break-all"
                    title={ownerStr}
                  >
                    {truncatePrincipal(ownerStr)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Attributes */}
          {metadata.attributes.length > 0 && (
            <div className="pt-2 border-t border-border/40">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
                Attributes
              </p>
              <div className="flex flex-wrap gap-2">
                {metadata.attributes.map(([k, v]) => (
                  <div
                    key={k}
                    className="bg-secondary/60 border border-border/40 rounded px-2.5 py-1.5"
                  >
                    <p className="text-[0.6rem] text-muted-foreground/60 uppercase tracking-wider">
                      {k}
                    </p>
                    <p className="text-xs text-foreground">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admin: NFT Transfer Section */}
          {isAdmin && (
            <div className="pt-4 border-t border-border/40 space-y-4">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-accent shrink-0" />
                <h3 className="text-sm font-medium text-foreground tracking-wide uppercase">
                  NFT übertragen
                </h3>
              </div>
              <div className="flex gap-2">
                <Input
                  value={recipientInput}
                  onChange={(e) => setRecipientInput(e.target.value)}
                  placeholder="Empfänger Principal ID"
                  className="text-sm font-mono flex-1"
                  data-ocid="nft.transfer_input"
                  disabled={transferMutation.isPending}
                />
                <Button
                  onClick={handleTransfer}
                  disabled={
                    !recipientInput.trim() || transferMutation.isPending
                  }
                  size="sm"
                  className="shrink-0"
                  data-ocid="nft.transfer_button"
                >
                  {transferMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span className="ml-1.5">Übertragen</span>
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
