import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { NFTCard } from "../components/NFTCard";
import { useAllNFTs, useCollectionMetadata } from "../hooks/useQueries";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
} as const;
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
} as const;

export function CollectionsPage() {
  const { data: nfts, isLoading: nftsLoading } = useAllNFTs();
  const { data: collectionMeta } = useCollectionMetadata();

  const getName = () => {
    const entry = collectionMeta?.find(([k]) => k === "icrc7:name");
    if (entry && entry[1].__kind__ === "Text") return entry[1].Text;
    return "Light Art Collection";
  };

  const getDescription = () => {
    const entry = collectionMeta?.find(([k]) => k === "icrc7:description");
    if (entry && entry[1].__kind__ === "Text") return entry[1].Text;
    return "ICRC-7 NFTs by Istvan Seidel";
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12">
      <motion.div
        className="mb-10"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="heading-display text-4xl sm:text-5xl text-foreground text-glow-amber mb-3">
          {getName()}
        </h1>
        <p className="text-muted-foreground font-body text-sm sm:text-base max-w-md">
          {getDescription()}
        </p>
        <p className="text-xs text-muted-foreground/50 mt-2 font-mono">
          ICRC-7 Standard · Internet Computer
        </p>
      </motion.div>

      {nftsLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {["a", "b", "c", "d", "e", "f"].map((k) => (
            <Skeleton key={k} className="aspect-square rounded bg-secondary" />
          ))}
        </div>
      ) : !nfts || nfts.length === 0 ? (
        <motion.div
          className="flex flex-col items-center gap-4 py-24 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="collections.empty_state"
        >
          <Sparkles className="w-10 h-10 text-accent opacity-60" />
          <h2 className="heading-serif text-xl text-foreground">
            Noch keine NFTs
          </h2>
          <p className="text-muted-foreground text-sm max-w-xs">
            NFTs erscheinen hier, sobald sie vom Künstler geminted werden.
          </p>
          <Link
            to="/"
            className="text-accent text-sm underline underline-offset-4 hover:text-accent/80 transition-colors"
          >
            Zurück zur Galerie
          </Link>
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="show"
          data-ocid="collections.nft_grid"
        >
          {nfts.map((item, i) => (
            <motion.div
              key={item.tokenId.toString()}
              variants={itemVariants}
              data-ocid={`collections.item.${i + 1}`}
            >
              <NFTCard tokenId={item.tokenId} metadata={item.metadata} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
