import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/arena-logo.png";

export function ArenaHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className="arena-header">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3" aria-label="Arena Fitness — início">
          <img src={logo} alt="" width={64} height={48} className="h-10 w-12 object-contain" />
          <span className="font-display text-2xl leading-none">ARENA <span className="text-primary">FITNESS</span></span>
        </Link>
        {!compact && <Button variant="ghost" asChild className="hidden gap-2 text-xs text-muted-foreground sm:inline-flex"><Link to="/privacidade">Privacidade <ArrowUpRight /></Link></Button>}
        <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:hidden"><span className="h-1.5 w-1.5 rounded-full bg-primary" />Recepção</span>
      </div>
    </header>
  );
}