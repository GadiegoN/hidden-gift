"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  UserCircleIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const isActive = (path: string) =>
    pathname === path ? "text-blue-600" : "text-gray-500";

  return (
    <div className="flex flex-col w-11/12 lg:w-xl mx-auto">
      <div className="flex-1 pb-20 px-4 pt-6">{children}</div>

      <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-md border-t py-2">
        <div className="flex justify-around items-center">
          <Link href="/dashboard" className="flex flex-col items-center">
            <HomeIcon className={`w-7 h-7 ${isActive("/dashboard")}`} />
            <span className="text-xs mt-1">Início</span>
          </Link>

          <Link href="/dashboard/groups" className="flex flex-col items-center">
            <UserGroupIcon
              className={`w-7 h-7 ${isActive("/dashboard/groups")}`}
            />
            <span className="text-xs mt-1">Grupos</span>
          </Link>

          <Link
            href="/dashboard/profile"
            className="flex flex-col items-center"
          >
            <UserCircleIcon
              className={`w-7 h-7 ${isActive("/dashboard/profile")}`}
            />
            <span className="text-xs mt-1">Perfil</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
