import { createElement, memo } from "react";
import { Globe2, House, Lock, Package, Phone, Tag, User } from "lucide-react";

const FormatCell = ({ icon: Icon, value, valueDir = "rtl", detail = "", className = "", accentColor, valueColor, detailColor }) => (
  <div className={`format-two-cell ${className}`.trim()} style={accentColor ? { "--package-color": accentColor } : undefined}>
    {createElement(Icon, { className: "format-two-icon", "aria-hidden": true })}
    <span className="format-two-text">
      <span dir={valueDir} className="format-two-value" style={valueColor ? { color: valueColor } : undefined}>
        {value}{detail && <><span className="format-two-price-separator"> - </span><span dir="ltr" className="format-two-detail" style={detailColor ? { color: detailColor } : undefined}>{detail}</span></>}
      </span>
    </span>
  </div>
);

const Card = ({ item }) => {
  const isSecondFormat = item.cardFormat === "format2";
  const companyName = item.companyName || "شرکت خدمات انترنتی اجمل روشان";
  const logoSrc = item.logoSrc || "/logo.png";

  return (
    <div dir="ltr" className={`print-ready-card format-two-card${isSecondFormat ? " format-red-card" : ""}`}>
      <div className="format-two-content">
        <div className="format-two-logo-panel">
          <div className="format-two-logo-ring">
            <img src={logoSrc} alt={companyName} className="format-two-logo" />
          </div>
        </div>

        <div className="format-two-details">
          <div className="format-two-row format-two-row--top">
            <FormatCell icon={User} value={item.username} valueDir="ltr" valueColor={item.usernameColor} />
            <FormatCell icon={Lock} value={item.password} valueDir="ltr" valueColor={item.passwordColor} />
            <FormatCell icon={Package} value={item.package} valueDir="ltr" detail={item.price} className="format-two-cell--package" accentColor={item.packageColor} valueColor={item.packageColor} detailColor={item.priceColor} />
          </div>
          <div className="format-two-row format-two-row--bottom">
            <FormatCell icon={House} value={item.agencyName} className="format-two-cell--agency" valueColor={item.agencyColor} />
            <FormatCell icon={Phone} value={item.phoneNumber} valueDir="ltr" valueColor={item.phoneColor} />
          </div>
        </div>
      </div>

      <div dir="rtl" className="format-two-footer">
        <span dir="ltr" className="format-two-footer-serial">
          <Tag className="format-two-footer-serial-icon" aria-hidden="true" />
          {item.serialNumber}
        </span>
        <span className="format-two-footer-message">
          {isSecondFormat
            ? "د خپل پکیج معلوماتو لپاره، په خپل براوزر کې د"
            : "برای معلومات بسته خود"}
          <span dir="ltr" className="format-two-footer-ip" style={{ color: item.ipColor || undefined }}> {item.ipAddress || "10.11.12.22"} </span>
          {isSecondFormat
            ? "لټون وکړئ."
            : "را در مرورگر تان جستجو کنید."}
          {" "}
          <Globe2 className="format-two-footer-icon" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
};

export default memo(Card);
