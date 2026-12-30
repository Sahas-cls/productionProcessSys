import ReactPaginate from "react-paginate";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

// page starts at 1. Nothing is shown when there is only one page.
const Pagination = ({ page, pageCount, onChange }) =>
  pageCount > 1 && (
    <ReactPaginate
      containerClassName="pagination mt-6"
      pageCount={pageCount}
      forcePage={page - 1}
      pageRangeDisplayed={3}
      marginPagesDisplayed={1}
      previousLabel={<LuChevronLeft size={16} />}
      nextLabel={<LuChevronRight size={16} />}
      previousAriaLabel="Previous page"
      nextAriaLabel="Next page"
      onPageChange={({ selected }) => onChange(selected + 1)}
    />
  );

export default Pagination;
