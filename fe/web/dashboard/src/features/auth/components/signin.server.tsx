import { SigninClient } from "./signin.client";

interface SigninServerProps {
  locale: string;
}

export default function SigninServer({ locale }: SigninServerProps) {
  return <SigninClient />;
}
