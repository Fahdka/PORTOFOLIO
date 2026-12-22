"use client";

import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { useSmartNavigation } from "@/lib/navigation";

type SmartLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

export function SmartLink({ href, onClick, ...props }: SmartLinkProps) {
  const { handleLinkClick } = useSmartNavigation();

  return (
    <Link
      href={href}
      onClick={handleLinkClick(href, onClick)}
      {...props}
    />
  );
}
