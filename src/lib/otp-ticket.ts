import { createHmac, timingSafeEqual } from "crypto";

// Ticket: xiriiriyaa requestId + lambarka. Server-ku keliya ayaa saxiixi kara (furaha = FARRIIN_API_SECRET).
// Sababta: Farriin /verify ma hubiyo lambarka, sidaas darteed qof kale lambar aan ahayn kiisa ma xaqiijin karo.
const key = () => {
  const s = process.env.FARRIIN_API_SECRET;
  if (!s) throw new Error("FARRIIN_NOT_CONFIGURED");
  return "sahan-otp-ticket|" + s;
};

const mac = (requestId: string, phone: string) =>
  createHmac("sha256", key()).update(`${requestId}|${phone}`).digest("base64url");

export const signTicket = (requestId: string, phone: string) => mac(requestId, phone);

export function checkTicket(requestId: string, phone: string, ticket: string): boolean {
  const good = Buffer.from(mac(requestId, phone));
  const got = Buffer.from(ticket);
  return good.length === got.length && timingSafeEqual(good, got);
}
