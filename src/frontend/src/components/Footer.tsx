export function Footer() {
  const year = new Date().getFullYear();
  const hostname = encodeURIComponent(
    typeof window !== "undefined" ? window.location.hostname : "lichtkunst",
  );

  return (
    <footer className="border-t border-border/40 mt-16 py-8 bg-card/30">
      <div className="container mx-auto px-4 sm:px-6">
        {/* SEO keyword row */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mb-6 text-[0.6rem] text-muted-foreground/40 uppercase tracking-widest">
          {[
            "Istvan Seidel",
            "Lichtkunst",
            "Geometrie Kunst",
            "Kunst aus Licht",
            "Light Artist",
            "NFT Kunst",
            "Digitale Lichtkunst",
            "Lichtkünstler",
            "ICRC-7 NFT",
            "ICP Galerie",
            "Light Painting",
            "Lichtfotografie",
          ].map((kw) => (
            <span key={kw}>{kw}</span>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground">
          <div>
            <p className="heading-serif text-sm text-foreground/60">
              Istvan Seidel · Lichtkünstler · Light Artist
            </p>
            <p className="text-xs text-muted-foreground/50 mt-1">
              Lichtkunst · Geometrie Kunst · Kunst aus Licht · Light Painting ·
              Lichtfotografie
            </p>
          </div>
          <p>
            © {year}.{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-accent transition-colors"
            >
              Built with caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
