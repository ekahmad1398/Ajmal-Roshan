import React, {
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Palette,
  Printer,
  Rows2,
  UploadCloud,
  X,
} from "lucide-react";
import { FaHeart } from "react-icons/fa";
import { Analytics } from "@vercel/analytics/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CardList, { CARDS_PER_PAGE, COMPACT_CARDS_PER_PAGE } from "./components/CardList";
import SettingsPanel from "./components/SettingsPanel";

const defaultCompanyName = "Ajmal Roshan Internet Services";
const defaultCardCompanyName = "شرکت خدمات انترنتی اجمل روشان";
const defaultLogoSrc = "/logo.png";
const defaultSlogan = "Ajmal Roshan Fastest Forever";
const backgroundPalette = [
  ["زرد", "#FFFF00"], ["سبز", "#008000"], ["آبی", "#0000FF"], ["سرخ", "#FF0000"],
  ["سیاه", "#000000"], ["صورتی", "#FFC0CB"], ["بنفش", "#800080"], ["نارنجی", "#FFA500"],
  ["فیروزه‌ای", "#40E0D0"], ["تصواری", "#A52A2A"], ["خاکستری", "#808080"], ["سفید", "#FFFFFF"],
  ["زیتونی", "#808000"], ["نیلی", "#4B0082"], ["نقره‌ای", "#C0C0C0"], ["طلایی", "#FFD700"],
  ["گلبهی", "#FA8072"], ["یاسی", "#E6E6FA"], ["شرابی", "#800020"], ["مرجانی", "#FF7F50"],
  ["خردلی", "#FFDB58"], ["زمردی", "#50C878"], ["سبز نعناعی", "#98FF98"], ["آبی آسمانی", "#87CEEB"],
  ["سبز جنگلی", "#228B22"], ["هلویی", "#FFE5B4"], ["کرم", "#FFFDD0"], ["کهربایی", "#FFBF00"],
  ["سبز دریایی", "#2E8B57"], ["بنفش روشن", "#EE82EE"], ["صورتی پررنگ", "#FF1493"], ["آبی سرمه‌ای", "#000080"],
  ["آلویی", "#8E4585"], ["آبی سلطنتی", "#4169E1"], ["عاجی", "#FFFFF0"], ["برنزی", "#CD7F32"],
  ["آبی نیمه‌شب", "#191970"], ["سبز لیمویی", "#00FF00"], ["خاکی", "#F0E68C"], ["قرمز یاقوتی", "#E0115F"],
];

const padValueWithLeadingZeros = (value, targetLength) => {
  const valueText = String(value ?? "").trim();
  const desiredLength = Number(targetLength);
  const missingCharacters = desiredLength - Array.from(valueText).length;

  if (!valueText || !desiredLength || missingCharacters <= 0) {
    return value;
  }

  return `${"0".repeat(missingCharacters)}${valueText}`;
};

const initialFormState = {
  packageName: "",
  usernameLength: "",
  passwordLength: "",
  price: "",
  packageColor: "#38bdf8",
  ipAddress: "",
  agencyName: "",
  phoneNumber: "",
  companyName: defaultCardCompanyName,
  logoSrc: defaultLogoSrc,
  logoName: "logo.png",
  leftLogoSrc: defaultLogoSrc,
  leftLogoName: "logo.png",
  showLeftLogo: false,
  slogan: defaultSlogan,
  cardFormat: "format1",
  headerColor: "#062460",
  backgroundColor: "#e48a0c",
};

