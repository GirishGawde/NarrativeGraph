import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const AccordionItem = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className="border border-white/10 rounded-xl bg-surface/30 overflow-hidden transition-all duration-300">
      <button 
        onClick={onClick}
        className="w-full flex items-center justify-between p-4 text-left focus:outline-none hover:bg-white/5 transition-colors"
      >
        <span className="font-bold text-textMain">{question}</span>
        {isOpen ? <ChevronUp className="w-5 h-5 text-textMuted flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-textMuted flex-shrink-0" />}
      </button>
      <div className={cn(
        "overflow-hidden transition-all duration-300 ease-in-out",
        isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
      )}>
        <div className="p-4 pt-0 text-textMuted text-sm leading-relaxed border-t border-white/5 mt-2">
          {answer}
        </div>
      </div>
    </div>
  );
};

const HelpDocsView = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: "What is the Fact & Bias Check?",
      answer: "It is an NLP tool that scans article text to highlight emotionally loaded language, subjective framing, and toxic terminology."
    },
    {
      question: "How is the Media Integrity Score calculated?",
      answer: "It is a 0-100 score penalized by Coverage Asymmetry (ignoring one side of a story), Sentiment Differential (praising one side while attacking another), and loaded word density."
    },
    {
      question: "Why do you use Gemini Vision for Social Media?",
      answer: "Viral misinformation often spreads via image screenshots and WhatsApp forwards. We use multimodal AI to extract text from images and fact-check the underlying claims instantly."
    },
    {
      question: "How do I save a report?",
      answer: "Click the 'Save Audit' bookmark icon on any analyzed URL or social media claim to store it in your Personal Saved Reports."
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-2">
          <HelpCircle className="text-primary w-6 h-6" />
          <h2 className="text-xl font-bold">NarrativeGraph Documentation & FAQ</h2>
        </div>
        <p className="text-textMuted mb-8 text-sm">
          Everything you need to know about navigating the platform and understanding our core AI methodologies.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="md:col-span-2 space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index}
                question={faq.question}
                answer={faq.answer}
                isOpen={openIndex === index}
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
              />
            ))}
          </div>

          <div className="space-y-4">
            <div className="bg-surface/50 border border-border rounded-xl p-6 text-center">
              <FileText className="w-10 h-10 text-primary mx-auto mb-4" />
              <h3 className="font-bold text-textMain mb-2">Need more help?</h3>
              <p className="text-sm text-textMuted mb-4">
                Can't find the answer you're looking for? Reach out to our support team or check the developer API docs.
              </p>
              <button className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white text-sm font-bold rounded-lg transition-colors border border-white/10">
                Contact Support
              </button>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default HelpDocsView;
