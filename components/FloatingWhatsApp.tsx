'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, PhoneCall, ShieldCheck } from 'lucide-react';
import { useRealtimeData } from './RealtimeProvider';
import { buildWhatsAppLink } from '@/lib/whatsapp';

function WhatsAppBrandIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.004 3.2c-7.072 0-12.8 5.728-12.8 12.8 0 2.256.592 4.464 1.712 6.416L3.2 28.8l6.56-1.712c1.888 1.024 4.016 1.568 6.244 1.568 7.072 0 12.8-5.728 12.8-12.8s-5.728-12.656-12.8-12.656zm0 23.296c-1.92 0-3.808-.512-5.456-1.488l-.384-.224-4.048 1.056 1.072-3.936-.256-.4c-1.072-1.712-1.648-3.68-1.648-5.712 0-5.888 4.8-10.688 10.72-10.688 5.888 0 10.688 4.8 10.688 10.688 0 5.92-4.8 10.704-10.688 10.704zm5.872-8.016c-.32-.16-1.904-.944-2.192-1.04-.288-.112-.512-.16-.72.16-.208.32-.832 1.04-1.008 1.248-.192.208-.368.24-.688.08-.32-.16-1.36-.496-2.592-1.6-.96-.848-1.6-1.904-1.792-2.224-.192-.32-.016-.496.144-.656.144-.144.32-.368.48-.56.16-.192.208-.32.32-.528.112-.208.048-.4-.032-.56-.08-.16-.72-1.728-.992-2.368-.256-.624-.528-.544-.72-.544h-.624c-.208 0-.56.08-.848.4-.288.32-1.12 1.088-1.12 2.656s1.152 3.088 1.312 3.296c.16.208 2.256 3.44 5.472 4.832.768.336 1.36.528 1.824.672.768.24 1.472.208 2.032.128.624-.096 1.904-.784 2.176-1.536.272-.752.272-1.392.192-1.536-.08-.144-.288-.224-.608-.384z" />
    </svg>
  );
}

export default function FloatingWhatsApp() {
  const pathname = usePathname();
  const { data } = useRealtimeData();
  const [open, setOpen] = useState(false);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const whatsappNumber = data?.settings?.whatsappNumber || '+94 76 943 3869';

  const quickPrompts = [
    {
      label: 'Inquire About Overseas Job Vacancies',
      msg: 'Hello Apex World Foreign Employment Agencies! I would like to inquire about current overseas job vacancies and application requirements.',
    },
    {
      label: 'Foreign Employer Hiring Sri Lankan Talent',
      msg: 'Hello Apex World Corporate Desk! We are an overseas employer looking to hire verified Sri Lankan manpower.',
    },
    {
      label: 'Check My Visa or Application Status',
      msg: 'Hello Apex World Recruitment Officer! I would like to check the status of my job application / visa processing.',
    },
  ];

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-6 right-3.5 sm:right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-1.75rem)] max-w-[360px] sm:w-96 sm:max-w-none rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="bg-[#075E54] p-4 text-white flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
                  <img
                    src="/logo.jpg"
                    alt="Apex Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="font-semibold text-sm">Apex World WhatsApp Desk</div>
                  <p className="text-xs text-emerald-100 mt-0.5">
                    {whatsappNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-white/75 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 space-y-3">
              <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <div className="flex items-center gap-1.5 text-slate-950 font-semibold mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>SLBFE Licensed Recruitment Assistance</span>
                </div>
                Select an inquiry topic to connect via WhatsApp with our Colombo recruitment officers:
              </div>

              <div className="space-y-2">
                {quickPrompts.map((item, idx) => (
                  <a
                    key={idx}
                    href={buildWhatsAppLink(whatsappNumber, item.msg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-[#25D366] text-xs font-semibold text-slate-800 transition-all group"
                  >
                    <span>{item.label}</span>
                    <Send className="w-3.5 h-3.5 text-[#128C7E] group-hover:translate-x-0.5 transition-transform" />
                  </a>
                ))}
              </div>
            </div>

            <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-[#25D366]" />
                {whatsappNumber}
              </span>
              <a
                href={buildWhatsAppLink(
                  whatsappNumber,
                  'Hello Apex World Foreign Employment Agencies (Pvt) Ltd!'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-1.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold transition-colors"
              >
                Start Chat
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Official Circular WhatsApp Logo Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={`Chat on WhatsApp (${whatsappNumber})`}
        title={`WhatsApp: ${whatsappNumber}`}
        className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-xl hover:scale-105 active:scale-95 flex items-center justify-center transition-all"
      >
        <WhatsAppBrandIcon className="w-8 h-8" />
      </button>
    </div>
  );
}
