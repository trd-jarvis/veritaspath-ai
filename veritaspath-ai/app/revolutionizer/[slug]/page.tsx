import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import fs from 'fs/promises';
import path from 'path';

// Enable Partial Prerendering (PPR) if configured in next.config.js
export const experimental_ppr = true;

interface Segment {
  id: string;
  name: string;
  sabotage_headline: string;
  JTBD: string;
  models: string[];
  cta_text: string;
}

async function getSegmentData(slug: string): Promise<{ segment: Segment; city: string } | null> {
  // Parse slug: "skeptic-dallas" -> segment: "skeptic", city: "Dallas"
  // This is a simple implementation. In production, use robust parsing.
  
  // Load segments
  const filePath = path.join(process.cwd(), 'lib/segments.json');
  const fileContent = await fs.readFile(filePath, 'utf-8');
  const segments: Segment[] = JSON.parse(fileContent);

  // Find matching segment
  // We iterate through segments to see if the slug starts with a segment id
  let matchedSegment: Segment | null = null;
  let citySlug = '';

  for (const seg of segments) {
    if (slug.startsWith(seg.id + '-')) {
      matchedSegment = seg;
      citySlug = slug.substring(seg.id.length + 1);
      break;
    }
  }

  if (!matchedSegment) return null;

  // Convert city slug back to Title Case (e.g., "new-york" -> "New York")
  const city = citySlug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return { segment: matchedSegment, city };
}

export async function generateStaticParams() {
  // For PPR, we might not want to generate ALL params at build time if there are too many,
  // but for 200 pages, it's fine. 
  // However, with PPR, we typically pre-render the shell and stream the dynamic parts.
  // Here, the content is static per slug, so it's fully static actually.
  // But if the user wants "dynamic PPR", maybe they want real-time personalization?
  // I will assume static generation for the "flywheel" aspect (SEO).
  
  const filePath = path.join(process.cwd(), 'lib/segments.json');
  const fileContent = await fs.readFile(filePath, 'utf-8');
  const segments: Segment[] = JSON.parse(fileContent);
  
  // List of cities (in a real app, import this shared constant)
  const cities = [
    "New York", "Los Angeles", "Chicago", "Houston", "Phoenix", 
    "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose",
    "Austin", "Jacksonville", "Fort Worth", "Columbus", "Charlotte",
    "Indianapolis", "San Francisco", "Seattle", "Denver", "Oklahoma City",
    "Nashville", "El Paso", "Washington", "Boston", "Las Vegas",
    "Portland", "Detroit", "Louisville", "Memphis", "Baltimore",
    "Milwaukee", "Albuquerque", "Tucson", "Fresno", "Sacramento",
    "Mesa", "Atlanta", "Kansas City", "Colorado Springs", "Miami"
  ];

  const params = [];
  for (const seg of segments) {
    for (const city of cities) {
      params.push({ slug: `${seg.id}-${city.toLowerCase().replace(/ /g, '-')}` });
    }
  }
  return params;
}

export default async function Page({ params }: { params: { slug: string } }) {
  const { slug } = await params;
  const data = await getSegmentData(slug);

  if (!data) {
    notFound();
  }

  const { segment, city } = data;

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-blue-500 selection:text-white">
      {/* Navigation */}
      <header className="fixed w-full top-0 z-50 bg-gray-900/80 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="text-xl font-bold tracking-tight text-blue-500">TrueRank Digital</div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
             <span>Case Studies</span>
             <span>Services</span>
             <span>About</span>
             <a href="tel:+17324750139" className="text-blue-400 hover:text-blue-300 transition">
               +1 (732) 475-0139
             </a>
          </div>
        </div>
      </header>

      <main className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          {/* Location Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Detected Location: {city}
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500">
              {segment.sabotage_headline}
            </span>
          </h1>

          {/* JTBD */}
          <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed">
            {segment.JTBD}
          </p>

          {/* CTA Area */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <a 
              href="https://truerankdigital.com/contact" 
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-lg transition-all transform hover:scale-105 shadow-[0_0_40px_-10px_rgba(37,99,235,0.5)]"
            >
              {segment.cta_text}
            </a>
            <span className="text-gray-500 text-sm font-medium">
              or <a href="tel:+17324750139" className="text-gray-400 hover:text-white underline decoration-gray-600 underline-offset-4">call us directly</a>
            </span>
          </div>

          {/* Models Grid */}
          <div className="grid md:grid-cols-3 gap-6 text-left">
            {segment.models.map((model, i) => (
              <div key={i} className="group p-6 rounded-2xl bg-gray-800/50 border border-gray-700 hover:border-blue-500/50 transition-all duration-300 hover:bg-gray-800">
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                  {model}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Proprietary methodology designed for {city} market dominance.
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-gray-800 py-12 text-center text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} TrueRank Digital. All rights reserved.</p>
        <div className="mt-4 space-x-4">
          <a href="mailto:info@truerankdigital.com" className="hover:text-gray-300 transition">info@truerankdigital.com</a>
          <span>&bull;</span>
          <a href="https://truerankdigital.com/contact" className="hover:text-gray-300 transition">Contact Support</a>
        </div>
      </footer>
    </div>
  );
}
