import { API_DOCS_URL } from "@/api/axios";

export default function SidebarWidget() {
  return (
    <div className="mx-auto rounded-2xl bg-gray-50 px-4 py-5 text-center dark:bg-white/3">
      <h3 className="mb-1.5 text-sm font-semibold text-gray-900 dark:text-white">
        SportzOS API Docs
      </h3>
      <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
        Explore endpoints, schemas, and test requests with Scalar.
      </p>
      <a
        href={API_DOCS_URL}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center rounded-lg bg-brand-500 p-2.5 text-xs font-medium text-white hover:bg-brand-600"
      >
        Open API Reference
      </a>
    </div>
  );
}
