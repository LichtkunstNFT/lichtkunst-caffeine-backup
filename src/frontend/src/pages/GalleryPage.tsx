import { useNavigate, useSearch } from "@tanstack/react-router";
import { Loader2, Sparkles, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { NFTCard } from "../components/NFTCard";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Skeleton } from "../components/ui/skeleton";
import { Textarea } from "../components/ui/textarea";
import {
  useAllNFTs,
  useCategories,
  useSubscribeEmail,
} from "../hooks/useQueries";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
} as const;

export function GalleryPage() {
  const { data: nfts, isLoading: nftsLoading } = useAllNFTs();
  const { data: categories } = useCategories();
  const subscribeEmailMutation = useSubscribeEmail();

  // Category filter from URL params
  const search = useSearch({ from: "/" }) as { categories?: string };
  const navigate = useNavigate();

  const selectedIds: bigint[] = search.categories
    ? search.categories
        .split(",")
        .filter(Boolean)
        .map((s) => BigInt(s))
    : [];

  function toggleCategory(id: bigint) {
    const already = selectedIds.some((s) => s === id);
    let next: bigint[];
    if (already) {
      next = selectedIds.filter((s) => s !== id);
    } else {
      next = [...selectedIds, id];
    }
    void navigate({
      to: "/",
      search: {
        categories: next.length > 0 ? next.map(String).join(",") : undefined,
      },
    });
  }

  function clearFilters() {
    void navigate({ to: "/", search: { categories: undefined } });
  }

  // Filtered NFTs: OR logic — show NFT if it matches ANY selected category
  const filteredNfts =
    selectedIds.length === 0
      ? nfts
      : nfts?.filter((item) =>
          item.metadata.categories.some((catId) =>
            selectedIds.some((sel) => sel === catId),
          ),
        );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<
    "idle" | "subscribed" | "already_subscribed"
  >("idle");
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

  function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent("Anfrage – Lichtkunst / NFT");
    const body = encodeURIComponent(
      `Name: ${name}\nE-Mail: ${email}\n\n${message}`,
    );
    window.location.href = `mailto:lichtkunst@proton.me?subject=${subject}&body=${body}`;
    setSubmitted(true);
  }

  async function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterError(null);
    try {
      const result = await subscribeEmailMutation.mutateAsync(
        newsletterEmail.trim(),
      );
      setNewsletterStatus(
        result === "already_subscribed" ? "already_subscribed" : "subscribed",
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setNewsletterError(
        `Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.${msg ? ` (${msg})` : ""}`,
      );
    }
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12">
      {/* Category Filter Bar */}
      {categories && categories.length > 0 && (
        <div
          className="mb-8 flex flex-wrap items-center gap-2"
          data-ocid="gallery.category_filter"
        >
          {categories.map((cat) => {
            const isActive = selectedIds.some((s) => s === cat.id);
            return (
              <button
                key={cat.id.toString()}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                data-ocid={`gallery.category_pill.${cat.id}`}
                className={[
                  "px-3 py-1.5 rounded-full text-xs font-medium tracking-wide border transition-all duration-200",
                  isActive
                    ? "bg-accent text-background border-accent shadow-sm"
                    : "bg-card/60 text-muted-foreground border-border/40 hover:border-accent/60 hover:text-foreground",
                ].join(" ")}
              >
                {cat.name}
              </button>
            );
          })}
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              data-ocid="gallery.category_clear"
              className="ml-1 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs text-muted-foreground border border-border/30 hover:border-destructive/50 hover:text-destructive transition-all duration-200"
            >
              <X className="w-3 h-3" />
              Alle löschen
            </button>
          )}
        </div>
      )}

      {/* NFT Grid */}
      {nftsLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {["a", "b", "c", "d", "e", "f", "g", "h"].map((k) => (
            <Skeleton key={k} className="aspect-square rounded bg-secondary" />
          ))}
        </div>
      ) : !filteredNfts || filteredNfts.length === 0 ? (
        <motion.div
          className="flex flex-col items-center gap-4 py-24 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="gallery.empty_state"
        >
          <Sparkles className="w-10 h-10 text-accent opacity-60" />
          <h2 className="heading-serif text-xl text-foreground">
            {selectedIds.length > 0
              ? "Keine NFTs in dieser Kategorie"
              : "The gallery is empty"}
          </h2>
          <p className="text-muted-foreground text-sm max-w-xs">
            {selectedIds.length > 0
              ? "Versuche eine andere Kategorie oder lösche den Filter."
              : "NFTs will appear here once they are minted by the artist."}
          </p>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-accent underline underline-offset-4 hover:text-foreground transition-colors mt-2"
            >
              Filter zurücksetzen
            </button>
          )}
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="show"
          data-ocid="gallery.grid"
        >
          {filteredNfts.map((item, i) => (
            <motion.div
              key={item.tokenId.toString()}
              variants={itemVariants}
              data-ocid={`gallery.item.${i + 1}`}
            >
              <NFTCard tokenId={item.tokenId} metadata={item.metadata} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Contact Section */}
      <motion.section
        className="mt-20"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <div className="border-t border-border/30 pt-12">
          <div className="max-w-lg mx-auto">
            <h2 className="heading-display text-xl sm:text-2xl text-foreground uppercase mb-2 text-center tracking-[0.3em]">
              Kontakt
            </h2>
            <p className="text-muted-foreground text-sm text-center mb-8 leading-relaxed">
              Sind Sie an meinen Kunstprojekten oder daran interessiert, ein NFT
              zu erwerben? Ich freue mich auf Ihre Nachricht.
            </p>

            {submitted ? (
              <motion.div
                className="text-center py-8 text-accent"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                data-ocid="homepage_contact.success_state"
              >
                <p className="text-base font-light tracking-wide">
                  Vielen Dank! Ihr E-Mail-Programm sollte sich geöffnet haben.
                </p>
                <button
                  type="button"
                  className="mt-4 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors"
                  onClick={() => setSubmitted(false)}
                >
                  Weitere Nachricht senden
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="contact-name"
                    className="text-xs tracking-widest uppercase text-muted-foreground"
                  >
                    Name
                  </Label>
                  <Input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ihr Name"
                    className="bg-card/50 border-border/40 focus:border-accent/60"
                    data-ocid="homepage_contact.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="contact-email"
                    className="text-xs tracking-widest uppercase text-muted-foreground"
                  >
                    E-Mail
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ihre@email.de"
                    className="bg-card/50 border-border/40 focus:border-accent/60"
                    data-ocid="homepage_contact.email_input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="contact-message"
                    className="text-xs tracking-widest uppercase text-muted-foreground"
                  >
                    Nachricht
                  </Label>
                  <Textarea
                    id="contact-message"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ihre Nachricht…"
                    rows={5}
                    className="bg-card/50 border-border/40 focus:border-accent/60 resize-none"
                    data-ocid="homepage_contact.textarea"
                  />
                </div>
                <div className="flex flex-col items-center gap-3 pt-1">
                  <Button
                    type="submit"
                    className="w-full sm:w-auto px-10"
                    data-ocid="homepage_contact.submit_button"
                  >
                    Nachricht senden
                  </Button>
                  <p className="text-xs text-muted-foreground/50">
                    Nachricht geht an lichtkunst@proton.me
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </motion.section>

      {/* Newsletter Section */}
      <motion.section
        className="mt-16"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <div className="border-t border-border/30 pt-12">
          <div className="max-w-lg mx-auto">
            <h2 className="heading-display text-xl sm:text-2xl text-foreground uppercase mb-2 text-center tracking-[0.3em]">
              Newsletter
            </h2>
            <p className="text-muted-foreground text-sm text-center mb-8 leading-relaxed">
              Bleiben Sie auf dem Laufenden – erhalten Sie Neuigkeiten zu neuen
              Kunstwerken und NFTs.
            </p>

            {newsletterStatus === "subscribed" ? (
              <motion.div
                className="text-center py-8 text-accent"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                data-ocid="newsletter.success_state"
              >
                <p className="text-base font-light tracking-wide">
                  ✦ Herzlich willkommen! Sie erhalten ab jetzt unsere
                  Neuigkeiten.
                </p>
                <button
                  type="button"
                  className="mt-4 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors"
                  onClick={() => {
                    setNewsletterStatus("idle");
                    setNewsletterEmail("");
                    setNewsletterError(null);
                  }}
                >
                  Weitere E-Mail anmelden
                </button>
              </motion.div>
            ) : newsletterStatus === "already_subscribed" ? (
              <motion.div
                className="text-center py-8 text-muted-foreground"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                data-ocid="newsletter.already_subscribed_state"
              >
                <p className="text-base font-light tracking-wide">
                  Diese E-Mail-Adresse ist bereits angemeldet.
                </p>
                <button
                  type="button"
                  className="mt-4 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors"
                  onClick={() => {
                    setNewsletterStatus("idle");
                    setNewsletterEmail("");
                    setNewsletterError(null);
                  }}
                >
                  Andere Adresse verwenden
                </button>
              </motion.div>
            ) : (
              <>
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <Input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterError) setNewsletterError(null);
                    }}
                    placeholder="ihre@email.de"
                    className="flex-1 bg-card/50 border-border/40 focus:border-accent/60"
                    data-ocid="newsletter.input"
                  />
                  <Button
                    type="submit"
                    disabled={subscribeEmailMutation.isPending}
                    className="shrink-0"
                    data-ocid="newsletter.submit_button"
                  >
                    {subscribeEmailMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    Anmelden
                  </Button>
                </form>
                {newsletterError && (
                  <p
                    className="text-sm text-destructive mt-2 text-center"
                    data-ocid="newsletter.error_state"
                  >
                    {newsletterError}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
