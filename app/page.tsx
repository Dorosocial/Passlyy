import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Camera,
  Check,
  MessageSquare,
  Trophy,
  Wifi,
  Zap,
  FileText,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-700 flex items-center justify-center">
              <span className="text-white font-extrabold text-sm">P</span>
            </div>
            <span className="font-extrabold text-gray-900 text-lg tracking-tight">Passly</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 font-medium hidden sm:block">
              Log in
            </Link>
            <Link
              href="/signup"
              className="bg-brand-700 text-white text-sm font-bold px-4 py-2 rounded-xl hover:bg-brand-800 transition-colors"
            >
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-14 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-50 border border-brand-200 rounded-full px-4 py-1.5 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-600 animate-pulse" />
          <span className="text-brand-700 text-xs font-semibold uppercase tracking-wide">
            Built for African Universities
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 leading-[1.1] mb-6 tracking-tight">
          Turn your notes into
          <br />
          <span className="text-brand-700">exam mastery</span>
        </h1>

        <p className="text-lg text-gray-600 max-w-xl mx-auto mb-8 leading-relaxed">
          Upload your lecture notes, past questions, or any study material. Passly transforms it
          into structured summaries, targeted quizzes, and a personalised study plan — in seconds.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto bg-brand-700 text-white font-bold px-8 py-4 rounded-xl hover:bg-brand-800 transition-colors flex items-center justify-center gap-2 text-base shadow-lg shadow-brand-700/25"
          >
            Start studying free <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto border border-gray-200 text-gray-700 font-semibold px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 text-base"
          >
            Log in
          </Link>
        </div>
        <p className="text-sm text-gray-400">
          No download needed · Works on any Android phone · Free to start
        </p>

        {/* App preview card */}
        <div className="mt-14 max-w-sm mx-auto">
          <div className="bg-gradient-to-b from-brand-50 to-white rounded-3xl p-6 border border-brand-100">
            <div className="bg-white rounded-2xl shadow-lg p-4 text-left">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-5 h-5 text-brand-700" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Biochemistry · Week 8</p>
                  <p className="font-bold text-gray-900 text-sm truncate">
                    Krebs Cycle & Oxidative Phosphorylation
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <p className="text-xs font-bold text-amber-800 mb-1">⚡ Must Remember</p>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    The Krebs cycle produces 3 NADH, 1 FADH₂, 1 GTP, and 2 CO₂ per acetyl-CoA.
                  </p>
                </div>

                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs font-bold text-gray-700 mb-1.5">Key Points</p>
                  <div className="space-y-1">
                    {[
                      'Occurs in the mitochondrial matrix',
                      '8 enzymatic steps in a cyclic pathway',
                      'Connects glycolysis to oxidative phosphorylation',
                    ].map((point) => (
                      <div key={point} className="flex items-start gap-1.5">
                        <div className="w-1 h-1 rounded-full bg-brand-500 mt-1.5 flex-shrink-0" />
                        <p className="text-xs text-gray-600">{point}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-brand-700 text-white text-xs font-bold py-2.5 rounded-xl text-center">
                  Start Quiz → 20 questions
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Universities */}
      <section className="border-y border-gray-100 py-6 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-center text-xs text-gray-400 uppercase tracking-widest mb-4 font-semibold">
            Built for students at
          </p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2">
            {[
              'University of Ghana',
              'KNUST',
              'Univ. of Lagos',
              'Univ. of Nairobi',
              'LASU',
              'Unilorin',
              'Makerere University',
            ].map((uni) => (
              <span key={uni} className="text-sm text-gray-500 font-medium">
                {uni}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">
            From notes to exam-ready in 3 steps
          </h2>
          <p className="text-gray-500">The fastest path from material to mastery.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          {[
            {
              step: '01',
              icon: FileText,
              title: 'Upload your material',
              desc: 'Paste text, upload a PDF or image, photograph a page, or just type a topic name. Passly handles any format.',
            },
            {
              step: '02',
              icon: Brain,
              title: 'Get your AI breakdown',
              desc: 'A full summary, key points, must-remember facts, concept definitions, and a topic map — generated instantly.',
            },
            {
              step: '03',
              icon: Trophy,
              title: 'Quiz until you\'re ready',
              desc: 'Take targeted quizzes. Track your readiness score. Get a personalised cram plan for the week before your exam.',
            },
          ].map(({ step, icon: Icon, title, desc }) => (
            <div key={step} className="relative">
              <div className="text-6xl font-extrabold text-brand-100 mb-3 leading-none">{step}</div>
              <div className="w-12 h-12 rounded-2xl bg-brand-100 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6 text-brand-700" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">
              Everything you need to pass
            </h2>
            <p className="text-gray-500">Built specifically for how African students study.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: Brain,
                title: 'AI Material Breakdown',
                desc: 'Structured summaries, key points, must-remember facts, and concept maps — generated from your own notes.',
                iconBg: 'bg-brand-100',
                iconColor: 'text-brand-700',
              },
              {
                icon: Zap,
                title: 'Smart Quiz Engine',
                desc: 'MCQ, true/false, short answer, and essay questions formatted exactly like your university exams.',
                iconBg: 'bg-amber-100',
                iconColor: 'text-amber-700',
              },
              {
                icon: Trophy,
                title: 'Study Rooms',
                desc: 'Invite your coursemates, compete on the same material, and see who tops the live leaderboard.',
                iconBg: 'bg-emerald-100',
                iconColor: 'text-emerald-700',
              },
              {
                icon: Camera,
                title: 'Camera Input',
                desc: 'Photograph your textbook, whiteboard, or handwritten notes. Passly reads and transforms it.',
                iconBg: 'bg-blue-100',
                iconColor: 'text-blue-700',
              },
              {
                icon: Wifi,
                title: 'Works Offline',
                desc: 'Generated study sets are fully available without data. Study on the bus, in the hostel, anywhere.',
                iconBg: 'bg-pink-100',
                iconColor: 'text-pink-700',
              },
              {
                icon: MessageSquare,
                title: 'AI Tutor Chat',
                desc: 'Ask why an answer is wrong. Get plain-language analogies and explanations when you are stuck.',
                iconBg: 'bg-indigo-100',
                iconColor: 'text-indigo-700',
              },
            ].map(({ icon: Icon, title, desc, iconBg, iconColor }) => (
              <div key={title} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${iconBg}`}>
                  <Icon className={`w-5 h-5 ${iconColor}`} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">
            Priced for African students
          </h2>
          <p className="text-gray-500">Pay in cedis. Cancel anytime. No hidden charges.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            {
              name: 'Free',
              price: 'GH₵0',
              period: 'forever',
              desc: 'Get started and experience the power of Passly.',
              features: [
                '5 study sets per month',
                'Full AI material breakdown',
                'Basic quiz (session only)',
                'Share study cards',
              ],
              cta: 'Start free',
              ctaHref: '/signup',
              highlight: false,
            },
            {
              name: 'Pro',
              price: 'GH₵150',
              period: 'per month',
              desc: 'The full Passly experience for serious students.',
              features: [
                'Unlimited study sets',
                'Full quiz history',
                'Spaced repetition',
                'Offline mode',
                'Voice mode',
                'AI tutor chat',
                'Personalised cram plan',
              ],
              cta: 'Start Pro',
              ctaHref: '/signup?plan=pro',
              highlight: true,
            },
            {
              name: 'Premium',
              price: 'GH₵300',
              period: 'per month',
              desc: 'For high-stakes programmes and professional certs.',
              features: [
                'Everything in Pro',
                'Study rooms',
                'Shared course library',
                'Past questions bank',
                'Priority generation',
                'Early access to features',
              ],
              cta: 'Start Premium',
              ctaHref: '/signup?plan=premium',
              highlight: false,
            },
          ].map(({ name, price, period, desc, features, cta, ctaHref, highlight }) => (
            <div
              key={name}
              className={`rounded-2xl p-6 border-2 ${
                highlight
                  ? 'border-brand-700 bg-brand-700 text-white shadow-xl shadow-brand-700/20'
                  : 'border-gray-200 bg-white'
              }`}
            >
              {highlight && (
                <div className="text-xs font-bold text-brand-200 uppercase tracking-widest mb-3">
                  Most Popular
                </div>
              )}
              <h3
                className={`font-extrabold text-xl mb-1 ${
                  highlight ? 'text-white' : 'text-gray-900'
                }`}
              >
                {name}
              </h3>
              <div className="flex items-baseline gap-1 mb-1">
                <span
                  className={`text-3xl font-extrabold ${
                    highlight ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  {price}
                </span>
                <span className={`text-sm ${highlight ? 'text-brand-200' : 'text-gray-400'}`}>
                  {period}
                </span>
              </div>
              <p
                className={`text-sm mb-6 ${highlight ? 'text-brand-200' : 'text-gray-500'}`}
              >
                {desc}
              </p>

              <ul className="space-y-2 mb-8">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check
                      className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        highlight ? 'text-brand-200' : 'text-emerald-500'
                      }`}
                    />
                    <span
                      className={`text-sm ${highlight ? 'text-brand-100' : 'text-gray-700'}`}
                    >
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href={ctaHref}
                className={`block text-center font-bold py-3 rounded-xl transition-colors ${
                  highlight
                    ? 'bg-white text-brand-700 hover:bg-brand-50'
                    : 'bg-brand-700 text-white hover:bg-brand-800'
                }`}
              >
                {cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-gray-400 mt-6">
          Pay via Mobile Money, card, or bank transfer through Paystack. Fully secure.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-700 flex items-center justify-center">
              <span className="text-white font-extrabold text-xs">P</span>
            </div>
            <span className="font-extrabold text-gray-900">Passly</span>
          </div>
          <p className="text-sm text-gray-400">Built for Africa. © {new Date().getFullYear()} Passly.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="text-sm text-gray-400 hover:text-gray-900 transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="text-sm text-gray-400 hover:text-gray-900 transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
