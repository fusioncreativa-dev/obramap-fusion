/**
 * Componentes base de ObraMap (app). Mismo sistema de diseño que el portal y el administrador web:
 * botones píldora, tarjetas de 16 px, campos de 48 px, Poppins en títulos e Inter en textos.
 */
import { router } from "expo-router";
import { Check, ChevronDown, ChevronLeft, Eye, EyeOff, Search, X, type LucideIcon } from "lucide-react-native";
import { useState, type ComponentProps, type ReactNode } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
  type TextProps,
  type ViewProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const C = {
  navy: "#002955",
  blue: "#01559a",
  green: "#07b231",
  ink: "#0f1e33",
  muted: "#5b6b80",
  line: "#e3e9f0",
  surface: "#f4f7fb",
  amber: "#f5b301",
  danger: "#d93a3a",
  white: "#ffffff",
};

export const shadow = {
  card: { boxShadow: "0 1px 2px rgba(0,41,85,0.06), 0 4px 16px rgba(0,41,85,0.06)" },
  float: { boxShadow: "0 8px 32px rgba(0,41,85,0.18)" },
};

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- Texto ---------- */

const COLOR_RE = /\btext-(ink|navy|white|muted|green|blue|danger|amber)/;
const SIZE_RE = /\btext-(\[\d|xs|sm|base|lg|xl|[2-9]xl)/;

/** Texto base (Inter). Pasá font-medium / font-semibold / font-bold para otros pesos. */
export function T({ className = "", ...p }: TextProps & { className?: string }) {
  return (
    <Text
      className={cn(!/\bfont-/.test(className) && "font-sans", !COLOR_RE.test(className) && "text-ink", !SIZE_RE.test(className) && "text-[15px]", className)}
      {...p}
    />
  );
}

/** Título (Poppins). */
export function H({ className = "", ...p }: TextProps & { className?: string }) {
  return (
    <Text
      accessibilityRole="header"
      className={cn(!/\bfont-/.test(className) && "font-display", !COLOR_RE.test(className) && "text-navy", !SIZE_RE.test(className) && "text-2xl", className)}
      {...p}
    />
  );
}

/* ---------- Botones ---------- */

type BtnVariant = "primary" | "secondary" | "outline" | "ghost" | "light" | "danger";
const btnBox: Record<BtnVariant, string> = {
  primary: "bg-green active:bg-green-600",
  secondary: "bg-navy active:bg-navy-700",
  outline: "border-2 border-navy bg-white active:bg-blue-50",
  ghost: "active:bg-blue-50",
  light: "bg-white active:bg-blue-50",
  danger: "border-2 border-danger bg-white active:bg-danger-50",
};
const btnText: Record<BtnVariant, string> = {
  primary: "text-white",
  secondary: "text-white",
  outline: "text-navy",
  ghost: "text-navy",
  light: "text-navy",
  danger: "text-danger",
};
const btnIcon: Record<BtnVariant, string> = {
  primary: C.white, secondary: C.white, outline: C.navy, ghost: C.navy, light: C.navy, danger: C.danger,
};
const btnSize = { sm: "h-9 px-4", md: "h-11 px-5", lg: "h-[52px] px-6" };
const btnTextSize = { sm: "text-sm", md: "text-[15px]", lg: "text-base" };

export function Button({
  children,
  variant = "primary",
  size = "lg",
  icon: Icon,
  iconRight: IconRight,
  loading,
  disabled,
  className = "",
  ...p
}: Omit<ComponentProps<typeof Pressable>, "children"> & {
  children: ReactNode;
  variant?: BtnVariant;
  size?: keyof typeof btnSize;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  loading?: boolean;
  className?: string;
}) {
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      className={cn("flex-row items-center justify-center gap-2 rounded-full", btnBox[variant], btnSize[size], off && "opacity-50", className)}
      {...p}
    >
      {loading ? (
        <ActivityIndicator color={btnIcon[variant]} />
      ) : (
        <>
          {Icon ? <Icon size={size === "sm" ? 16 : 19} color={btnIcon[variant]} /> : null}
          <Text numberOfLines={1} className={cn("font-semibold", btnText[variant], btnTextSize[size])}>{children}</Text>
          {IconRight ? <IconRight size={size === "sm" ? 16 : 19} color={btnIcon[variant]} /> : null}
        </>
      )}
    </Pressable>
  );
}

