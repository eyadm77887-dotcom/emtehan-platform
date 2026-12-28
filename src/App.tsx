import { Route, Routes, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { AppShell } from './components/AppShell'
import Home from './pages/Home'
import Exams from './pages/Exams'
import ExamRunner from './pages/ExamRunner'
import Practice from './pages/Practice'
import Results from './pages/Results'
import ResultsLog from './pages/ResultsLog'
import ReviewHub from './pages/ReviewHub'
import Drill from './pages/Drill'
import QuestionBank from './pages/QuestionBank'
import Mistakes from './pages/Mistakes'
import Saved from './pages/Saved'
import RandomQuiz from './pages/RandomQuiz'
import SearchPage from './pages/SearchPage'
import Progress from './pages/Progress'
import Plan from './pages/Plan'
import Notes from './pages/Notes'
import More from './pages/More'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

export default function App() {
  const location = useLocation()
  const reduce = useReducedMotion()
  return (
    <AppShell>
      <motion.div
        key={location.pathname}
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.2, 0.7, 0.3, 1] }}
      >
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/exams" element={<Exams />} />
        <Route path="/exam/:examId" element={<ExamRunner />} />
        <Route path="/practice/:examId" element={<Practice />} />
        <Route path="/review" element={<ReviewHub />} />
        <Route path="/results" element={<ResultsLog />} />
        <Route path="/results/:examId" element={<Results />} />
        <Route path="/drill/:kind" element={<Drill />} />
        <Route path="/bank" element={<QuestionBank />} />
        <Route path="/mistakes" element={<Mistakes />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/random" element={<RandomQuiz />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/more" element={<More />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </motion.div>
    </AppShell>
  )
}
