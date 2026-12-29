'use client';

import type { FormEvent } from 'react';
import { connect, quote } from '@/data/pages';

const field = 'mt-2 block w-full rounded border-[1.5px] border-[#7fa593] bg-white px-4 py-3.5 text-lg text-ink placeholder:text-[#557266]';
const label = 'block text-lg font-semibold text-ink';

// ponytail: opens the visitor's own mail app addressed to the company. Post to a mail service instead once one is chosen.
function send(event: FormEvent<HTMLFormElement>): void {
  event.preventDefault();
  const body = [...new FormData(event.currentTarget)].filter(([, value]) => value !== '').map(([name, value]) => `${name}: ${String(value)}`).join('\r\n');
  window.location.href = `mailto:${connect.email}?subject=${encodeURIComponent(quote.title)}&body=${encodeURIComponent(body)}`;
}

export function QuoteForm() {
  return (
    <form onSubmit={send} className="grid max-w-4xl gap-7 sm:grid-cols-2">
      {quote.fields.map((item) => (
        <label key={item.name} className={`${label} ${item.half ? '' : 'sm:col-span-2'}`}>
          {item.label}
          <input name={item.label} type={item.type} autoComplete={item.name} placeholder={item.placeholder} className={field} />
        </label>
      ))}
      <label className={`${label} sm:col-span-2`}>
        {quote.service}
        <select name={quote.service} defaultValue="" className={`${field} h-14 py-0`}>
          <option value="">{quote.choose}</option>
          {quote.options.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
      <label className={`${label} sm:col-span-2`}>
        {quote.details}
        <textarea name={quote.details} rows={5} className={field} />
      </label>
      <div className="sm:col-span-2"><button type="submit" className="btn text-lg">{quote.button}</button></div>
    </form>
  );
}
