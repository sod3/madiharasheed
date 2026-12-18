"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function BrandIdentity({ title }: { title: string }) {
  return (
    <>
      <span className="brand-mark" aria-hidden="true">
        <BookOpen size={20} strokeWidth={1.65} aria-hidden="true" />
      </span>
      <span className="brand-name">{title}</span>
    </>
  );
}

export function Brand({ title }: { title: string }) {
  return (
    <Link href="/" className="brand" prefetch={false}>
      <BrandIdentity title={title} />
    </Link>
  );
}

export function Header({ title, links, current }: {
  title: string;
  links: { label: string; href: string }[];
  current: string;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const refocus = useRef(true);
  const contact = current === "/contact" ? "page" : undefined;

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 62rem)");
    const resize = () => {
      if (wide.matches && dialog.current?.open) {
        refocus.current = false;
        dialog.current.close();
      }
    };
    wide.addEventListener("change", resize);
    return () => wide.removeEventListener("change", resize);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("modal-open", open);
    return () => {
      document.documentElement.classList.remove("modal-open");
    };
  }, [open]);

  useEffect(() => {
    if (dialog.current?.open) dialog.current.close();
  }, [current]);

  function closeForNavigation(href: string) {
    refocus.current = current === href && window.location.pathname === href;
    dialog.current?.close();
  }

  return (
    <header className="header" data-site-header="">
      <div className="shell header-row">
        <Brand title={title} />
        <nav className="desktop-nav" aria-label="Main navigation">
          <div className="desktop-nav-links">
            {links.filter((link) => link.href !== "/contact").map((link) => (
              <Link key={link.href} href={link.href} aria-current={link.href === current ? "page" : undefined} prefetch={false}>{link.label}</Link>
            ))}
          </div>
          <Link href="/contact" className="button small header-contact" aria-current={contact} prefetch={false}>
            Contact <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </nav>
        <button
          ref={trigger}
          type="button"
          className="icon menu"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => {
            refocus.current = true;
            dialog.current?.showModal();
            setOpen(true);
          }}
        >
          <Menu size={20} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
      <div className="site-progress" aria-hidden="true" />
      <dialog
        className="mobile-nav"
        id="mobile-navigation"
        aria-label="Site menu"
        ref={dialog}
        onClose={() => {
          setOpen(false);
          if (refocus.current) trigger.current?.focus();
        }}
      >
        <div className="mobile-nav-top">
          <div className="shell mobile-nav-row">
            <span className="brand"><BrandIdentity title={title} /></span>
            <button className="icon" type="button" onClick={() => dialog.current?.close()} aria-label="Close menu" autoFocus>
              <X size={20} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
        <nav className="shell mobile-nav-links" aria-label="Mobile navigation">
          {links.map((link) => {
            const isContact = link.href === "/contact";
            const Indicator = isContact ? ArrowRight : ChevronRight;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={isContact ? "button small header-contact mobile-nav-contact" : "mobile-nav-link"}
                aria-current={link.href === current ? "page" : undefined}
                onClick={() => closeForNavigation(link.href)}
              >
                {link.label} <Indicator size={18} aria-hidden="true" />
              </Link>
            );
          })}
        </nav>
      </dialog>
    </header>
  );
}
