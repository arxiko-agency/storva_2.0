import { createFileRoute, redirect } from "@tanstack/react-router";

// The old /pricing page was replaced by the new home page; keep the address working.
export const Route = createFileRoute("/pricing")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "pricing" });
  },
});
