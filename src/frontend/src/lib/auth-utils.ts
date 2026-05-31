import { useInternetIdentity } from "@caffeineai/core-infrastructure";

export const ADMIN_PRINCIPALS = new Set([
  "uorkh-nazas-r5n3p-kj44w-gwm4i-liaj3-jqjll-ws44w-7dlve-3mshw-sae",
  "kcznz-vfjcj-xmtzc-aw23m-th6f7-43fd3-ytu3i-ot3ig-nuwnj-oba6h-fqe",
  "d5t6k-adjdl-ak3tk-xi2mp-lpwl2-wx2mt-35n2k-xy7nd-l5kbv-cyb6v-mqe",
  "3v75a-wjltj-sunb6-sasdr-dqqeh-ckksg-tchoh-dhopt-ufuqd-fiezq-kqe",
  "22kws-4bakc-bygdt-7v6cz-zd6xa-asw3m-bzgau-fxyln-7hljo-vlcp3-kqe",
]);

export function useAuth() {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();

  const principalStr = identity?.getPrincipal().toString() ?? null;
  // Anonymous principal is "2vxsx-fae" — not a real logged-in user
  const isAuthenticated = !!principalStr && principalStr !== "2vxsx-fae";
  const principal = isAuthenticated ? principalStr : null;

  return {
    isAuthenticated,
    login,
    logout: clear,
    principal,
    isLoggingIn,
    isInitializing,
  };
}
