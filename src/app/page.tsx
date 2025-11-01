import { AgtClock } from '@/components/agt-clock';

const Logo = () => (
  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent font-bold text-primary-foreground text-lg shadow-lg">
    AGT
  </div>
);

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="p-5 md:p-7">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Logo />
            <div>
              <h1 className="text-xl font-bold font-headline">The AGT — Beauty & Rejuvenation Center</h1>
              <p className="text-sm text-muted-foreground">Restart · Rejuvenate · Remaster Life</p>
            </div>
          </div>
          <div className="hidden text-right text-xs text-muted-foreground md:block">
            <p>AGTX8000 prerequisite</p>
            <p>Treatments start at 8 BTC or US$100</p>
          </div>
        </div>
      </header>
      <main className="flex flex-grow items-center justify-center p-4">
        <AgtClock />
      </main>
      <footer className="py-5 text-center text-sm text-muted-foreground">
        Prototype for The AGT. Rotation synchronized with real seconds for safety.
      </footer>
    </div>
  );
}
