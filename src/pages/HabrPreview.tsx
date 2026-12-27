import { Habr, HABR_VARIANTS } from '../components/Habr'

export default function HabrPreview() {
  return (
    <div>
      {HABR_VARIANTS.map((v) => (
        <div
          key={v}
          id={'pv-' + v}
          style={{ width: 800, height: 800, background: '#F5F1E8' }}
          className="grid place-items-center"
        >
          <Habr variant={v} pose="wave" className="h-[540px] w-[540px]" />
        </div>
      ))}
    </div>
  )
}
