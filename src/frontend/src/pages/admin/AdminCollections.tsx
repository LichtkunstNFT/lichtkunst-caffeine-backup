import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  Check,
  FolderOpen,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { Category } from "../../backend";
import {
  useAddCategory,
  useDeleteCategory,
  useGetCategories,
  useUpdateCategory,
  useUpdateCategoryOrder,
} from "../../hooks/useQueries";
import { AdminLayout } from "./AdminLayout";

interface EditState {
  id: bigint;
  name: string;
  description: string;
}

interface DeleteConfirm {
  id: bigint;
  name: string;
}

export function AdminCollections() {
  const { data: categories, isLoading } = useGetCategories();
  const addMutation = useAddCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();
  const reorderMutation = useUpdateCategoryOrder();

  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [editState, setEditState] = useState<EditState | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirm | null>(
    null,
  );

  // Drag-and-drop state
  const [localOrder, setLocalOrder] = useState<bigint[] | null>(null);
  const dragIndex = useRef<number | null>(null);
  const dragOverIndex = useRef<number | null>(null);

  // Derive display list: use local order during/after drag, or backend order
  const displayCategories = (() => {
    if (!categories) return [];
    const sorted = [...categories].sort(
      (a, b) => Number(a.order) - Number(b.order),
    );
    if (!localOrder) return sorted;
    return localOrder
      .map((id) => sorted.find((c) => c.id === id))
      .filter((c): c is Category => !!c);
  })();

  function handleDragStart(index: number) {
    dragIndex.current = index;
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    dragOverIndex.current = index;
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const from = dragIndex.current;
    const to = dragOverIndex.current;
    if (from === null || to === null || from === to) {
      dragIndex.current = null;
      dragOverIndex.current = null;
      return;
    }

    const reordered = [...displayCategories];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    const newIds = reordered.map((c) => c.id);
    setLocalOrder(newIds);
    dragIndex.current = null;
    dragOverIndex.current = null;

    reorderMutation.mutate(newIds, {
      onSuccess: () => {
        toast.success("Reihenfolge gespeichert");
        setLocalOrder(null);
      },
      onError: (err) => {
        const msg = err instanceof Error ? err.message : String(err);
        toast.error(`Fehler beim Speichern: ${msg}`);
        setLocalOrder(null);
      },
    });
  }

  function handleDragEnd() {
    dragIndex.current = null;
    dragOverIndex.current = null;
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error("Name ist erforderlich");
      return;
    }
    try {
      await addMutation.mutateAsync({
        name: newName.trim(),
        description: newDesc.trim(),
      });
      toast.success(`Kategorie "${newName}" hinzugefügt`);
      setNewName("");
      setNewDesc("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Fehler: ${msg}`);
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editState || !editState.name.trim()) {
      toast.error("Name ist erforderlich");
      return;
    }
    try {
      const ok = await updateMutation.mutateAsync({
        id: editState.id,
        newName: editState.name.trim(),
        newDescription: editState.description.trim(),
      });
      if (ok) {
        toast.success("Kategorie aktualisiert");
        setEditState(null);
      } else {
        toast.error("Kategorie nicht gefunden");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Fehler: ${msg}`);
    }
  }

  async function handleDelete(id: bigint) {
    try {
      const ok = await deleteMutation.mutateAsync(id);
      if (ok) {
        toast.success("Kategorie gelöscht");
        setDeleteConfirm(null);
      } else {
        toast.error("Kategorie nicht gefunden");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Fehler: ${msg}`);
    }
  }

  function startEdit(cat: Category) {
    setEditState({ id: cat.id, name: cat.name, description: cat.description });
    setDeleteConfirm(null);
  }

  return (
    <AdminLayout
      title="Kategorien"
      description="Kategorien verwalten und per Drag & Drop sortieren"
    >
      {/* Add new category form */}
      <div className="bg-card border border-border/60 rounded p-6 mb-8">
        <h2 className="heading-serif text-sm text-muted-foreground mb-4 uppercase tracking-wider">
          Neue Kategorie
        </h2>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="cat-name">Name *</Label>
            <Input
              id="cat-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="z.B. Fotografie"
              data-ocid="admin.categories.name_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cat-desc">Beschreibung (optional)</Label>
            <Textarea
              id="cat-desc"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Kurze Beschreibung dieser Kategorie"
              rows={2}
              data-ocid="admin.categories.description_input"
            />
          </div>
          <Button
            type="submit"
            disabled={addMutation.isPending || !newName.trim()}
            className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow-sm"
            data-ocid="admin.categories.add_button"
          >
            {addMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Plus className="w-4 h-4 mr-2" />
            )}
            Kategorie hinzufügen
          </Button>
        </form>
      </div>

      {/* Category list */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="heading-serif text-sm text-muted-foreground uppercase tracking-wider">
            Kategorien ({categories?.length ?? 0})
          </h2>
          {reorderMutation.isPending && (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Reihenfolge wird gespeichert…
            </span>
          )}
          {!reorderMutation.isPending && displayCategories.length > 1 && (
            <span className="text-xs text-muted-foreground/60 select-none">
              Drag &amp; Drop zum Sortieren
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {["a", "b", "c"].map((k) => (
              <Skeleton key={k} className="h-16 bg-secondary rounded" />
            ))}
          </div>
        ) : !displayCategories || displayCategories.length === 0 ? (
          <div
            className="flex flex-col items-center gap-3 py-16 text-center"
            data-ocid="admin.categories.empty_state"
          >
            <FolderOpen className="w-8 h-8 text-muted-foreground/30" />
            <p className="text-muted-foreground text-sm">
              Noch keine Kategorien vorhanden.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {displayCategories.map((cat, i) => (
                <motion.div
                  key={cat.id.toString()}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ delay: i * 0.03 }}
                >
                  {/* Edit form inline */}
                  {editState?.id === cat.id ? (
                    <form
                      onSubmit={handleUpdate}
                      className="bg-accent/5 border border-accent/30 rounded p-4 space-y-3"
                      data-ocid={`admin.categories.edit_form.${cat.id}`}
                    >
                      <div className="space-y-1.5">
                        <Label htmlFor={`edit-name-${cat.id}`}>Name *</Label>
                        <Input
                          id={`edit-name-${cat.id}`}
                          value={editState.name}
                          onChange={(e) =>
                            setEditState(
                              (s) => s && { ...s, name: e.target.value },
                            )
                          }
                          autoFocus
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`edit-desc-${cat.id}`}>
                          Beschreibung
                        </Label>
                        <Textarea
                          id={`edit-desc-${cat.id}`}
                          value={editState.description}
                          onChange={(e) =>
                            setEditState(
                              (s) => s && { ...s, description: e.target.value },
                            )
                          }
                          rows={2}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          size="sm"
                          disabled={updateMutation.isPending}
                          className="bg-accent text-accent-foreground hover:bg-accent/90"
                          data-ocid={`admin.categories.save_button.${cat.id}`}
                        >
                          {updateMutation.isPending ? (
                            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5 mr-1.5" />
                          )}
                          Speichern
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditState(null)}
                          className="text-muted-foreground"
                          data-ocid={`admin.categories.cancel_button.${cat.id}`}
                        >
                          <X className="w-3.5 h-3.5 mr-1.5" />
                          Abbrechen
                        </Button>
                      </div>
                    </form>
                  ) : deleteConfirm?.id === cat.id ? (
                    /* Delete confirmation */
                    <div
                      className="bg-destructive/10 border border-destructive/30 rounded p-4"
                      data-ocid={`admin.categories.delete_confirm.${cat.id}`}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm text-foreground font-medium">
                            „{cat.name}" löschen?
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            NFTs mit dieser Kategorie verlieren die Zuordnung.
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={deleteMutation.isPending}
                          onClick={() => handleDelete(cat.id)}
                          data-ocid={`admin.categories.confirm_delete_button.${cat.id}`}
                        >
                          {deleteMutation.isPending ? (
                            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                          )}
                          Löschen
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteConfirm(null)}
                          className="text-muted-foreground"
                          data-ocid={`admin.categories.cancel_delete_button.${cat.id}`}
                        >
                          Abbrechen
                        </Button>
                      </div>
                    </div>
                  ) : (
                    /* Normal row — draggable */
                    <div
                      draggable
                      onDragStart={() => handleDragStart(i)}
                      onDragOver={(e) => handleDragOver(e, i)}
                      onDrop={handleDrop}
                      onDragEnd={handleDragEnd}
                      className="bg-card border border-border/40 rounded p-4 flex items-center gap-3 cursor-default group transition-opacity duration-150 data-[dragging=true]:opacity-40"
                      data-ocid={`admin.categories.item.${i + 1}`}
                    >
                      {/* Drag handle */}
                      <div
                        className="shrink-0 cursor-grab active:cursor-grabbing text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors"
                        aria-label="Zum Sortieren ziehen"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-body font-semibold text-sm text-foreground truncate">
                            {cat.name}
                          </p>
                          <Badge
                            variant="outline"
                            className="shrink-0 text-xs border-accent/30 text-accent/80 bg-accent/5"
                          >
                            #{cat.id.toString()}
                          </Badge>
                        </div>
                        {cat.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {cat.description}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-1 shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-8 h-8 text-muted-foreground hover:text-accent hover:bg-accent/10"
                          onClick={() => startEdit(cat)}
                          aria-label={`${cat.name} bearbeiten`}
                          data-ocid={`admin.categories.edit_button.${cat.id}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() =>
                            setDeleteConfirm({ id: cat.id, name: cat.name })
                          }
                          aria-label={`${cat.name} löschen`}
                          data-ocid={`admin.categories.delete_button.${cat.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
