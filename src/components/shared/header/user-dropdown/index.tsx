import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useAuth } from "@/contexts";
import { useChangeLocale, useLocale, useTranslations } from "@/i18n";
import { getLanguage, languages } from "@/i18n/languages";
import type { Locale } from "@/i18n/routing";
import {
  CalendarIcon,
  ChevronDownIcon,
  DollarIcon,
  GlobeIcon,
  LogOutIcon,
  UserCircleIcon,
} from "@/icons";
import { cn, getInitials } from "@/utils";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

export default function UserDropdown() {
  const t = useTranslations("userDropdown");
  const locale = useLocale() as Locale;
  const navigate = useNavigate();
  const changeLocale = useChangeLocale();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const currentLang = getLanguage(locale);
  const CurrentFlagIcon = currentLang.FlagIcon;

  const handleSelectLanguage = (id: Locale) => {
    changeLocale(id);
    navigate(pathname, { replace: true });
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger className="dropdown-toggle flex items-center text-gray-700 dark:text-gray-400">
        {user?.avatar ? (
          <span className="me-3 h-10 w-10 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
            <img src={user.avatar} alt={user.name} className="size-10 object-cover" />
          </span>
        ) : (
          <span className="me-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold text-white">
            {getInitials(user?.name || "U")}
          </span>
        )}

        <span className="me-1 block text-sm font-medium text-gray-800 dark:text-gray-200">
          {user?.name?.split(" ")[0] || "Account"}
        </span>

        <ChevronDownIcon
          className={cn(
            "size-5 text-gray-500 duration-200 dark:text-gray-400",
            isOpen ? "rotate-180" : "rotate-0"
          )}
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={12} className="w-65 p-3">
        <div className="px-3 py-2">
          <span className="block text-sm font-semibold text-gray-800 dark:text-white">
            {user?.name}
          </span>
          <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-gray-400">
            {user?.email}
          </span>
          {user?.role && (
            <span className="mt-1.5 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium capitalize text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              {user.role.replace("_", " ")}
            </span>
          )}
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link to="/profile" />}>
          <UserCircleIcon className="size-5" />
          Profile &amp; Security
        </DropdownMenuItem>

        <DropdownMenuItem render={<Link to="/bookings" />}>
          <CalendarIcon className="size-5" />
          My Bookings
        </DropdownMenuItem>

        <DropdownMenuItem render={<Link to="/payments" />}>
          <DollarIcon className="size-5" />
          Payments &amp; Refunds
        </DropdownMenuItem>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <GlobeIcon className="size-5" />
            <span>{t("language")}</span>
            <Badge
              variant="light"
              color="gray"
              size="sm"
              className="ms-auto me-1 h-auto gap-1.5 border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-700 text-shadow-none dark:border-gray-800 dark:bg-white/3 dark:text-gray-300 dark:text-shadow-none [&>svg]:size-3.5"
            >
              <span>{currentLang.shortName}</span>
              <CurrentFlagIcon className="size-3.5 shrink-0 overflow-hidden rounded-full" />
            </Badge>
          </DropdownMenuSubTrigger>

          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-56 p-2">
              {languages.map((language) => {
                const isSelected = locale === language.id;
                const FlagIcon = language.FlagIcon;

                return (
                  <DropdownMenuItem
                    key={language.id}
                    onClick={() => handleSelectLanguage(language.id)}
                    className={cn(
                      "flex items-center justify-between gap-2",
                      isSelected &&
                        "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full transition-opacity",
                          isSelected
                            ? "bg-brand-500 opacity-100 dark:bg-brand-400"
                            : "opacity-0"
                        )}
                      />
                      <FlagIcon className="size-5 shrink-0 overflow-hidden rounded-full" />
                      <span className="truncate">{language.name}</span>
                    </span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            logout();
            navigate("/signin");
          }}
        >
          <LogOutIcon />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
