import { useState } from "react";
import ApplicationModal from "./ApplicationModal";

const investment = 899000;
const fields = [
  { key: "volume", label: "Продажи в месяц, л", value: "1000" },
  { key: "price", label: "Цена продажи за литр, ₽", value: "180" },
  { key: "cost", label: "Переменные расходы на литр, ₽", value: "15" },
  { key: "fixed", label: "Постоянные расходы в месяц, ₽", value: "80000" },
] as const;
const format = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const money = (n: number) => format.format(n) + " ₽";

export default function CalculatorSection() {
  const [values, setValues] = useState<Record<string, string>>(Object.fromEntries(fields.map(f => [f.key, f.value])));
  const [open, setOpen] = useState(false);
  const valid = fields.every(({ key }) => values[key].trim() !== "" && Number.isFinite(+values[key]) && +values[key] >= 0 && +values[key] <= 100000000);
  const { volume, price, cost, fixed } = values;
  const revenue = +volume * +price;
  const expenses = +volume * +cost + +fixed;
  const profit = revenue - expenses;
  const payback = profit > 0 ? Math.ceil(investment / profit) + " мес." : "Не окупается";
  const comment = valid ? `Расчёт: ${volume} л/мес. по ${price} ₽/л, расходы ${cost} ₽/л + ${fixed} ₽/мес. Результат до налогов: ${money(profit)}/мес. Окупаемость: ${payback}.` : "";
  return <section className="farm-calc"><div className="farm-wrap">
    <h2>Рассчитайте экономику производства</h2>
    <p>Подставьте свои показатели. Начальные значения приведены для примера.</p>
    <div className="farm-estimate">
      <div className="farm-inputs">{fields.map(f => <label key={f.key}>{f.label}
        <input type="number" min="0" max="100000000" step="any" inputMode="decimal" value={values[f.key]}
          onChange={e => setValues({ ...values, [f.key]: e.target.value })} /></label>)}
        <small>В постоянные расходы включите аренду, оплату труда и другие ежемесячные платежи.</small>
      </div>
      <div className="farm-result" aria-live="polite">
        {valid ? <><p>Результат за месяц до налогов</p><strong>{money(profit)}</strong>
          <dl><div><dt>Выручка</dt><dd>{money(revenue)}</dd></div><div><dt>Расходы</dt><dd>{money(expenses)}</dd></div>
          <div><dt>Окупаемость 899 000 ₽</dt><dd>{payback}</dd></div></dl></> : <p>Заполните все четыре поля числами от 0 до 100 млн.</p>}
      </div>
    </div>
    <p className="farm-footnote">Срок считается с начала продаж при постоянных объёмах. Разовые расходы сверх цены франшизы и налоги в расчёт не входят.</p>
    <div className="farm-actions"><button className="farm-button" disabled={!valid} onClick={() => setOpen(true)}>Обсудить мой расчёт</button>
    <a className="farm-text-link" href="tel:+79277022777">Позвонить эксперту</a>
    {valid && <a className="farm-text-link" href={"https://wa.me/79277022777?text=" + encodeURIComponent(comment)}>Отправить в WhatsApp</a>}</div>
    <ApplicationModal open={open} onOpenChange={setOpen} defaultComment={comment} />
  </div></section>;
}
