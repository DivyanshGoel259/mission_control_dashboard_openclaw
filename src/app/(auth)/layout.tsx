import { Zap } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Left - Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center gradient-vanna relative overflow-hidden">
        <div className="relative z-10 text-center text-white px-12">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <Zap className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">Vanna Protocol</h1>
          <p className="text-lg text-white/80">Mission Control Dashboard</p>
          <p className="text-sm text-white/60 mt-2">Manage your AI agent army with precision</p>
        </div>
        {/* Animated bg circles */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-white/5" />
          <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-white/5" />
          <div className="absolute top-1/2 left-1/4 h-40 w-40 rounded-full bg-white/5" />
        </div>
      </div>
      {/* Right - Form */}
      <div className="flex flex-1 items-center justify-center p-8 bg-[var(--background)]">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
}
