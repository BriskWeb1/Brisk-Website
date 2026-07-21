---
name: Brisk API auth setup
description: How the Brisk frontend authenticates with the API server — critical for all API calls to work.
---

## The problem
The API server (`artifacts/api-server`) uses Clerk's `clerkMiddleware` + `getAuth()` to verify every request. The frontend (`artifacts/brisk`) uses a generated `customFetch` client from `@workspace/api-client-react`. By default `customFetch` sends no auth token, so all API calls return **401 Unauthorized**.

Cookies alone don't reliably work because the API is on a different port (8080) routed through Replit's path proxy.

## The fix
`customFetch` supports `setAuthTokenGetter(fn)` which adds `Authorization: Bearer <token>` to every request. Wire it to Clerk's `getToken()` inside `App.tsx`:

```tsx
// App.tsx — inside <ClerkProvider>
function ApiClientSetup() {
  const { getToken, isSignedIn } = useAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  // useMemo is synchronous — token set before child queries fire
  useMemo(() => {
    if (isSignedIn) {
      setAuthTokenGetter(() => getTokenRef.current());
    } else if (isSignedIn === false) {
      setAuthTokenGetter(null);
    }
  }, [isSignedIn]);

  return null;
}
// Render <ApiClientSetup /> inside QueryClientProvider, before route tree
```

Import: `import { setAuthTokenGetter } from "@workspace/api-client-react";`
Import: `import { useAuth } from "@clerk/react";`

**Why:** Replit's path-based routing proxies `/api/*` to port 8080 (API server). From the browser, it's the same domain, but the `customFetch` library doesn't include cookies or Bearer tokens by default.

**How to apply:** Any time a new web artifact needs to call the API server, add this component inside ClerkProvider.

## Global error feedback
`queryClient.ts` uses `MutationCache.onError` to show a toast for any failed mutation. `toast()` from `@/hooks/use-toast` is a module-level function — safe to call outside React components.
