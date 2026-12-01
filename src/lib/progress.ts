import type { User, Lesson } from '../types'

export type LessonStatus = 'passed' | 'in_progress' | 'pending'

/**
 * Нэг хичээлийн төлөв — ажилтны болон админы дэлгэц хоёулаа энэ функцийг ашиглана.
 * - Асуулттай хичээл: тест тэнцсэн бол дууссан.
 * - Асуултгүй хичээл: видеог үзэж дуусгасан (эсвэл нээсэн, бүрэн үзэх шаардлагагүй бол) үед дууссан.
 */
export function lessonStatus(user: User, lesson: Lesson): LessonStatus {
  const prog = user.progress.find(p => p.lessonId === lesson.id)
  if (!prog) return 'pending'

  if (lesson.questions.length === 0) {
    return prog.videoCompleted ? 'passed' : 'pending'
  }

  if (prog.quizAttempt?.passed) return 'passed'
  if (prog.videoCompleted || prog.quizAttempt) return 'in_progress'
  return 'pending'
}

/** Нийт явц — зөвхөн одоо байгаа хичээлүүдээр тооцно (устгагдсан хичээлийн бүртгэл орохгүй). */
export function overallProgress(user: User, lessons: Lesson[]) {
  const total = lessons.length
  const passed = lessons.filter(l => lessonStatus(user, l) === 'passed').length
  const started = lessons.some(l => lessonStatus(user, l) !== 'pending')
  const pct = total > 0 ? Math.round((passed / total) * 100) : 0
  return { passed, total, pct, started, allPassed: total > 0 && passed === total }
}

/** Тестийн дундаж оноо (%) — зөвхөн одоо байгаа хичээлүүдийн сүүлийн оролдлогоор. */
export function averageScore(user: User, lessons: Lesson[]): number | null {
  const ids = new Set(lessons.map(l => l.id))
  let s = 0, t = 0
  for (const p of user.progress) {
    if (ids.has(p.lessonId) && p.quizAttempt && p.quizAttempt.totalPoints > 0) {
      s += p.quizAttempt.score
      t += p.quizAttempt.totalPoints
    }
  }
  return t > 0 ? Math.round((s / t) * 100) : null
}