/** Botón de texto (enlace). */
export function TextLink({ children, onPress, className = "" }: { children: ReactNode; onPress?: () => void; className?: string }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8}>
      <Text className={cn("font-semibold text-blue text-[15px]", className)}>{children}</Text>
    </Pressable>
  );
}

/* ---------- Insignias y tarjetas ---------- */

type Tone = "blue" | "green" | "amber" | "navy" | "gray" | "danger";
const badgeBox: Record<Tone, string> = {
  blue: "bg-blue-50", green: "bg-green-50", amber: "bg-amber-50", navy: "bg-navy", gray: "bg-surface", danger: "bg-danger-50",
};
const badgeText: Record<Tone, string> = {
  blue: "text-blue", green: "text-green-600", amber: "text-amber-800", navy: "text-white", gray: "text-muted", danger: "text-danger",
};
const dotColor: Record<Tone, string> = {
  blue: C.blue, green: C.green, amber: C.amber, navy: C.white, gray: C.muted, danger: C.danger,
};

export function Badge({ tone = "blue", dot, children, className = "" }: { tone?: Tone; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <View className={cn("flex-row items-center gap-1.5 self-start rounded-full px-3 py-1", badgeBox[tone], className)}>
      {dot ? <View className="size-2 rounded-full" style={{ backgroundColor: dotColor[tone] }} /> : null}
      <Text className={cn("font-semibold text-xs", badgeText[tone])}>{children}</Text>
    </View>
  );
}

export function Card({ className = "", style, ...p }: ViewProps & { className?: string }) {
  return <View className={cn("rounded-card border border-line bg-white", className)} style={[shadow.card, style]} {...p} />;
}

/* ---------- Avisos ---------- */

const noticeBox: Record<Tone, string> = {
  blue: "bg-blue-50 border-blue-100", green: "bg-green-50 border-green-100", amber: "bg-amber-50 border-amber",
  navy: "bg-navy border-navy", gray: "bg-surface border-line", danger: "bg-danger-50 border-danger",
};

export function Notice({ tone = "blue", icon: Icon, title, children, className = "" }: { tone?: Tone; icon?: LucideIcon; title?: string; children?: ReactNode; className?: string }) {
  const ink = tone === "navy" ? "text-white" : tone === "amber" ? "text-amber-800" : badgeText[tone];
  return (
    <View className={cn("flex-row gap-3 rounded-2xl border p-3.5", noticeBox[tone], className)}>
      {Icon ? <Icon size={20} color={tone === "navy" ? C.white : tone === "amber" ? "#8a6400" : dotColor[tone]} /> : null}
      <View className="flex-1 gap-0.5">
        {title ? <Text className={cn("font-semibold text-[15px]", ink)}>{title}</Text> : null}
        {typeof children === "string" ? <Text className={cn("font-sans text-sm leading-5", tone === "navy" ? "text-white" : "text-ink")}>{children}</Text> : children}
      </View>
    </View>
  );
}

/* ---------- Formularios ---------- */

export function Field({ label, error, hint, optional, children, className = "" }: { label: string; error?: string; hint?: string; optional?: boolean; children: ReactNode; className?: string }) {
  return (
    <View className={cn("gap-1.5", className)}>
      <Text className="font-semibold text-sm text-navy">
        {label}
        {optional ? <Text className="font-sans text-muted"> (opcional)</Text> : null}
      </Text>
      {children}
      {error ? (
        <Text accessibilityRole="alert" className="font-medium text-[13px] text-danger">{error}</Text>
      ) : hint ? (
        <Text className="font-sans text-xs text-muted">{hint}</Text>
      ) : null}
    </View>
  );
}

