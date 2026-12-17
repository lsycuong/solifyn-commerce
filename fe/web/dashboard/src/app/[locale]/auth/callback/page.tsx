import { cookies } from "next/headers";
import AuthCallbackClient from "./callbackClient";

export default async function AuthCallbackPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("solifyn_token")?.value || null;
  return <AuthCallbackClient serverToken={token} />;
}
