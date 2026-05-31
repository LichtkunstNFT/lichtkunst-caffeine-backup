import { Link } from "@tanstack/react-router";

// CollectionDetailPage: With ICRC-7, there are no separate collections.
// Show a redirect message pointing to /collections which shows all tokens.
export function CollectionDetailPage() {
  return (
    <div className="container mx-auto px-4 py-24 text-center text-muted-foreground">
      <p className="mb-4">Diese Collection-Ansicht ist nicht mehr verfügbar.</p>
      <Link
        to="/collections"
        className="text-accent underline underline-offset-4 hover:text-accent/80 transition-colors"
      >
        Zur Galerie →
      </Link>
    </div>
  );
}
