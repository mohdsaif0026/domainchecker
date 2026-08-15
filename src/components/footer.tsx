import { ArrowUpRight, Github, Mail, Twitter } from "lucide-react";
import { Tag } from "@/components/ui/tag";

const EXTENSIONS = [
  ".com",
  ".in",
  ".ai",
  ".io",
  ".dev",
  ".app",
  ".co",
  ".org",
  ".net",
  ".tech",
  ".xyz",
  ".store",
  ".online",
  ".site",
  ".cloud",
  ".me",
  ".pro",
] as const;

const PRODUCT_LINKS = [
  { label: "Domain Search", href: "#top" },
  { label: "Domain Ideas", href: "#ai-ideas" },
  { label: "Live Scanner", href: "#live-scanner" },
  { label: "Intelligence", href: "#domain-intelligence" },
  { label: "How it Works", href: "#how-it-works" },
] as const;

const COMPANY_LINKS = [
  { label: "About", href: "#" },
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Contact", href: "#" },
  { label: "Status", href: "#" },
] as const;

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/mohdsaif0026", Icon: Github },
  { label: "Twitter", href: "#", Icon: Twitter },
  { label: "Email", href: "#", Icon: Mail },
] as const;

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ label: string; href: string; external?: boolean }>;
}) {
  return (
    <nav aria-label={title} className="flex flex-col gap-3">
      <h3 className="font-display text-sm font-bold uppercase tracking-mega text-white/40">
        {title}
      </h3>
      <ul className="flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              {...(link.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="group inline-flex items-center gap-1 font-mono text-sm text-white/70 transition-colors hover:text-volt"
            >
              {link.label}
              {link.external && (
                <ArrowUpRight
                  size={13}
                  className="opacity-0 transition-opacity group-hover:opacity-100"
                />
              )}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t-2 border-white/10 bg-ink-900">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 right-0 h-64 w-64 bg-neon-purple/20 blur-[100px]"
      />

      <div aria-hidden className="border-y-2 border-white/10 overflow-hidden whitespace-nowrap">
        <p className="py-3 font-display text-2xl font-extrabold uppercase leading-none text-outline-faint tracking-tight select-none sm:py-6 sm:text-7xl lg:text-9xl">
          FIND YOUR NEXT DOMAIN.
        </p>
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:gap-12 sm:px-6 sm:py-16 lg:grid-cols-4 lg:px-8">
        <div className="flex flex-col gap-5">
          <a href="#top" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center border-2 border-ink-950 bg-volt font-display text-lg font-extrabold text-ink-950 shadow-brutal sm:h-12 sm:w-12 sm:text-xl">
              CS
            </span>
            <span className="font-display text-lg font-extrabold uppercase tracking-mega sm:text-xl">
              CS<span className="text-volt">Domain</span>
            </span>
          </a>
          <p className="max-w-xs text-sm leading-relaxed text-white/60">
            The domain discovery engine. Real RDAP/WHOIS verification. Zero
            guesswork.
          </p>
          <div className="flex items-center gap-3">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="flex h-10 w-10 items-center justify-center border-2 border-white/20 transition-colors hover:border-volt hover:text-volt sm:h-11 sm:w-11"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
          <span className="sticker border-ink-950 bg-gold text-ink-950 shadow-brutal-soft w-fit">
            EST. 2026
          </span>
        </div>

        <LinkColumn title="Product" links={PRODUCT_LINKS} />
        <LinkColumn title="Company" links={COMPANY_LINKS} />

        <div className="card-brutal clip-cut flex flex-col gap-4 p-5 sm:col-span-2 lg:col-span-1">
          <h3 className="font-mono text-xs font-bold uppercase tracking-mega text-acid">
            Supported extensions
          </h3>
          <div className="flex flex-wrap gap-2">
            {EXTENSIONS.map((ext) => (
              <Tag key={ext} tone="outline">
                {ext}
              </Tag>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-white/40">
            Availability verified via IANA RDAP bootstrap + WHOIS fallback.
          </p>
        </div>
      </div>

      <div className="border-t-2 border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-6 text-center text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-8">
          <p>© 2026 CSDomain. All rights reserved.</p>
          <p>
            Made by <span className="text-volt">Mohd Saif</span>
          </p>
          <div className="flex gap-4 sm:gap-6">
            <a href="#" className="transition-colors hover:text-volt">
              Privacy
            </a>
            <a href="#" className="transition-colors hover:text-volt">
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;