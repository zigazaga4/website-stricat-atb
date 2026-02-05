'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

const generalFaqs = [
  {
    question: "What is AllTradeBot?",
    answer: "AllTradeBot is an institutional-grade market intelligence platform designed to empower traders with advanced analytics, real-time data synthesis, and disciplined risk management tools. It uses a multi-agent AI system to process vast amounts of market data and provide actionable insights."
  },
  {
    question: "Is AllTradeBot fully automated?",
    answer: "While AllTradeBot offers powerful automation capabilities, it is not designed for 'blind' trading. We prioritize human oversight and control. The platform supports various modes, from automated market analysis to discretionary decision support, providing you with the trading information and structured insights needed to execute your own strategy."
  },
  {
    question: "Is the platform suitable for beginners?",
    answer: "Yes. AllTradeBot is built with modularity in mind. Beginners can use the platform for education, market scanning, and risk monitoring without needing complex configuration. As you grow, you can unlock more advanced features and algorithmic tools tailored to professional needs."
  },
  {
    question: "How does the AI technology work?",
    answer: "Our platform relies on a coordinated network of specialized AI agents. Each agent focuses on a specific aspect of the market—such as technical analysis, sentiment, volatility, or macroeconomics. These agents collaborate to synthesize a holistic view of market conditions, ensuring you get a complete picture before making a decision."
  },
  {
    question: "How is my data secured?",
    answer: "Security is our top priority. We use enterprise-grade encryption for all data transmission and storage. API keys are stored locally or in secure enclaves, and we never have access to your funds. Our risk management protocols also act as a safety layer to prevent unauthorized or erratic trading behavior."
  }
];

const legalFaqs = [
  {
    question: "Does AllTradeBot guarantee profits?",
    answer: "No. AllTradeBot does not guarantee profits or specific trading results. Trading involves risk, and outcomes depend on market conditions and user decisions."
  },
  {
    question: "Does AllTradeBot provide investment advice?",
    answer: "No. AllTradeBot provides non-personalized market analysis and algorithmic trading signals for informational purposes only."
  },
  {
    question: "Does AllTradeBot trade on my behalf?",
    answer: "No. AllTradeBot is a decision-support platform designed to assist users with structured analysis, contextual insight, and disciplined decision-making. The platform does not execute trades, manage accounts, or make discretionary decisions on behalf of users."
  },
  {
    question: "Is AllTradeBot suitable for beginners?",
    answer: "AllTradeBot is designed for users who understand the risks of trading and seek structured, data-driven tools to support their decision-making process."
  },
  {
    question: "Who is responsible for trading decisions?",
    answer: "The user is solely responsible for all trading decisions, risk management, and compliance with local regulations."
  }
];

export default function FAQSection() {
  const [openItem, setOpenItem] = useState<string | null>(null);

  const toggleFAQ = (id: string) => {
    setOpenItem(openItem === id ? null : id);
  };

  const renderFaqColumn = (faqs: typeof generalFaqs, prefix: string, title?: string) => (
    <div className="space-y-4">
      {title && <h3 className="text-xl font-semibold text-white mb-6 px-2">{title}</h3>}
      {faqs.map((faq, index) => {
        const id = `${prefix}-${index}`;
        const isOpen = openItem === id;
        
        return (
            <div 
              key={id}
              className={`
                group rounded-2xl border transition-all duration-300 overflow-hidden
                ${isOpen 
                  ? 'bg-slate-900/80 border-indigo-500/50 shadow-lg shadow-indigo-500/10' 
                  : 'bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/60'}
              `}
            >
              <button
                onClick={() => toggleFAQ(id)}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className={`text-lg font-medium transition-colors ${isOpen ? 'text-white' : 'text-slate-200'}`}>
                  {faq.question}
                </span>
                <div className={`
                  p-2 rounded-lg transition-all duration-300 flex-shrink-0 ml-4
                  ${isOpen ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/5 text-slate-400 group-hover:bg-white/10'}
                `}>
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>
              
              <div 
                className={`
                  transition-all duration-300 ease-in-out
                  ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}
                `}
              >
                <div className="p-6 pt-0 text-slate-400 leading-relaxed border-t border-white/5">
                  {faq.answer}
                </div>
              </div>
            </div>
        );
      })}
    </div>
  );

  return (
    <section className="relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
      
      <div>
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center justify-center p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 mb-4">
            <HelpCircle className="w-6 h-6 text-indigo-400" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white">Frequently Asked Questions</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Everything you need to know about the AllTradeBot platform and philosophy.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
            {renderFaqColumn(generalFaqs, 'general', 'General')}
            {renderFaqColumn(legalFaqs, 'legal', 'FAQ – Legal-Safe')}
        </div>
      </div>
    </section>
  );
}
