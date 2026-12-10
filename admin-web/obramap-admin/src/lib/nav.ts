import {
  LayoutDashboard, ClipboardCheck, FileWarning, EyeOff, Images, HardHat, BadgeCheck, Users,
  CreditCard, Megaphone, Star, Coins, ListChecks, Scale, ShieldCheck, type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string; label: string; icon: LucideIcon; badge?: number;
  /** Solo lo ve el Super administrador. */
  superOnly?: boolean;
};
export type NavGroup = { titulo?: string; items: NavItem[] };

export const NAV: NavGroup[] = [
  { items: [{ href: "/", label: "Inicio", icon: LayoutDashboard }] },
  {
    titulo: "Contenido",
    items: [
      { href: "/moderacion", label: "Moderación", icon: ClipboardCheck, badge: 9 },
      { href: "/reclamos", label: "Reclamos de obra", icon: FileWarning, badge: 2 },
      { href: "/retiros", label: "Pedidos de retiro", icon: EyeOff, badge: 2 },
      { href: "/fotos", label: "Limpieza de fotos", icon: Images },
    ],
  },
  {
    titulo: "Usuarios",
    items: [
      { href: "/relevadores", label: "Relevadores", icon: HardHat, badge: 3 },
      { href: "/verificaciones", label: "Verificación de registros", icon: BadgeCheck, badge: 4 },
      { href: "/usuarios", label: "Usuarios y bloqueos", icon: Users },
    ],
  },
  {
    titulo: "Comercial",
    items: [
      { href: "/suscriptores", label: "Suscriptores y precios", icon: CreditCard },
      { href: "/meta-ads", label: "Meta Ads", icon: Megaphone, badge: 3 },
      { href: "/destacados", label: "Destacados", icon: Star, badge: 2 },
    ],
  },
  {
    titulo: "Configuración",
    items: [
      { href: "/valores", label: "Valores para relevadores", icon: Coins },
      { href: "/listas", label: "Listas configurables", icon: ListChecks },
      { href: "/legales", label: "Textos legales", icon: Scale },
      { href: "/administradores", label: "Administradores", icon: ShieldCheck, superOnly: true },
    ],
  },
];

