'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  MessageCircle,
} from 'lucide-react';
import { useRealtimeData } from './RealtimeProvider';
import { buildWhatsAppLink } from '@/lib/whatsapp';

interface ChatAction {
  label: string;
  href: string;
  external?: boolean;
}

interface ChatJobMatch {
  jobId: string;
  title: string;
  country: string;
  salaryRange: string;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  jobs?: ChatJobMatch[];
  actions?: ChatAction[];
}

const QUICK_CHIPS = [
  'Available Overseas Jobs',
  'Documents Needed to Apply',
  'Check Visa / App Status',
  'Hire Sri Lankan Workers',
  'SLBFE Licence & Office',
];

export default function ApexChatbot() {
  const pathname = usePathname();
  const { data } = useRealtimeData();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const whatsappNumber = data?.settings?.whatsappNumber || '+94 76 943 3869';
  const officeAddress =
    data?.settings?.officeAddress || 'No. 412, Galle Road, Colombo 03, Sri Lanka';
  const officeEmail = data?.settings?.officeEmail || 'careers@apexworldagencies.com';
  const workingHours = data?.settings?.workingHours || 'Mon – Sat: 8:30 AM – 5:30 PM';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Ayubowan! Welcome to Apex World Foreign Employment Agencies (SLBFE Lic. #3831). Ask me about open overseas jobs, required documents, visa tracking, or hiring verified Sri Lankan talent.',
      actions: [
        { label: 'Browse Live Jobs', href: '/jobs' },
        { label: 'Apply Online', href: '/apply' },
      ],
    },
  ]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, typing, open]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  function generateSmartReply(query: string): ChatMessage {
    const q = query.toLowerCase().trim();
    const activeJobs = (data?.jobs || []).filter(
      (j: any) => j.status === 'Active' || !j.status
    );
    const availableWorkers = data?.workers || [];

    // 1. Greetings
    if (/^(hi|hello|hey|ayubowan|vanakkam|assalamu|good\s*(morning|afternoon|evening))\b/i.test(q)) {
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Hello! I'm the Apex World Assistant. We currently have ${activeJobs.length} active overseas job orders and ${availableWorkers.length} trade-tested Sri Lankan candidates ready for deployment. How can I help you today?`,
        actions: [
          { label: 'Explore Open Jobs', href: '/jobs' },
          { label: 'Hire Talent', href: '/employers' },
        ],
      };
    }

    // 2. Employer / Hiring Inquiry
    if (/(hire|employer|company|manpower|recruit|worker|staff|talent|bulk|demand)/i.test(q) && !/(apply|my\s*cv|job\s*seeker)/i.test(q)) {
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Foreign employers can browse ${availableWorkers.length} trade-tested Sri Lankan professionals with verified skill ratings, or submit a bulk manpower demand for 14–30 day mobilization.`,
        actions: [
          { label: 'View Verified Talent Pool', href: '/employers' },
          { label: 'Submit Manpower Demand', href: '/employers/post-job' },
        ],
      };
    }

    // 3. Visa / Application Status Tracking
    if (/(status|track|visa|portal|progress|reference|app-|aw-|check)/i.test(q)) {
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: 'You can track your live medical, SLBFE, and visa progress in the Client Tracking Portal using your Client Code, or send an instant status inquiry to our officer desk.',
        actions: [
          { label: 'Open Tracking Portal', href: '/portal/login' },
          { label: 'Status Help & Checklist', href: '/help' },
        ],
      };
    }

    // 4. Documents / How to Apply
    if (/(document|passport|gamca|medical|police|nvq|how\s*to\s*apply|apply|requirement|fee|cost)/i.test(q)) {
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: 'To apply online, you need: (1) Valid Sri Lankan Passport (18+ months validity), (2) NVQ / trade certificates or service letters, (3) Police Clearance (for EU/Japan/Qatar), and (4) GAMCA medical readiness. Submitting takes under 2 minutes!',
        actions: [
          { label: 'Apply Online Now', href: '/apply' },
          { label: 'Full Visa Checklist', href: '/help' },
        ],
      };
    }

    // 5. License / Office / Leadership / Contact
    if (/(license|licence|slbfe|3831|office|address|colombo|anuradhapura|ceo|founder|jayapamthi|gawrawa|contact|phone|whatsapp|email)/i.test(q)) {
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Apex World Foreign Employment Agencies (Pvt) Ltd is officially licensed under SLBFE Licence #3831 (led by CEO Jayapamthi & Co-Founder Mr. Gawrawa Anuradhanayake). Office: ${officeAddress} • Hours: ${workingHours} • Email: ${officeEmail}.`,
        actions: [
          { label: 'About Us & Licence #3831', href: '/about' },
          {
            label: 'WhatsApp Officer Desk',
            href: buildWhatsAppLink(whatsappNumber, 'Hello Apex World! I have a question from your website.'),
            external: true,
          },
        ],
      };
    }

    // 6. Live Job Search by Country, Trade, or General Jobs keyword
    const countryAliases: Record<string, string[]> = {
      uae: ['uae', 'dubai', 'abu dhabi', 'emirates'],
      qatar: ['qatar', 'doha', 'lusail'],
      romania: ['romania', 'europe', 'eu', 'bucharest'],
      japan: ['japan', 'osaka', 'nagoya', 'ssw', 'caregiver'],
      saudi: ['saudi', 'ksa', 'riyadh', 'jeddah'],
      kuwait: ['kuwait'],
    };

    const matchedJobs = activeJobs.filter((j: any) => {
      const hay = `${j.title} ${j.country} ${j.city} ${j.category} ${j.salaryRange}`.toLowerCase();
      if (hay.includes(q)) return true;

      for (const terms of Object.values(countryAliases)) {
        if (terms.some((t) => q.includes(t)) && terms.some((t) => hay.includes(t))) {
          return true;
        }
      }

      const words = q.split(/\s+/).filter((w) => w.length >= 3);
      return words.some((w) => hay.includes(w));
    });

    if (matchedJobs.length > 0 || /(job|vacanc|salary|hiring|work|overseas|abroad)/i.test(q)) {
      const list = (matchedJobs.length > 0 ? matchedJobs : activeJobs).slice(0, 3);
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text:
          matchedJobs.length > 0
            ? `I found ${matchedJobs.length} verified overseas ${matchedJobs.length === 1 ? 'vacancy' : 'vacancies'} matching your search:`
            : `Here are our top live overseas vacancies (${activeJobs.length} active job orders right now):`,
        jobs: list.map((j: any) => ({
          jobId: j.jobId,
          title: j.title,
          country: j.country,
          salaryRange: j.salaryRange,
        })),
        actions: [
          { label: 'View All Open Jobs', href: '/jobs' },
          { label: 'Apply Online', href: '/apply' },
        ],
      };
    }

    // 7. Polite Fallback with Direct WhatsApp Handoff
    return {
      id: `bot-${Date.now()}`,
      sender: 'bot',
      text: `I want to make sure you get the exact answer! You can browse our live vacancies, check your application status, or send your question directly to our Colombo recruitment officer on WhatsApp (${whatsappNumber}).`,
      actions: [
        { label: 'Browse Jobs', href: '/jobs' },
        {
          label: 'Ask on WhatsApp',
          href: buildWhatsAppLink(
            whatsappNumber,
            `Hello Apex World! My question: ${query}`
          ),
          external: true,
        },
      ],
    };
  }

  function handleSend(textToSend?: string) {
    const query = (textToSend ?? input).trim();
    if (!query || typing) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setTyping(true);

    setTimeout(() => {
      const reply = generateSmartReply(query);
      setMessages((prev) => [...prev, reply]);
      setTyping(false);
    }, 320);
  }

  return (
    <div className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:bottom-24 right-3.5 sm:right-6 z-40 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-1.75rem)] max-w-[380px] sm:w-[390px] sm:max-w-none rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[72dvh] sm:max-h-[540px]"
          >
            {/* Header */}
            <div className="bg-apex-navy p-4 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
                  <img
                    src="/logo.jpg"
                    alt="Apex Assistant"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="font-bold text-sm">
                    Apex Smart Assistant
                  </div>
                  <div className="text-[11px] text-sky-200">
                    Instant Help • SLBFE #3831
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Apex Assistant"
                className="p-1.5 rounded-full hover:bg-white/15 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13.5px] sm:text-xs leading-relaxed shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-apex-cobalt text-white rounded-br-sm'
                        : 'bg-white border border-slate-200/90 text-slate-800 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Inline Live Job Matches */}
                  {msg.jobs && msg.jobs.length > 0 && (
                    <div className="mt-2 w-full max-w-[92%] space-y-2">
                      {msg.jobs.map((job) => (
                        <Link
                          key={job.jobId}
                          href={`/apply?jobId=${encodeURIComponent(job.jobId)}&jobTitle=${encodeURIComponent(job.title)}`}
                          className="block rounded-xl bg-white border border-sky-200/90 hover:border-apex-cobalt p-3 shadow-sm transition-all"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-apex-cobalt">
                            <span className="inline-flex items-center gap-1">
                              <Briefcase className="w-3 h-3" />
                              {job.country}
                            </span>
                            <span className="text-emerald-700">{job.salaryRange}</span>
                          </div>
                          <div className="font-bold text-xs text-apex-navy mt-1">
                            {job.title}
                          </div>
                          <div className="text-[11px] font-semibold text-apex-cobalt mt-1 inline-flex items-center gap-1">
                            <span>Apply Now</span>
                            <ArrowRight className="w-3 h-3" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Quick Action Links */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.actions.map((act) =>
                        act.external ? (
                          <a
                            key={act.label}
                            href={act.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shadow-sm transition-colors"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>{act.label}</span>
                          </a>
                        ) : (
                          <Link
                            key={act.label}
                            href={act.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 hover:border-apex-cobalt text-apex-cobalt text-[11px] font-semibold transition-colors"
                          >
                            <span>{act.label}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        )
                      )}
                    </div>
                  )}
                </div>
              ))}

              {typing && (
                <div className="flex items-start">
                  <div className="rounded-2xl rounded-bl-sm bg-white border border-slate-200 px-3.5 py-2 text-xs text-slate-400">
                    Typing...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Question Chips */}
            <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSend(chip)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-sky-50 hover:text-apex-cobalt text-[11px] font-medium text-slate-700 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about jobs, visas, or hiring..."
                className="flex-1 px-3.5 py-2 rounded-full bg-slate-100 text-xs text-apex-navy focus:outline-none focus:ring-2 focus:ring-apex-cobalt/40"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-apex-navy hover:bg-apex-cobalt text-white flex items-center justify-center transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="px-3 pb-2 bg-white flex items-center justify-center gap-1 text-[10px] text-slate-400">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>Apex World • 24/7 Instant Career &amp; Employer Assistant</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Apex Smart Assistant"
        className="group inline-flex items-center gap-2.5 pl-2.5 pr-5 py-2.5 rounded-full bg-apex-navy hover:bg-apex-cobalt text-white shadow-xl shadow-apex-navy/35 border border-white/20 transition-all hover:scale-105"
      >
        {open ? (
          <div className="w-9 h-9 rounded-full flex items-center justify-center">
            <X className="w-5 h-5" />
          </div>
        ) : (
          <>
            <img
              src="/images/apex-robot.jpg"
              alt="Apex AI Robot"
              className="w-9 h-9 rounded-full object-cover border border-apex-blue/50 shrink-0"
            />
            <span className="text-sm font-bold tracking-wide">
              Ask Apex AI
            </span>
          </>
        )}
      </button>
    </div>
  );
}
