import { searchBox, searchInput } from "../styles/ui";
import {
  Menu,
  Search,
  ShoppingCart,
  CircleUserRound,
  UserRound,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  query: string;
  onSearch: (value: string) => void;
  onMenu: () => void;
  menuExpanded?: boolean;
  menuLabel?: string;
  onSubmitSearch?: () => void;
}

export default function Header({
  query,
  onSearch,
  onMenu,
  menuExpanded,
  menuLabel = "Toggle filters",
  onSubmitSearch,
}: Props) {
  return (
    <header className="header sticky top-0 z-50 grid h-[40px] w-full shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 bg-navy px-3 text-[#e2e9f1] min-[761px]:h-12 min-[761px]:grid-cols-[1fr_minmax(180px,560px)_1fr] min-[761px]:gap-5 min-[761px]:px-7">
      <button
        className="grid w-fit place-items-center rounded border-0 bg-transparent p-2 text-inherit hover:bg-white/10 hover:text-white"
        type="button"
        aria-label={menuLabel}
        aria-expanded={menuExpanded}
        onClick={onMenu}
      >
        <Menu size={23} />
      </button>

      <form
        className={`${searchBox} h-[34px] px-3 [&_svg]:shrink-0`}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmitSearch?.();
        }}
      >
        <Search aria-hidden="true" size={19} />

        <input
          className={searchInput}
          aria-label="Search products"
          placeholder="Search products..."
          value={query}
          onChange={(event) => onSearch(event.target.value)}
        />

        {query && (
          <button
            type="button"
            className="grid w-fit place-items-center rounded p-1 text-inherit"
            aria-label="Clear search"
            onClick={() => onSearch("")}
          >
            <X size={16} />
          </button>
        )}
      </form>
      <div className="flex items-center justify-self-end gap-3 md:gap-6">
        <Link
          to="/"
          aria-label="Browse all products"
          className="rounded p-1 hover:bg-white/10 hover:text-white"
        >
          <ShoppingCart size={22} />
        </Link>

        <span title="Account">
          <CircleUserRound size={22} />
        </span>

        <span title="Personal profile">
          <UserRound size={22} />
        </span>
      </div>
    </header>
  );
}
