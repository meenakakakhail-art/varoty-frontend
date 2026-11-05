import { Link } from "@tanstack/react-router";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All Fragrances",      to: "/shop" },
      { label: "Signature Collection", to: "/#most-wanted" },
      { label: "Custom Fragrance",             to: "/wishlist" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our Story",  to: "/about" },
      { label: "Contact Us", to: "/contact" },
    ],
  },
  {
    title: "Customer Care",
    links: [
      { label: "My Account",     to: "/account" },
      { label: "Order Tracking", to: "/contact" },
      { label: "VAROTY Policy",  to: "/#policy" },
    ],
  },
];


export function Footer() {
  return (
    <footer className="scheme-8 grain border-t border-white/10">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-5 py-14 sm:py-20 md:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:grid-cols-4">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="label text-softgold">{col.title}</p>
              <ul className="mt-6 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-sm text-white/65 transition-colors hover:text-champagne"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="label text-softgold">Social</p>
            <ul className="mt-6 space-y-3">
              {[
                { label: "Instagram", href: "https://www.instagram.com/varotyofficial/" },
                { label: "X", href: "https://x.com/varotyofficial?s=11" },
              ].map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-white/65 transition-colors hover:text-champagne"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="mt-16 h-px w-full"
          style={{ background: "linear-gradient(90deg, transparent, #926F34, transparent)" }}
        />

        <p className="display mt-10 sm:mt-14 text-center text-[42px] sm:text-[60px] md:text-[9vw] leading-none tracking-[0.12em] text-white/10">
          VAROTY
        </p>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 text-white/40 md:flex-row">
          <span className="label">© {new Date().getFullYear()} VAROTY</span>
          <Link
            to="/admin"
            className="label text-white/30 hover:text-champagne transition-colors text-[10px] tracking-widest uppercase"
          >
            Staff Portal
          </Link>
          <span className="label">BASED IN KARACHI</span>
        </div>
      </div>
    </footer>
  );
}
