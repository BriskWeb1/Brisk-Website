import { useEffect, useRef, useMemo } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useAuth } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { queryClient } from "@/lib/queryClient";
import { ThemeProvider } from "@/lib/theme";
import { setAuthTokenGetter } from "@workspace/api-client-react";

import Landing from "@/pages/Landing";
import Pricing from "@/pages/Pricing";
import FAQ from "@/pages/FAQ";
import Contact from "@/pages/Contact";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import NotFound from "@/pages/not-found";

import JoinProject from "@/pages/JoinProject";
import DashboardHome from "@/pages/dashboard/DashboardHome";
import Projects from "@/pages/dashboard/Projects";
import ProjectDetail from "@/pages/dashboard/ProjectDetail";
import Tasks from "@/pages/dashboard/Tasks";
import Calendar from "@/pages/dashboard/Calendar";
import Meetings from "@/pages/dashboard/Meetings";
import Finance from "@/pages/dashboard/Finance";
import Invoices from "@/pages/dashboard/Invoices";
import Employees from "@/pages/dashboard/Employees";
import Clients from "@/pages/dashboard/Clients";
import Notes from "@/pages/dashboard/Notes";
import Notifications from "@/pages/dashboard/Notifications";
import Billing from "@/pages/dashboard/Billing";
import Settings from "@/pages/dashboard/Settings";

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY');
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.png`,
  },
  variables: {
    colorPrimary: "#111111",
    colorForeground: "#111111",
    colorMutedForeground: "#666666",
    colorBackground: "#FFFFFF",
    colorInput: "#FAFAFA",
    colorInputForeground: "#111111",
    colorNeutral: "#EAEAEA",
    colorDanger: "#DC2626",
    fontFamily: "Inter, sans-serif",
    borderRadius: "0.875rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-sm border border-[#EAEAEA]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-[#111111]",
    headerSubtitle: "text-[#666666]",
    socialButtonsBlockButtonText: "text-[#111111] font-medium",
    formFieldLabel: "text-[#111111]",
    footerActionLink: "text-[#111111] hover:text-[#222222]",
    footerActionText: "text-[#666666]",
    dividerText: "text-[#666666]",
    formButtonPrimary: "bg-[#111111] hover:bg-[#222222] text-white",
  },
};

const AUTH_FEATURES = [
  { label: "Projects, tasks & kanban — all in one place" },
  { label: "Financial hub with invoices & analytics" },
  { label: "Team directory, meetings & client portal" },
  { label: "Fast, secure, and works the way you think" },
];

function AuthLayout({ children, headline, sub }: {
  children: React.ReactNode;
  headline: string;
  sub: string;
}) {
  return (
    <div className="min-h-[100dvh] flex">
      {/* Left — dark brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] bg-[#111] p-12 shrink-0 relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-white/[0.02] blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-white/[0.03] blur-[80px] pointer-events-none" />

        {/* Top: logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0">
            <img src={`${basePath}/logo.png`} alt="Brisk" className="w-full h-full object-cover" />
          </div>
          <span className="text-white font-extrabold text-lg tracking-tight">Brisk</span>
        </div>

        {/* Middle: headline + feature list */}
        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="text-2xl font-extrabold text-white leading-snug mb-2" style={{ letterSpacing: "-0.4px" }}>
              {headline}
            </h2>
            <p className="text-sm text-white/40 leading-relaxed">{sub}</p>
          </div>
          <ul className="space-y-3.5">
            {AUTH_FEATURES.map((f) => (
              <li key={f.label} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                  <svg className="w-2.5 h-2.5 text-white/70" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4l2.5 2.5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
                <span className="text-sm text-white/60 leading-snug">{f.label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom: copyright */}
        <p className="text-white/20 text-xs relative z-10">© 2026 Brisk Inc. All rights reserved.</p>
      </div>

      {/* Right — Clerk form */}
      <div className="flex-1 flex items-center justify-center bg-[#F7F7F7] px-4 py-12">
        <div className="w-full max-w-[480px]">
          <div className="flex lg:hidden items-center gap-3 justify-center mb-8">
            <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0">
              <img src={`${basePath}/logo.png`} alt="Brisk" className="w-full h-full object-cover" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-[#111]">Brisk</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function SignInPage() {
  return (
    <AuthLayout
      headline="The workspace your team will actually use."
      sub="Everything from projects to finances to clients — in one beautifully fast platform."
    >
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </AuthLayout>
  );
}

function SignUpPage() {
  return (
    <AuthLayout
      headline="Built for how ambitious teams work."
      sub="Unify your projects, finances, team, and clients. No switching tabs. No wasted time."
    >
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </AuthLayout>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <Landing />
      </Show>
    </>
  );
}

function DashboardRoutes() {
  return (
    <>
      <Show when="signed-in">
        <Switch>
          <Route path="/dashboard" component={DashboardHome} />
          <Route path="/dashboard/projects" component={Projects} />
          <Route path="/dashboard/projects/:id" component={ProjectDetail} />
          <Route path="/dashboard/tasks" component={Tasks} />
          <Route path="/dashboard/calendar" component={Calendar} />
          <Route path="/dashboard/meetings" component={Meetings} />
          <Route path="/dashboard/finance" component={Finance} />
          <Route path="/dashboard/invoices" component={Invoices} />
          <Route path="/dashboard/employees" component={Employees} />
          <Route path="/dashboard/clients" component={Clients} />
          <Route path="/dashboard/notes" component={Notes} />
          <Route path="/dashboard/notifications" component={Notifications} />
          <Route path="/dashboard/billing" component={Billing} />
          <Route path="/dashboard/settings" component={Settings} />
          <Route component={NotFound} />
        </Switch>
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

/**
 * Wires Clerk's session token into the shared API client so that every
 * request generated by @workspace/api-client-react carries an
 * `Authorization: Bearer <token>` header.  Must live inside <ClerkProvider>.
 */
function ApiClientSetup() {
  const { getToken, isSignedIn } = useAuth();
  // Keep a ref so the getter closure always calls the latest getToken
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  // useMemo runs synchronously during render — the token getter is set before
  // any child query hook fires, avoiding a race with the first API call.
  useMemo(() => {
    if (isSignedIn) {
      setAuthTokenGetter(() => getTokenRef.current());
    } else if (isSignedIn === false) {
      setAuthTokenGetter(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn]);

  return null;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ApiClientSetup />
          <ClerkQueryClientCacheInvalidator />
          <Switch>
            <Route path="/" component={HomeRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />

            <Route path="/pricing" component={Pricing} />
            <Route path="/faq" component={FAQ} />
            <Route path="/contact" component={Contact} />
            <Route path="/privacy" component={Privacy} />
            <Route path="/terms" component={Terms} />

            <Route path="/dashboard/*?" component={DashboardRoutes} />
            <Route path="/join/:token" component={JoinProject} />

            <Route component={NotFound} />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <ThemeProvider>
      <WouterRouter base={basePath}>
        <ClerkProviderWithRoutes />
      </WouterRouter>
    </ThemeProvider>
  );
}

export default App;
