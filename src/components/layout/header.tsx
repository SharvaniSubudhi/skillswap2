import { Handshake } from "lucide-react";

export function Header() {
  return (
    <header className="border-b bg-card shadow-sm sticky top-0 z-10">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Handshake className="h-8 w-8 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            SkillSwap Connect
          </h1>
        </div>
      </div>
    </header>
  );
}
