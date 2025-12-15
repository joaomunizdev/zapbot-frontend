import Link from "next/link";
import Image from "next/image";
import { ThemeLogo } from "@/components/theme/theme-logo";
import { RegisterCard } from "@/features/auth/components/register-card";

export default function RegisterPage() {

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#EBEBEB] dark:bg-[#222222] px-4 py-10">
      <div className="flex w-full max-w-4xl overflow-hidden rounded-[40px] bg-[#151515]">
        {/* Bloco visual da esquerda */}
        <div className="relative hidden md:block w-1/2 p-8">
          <h1 className="pointer-events-none absolute z-10 top-8 left-8 max-w-full pe-8 text-3xl font-bold leading-snug text-zinc-50">
            Crie sua conta e comece agora.
            <p className="text-sm text-zinc-50 mt-6 font-normal">
              Um cadastro simples para acesso imediato à plataforma.
            </p>
          </h1>
          <Image
            src="/banner_login/register.webp"
            alt="Banner de registro"
            fill
            priority
            sizes="(min-width: 768px) 50vw, 0vw"
            className="object-cover"
            draggable="false"
          />
        </div>

        {/* Card de registro à direita */}
        <div className="flex w-full md:w-1/2 items-center justify-center px-8 py-10 bg-[#FFFFFF] dark:bg-[#151515]">
          <div className="w-full max-w-md space-y-8">
            <div className="flex flex-col items-center gap-6">
              <ThemeLogo width={260} height={80} priority />
              <p className="text-xl font-semibold text-[#151515] dark:text-zinc-50">Criar conta</p>
            </div>

            <div className="rounded-2xl px-6 py-6 md:px-8 md:py-2">
              <RegisterCard />
            </div>

            <p className="text-xs text-center text-zinc-500">
              Já tem uma conta?{" "}
              <Link
                href="/"
                className="font-medium text-[#29CF5F] hover:text-emerald-300 hover:underline"
              >
                Fazer login
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
