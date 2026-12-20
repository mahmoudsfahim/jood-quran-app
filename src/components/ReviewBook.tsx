import React from 'react';
import { SURAHS_LIST } from '../data/surahsData';
import { byId, verses, queue, day, type Verse, type Card } from '../recitation/practice';
import { tokens } from '../recitation/align';

export function title(v: Verse) {
  return SURAHS_LIST[v.s - 1].name + ' ﴿' + v.v + '﴾';
}
export function ReviewBook({
  cards,
  open,
  remove,
  disabled,
}: {
  cards: Card[];
  open: (v: Verse) => void;
  remove: (id: string) => void;
  disabled: boolean;
}) {
  const due = queue(cards);
  const order = cards.slice().sort((a, b) => a.due.localeCompare(b.due) || b.count - a.count);
  return (
    <section className="rounded-2xl p-4 bg-[#F8F7F2] text-[#162E29] border border-[#A8DCCC] space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <strong>مراجعة اليوم · {due.length} آيات</strong>
        {due.length > 0 && (
          <button
            disabled={disabled}
            onClick={() => open(verses[byId.get(due[0])!])}
            className="rounded-xl bg-[#A8DCCC] px-4 py-2 font-bold"
          >
            ابدأ المراجعة
          </button>
        )}
      </div>
      <details>
        <summary className="cursor-pointer">دفتر الأخطاء المحتملة ({cards.length})</summary>
        <p className="my-2 text-sm">
          راجع المواضع بالتسميع الغيبي. بعد كل مراجعة كاملة بلا تلميحات تتباعد المواعيد إلى يوم ثم ٣ ثم ٧
          ثم ١٤ يومًا. يمكنك حذف تنبيه غير صحيح.
        </p>
        <ul className="max-h-72 overflow-auto divide-y">
          {order.map((c) => {
            const v = verses[byId.get(c.verse)!];
            const word = tokens(v.text)[c.index];
            return (
              <li key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <button className="text-right" disabled={disabled} onClick={() => open(v)}>
                  <strong>{title(v)}</strong> ·{' '}
                  {c.kind === 'extra'
                    ? word
                      ? 'زيادة قبل ' + word
                      : 'زيادة في النهاية'
                    : c.kind === 'missing'
                      ? 'لم تُسمع ' + word
                      : 'اختلاف في ' + word}
                  <div>
                    عدد المرات {c.count} · {c.due <= day() ? 'موعدها اليوم' : c.due}
                  </div>
                </button>
                <button disabled={disabled} onClick={() => remove(c.id)} className="underline p-2">
                  تجاهل التنبيه
                </button>
              </li>
            );
          })}
        </ul>
      </details>
    </section>
  );
}
