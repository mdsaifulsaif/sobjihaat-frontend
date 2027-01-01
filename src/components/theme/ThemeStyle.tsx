import { serverFetch } from "@/services/api";

// dashboard এর Theme — server থেকেই page এ বসে, তাই খোলার সময় পুরনো রং ঝলক দেয় না
const DEFAULTS = {
  primaryColor: "#1F4D3A",
  accentColor: "#9A3F1B",
  backgroundColor: "#FFFFFF",
  surfaceColor: "#F6F3EC",
  textPrimary: "#17261E",
  textSecondary: "#3E4A41",
  fontFamily: "Plus Jakarta Sans",
};
type Theme = typeof DEFAULTS;

const FONTS = ["Plus Jakarta Sans", "Poppins", "Inter", "DM Sans", "Manrope", "Hind Siliguri", "Noto Sans Bengali"];
const HEX = /^#[0-9a-f]{6}$/i;

// backend যাচাই করে, তবু CSS এ বসানোর আগে আবার দেখা হয়
const clean = (raw: Partial<Theme> | undefined): Theme => {
  const theme = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS) as (keyof Theme)[]) {
    const value = String(raw?.[key] ?? "");
    if (key === "fontFamily") theme.fontFamily = FONTS.includes(value) ? value : DEFAULTS.fontFamily;
    else if (HEX.test(value)) theme[key] = value;
  }
  return theme;
};

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const mix = (color: string, percent: number, base: string) => `color-mix(in srgb, ${color} ${percent}%, ${base})`;

export default async function ThemeStyle() {
  const res = await serverFetch<{ data?: Partial<Theme> }>("/settings/theme", { tags: ["theme"] });
  const t = clean(res?.data);
  const vars: string[] = [];

  // design এর রং থাকলে globals.css এর হুবহু মানই চলে — বদলালে বাকি হালকা রং গুলো এখান থেকে বানানো হয়
  if (!same(t.primaryColor, DEFAULTS.primaryColor)) {
    const p = t.primaryColor;
    vars.push(
      `--mm-green:${p}`,
      `--mm-green-dark:${mix(p, 80, "#000")}`,
      `--mm-sage:${mix(p, 11, "#fff")}`,
      `--mm-sage-2:${mix(p, 17, "#fff")}`,
      `--mm-sage-3:${mix(p, 25, "#fff")}`,
      `--mm-mint:${mix(p, 32, "#fff")}`,
    );
  }
  if (!same(t.accentColor, DEFAULTS.accentColor)) vars.push(`--mm-rust:${t.accentColor}`);
  if (!same(t.backgroundColor, DEFAULTS.backgroundColor)) vars.push(`--mm-bg:${t.backgroundColor}`);
  if (!same(t.surfaceColor, DEFAULTS.surfaceColor)) vars.push(`--mm-cream:${t.surfaceColor}`);
  if (!same(t.textPrimary, DEFAULTS.textPrimary)) vars.push(`--mm-ink:${t.textPrimary}`);
  if (!same(t.textSecondary, DEFAULTS.textSecondary)) {
    vars.push(`--mm-text-2:${t.textSecondary}`, `--mm-muted:${mix(t.textSecondary, 78, "#fff")}`);
  }
  const customFont = t.fontFamily !== DEFAULTS.fontFamily;
  if (customFont) {
    const stack = `'${t.fontFamily}', var(--font-jakarta), system-ui, sans-serif`;
    vars.push(`--mm-font:${stack}`, `--font-family:${stack}`, `--font-heading:${stack}`);
  }

  if (!vars.length) return null;
  const family = t.fontFamily.replace(/ /g, "+");
  return (
    <>
      {customFont && <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${family}:wght@400;500;600;700&display=swap`} />}
      <style>{`:root{${vars.join(";")}}`}</style>
    </>
  );
}
