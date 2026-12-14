import {
  LayoutDashboard, ClipboardCheck, FileWarning, EyeOff, Images, HardHat, BadgeCheck, Users,
  CreditCard, Megaphone, Star, Coins, ListChecks, Scale, ShieldCheck, Building2, Wallet, type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string; label: string; icon: LucideIcon; badge?: number;
  /** Solo lo ve el Super administrador. */
  superOnly?: boolean;
};
export type NavGroup = { titulo?: string; items: NavItem[] };

export const NAV: NavGroup[] = [
  { items: [{ href: "/acc-adm", label: "Inicio", icon: LayoutDashboard }] },
  {
    titulo: "Contenido",
    items: [
      { href: "/acc-adm/obras", label: "Obras", icon: Building2 },
      { href: "/acc-adm/moderacion", label: "Moderación", icon: ClipboardCheck, badge: 9 },
      { href: "/acc-adm/reclamos", label: "Reclamos de obra", icon: FileWarning, badge: 2 },
      { href: "/acc-adm/retiros", label: "Pedidos de retiro", icon: EyeOff, badge: 2 },
      { href: "/acc-adm/fotos", label: "Limpieza de fotos", icon: Images },
    ],
  },
  {
    titulo: "Usuarios",
    items: [
      { href: "/acc-adm/relevadores", label: "Relevadores", icon: HardHat, badge: 3 },
      { href: "/acc-adm/verificaciones", label: "Verificación de registros", icon: BadgeCheck, badge: 4 },
      { href: "/acc-adm/usuarios", label: "Usuarios y bloqueos", icon: Users },
      { href: "/acc-adm/administradores", label: "Administradores", icon: ShieldCheck, superOnly: true },
    ],
  },
  {
    titulo: "Comercial",
    items: [
      { href: "/acc-adm/suscriptores", label: "Suscriptores y precios", icon: CreditCard },
      { href: "/acc-adm/meta-ads", label: "Meta Ads", icon: Megaphone, badge: 3 },
      { href: "/acc-adm/destacados", label: "Destacados", icon: Star, badge: 2 },
    ],
  },
  {
    titulo: "Configuración",
    items: [
      { href: "/acc-adm/valores", label: "Valores para relevadores", icon: Coins },
      { href: "/acc-adm/listas", label: "Listas configurables", icon: ListChecks },
      { href: "/acc-adm/legales", label: "Textos legales", icon: Scale },
      { href: "/acc-adm/mercadopago", label: "Mercado Pago", icon: Wallet, superOnly: true },
    ],
  },
];

