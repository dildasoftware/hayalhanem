import Logo from '../../components/layout/Logo';
import World from '../../components/world/World';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <header className="absolute left-0 top-0 z-10 flex h-20 items-center px-5 md:px-8">
        <Logo />
      </header>
      <main className="flex items-center justify-center px-5 pb-16 pt-28">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <div className="relative hidden lg:block">
        <World view="kapi" />
      </div>
    </div>
  );
}