function App() {
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [cardMeta, setCardMeta] = useState(initialFormState);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [previewPage, setPreviewPage] = useState(0);
  const [isPrintReady, setIsPrintReady] = useState(false);
  const [isFormatChoiceVisible, setIsFormatChoiceVisible] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const leftLogoInputRef = useRef(null);
  const logoObjectUrlRef = useRef(null);
  const leftLogoObjectUrlRef = useRef(null);
  const dragCounterRef = useRef(0);
  const [isPreparingPrint, startPrintTransition] = useTransition();
  const deferredCardMeta = useDeferredValue(cardMeta);

  const handleFile = async (file) => {
    if (!file) {
      return;
    }

    setFileName(file.name);
    setUploadError("");
    setIsFormatChoiceVisible(true);

    try {
      const { parseExcel } = await import("./utils/parseExcel");
      parseExcel(file, (result) => {
        startTransition(() => {
          setRows(result);
          setIsPreviewVisible(false);
          setPreviewPage(0);
          setIsPrintReady(false);
          setUploadError(
            result.length === 0
              ? "No valid usernames or passwords were found. Check the Username and Password columns."
              : "",
          );
        });
      }, () => {
        setRows([]);
        setUploadError("The file could not be read. Choose a valid Excel or CSV file.");
      });
    } catch {
      setRows([]);
      setUploadError("The file could not be read. Choose a valid Excel or CSV file.");
    }
  };

  const handleMetaChange = (event) => {
    const { checked, name, type, value } = event.target;
    const nextValue = type === "checkbox" ? checked : type === "text" ? value.toUpperCase() : value;

    setCardMeta((current) => {
      if (name === "cardFormat" && nextValue === "format2") {
        return {
          ...current,
          cardFormat: nextValue,
          headerColor: "#001e73",
          backgroundColor: "#fe6004",
        };
      }

      return { ...current, [name]: nextValue };
    });
  };

  const revokeSelectedLogo = useCallback(() => {
    if (logoObjectUrlRef.current) {
      URL.revokeObjectURL(logoObjectUrlRef.current);
      logoObjectUrlRef.current = null;
    }
  }, []);

  const revokeSelectedLeftLogo = useCallback(() => {
    if (leftLogoObjectUrlRef.current) {
      URL.revokeObjectURL(leftLogoObjectUrlRef.current);
      leftLogoObjectUrlRef.current = null;
    }
  }, []);

  const handleLogoFile = (file) => {
    if (!file) {
      return;
    }

    revokeSelectedLogo();

    const logoSrc = URL.createObjectURL(file);
    logoObjectUrlRef.current = logoSrc;

    setCardMeta((current) => ({
      ...current,
      logoSrc,
      logoName: file.name,
    }));
  };

  const handleLeftLogoFile = (file) => {
    if (!file) {
      return;
    }

    revokeSelectedLeftLogo();

    const leftLogoSrc = URL.createObjectURL(file);
    leftLogoObjectUrlRef.current = leftLogoSrc;

    setCardMeta((current) => ({
      ...current,
      leftLogoSrc,
      leftLogoName: file.name,
    }));
  };

  const resetLogo = () => {
    revokeSelectedLogo();
    setCardMeta((current) => ({
      ...current,
      logoSrc: defaultLogoSrc,
      logoName: "logo.png",
    }));

    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  };

  const resetLeftLogo = () => {
    revokeSelectedLeftLogo();
    setCardMeta((current) => ({
      ...current,
      leftLogoSrc: defaultLogoSrc,
      leftLogoName: "logo.png",
    }));

    if (leftLogoInputRef.current) {
      leftLogoInputRef.current.value = "";
    }
  };

  const clearFile = () => {
    revokeSelectedLogo();
    revokeSelectedLeftLogo();
    setRows([]);
    setFileName("");
    setCardMeta(initialFormState);
    setIsDragActive(false);
    setIsPreviewVisible(false);
    setPreviewPage(0);
    setIsPrintReady(false);
    setIsFormatChoiceVisible(false);
    setUploadError("");
    dragCounterRef.current = 0;

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }

    if (leftLogoInputRef.current) {
      leftLogoInputRef.current.value = "";
    }
  };

  const handlePrint = () => {
    if (rows.length === 0) {
      return;
    }

    if (isPrintReady) {
      window.print();
      return;
    }

    startPrintTransition(() => {
      setIsPrintReady(true);
    });
  };

  useEffect(() => {
    if (!isPrintReady) {
      return undefined;
    }

    let nestedFrameId = 0;
    const frameId = window.requestAnimationFrame(() => {
      nestedFrameId = window.requestAnimationFrame(() => {
        window.print();
      });
    });

    return () => {
      window.cancelAnimationFrame(frameId);

      if (nestedFrameId) {
        window.cancelAnimationFrame(nestedFrameId);
      }
    };
  }, [isPrintReady]);

  useEffect(() => {
    const handleAfterPrint = () => {
      setIsPrintReady(false);
    };

    window.addEventListener("afterprint", handleAfterPrint);

    return () => {
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, []);

  useEffect(() => () => {
    revokeSelectedLogo();
    revokeSelectedLeftLogo();
  }, [revokeSelectedLogo, revokeSelectedLeftLogo]);

  const handleDragEnter = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragCounterRef.current += 1;
    setIsDragActive(true);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "copy";
    setIsDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragCounterRef.current = Math.max(dragCounterRef.current - 1, 0);

    if (dragCounterRef.current === 0) {
      setIsDragActive(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragActive(false);

    const file = event.dataTransfer.files?.[0];
    handleFile(file);
  };

  const shouldRenderCards = isPreviewVisible || isPrintReady;
  const cards = useMemo(
    () =>
      shouldRenderCards ? rows.map((item, index) => ({
        ...item,
        username: padValueWithLeadingZeros(item.username, deferredCardMeta.usernameLength),
        password: padValueWithLeadingZeros(item.password, deferredCardMeta.passwordLength),
        package: deferredCardMeta.packageName.trim() || item.package || "بدون بسته",
        price: deferredCardMeta.price.trim(),
        packageColor: deferredCardMeta.packageColor,
        ipAddress: deferredCardMeta.ipAddress.trim(),
        agencyName: deferredCardMeta.agencyName.trim() || "نمایندگی ثبت نشده",
        phoneNumber: deferredCardMeta.phoneNumber.trim() || "شماره تماس ثبت نشده",
        companyName: deferredCardMeta.companyName.trim() || defaultCardCompanyName,
        logoSrc: deferredCardMeta.logoSrc || defaultLogoSrc,
        leftLogoSrc: deferredCardMeta.leftLogoSrc || defaultLogoSrc,
        showLeftLogo: deferredCardMeta.showLeftLogo,
        slogan: deferredCardMeta.slogan.trim() || defaultSlogan,
        cardFormat: deferredCardMeta.cardFormat,
        serialNumber: `#${index + 1}`,
      })) : [],
    [
      rows,
      shouldRenderCards,
      deferredCardMeta.packageName,
      deferredCardMeta.usernameLength,
      deferredCardMeta.passwordLength,
      deferredCardMeta.price,
      deferredCardMeta.packageColor,
      deferredCardMeta.ipAddress,
      deferredCardMeta.agencyName,
      deferredCardMeta.phoneNumber,
      deferredCardMeta.companyName,
      deferredCardMeta.logoSrc,
      deferredCardMeta.leftLogoSrc,
      deferredCardMeta.showLeftLogo,
      deferredCardMeta.slogan,
      deferredCardMeta.cardFormat,
    ],
  );

  const previewPageCount = Math.ceil(
    rows.length / (cardMeta.cardFormat === "format2" ? COMPACT_CARDS_PER_PAGE : CARDS_PER_PAGE),
  );

  const showPreview = () => {
    setPreviewPage(0);
    startTransition(() => {
      setIsPreviewVisible(true);
    });
  };

  const chooseCardFormat = (cardFormat) => {
    setCardMeta((current) => ({
      ...current,
      cardFormat,
      ...(cardFormat === "format2"
        ? { headerColor: "#001e73", backgroundColor: "#fe6004" }
        : {}),
    }));
    setIsFormatChoiceVisible(false);
  };

  const pageStyle = useMemo(
    () => ({
      "--theme-accent": deferredCardMeta.backgroundColor,
      "--theme-header": deferredCardMeta.headerColor,
    }),
    [deferredCardMeta.backgroundColor, deferredCardMeta.headerColor],
  );
  const fileExtension = fileName.split(".").pop()?.toUpperCase() || "—";
  const companyDisplayName = cardMeta.companyName === defaultCardCompanyName
    ? defaultCompanyName
    : cardMeta.companyName || defaultCompanyName;

  return (
    <div dir="ltr" className="app-shell dark flex min-h-screen flex-col font-sans text-slate-100" style={pageStyle}>
      <header className="screen-only sticky top-0 z-30 border-b border-sky-300/20 bg-slate-950/80 shadow-sm shadow-black/20 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 md:h-16 md:flex-row md:items-center md:justify-between md:gap-4 md:py-0">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[linear-gradient(135deg,var(--theme-header),var(--theme-accent))]">
                <img
                  src={cardMeta.logoSrc || defaultLogoSrc}
                  alt={companyDisplayName}
                  className="h-9 w-9 object-contain brightness-0 invert"
                />
              </div>
            </div>

            <div dir="ltr">
              <h1 className="text-lg font-semibold tracking-tight text-white">
                {companyDisplayName}
              </h1>
              <p className="text-xs tracking-[0.2em] text-sky-100/70">
                AJMAL ROSHAN FASTEST FOREVER
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <div className="relative flex h-10 items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-slate-300">
              <Palette className="h-[18px] w-[18px] text-sky-300" />
              <span dir="ltr" className="text-xs font-medium">
                Background color
              </span>
              <input
                name="backgroundColor"
                type="color"
                aria-label="Background color"
                value={cardMeta.backgroundColor}
                onChange={handleMetaChange}
                className="h-8 w-9 cursor-pointer rounded border border-white/10 bg-transparent"
              />
              <details className="relative">
                <summary className="cursor-pointer list-none rounded-md border border-white/10 px-2 py-1 text-xs text-slate-200 hover:bg-white/10">
                  Palette
                </summary>
                <div className="absolute right-0 top-full z-50 mt-2 grid w-64 grid-cols-4 gap-1.5 rounded-xl border border-white/10 bg-slate-900 p-2 shadow-xl">
                  {backgroundPalette.map(([name, color]) => (
                    <button
                      key={color}
                      type="button"
                      title={`${name} ${color}`}
                      aria-label={`${name} ${color}`}
                      onClick={() => setCardMeta((current) => ({ ...current, backgroundColor: color }))}
                      className={`flex h-9 items-center justify-center rounded-md border text-[10px] font-mono ${cardMeta.backgroundColor.toUpperCase() === color ? "border-white ring-2 ring-sky-300/50" : "border-white/15"}`}
                      style={{ backgroundColor: color, color: ["#FFFFFF", "#FFFFF0", "#FFFDD0", "#FFE5B4", "#E6E6FA", "#FFC0CB"].includes(color) ? "#111827" : "#fff" }}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </details>
            </div>

            {rows.length > 0 && (
              <div
                dir="ltr"
                className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5"
              >
                <span className="text-sm font-medium text-white/90">
                  <span className="ml-1 font-bold text-sky-300" dir="ltr">
                    {rows.length}
                  </span>
                  Cards ready
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="screen-only mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between" dir="ltr">
          <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">Card workspace</h2>
          </div>
          {fileName && <span className="text-xs text-slate-500">Step 2 of 3 · Configure cards</span>}
        </div>
        {rows.length > 0 && (
          <section className="screen-only mb-5 grid gap-2.5 sm:grid-cols-3" aria-label="Import summary">
            <Card className="rounded-xl border-white/10 bg-slate-950/30 py-0 text-slate-100 shadow-none ring-0">
              <CardContent className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-9 place-items-center rounded-lg bg-sky-400/10 text-sky-300">
                  <Rows2 className="size-[18px]" />
                </span>
                <div>
                  <p className="text-xs text-slate-400">Cards to create</p>
                  <p className="mt-0.5 text-base font-semibold tabular-nums text-white">{rows.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl border-white/10 bg-slate-950/30 py-0 text-slate-100 shadow-none ring-0">
              <CardContent className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-9 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300">
                  <FileSpreadsheet className="size-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Source format</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-white" title={fileName}>{fileExtension}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-xl border-white/10 bg-slate-950/30 py-0 text-slate-100 shadow-none ring-0">
              <CardContent className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-9 place-items-center rounded-lg bg-violet-400/10 text-violet-300">
                  <Printer className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-400">Selected layout</p>
                  <Select value={cardMeta.cardFormat} onValueChange={chooseCardFormat}>
                    <SelectTrigger aria-label="Selected card layout" className="mt-0.5 h-8 w-full border-white/10 bg-white/[0.04] px-2 text-xs text-white shadow-none focus:ring-1 focus:ring-sky-400/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-white/10 bg-slate-900 text-slate-100">
                      <SelectItem value="format1" className="text-xs">Classic</SelectItem>
                      <SelectItem value="format2" className="text-xs">Compact</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </section>
        )}
        <div className="content-shell space-y-7">
          <div className="screen-only">
            {!fileName ? (
            <Card className={`mx-auto w-full max-w-xl overflow-hidden rounded-xl border border-dashed py-0 shadow-none ring-0 transition-colors ${isDragActive ? "border-sky-300 bg-sky-400/[0.06]" : "border-sky-200/15 bg-slate-950/35 hover:border-sky-200/30"}`}>
                <CardContent
                  onClick={() => fileInputRef.current?.click()}
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 px-3 py-3 text-center outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:min-h-28 sm:flex-row sm:gap-3 sm:px-4 sm:text-left"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={(event) => handleFile(event.target.files?.[0])}
                    className="hidden"
                  />
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-sky-300/15 bg-sky-400/10 text-sky-300">
                    <UploadCloud className="size-4" />
                  </span>
                  <div dir="ltr" className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-white sm:text-base">
                      {isDragActive ? "Drop your file here" : "Upload an Excel or CSV file"}
                    </h3>
                    <p className="mt-1 text-xs leading-4 text-slate-400">Drag and drop a file here, or browse your device.</p>
                    <p className="mt-0.5 text-[10px] text-slate-500" dir="ltr">XLSX · XLS · CSV</p>
                  </div>
                  <Button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="h-8 shrink-0 rounded-md bg-sky-500 px-3 text-[11px] font-semibold text-white shadow-none hover:bg-sky-400"
                  >
                    <ArrowUp className="size-4" />
                    Choose file
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                <Card className="gap-0 rounded-xl border-white/10 bg-slate-950/30 py-0 text-slate-100 shadow-none ring-0">
                  <CardContent className="flex flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3" dir="ltr">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-emerald-300/15 bg-emerald-400/10 text-emerald-300">
                        <FileSpreadsheet className="size-4" />
                      </span>
                      <div className="min-w-0">
                  <p className="break-all text-[13px] font-semibold text-slate-100">{fileName}</p>
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-300">
                          <CheckCircle2 className="size-3" />
                          <span dir="ltr">{rows.length}</span>
                          records imported successfully
                        </p>
                      </div>
                    </div>
                    <Button type="button" variant="outline" onClick={clearFile} className="h-8 shrink-0 self-end rounded-md border-white/10 bg-white/[0.03] px-2.5 text-[11px] text-slate-300 hover:bg-red-400/10 hover:text-red-200 sm:self-auto">
                      <X className="size-3.5" />
                      Remove file
                    </Button>
                  </CardContent>
                  {uploadError && (
                    <CardContent className="border-t border-amber-300/10 px-5 py-3 text-xs text-amber-200" dir="ltr">
                      {uploadError}
                    </CardContent>
                  )}
                </Card>

                <SettingsPanel
                  cardMeta={cardMeta}
                  onMetaChange={handleMetaChange}
                  onSelectChange={(name, value) => setCardMeta((current) => ({ ...current, [name]: value }))}
                  onLogoFile={handleLogoFile}
                  onLeftLogoFile={handleLeftLogoFile}
                  onResetLogo={resetLogo}
                  onResetLeftLogo={resetLeftLogo}
                  logoInputRef={logoInputRef}
                  leftLogoInputRef={leftLogoInputRef}
                  defaultCompanyName={defaultCompanyName}
                  defaultLogoSrc={defaultLogoSrc}
                  defaultSlogan={defaultSlogan}
                />
              </div>
            )}
          </div>

          {rows.length > 0 && (
            <div className="screen-only flex flex-col justify-end gap-3 sm:flex-row">
              <Button
                type="button"
                onClick={showPreview}
                variant="outline"
                size="lg"
                className="h-9 rounded-lg border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-slate-200 hover:bg-white/[0.08] hover:text-white"
              >
                <Rows2 className="size-4" />
                Preview cards
              </Button>
              <Button
                type="button"
                onClick={handlePrint}
                disabled={isPreparingPrint}
                size="lg"
                className="h-9 rounded-lg bg-sky-500 px-4 text-xs font-semibold text-white shadow-none hover:bg-sky-400"
              >
                <Printer className="size-4" />
                {isPreparingPrint ? "Preparing print..." : <>Print <span dir="ltr">{rows.length}</span> cards</>}
              </Button>
            </div>
          )}
          {rows.length > 0 && (isPreviewVisible || isPrintReady) && (
            <div className="relative">

              {isPreviewVisible && (
              <div className="screen-only relative rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3" dir="ltr">
                  <div className="h-7 w-1.5 rounded-full bg-[linear-gradient(to_bottom,var(--theme-header),var(--theme-accent))]" />
                  <h2 className="text-sm font-bold text-white">Card preview</h2>
                  <span className="text-xs text-white/40 sm:mr-auto" dir="ltr">
                    Page {previewPage + 1} of {previewPageCount}
                  </span>
                </div>

                <CardList data={cards} pageIndex={previewPage} />

                {previewPageCount > 1 && (
                  <div className="mt-6 flex items-center justify-center gap-3" dir="ltr">
                    <button
                      type="button"
                      onClick={() => setPreviewPage((current) => Math.max(current - 1, 0))}
                      disabled={previewPage === 0}
                      className="flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-[13px] text-white transition disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" /> Previous
                    </button>
                    <span className="text-xs text-white/70" dir="ltr">
                      {previewPage + 1} / {previewPageCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewPage((current) => Math.min(current + 1, previewPageCount - 1))}
                      disabled={previewPage >= previewPageCount - 1}
                      className="flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-[13px] text-white transition disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      Next <ChevronLeft className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              )}

              {isPrintReady && (
                <div id="printable-area" className="print-only">
                  <CardList data={cards} paginate />
                </div>
              )}
            </div>
          )}

          {cards.length === 0 && !fileName && (
            <div className="screen-only py-16 text-center">
              <div
                dir="ltr"
                className="inline-flex flex-wrap items-center justify-center gap-x-1 gap-y-1 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-white/50"
              >
                <UploadCloud className="h-4 w-4" />
                <span>Upload an</span>
                <span dir="ltr" className="font-medium text-white/70">
                  Excel
                </span>
                <span>or</span>
                <span dir="ltr" className="font-medium text-white/70">
                  CSV
                </span>
                <span>file to preview your cards.</span>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="screen-only relative mt-auto border-t border-white/10 bg-slate-950/30">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-center text-[13px] text-slate-400 sm:flex-row sm:px-6 sm:text-left">
          <p dir="ltr">&copy; 2026 All rights reserved.</p>

          <div className="inline-flex items-center gap-2" dir="ltr">
            <span>Developed by</span>
            <a
              href="https://portfolio-phi-olive-94.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="footer-credit-link"
              aria-label="Portfolio"
            >
              <FaHeart className="footer-heart-icon" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {isFormatChoiceVisible && (
        <div className="format-picker-overlay screen-only" role="dialog" aria-modal="true" aria-labelledby="format-picker-title">
          <div dir="ltr" className="format-picker-modal">
            <div className="format-picker-icon"><Rows2 className="h-7 w-7" /></div>
            <h2 id="format-picker-title">Choose a card format</h2>
            <p>Choose a layout for <span dir="ltr">{fileName}</span>.</p>
            <div className="format-picker-options">
              <button type="button" aria-pressed={cardMeta.cardFormat === "format1"} onClick={() => chooseCardFormat("format1")} className="format-option format-option--one">
                <span className="format-option-title">Classic layout</span>
                <span>Detailed card with full branding</span>
              </button>
              <button type="button" aria-pressed={cardMeta.cardFormat === "format2"} onClick={() => chooseCardFormat("format2")} className="format-option format-option--two">
                <span className="format-option-title">Compact layout</span>
                <span>Compact horizontal card</span>
              </button>
            </div>
          </div>
        </div>
      )}
      <Analytics />
    </div>
  );
}

export default App;
