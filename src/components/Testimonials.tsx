import Image from "next/image";
import { Reveal } from "./Reveal";

const items = [
  { quote: "Eu tinha pavor de dentista. Aqui foi a primeira vez que dormi na cadeira.", who: "Mariana S.", what: "Lentes de contato dental" },
  { quote: "Vi meu sorriso novo na tela antes de começar. Ficou exatamente igual.", who: "Ricardo A.", what: "Implantes" },
  { quote: "Atendimento pontual, ambiente lindo e equipe muito atenciosa com meus filhos.", who: "Juliana P.", what: "Odontopediatria" },
];

const stats = [
  ["15+", "anos de experiência"],
  ["12 mil", "sorrisos atendidos"],
  ["4,9 ★", "avaliação no Google"],
];

export default function Testimonials() {
  return (
    <section id="depoimentos" className="bg-paper px-4 py-28 md:px-12 md:py-36">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-2 md:items-end">
          <Reveal>
            <p className="eyebrow mb-4">Depoimentos</p>
            <h2 className="font-serif text-4xl font-light leading-tight md:text-6xl">
              Quem sai daqui, <em className="text-sage">sorri diferente.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.15} className="grid grid-cols-3 gap-4">
            {stats.map(([n, l]) => (
              <div key={l} className="border-l border-ink/15 pl-4">
                <p className="font-serif text-3xl md:text-4xl">{n}</p>
                <p className="mt-1 text-xs text-muted">{l}</p>
              </div>
            ))}
          </Reveal>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {items.map((t, i) => (
            <Reveal key={t.who} delay={i * 0.1}>
              <figure className="h-full rounded-3xl bg-white p-8 shadow-[0_20px_60px_-35px_rgba(28,36,34,0.4)]">
                <p className="font-serif text-4xl leading-none text-oak">“</p>
                <blockquote className="mt-2 text-lg leading-relaxed">{t.quote}</blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="font-medium">{t.who}</span>
                  <span className="text-muted"> · {t.what}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal className="relative mt-16 aspect-[21/9] overflow-hidden rounded-3xl">
          <Image src="/images/s5.webp" alt="Lounge de espera da clínica" fill sizes="(min-width:1152px) 1152px, 100vw" className="object-cover" />
        </Reveal>
      </div>
    </section>
  );
}
