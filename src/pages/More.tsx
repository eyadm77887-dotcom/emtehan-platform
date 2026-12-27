import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft,
  Database,
  Download,
  Info,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Target,
  Type,
} from 'lucide-react'
import { moreLinks } from '../nav'
import { exportState, resetAll, setFontSize, setGoal, setTheme, useAppState } from '../storage/store'
import { META, SCORED_QUESTIONS, TOTAL_QUESTIONS, WRITTEN_QUESTIONS, exams } from '../data/content'
import { ar } from '../utils/format'
import { Card, Modal, PageHeader } from '../components/ui'
import { DoodleCoffee } from '../components/doodles'

export default function More() {
  const state = useAppState()
  const [confirmReset, setConfirmReset] = useState(false)

  const storageSize = (() => {
    try {
      return new Blob([JSON.stringify(state)]).size
    } catch {
      return 0
    }
  })()

  const download = () => {
    const blob = new Blob([exportState()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'emtehan-progress.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <PageHeader
        mark={<DoodleCoffee />} icon={<Info size={20} />} title="المزيد" subtitle="أدوات وإعدادات المنصة" />

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <Card className="!p-2">
          {moreLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-2xl px-3 py-3 transition hover:bg-surface2/60"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/10 text-accent">
                {item.icon}
              </span>
              <span className="flex-1 text-[13px] font-bold">{item.label}</span>
              <ChevronLeft size={15} className="text-muted" />
            </Link>
          ))}
        </Card>

        <div className="space-y-3 sm:space-y-4">
          <Card>
            <h3 className="mb-3 t-section">الإعدادات</h3>

            <div className="flex items-center justify-between border-b border-line/40 py-2.5">
              <span className="flex items-center gap-2 text-[12px] font-bold">
                {state.theme === 'dark' ? <Moon size={15} className="text-violet" /> : <Sun size={15} className="text-warn" />}
                المظهر
              </span>
              <button
                onClick={() => setTheme(state.theme === 'dark' ? 'light' : 'dark')}
                className="rounded-xl border border-line/50 bg-surface2/50 px-3 py-1.5 text-[11px] font-bold"
              >
                {state.theme === 'dark' ? 'داكن' : 'فاتح'} — بدّل
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-line/40 py-2.5">
              <span className="flex items-center gap-2 text-[12px] font-bold">
                <Target size={15} className="text-accent" /> الهدف اليومي
              </span>
              <span className="flex items-center gap-1.5">
                <button onClick={() => setGoal(state.goal - 5)} className="btn-ghost !px-2.5 !py-1 !text-[12px]">
                  <Minus size={12} />
                </button>
                <span className="num w-8 text-center text-[12px] font-extrabold">{ar(state.goal)}</span>
                <button onClick={() => setGoal(state.goal + 5)} className="btn-ghost !px-2.5 !py-1 !text-[12px]">
                  <Plus size={12} />
                </button>
              </span>
            </div>

            <div className="flex items-center justify-between py-2.5">
              <span className="flex items-center gap-2 text-[12px] font-bold">
                <Type size={15} className="text-accent2" /> حجم خط القطعة
              </span>
              <span className="flex items-center gap-1.5">
                <button onClick={() => setFontSize(state.fontSize - 1)} className="btn-ghost !px-2.5 !py-1 !text-[12px]">
                  <Minus size={12} />
                </button>
                <span className="num w-8 text-center text-[12px] font-extrabold">{ar(state.fontSize)}</span>
                <button onClick={() => setFontSize(state.fontSize + 1)} className="btn-ghost !px-2.5 !py-1 !text-[12px]">
                  <Plus size={12} />
                </button>
              </span>
            </div>
          </Card>

          <Card>
            <h3 className="mb-2 flex items-center gap-2 t-section">
              <Database size={15} className="text-accent" /> بياناتك
            </h3>
            <p className="mb-3 text-[11px] leading-6 text-muted">
              كل حاجة محفوظة على جهازك في المتصفح (localStorage) — مفيش حساب ولا سيرفر. حجم البيانات
              الحالي {ar(Math.round(storageSize / 1024))} كيلوبايت.
            </p>
            <div className="flex flex-wrap gap-2">
              <button onClick={download} className="btn-ghost !py-2 !text-[12px]">
                <Download size={14} /> نزّل نسخة من تقدمك
              </button>
              <button onClick={() => setConfirmReset(true)} className="btn-ghost !py-2 !text-[12px] text-bad">
                <RotateCcw size={14} /> مسح كل البيانات
              </button>
            </div>
          </Card>

          <Card>
            <h3 className="mb-1 t-section">عن المنصة</h3>
            <p className="text-[11px] leading-6 text-muted">
              <span className="font-bold text-ink">إتقان</span> — منصة مراجعة اللغة العربية
              <br />
              {META.grade} — {META.term} — {META.year}
              <br />
              {ar(exams.length)} امتحانات · {ar(TOTAL_QUESTIONS)} سؤال ({ar(SCORED_QUESTIONS)} محسوب +{' '}
              {ar(WRITTEN_QUESTIONS)} تعبير اختياري)
              <br />
              المحتوى منقول حرفيًا من كتاب الامتحان {META.year} — {ar(META.source_pages)} صفحة.
            </p>
            <p className="mt-2 border-t border-line/40 pt-2 text-[11px] font-semibold text-muted">
              صاحب المنصة: إياد محمد
            </p>
          </Card>
        </div>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="مسح كل البيانات"
        footer={
          <>
            <button onClick={() => setConfirmReset(false)} className="btn-ghost">
              إلغاء
            </button>
            <button
              onClick={() => {
                resetAll()
                setConfirmReset(false)
              }}
              className="btn-primary !bg-bad"
            >
              امسح
            </button>
          </>
        }
      >
        هيتمسح كل حاجة: الإجابات، النتائج، المفضلة، الأخطاء، الثيم، والإحصائيات. الخطوة دي مش
        هينفع ترجعها.
      </Modal>
    </div>
  )
}
