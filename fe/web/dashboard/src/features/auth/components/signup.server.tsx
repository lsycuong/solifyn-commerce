import { SignupClient } from "./signup.client";

interface SignupServerProps {
  locale: string;
}

export default function SignupServer({ locale }: SignupServerProps) {
  return <SignupClient />;
}
