import Link from "next/link";

export default function NavigationBar() {
  return (
    <header className="border-b border-[#e8ebe6] bg-[#fbfcfa]">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#193d32] text-sm text-white">
            H
          </span>
          Herbatim
        </Link>
        <ul className="flex items-center gap-5 text-sm font-medium text-[#647168] sm:gap-8">
          <li>
            <Link href="/" className="transition-colors hover:text-[#193d32]">
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/add"
              className="transition-colors hover:text-[#193d32]"
            >
              Add a drink
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
