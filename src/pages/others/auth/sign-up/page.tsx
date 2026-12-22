import { PageMeta } from "@/components/shared/page-meta";
import SignUp from "./index";

export default function SignUpPage() {
  return (
    <>
      <PageMeta
        title="Sign Up | SportzOS — Sports Management Ecosystem"
        description="Create an account on SportzOS Sports Management Ecosystem"
      />
      <SignUp />
    </>
  );
}
