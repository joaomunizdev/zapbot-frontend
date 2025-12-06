import { FeatureCard } from "@/features/shared/components/feature-card";

export default function WhatsAppPage() {
  return (
    <FeatureCard
      title="WhatsApp"
      description="Gerenciamento e configurações do WhatsApp"
    >
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Tela em desenvolvimento</p>
        </div>
      </div>
    </FeatureCard>
  );
}

