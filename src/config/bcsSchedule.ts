/**
 * Centralized BPSC Examination Schedule Configuration
 * ----------------------------------------------------
 * Update the ISO 8601 date strings (Bangladesh Standard Time, UTC+06:00)
 * whenever the Bangladesh Public Service Commission (BPSC) publishes
 * official examination schedules on www.bpsc.gov.bd.
 *
 * When an official date has not been announced yet, `isEstimated: true`
 * provides a realistic countdown estimated from historical BPSC cycles
 * (45th–50th BCS: Circular ~Nov 30, Preli ~4.5–5m later in Apr,
 * Written ~4.5–5m post-Preli in Sep, Viva ~5–6m post-Written in Feb–Mar).
 */

export interface ExamStageSchedule {
  stageKey: 'preliminary' | 'written' | 'viva';
  cycleLabel: string;
  stageName: string;
  stageNameBn: string;
  /** ISO 8601 timestamp in +06:00 (BST) */
  scheduledDate: string;
  displayDateLabel: string;
  officialNote: string;
  /** True when date is estimated from past BCS cycles (official BPSC notice pending) */
  isEstimated: boolean;
}

export interface BCSCycleConfig {
  bcsNumber: number;
  title: string;
  statusLabel: string;
  stages: ExamStageSchedule[];
}

export const BCS_SCHEDULE_CONFIG: {
  bcs50: BCSCycleConfig;
  bcs51: {
    bcsNumber: number;
    title: string;
    statusLabel: string;
    preliminary: ExamStageSchedule;
    writtenAndViva: ExamStageSchedule;
  };
} = {
  bcs50: {
    bcsNumber: 50,
    title: '50th BCS',
    statusLabel: 'Final Viva Cycle',
    stages: [
      {
        stageKey: 'written',
        cycleLabel: '50th BCS',
        stageName: 'Written Examination',
        stageNameBn: 'লিখিত পরীক্ষা',
        scheduledDate: '2026-04-09T10:00:00+06:00',
        displayDateLabel: 'April 9, 2026',
        officialNote: 'As per BPSC 50th BCS Circular Schedule',
        isEstimated: false
      },
      {
        stageKey: 'viva',
        cycleLabel: '50th BCS',
        stageName: 'Viva Examination',
        stageNameBn: 'মৌখিক পরীক্ষা (ভাইভা)',
        scheduledDate: '2026-11-25T10:00:00+06:00',
        displayDateLabel: 'November 25, 2026',
        officialNote: 'BPSC 50th BCS Official Roadmap Schedule',
        isEstimated: false
      }
    ]
  },
  bcs51: {
    bcsNumber: 51,
    title: '51st BCS',
    statusLabel: 'Next Cycle (Estimated)',
    preliminary: {
      stageKey: 'preliminary',
      cycleLabel: '51st BCS',
      stageName: 'Preliminary Exam',
      stageNameBn: 'প্রিলিমিনারি পরীক্ষা',
      // Historical BPSC pattern: circular ~Nov 30 -> Preli ~5 months later (late April)
      scheduledDate: '2027-04-30T10:00:00+06:00',
      displayDateLabel: '~Apr 30, 2027',
      officialNote: 'Estimated • Official date pending (past Preli ~5m after Nov circular)',
      isEstimated: true
    },
    writtenAndViva: {
      stageKey: 'written',
      cycleLabel: '51st BCS',
      stageName: 'Written & Viva',
      stageNameBn: 'লিখিত ও ভাইভা',
      // Historical BPSC pattern: Written ~5 months post-Preli (late Sep); Viva ~5–6m post-Written (~Mar 2028)
      scheduledDate: '2027-09-25T10:00:00+06:00',
      displayDateLabel: '~Sep 25, 2027',
      officialNote: 'Estimated Written (~5m post-Preli) · Est. Viva ~Mar 2028',
      isEstimated: true
    }
  }
};

/**
 * Returns the next active upcoming examination stage for the primary slot.
 * If all 50th BCS stages have passed, automatically rolls forward to 51st BCS Written/Viva
 * so the countdown card always displays a live ticking upcoming milestone.
 */
export function getNext50thBCSStage(now: Date = new Date()): {
  stage: ExamStageSchedule;
  isCompleted: boolean;
} {
  const { stages } = BCS_SCHEDULE_CONFIG.bcs50;
  const writtenStage = stages.find((s) => s.stageKey === 'written')!;
  const vivaStage = stages.find((s) => s.stageKey === 'viva')!;

  if (now.getTime() < new Date(writtenStage.scheduledDate).getTime()) {
    return { stage: writtenStage, isCompleted: false };
  }
  if (now.getTime() < new Date(vivaStage.scheduledDate).getTime()) {
    return { stage: vivaStage, isCompleted: false };
  }

  // 50th BCS official roadmap stages passed -> roll smoothly to 51st BCS Written & Viva estimate
  return { stage: BCS_SCHEDULE_CONFIG.bcs51.writtenAndViva, isCompleted: false };
}

export interface CountdownTimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isCompleted: boolean;
  isAnnounced: boolean;
}

export function calculateCountdownParts(
  scheduledDate: string | null,
  now: Date = new Date()
): CountdownTimeParts {
  if (!scheduledDate) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isCompleted: false,
      isAnnounced: false
    };
  }

  const targetMs = new Date(scheduledDate).getTime();
  const diffMs = targetMs - now.getTime();

  if (diffMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isCompleted: true,
      isAnnounced: true
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / (3600 * 24));
  const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: diffMs,
    isCompleted: false,
    isAnnounced: true
  };
}
