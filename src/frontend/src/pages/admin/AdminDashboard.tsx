import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowRight, FolderOpen, Mail, Sparkles, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  useAllNFTs,
  useClearAllNFTs,
  useGetCategories,
  useGetSubscribers,
  useTotalSupply,
} from "../../hooks/useQueries";
import { AdminLayout } from "./AdminLayout";

export function AdminDashboard() {
  const { data: nfts, isLoading: nftsLoading } = useAllNFTs();
  const { data: totalSupply, isLoading: supplyLoading } = useTotalSupply();
  const { data: subscribers, isLoading: subscribersLoading } =
    useGetSubscribers();
  const { data: categories, isLoading: categoriesLoading } = useGetCategories();
  const clearAllNFTs = useClearAllNFTs();
  const [clearSuccess, setClearSuccess] = useState(false);

  const statLoading = nftsLoading || supplyLoading;

  function handleClearAllNFTs() {
    const confirmed = window.confirm(
      "Alle NFTs wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.",
    );
    if (!confirmed) return;
    clearAllNFTs.mutate(undefined, {
      onSuccess: () => {
        setClearSuccess(true);
        setTimeout(() => setClearSuccess(false), 4000);
      },
    });
  }

  return (
    <AdminLayout title="Admin" description="ICRC-7 NFT Gallery Management">
      {/* Stats */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="bg-card rounded p-6 shadow-card border border-border/40">
          <div className="flex items-center justify-between mb-4">
            <Sparkles className="w-5 h-5 text-accent" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">
              NFTs (Supply)
            </span>
          </div>
          {statLoading ? (
            <Skeleton className="h-10 w-16 bg-secondary" />
          ) : (
            <p className="heading-display text-5xl text-foreground text-glow-amber">
              {totalSupply?.toString() ?? nfts?.length ?? 0}
            </p>
          )}
        </div>

        <div className="bg-card rounded p-6 shadow-card border border-border/40">
          <div className="flex items-center justify-between mb-4">
            <FolderOpen className="w-5 h-5 text-accent/70" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">
              Kategorien
            </span>
          </div>
          {categoriesLoading ? (
            <Skeleton className="h-10 w-16 bg-secondary" />
          ) : (
            <p className="heading-display text-5xl text-foreground text-glow-amber">
              {categories?.length ?? 0}
            </p>
          )}
        </div>

        <div className="bg-card rounded p-6 shadow-card border border-border/40">
          <div className="flex items-center justify-between mb-4">
            <Mail className="w-5 h-5 text-accent" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">
              Abonnenten
            </span>
          </div>
          {subscribersLoading ? (
            <Skeleton className="h-10 w-16 bg-secondary" />
          ) : (
            <p className="heading-display text-5xl text-foreground text-glow-amber">
              {subscribers?.length ?? 0}
            </p>
          )}
        </div>
      </motion.div>

      {/* Quick actions */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4 }}
      >
        <Button
          asChild
          variant="outline"
          className="border-accent/30 bg-accent/5 hover:border-accent/70 hover:bg-accent/10 hover:shadow-glow-sm h-auto py-5 px-6 justify-between"
          data-ocid="admin.mint_nft_button"
        >
          <Link to="/admin/mint">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded bg-accent/20 text-accent">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="heading-serif text-sm text-foreground">
                  NFT minten
                </p>
                <p className="text-xs text-muted-foreground">
                  ICRC-7 Token prägen
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-accent/60" />
          </Link>
        </Button>

        <Button
          asChild
          variant="outline"
          className="border-accent/20 bg-accent/5 hover:border-accent/50 hover:bg-accent/10 h-auto py-5 px-6 justify-between"
          data-ocid="admin.categories_button"
        >
          <Link to="/admin/collections">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded bg-accent/15 text-accent">
                <FolderOpen className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="heading-serif text-sm text-foreground">
                  Kategorien verwalten
                </p>
                <p className="text-xs text-muted-foreground">
                  Kategorien anlegen & bearbeiten
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-accent/60" />
          </Link>
        </Button>

        <Button
          asChild
          variant="outline"
          className="border-border/50 hover:border-accent/50 h-auto py-5 px-6 justify-between"
          data-ocid="admin.subscribers_button"
        >
          <Link to="/admin/subscribers">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded bg-muted/40 text-accent">
                <Mail className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="heading-serif text-sm text-foreground">
                  Abonnenten
                </p>
                <p className="text-xs text-muted-foreground">
                  Newsletter-Adressen
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground/40" />
          </Link>
        </Button>
      </motion.div>

      {/* Recent NFTs preview */}
      {nfts && nfts.length > 0 && (
        <motion.section
          className="mt-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <div className="bg-card rounded border border-border/40 p-6">
            <h2 className="heading-serif text-base text-foreground mb-4">
              Zuletzt gemintete NFTs
            </h2>
            <div className="space-y-2">
              {nfts.slice(0, 5).map((item) => (
                <div
                  key={item.tokenId.toString()}
                  className="flex items-center gap-3 py-2 border-b border-border/20 last:border-0"
                >
                  <div className="w-10 h-10 rounded overflow-hidden bg-muted/20 shrink-0">
                    {item.metadata.imageUrl ? (
                      <img
                        src={item.metadata.imageUrl}
                        alt={item.metadata.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                        ✦
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">
                      {item.metadata.name}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono">
                      #{item.tokenId.toString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {/* Danger zone */}
      <motion.section
        className="mt-10"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
      >
        <div className="rounded border border-destructive/30 bg-destructive/5 p-6">
          <h2 className="heading-serif text-sm text-destructive mb-1">
            Gefahrenzone
          </h2>
          <p className="text-xs text-muted-foreground mb-4">
            Aktionen hier können nicht rückgängig gemacht werden.
          </p>
          <div className="flex items-center gap-4 flex-wrap">
            <Button
              variant="outline"
              className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:border-destructive gap-2"
              onClick={handleClearAllNFTs}
              disabled={clearAllNFTs.isPending}
              data-ocid="admin.clear_all_nfts_button"
            >
              <Trash2 className="w-4 h-4" />
              {clearAllNFTs.isPending
                ? "Wird gelöscht…"
                : "Alle Test-NFTs löschen"}
            </Button>
            {clearSuccess && (
              <p className="text-xs text-accent">
                ✓ Alle NFTs wurden erfolgreich gelöscht.
              </p>
            )}
            {clearAllNFTs.isError && (
              <p className="text-xs text-destructive">
                Fehler:{" "}
                {clearAllNFTs.error instanceof Error
                  ? clearAllNFTs.error.message
                  : "Unbekannter Fehler"}
              </p>
            )}
          </div>
        </div>
      </motion.section>
    </AdminLayout>
  );
}
