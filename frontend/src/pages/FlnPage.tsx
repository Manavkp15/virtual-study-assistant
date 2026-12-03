import React from 'react';
import { useTranslation } from 'react-i18next';
import { Download, ExternalLink, FileText } from 'lucide-react';

const FLN_PDF_URL = '/fln/STD-6-To-8-FLN-Book.pdf';

export const FlnPage: React.FC = () => {
  const { i18n } = useTranslation();
  const isGu = i18n.language === 'gu';
  const tr = (gu: string, en: string) => (isGu ? gu : en);

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              {tr(
                'પાયાની સાક્ષરતા અને સંખ્યાજ્ઞાન (FLN)',
                'Foundational Literacy and Numeracy (FLN)'
              )}
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {tr(
                'FLN વિદ્યાર્થી કાર્યપોથી — ધોરણ : 6 થી 8 (PDF)',
                'FLN Student Workbook — Std 6 to 8 (PDF)'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={FLN_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            {tr('નવી ટેબમાં ખોલો', 'Open in New Tab')}
          </a>
          <a
            href={FLN_PDF_URL}
            download="STD-6-To-8-FLN-Book.pdf"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            {tr('PDF ડાઉનલોડ કરો', 'Download PDF')}
          </a>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden flex-1 min-h-[75vh]">
        <iframe
          src={FLN_PDF_URL}
          title="Foundational Literacy and Numeracy (FLN) PDF"
          className="w-full h-[78vh] border-0"
        />
      </div>
    </div>
  );
};
