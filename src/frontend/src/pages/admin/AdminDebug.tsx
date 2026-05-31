import { Badge } from "@/components/ui/badge";
import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { createActor } from "../../backend";
import { useCollectionMetadata, useTotalSupply } from "../../hooks/useQueries";
import { ADMIN_PRINCIPALS } from "../../lib/auth-utils";

export function AdminDebug() {
  const { identity, loginStatus } = useInternetIdentity();
  const { actor, isFetching } = useActor(createActor);
  const { data: collectionMeta } = useCollectionMetadata();
  const { data: totalSupply } = useTotalSupply();

  const principalStr = identity?.getPrincipal().toString() ?? "—";
  const isRealIdentity =
    !!principalStr && principalStr !== "2vxsx-fae" && principalStr !== "—";
  const isAdmin = isRealIdentity && ADMIN_PRINCIPALS.has(principalStr);

  const rows = [
    { label: "Login Status", value: loginStatus },
    { label: "Principal ID", value: principalStr },
    {
      label: "Is Admin",
      value: isAdmin ? "✓ Yes" : isRealIdentity ? "✗ No" : "—",
    },
    {
      label: "Actor Ready",
      value: !!actor && !isFetching ? "✓ Yes" : "Loading...",
    },
    {
      label: "Total Supply",
      value: totalSupply !== undefined ? totalSupply.toString() : "—",
    },
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 max-w-2xl">
      <h1 className="heading-serif text-2xl text-foreground mb-8">
        Debug Information
      </h1>

      <div className="bg-card border border-border/40 rounded overflow-hidden mb-8">
        <table className="w-full text-sm">
          <tbody>
            {rows.map(({ label, value }) => (
              <tr
                key={label}
                className="border-b border-border/20 last:border-0"
              >
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs w-1/3">
                  {label}
                </td>
                <td className="px-4 py-3 text-foreground font-mono text-xs break-all">
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mb-8">
        <h2 className="heading-serif text-base text-foreground mb-3">
          Admin Principals
        </h2>
        <div className="space-y-1.5">
          {Array.from(ADMIN_PRINCIPALS).map((p) => (
            <div
              key={p}
              className="flex items-center gap-2 bg-muted/30 rounded px-3 py-2"
            >
              <span className="font-mono text-xs text-foreground/70 break-all flex-1">
                {p}
              </span>
              {p === principalStr && (
                <Badge className="bg-accent text-accent-foreground text-[0.6rem] shrink-0">
                  YOU
                </Badge>
              )}
            </div>
          ))}
        </div>
      </div>

      {collectionMeta && collectionMeta.length > 0 && (
        <div>
          <h2 className="heading-serif text-base text-foreground mb-3">
            Collection Metadata
          </h2>
          <div className="bg-card border border-border/40 rounded overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                {collectionMeta.map(([key, val]) => (
                  <tr
                    key={key}
                    className="border-b border-border/20 last:border-0"
                  >
                    <td className="px-4 py-2 text-muted-foreground font-mono text-xs w-1/3">
                      {key}
                    </td>
                    <td className="px-4 py-2 text-foreground font-mono text-xs break-all">
                      {val.__kind__ === "Text"
                        ? val.Text
                        : val.__kind__ === "Nat"
                          ? val.Nat.toString()
                          : val.__kind__ === "Int"
                            ? val.Int.toString()
                            : JSON.stringify(val)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
