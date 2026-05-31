import { Badge } from "@/components/ui/badge";
import { Link } from "@tanstack/react-router";
import type { ParsedNFTMetadata } from "../hooks/useQueries";

interface NFTCardProps {
  tokenId: bigint;
  metadata: ParsedNFTMetadata;
  ocid?: string;
}

export function NFTCard({ tokenId, metadata, ocid }: NFTCardProps) {
  const tokenIdStr = tokenId.toString();

  return (
    <Link
      to="/nft/$tokenId"
      params={{ tokenId: tokenIdStr }}
      data-ocid={ocid ?? `nft.card.${tokenIdStr}`}
    >
      <article className="nft-card bg-card rounded cursor-pointer shadow-card group">
        {/* Image */}
        <div className="aspect-square overflow-hidden bg-muted/20">
          {metadata.imageUrl ? (
            <img
              src={metadata.imageUrl}
              alt={metadata.name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted/30 to-card">
              <span className="text-3xl opacity-20">✦</span>
            </div>
          )}
        </div>

        {/* Overlay info */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-3 pt-8">
          <h3 className="font-body font-semibold text-sm text-foreground line-clamp-1 leading-snug">
            {metadata.name}
          </h3>
          <div className="flex items-center justify-between mt-1 gap-2">
            <span className="text-xs text-muted-foreground/70 font-mono">
              #{tokenIdStr}
            </span>
            <Badge
              variant="outline"
              className="text-[0.6rem] border-accent/40 text-accent shrink-0 px-1.5 py-0"
            >
              ICRC-7
            </Badge>
          </div>
        </div>
      </article>
    </Link>
  );
}
