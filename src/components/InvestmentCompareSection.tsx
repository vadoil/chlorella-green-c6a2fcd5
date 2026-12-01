import { useState } from "react";
import "./investment-compare.css";

const alternatives = [
  { key: "deposit", label: "Вклад" },
  { key: "realestate", label: "Недвижимость" },
  { key: "stocks", label: "Акции" },
] as const;

const rows = [
  { label: "Порог входа", chlorella: "от 899 тыс. ₽", deposit: "от 100 тыс. ₽", realestate: "от 8 млн ₽", stocks: "от 50 тыс. ₽" },
  { label: "Годовая доходность", chlorella: "120–180 %", deposit: "16–20 %", realestate: "8–12 %", stocks: "10–25 %" },
  { label: "Окупаемость", chlorella: "4–6 мес.", deposit: "5+ лет", realestate: "12–18 лет", stocks: "5–10 лет" },
  { label: "Контроль над активом", chlorella: "Полный", deposit: "Низкий", realestate: "Средний", stocks: "Низкий" },
  { label: "Защита от инфляции", chlorella: "Да", deposit: "Нет", realestate: "Да", stocks: "Частично" },
  { label: "Ликвидность", chlorella: "Средняя", deposit: "—", realestate: "Высокая", stocks: "Высокая" },
];

export default function InvestmentCompareSection() {
  const [selected, setSelected] = useState("deposit");

  return (
    <section id="investment-comparison" aria-labelledby="investment-title" className="investment">
      <div className="investment-card">
        <header className="investment-header">
          <p className="investment-kicker">Сравнение инвестиций</p>
          <h2 id="investment-title">Куда вложить<br /><span>900 000 ₽?</span></h2>
          <p className="investment-intro">Сравните производство хлореллы с вкладом, недвижимостью и акциями.</p>
        </header>
        <div className="investment-content">
          <label className="investment-picker">
            С чем сравнить хлореллу
            <select value={selected} onChange={(event) => setSelected(event.target.value)}>
              {alternatives.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <table aria-label="Сравнение инвестиций">
            <thead>
              <tr>
                <th scope="col">Показатель</th>
                <th scope="col">Хлорелла</th>
                {alternatives.map(({ key, label }) => (
                  <th key={key} scope="col" data-selected={selected === key}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>{row.chlorella}</td>
                  {alternatives.map(({ key }) => (
                    <td key={key} data-selected={selected === key}>{row[key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="investment-note">Доходность хлореллы рассчитана по модели франшизы. Фактический результат зависит от затрат и продаж.</p>
          <a className="investment-link" href="#calculator">Рассчитать доход от хлореллы</a>
        </div>
      </div>
    </section>
  );
}
