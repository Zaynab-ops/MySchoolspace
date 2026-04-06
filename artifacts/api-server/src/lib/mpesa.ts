const CALLBACK_URL = process.env.MPESA_CALLBACK_URL ?? "";
const BASE_URL_SANDBOX = "https://sandbox.safaricom.co.ke";
const BASE_URL_PRODUCTION = "https://api.safaricom.co.ke";

export interface SchoolMpesaConfig {
  shortcode: string;
  consumerKey: string;
  consumerSecret: string;
  passkey: string;
  env: "sandbox" | "production";
  callbackUrl?: string;
}

function getBaseUrl(env: string) {
  return env === "production" ? BASE_URL_PRODUCTION : BASE_URL_SANDBOX;
}

async function getAccessToken(config: SchoolMpesaConfig): Promise<string> {
  const baseUrl = getBaseUrl(config.env);
  const credentials = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString("base64");
  const response = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${credentials}` },
  });
  if (!response.ok) throw new Error(`Token fetch failed: ${response.statusText}`);
  const data = await response.json() as { access_token: string };
  return data.access_token;
}

function getTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

export interface StkPushResult {
  success: boolean;
  checkoutRequestId?: string;
  merchantRequestId?: string;
  error?: string;
}

export async function initiateStkPush(
  phone: string,
  amount: number,
  accountRef: string,
  description: string,
  config: SchoolMpesaConfig,
): Promise<StkPushResult> {
  if (!config.consumerKey || !config.consumerSecret || !config.passkey || !config.shortcode) {
    return {
      success: false,
      error: "M-Pesa not configured for this school. Please add your Paybill, Consumer Key, Consumer Secret and Passkey in School Settings.",
    };
  }

  try {
    const baseUrl = getBaseUrl(config.env);
    const token = await getAccessToken(config);
    const timestamp = getTimestamp();
    const password = Buffer.from(`${config.shortcode}${config.passkey}${timestamp}`).toString("base64");
    const normalizedPhone = phone.replace(/^0/, "254").replace(/^\+/, "");
    const callbackUrl = config.callbackUrl || CALLBACK_URL || "https://example.com/api/mpesa/callback";

    const body = {
      BusinessShortCode: config.shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.ceil(amount),
      PartyA: normalizedPhone,
      PartyB: config.shortcode,
      PhoneNumber: normalizedPhone,
      CallBackURL: callbackUrl,
      AccountReference: accountRef,
      TransactionDesc: description,
    };

    const response = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json() as Record<string, string>;

    if (data.ResponseCode === "0") {
      return {
        success: true,
        checkoutRequestId: data.CheckoutRequestID,
        merchantRequestId: data.MerchantRequestID,
      };
    }
    return { success: false, error: data.ResponseDescription ?? "STK push failed" };
  } catch (err) {
    return { success: false, error: (err as Error).message };
  }
}
