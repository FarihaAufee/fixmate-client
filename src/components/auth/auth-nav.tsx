"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthSession, getDashboardLabel, getDashboardPath, signOutAndRedirect } from "@/lib/auth-session";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AuthNav() {
  const router = useRouter();
  const { data: session, isPending } = useAuthSession();

  if (isPending) {
    return <div className="h-10 w-24 rounded-full bg-muted/60" aria-hidden="true" />;
  }

  if (!session) {
    return (
      <div className="hidden items-center gap-2 md:flex">
        <Link href="/sign-in" className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "h-10 rounded-full px-4 text-sm text-muted-foreground hover:bg-mint/60 hover:text-primary")}>Sign in</Link>
        <Link href="/sign-up" className={cn(buttonVariants({ size: "lg" }), "h-10 rounded-full px-5 text-sm shadow-sm shadow-primary/20")}>Create account</Link>
      </div>
    );
  }

  return (
    <div className="hidden items-center gap-2 md:flex">
      <Link href={getDashboardPath(session.user.role)} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 rounded-full px-4 text-sm")}>{getDashboardLabel(session.user.role)}</Link>
      <Button variant="ghost" size="lg" className="h-10 rounded-full px-4 text-sm" onClick={() => signOutAndRedirect(router)}>Sign out</Button>
    </div>
  );
}

export function AuthNavMobile({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const { data: session, isPending } = useAuthSession();

  if (isPending) return null;

  if (!session) {
    return (
      <>
        <Link href="/sign-in" onClick={onNavigate} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 w-full rounded-full text-sm")}>Sign in</Link>
        <Link href="/sign-up" onClick={onNavigate} className={cn(buttonVariants({ size: "lg" }), "h-11 w-full rounded-full text-sm shadow-sm shadow-primary/20")}>Create account</Link>
      </>
    );
  }

  return (
    <>
      <Link href={getDashboardPath(session.user.role)} onClick={onNavigate} className={cn(buttonVariants({ size: "lg" }), "h-11 w-full rounded-full text-sm")}>{getDashboardLabel(session.user.role)}</Link>
      <Button variant="outline" size="lg" className="h-11 w-full rounded-full text-sm" onClick={async () => { onNavigate?.(); await signOutAndRedirect(router); }}>Sign out</Button>
    </>
  );
}
