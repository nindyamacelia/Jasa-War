"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { FormEvent, KeyboardEvent, ReactNode, useEffect, useId, useRef, useState } from "react";
import type { Availability, EventStatus } from "./availability";
import {
  AVATAR_COLORS,
  BRAND_BYLINE,
  BRAND_NAME,
  CONCERT_RATE_GROUPS,
  CONCERT_TICKETS,
  EVENT_NAMES,
  EventName,
  MEMBERS,
  SESSION_OPTIONS,
  TAGLINE,
  WHATSAPP_URL,
  X_URL,
} from "./data";
import { GENERAL_RATES, GEN14, NAME_ALIASES, RATES, tierLimit, usesAccountPricing } from "./rates";
import { accountTypes, concertFee, feeFor, formatDate, formatStamp, IDR, maxTickets, memberPrices, parseOrder, paymentOptions,
  STATUS, statusDates, type PublicOrder, type TicketSelection } from "./order";

type Customer = {
  accountType: string;
  ofcEmail: string;
  shirtSize: string;
  name: string;
  nik: string;
  birthDate: string;
  gender: string;
  email: string;
  phone: string;
  xUsername: string;
  paymentOption: string;
  accountEmail: string;
  accountPassword: string;
};

type OrderDraft = {
  event: EventName;
  date: string;
  selections: TicketSelection[];
  ticket: string;
  backupDate: string;
  backupSelections: TicketSelection[];
  backupTicket: string;
  quantity: number;
  notes: string;
  customer: Customer;
};

const emptyCustomer: Customer = {
  accountType: "",
  ofcEmail: "",
  shirtSize: "",
  name: "",
  nik: "",
  birthDate: "",
  gender: "",
  email: "",
  phone: "",
  xUsername: "",
  paymentOption: "",
  accountEmail: "",
  accountPassword: "",
};

const blankSelection = (): TicketSelection => ({ date: "", member: "", session: "", quantity: 1 });
const hasSelection = (item: TicketSelection) => !!(item.date || item.member || item.session || item.quantity > 1);

const initialDraft: OrderDraft = {
  event: "Meet & Greet",
  date: "",
  selections: [blankSelection()],
  ticket: "",
  backupDate: "",
  backupSelections: [],
  backupTicket: "",
  quantity: 1,
  notes: "",
  customer: emptyCustomer,
};

function navigate(path: string) {
  window.history.pushState(null, "", path);
  window.dispatchEvent(new Event("booking-navigation"));
  window.scrollTo({ top: 0, behavior: "instant" });
}

function useRoute() {
  const path = usePathname();
  const [search, setSearch] = useState("");
  useEffect(() => {
    const handler = () => setSearch(window.location.search);
    handler();
    window.addEventListener("popstate", handler);
    window.addEventListener("booking-navigation", handler);
    return () => {
      window.removeEventListener("popstate", handler);
      window.removeEventListener("booking-navigation", handler);
    };
  }, []);
  return path + search;
}

function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: "check" | "bolt" | "lock" | "menu" | "close" | "eye" | "copy" | "chevron";
  size?: number;
  className?: string;
}) {
  const paths: Record<string, ReactNode> = {
    check: <path d="m5 12 4 4L19 6" />,
    bolt: <path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z" />,
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="11" height="11" rx="2" />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </>
    ),
    chevron: <path d="m7 10 5 5 5-5" />,
  };
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      {paths[name]}
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 3a12 12 0 0 0-10.4 18l-1.7 6.1 6.3-1.6A12 12 0 1 0 16 3Zm0 21.8c-1.9 0-3.7-.5-5.3-1.5l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 16 24.8Zm5.4-7.3c-.3-.1-1.7-.8-2-1-.3-.1-.5-.1-.7.2l-.9 1.1c-.2.2-.4.2-.7.1-1.8-.8-3-1.6-4-3.6-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.6l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9 0 1.7 1.3 3.4 1.4 3.6.2.2 2.5 3.8 6 5.3.8.4 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4Z"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-6.4L6.5 22H3.3l7.3-8.4L2.9 2h6.4l4.4 5.8L18.9 2Zm-1.1 17.8h1.7L8.4 4.1H6.6l11.2 15.7Z"
      />
    </svg>
  );
}

function SocialLink({ type, compact = false }: { type: "wa" | "x"; compact?: boolean }) {
  const wa = type === "wa";
  return (
    <a
      className={`social ${wa ? "wa" : "x"} ${compact ? "compact" : ""}`}
      href={wa ? WHATSAPP_URL : X_URL}
      target="_blank"
      rel="noreferrer"
      aria-label={wa ? "WhatsApp" : "X (Twitter)"}
    >
      {wa ? <WhatsAppIcon /> : <XIcon />}
    </a>
  );
}

