import Link from "next/link";
import Image from "next/image";
import { ThemeLogo } from "@/components/theme/theme-logo";
import { LoginCard } from "@/features/auth/components/login-card";

const bannerLogin = [
  {
    id: 1,
    image: "/banner_login/1.webp",
    title: "Automação inteligente para WhatsApp.",
    description: "Crie fluxos, respostas e atendimentos automáticos em minutos."
  },
  {
    id: 2,
    image: "/banner_login/2.webp",
    title: "Seu WhatsApp trabalhando por você.",
    description: "Automação que responde na hora, sem esforço."
  },
  {
    id: 3,
    image: "/banner_login/3.webp",
    title: "Transforme conversas em vendas.",
    description: "Responda clientes automaticamente e economize horas por dia."
  },
  {
    id: 4,
    image: "/banner_login/4.webp",
    title: "Atenda mais clientes, sem contratar mais gente.",
    description: "Use automações para escalar seu atendimento no WhatsApp."
  },
];

export default function HomePage() {
  const randomBanner =
    bannerLogin[Math.floor(Math.random() * bannerLogin.length)];

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#EBEBEB] dark:bg-[#222222] px-4 py-10">
      <div className="flex w-full max-w-4xl h-[600px] overflow-hidden rounded-[40px] dark:bg-[#151515]">
        {/* Bloco visual da esquerda */}
        <div className="relative hidden md:block w-1/2 p-8">
          <h1 className="pointer-events-none absolute z-10 top-8 left-8 max-w-full pe-8 text-3xl font-bold leading-snug text-zinc-50">
            {randomBanner.title}
            <p className="text-sm text-zinc-50 mt-6 font-normal">
              {randomBanner.description}
            </p>
          </h1>
          <Image
            src={randomBanner.image}
            alt={randomBanner.title}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 0vw"
            className="object-cover"
            draggable="false"
          />
        </div>

        {/* Card de login à direita */}
        <div className="flex w-full md:w-1/2 items-center justify-center px-8 py-10 bg-[#FFFFFF] dark:bg-[#151515]">
          <div className="w-full max-w-md space-y-8">
            <div className="flex flex-col items-center gap-6">
              <ThemeLogo width={260} height={80} priority />
              <p className="text-xl font-semibold text-[#151515] dark:text-zinc-50">Seja bem vindo</p>
            </div>

            <div className="rounded-2xl px-6 py-6 md:px-8 md:py-8">
              <LoginCard />
            </div>

            <p className="text-xs text-center text-zinc-500">
              Não tem uma conta?{" "}
              <Link
                href="/register"
                className="font-medium text-[#29CF5F] hover:text-emerald-300 hover:underline"
              >
                Criar conta
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}