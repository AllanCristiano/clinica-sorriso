export default function Footer() {
  return (
    <footer className="bg-ink px-4 py-14 text-white/70 md:px-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 text-sm md:flex-row md:items-center md:justify-between">
        <p className="font-serif text-2xl text-white">Lumina Odontologia</p>
        <p>Responsável técnico: Dr(a). Nome Sobrenome · CRO-SP 00000</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white">Instagram</a>
          <a href="#" className="hover:text-white">WhatsApp</a>
          <a href="#" className="hover:text-white">Google</a>
        </div>
      </div>
    </footer>
  );
}
