import React from 'react';
import { ArrowLeft, ArrowRight, Crown } from 'lucide-react';
import { LeaderboardView, ProfileView, ProgressView, SettingsView } from './AccountViews';
import {
  ConservatoryTome3DEmblem,
  LighthouseBeacon3DEmblem
} from '../illustrations/Royal3DEmblems';
import { MockTestArena } from './MockTestArena';
import { QuestionBankView } from './QuestionBankView';
import { TopicMasterView } from './TopicMasterView';
import { navigate } from '../../router';
import { setTopicMasterIntent, TopicMasterIntent } from '../../data/syllabus';
import type { AuthUser } from '../../auth';

export type ActiveView =
  | 'home'
  | 'topic-master'
  | 'mock-test'
  | 'question-bank'
  | 'study-materials'
  | 'bcs-updates'
  | 'progress'
  | 'profile'
  | 'settings'
  | 'leaderboard';

interface DestinationViewProps {
  view: Exclude<ActiveView, 'home'>;
  onBackHome: () => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
}

export const DestinationView: React.FC<DestinationViewProps> = ({
  view,
  onBackHome,
  currentUser,
  onLogout
}) => {
  // Dedicated 3D Crystal Mock Test Arena
  if (view === 'mock-test') {
    return <MockTestArena onBackHome={onBackHome} />;
  }

  const handleJumpToTopicMaster = (intent?: TopicMasterIntent) => {
    setTopicMasterIntent(intent ?? null);
    navigate('topic-master');
  };

  return (
    <div
      className={`w-full ${
        view === 'question-bank' || view === 'topic-master' ? 'max-w-6xl' : 'max-w-4xl'
      } mx-auto px-3.5 sm:px-6 safe-top-header pb-10 sm:pb-14`}
    >
      {/* Ergonomic Top Navigation Bar (safe-area cleared, 44px+ touch targets) */}
      <div className="mb-5 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBackHome}
          aria-label="Go back"
          className="inline-flex items-center gap-2.5 min-h-[44px] pl-2.5 pr-4 py-2 rounded-2xl bg-white/92 dark:bg-slate-900/90 border border-indigo-200/80 dark:border-white/15 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.22)] theme-text-primary font-rounded font-bold text-sm hover:border-amber-400/70 active:scale-[0.97] transition-all cursor-pointer shrink-0"
        >
          <span className="w-7 h-7 rounded-xl bg-amber-500/15 dark:bg-amber-400/20 border border-amber-400/35 flex items-center justify-center shrink-0">
            <ArrowLeft className="w-4 h-4 text-amber-600 dark:text-amber-300" />
          </span>
          <span>Back</span>
        </button>

        {view === 'question-bank' && (
          <button
            type="button"
            onClick={() => handleJumpToTopicMaster({ tab: 'priority' })}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500/15 via-violet-500/15 to-indigo-500/15 dark:from-amber-500/20 dark:via-violet-600/25 dark:to-indigo-600/25 border border-amber-400/50 dark:border-amber-300/40 shadow-[0_6px_18px_-6px_rgba(124,58,237,0.28)] theme-text-primary font-rounded font-bold text-xs sm:text-sm active:scale-[0.97] transition-all cursor-pointer shrink-0"
          >
            <Crown className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Topic Master</span>
            <ArrowRight className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />
          </button>
        )}

        {view === 'topic-master' && (
          <button
            type="button"
            onClick={() => navigate('question-bank')}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl bg-gradient-to-r from-sky-500/15 to-indigo-500/15 dark:from-sky-500/20 dark:to-indigo-500/25 border border-sky-400/45 dark:border-sky-300/35 shadow-[0_6px_18px_-6px_rgba(14,165,233,0.25)] theme-text-primary font-rounded font-bold text-xs sm:text-sm active:scale-[0.97] transition-all cursor-pointer shrink-0"
          >
            <span>Question Bank</span>
            <ArrowRight className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300 shrink-0" />
          </button>
        )}
      </div>

      {/* ROYAL TOPIC MASTER */}
      {view === 'topic-master' && <TopicMasterView />}

      {/* QUESTION BANK */}
      {view === 'question-bank' && (
        <QuestionBankView onOpenTopicMaster={handleJumpToTopicMaster} />
      )}

      {/* STUDY MATERIALS */}
      {view === 'study-materials' && (
        <div className="section-card-sm rounded-[2.5rem] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ConservatoryTome3DEmblem className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 animate-float-gentle drop-shadow-[0_14px_24px_rgba(16,185,129,0.32)]" />
            <div className="text-center sm:text-left space-y-2">
              <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-800 dark:text-emerald-200 font-rounded font-bold text-xs">
                OZ&apos;s BCS Bank Revision Vault
              </span>
              <h1 className="text-2xl sm:text-3xl font-rounded font-bold theme-text-primary">
                Study Materials
              </h1>
              <p className="theme-text-secondary font-bangla text-sm sm:text-base">
                উচ্চ-গুরুত্বপূর্ণ অধ্যায়ভিত্তিক নোটস ও রিভিশন গাইড — সরাসরি টপিক মাস্টারে অনুশীলনের লিংকসহ
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: 'বাংলাদেশের সংবিধান সহজ পাঠ',
                desc: 'গুরুত্বপূর্ণ অনুচ্ছেদ, মৌলিক অধিকার ও সংশোধনীসমূহ',
                subject: 'Bangladesh Affairs',
                tag: 'S-Tier High Yield'
              },
              {
                title: 'বাংলা সাহিত্যের যুগবিভাগ ও রচনা',
                desc: 'চর্যাপদ থেকে আধুনিক যুগের সর্বোচ্চ পুনরাবৃত্তি তালিকা',
                subject: 'Bangla Language & Literature',
                tag: '30 Marks Core'
              },
              {
                title: 'English Grammar & Literature Vault',
                desc: 'Parts of Speech, Idioms, Shakespeare to Modern Era',
                subject: 'English Language & Literature',
                tag: '30 Marks Core'
              },
              {
                title: 'গাণিতিক যুক্তি ও মানসিক দক্ষতা শর্টকাট',
                desc: 'দ্রুত সমাধানের সূত্রাবলি ও বিগত ৪০ বিসিএস প্যাটার্ন',
                subject: 'Mathematical Reasoning',
                tag: '35 Marks Combo'
              }
            ].map((book) => (
              <button
                key={book.title}
                type="button"
                onClick={() => handleJumpToTopicMaster({ tab: 'syllabus', subject: book.subject })}
                className="group text-left p-5 rounded-3xl theme-subcard hover:border-emerald-400/60 transition-all hover:scale-[1.01] shadow-sm space-y-2 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-rounded font-bold text-[10px]">
                    {book.tag}
                  </span>
                  <ArrowRight className="w-4 h-4 text-emerald-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h3 className="font-bangla font-bold text-lg theme-text-primary">{book.title}</h3>
                <p className="font-bangla text-sm theme-text-secondary">{book.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* BCS UPDATES */}
      {view === 'bcs-updates' && (
        <div className="section-card-up rounded-[2.5rem] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <LighthouseBeacon3DEmblem className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 animate-float-gentle drop-shadow-[0_14px_24px_rgba(249,115,22,0.32)]" />
            <div className="text-center sm:text-left space-y-2">
              <span className="inline-block px-3 py-0.5 rounded-full bg-orange-500/15 border border-orange-400/40 text-orange-800 dark:text-orange-200 font-rounded font-bold text-xs">
                Official BPSC Radar
              </span>
              <h1 className="text-2xl sm:text-3xl font-rounded font-bold theme-text-primary">
                BCS Updates
              </h1>
              <p className="theme-text-secondary font-bangla text-sm sm:text-base">
                পিএসসি-এর সর্বশেষ বিজ্ঞপ্তি, পরীক্ষার তারিখ এবং ফলাফল সংক্রান্ত আপডেট
              </p>
            </div>
          </div>

          <div className="space-y-3.5">
            {[
              {
                badge: '50th BCS',
                title: '৫০তম বিসিএস মৌখিক পরীক্ষা (ভাইভা) ও পরবর্তী সময়সূচি নির্দেশনা',
                date: '২০২৬'
              },
              {
                badge: '51st BCS',
                title: '৫১তম বিসিএস পরীক্ষার বিজ্ঞপ্তি ও ২০০ নম্বরের প্রিলিমিনারি প্রস্তুতি রোডম্যাপ',
                date: '২০২৬'
              },
              {
                badge: 'OZ Analytics',
                title: '১০ম–৫০তম বিসিএস (৫,৬৫৫ প্রশ্ন) সম্পূর্ণ ডেটাসেট ও ৮৯টি অফিশিয়াল সিলেবাস ইউনিট যুক্ত হয়েছে',
                date: 'Live Now'
              }
            ].map((item) => (
              <div
                key={item.title}
                className="p-5 rounded-3xl theme-subcard flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-1">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-orange-500/20 text-orange-700 dark:text-orange-300 font-rounded font-bold text-xs">
                    {item.badge}
                  </span>
                  <h3 className="font-bangla font-bold text-base sm:text-lg theme-text-primary">
                    {item.title}
                  </h3>
                </div>
                <span className="font-rounded font-bold text-xs theme-text-muted shrink-0">
                  {item.date}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'progress' && <ProgressView />}
      {view === 'profile' && <ProfileView currentUser={currentUser} onLogout={onLogout} />}
      {view === 'settings' && <SettingsView currentUser={currentUser} />}
      {view === 'leaderboard' && <LeaderboardView />}
    </div>
  );
};
