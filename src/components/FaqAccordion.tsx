import {useState} from 'react';
import {Plus, Minus} from 'lucide-react';
import {FaqItem} from '../data/types';

interface FaqAccordionProps {
  items: FaqItem[];
  theme?: 'light' | 'dark';
}

export function FaqAccordion({items, theme = 'light'}: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const isDark = theme === 'dark';

  if (items.length === 0) return null;

  return (
    <div className={`border-t ${isDark ? 'border-[#F7F4EE]/14' : 'border-[#D8CEBE]'}`}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;
        const buttonId = `faq-btn-${idx}`;

        return (
          <div
            key={item.question}
            className={`border-b ${isDark ? 'border-[#F7F4EE]/14' : 'border-[#D8CEBE]'}`}
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className={`w-full py-6 flex items-center justify-between gap-6 text-right cursor-pointer transition-colors ${
                  isDark ? 'text-[#F7F4EE] hover:text-[#E8DFD0]' : 'text-[#141210] hover:text-[#8F532C]'
                }`}
              >
                <span className="font-display text-xl md:text-[1.45rem] leading-snug font-normal">
                  {item.question}
                </span>
                <span className="shrink-0 text-[#B87345]" aria-hidden="true">
                  {isOpen ? <Minus className="w-4 h-4" strokeWidth={1.5} /> : <Plus className="w-4 h-4" strokeWidth={1.5} />}
                </span>
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!isOpen} className="pb-7 pl-10">
              <p className={`text-sm md:text-base leading-[1.85] max-w-3xl ${isDark ? 'text-[#E8DFD0]/80' : 'text-[#5F584E]'}`}>
                {item.answer}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