export function Input({ invalid, icon: Icon, className = "", right, ...p }: ComponentProps<typeof TextInput> & { invalid?: boolean; icon?: LucideIcon; right?: ReactNode; className?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View
      className={cn(
        "h-12 flex-row items-center gap-2.5 rounded-field border bg-white px-4",
        invalid ? "border-danger" : focus ? "border-blue" : "border-line",
        className,
      )}
    >
      {Icon ? <Icon size={18} color={focus ? C.blue : C.muted} /> : null}
      <TextInput
        placeholderTextColor="#8d9aab"
        className="h-full flex-1 font-sans text-base text-ink"
        style={{ outlineStyle: "none" } as object}
        onFocus={(e) => { setFocus(true); p.onFocus?.(e); }}
        onBlur={(e) => { setFocus(false); p.onBlur?.(e); }}
        {...p}
      />
      {right}
    </View>
  );
}

export function PasswordInput(p: ComponentProps<typeof Input>) {
  const [show, setShow] = useState(false);
  return (
    <Input
      secureTextEntry={!show}
      autoCapitalize="none"
      autoComplete="password"
      right={
        <Pressable onPress={() => setShow(!show)} hitSlop={10} accessibilityLabel={show ? "Ocultar contraseña" : "Mostrar contraseña"}>
          {show ? <EyeOff size={19} color={C.muted} /> : <Eye size={19} color={C.muted} />}
        </Pressable>
      }
      {...p}
    />
  );
}

