import { memo, useMemo } from "react";
import Card from "./Card";

export const CARDS_PER_PAGE = 21;
// 14 rows of three cards in format two leave a clear cutting gap between rows.
export const COMPACT_CARDS_PER_PAGE = 42;

const getCardsPerPage = (data = []) => (
  ["format2", "format3"].includes(data[0]?.cardFormat) ? COMPACT_CARDS_PER_PAGE : CARDS_PER_PAGE
);

const chunkCards = (data, cardsPerPage) => {
  const pages = [];

  for (let index = 0; index < data.length; index += cardsPerPage) {
    pages.push(data.slice(index, index + cardsPerPage));
  }

  return pages;
};

const CardList = ({ data, paginate = false, pageIndex = 0 }) => {
  const isCompact = ["format2", "format3"].includes(data[0]?.cardFormat);
  const cardsPerPage = getCardsPerPage(data);
  const pages = useMemo(() => chunkCards(data, cardsPerPage), [data, cardsPerPage]);
  const pagesClassName = paginate ? "print-pages" : "preview-pages";
  const pageClassName = `${paginate ? "card-page print-page" : "card-page preview-page"}${
    isCompact ? " card-page--compact" : ""
  }`;
  // The preview renders only one page; rendering every card at once makes big Excel files slow.
  const visiblePages = paginate
    ? pages.map((page, index) => ({ page, index }))
    : pages[pageIndex]
      ? [{ page: pages[pageIndex], index: pageIndex }]
      : [];

  return (
    <div className={pagesClassName}>
      {visiblePages.map(({ page, index }) => (
        <div className={pageClassName} key={`page-${index}`}>
          {page.map((item, cardIndex) => (
            <div
              className="print-card"
              key={`page-${index}-card-${item.serialNumber ?? cardIndex}`}
            >
              <Card item={item} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default memo(CardList);
