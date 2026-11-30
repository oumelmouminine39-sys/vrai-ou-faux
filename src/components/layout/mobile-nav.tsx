"use client";

import { Menu } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Direction } from "@/lib/i18n/config";
import type { NavItem } from "@/lib/navigation";

type MobileNavProps = {
  items: NavItem[];
  dir: Direction;
  labels: {
    openMenu: string;
    menuTitle: string;
    navigation: string;
    close: string;
  };
};

/**
 * Menu mobile (écrans < 768 px) : bouton + panneau latéral.
 *
 * Accessibilité (assurée par Radix Dialog, sous le composant Sheet) :
 * le focus est piégé dans le panneau, Échap le ferme, et le focus revient
 * sur le bouton à la fermeture. Le panneau s'ouvre du côté « fin de ligne » :
 * à droite en français, à gauche en arabe.
 */
export function MobileNav({ items, dir, labels }: MobileNavProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="size-11"
          aria-label={labels.openMenu}
        >
          <Menu aria-hidden="true" className="size-5" />
        </Button>
      </SheetTrigger>

      <SheetContent
        side={dir === "rtl" ? "left" : "right"}
        closeLabel={labels.close}
        aria-describedby={undefined}
        className="w-[min(20rem,85vw)] gap-0 bg-background"
      >
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="font-heading text-h3 text-primary">
            {labels.menuTitle}
          </SheetTitle>
        </SheetHeader>

        <nav aria-label={labels.navigation} className="px-3 pt-4">
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href}>
                <SheetClose asChild>
                  <Link
                    href={item.href}
                    className="flex min-h-12 items-center rounded-lg px-3 text-lead text-foreground transition-colors duration-(--duration-fast) hover:bg-muted hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
