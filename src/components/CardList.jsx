import { memo, useMemo } from "react";
import Card from "./Card";

// Both available formats use the same compact print grid.
export const COMPACT_CARDS_PER_PAGE = 42;

const chunkCards = (data, cardsPerPage) => {
  const pages = [];

  for (let index = 0; index < data.length; index += cardsPerPage) {
    pages.push(data.slice(index, index + cardsPerPage));
  }

  return pages;
};

const CardList = ({ data, paginate = false, pageIndex = 0, showPageNumbers = false }) => {
  const cardsPerPage = COMPACT_CARDS_PER_PAGE;
  const pages = useMemo(() => chunkCards(data, cardsPerPage), [data, cardsPerPage]);
  const pagesClassName = paginate
    ? `print-pages${showPageNumbers ? " print-pages--numbered" : ""}`
    : "preview-pages";
  const pageClassName = paginate ? "card-page print-page" : "card-page preview-page";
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
          {paginate && (
            <span className="print-page-number" aria-label={`Page ${index + 1} of ${pages.length}`}>
              Page {index + 1} / {pages.length}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

export default memo(CardList);
