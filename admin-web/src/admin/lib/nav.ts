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
  { items: [{ href: "/admin", label: "Inicio", icon: LayoutDashboard }] },
  {
    titulo: "Contenido",
    items: [
      { href: "/admin/moderacion", label: "Moderación", icon: ClipboardCheck, badge: 9 },
      { href: "/admin/reclamos", label: "Reclamos de obra", icon: FileWarning, badge: 2 },
      { href: "/admin/retiros", label: "Pedidos de retiro", icon: EyeOff, badge: 2 },
      { href: "/admin/fotos", label: "Limpieza de fotos", icon: Images },
    ],
  },
  {
    titulo: "Usuarios",
    items: [
      { href: "/admin/relevadores", label: "Relevadores", icon: HardHat, badge: 3 },
      { href: "/admin/verificaciones", label: "Verificación de registros", icon: BadgeCheck, badge: 4 },
      { href: "/admin/usuarios", label: "Usuarios y bloqueos", icon: Users },
    ],
  },
  {
    titulo: "Comercial",
    items: [
      { href: "/admin/suscriptores", label: "Suscriptores y precios", icon: CreditCard },
      { href: "/admin/meta-ads", label: "Meta Ads", icon: Megaphone, badge: 3 },
      { href: "/admin/destacados", label: "Destacados", icon: Star, badge: 2 },
    ],
  },
  {
    titulo: "Configuración",
    items: [
      { href: "/admin/valores", label: "Valores para relevadores", icon: Coins },
      { href: "/admin/listas", label: "Listas configurables", icon: ListChecks },
      { href: "/admin/legales", label: "Textos legales", icon: Scale },
      { href: "/admin/administradores", label: "Administradores", icon: ShieldCheck, superOnly: true },
    ],
  },
];