/** Selector: abre una hoja inferior con las opciones (con buscador si son muchas). */
export function Select<O extends string>({
  value,
  options,
  onChange,
  placeholder = "Elegí una opción",
  title,
  invalid,
  icon: Icon,
}: {
  value?: O | "";
  options: readonly O[];
  onChange: (v: O) => void;
  placeholder?: string;
  title: string;
  invalid?: boolean;
  icon?: LucideIcon;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const insets = useSafeAreaInsets();
  const list = q ? options.filter((o) => o.toLowerCase().includes(q.toLowerCase())) : options;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${value || placeholder}`}
        onPress={() => setOpen(true)}
        className={cn("h-12 flex-row items-center gap-2.5 rounded-field border bg-white px-4", invalid ? "border-danger" : "border-line")}
      >
        {Icon ? <Icon size={18} color={C.muted} /> : null}
        <Text numberOfLines={1} className={cn("flex-1 font-sans text-base", value ? "text-ink" : "text-[#8d9aab]")}>{value || placeholder}</Text>
        <ChevronDown size={18} color={C.muted} />
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 bg-navy/40" onPress={() => setOpen(false)} accessibilityLabel="Cerrar" />
        <View className="max-h-[75%] rounded-t-3xl bg-white" style={{ paddingBottom: insets.bottom + 8 }}>
          <View className="items-center pt-2.5"><View className="h-1 w-10 rounded-full bg-line" /></View>
          <View className="flex-row items-center justify-between px-5 pb-2 pt-3">
            <H className="text-lg">{title}</H>
            <Pressable onPress={() => setOpen(false)} hitSlop={10} accessibilityLabel="Cerrar"><X size={22} color={C.muted} /></Pressable>
          </View>
          {options.length > 8 ? (
            <View className="px-5 pb-2">
              <Input icon={Search} placeholder="Buscar" value={q} onChangeText={setQ} autoCorrect={false} />
            </View>
          ) : null}
          <FlatList
            data={list}
            keyExtractor={(o) => o}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const sel = item === value;
              return (
                <Pressable
                  onPress={() => { onChange(item); setOpen(false); setQ(""); }}
                  className={cn("mx-3 flex-row items-center justify-between rounded-xl px-3 py-3.5 active:bg-surface", sel && "bg-green-50")}
                >
                  <Text className={cn("text-base", sel ? "font-semibold text-green-600" : "font-sans text-ink")}>{item}</Text>
                  {sel ? <Check size={20} color={C.green} /> : null}
                </Pressable>
              );
            }}
            ListEmptyComponent={<T className="px-5 py-6 text-center text-muted">Sin resultados para “{q}”.</T>}
          />
        </View>
      </Modal>
    </>
  );
}

/** Opciones en píldoras (selección única). */
export function Chips<O extends string>({ value, options, onChange }: { value?: O | ""; options: readonly O[]; onChange: (v: O) => void }) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((o) => {
        const sel = o === value;
        return (
          <Pressable
            key={o}
            accessibilityRole="radio"
            accessibilityState={{ selected: sel }}
            onPress={() => onChange(o)}
            className={cn("h-10 justify-center rounded-full border px-4", sel ? "border-green bg-green" : "border-line bg-white active:bg-surface")}
          >
            <Text className={cn("font-semibold text-sm", sel ? "text-white" : "text-navy")}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Checkbox({ checked, onChange, children, invalid }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; invalid?: boolean }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={() => onChange(!checked)} className="flex-row items-start gap-3" hitSlop={6}>
      <View className={cn("mt-0.5 size-[22px] items-center justify-center rounded-md border-2", checked ? "border-green bg-green" : invalid ? "border-danger bg-white" : "border-line bg-white")}>
        {checked ? <Check size={15} color={C.white} strokeWidth={3} /> : null}
      </View>
      <View className="flex-1">{typeof children === "string" ? <T className="text-sm leading-5">{children}</T> : children}</View>
    </Pressable>
  );
}

export function Divider({ children }: { children?: ReactNode }) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-px flex-1 bg-line" />
      {children ? <T className="text-[13px] text-muted">{children}</T> : null}
      <View className="h-px flex-1 bg-line" />
    </View>
  );
}

export function GoogleButton({ children = "Continuar con Google", onPress }: { children?: ReactNode; onPress?: () => void }) {
  // El logo de Google va como imagen SVG en producción (react-native-svg); acá, una "G" de colores.
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="h-[52px] flex-row items-center justify-center gap-3 rounded-full border-2 border-line bg-white active:bg-surface">
      <Text className="font-display text-lg">
        <Text style={{ color: "#4285F4" }}>G</Text>
      </Text>
      <Text className="font-semibold text-base text-ink">{children}</Text>
    </Pressable>
  );
}

/* ---------- Estructura de pantalla ---------- */

/** Barra superior azul marino con volver, título y acción opcional. */
export function AppBar({ title, back = true, onBack, right, subtitle }: { title: string; back?: boolean; onBack?: () => void; right?: ReactNode; subtitle?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="bg-navy px-2 pb-3" style={{ paddingTop: insets.top + 8 }}>
      <View className="h-11 flex-row items-center">
        <View className="w-12 items-start">
          {back ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver"
              onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")))}
              className="size-11 items-center justify-center rounded-full active:bg-white/10"
            >
              <ChevronLeft size={26} color={C.white} />
            </Pressable>
          ) : null}
        </View>
        <View className="flex-1 items-center">
          <Text numberOfLines={1} className="font-display-semi text-lg text-white">{title}</Text>
          {subtitle ? <Text className="font-sans text-xs text-white/70">{subtitle}</Text> : null}
        </View>
        <View className="w-12 items-end">{right}</View>
      </View>
    </View>
  );
}

/** Estado vacío: borde punteado, mensaje y acción. */
export function Empty({ icon: Icon, title, children, action }: { icon?: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <View className="items-center gap-2 rounded-card border-2 border-dashed border-line bg-white px-6 py-8">
      {Icon ? <View className="mb-1 size-12 items-center justify-center rounded-full bg-surface"><Icon size={22} color={C.muted} /></View> : null}
      <Text className="text-center font-display-semi text-base text-navy">{title}</Text>
      {children ? <T className="text-center text-sm text-muted">{children}</T> : null}
      {action ? <View className="mt-2">{action}</View> : null}
    </View>
  );
}
