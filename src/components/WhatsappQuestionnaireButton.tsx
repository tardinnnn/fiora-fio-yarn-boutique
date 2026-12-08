import { useState, type FormEvent, type ReactNode } from "react";
import { MessageCircle, X } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart-context";
import {
  CONTACT_DEADLINES,
  CONTACT_INTENTS,
  buildContactWhatsappMessage,
  whatsappUrl,
  type ContactIntent,
} from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

/**
 * Botão de WhatsApp que abre um mini-questionário antes do redirect:
 * a mensagem chega para a Ana já filtrada com nome, intenção e interesse.
 */
export function WhatsappQuestionnaireButton({
  variant = "floating",
  className,
  children,
}: {
  variant?: "floating" | "card";
  className?: string;
  children?: ReactNode;
}) {
  const { settings } = useCart();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [intent, setIntent] = useState<ContactIntent | "">("");
  const [interest, setInterest] = useState("");
  const [deadline, setDeadline] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Me conta seu nome primeiro 💗");
      return;
    }
    if (!intent) {
      toast.error("Escolha o que você procura 💗");
      return;
    }
    const text = buildContactWhatsappMessage({
      name: name.trim(),
      intent,
      interest: interest.trim(),
      deadline,
      city: city.trim(),
    });
    const finalText = notes.trim() ? `${text}\n📝 Detalhes: ${notes.trim()}` : text;
    window.open(whatsappUrl(settings.whatsapp, finalText), "_blank", "noopener");
    setOpen(false);
  };

  return (
    <>
      {variant === "floating" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="WhatsApp Fiora Fio"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-primary-foreground shadow-lg transition-transform hover:scale-105"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className={className}>
          {children}
        </button>
      )}

      {open && (
        <>
          <div
            className="fixed inset-0 z-50 bg-chocolate/40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={submit}
            aria-label="Antes de falar com a Ana"
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92vh] max-w-lg space-y-4 overflow-y-auto rounded-t-3xl bg-card p-6 shadow-2xl md:bottom-8 md:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-script text-3xl font-bold text-terracotta">
                Antes de falar com a Ana 💗
              </h2>
              <button type="button" aria-label="Fechar" onClick={() => setOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground">
              Responde rapidinho pra sua mensagem chegar pra Bia já com tudo que ela precisa saber
              🧶
            </p>

            <div>
              <Label htmlFor="waq-name">Seu nome *</Label>
              <Input
                id="waq-name"
                className="mt-1"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <fieldset>
              <legend className="text-sm font-bold">O que você procura? *</legend>
              <div className="mt-2 grid gap-2">
                {CONTACT_INTENTS.map((option) => (
                  <label key={option.value} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="waq-intent"
                      checked={intent === option.value}
                      onChange={() => setIntent(option.value)}
                      className="accent-terracotta"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <Label htmlFor="waq-interest">Peça ou personagem de interesse</Label>
              <Input
                id="waq-interest"
                className="mt-1"
                maxLength={200}
                placeholder="Ex.: Pikachu, Hello Kitty de vestido rosa…"
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="waq-deadline">Prazo</Label>
                <select
                  id="waq-deadline"
                  className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                >
                  <option value="">Tanto faz / ainda não sei</option>
                  {CONTACT_DEADLINES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="waq-city">Sua cidade</Label>
                <Input
                  id="waq-city"
                  className="mt-1"
                  maxLength={120}
                  placeholder="Ex.: Curitiba"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="waq-notes">Mais algum detalhe? (opcional)</Label>
              <Textarea
                id="waq-notes"
                className="mt-1"
                rows={2}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <Button type="submit" size="lg" className="w-full rounded-full">
              <MessageCircle className="mr-2 h-5 w-5" /> Ir para o WhatsApp 💬
            </Button>
          </form>
        </>
      )}
    </>
  );
}
