"use client";
import { useState, type FormEvent } from "react";
import { Reveal } from "./Reveal";

export default function Contact() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: enviar para a agenda / CRM da clínica
    setSent(true);
  }

  const field =
    "w-full rounded-2xl border border-ink/10 bg-white px-5 py-4 outline-none transition-colors placeholder:text-muted focus:border-sage";

  return (
    <section id="agendar" className="bg-sand px-4 py-28 md:px-12 md:py-36">
      <div className="mx-auto grid max-w-6xl gap-14 md:grid-cols-2">
        <Reveal>
          <p className="eyebrow mb-4">Agende sua avaliação</p>
          <h2 className="font-serif text-4xl font-light leading-tight md:text-6xl">Agora que você já conhece a casa, venha tomar um café.</h2>
          <div className="mt-10 space-y-5 text-sm">
            <p><span className="block text-muted">Endereço</span>Rua Exemplo, 123 — Jardins, São Paulo</p>
            <p><span className="block text-muted">Horário</span>Seg a sex 8h–20h · Sáb 8h–14h</p>
            <p><span className="block text-muted">Telefone</span>(11) 0000-0000</p>
          </div>
          <a
            href="#"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Falar no WhatsApp
          </a>
        </Reveal>

        <Reveal delay={0.15}>
          {sent ? (
            <div className="grid h-full place-items-center rounded-3xl bg-white p-10 text-center">
              <div>
                <p className="font-serif text-4xl">Obrigado!</p>
                <p className="mt-3 text-muted">Nossa equipe entra em contato em até 2 horas úteis para confirmar seu horário.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4 rounded-3xl bg-white/60 p-6 md:p-8">
              <input required name="nome" placeholder="Seu nome" className={field} />
              <div className="grid gap-4 md:grid-cols-2">
                <input required type="tel" name="telefone" placeholder="WhatsApp" className={field} />
                <input type="email" name="email" placeholder="E-mail (opcional)" className={field} />
              </div>
              <select name="tratamento" defaultValue="" className={field}>
                <option value="" disabled>Qual tratamento te interessa?</option>
                <option>Avaliação geral</option>
                <option>Implantes</option>
                <option>Lentes de contato dental</option>
                <option>Alinhadores invisíveis</option>
                <option>Clareamento</option>
                <option>Odontopediatria</option>
              </select>
              <select name="periodo" defaultValue="" className={field}>
                <option value="" disabled>Melhor período</option>
                <option>Manhã</option>
                <option>Tarde</option>
                <option>Noite</option>
              </select>
              <button type="submit" className="w-full rounded-full bg-sage py-4 font-medium text-white transition-colors hover:bg-sage-dark">
                Quero agendar minha avaliação
              </button>
              <p className="text-center text-xs text-muted">Seus dados são usados apenas para o agendamento.</p>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
