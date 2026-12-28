import { useState, useEffect } from "react";
import { MiauLogo } from './assets/MiauLogo';
import { go } from './lib/utils';
import { CatHeroIllustration } from './assets/CatHeroIllustration';
import { CatMeditatingIllustration } from './assets/CatMeditatingIllustration';
import { CatChampionIllustration } from './assets/CatChampionIllustration';
import { CatHeadphonesIllustration } from './assets/CatHeadphonesIllustration';

const features = [
  {
    icon: "💬",
    title: "Mensagens instantâneas",
    desc: "Troca de mensagens rápida, segura e sem complicações, garantindo praticidade e confiança em cada interação.",
    color: "bg-pink-50",
  },
  {
    icon: "💳",
    title: "Pagamento facilitado",
    desc: "Mantenha tudo organizado, simplifique processos, facilite sua rotina e conquiste mais produtividade no dia a dia.",
    color: "bg-yellow-50",
  },
  {
    icon: "📍",
    title: "Interaja de qualquer lugar",
    desc: "Esteja presente em qualquer lugar, a qualquer momento, com praticidade, segurança e total liberdade.",
    color: "bg-orange-50",
  },
  {
    icon: "⭐",
    title: "Atendimento personalizados",
    desc: "Transforme seu atendimento em uma experiência única.",
    color: "bg-purple-50",
  },
];

