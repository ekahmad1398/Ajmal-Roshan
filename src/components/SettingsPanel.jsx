import {
  Image,
  LockKeyhole,
  MapPin,
  Palette,
  Phone,
  Router,
  Rows2,
  UserRound,
  WalletCards,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";

const inputClassName = "h-10 rounded-md border-white/10 bg-slate-950/45 px-3 text-sm text-slate-100 shadow-none placeholder:text-slate-500 focus-visible:border-sky-400/60 focus-visible:ring-1 focus-visible:ring-sky-400/20";
const selectClassName = "h-10 w-full rounded-md border-white/10 bg-slate-950/45 px-3 text-sm text-slate-100 shadow-none focus-visible:border-sky-400/60 focus-visible:ring-1 focus-visible:ring-sky-400/20";
function Field({ icon: Icon, label, htmlFor, children, className = "" }) {
  return (
    <div className={`min-w-0 space-y-2 ${className}`}>
      <Label htmlFor={htmlFor} className="gap-2 text-sm font-semibold text-slate-300">
        {Icon && <Icon className="size-[18px] text-sky-300" aria-hidden="true" />}
        {label}
      </Label>
      {children}
    </div>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-sky-300/15 bg-sky-400/10 text-sky-300">
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>
      <div>
        <h3 className="text-base font-bold text-slate-100">{title}</h3>
        <p className="mt-1 text-sm leading-5 text-slate-400">{description}</p>
      </div>
    </div>
  );
}

const standardTextColors = [
  ["Black", "#000000"], ["White", "#FFFFFF"], ["Navy", "#001E73"], ["Blue", "#2563EB"],
  ["Red", "#EF4444"], ["Green", "#16A34A"], ["Orange", "#F97316"], ["Yellow", "#EAB308"],
  ["Purple", "#9333EA"], ["Pink", "#EC4899"], ["Gray", "#6B7280"], ["Brown", "#92400E"],
];
const customTextColorsStorageKey = "ajmal-roshan-card-custom-text-colors";

function TextColorPicker({ name, value, label, defaultColor, customColors, onAddCustomColor, onSelectChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftColor, setDraftColor] = useState(value || defaultColor);

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label={`Choose ${label} text color`}
        aria-expanded={isOpen}
        onClick={() => {
          setDraftColor(value || defaultColor);
          setIsOpen((open) => !open);
        }}
        className="flex h-10 items-center gap-1.5 rounded-md border border-white/10 bg-slate-950/45 px-2 text-[11px] text-slate-300 hover:bg-white/10"
      >
        <span className="size-4 rounded-full border border-white/35" style={{ backgroundColor: value || defaultColor }} />
        Color
      </button>
      {isOpen && (
        <div className="absolute right-0 top-full z-[60] mt-2 w-52 rounded-lg border border-white/10 bg-slate-900 p-2.5 shadow-xl">
          <p className="mb-2 text-[11px] font-medium text-slate-400">{label} text color</p>
          <div className="grid grid-cols-6 gap-2">
            {standardTextColors.map(([colorName, color]) => (
              <button
                key={color}
                type="button"
                title={`${colorName} ${color}`}
                aria-label={`${colorName} for ${label}`}
                aria-pressed={(value || "").toUpperCase() === color}
                onClick={() => {
                  onSelectChange(name, color);
                  setIsOpen(false);
                }}
                className={`size-6 rounded-full border ${(value || "").toUpperCase() === color ? "border-white ring-2 ring-sky-300/60" : "border-white/25"}`}
                style={{ backgroundColor: color }}
              />
            ))}
            {customColors.map((color) => (
              <button
                key={color}
                type="button"
                title={`Custom ${color}`}
                aria-label={`Custom color ${color} for ${label}`}
                aria-pressed={(value || "").toUpperCase() === color}
                onClick={() => {
                  onSelectChange(name, color);
                  setIsOpen(false);
                }}
                className={`size-6 rounded-full border ${(value || "").toUpperCase() === color ? "border-white ring-2 ring-sky-300/60" : "border-white/25"}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
            <button
              type="button"
              onClick={() => {
                onSelectChange(name, "");
                setIsOpen(false);
              }}
              className="text-xs text-slate-300 hover:text-white"
            >
              Default
            </button>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                aria-label={`Choose a custom color for ${label}`}
                value={draftColor}
                onChange={(event) => setDraftColor(event.target.value)}
                className="size-7 cursor-pointer rounded border border-white/20 bg-transparent p-0.5"
              />
              <button
                type="button"
                onClick={() => {
                  onAddCustomColor(draftColor);
                  onSelectChange(name, draftColor);
                  setIsOpen(false);
                }}
                className="rounded-md border border-white/10 px-2 py-1 text-xs text-slate-200 hover:bg-white/10"
              >
                Add color
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SettingsPanel({
  cardMeta,
  onMetaChange,
  onSelectChange,
  onLogoFile,
  onLeftLogoFile,
  onResetLogo,
  onResetLeftLogo,
  logoInputRef,
  leftLogoInputRef,
  defaultCompanyName,
  defaultLogoSrc,
  defaultSlogan,
}) {
  const isCompact = ["format2", "format3"].includes(cardMeta.cardFormat);
  const [customTextColors, setCustomTextColors] = useState(() => {
    try {
      if (typeof window === "undefined") return [];
      const savedColors = JSON.parse(window.localStorage.getItem(customTextColorsStorageKey) || "[]");
      return Array.isArray(savedColors)
        ? savedColors.filter((color) => typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color))
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(customTextColorsStorageKey, JSON.stringify(customTextColors));
    } catch {
      // Keep color selection usable if browser storage is disabled or full.
    }
  }, [customTextColors]);

  const addCustomTextColor = (color) => {
    setCustomTextColors((current) => current.includes(color.toUpperCase())
      ? current
      : [...current, color.toUpperCase()]);
  };

  const colorPickerProps = { customColors: customTextColors, onAddCustomColor: addCustomTextColor, onSelectChange };
  return (
    <Card className="settings-card gap-0 rounded-xl border-white/10 bg-slate-950/30 py-0 text-slate-100 shadow-none ring-0">
      <CardHeader className="gap-1.5 border-b border-white/[0.07] px-5 py-4 sm:px-6">
        <div dir="ltr">
          <CardTitle className="text-base font-bold text-white">Card settings</CardTitle>
          <CardDescription className="mt-1 text-sm text-slate-400">
            Complete the details below to prepare your cards for preview and printing.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 px-5 py-5 sm:px-6">
        <section className="space-y-4" dir="ltr">
          <SectionHeading
            icon={WalletCards}
            title="Card details"
            description="Set the company and package information shown on each card."
          />
          <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            {!isCompact && (
              <Field icon={UserRound} label="Company name" htmlFor="companyName">
                <Input
                  id="companyName"
                  name="companyName"
                  value={cardMeta.companyName}
                  onChange={onMetaChange}
                  placeholder={defaultCompanyName}
                  className={inputClassName}
                />
              </Field>
            )}
            <Field icon={WalletCards} label="Package name" htmlFor="packageName">
              <div className="flex min-w-0 items-center gap-2">
                <Input
                  id="packageName"
                  name="packageName"
                  value={cardMeta.packageName}
                  onChange={onMetaChange}
                  placeholder="e.g. Monthly plan"
                  className={inputClassName}
                />
                {isCompact && <TextColorPicker {...colorPickerProps} name="packageColor" value={cardMeta.packageColor} label="Package" defaultColor="#000000" />}
              </div>
            </Field>
            {isCompact && (
              <Field icon={WalletCards} label="Package price" htmlFor="price">
                <div className="flex items-center gap-2">
                  <Input
                    id="price"
                    name="price"
                    value={cardMeta.price}
                    onChange={onMetaChange}
                    dir="ltr"
                    placeholder="e.g. 200 AFN"
                    className={inputClassName}
                  />
                  <TextColorPicker {...colorPickerProps} name="priceColor" value={cardMeta.priceColor} label="Package price" defaultColor="#000000" />
                </div>
              </Field>
            )}
            {cardMeta.cardFormat === "format2" && (
              <Field icon={Router} label="IP address" htmlFor="ipAddress" className="sm:col-span-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Input
                    id="ipAddress"
                    name="ipAddress"
                    value={cardMeta.ipAddress}
                    onChange={onMetaChange}
                    dir="ltr"
                    placeholder="e.g. 10.11.12.13"
                    className={inputClassName}
                  />
                  <TextColorPicker {...colorPickerProps} name="ipColor" value={cardMeta.ipColor} label="IP address" defaultColor="#062460" />
                </div>
              </Field>
            )}
          </div>
        </section>

        <Separator className="bg-white/[0.08]" />

        <section className="space-y-4" dir="ltr">
          <SectionHeading
            icon={LockKeyhole}
            title="Account settings"
            description="Optionally pad usernames and passwords with leading zeroes."
          />
          <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            {[{ name: "usernameLength", label: "Username length" }, { name: "passwordLength", label: "Password length" }].map(({ name, label }) => (
              <Field key={name} icon={LockKeyhole} label={label} htmlFor={name}>
                <div className="flex items-center gap-2">
                  <Select value={cardMeta[name]} onValueChange={(value) => onSelectChange(name, value)}>
                    <SelectTrigger id={name} className={selectClassName} dir="ltr">
                      <SelectValue placeholder="No change" />
                    </SelectTrigger>
                    <SelectContent className="border-sky-200/15 bg-slate-900 text-slate-100">
                      <SelectItem value="4" className="text-sm">4 characters</SelectItem>
                      <SelectItem value="5" className="text-sm">5 characters</SelectItem>
                      <SelectItem value="6" className="text-sm">6 characters</SelectItem>
                      <SelectItem value="7" className="text-sm">7 characters</SelectItem>
                      <SelectItem value="8" className="text-sm">8 characters</SelectItem>
                    </SelectContent>
                  </Select>
                  {isCompact && (
                    <TextColorPicker
                      {...colorPickerProps}
                      name={name === "usernameLength" ? "usernameColor" : "passwordColor"}
                      value={name === "usernameLength" ? cardMeta.usernameColor : cardMeta.passwordColor}
                      label={name === "usernameLength" ? "Username" : "Password"}
                      defaultColor="#001e73"
                    />
                  )}
                </div>
              </Field>
            ))}
          </div>
        </section>

        <Separator className="bg-white/[0.08]" />

        <section className="space-y-4" dir="ltr">
          <SectionHeading
            icon={Palette}
            title="Card branding"
            description="Choose the logo, tagline, and colors for your card."
          />
          <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            <Field icon={Image} label="Card logo" htmlFor="logo-upload">
              <input
                ref={logoInputRef}
                id="logo-upload"
                type="file"
                accept="image/*"
                onChange={(event) => onLogoFile(event.target.files?.[0])}
                className="hidden"
              />
              <div className="flex h-10 min-w-0 items-center gap-2 rounded-md border border-white/10 bg-slate-950/45 p-1 ps-2.5">
                <span dir="ltr" className="min-w-0 flex-1 truncate text-sm text-slate-400">{cardMeta.logoName}</span>
                {cardMeta.logoSrc !== defaultLogoSrc && (
                  <Button type="button" variant="ghost" size="sm" onClick={onResetLogo} className="h-9 shrink-0 px-2.5 text-xs text-slate-400 hover:bg-red-400/10 hover:text-red-300">
                    Remove
                  </Button>
                )}
                <Button type="button" variant="outline" size="sm" onClick={() => logoInputRef.current?.click()} className="h-9 shrink-0 border-white/10 bg-white/[0.04] px-3 text-xs text-slate-100 hover:bg-white/10">
                  Choose file
                </Button>
              </div>
            </Field>

            {!isCompact && (
              <Field icon={Palette} label="Company tagline" htmlFor="slogan">
                <Input
                  id="slogan"
                  name="slogan"
                  value={cardMeta.slogan}
                  onChange={onMetaChange}
                  dir="ltr"
                  placeholder={defaultSlogan}
                  className={inputClassName}
                />
              </Field>
            )}

            {!isCompact && (
              <div className="space-y-3 rounded-md border border-white/10 bg-slate-950/35 p-3">
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="showLeftLogo" className="gap-2 text-sm font-semibold text-slate-300">
                    <Rows2 className="size-[18px] text-sky-300" aria-hidden="true" />
                    Show a second logo on the left
                  </Label>
                  <Checkbox
                    id="showLeftLogo"
                    checked={cardMeta.showLeftLogo}
                    onCheckedChange={(checked) => onSelectChange("showLeftLogo", checked === true)}
                    className="size-5 border-white/25 data-checked:border-sky-400 data-checked:bg-sky-500 data-checked:text-white"
                  />
                </div>
                {cardMeta.showLeftLogo && (
                  <div className="flex min-h-10 items-center gap-2 border-t border-white/[0.08] pt-3">
                    <input
                      ref={leftLogoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(event) => onLeftLogoFile(event.target.files?.[0])}
                      className="hidden"
                    />
                    <span dir="ltr" className="min-w-0 flex-1 truncate text-sm text-slate-400">{cardMeta.leftLogoName}</span>
                    {cardMeta.leftLogoSrc !== defaultLogoSrc && (
                      <Button type="button" variant="ghost" size="sm" onClick={onResetLeftLogo} className="h-9 shrink-0 px-2.5 text-xs text-slate-400 hover:bg-red-400/10 hover:text-red-300">
                        Remove
                      </Button>
                    )}
                    <Button type="button" variant="outline" size="sm" onClick={() => leftLogoInputRef.current?.click()} className="h-9 shrink-0 border-white/10 bg-white/[0.04] px-3 text-xs text-slate-100 hover:bg-white/10">
                      Choose file
                    </Button>
                  </div>
                )}
              </div>
            )}

            {!isCompact && (
              <Field icon={Palette} label="Card header color" htmlFor="headerColor">
                <div className="flex h-10 items-center gap-2.5 rounded-md border border-white/10 bg-slate-950/45 px-3">
                  <input
                    id="headerColor"
                    name="headerColor"
                    type="color"
                    value={cardMeta.headerColor}
                    onChange={onMetaChange}
                    className="size-8 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <Input
                    aria-label="Header color code"
                    name="headerColor"
                    value={cardMeta.headerColor}
                    onChange={onMetaChange}
                    dir="ltr"
                    className="h-8 border-0 bg-transparent px-1 font-mono text-sm uppercase text-slate-200 shadow-none focus-visible:ring-0"
                  />
                </div>
              </Field>
            )}
          </div>
        </section>

        <Separator className="bg-white/[0.08]" />

        <section className="space-y-4" dir="ltr">
          <SectionHeading
            icon={MapPin}
            title="Agency and contact"
            description="Contact details printed at the bottom of the card."
          />
          <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            <Field icon={UserRound} label="Agency name" htmlFor="agencyName">
              <div className="flex min-w-0 items-center gap-2">
                <Input
                  id="agencyName"
                  name="agencyName"
                  value={cardMeta.agencyName}
                  onChange={onMetaChange}
                  placeholder="Agency name"
                  className={inputClassName}
                />
                {isCompact && <TextColorPicker {...colorPickerProps} name="agencyColor" value={cardMeta.agencyColor} label="Agency" defaultColor="#001e73" />}
              </div>
            </Field>
            <Field icon={Phone} label="Contact number" htmlFor="phoneNumber">
              <div className="flex min-w-0 items-center gap-2">
                <Input
                  id="phoneNumber"
                  name="phoneNumber"
                  value={cardMeta.phoneNumber}
                  onChange={onMetaChange}
                  dir="ltr"
                  placeholder="07XXXXXXXX"
                  className={inputClassName}
                />
                {isCompact && <TextColorPicker {...colorPickerProps} name="phoneColor" value={cardMeta.phoneColor} label="Contact number" defaultColor="#001e73" />}
              </div>
            </Field>
          </div>
        </section>
      </CardContent>
    </Card>
  );
}
