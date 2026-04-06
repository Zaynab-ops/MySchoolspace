import { useState, useEffect } from "react";
import {
  useGetMySchool,
  useUpdateMySchool,
  useUpdateSchoolMpesa,
  getGetMySchoolQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2, Smartphone, CheckCircle2, Loader2, Eye, EyeOff,
  AlertTriangle, Info,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: school, isPending } = useGetMySchool();
  const updateSchool = useUpdateMySchool();
  const updateMpesa = useUpdateSchoolMpesa();

  // School info form
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // M-Pesa form
  const [shortcode, setShortcode] = useState("");
  const [consumerKey, setConsumerKey] = useState("");
  const [consumerSecret, setConsumerSecret] = useState("");
  const [passkey, setPasskey] = useState("");
  const [mpesaEnv, setMpesaEnv] = useState("sandbox");
  const [callbackUrl, setCallbackUrl] = useState("");

  // Show/hide sensitive fields
  const [showConsumerKey, setShowConsumerKey] = useState(false);
  const [showConsumerSecret, setShowConsumerSecret] = useState(false);
  const [showPasskey, setShowPasskey] = useState(false);

  useEffect(() => {
    if (school) {
      setName(school.name ?? "");
      setAddress(school.address ?? "");
      setPhone(school.phone ?? "");
      setEmail(school.email ?? "");
      setShortcode(school.mpesaShortcode ?? "");
      setConsumerKey(school.mpesaConsumerKey ?? "");
      setConsumerSecret(school.mpesaConsumerSecret ?? "");
      setPasskey(school.mpesaPasskey ?? "");
      setMpesaEnv(school.mpesaEnv ?? "sandbox");
      setCallbackUrl(school.mpesaCallbackUrl ?? "");
    }
  }, [school]);

  function handleSchoolSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateSchool.mutate(
      { data: { name, address, phone, email } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMySchoolQueryKey() });
          toast({ title: "School info updated", description: "Your school details have been saved." });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to update school info" }),
      }
    );
  }

  function handleMpesaSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateMpesa.mutate(
      {
        data: {
          mpesaShortcode: shortcode,
          mpesaConsumerKey: consumerKey,
          mpesaConsumerSecret: consumerSecret,
          mpesaPasskey: passkey,
          mpesaEnv,
          mpesaCallbackUrl: callbackUrl,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMySchoolQueryKey() });
          toast({ title: "M-Pesa settings saved", description: "Your school's M-Pesa credentials have been updated." });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to save M-Pesa settings" }),
      }
    );
  }

  const isMpesaConfigured = !!(school?.mpesaShortcode && school?.mpesaConsumerKey && school?.mpesaPasskey);

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">School Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your school's profile and payment configuration.
        </p>
      </div>

      {/* ── School Info ── */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            School Information
          </CardTitle>
          <CardDescription>
            Basic details about your school shown across the portal.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="space-y-4">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : (
            <form onSubmit={handleSchoolSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="school-name">School Name *</Label>
                  <Input id="school-name" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="school-phone">Phone Number</Label>
                  <Input id="school-phone" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+254XXXXXXXXX" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="school-email">Email Address</Label>
                <Input id="school-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="school@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="school-address">Address</Label>
                <Input id="school-address" value={address} onChange={e => setAddress(e.target.value)} placeholder="P.O. Box 1234, Nairobi" />
              </div>
              <Button type="submit" disabled={updateSchool.isPending}>
                {updateSchool.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</> : "Save School Info"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {/* ── M-Pesa Settings ── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-green-600" />
              M-Pesa Configuration
            </CardTitle>
            {isMpesaConfigured ? (
              <Badge className="bg-green-100 text-green-800 border-green-200 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Configured
              </Badge>
            ) : (
              <Badge variant="outline" className="text-orange-600 border-orange-300 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> Not configured
              </Badge>
            )}
          </div>
          <CardDescription>
            Each school connects its own Safaricom Paybill. Parents pay directly into your school's account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Info banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">How to get these credentials</p>
              <ol className="list-decimal list-inside space-y-1 text-blue-700">
                <li>Register at <strong>developer.safaricom.co.ke</strong></li>
                <li>Create an app and get your Consumer Key & Secret</li>
                <li>Contact Safaricom Business to get your Paybill & Passkey</li>
                <li>Use <strong>Sandbox</strong> first to test with fake money</li>
              </ol>
            </div>
          </div>

          <form onSubmit={handleMpesaSubmit} className="space-y-5">
            {/* Environment toggle */}
            <div className="space-y-2">
              <Label>Environment</Label>
              <Select value={mpesaEnv} onValueChange={setMpesaEnv}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandbox">Sandbox (Testing)</SelectItem>
                  <SelectItem value="production">Production (Live)</SelectItem>
                </SelectContent>
              </Select>
              {mpesaEnv === "sandbox" && (
                <p className="text-xs text-muted-foreground">
                  Sandbox uses fake money — safe for testing. Switch to Production when you're ready to go live.
                </p>
              )}
              {mpesaEnv === "production" && (
                <p className="text-xs text-orange-600 font-medium">
                  ⚠️ Production mode — payments will use real money.
                </p>
              )}
            </div>

            <Separator />

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="shortcode">Paybill / Shortcode *</Label>
                <Input
                  id="shortcode"
                  value={shortcode}
                  onChange={e => setShortcode(e.target.value)}
                  placeholder="e.g. 174379"
                />
                <p className="text-xs text-muted-foreground">Your school's M-Pesa Paybill number</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="callback-url">Callback URL</Label>
                <Input
                  id="callback-url"
                  value={callbackUrl}
                  onChange={e => setCallbackUrl(e.target.value)}
                  placeholder="https://yourdomain.com/api/mpesa/callback"
                />
                <p className="text-xs text-muted-foreground">Leave blank to use the system default</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="consumer-key">Consumer Key</Label>
              <div className="relative">
                <Input
                  id="consumer-key"
                  type={showConsumerKey ? "text" : "password"}
                  value={consumerKey}
                  onChange={e => setConsumerKey(e.target.value)}
                  placeholder="From developer.safaricom.co.ke"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConsumerKey(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConsumerKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="consumer-secret">Consumer Secret</Label>
              <div className="relative">
                <Input
                  id="consumer-secret"
                  type={showConsumerSecret ? "text" : "password"}
                  value={consumerSecret}
                  onChange={e => setConsumerSecret(e.target.value)}
                  placeholder="From developer.safaricom.co.ke"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConsumerSecret(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConsumerSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="passkey">Lipa Na M-Pesa Passkey</Label>
              <div className="relative">
                <Input
                  id="passkey"
                  type={showPasskey ? "text" : "password"}
                  value={passkey}
                  onChange={e => setPasskey(e.target.value)}
                  placeholder="From Safaricom Business"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPasskey(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPasskey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white font-semibold"
              disabled={updateMpesa.isPending}
            >
              {updateMpesa.isPending
                ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</>
                : <><Smartphone className="mr-2 h-4 w-4" />Save M-Pesa Settings</>
              }
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