const testimonials = [
  {
    quote: "Sempre fui cético em relação a serviços digitais, mas a experiência com a MIAU me surpreendeu. O atendimento é extremamente atencioso e profissional, sempre pronto para ajudar e tornar tudo mais simples. Foi tão positivo que até recomendei para colegas, e hoje todos nós adoramos contar com a MIAU.",
    name: "Davi Cardoso",
    info: "34 anos, SP",
    color: "bg-pink-200",
  },
  {
    quote: "O atendimento da MIAU é indispensável para quem busca praticidade e confiança no dia a dia. Resolver demandas e tirar dúvidas ficou muito mais fácil e rápido com a equipe. Altamente recomendado.",
    name: "Roberta Argeri",
    info: "48 anos, Santos",
    color: "bg-yellow-300",
  },
  {
    quote: "Minha equipe e eu utilizamos a MIAU juntos e isso tornou muito mais fácil organizar nossas demandas e acompanhar cada detalhe do atendimento. Tudo flui sem complicações e todos ficam satisfeitos com o suporte recebido.",
    name: "Vera Menezes",
    info: "36 anos, Curitiba",
    color: "bg-blue-300",
  },
];

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900" style={{ fontFamily: "'Inter', 'Helvetica Neue', sans-serif" }}>
      {/* HEADER */}
      <header className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${scrolled ? "shadow-md" : "border-b border-gray-100"}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer w-32">
            <MiauLogo />
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <button type="button" onClick={() => go("/app")} className="text-gray-800 font-medium hover:text-pink-500 transition-colors text-base">
              App
            </button>
            <button type="button" onClick={() => go("/forja")} className="text-gray-800 font-medium hover:text-pink-500 transition-colors text-base">
              Forja
            </button>
            {["Sobre", "Contato"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-gray-800 font-medium hover:text-pink-500 transition-colors text-base">
                {item}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <a
              href="#"
              className="hidden md:inline-flex items-center px-5 py-2.5 font-bold text-sm border-2 border-black rounded-xl transition-transform hover:scale-105 active:scale-95"
              style={{ background: "#F88C39" }}
            >
              Preços e planos
            </a>
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <div className="w-6 h-0.5 bg-gray-900 mb-1.5" />
              <div className="w-6 h-0.5 bg-gray-900 mb-1.5" />
              <div className="w-6 h-0.5 bg-gray-900" />
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden px-6 pb-4 flex flex-col gap-4 border-t border-gray-100 bg-white">
            <button type="button" onClick={() => { setMenuOpen(false); go("/app"); }} className="text-left text-gray-800 font-medium text-base py-1">
              App
            </button>
            <button type="button" onClick={() => { setMenuOpen(false); go("/forja"); }} className="text-left text-gray-800 font-medium text-base py-1">
              Forja
            </button>
            {["Sobre", "Contato"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-gray-800 font-medium text-base py-1">
                {item}
              </a>
            ))}
            <a
              href="#"
              className="inline-flex items-center justify-center px-5 py-2.5 font-bold text-sm border-2 border-black rounded-xl"
              style={{ background: "#F88C39" }}
            >
              Preços e planos
            </a>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-6 py-16 md:py-24 flex flex-col md:flex-row items-center gap-10">
        <div className="flex-1 max-w-xl">
          <h1 className="text-5xl md:text-6xl font-black leading-tight mb-5 text-gray-900" style={{ letterSpacing: "-1.5px" }}>
            Melhore seu atendimento de maneira simples.
          </h1>
          <p className="text-lg text-gray-500 mb-8">Liberte-se do operacional.</p>
          <a
            href="#"
            className="inline-flex items-center px-7 py-3 border-2 border-gray-900 rounded-xl font-semibold text-base hover:bg-gray-900 hover:text-white transition-all duration-200"
          >
            Conhecer planos
          </a>
        </div>
        <div className="flex-1 w-full max-w-lg h-80 md:h-96 flex items-center justify-center">
          {/* Aqui estava a imagem quebrada do Claude, substituímos pela ilustração! */}
          <CatHeroIllustration />
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-4xl md:text-5xl font-black text-center mb-14" style={{ letterSpacing: "-1px" }}>
          Simplificamos o seu trabalho
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl bg-gray-100 p-6 flex flex-col gap-4 group hover:shadow-lg transition-shadow duration-200"
            >
              <div className="w-full h-36 flex items-center justify-center bg-gray-200 rounded-xl text-5xl">
                {f.icon}
              </div>
              <h3 className="font-bold text-lg leading-tight">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              <a href="#" className="font-bold text-sm flex items-center gap-1 mt-auto text-gray-900 hover:text-pink-500 transition-colors">
                Saiba mais <span className="text-lg">›</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* CONVERSÃO SECTION — orange bg */}
      <section className="w-full my-8" style={{ background: "#F88C39" }}>
        <div className="max-w-7xl mx-auto px-6 py-16 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 w-full max-w-sm h-72">
            <CatMeditatingIllustration />
          </div>
          <div className="flex-1 max-w-lg">
            <h2 className="text-4xl md:text-5xl font-black leading-tight mb-5 text-gray-900" style={{ letterSpacing: "-1px" }}>
              Aumente a taxa de conversão
            </h2>
            <p className="text-xl font-bold mb-8 text-gray-900">
              Com a Miau fica muito fácil vender no automático e retomar conversa com potenciais clientes
            </p>
            <ul className="space-y-4">
              {[
                "Utilize um número de WhatsApp com múltiplos usuários",
                "Equilibre as mensagens entre sua equipe",
                "Crie anotações relevantes nos chats",
                "Tenha insights com os relatórios personalizados",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-gray-900 font-medium">
                  <span className="mt-0.5 w-6 h-6 rounded-full border-2 border-gray-900 flex items-center justify-center flex-shrink-0 text-sm font-bold">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CHAMPION — pink bg */}
      <section className="w-full overflow-hidden relative" style={{ background: "#F82D8C" }}>
        <div className="max-w-3xl mx-auto px-6 py-12 text-center relative z-10">
          <div className="h-72 mx-auto max-w-xs">
            <CatChampionIllustration />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white mt-4" style={{ letterSpacing: "-1px" }}>
            Pense. Crie. Resolva.
          </h2>
        </div>
      </section>

      {/* SUPORTE / FEATURES CARDS */}
      <section id="sobre" className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-4xl md:text-5xl font-black text-center mb-14" style={{ letterSpacing: "-1px" }}>
          Concentre o atendimento em um único local
        </h2>
        <div className="rounded-3xl border border-gray-200 overflow-hidden">
          {[
            {
              title: "Suporte rápido",
              desc: "Obtenha ajuda rápida sempre que precisar com nossa equipe de suporte dedicada, disponível 24 horas por dia, 7 dias por semana.",
              bg: "bg-gray-100",
              illustration: <CatHeadphonesIllustration />,
            },
            {
              title: "Seguro",
              desc: "Seus dados e pagamentos são protegidos com criptografia avançada para sua total tranquilidade.",
              bg: "bg-white",
              illustration: (
                <div className="text-7xl flex items-center justify-center h-full">🛡️</div>
              ),
            },
            {
              title: "Fácil de usar",
              desc: "Desfrute de uma experiência prática e acessível, facilitando cada interação.",
              bg: "bg-gray-100",
              illustration: (
                <div className="text-7xl flex items-center justify-center h-full">👋</div>
              ),
            },
          ].map((card) => (
            <div
              key={card.title}
              className={`${card.bg} flex flex-col md:flex-row items-center gap-8 px-10 py-10 border-b border-gray-200 last:border-b-0`}
            >
              <div className="w-28 h-28 flex-shrink-0">{card.illustration}</div>
              <div>
                <h3 className="text-2xl font-bold mb-2">{card.title}</h3>
                <p className="text-gray-500 text-base leading-relaxed max-w-md">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-4xl md:text-5xl font-black text-center mb-12" style={{ letterSpacing: "-1px" }}>
          Somos uma solução de automação completa, vamos muito além de um simples chatbot.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-2xl bg-gray-100 p-7 flex flex-col gap-5 hover:shadow-md transition-shadow">
              <p className="text-gray-700 text-sm leading-relaxed flex-1">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-full ${t.color} flex-shrink-0`}
                />
                <div>
                  <p className="font-bold text-gray-900">{t.name}</p>
                  <p className="text-sm text-gray-500">{t.info}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BOTTOM */}
      <section className="max-w-4xl mx-auto px-6 py-10 mb-16">
        <div className="border-2 border-gray-200 rounded-3xl p-12 text-center">
          <p className="text-gray-500 text-base mb-8">
            Entre hoje mesmo no futuro do atendimento. Um agente de IA que simplifica e agiliza cada interação, oferecendo respostas rápidas e soluções inteligentes.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <a href="#" className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 rounded-xl font-semibold text-sm hover:border-gray-900 transition-colors">
              🏷️ Preços
            </a>
            <a href="#" className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 rounded-xl font-semibold text-sm hover:border-gray-900 transition-colors">
              🚀 Planos
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contato" className="bg-gray-950 text-white">
        <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          <div>
            <div className="mb-3 w-32" style={{ filter: "brightness(0) invert(1)" }}>
              <MiauLogo />
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Agência digital pensada para todos. Simples, segura e eficiente.
            </p>
          </div>
          <div>
            <p className="font-bold mb-4 text-white">Links úteis</p>
            {["Contato", "Termos de uso", "Privacidade e Cookies"].map((l) => (
              <a key={l} href="#" className="block text-gray-300 font-semibold text-sm mb-2 hover:text-white transition-colors">
                {l}
              </a>
            ))}
          </div>
          <div>
            <p className="font-bold mb-4 text-white">Redes sociais</p>
            <div className="flex gap-4 text-gray-300 text-xl">
              <a href="#" className="hover:text-white transition-colors">📷</a>
              <a href="#" className="hover:text-white transition-colors">🎵</a>
              <a href="#" className="hover:text-white transition-colors">𝕏</a>
            </div>
          </div>
          <div>
            <p className="font-bold mb-4 text-white">Contato</p>
            <p className="text-gray-400 text-sm leading-loose">
              Avenida Rio Branco, 82<br />
              São Paulo, SP 01206-000<br />
              (11) 94112-1250<br />
              miauautomacao@gmail.com
            </p>
          </div>
        </div>
        <div className="border-t border-gray-800 px-6 py-5 max-w-7xl mx-auto">
          <p className="text-gray-500 text-sm">©2026. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}