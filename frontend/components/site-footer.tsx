import Link from "next/link";
import { Logo } from "@/components/logo";

export default function SiteFooter() {
  return (
    <footer className="bg-ink-950 text-ink-200">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo onDark tagline />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-200/70">
            One platform for homeowners, engineers, contractors and site workers to design, price,
            build and pay with proof.
          </p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-ink-200/60">Platform</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><a className="hover:text-white" href="#how-it-works">How it works</a></li>
            <li><a className="hover:text-white" href="#roles">Roles</a></li>
            <li><a className="hover:text-white" href="#features">Features</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-ink-200/60">Account</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/login">Log in</Link></li>
            <li><Link className="hover:text-white" href="/register">Create an account</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-ink-200/60 sm:px-6">
          NirmanSutra is a final year project prototype (CS6P05NT, Itahari International College). © {new Date().getFullYear()} Unish Laxamba.
        </p>
      </div>
    </footer>
  );
}