function Link({
  to,
  children,
  className = "",
  onClick,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <a
      href={to}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onClick?.();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

function Navbar({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const links = [
    ["/", "Beranda"],
    ["/buat-pesanan", "Buat Pesanan"],
    ["/cek-pesanan", "Cek Pesanan"],
    ["/pricelist", "Pricelist"],
  ];
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
          <span className="logo-mark">
            {logoFailed
              ? <span aria-hidden="true" className="grid size-full place-items-center bg-[var(--navy)] text-sm font-bold text-white">JP</span>
              : <Image src="/jokimpul/logo.jpg" alt="" width={44} height={44} onError={() => setLogoFailed(true)} />}
          </span>
          <span>
            <strong>{BRAND_NAME}</strong>
            <small>{BRAND_BYLINE}</small>
          </span>
        </Link>
        <nav className={`nav-links ${open ? "open" : ""}`} aria-label="Navigasi utama">
          {links.map(([href, label]) => (
            <Link
              key={href}
              to={href}
              className={active(href) ? "active" : ""}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <div className="drawer-socials">
            <SocialLink type="wa" />
            <SocialLink type="x" />
            <a className="nav-admin" href="/admin" onClick={() => setOpen(false)}>Admin</a>
          </div>
        </nav>
        <div className="nav-socials">
          <SocialLink type="wa" />
          <SocialLink type="x" />
          <a className="nav-admin" href="/admin">Admin</a>
        </div>
        <button
          className="menu-button"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer>
      <div className="footer-inner">
        <span>
          © 2026 {BRAND_NAME} {BRAND_BYLINE}. {TAGLINE}
        </span>
        <div className="footer-links">
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
            <span className="social wa compact">
              <WhatsAppIcon />
            </span>{" "}
            WhatsApp
          </a>
          <a href={X_URL} target="_blank" rel="noreferrer">
            <span className="social x compact">
              <XIcon />
            </span>{" "}
            X (Twitter)
          </a>
          <Link to="/syarat-ketentuan">Syarat &amp; Ketentuan</Link>
        </div>
      </div>
    </footer>
  );
}

function Button({
  children,
  variant = "primary",
  disabled,
  onClick,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline";
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      className={`button ${variant} ${className}`}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  );
}

function PhotoFade({ theater = false }: { theater?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      {failed
        ? <div className="absolute inset-0 bg-linear-to-br from-[var(--navy)] to-[var(--page)]" />
        : <Image src={theater ? "/jokimpul/featured.jpg" : "/jokimpul/theater.jpg"} alt="" fill
            sizes="100vw" className={theater ? "object-cover object-[center_85%]" : "object-cover object-[center_60%]"}
            preload onError={() => setFailed(true)} />}
      <div className={`absolute inset-0 ${theater ? "bg-[#14245a]/35" : "bg-slate-950/45"}`} />
      <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-[var(--page)] to-transparent" />
    </div>
  );
}

type GetEventStatus = (event: EventName) => EventStatus;

const eventDescriptions: Record<EventName, string> = {
  "Meet & Greet": "Temu member",
  "2-Shot": "Foto bersama",
  "Video Call": "Panggilan video",
  Konser: "Cat 1–7",
};

function Home({ getStatus }: { getStatus: GetEventStatus }) {
  const steps = [
    ["Pilih event", "Tentukan jenis war yang ingin dijoki."],
    ["Pilih member", "Bisa lebih dari satu member dalam satu pesanan."],
    ["Isi data", "Nomor HP, email, dan akun JKT48."],
    ["Bayar saat berhasil", "Kamu bayar setelah tiket kami dapatkan."],
  ];
  const values = [
    ["check", "Transparan", "Status pesanan bisa dicek kapan saja dengan kode pesanan."],
    ["bolt", "Cepat", "Dikerjakan tepat saat sesi penjualan dibuka."],
    ["lock", "Privat", "Data akun dienkripsi dan hanya admin berwenang yang dapat membacanya."],
  ] as const;
  return (
    <>
      <section className="hero isolate pt-32! sm:pt-40!">
        <PhotoFade />
        <div className="container hero-grid">
          <div className="hero-copy max-w-2xl py-4 text-white">
            <h1 className="font-bold tracking-[-0.045em]">Tiket JKT48 incaranmu, <span className="text-rose-200">kami yang war.</span></h1>
            <p
              className="font-medium !text-white"
              style={{ textShadow: "0 2px 10px rgba(0, 0, 0, 0.85), 0 1px 3px rgba(0, 0, 0, 0.9)" }}
            >
              Pilih event dan member, isi data, lalu tunggu kabar. Pembayaran hanya setelah tiket
              berhasil didapat.
            </p>
            <div className="hero-actions">
              <Button onClick={() => navigate("/buat-pesanan")}>Buat Pesanan</Button>
              <Button variant="secondary" onClick={() => navigate("/pricelist")}>
                Lihat Pricelist
              </Button>
            </div>
          </div>
          <div className="event-panel">
            <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-[#9c2844]">PILIH LAYANAN</p>
            <h3>Event JKT48</h3>
            {EVENT_NAMES.map((name) => {
              const status = getStatus(name);
              return status.open ? (
                <Link className="event-row gap-2 hover:text-[#a60f25]" to={`/buat-pesanan?event=${encodeURIComponent(name)}`} key={name}>
                  <strong>{name}</strong>
                  <span className="text-right text-sm text-[var(--muted)]">{eventDescriptions[name]} <span aria-hidden="true">↗</span></span>
                </Link>
              ) : (
                <button key={name} type="button" disabled className="event-row w-full cursor-not-allowed gap-2 bg-slate-100 px-2 text-left text-slate-700">
                  <strong>{name}</strong>
                  <span className="text-right text-sm">{status.reason}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
      <main className="bg-[var(--page)]">
        <section className="section container">
          <div className="section-title">
            <h2>Cara pesan</h2>
            <p>Empat langkah, tanpa bayar di muka.</p>
          </div>
          <div className="steps-grid">
            {steps.map(([title, description], index) => (
              <article className="card feature-card" key={title}>
                <span className="number-tile">{index + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
          <div className="values-grid">
            {values.map(([icon, title, description]) => (
              <article className="card feature-card" key={title}>
                <span className="number-tile">
                  <Icon name={icon} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

function Stepper({
  active,
  concert = false,
  allDone = false,
  hideCircles = false,
}: {
  active: number;
  concert?: boolean;
  allDone?: boolean;
  hideCircles?: boolean;
}) {
  const labels = [
    "Pilih event",
    concert ? "Pilih tiket" : "Pilih member",
    "Isi data",
    "Konfirmasi",
    "Selesai",
  ];
  return (
    <div className="stepper card" aria-label={`Langkah ${active} dari 5: ${labels[active - 1]}`}>
      {labels.map((label, index) => {
        const number = index + 1;
        const done = allDone || number < active;
        const current = !allDone && number === active;
        return (
          <div className={`step ${done ? "done" : current ? "current" : ""}`} key={label}>
            {!hideCircles && (
              <span className="step-circle">{done ? <Icon name="check" size={15} /> : number}</span>
            )}
            <span className="step-label">{label}</span>
          </div>
        );
      })}
      <p className="step-mobile-caption">
        Langkah {active} dari 5: {labels[active - 1]}
      </p>
    </div>
  );
}

function SelectBox({
  label,
  value,
  options,
  placeholder,
  onChange,
  searchable = false,
  error,
}: {
  label: string;
  value: string;
  options: readonly string[];
  placeholder: string;
  onChange: (value: string) => void;
  searchable?: boolean;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [focusIndex, setFocusIndex] = useState(Math.max(0, options.indexOf(value)));
  const filteredOptions = searchable
    ? options.filter((option) => [option, NAME_ALIASES[option]].some((name) => name?.toLowerCase().includes(query.trim().toLowerCase())))
    : options;
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const labelId = useId();
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const keys = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape") setOpen(false);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      if (!filteredOptions.length) return;
      setFocusIndex((old) =>
        event.key === "ArrowDown"
          ? (old + 1) % filteredOptions.length
          : (old - 1 + filteredOptions.length) % filteredOptions.length,
      );
    }
    if (event.key === "Enter" && open && filteredOptions.length) {
      event.preventDefault();
      onChange(filteredOptions[focusIndex]);
      setOpen(false);
      setQuery("");
    }
  };
  return (
    <div className="field custom-select" ref={ref}>
      <label id={labelId}>{label}</label>
      <button
        ref={trigger}
        aria-labelledby={`${labelId} ${labelId}-value`}
        aria-invalid={!!error}
        type="button"
        className={`select-trigger ${open ? "open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          if (!open) {
            setQuery("");
            setFocusIndex(Math.max(0, options.indexOf(value)));
          }
        }}
        onKeyDown={keys}
      >
        <span id={`${labelId}-value`} className={!value ? "placeholder" : ""}>{value || placeholder}</span>
        <Icon name="chevron" size={18} />
      </button>
      {open && (
        <div className="select-menu" role="listbox">
          {searchable && (
            <div className="select-search">
              <input
                autoFocus
                aria-label={`Cari ${label.toLowerCase()}`}
                value={query}
                placeholder="Cari nama member..."
                onChange={(event) => {
                  setQuery(event.target.value);
                  setFocusIndex(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
                  if (event.key === "Enter" && filteredOptions.length) {
                    event.preventDefault();
                    onChange(filteredOptions[0]);
                    setOpen(false);
                    trigger.current?.focus();
                  }
                }}
              />
            </div>
          )}
          {filteredOptions.map((option, index) => (
            <button
              type="button"
              role="option"
              aria-selected={value === option}
              className={`${value === option ? "selected" : ""} ${focusIndex === index ? "focused" : ""}`}
              key={option}
              onMouseEnter={() => setFocusIndex(index)}
              onClick={() => {
                onChange(option);
                setOpen(false);
                setQuery("");
                trigger.current?.focus();
              }}
            >
              <span>{option}</span>
              {value === option && <Icon name="check" size={18} />}
            </button>
          ))}
          {!filteredOptions.length && <p className="select-empty">Nama member tidak ditemukan.</p>}
        </div>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function MemberSelect({
  value,
  options,
  onChange,
  label = "Pilih member (bisa lebih dari satu)",
  placeholder = "Pilih member",
  menuTitle = "Pilih member",
  showAvatar = true,
}: {
  value: string[];
  options: string[];
  onChange: (value: string[]) => void;
  label?: string;
  placeholder?: string;
  menuTitle?: string;
  showAvatar?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const toggle = (member: string) =>
    onChange(value.includes(member) ? value.filter((item) => item !== member) : [...value, member]);
  return (
    <div className="field member-select" ref={ref}>
      <label>{label}</label>
      <button
        type="button"
        className={`select-trigger chip-trigger ${open ? "open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="chips">
          {value.length ? (
            value.map((member) => (
              <span
                className="chip"
                key={member}
                onClick={(event) => {
                  event.stopPropagation();
                  toggle(member);
                }}
              >
                {member} ×
              </span>
            ))
          ) : (
            <span className="placeholder">{placeholder}</span>
          )}
        </span>
        <Icon name="chevron" size={18} />
      </button>
      {open && (
        <div className="select-menu member-menu" role="listbox" aria-multiselectable="true">
          <div className="sheet-heading">
            <strong>{menuTitle}</strong>
            <button onClick={() => setOpen(false)}>
              <Icon name="close" />
            </button>
          </div>
          {options.map((member, index) => {
            const checked = value.includes(member);
            return (
              <button
                type="button"
                role="option"
                aria-selected={checked}
                className={checked ? "selected" : ""}
                key={member}
                onClick={() => toggle(member)}
              >
                <span className={`checkbox ${checked ? "checked" : ""}`}>
                  {checked && <Icon name="check" size={14} />}
                </span>
                {showAvatar && (
                  <span
                    className="avatar"
                    style={{ background: AVATAR_COLORS[index % AVATAR_COLORS.length] }}
                  >
                    {member.charAt(0)}
                  </span>
                )}
                <span>{member}</span>
              </button>
            );
          })}
          <Button className="sheet-done" onClick={() => setOpen(false)}>
            Selesai
          </Button>
        </div>
      )}
    </div>
  );
}

function SelectionRows({
  event,
  account,
  value,
  onChange,
  backup = false,
}: {
  event: Exclude<EventName, "Konser">;
  account: string;
  value: TicketSelection[];
  onChange: (value: TicketSelection[]) => void;
  backup?: boolean;
}) {
  const maxQuantity = maxTickets(event);
  const update = (index: number, next: Partial<TicketSelection>) =>
    onChange(value.map((item, itemIndex) => (itemIndex === index ? { ...item, ...next } : item)));
  const add = () => onChange([...value, blankSelection()]);
  const remove = (index: number) => onChange(value.filter((_, itemIndex) => itemIndex !== index));

  return (
    <div className="selection-list">
      {value.map((item, index) => {
        const price = memberPrices(event, item.member, item.quantity, account);
        return (
        <div className="selection-row" key={`${backup ? "backup" : "main"}-${index}`}>
          <div className="selection-row-heading">
            <strong>
              {backup ? "Cadangan" : "Pesanan"} {index + 1}
            </strong>
            {(backup || value.length > 1) && (
              <button type="button" className="remove-selection" onClick={() => remove(index)}>
                Hapus
              </button>
            )}
          </div>
          <Field label="Tanggal Event" type="date" placeholder="" value={item.date ?? ""}
            onChange={(date) => update(index, { date })} />
          <div className="selection-fields">
            <SelectBox
              label={backup ? "Member cadangan" : "Member"}
              value={item.member}
              options={MEMBERS[event]}
              placeholder="Pilih satu member"
              searchable
              onChange={(member) => update(index, { member })}
            />
            <SelectBox
              label={backup ? "Sesi cadangan" : "Sesi"}
              value={item.session}
              options={SESSION_OPTIONS}
              placeholder="Pilih satu sesi"
              onChange={(session) => update(index, { session })}
            />
            <div className="quantity-field selection-quantity">
              <label>Jumlah tiket</label>
              <div className="quantity">
                <button
                  type="button"
                  aria-label={`Kurangi jumlah tiket ${index + 1}`}
                  onClick={() => update(index, { quantity: Math.max(1, item.quantity - 1) })}
                >
                  −
                </button>
                <strong>{item.quantity}</strong>
                <button
                  type="button"
                  aria-label={`Tambah jumlah tiket ${index + 1}`}
                  disabled={maxQuantity !== undefined && item.quantity >= maxQuantity}
                  onClick={() =>
                    update(index, {
                      quantity:
                        maxQuantity === undefined
                          ? item.quantity + 1
                          : Math.min(maxQuantity, item.quantity + 1),
                    })
                  }
                >
                  +
                </button>
              </div>
              {maxQuantity < 99 && (
                <p className="quantity-hint">Maksimal {maxQuantity} tiket per sesi.</p>
              )}
            </div>
          </div>
          {item.member && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[var(--border)] pt-3 text-sm text-[var(--navy)]" aria-live="polite">
              <span>Jasa untuk blok ini</span>
              <strong>{price.map(IDR).join(" / ") || (usesAccountPricing(event) && !account ? "Pilih jenis akun" : "Belum tercantum")}</strong>
              {price.length > 1 && <p className="basis-full text-[var(--muted)]">Ada dua tarif tercatat; perlu konfirmasi admin.</p>}
            </div>
          )}
        </div>
        );
      })}
      <button type="button" className="add-selection" onClick={add} disabled={value.length >= 30}>
        <span>+</span> Tambah {backup ? "pilihan cadangan" : "member dan sesi"}
      </button>
    </div>
  );
}

function formatSelections(items: TicketSelection[], legacyDate?: string | null) {
  return items
    .filter(hasSelection)
    .map(
      (item) =>
        `${formatDate(item.date || legacyDate)} — ${(item.member === NAME_ALIASES["Gabriella Abigail"] ? "Gabriella Abigail" : item.member) || "Member belum dipilih"} · ${item.session || "Sesi belum dipilih"} × ${item.quantity}`,
    )
    .join("; ");
}

function Summary({ draft }: { draft: OrderDraft }) {
  const concert = draft.event === "Konser";
  const hasBackup = concert
    ? !!draft.backupTicket
    : draft.backupSelections.some(hasSelection);
  const total = draft.event === "Konser"
    ? concertFee(draft.ticket, draft.quantity)
    : feeFor(draft.event, draft.selections, draft.customer.accountType);
  const backupTotal = concert ? concertFee(draft.backupTicket, draft.quantity) : null;
  return (
    <aside className="card summary">
      <h3>Ringkasan pesanan</h3>
      <DetailRow label="Event" value={draft.event} />
      {concert && <DetailRow label="Tanggal" value={formatDate(draft.date)} />}
      {usesAccountPricing(draft.event) && <DetailRow label="Jenis akun" value={draft.customer.accountType || "Belum dipilih"} />}
      <DetailRow
        label={concert ? "Tiket" : "Tanggal, member & sesi"}
        value={
          concert
            ? `${draft.ticket || "Belum dipilih"}${draft.ticket ? ` × ${draft.quantity}` : ""}`
            : formatSelections(draft.selections) || "Belum dipilih"
        }
      />
      {hasBackup && (
        <DetailRow
          label="Cadangan"
          value={
            concert
              ? `${draft.backupTicket} × ${draft.quantity} · ${formatDate(draft.backupDate)}`
              : formatSelections(draft.backupSelections)
          }
        />
      )}
      {draft.notes && <DetailRow label="Catatan" value={draft.notes} />}
      <div aria-live="polite">
        <DetailRow label="Total jasa joki" value={total === null ? (concert ? "Pilih kategori tiket" : "Perlu konfirmasi") : IDR(total)} />
        {backupTotal !== null && <DetailRow label="Jika memakai cadangan" value={IDR(backupTotal)} />}
      </div>
      <DetailRow label="Dibayar" value={<span className="pill red">Setelah tiket didapat</span>} />
    </aside>
  );
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function OrderShell({
  children,
  subtitle,
  active,
  draft,
  allDone = false,
  hideStepperCircles = false,
}: {
  children: ReactNode;
  subtitle: string;
  active: number;
  draft: OrderDraft;
  allDone?: boolean;
  hideStepperCircles?: boolean;
}) {
  return (
    <main className="page">
      <div className="container">
        {!allDone && (
          <div className="page-heading">
            <h1>Buat pesanan</h1>
            <p>{subtitle}</p>
          </div>
        )}
        <Stepper
          active={active}
          concert={draft.event === "Konser"}
          allDone={allDone}
          hideCircles={hideStepperCircles}
        />
        {children}
      </div>
    </main>
  );
}

function OrderStepOne({
  draft,
  setDraft,
  status,
}: {
  draft: OrderDraft;
  setDraft: (draft: OrderDraft) => void;
  status: EventStatus;
}) {
  const concert = draft.event === "Konser";
  const setEvent = (event: EventName) =>
    setDraft({
      ...draft,
      event,
      date: "",
      selections: [blankSelection()],
      ticket: "",
      backupDate: "",
      backupSelections: [],
      backupTicket: "",
      quantity: 1,
      customer: { ...draft.customer, accountType: "" },
    });
  const [selectionError, setSelectionError] = useState("");
  const complete = (item: TicketSelection) => !!(item.date && item.member && item.session);
  const valid = concert
    ? !!(draft.ticket && draft.date && (!draft.backupTicket || draft.backupDate))
    : (!usesAccountPricing(draft.event) || !!draft.customer.accountType)
      && draft.selections.length > 0 && draft.selections.every(complete);
  const next = () => {
    if (!concert) {
      const backupRows = draft.backupSelections;
      if (backupRows.some((row) => !complete(row))) return setSelectionError("Lengkapi tanggal, member, dan sesi pilihan cadangan.");
      const hasDuplicate = (rows: TicketSelection[]) => {
        const pairs = rows.map((row) => `${row.date}:${row.member}:${row.session}`);
        return new Set(pairs).size !== pairs.length;
      };
      if (hasDuplicate(draft.selections) || hasDuplicate(backupRows)) return setSelectionError("Gabungkan pilihan dengan tanggal, member, dan sesi yang sama.");
    }
    setSelectionError("");
    navigate("/buat-pesanan/data-diri");
  };
  return (
    <OrderShell
      subtitle={
        concert
          ? "Pilih jenis tiket konser yang ingin dijoki."
          : "Pilih event, tanggal, dan member yang ingin dijoki. "
      }
      active={2}
      draft={draft}
      hideStepperCircles
    >
      <div className="order-layout">
        <div className="card form-card">
          <div className="form-grid">
            <SelectBox
              label="Jenis event"
              value={draft.event}
              options={EVENT_NAMES}
              placeholder="Pilih event"
              onChange={(value) => setEvent(value as EventName)}
            />
            {usesAccountPricing(draft.event) && <SelectBox label="Jenis akun" value={draft.customer.accountType}
              options={accountTypes} placeholder="Pilih OFC atau General"
              onChange={(accountType) => setDraft({ ...draft, customer: { ...draft.customer, accountType } })} />}
          </div>
          {concert && (
            <div className="form-grid">
              <SelectBox
                label="Jenis tiket"
                value={draft.ticket}
                options={CONCERT_TICKETS}
                placeholder="Pilih jenis tiket"
                onChange={(ticket) => setDraft({ ...draft, ticket, backupTicket: ticket === draft.backupTicket ? "" : draft.backupTicket })}
              />
              <Field label="Tanggal Event" type="date" placeholder="" value={draft.date}
                onChange={(date) => setDraft({ ...draft, date })} />
            </div>
          )}
          {!concert && (
            <p className="hint">
              Pilih tanggal dan sesi untuk setiap blok pesanan.
            </p>
          )}
          {concert ? (
            <div className="quantity-field">
              <label>Jumlah tiket</label>
              <div className="quantity">
                <button
                  aria-label="Kurangi jumlah"
                  onClick={() => setDraft({ ...draft, quantity: Math.max(1, draft.quantity - 1) })}
                >
                  −
                </button>
                <strong>{draft.quantity}</strong>
                <button
                  aria-label="Tambah jumlah"
                  disabled={draft.quantity >= 99}
                  onClick={() => setDraft({ ...draft, quantity: draft.quantity + 1 })}
                >
                  +
                </button>
              </div>
            </div>
          ) : draft.event !== "Konser" && (
            <SelectionRows
              event={draft.event}
              account={draft.customer.accountType}
              value={draft.selections}
              onChange={(selections) => setDraft({ ...draft, selections })}
            />
          )}
          <section className="backup-section">
            <div className="backup-heading">
              <h3>Pilihan cadangan</h3>
              <span className="pill blue">Opsional</span>
            </div>
            <p>Pilihan ini akan digunakan jika pilihan utama tidak tersedia.</p>
            {concert ? (
              <div className="form-grid">
              <SelectBox
                label="Cadangan jenis tiket"
                value={draft.backupTicket}
                options={CONCERT_TICKETS.filter((ticket) => ticket !== draft.ticket)}
                placeholder="Pilih cadangan jenis tiket"
                onChange={(backupTicket) => setDraft({ ...draft, backupTicket })}
              />
              {draft.backupTicket && <Field label="Tanggal Event" type="date" placeholder="" value={draft.backupDate}
                onChange={(backupDate) => setDraft({ ...draft, backupDate })} />}
              </div>
            ) : draft.event !== "Konser" && (
                <SelectionRows
                  backup
                  event={draft.event}
                  account={draft.customer.accountType}
                  value={draft.backupSelections}
                  onChange={(backupSelections) => setDraft({ ...draft, backupSelections })}
                />
            )}
          </section>
          <div className="field notes-field">
            <label htmlFor="order-notes">Catatan untuk penjoki</label>
            <textarea
              id="order-notes"
              value={draft.notes}
              placeholder="Tulis catatan tambahan untuk pesananmu"
              onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
              rows={4}
              maxLength={1500}
            />
          </div>
        </div>
        <Summary draft={draft} />
      </div>
      {selectionError && <p role="alert" className="my-3 text-sm font-medium text-[var(--deep-red)]">{selectionError}</p>}
      <div className="form-actions">
        <Button variant="secondary" onClick={() => navigate("/")}>
          Kembali
        </Button>
        <Button disabled={!status.open || !valid} onClick={next}>
          Lanjut isi data
        </Button>
      </div>
      {!status.open && <p role="status" className="mt-3 text-sm text-[var(--muted)]">{status.reason}</p>}
    </OrderShell>
  );
}

function validateCustomer(customer: Customer, concert: boolean) {
  const errors: Partial<Record<keyof Customer, string>> = {};
  if (concert) {
    if (!customer.accountType) errors.accountType = "Pilih jenis akun.";
    if (!customer.ofcEmail.trim())
      errors.ofcEmail = 'Email OFC wajib diisi. Isi "-" jika bukan OFC.';
    else if (
      (customer.accountType === "OFC" || customer.ofcEmail.trim() !== "-") &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.ofcEmail)
    )
      errors.ofcEmail = 'Masukkan email OFC yang valid atau isi "-".';
    if (!customer.name.trim()) errors.name = "Nama lengkap sesuai KTP wajib diisi.";
    if (!customer.nik.trim()) errors.nik = "NIK wajib diisi.";
    else if (!/^\d{16}$/.test(customer.nik)) errors.nik = "NIK harus terdiri dari 16 angka.";
    if (!customer.birthDate.trim()) errors.birthDate = "Tanggal lahir wajib diisi.";
    if (!customer.gender) errors.gender = "Pilih jenis kelamin.";
    if (!customer.paymentOption) errors.paymentOption = "Pilih opsi pembayaran tiket konser.";
  } else {
    if (!customer.name.trim()) errors.name = "Nama wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.accountEmail))
      errors.accountEmail = "Masukkan email akun JKT48 yang valid.";
    if (!customer.accountPassword.trim()) errors.accountPassword = "Password akun JKT48 wajib diisi.";
    else if (customer.accountPassword.length > 1024) errors.accountPassword = "Password maksimal 1.024 karakter.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email))
    errors.email = concert
      ? "Masukkan email Loket yang valid."
      : "Masukkan alamat email yang valid.";
  if (!customer.phone.trim()) errors.phone = "Nomor HP wajib diisi.";
  else if (!/^(08|\+62)\d{6,14}$/.test(customer.phone.trim()))
    errors.phone = "Nomor HP harus berupa angka dan diawali 08 atau +62.";
  if (!customer.xUsername.trim()) errors.xUsername = "Username X wajib diisi.";
  return errors;
}

function Field({
  label,
  value,
  placeholder,
  type = "text",
  error,
  onChange,
  inputMode,
  hint,
  passwordToggle = false,
  required = false,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: string;
  error?: string;
  onChange: (value: string) => void;
  inputMode?: "email" | "tel" | "text";
  hint?: string;
  passwordToggle?: boolean;
  required?: boolean;
}) {
  const id = useId();
  const [passwordVisible, setPasswordVisible] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="field-hint">{hint}</p>}
      <div className="input-wrap">
        <input
          id={id}
          value={value}
          placeholder={placeholder}
          type={passwordToggle ? (passwordVisible ? "text" : "password") : type}
          maxLength={type === "date" ? undefined : passwordToggle ? 1024 : 254}
          required={required}
          autoComplete={passwordToggle ? "new-password" : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          inputMode={inputMode}
          aria-invalid={!!error}
          onChange={(event) => onChange(event.target.value)}
        />
        {passwordToggle && (
          <button
            type="button"
            className="eye"
            aria-label={passwordVisible ? "Sembunyikan password" : "Tampilkan password"}
            aria-pressed={passwordVisible}
            onClick={() => setPasswordVisible(!passwordVisible)}
          >
            <Icon name="eye" size={18} />
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}

function CustomerForm({
  draft,
  setDraft,
  status,
}: {
  draft: OrderDraft;
  setDraft: (draft: OrderDraft) => void;
  status: EventStatus;
}) {
  const [errors, setErrors] = useState<Partial<Record<keyof Customer, string>>>({});
  const customer = draft.customer;
  const update = (key: keyof Customer, value: string) => {
    setDraft({ ...draft, customer: { ...customer, [key]: value } });
    setErrors({ ...errors, [key]: undefined });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!status.open) return;
    const nextErrors = validateCustomer(customer, draft.event === "Konser");
    setErrors(nextErrors);
    if (!Object.keys(nextErrors).length)
      navigate("/buat-pesanan/konfirmasi");
  };
  return (
    <OrderShell subtitle="Isi data yang dibutuhkan untuk proses war." active={3} draft={draft}>
      <form onSubmit={submit}>
        <div className="order-layout">
          <div className="card form-card customer-form">
            {draft.event === "Konser" ? (
              <>
                <SelectBox
                  label="Jenis akun *"
                  value={customer.accountType}
                  options={["OFC", "General"]}
                  placeholder="Pilih jenis akun"
                  error={errors.accountType}
                  onChange={(value) => update("accountType", value)}
                />
                <Field
                  label="Email OFC JKT48 *"
                  hint={'Jika bukan OFC, isi "-" saja.'}
                  placeholder="Email OFC atau -"
                  value={customer.ofcEmail}
                  error={errors.ofcEmail}
                  inputMode="email"
                  onChange={(v) => update("ofcEmail", v)}
                />
                <SelectBox
                  label="Jenis Tiket *"
                  value={draft.ticket}
                  options={CONCERT_TICKETS}
                  placeholder="Pilih Cat 1 - Cat 7"
                  onChange={(ticket) =>
                    setDraft({
                      ...draft,
                      ticket,
                      backupTicket: draft.backupTicket === ticket ? "" : draft.backupTicket,
                    })
                  }
                />
                <div className="quantity-field concert-data-quantity">
                  <label>Jumlah Tiket *</label>
                  <div className="quantity">
                    <button
                      type="button"
                      aria-label="Kurangi jumlah tiket"
                      onClick={() =>
                        setDraft({ ...draft, quantity: Math.max(1, draft.quantity - 1) })
                      }
                    >
                      −
                    </button>
                    <strong>{draft.quantity}</strong>
                    <button
                      type="button"
                      aria-label="Tambah jumlah tiket"
                      disabled={draft.quantity >= 99}
                      onClick={() => setDraft({ ...draft, quantity: draft.quantity + 1 })}
                    >
                      +
                    </button>
                  </div>
                </div>
                <SelectBox
                  label="Pilihan Cadangan"
                  value={draft.backupTicket}
                  options={CONCERT_TICKETS.filter((ticket) => ticket !== draft.ticket)}
                  placeholder="Pilih cadangan jenis tiket"
                  onChange={(backupTicket) => setDraft({ ...draft, backupTicket })}
                />
                {draft.backupTicket && <Field label="Tanggal Event Cadangan" type="date" placeholder="" value={draft.backupDate}
                  onChange={(backupDate) => setDraft({ ...draft, backupDate })} />}
                {["Cat 1", "Cat 2"].includes(draft.ticket) && (
                  <SelectBox
                    label="Size Baju XS - XXL (Khusus CAT 1 dan 2)"
                    value={customer.shirtSize}
                    options={["XS", "S", "M", "L", "XL", "XXL"]}
                    placeholder="Pilih ukuran baju (opsional)"
                    onChange={(value) => update("shirtSize", value)}
                  />
                )}
                <Field
                  label="Nama Lengkap Sesuai KTP *"
                  placeholder="Nama lengkap sesuai KTP"
                  value={customer.name}
                  error={errors.name}
                  onChange={(v) => update("name", v)}
                />
                <Field
                  label="NIK Anda Sesuai KTP *"
                  placeholder="16 digit NIK"
                  value={customer.nik}
                  error={errors.nik}
                  inputMode="tel"
                  onChange={(v) => update("nik", v)}
                />
                <Field
                  label="Tanggal Lahir *"
                  type="date"
                  placeholder=""
                  value={customer.birthDate}
                  error={errors.birthDate}
                  onChange={(v) => update("birthDate", v)}
                />
                <SelectBox
                  label="Jenis Kelamin *"
                  value={customer.gender}
                  options={["Laki-laki", "Perempuan"]}
                  placeholder="Pilih jenis kelamin"
                  error={errors.gender}
                  onChange={(value) => update("gender", value)}
                />
                <Field
                  label="Email Loket *"
                  hint="Untuk pihak Loket mengirimkan invoice tiketnya ke email Anda."
                  placeholder="nama@email.com"
                  value={customer.email}
                  error={errors.email}
                  inputMode="email"
                  onChange={(v) => update("email", v)}
                />
                <Field
                  label="No WhatsApp / Handphone *"
                  placeholder="08xxxxxxxxxx"
                  value={customer.phone}
                  error={errors.phone}
                  inputMode="tel"
                  onChange={(v) => update("phone", v)}
                />
                <Field
                  label="Username X *"
                  placeholder="@username"
                  value={customer.xUsername}
                  error={errors.xUsername}
                  onChange={(v) => update("xUsername", v)}
                />
                <SelectBox
                  label="Opsi Pembayaran Tiket Konser *"
                  value={customer.paymentOption}
                  options={paymentOptions}
                  placeholder="Pilih opsi pembayaran"
                  error={errors.paymentOption}
                  onChange={(value) => update("paymentOption", value)}
                />
              </>
            ) : (
              <>
                <Field
                  label="Nama"
                  placeholder="Nama lengkap"
                  value={customer.name}
                  error={errors.name}
                  onChange={(v) => update("name", v)}
                />
                <Field
                  label="Nomor HP (WhatsApp)"
                  placeholder="08xxxxxxxxxx"
                  value={customer.phone}
                  error={errors.phone}
                  inputMode="tel"
                  onChange={(v) => update("phone", v)}
                />
                <Field
                  label="Email"
                  placeholder="nama@email.com"
                  value={customer.email}
                  error={errors.email}
                  inputMode="email"
                  onChange={(v) => update("email", v)}
                />
                <Field
                  label="Username X (Twitter)"
                  placeholder="@username"
                  value={customer.xUsername}
                  error={errors.xUsername}
                  onChange={(v) => update("xUsername", v)}
                />
                <Field
                  label="Email akun JKT48"
                  placeholder="Email yang terdaftar"
                  value={customer.accountEmail}
                  error={errors.accountEmail}
                  inputMode="email"
                  onChange={(v) => update("accountEmail", v)}
                />
                <Field
                  label="Password Akun JKT48"
                  placeholder="Password akun JKT48"
                  value={customer.accountPassword}
                  error={errors.accountPassword}
                  type="password"
                  passwordToggle
                  required
                  onChange={(v) => update("accountPassword", v)}
                />
              </>
            )}
            <div className="info-note">
              {draft.event === "Konser" ? (
                <>
                  <strong>Pastikan datamu benar.</strong> Data ini digunakan untuk proses pemesanan
                  dan penerbitan tiket.
                </>
              ) : (
                <>
                  <strong>Password akun JKT48 digunakan untuk proses joki dan disimpan terenkripsi.</strong> Jangan bagikan kode OTP.
                </>
              )}
            </div>
          </div>
          <Summary draft={draft} />
        </div>
        <div className="form-actions">
          <Button variant="secondary" onClick={() => navigate("/buat-pesanan")}>
            Kembali
          </Button>
          <Button type="submit" disabled={!status.open || (draft.event === "Konser" && !!draft.backupTicket && !draft.backupDate)}>Lanjut ke konfirmasi</Button>
        </div>
        {!status.open && <p role="status" className="mt-3 text-sm text-[var(--muted)]">{status.reason}</p>}
      </form>
    </OrderShell>
  );
}

function Confirmation({ draft, onSubmit, busy, error, status }: { draft: OrderDraft; onSubmit: () => void; busy: boolean; error: string; status: EventStatus }) {
  const [agreed, setAgreed] = useState(false);
  const concert = draft.event === "Konser";
  return (
    <OrderShell subtitle="Periksa kembali sebelum mengirim." active={4} draft={draft}>
      <div className="order-layout">
        <div className="card confirm-card">
          <h3>Data pesanan</h3>
          <DetailRow label="Event" value={draft.event} />
          {concert && <DetailRow label="Tanggal" value={formatDate(draft.date)} />}
          {usesAccountPricing(draft.event) && <DetailRow label="Jenis akun" value={draft.customer.accountType} />}
          {concert ? (
            <DetailRow label="Tiket" value={`${draft.ticket} × ${draft.quantity}`} />
          ) : (
            <>
              <DetailRow label="Tanggal, member & sesi" value={formatSelections(draft.selections)} />
            </>
          )}
          {(concert
            ? draft.backupTicket
            : draft.backupSelections.some(hasSelection)) && (
            <DetailRow
              label="Cadangan"
              value={
                concert
                  ? `${draft.backupTicket} · ${formatDate(draft.backupDate)}`
                  : formatSelections(draft.backupSelections)
              }
            />
          )}
          {draft.notes && <DetailRow label="Catatan" value={draft.notes} />}
          {concert ? (
            <>
              <DetailRow label="Jenis akun" value={draft.customer.accountType} />
              <DetailRow label="Email OFC JKT48" value={draft.customer.ofcEmail} />
              {draft.customer.shirtSize && (
                <DetailRow label="Size baju" value={draft.customer.shirtSize} />
              )}
              <DetailRow label="Nama sesuai KTP" value={draft.customer.name} />
              <DetailRow label="NIK" value={draft.customer.nik} />
              <DetailRow label="Tanggal lahir" value={draft.customer.birthDate} />
              <DetailRow label="Jenis kelamin" value={draft.customer.gender} />
              <DetailRow label="Email Loket" value={draft.customer.email} />
              <DetailRow label="No WhatsApp / Handphone" value={draft.customer.phone} />
              <DetailRow label="Username X" value={draft.customer.xUsername} />
              <DetailRow label="Opsi pembayaran" value={draft.customer.paymentOption} />
            </>
          ) : (
            <>
              <DetailRow label="Nama" value={draft.customer.name} />
              <DetailRow label="Nomor HP" value={draft.customer.phone} />
              <DetailRow label="Email" value={draft.customer.email} />
              <DetailRow label="Username X" value={draft.customer.xUsername} />
              <DetailRow label="Email akun JKT48" value={draft.customer.accountEmail} />
            </>
          )}
          <div className="info-note">
            Kamu <strong>belum perlu membayar.</strong> Tagihan dikirim lewat WhatsApp setelah tiket
            berhasil didapat.
          </div>
          <label className="terms-check">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span className="checkbox">{agreed && <Icon name="check" size={14} />}</span>
            <span>
              Saya setuju dengan <Link to="/syarat-ketentuan">Syarat &amp; Ketentuan</Link>
            </span>
          </label>
        </div>
        <Summary draft={draft} />
      </div>
      {error && <p className="mt-4 text-sm font-medium text-[var(--deep-red)]" role="alert">{error}</p>}
      <div className="form-actions">
        <Button variant="secondary" onClick={() => navigate("/buat-pesanan/data-diri")}>
          Ubah data
        </Button>
        <Button disabled={!status.open || !agreed || busy} onClick={onSubmit}>
          {busy ? "Mengirim…" : "Kirim pesanan"}
        </Button>
      </div>
      {!status.open && <p role="status" className="mt-3 text-sm text-[var(--muted)]">{status.reason}</p>}
    </OrderShell>
  );
}

function Success({ draft, code, openTracking }: { draft: OrderDraft; code: string; openTracking: () => void }) {
  const [copied, setCopied] = useState(false);
  const concert = draft.event === "Konser";
  const copy = () => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };
  return (
    <OrderShell subtitle="" active={5} draft={draft} allDone>
      <div className="card success-card">
        <div className="success-icon">
          <Icon name="check" size={42} />
        </div>
        <h1>Pesanan diterima</h1>
        <p>Kami akan mulai war saat sesi dibuka. Simpan kode pesananmu untuk cek status.</p>
        <div className="code-box">
          <small>Kode pesanan</small>
          <strong>{code}</strong>
          <button onClick={copy}>
            <Icon name="copy" size={16} /> {copied ? "Tersalin" : "Salin kode"}
          </button>
        </div>
        <DetailRow label="Event" value={draft.event} />
        {concert && <DetailRow label="Tanggal" value={formatDate(draft.date)} />}
        <DetailRow
          label={concert ? "Tiket" : "Tanggal, member & sesi"}
          value={
            concert ? `${draft.ticket} × ${draft.quantity}` : formatSelections(draft.selections)
          }
        />
        {concert ? draft.backupTicket && <DetailRow label="Cadangan" value={`${draft.backupTicket} · ${formatDate(draft.backupDate)}`} />
          : draft.backupSelections.some(hasSelection) && <DetailRow label="Cadangan" value={formatSelections(draft.backupSelections)} />}
        {draft.notes && <DetailRow label="Catatan" value={draft.notes} />}
        <DetailRow label="Status" value={<span className="pill blue">Pesanan diterima</span>} />
        <div className="success-actions">
          <Button onClick={openTracking}>Cek status pesanan</Button>
          <Button variant="secondary" onClick={() => window.open(WHATSAPP_URL, "_blank")}>
            <span className="button-icon">
              <WhatsAppIcon />
            </span>{" "}
            Hubungi WhatsApp
          </Button>
        </div>
      </div>
    </OrderShell>
  );
}

function OrderLookup({ initialCode }: { initialCode: string }) {
  const [input, setInput] = useState(initialCode);
  const [search, setSearch] = useState({ code: initialCode });
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(!!initialCode);
  useEffect(() => {
    if (!search.code) return;
    const controller = new AbortController();
    fetch("/order-service", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lookup: search.code }), signal: controller.signal,
    }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (!controller.signal.aborted) setOrder(result.order);
    }).catch((failure) => {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Status tidak dapat dimuat.");
    }).finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [search]);
  const current = STATUS.findIndex(([value]) => value === order?.status);
  return (
    <main className="page">
      <div className="container">
        <div className="page-heading">
          <h1>Cek pesanan</h1>
          <p>Masukkan kode pesanan untuk melihat status terbaru.</p>
        </div>
        <form
          className="card search-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim()) return;
            setBusy(true);
            setOrder(null);
            setError("");
            setSearch({ code: input.trim() });
          }}
        >
          <input
            aria-label="Kode pesanan"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Masukkan kode JP-…"
          />
          <Button type="submit" disabled={busy || !input.trim()}>{busy ? "Memuat…" : "Cek status"}</Button>
        </form>
        {error && <p role="alert" className="lookup-error">{error}</p>}
        {!search.code && <p className="mt-5 text-sm text-[var(--muted)]">Kode diberikan setelah pesanan berhasil dikirim. Jangan bagikan kode kepada orang lain.</p>}
        {order && (
          <div className="lookup-grid">
            <section className="card timeline-card">
              <h3>Status pesanan</h3>
              <div className="timeline">
                {STATUS.map(([, title, detail], index) => {
                  const number = index + 1;
                  const done = index < current || current === STATUS.length - 1;
                  const active = index === current;
                  const stamp = order[statusDates[index]];
                  return (
                    <div
                      className={`timeline-item ${done ? "done" : active ? "current" : ""}`}
                      aria-current={active ? "step" : undefined}
                      key={title}
                    >
                      <span className="timeline-marker">
                        {done ? <Icon name="check" size={14} /> : number}
                      </span>
                      <div>
                        <strong>{title}</strong>
                        <p>{stamp ? formatStamp(stamp) : detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            <aside className="card detail-card">
              <h3>Detail</h3>
              <DetailRow label="Event" value={order.event} />
              {order.event === "Konser" ? (
                <>
                  <DetailRow label="Tanggal" value={formatDate(order.eventDate)} />
                  <DetailRow label="Tiket" value={`${order.ticket} × ${order.quantity}`} />
                  {order.backupTicket && <DetailRow label="Cadangan" value={`${order.backupTicket} · ${formatDate(order.backupDate || order.eventDate)}`} />}
                </>
              ) : (
                <>
                  <DetailRow label="Tanggal, member & sesi" value={formatSelections(order.selections ?? [], order.eventDate) || formatDate(order.eventDate)} />
                  {(order.backupSelections?.length || order.backupDate) && <DetailRow label="Cadangan"
                    value={formatSelections(order.backupSelections ?? [], order.backupDate || order.eventDate) || formatDate(order.backupDate)} />}
                </>
              )}
              <DetailRow label="Total jasa" value={typeof order.fee === "number" ? IDR(order.fee) : "Perlu konfirmasi"} />
              <DetailRow
                label="Ubah data"
                value={
                  <a className="text-link inline-flex min-h-11 items-center" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                    Hubungi admin
                  </a>
                }
              />
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function Pricelist({ getStatus }: { getStatus: GetEventStatus }) {
  const [tab, setTab] = useState("Semua");
  const [query, setQuery] = useState("");
  const [account, setAccount] = useState("OFC");
  const keyword = query.trim().toLocaleLowerCase("id");
  const categories = EVENT_NAMES.filter((item) => (tab === "Semua" || item === tab)
    && (item !== "Konser" || !keyword || tab === "Konser"));
  return (
    <main className="bg-[var(--page)] pb-14">
      <header className="relative isolate overflow-hidden bg-[var(--page)]">
        <PhotoFade theater />
        <div className="container relative z-10 pt-32 pb-14 sm:pt-40 sm:pb-20">
          <div className="price-hero-copy max-w-lg py-3 text-white">
          <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-rose-100">JOKIMPUL BY NINDI</p>
          <h1 className="text-3xl font-bold tracking-[-0.04em] sm:text-[2.5rem]">Pricelist jasa joki</h1>
          <p className="mt-3 max-w-md text-sm leading-7 text-white/95 sm:text-base">
            Cari tarif member incaranmu. Biaya jasa hanya dibayar setelah tiket berhasil didapat.
          </p>
          </div>
        </div>
      </header>
      <div className="container">
        <div className="card my-6 grid gap-4 p-4 sm:p-6">
          {tab !== "Konser" && <div className="grid gap-2">
            <label htmlFor="member-price-search" className="text-sm font-semibold text-[var(--navy)]">Cari nama member</label>
            <input id="member-price-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: Anindya, Gabriella, atau Gen 14" />
          </div>}
          <div className="tabs !m-0 !p-1" aria-label="Filter kategori">
            {["Semua", ...EVENT_NAMES].map((name) => (
              <button key={name} className={tab === name ? "active" : ""} aria-pressed={tab === name}
                onClick={() => setTab(name)}>{name}</button>
            ))}
          </div>
          {(tab === "Semua" || tab === "2-Shot" || tab === "Meet & Greet") && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3" role="group" aria-label="Jenis akun untuk 2-Shot dan Meet & Greet">
              <span className="mr-1 text-sm text-[var(--muted)]">Jenis akun</span>
              {accountTypes.map((type) => <button type="button" key={type} aria-pressed={type === account}
                className={`min-h-11 rounded-lg border px-4 text-sm font-semibold ${type === account ? "border-[var(--navy)] bg-[var(--navy)] text-white" : "border-[var(--border)] bg-white text-[var(--navy)]"}`}
                onClick={() => setAccount(type)}>{type}</button>)}
            </div>
          )}
        </div>
        <p className="mb-6 text-sm leading-6 text-[var(--muted)]">
          {tab === "Konser" ? "Tarif jasa konser dihitung per tiket dan belum termasuk harga tiket."
            : "Tarif member berlaku per sesi. Untuk 2-Shot OFC, tarif dikalikan jumlah tiket."}
        </p>
        <div className="price-sections">
          {categories.map((category) => {
            const status = getStatus(category);
            const concert = category === "Konser";
            const entries = concert ? CONCERT_RATE_GROUPS.map(({ label }) => label) : MEMBERS[category]
              .filter((member) => [member, NAME_ALIASES[member], GEN14.includes(member) ? "Gen 14" : ""].some((name) => name?.toLocaleLowerCase("id").includes(keyword)));
            return (
              <section className="price-section" key={category}>
                <div className="price-heading">
                  <div>
                    <h2>{concert ? "Jasa War Tiket Konser JKT48" : category}</h2>
                    <span className="pill blue">
                      {concert ? `${CONCERT_TICKETS.length} kategori` : `${entries.length} member`}
                    </span>
                  </div>
                  <Button
                    disabled={!status.open}
                    className={!status.open ? "bg-slate-200! text-slate-700! opacity-100! shadow-none!" : ""}
                    onClick={() => navigate(`/buat-pesanan?event=${encodeURIComponent(category)}${usesAccountPricing(category) ? `&account=${account}` : ""}`)}
                  >
                    {status.open ? `Pesan ${category}` : status.reason}
                  </Button>
                </div>
                {entries.length > 0 ? <div className="table-card">
                  <table>
                    <thead>
                      <tr>
                        <th className="text-sm!">{concert ? "Kategori tiket" : "Nama member"}</th>
                        <th className="text-sm!">{concert ? "Harga jasa per tiket" : category === "2-Shot" ? "Harga jasa" : "Harga jasa per sesi"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((entry) => (
                        <tr key={entry}>
                          <td className="!text-sm">{entry}</td>
                          <td className="!text-sm">{concert ? IDR(CONCERT_RATE_GROUPS.find(({ label }) => label === entry)!.price) : (
                            <PriceCell event={category} member={entry} account={account} />
                          )}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div> : <p role="status" className="card p-5 text-sm text-[var(--muted)]">Nama member tidak ditemukan di kategori ini.</p>}
              </section>
            );
          })}
        </div>
        <div className="info-grid">
          <article className="card">
            <h3>Tanpa bayar di muka</h3>
            <p>Kamu hanya membayar saat tiket sudah di tangan.</p>
          </article>
          <article className="card">
            <h3>Jika gagal</h3>
            <p>Tidak ada tagihan jika tiket tidak berhasil didapat.</p>
          </article>
          <article className="card">
            <h3>Pembayaran</h3>
            <p>Transfer bank dan e-wallet, konfirmasi lewat WhatsApp.</p>
          </article>
        </div>
      </div>
    </main>
  );
}

function PriceCell({ event, member, account }: { event: Exclude<EventName, "Konser">; member: string; account: string }) {
  if (usesAccountPricing(event) && account === "General") {
    return <span>{IDR(GENERAL_RATES[event])} <span className="font-normal">/ sesi · semua jumlah tiket</span></span>;
  }
  const rates = RATES[event].filter(([name]) => name === member);
  const limit = tierLimit(event, member);
  if (!rates.length) return <span className="font-normal text-[var(--muted)]">Belum tercantum</span>;
  return <div className="grid gap-2">
    {rates.map(([, tier, single, multi]) => (
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5" key={tier}>
        <span>{IDR(single)}
          {(multi || event === "2-Shot") && <span className="ml-1 font-normal">{limit > 1 ? `/ 1–${limit} tiket` : "/ 1 tiket"}</span>}
        </span>
        {multi && <span>{IDR(multi)}
          <span className="ml-1 font-normal">/ {limit + 1}–{maxTickets(event)} tiket</span></span>}
      </div>
    ))}
    {rates.length > 1 && <p className="font-normal text-[var(--muted)]">Perlu konfirmasi admin.</p>}
  </div>;
}

function Terms() {
  return (
    <main className="page">
      <div className="container terms-container">
        <div className="page-heading">
          <h1>Syarat &amp; Ketentuan</h1>
          <p>Informasi penggunaan layanan {BRAND_NAME}.</p>
        </div>
        <article className="card legal-placeholder">
          <section>
            <h2>S&amp;K Joki War Konser</h2>
            <ol>
              <li>
                <strong>1. FEE JOKI DILAKUKAN DI AKHIR SAAT TIKET BERHASIL DIDAPATKAN.</strong>
              </li>
              <li>2. Kami sangat menjaga kerahasiaan data pribadi Anda.</li>
              <li>3. Pastikan email yang Anda dipakai valid</li>
              <li>
                Pembayaran tiket bisa menggunakan:
                <ol className="letter-list">
                  <li>Metode titip bayar Transfer ke Admin (Payment Tiket Diawal).</li>
                  <li>
                    Self Payment melalui Virtual Account (VA) Bank / GOPAY / Kartu Debit ataupun
                    Kredit / QRIS (WAJIB stay selama prosesi war agar admin dapat langsung
                    menghubungi saat ingin payment tiket).
                  </li>
                </ol>
              </li>
              <li>4. Joki dilakukan 100% oleh manusia, bukan BOT.</li>
            </ol>
          </section>
          <section>
            <h2>S&amp;K Joki War Tiket Meet &amp; Greet, 2-Shot, dan Video Call</h2>
            <ol>
              <li>1. Pastikan saldo kalian cukup (Top Up H-2 atau H-1 war sangat disarankan).</li>
              <li>2. Mohon isi identitas secara lengkap agar mempermudah kami menghubungi anda.</li>
              <li>
                3. Jangan booking Joki lebih dari satu tempat, karena akan menganggu proses war.
              </li>
              <li>
                4. Saat war, Admin akan slowrespon atau bahkan tidak balas, jadi mohon pastikan
                mengisi member cadangan sesuai yang anda inginkan. Apabila terdapat perubahan mohon
                konfirmasi ke Admin terlebih dahulu.
              </li>
              <li>
                5. Selama prosesi war, mohon untuk tidak login akun anda. Karena akan menyebabkan
                login tertabrak dan ter-logout. Apabila akun yang sedang dikerjakan nabrak login,
                war akan distop dan worker akan mengerjakan akun selanjutnya.
              </li>
            </ol>
          </section>
        </article>
      </div>
    </main>
  );
}

export default function App({ children }: { children: ReactNode }) {
  const route = useRoute();
  const path = route.split("?")[0];
  const [draft, setDraft] = useState(initialDraft);
  const [code, setCode] = useState("");
  const [trackingCode, setTrackingCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState<OrderDraft | null>(null);
  const [availability, setAvailability] = useState<Availability>();
  const [scheduleFailed, setScheduleFailed] = useState(false);

  useEffect(() => {
    if (path !== "/" && path !== "/pricelist" && !path.startsWith("/buat-pesanan")) return;
    let active = true;
    let controller: AbortController | undefined;
    const refresh = async () => {
      if (controller) return;
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch("/order-service", { cache: "no-store", signal: request.signal });
        if (!response.ok) throw new Error("Jadwal tidak tersedia");
        const result = await response.json() as { availability: Availability };
        if (active) {
          setAvailability(result.availability);
          setScheduleFailed(false);
        }
      } catch {
        if (active) {
          setAvailability(undefined);
          setScheduleFailed(true);
        }
      } finally {
        controller = undefined;
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      controller?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [path]);

  const getStatus: GetEventStatus = (event) => availability?.[event] ?? {
    open: false,
    reason: scheduleFailed ? "Jadwal tidak tersedia" : "Memeriksa jadwal…",
  };
  const status = getStatus(draft.event);

  useEffect(() => {
    if (path === "/buat-pesanan") {
      const params = new URLSearchParams(window.location.search);
      const event = params.get("event") as EventName | null;
      const account = params.get("account") ?? "";
      if (event && EVENT_NAMES.includes(event)) {
        setDraft((old) => ({
          ...old,
          event,
          date: "",
          selections: [blankSelection()],
          ticket: "",
          backupDate: "",
          backupSelections: [],
          backupTicket: "",
          quantity: 1,
          customer: { ...old.customer, accountType: usesAccountPricing(event) && accountTypes.includes(account) ? account : "" },
        }));
      }
    }
  }, [route, path]);

  const submitOrder = async () => {
    if (busy || !status.open) return;
    setSubmitError("");
    setBusy(true);
    try {
      const validation = validateCustomer(draft.customer, draft.event === "Konser");
      if (Object.keys(validation).length) throw new Error("Lengkapi data diri sebelum mengirim.");
      // Only the allowlisted order returned by parseOrder reaches the network.
      const payload = parseOrder({ ...draft, eventDate: draft.date });
      const response = await fetch("/order-service", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.code) throw new Error(result.error || "Kode pesanan belum diterima.");
      setCode(result.code);
      setSubmitted({ ...draft, customer: emptyCustomer });
      setDraft(initialDraft);
      navigate("/buat-pesanan/selesai");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Pesanan belum bisa dikirim.");
    } finally { setBusy(false); }
  };

  let content: ReactNode;
  if (path === "/") content = <Home getStatus={getStatus} />;
  else if (path === "/buat-pesanan") content = <OrderStepOne draft={draft} setDraft={setDraft} status={status} />;
  else if (path === "/buat-pesanan/data-diri")
    content = (
      <CustomerForm draft={draft} setDraft={setDraft} status={status} />
    );
  else if (path === "/buat-pesanan/konfirmasi")
    content = <Confirmation draft={draft} onSubmit={submitOrder} busy={busy} error={submitError} status={status} />;
  else if (path === "/buat-pesanan/selesai") content = submitted
    ? <Success draft={submitted} code={code} openTracking={() => { setTrackingCode(code); navigate("/cek-pesanan"); }} />
    : <main className="page"><div className="container"><div className="card p-6">
        <h1 className="text-xl font-semibold text-[var(--navy)]">Cek pesanan yang sudah dikirim</h1>
        <p className="mt-2 text-sm">Gunakan kode yang kamu simpan untuk melihat statusnya.</p>
        <Link className="text-link mt-3 inline-flex min-h-11 items-center" to="/cek-pesanan">Buka cek pesanan →</Link>
      </div></div></main>;
  else if (path === "/cek-pesanan") content = <OrderLookup initialCode={trackingCode} />;
  else if (path === "/pricelist") content = <Pricelist getStatus={getStatus} />;
  else if (path === "/syarat-ketentuan") content = <Terms />;
  else content = children;

  return (
    <div className="app">
      <Navbar path={path} />
      {content}
      <Footer />
    </div>
  );
}