import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { motion } from "framer-motion";
import { Users, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
const API = "/api"; // root-relative — same as the generated API client hooks

interface InviteInfo {
  projectId: number;
  projectName: string;
  defaultRole: string;
}

export default function JoinProject() {
  const [, params] = useRoute("/join/:token");
  const token = params?.token ?? "";
  const { isSignedIn, isLoaded, getToken } = useAuth();
  const [, navigate] = useLocation();

  const [info, setInfo] = useState<InviteInfo | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(true);
  const [joining, setJoining] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetch(`${API}/invite/${encodeURIComponent(token)}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error);
        else setInfo(data as InviteInfo);
      })
      .catch(() => setError("Could not load invite. It may have expired."))
      .finally(() => setLoadingInfo(false));
  }, [token]);

  const handleJoin = async () => {
    if (!isSignedIn) {
      navigate(`/sign-in`);
      return;
    }
    setJoining(true);
    try {
      const jwt = await getToken();
      const r = await fetch(`${API}/invite/${encodeURIComponent(token)}/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
      });
      const data = await r.json();
      if (!r.ok) setError(data.error || "Failed to join.");
      else setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setJoining(false);
    }
  };

  if (!isLoaded || loadingInfo) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="bg-white border border-[#E5E7EB] rounded-2xl shadow-[0_1px_6px_rgba(0,0,0,0.06)] p-10 w-full max-w-md text-center"
      >
        {error ? (
          <>
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <XCircle className="w-6 h-6 text-red-500" />
            </div>
            <h2 className="text-lg font-bold text-[#111] mb-2">Invite Invalid</h2>
            <p className="text-[13px] text-gray-400 mb-6">{error}</p>
            <Button variant="outline" onClick={() => navigate("/")}>Go Home</Button>
          </>
        ) : done ? (
          <>
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-6 h-6 text-green-500" />
            </div>
            <h2 className="text-lg font-bold text-[#111] mb-2">You're in!</h2>
            <p className="text-[13px] text-gray-400 mb-6">
              You've joined <strong>{info?.projectName}</strong> as a <strong>{info?.defaultRole}</strong>.
            </p>
            <Button
              className="bg-[#111] text-white hover:bg-[#222] rounded-xl"
              onClick={() => navigate(info?.projectId ? `/dashboard/projects/${info.projectId}` : "/dashboard")}
            >
              Open Project
            </Button>
          </>
        ) : (
          <>
            <div className="w-12 h-12 bg-[#F7F7F7] border border-[#E5E7EB] rounded-full flex items-center justify-center mx-auto mb-5">
              <Users className="w-6 h-6 text-[#111]" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1">
              You're invited to
            </p>
            <h2 className="text-2xl font-extrabold text-[#111] mb-2" style={{ letterSpacing: "-0.4px" }}>
              {info?.projectName}
            </h2>
            <p className="text-[13px] text-gray-400 mb-8">
              You'll join as a{" "}
              <span className="font-semibold text-[#111]">{info?.defaultRole}</span>.
              {!isSignedIn && " Sign in or create an account to continue."}
            </p>
            <Button
              className="w-full bg-[#111] text-white hover:bg-[#222] rounded-xl h-11 font-semibold"
              onClick={handleJoin}
              disabled={joining}
            >
              {joining && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {isSignedIn ? "Join Project" : "Sign In & Join"}
            </Button>
          </>
        )}
      </motion.div>
    </div>
  );
}
