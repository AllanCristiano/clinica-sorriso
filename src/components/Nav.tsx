"use client";
import { motion } from "framer-motion";
import { ease } from "./Reveal";

export default function Nav() {
  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, delay: 0.3, ease }}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-8"
    >
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-3 md:px-7">
        <a href="#" className="flex items-center gap-2 font-serif text-xl">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-sage text-sm text-white">L</span>
          Lumina
        </a>
        <ul className="hidden gap-8 text-sm text-ink/70 md:flex">
          <li><a href="#tour" className="hover:text-sage">Tour</a></li>
          <li><a href="#tratamentos" className="hover:text-sage">Tratamentos</a></li>
          <li><a href="#depoimentos" className="hover:text-sage">Depoimentos</a></li>
          <li><a href="#agendar" className="hover:text-sage">Contato</a></li>
        </ul>
        <a
          href="#agendar"
          className="rounded-full bg-ink px-5 py-2.5 text-sm text-white transition-colors hover:bg-sage-dark"
        >
          Agendar avaliação
        </a>
      </nav>
    </motion.header>
  );
}
