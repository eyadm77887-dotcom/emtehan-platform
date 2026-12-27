import { Link } from 'react-router-dom'
import { Compass, Home, Search } from 'lucide-react'
import { Mascot } from '../components/Mascot'

/** صفحة 404 — ورقة ضايعة من الكتاب، والشخصية بتدور عليها */
export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center py-6 text-center">
      <div className="card-lead fold-corner w-full p-6 sm:p-8">
        <div className="flex items-start justify-between gap-2">
          <span className="stamp-mark">صفحة مش موجودة</span>
          <span className="num text-[13px] font-extrabold text-muted">٤٠٤</span>
        </div>

        <div className="mt-3 flex items-center justify-center">
          <Mascot name="mascot-boy-comfort" className="h-28 w-auto sm:h-32" />
        </div>

        <h1 className="book-title mt-2 text-[22px] font-bold leading-8 sm:text-[26px]">
          الورقة دي مش في الكتاب
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-6 text-muted">
          الرابط اللي فتحته مش بيوصل لصفحة في إتقان. ممكن يكون قديم أو فيه حرف ناقص — نرجعك لمكان
          تعرفه؟
        </p>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link to="/" className="btn-primary w-full sm:w-auto">
            <Home size={15} /> الرئيسية
          </Link>
          <Link to="/exams" className="btn-ghost w-full sm:w-auto">
            <Compass size={15} /> الامتحانات
          </Link>
          <Link to="/search" className="btn-ghost w-full sm:w-auto">
            <Search size={15} /> بحث في الأسئلة
          </Link>
        </div>
      </div>
      <p className="mt-3 text-[10px] text-muted">
        لو الرابط جالك من المنصة نفسها، قول لصاحب المنصة عليه.
      </p>
    </div>
  )
}
