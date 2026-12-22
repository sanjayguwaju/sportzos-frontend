import { SidebarHeader } from "@/components/ui/sidebar";
import { cn } from "@/utils";
import { Link } from "react-router";

interface AppSidebarHeaderProps {
  showContent: boolean;
}

export default function AppSidebarHeader({ showContent }: AppSidebarHeaderProps) {
  return (
    <SidebarHeader className="px-5 pt-5 pb-8">
      <Link
        to="/"
        className={cn(
          "flex items-center gap-3",
          !showContent ? "justify-center" : "justify-start",
        )}
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-sm font-bold text-white shadow-xs">
          S
        </div>
        {showContent && (
          <div className="leading-tight">
            <span className="block text-lg font-bold tracking-tight text-gray-900 dark:text-white">
              SportzOS
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Sports Ecosystem
            </span>
          </div>
        )}
      </Link>
    </SidebarHeader>
  );
}
