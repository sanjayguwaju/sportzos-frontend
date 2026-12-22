import { PageMeta } from "@/components/shared/page-meta";
import Error404 from "./index";

export default function Error404Page() {
  return (
    <div>
      <PageMeta
        title="404 Not Found | SportzOS — Sports Management Ecosystem"
        description="Page not found on SportzOS"
      />
      <Error404 />
    </div>
  );
}
