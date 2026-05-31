import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy, Loader2, Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useDeleteSubscriber, useGetSubscribers } from "../../hooks/useQueries";

export function AdminSubscribers() {
  const { data: subscribers, isLoading } = useGetSubscribers();
  const deleteMutation = useDeleteSubscriber();

  const handleCopyAll = () => {
    if (!subscribers?.length) return;
    navigator.clipboard.writeText(subscribers.join("\n"));
    toast.success("E-Mail-Adressen kopiert");
  };

  const handleDelete = async (email: string) => {
    try {
      await deleteMutation.mutateAsync(email);
      toast.success(`${email} gelöscht`);
    } catch {
      toast.error("Fehler beim Löschen");
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="heading-serif text-2xl text-foreground">
            Newsletter-Abonnenten
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {subscribers?.length ?? 0} Abonnenten
          </p>
        </div>
        {subscribers && subscribers.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyAll}
            className="border-border/60 hover:border-accent/60"
            data-ocid="admin.subscribers.copy_all_button"
          >
            <Copy className="w-3.5 h-3.5 mr-1.5" />
            Alle kopieren
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {["a", "b", "c", "d", "e"].map((k) => (
            <Skeleton key={k} className="h-12 w-full bg-secondary" />
          ))}
        </div>
      ) : !subscribers || subscribers.length === 0 ? (
        <div
          className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground"
          data-ocid="admin.subscribers.empty_state"
        >
          <Mail className="w-8 h-8 opacity-40" />
          <p className="text-sm">Noch keine Abonnenten</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {subscribers.map((email) => (
            <li
              key={email}
              className="flex items-center justify-between bg-card border border-border/40 rounded px-4 py-3"
              data-ocid={`admin.subscriber.${email}`}
            >
              <span className="text-sm font-mono text-foreground/80 truncate">
                {email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(email)}
                disabled={deleteMutation.isPending}
                className="text-muted-foreground hover:text-destructive shrink-0 ml-3"
                aria-label={`${email} löschen`}
                data-ocid="admin.subscriber.delete_button"
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
