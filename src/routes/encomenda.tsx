import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { createCustomRequestFn } from "@/lib/admin.functions";
import { buildCustomRequestMessage, hasWhatsappConfigured, whatsappUrl } from "@/lib/whatsapp";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/encomenda")({
  head: () => ({
    meta: [
      { title: "Encomenda personalizada — Fiora Fio" },
      {
        name: "description",
        content:
          "Peça um amigurumi personalizado do seu personagem favorito, feito à mão pela Ana. Envie sua ideia pelo WhatsApp.",
      },
      { property: "og:title", content: "Encomenda personalizada — Fiora Fio" },
      {
        property: "og:description",
        content: "Conte sua ideia, tamanho e cores — a Ana prepara um orçamento com carinho.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { settings } = useCart();
  const createRequest = useServerFn(createCustomRequestFn);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [reference, setReference] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [deadline, setDeadline] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [notes, setNotes] = useState("");

  const agendaClosed = settings.ready && !settings.agenda_open;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (agendaClosed) {
      toast.error("Encomendas fechadas no momento 💗");
      return;
    }
    const win = window.open("", "_blank");
    setBusy(true);
    try {
      const res = await createRequest({
        data: { name, contact, email, reference, size, color, deadline, imageLink, notes },
      });
      if (hasWhatsappConfigured(res.whatsapp)) {
        const text = buildCustomRequestMessage({
          name,
          contact,
          reference,
          size,
          color,
          deadline,
          imageLink,
          notes,
        });
        const url = whatsappUrl(res.whatsapp, text);
        if (win) win.location.href = url;
        else window.location.href = url;
      } else {
        win?.close();
      }
      setSent(true);
    } catch (err) {
      win?.close();
      toast.error(
        err instanceof Error && err.message
          ? err.message
          : "Não consegui registrar sua encomenda. Tente de novo.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="text-7xl">💌</div>
        <h1 className="mt-6 font-script text-5xl font-bold text-terracotta">Encomenda enviada!</h1>
        <p className="mt-4 text-lg text-foreground">
          Sua ideia chegou pra Ana 💗 Ela vai te responder pelo contato informado para montar o
          orçamento e combinar prazo, frete e pagamento (Pix).
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-script text-5xl font-bold text-terracotta">Encomenda personalizada</h1>
      <p className="mt-4 text-lg leading-relaxed text-foreground">
        Tem uma ideia de peça? Conte o personagem, o tamanho e as cores que você imagina — a Ana
        prepara um orçamento com carinho. Peças personalizadas levam pelo menos 5 a 7 dias de
        produção, então peça com antecedência 🧶
      </p>

      {agendaClosed ? (
        <p
          className="mt-8 rounded-2xl border border-blush/60 bg-blush/15 p-5 text-center font-bold text-foreground"
          role="status"
        >
          Encomendas fechadas no momento 💗
          <br />
          <span className="mt-1 block text-sm font-medium text-muted-foreground">
            A agenda está cheia agora. Volte em breve para pedir sua peça personalizada.
          </span>
        </p>
      ) : (
        <form onSubmit={submit} className="mt-10 space-y-5 rounded-3xl border bg-card p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="enc-name">Nome *</Label>
              <Input
                id="enc-name"
                className="mt-1"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="enc-contact">WhatsApp ou Instagram *</Label>
              <Input
                id="enc-contact"
                className="mt-1"
                required
                maxLength={120}
                placeholder="@seuuser ou (11) 99999-9999"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="enc-email">E-mail (opcional)</Label>
            <Input
              id="enc-email"
              type="email"
              className="mt-1"
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="enc-reference">Personagem ou ideia *</Label>
            <Textarea
              id="enc-reference"
              className="mt-1"
              required
              rows={3}
              maxLength={1000}
              placeholder="Ex.: um amigurumi do Pikachu de chapéu de aniversário…"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <Label htmlFor="enc-size">Tamanho desejado</Label>
              <Input
                id="enc-size"
                className="mt-1"
                maxLength={120}
                placeholder="Ex.: cerca de 12 cm"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="enc-color">Cores</Label>
              <Input
                id="enc-color"
                className="mt-1"
                maxLength={120}
                placeholder="Ex.: amarelo e marrom"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="enc-deadline">Prazo desejado</Label>
              <Input
                id="enc-deadline"
                className="mt-1"
                maxLength={120}
                placeholder="Ex.: para 20/12"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="enc-image">Link da imagem de referência (opcional)</Label>
            <Input
              id="enc-image"
              type="url"
              className="mt-1"
              maxLength={500}
              placeholder="https://… cole aqui o link da foto que você quer como referência"
              value={imageLink}
              onChange={(e) => setImageLink(e.target.value)}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Sem envio de arquivo: cole o link de uma imagem pública (print, post, Pinterest etc.).
            </p>
          </div>
          <div>
            <Label htmlFor="enc-notes">Observações (opcional)</Label>
            <Textarea
              id="enc-notes"
              className="mt-1"
              rows={3}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={busy || !settings.ready}
            className="w-full rounded-full"
          >
            {busy ? "Enviando…" : "Enviar encomenda pelo WhatsApp 💬"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            O frete e o pagamento (Pix) são combinados com a Ana no WhatsApp.
          </p>
        </form>
      )}
    </div>
  );
}
