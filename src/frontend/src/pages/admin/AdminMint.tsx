import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Principal } from "@icp-sdk/core/principal";
import {
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ImageIcon,
  Loader2,
  Sparkles,
  Tag,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { NFTMetadata } from "../../backend";
import {
  useAllNFTs,
  useGetCategories,
  useMintNFT,
  useUploadImage,
} from "../../hooks/useQueries";
import { AdminLayout } from "./AdminLayout";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

interface MintForm {
  name: string;
  description: string;
  imageUrl: string;
  imageFile: File | null;
  imagePreview: string | null;
  uploadedUrl: string | null;
}

const emptyForm: MintForm = {
  name: "",
  description: "",
  imageUrl: "",
  imageFile: null,
  imagePreview: null,
  uploadedUrl: null,
};

export function AdminMint() {
  const { data: nfts, isLoading: nftsLoading } = useAllNFTs();
  const { data: categories, isLoading: categoriesLoading } = useGetCategories();
  const mintMutation = useMintNFT();
  const uploadMutation = useUploadImage();
  const { identity } = useInternetIdentity();

  const [showForm, setShowForm] = useState(true);
  const [form, setForm] = useState<MintForm>(emptyForm);
  const [selectedCategories, setSelectedCategories] = useState<bigint[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Nur JPEG, PNG, WebP und GIF sind erlaubt");
      return;
    }

    // Validate size
    if (file.size > MAX_SIZE_BYTES) {
      toast.error(`Bild darf maximal ${MAX_SIZE_MB} MB groß sein`);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setForm((prev) => ({
      ...prev,
      imageFile: file,
      imagePreview: previewUrl,
      imageUrl: "",
      uploadedUrl: null,
    }));
    setUploadProgress(null);
  }

  function handleUrlChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((p) => ({
      ...p,
      imageUrl: e.target.value,
      imageFile: null,
      imagePreview: null,
      uploadedUrl: null,
    }));
    setUploadProgress(null);
  }

  function toggleCategory(id: bigint) {
    setSelectedCategories((prev) =>
      prev.some((c) => c === id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }

  function removeCategory(id: bigint) {
    setSelectedCategories((prev) => prev.filter((c) => c !== id));
  }

  async function handleMint(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name ist erforderlich");
      return;
    }

    const principalStr = identity?.getPrincipal().toString();
    if (!principalStr || principalStr === "2vxsx-fae") {
      toast.error("Bitte einloggen");
      return;
    }

    let finalImageUrl = form.imageUrl.trim();

    // If a file is selected but not yet uploaded, upload now
    if (form.imageFile && !form.uploadedUrl) {
      if (!finalImageUrl) {
        try {
          setUploadProgress(0);
          const url = await uploadMutation.mutateAsync({
            file: form.imageFile,
            onProgress: (pct) => setUploadProgress(pct),
          });
          setForm((prev) => ({ ...prev, uploadedUrl: url }));
          finalImageUrl = url;
          setUploadProgress(100);
        } catch (err) {
          setUploadProgress(null);
          const msg = err instanceof Error ? err.message : String(err);
          toast.error(`Upload fehlgeschlagen: ${msg}`);
          return;
        }
      } else {
        finalImageUrl = form.uploadedUrl ?? finalImageUrl;
      }
    } else if (form.uploadedUrl) {
      finalImageUrl = form.uploadedUrl;
    }

    if (!finalImageUrl) {
      toast.error("Bild-URL oder Datei ist erforderlich");
      return;
    }

    try {
      const toPrincipal = Principal.fromText(principalStr);
      const metadata: NFTMetadata = {
        name: form.name,
        description: form.description,
        imageUrl: finalImageUrl,
        attributes: [],
        categories: selectedCategories,
      };

      await mintMutation.mutateAsync({
        to: { owner: toPrincipal },
        metadata,
      });

      toast.success("NFT erfolgreich geminted!");
      setForm(emptyForm);
      setSelectedCategories([]);
      setUploadProgress(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Fehler beim Minten: ${msg}`);
    }
  }

  const selectedCategoryNames = (selectedCategories ?? [])
    .map((id) => categories?.find((c) => c.id === id))
    .filter(Boolean);

  const isBusy = uploadMutation.isPending || mintMutation.isPending;

  return (
    <AdminLayout title="Mint NFT" description="ICRC-7 NFT auf ICP prägen">
      {/* Toggle form */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="heading-serif text-base text-muted-foreground">
          Neues NFT
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowForm((v) => !v)}
          className="text-muted-foreground hover:text-foreground"
          data-ocid="admin.mint_form_toggle"
        >
          {showForm ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Mint form */}
      <AnimatePresence initial={false}>
        {showForm && (
          <motion.div
            className="bg-card border border-border/60 rounded p-6 mb-10"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <form onSubmit={handleMint} className="space-y-4">
              {/* Image upload area */}
              <div className="space-y-2">
                <Label>Bild *</Label>
                <button
                  type="button"
                  className="w-full border-2 border-dashed border-border/50 rounded p-6 flex flex-col items-center gap-3 cursor-pointer hover:border-accent/50 transition-colors bg-transparent"
                  onClick={() => fileRef.current?.click()}
                  data-ocid="admin.nft.image_upload_button"
                >
                  {form.imagePreview ? (
                    <>
                      <img
                        src={form.imagePreview}
                        alt="Vorschau"
                        className="w-full max-h-48 object-contain rounded"
                      />
                      {/* Upload status badge */}
                      {form.uploadedUrl ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Hochgeladen
                        </span>
                      ) : uploadProgress !== null ? (
                        <div className="w-full max-w-xs">
                          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-accent rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${uploadProgress}%` }}
                              transition={{ duration: 0.2 }}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 text-center">
                            {uploadProgress < 100
                              ? `Wird hochgeladen… ${Math.round(uploadProgress)}%`
                              : "Fertig"}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Wird beim Minting hochgeladen
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-10 h-10 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">
                        Klicken zum Hochladen
                      </p>
                      <p className="text-xs text-muted-foreground/60">
                        JPEG, PNG, WebP, GIF — max. {MAX_SIZE_MB} MB
                      </p>
                    </>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border border-border/70 rounded hover:border-accent/60 hover:text-accent transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    {form.imageFile ? "Bild ändern" : "Bild auswählen"}
                  </span>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPTED_TYPES.join(",")}
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </div>

              {/* Image URL (fallback) */}
              <div className="space-y-1.5">
                <Label htmlFor="nft-image-url">
                  Bild-URL (alternativ zum Upload)
                </Label>
                <Input
                  id="nft-image-url"
                  value={form.imageFile ? "" : form.imageUrl}
                  onChange={handleUrlChange}
                  placeholder="https://..."
                  disabled={!!form.imageFile}
                  data-ocid="admin.nft.image_url_input"
                />
              </div>

              {/* Name */}
              <div className="space-y-1.5">
                <Label htmlFor="nft-name">Name *</Label>
                <Input
                  id="nft-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Lichtmalerei Nr. 42"
                  required
                  data-ocid="admin.nft.title_input"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="nft-desc">Beschreibung</Label>
                <Textarea
                  id="nft-desc"
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Eine Langzeitbelichtung bei Abenddämmerung..."
                  rows={3}
                  data-ocid="admin.nft.description_input"
                />
              </div>

              {/* Category multi-select */}
              <div className="space-y-2">
                <p className="text-sm font-medium leading-none flex items-center gap-1.5 text-foreground">
                  <Tag className="w-3.5 h-3.5" />
                  Kategorien
                </p>

                {/* Selected pills */}
                {selectedCategoryNames.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {selectedCategoryNames.map((cat) =>
                      cat ? (
                        <Badge
                          key={cat.id.toString()}
                          className="bg-accent/20 text-accent border-accent/40 text-xs pr-1 gap-1 hover:bg-accent/30 transition-colors"
                          data-ocid={`admin.nft.category_pill.${cat.id}`}
                        >
                          {cat.name}
                          <button
                            type="button"
                            onClick={() => removeCategory(cat.id)}
                            className="hover:text-foreground transition-colors rounded-full"
                            aria-label={`${cat.name} entfernen`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ) : null,
                    )}
                  </div>
                )}

                {/* Checkboxes */}
                {categoriesLoading ? (
                  <div className="space-y-2">
                    {["a", "b", "c"].map((k) => (
                      <Skeleton key={k} className="h-5 w-40 bg-secondary" />
                    ))}
                  </div>
                ) : !categories || categories.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Keine Kategorien vorhanden. Zuerst unter{" "}
                    <span className="text-accent">Kategorien</span> anlegen.
                  </p>
                ) : (
                  <div
                    className="grid grid-cols-2 gap-2 bg-background/40 rounded border border-border/30 p-3"
                    data-ocid="admin.nft.categories_selector"
                  >
                    {categories.map((cat) => {
                      const checked = selectedCategories.some(
                        (c) => c === cat.id,
                      );
                      const checkId = `cat-check-${cat.id}`;
                      return (
                        <div
                          key={cat.id.toString()}
                          className="flex items-center gap-2"
                          data-ocid={`admin.nft.category_checkbox.${cat.id}`}
                        >
                          <Checkbox
                            id={checkId}
                            checked={checked}
                            onCheckedChange={() => toggleCategory(cat.id)}
                            className="border-border/60 data-[state=checked]:bg-accent data-[state=checked]:border-accent"
                          />
                          <label
                            htmlFor={checkId}
                            className="text-sm text-foreground cursor-pointer hover:text-accent transition-colors truncate"
                          >
                            {cat.name}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                disabled={isBusy}
                className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow-sm"
                data-ocid="admin.nft.submit_button"
              >
                {uploadMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Bild wird hochgeladen…
                  </>
                ) : mintMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Minting…
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    NFT minten
                  </>
                )}
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* NFT list */}
      <div>
        <h2 className="heading-serif text-base text-muted-foreground mb-4">
          Gemintete NFTs ({nfts?.length ?? 0})
        </h2>

        {nftsLoading ? (
          <div className="space-y-3">
            {["a", "b", "c", "d"].map((k) => (
              <Skeleton key={k} className="h-16 bg-secondary rounded" />
            ))}
          </div>
        ) : !nfts || nfts.length === 0 ? (
          <div
            className="flex flex-col items-center gap-3 py-16 text-center"
            data-ocid="admin.nfts.empty_state"
          >
            <Sparkles className="w-8 h-8 text-muted-foreground/30" />
            <p className="text-muted-foreground text-sm">
              Noch keine NFTs geminted.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {nfts.map((item, i) => (
              <motion.div
                key={item.tokenId.toString()}
                className="bg-card border border-border/40 rounded p-4 flex items-center gap-4"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                data-ocid={`admin.nft.item.${i + 1}`}
              >
                <div className="w-12 h-12 rounded overflow-hidden bg-muted/20 shrink-0">
                  {item.metadata.imageUrl ? (
                    <img
                      src={item.metadata.imageUrl}
                      alt={item.metadata.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 text-lg">
                      ✦
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-body font-semibold text-sm text-foreground truncate">
                    {item.metadata.name}
                  </p>
                  <p className="text-xs text-muted-foreground font-mono">
                    Token #{item.tokenId.toString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
