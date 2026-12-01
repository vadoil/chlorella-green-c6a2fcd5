import { useState } from "react";
import { Menu, X } from "lucide-react";
import facility from "@/assets/chlorella-facility-wide.jpg";
import "./franchise-home.css";

const links = [
  ["Комплект", "#package"], ["Экономика", "#calculator"],
  ["Как запуститься", "#steps"], ["Контакты", "#contacts"],
];

export default function HeroSection() {
  const [open, setOpen] = useState(false);
  return <>
    <header className="farm-nav"><div className="farm-wrap">
      <a className="farm-brand" href="#top">Chlorella Green</a>
      <button aria-expanded={open} aria-controls="farm-links" aria-label="Меню" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav id="farm-links" data-open={open}>{links.map(([label, url]) =>
        <a key={url} href={url} onClick={() => setOpen(false)}>{label}</a>)}</nav>
    </div></header>
    <section className="farm-hero" id="top"><div className="farm-wrap">
      <div><p className="farm-kicker">Франшиза от 899 000 ₽</p>
        <h1>Производство<br />живой хлореллы<br />в вашем регионе</h1>
        <p className="farm-intro">Биореактор для самостоятельной сборки, стартовые материалы и поддержка технолога.</p>
        <div className="farm-actions"><a className="farm-button" href="#calculator">Рассчитать экономику</a>
          <a className="farm-text-link" href="/chlorella-presentation.pdf" download>Презентация в PDF</a></div>
      </div>
      <img src={facility} alt="Ряды биореакторов с зелёной суспензией хлореллы" fetchPriority="high" />
    </div></section>
    <section id="package" className="farm-kit"><div className="farm-wrap">
      <h2>Что входит в стоимость</h2><div className="farm-kit-grid">
        <article><h3>Биореактор</h3><p>Комплект для сборки и инструкция по установке.</p></article>
        <article><h3>Стартовые материалы</h3><p>Культура хлореллы и питательная среда для первого запуска.</p></article>
        <article><h3>Сопровождение</h3><p>Документация и консультации по работе производства.</p></article>
      </div><a className="farm-text-link" href="#package-details">Полный состав комплекта</a>
    </div></section>
  </>;
}
