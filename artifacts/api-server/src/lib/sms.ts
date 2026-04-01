const AFRICAS_TALKING_API_KEY = process.env.AFRICAS_TALKING_API_KEY || "YOUR_API_KEY_HERE";
const AFRICAS_TALKING_USERNAME = process.env.AFRICAS_TALKING_USERNAME || "sandbox";
const AFRICAS_TALKING_SENDER_ID = process.env.AFRICAS_TALKING_SENDER_ID || "";

export interface SmsResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function sendSms(phone: string, message: string): Promise<SmsResult> {
  try {
    const url = "https://api.africastalking.com/version1/messaging";
    const body = new URLSearchParams({
      username: AFRICAS_TALKING_USERNAME,
      to: phone,
      message,
      ...(AFRICAS_TALKING_SENDER_ID ? { from: AFRICAS_TALKING_SENDER_ID } : {}),
    });

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
        "apiKey": AFRICAS_TALKING_API_KEY,
      },
      body: body.toString(),
    });

    if (!response.ok) {
      const text = await response.text();
      return { success: false, error: `HTTP ${response.status}: ${text}` };
    }

    const data = await response.json() as { SMSMessageData?: { Recipients?: Array<{ status: string; messageId: string }> } };
    const recipient = data?.SMSMessageData?.Recipients?.[0];
    if (recipient?.status === "Success") {
      return { success: true, messageId: recipient.messageId };
    }
    return { success: false, error: recipient?.status || "Unknown error" };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}
