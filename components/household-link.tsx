"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconUsers } from "./icons";

export function HouseholdLink() {
  const path = usePathname();
  return (
    <Link href="/tulha" className="household-toggle" aria-current={path === "/tulha" ? "page" : undefined}>
      <IconUsers />
      <span className="household-toggle-label">Minha tulha</span>
    </Link>
  );
}
