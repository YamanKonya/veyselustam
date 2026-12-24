import { firebaseConfig } from "@/lib/firebaseConfig";

// Server side: is this request from the signed-in shop owner?

/** Firestore checks the sign-in token and the rules let a user read only their own
 *  admins document, so a 200 here means "signed in as an admin". */
export const isAdminToken = async (token: string) => {
  try {
    const uid = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).user_id;
    if (typeof uid !== "string" || !/^[A-Za-z0-9]{10,128}$/.test(uid)) return false;
    const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/admins/${uid}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
};

/** The same check for a request's "Authorization: Bearer <token>" header. */
export const isAdminRequest = async (req: Request) => {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return !!token && (await isAdminToken(token));
};
