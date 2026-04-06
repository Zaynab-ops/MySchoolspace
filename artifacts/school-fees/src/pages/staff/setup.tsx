import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { GraduationCap, Eye, EyeOff, CheckCircle2, Loader2, KeyRound, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const API = (path: string) => `${window.location.origin.replace(/:\d+$/, ":8080")}/api${path}`;

type TokenStatus = "loading" | "valid" | "used" | "expired" | "invalid";

interface TokenData {
  name: string;
  email: string | null;
  role: string;
}

export default function StaffSetupPage() {
  const { token } = useParams<{ token: string }>();
  const [, setLocation] = useLocation();

  const [tokenStatus, setTokenStatus] = useState<TokenStatus>("loading");
  const [tokenData, setTokenData] = useState<TokenData | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Validate token on mount
  useEffect(() => {
    if (!token) return;
    fetch(API(`/staff/setup/${token}`))
      .then(async (r) => {
        if (r.status === 410) {
          const body = await r.json();
          setTokenStatus(body.error?.toLowerCase().includes("already") ? "used" : "expired");
        } else if (r.ok) {
          const data = await r.json();
          setTokenData(data);
          setTokenStatus("valid");
        } else {
          setTokenStatus("invalid");
        }
      })
      .catch(() => setTokenStatus("invalid"));
  }, [token]);

  const strength = password.length === 0 ? 0
    : password.length < 8 ? 1
    : password.length < 12 && !/[^a-zA-Z0-9]/.test(password) ? 2
    : 3;

  const strengthLabel = ["", "Weak", "Fair", "Strong"];
  const strengthColor = ["", "bg-red-400", "bg-amber-400", "bg-emerald-500"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (password !== confirmPassword) { setError("Passwords don't match."); return; }

    setSubmitting(true);
    try {
      const res = await fetch(API(`/staff/setup/${token}`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setDone(true);
        setTimeout(() => setLocation("/teacher-login"), 3000);
      } else {
        const body = await res.json();
        setError(body.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-indigo-900 flex items-center justify-center shadow-lg">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          {/* Header */}
          <div className="bg-indigo-900 px-8 py-6">
            <h1 className="text-xl font-bold text-white">MySchoolspace</h1>
            <p className="text-indigo-300 text-sm mt-1">Account setup</p>
          </div>

          <div className="px-8 py-7">

            {/* Loading */}
            {tokenStatus === "loading" && (
              <div className="flex flex-col items-center gap-3 py-8">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                <p className="text-sm text-slate-400">Verifying your link…</p>
              </div>
            )}

            {/* Success state */}
            {done && (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">All set!</h2>
                  <p className="text-sm text-slate-500 mt-1">Your password has been created. Redirecting you to the login page…</p>
                </div>
                <Button onClick={() => setLocation("/teacher-login")} className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white">
                  Go to Login
                </Button>
              </div>
            )}

            {/* Token already used */}
            {tokenStatus === "used" && !done && (
              <div className="flex flex-col items-center gap-4 py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-slate-500" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-800">Link already used</h2>
                  <p className="text-sm text-slate-500 mt-1">Your account has already been set up. Go to the login page to sign in.</p>
                </div>
                <Button onClick={() => setLocation("/teacher-login")} variant="outline" className="mt-1">
                  Go to Login
                </Button>
              </div>
            )}

            {/* Token expired */}
            {tokenStatus === "expired" && (
              <div className="flex flex-col items-center gap-4 py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-800">Link expired</h2>
                  <p className="text-sm text-slate-500 mt-1">This setup link expired after 48 hours. Please ask your school admin to resend the invite.</p>
                </div>
              </div>
            )}

            {/* Token invalid */}
            {tokenStatus === "invalid" && (
              <div className="flex flex-col items-center gap-4 py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-800">Invalid link</h2>
                  <p className="text-sm text-slate-500 mt-1">This link is invalid or doesn't exist. Please check your email for the correct link.</p>
                </div>
              </div>
            )}

            {/* Valid form */}
            {tokenStatus === "valid" && tokenData && !done && (
              <>
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-slate-800">Hi, {tokenData.name.split(" ")[0]}!</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Set a password for your Teacher Portal account.
                    {tokenData.email && <> You'll log in with <strong>{tokenData.email}</strong>.</>}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label className="text-xs font-medium text-slate-600 mb-1.5 block">New Password</Label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        type={showPass ? "text" : "password"}
                        placeholder="At least 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-9 pr-10"
                        autoFocus
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {/* Strength bar */}
                    {password.length > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${strengthColor[strength]}`}
                            style={{ width: `${(strength / 3) * 100}%` }}
                          />
                        </div>
                        <span className={`text-xs font-medium ${strength === 1 ? "text-red-500" : strength === 2 ? "text-amber-600" : "text-emerald-600"}`}>
                          {strengthLabel[strength]}
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Confirm Password</Label>
                    <Input
                      type={showPass ? "text" : "password"}
                      placeholder="Repeat your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={confirmPassword && confirmPassword !== password ? "border-red-300" : ""}
                      required
                    />
                    {confirmPassword && confirmPassword !== password && (
                      <p className="text-xs text-red-500 mt-1">Passwords don't match</p>
                    )}
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                    disabled={submitting || password.length < 8 || password !== confirmPassword}
                  >
                    {submitting ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Setting password…</> : "Set Password & Activate Account"}
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          © {new Date().getFullYear()} MySchoolspace · Secure account setup
        </p>
      </div>
    </div>
  );
}
