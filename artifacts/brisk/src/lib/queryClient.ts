import { QueryClient, MutationCache } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError(error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong. Please try again.";
      // Suppress 401 noise — the user will be redirected to sign in
      if (message.includes("401") || message.includes("Unauthorized")) return;
      toast({ title: "Error", description: message, variant: "destructive" });
    },
  }),
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});
