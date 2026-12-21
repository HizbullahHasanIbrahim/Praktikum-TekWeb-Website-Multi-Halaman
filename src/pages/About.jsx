import { useDocumentTitle } from '../hooks/useDocumentTitle'
import MaskedHeading from '../components/MaskedHeading'

export default function About() {
  useDocumentTitle('Tentang | Hizhi Music')
  const specs = [
    {
      label: 'Routing',
      detail: 'React Router dengan nested layout, NavLink aktif, URL params (:id), useNavigate, sinkronisasi filter URL, dan halaman 404',
    },
    {
      label: 'Katalog musik',
      detail: 'iTunes Search & Lookup API untuk katalog album lokal dan internasional lengkap dengan daftar lagu serta pratinjau audio',
    },
    {
      label: 'Lirik',
      detail: 'LRCLIB API untuk mengambil lirik lengkap otomatis mengikuti lagu yang dipilih di halaman detail',
    },
    {
      label: 'Gerak & kedalaman',
      detail: 'Lenis smooth scroll, GSAP ScrollTrigger parallax, Motion, serta panggung turntable 3D berlapis tanpa frame berlebih',
    },
    {
      label: 'Tema',
      detail: 'Mode terang dan mode gelap matte berbasis variabel CSS dengan penyimpanan lokal otomatis',
    },
  ]

  const shortcuts = [
    { keys: ['Space'], desc: 'Putar atau jeda lagu aktif' },
    { keys: ['←', '→'], desc: 'Mundur atau maju 5 detik' },
    { keys: ['M'], desc: 'Bisukan atau nyalakan suara' },
    { keys: ['Shift', 'N'], desc: 'Lagu berikutnya di antrean' },
    { keys: ['Shift', 'P'], desc: 'Lagu sebelumnya di antrean' },
  ]

  return (
    <section className="mx-auto max-w-4xl px-6 pt-8 sm:pt-12">
      <MaskedHeading
        as="h1"
        text="Tentang Hizhi Music"
        className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl"
      />
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-secondary">
        Hizhi Music adalah aplikasi web musik multi-halaman yang dirancang oleh Hizbullah Hasan Ibrahim. Antarmukanya memadukan eksplorasi katalog album lengkap, kontrol pratinjau audio lintas halaman, dan lirik otomatis dalam tata letak berlapis yang tenang di mode terang maupun gelap.
      </p>

      <div className="mt-12 border-t border-line pt-8">
        <h2 className="font-display text-xl font-medium text-ink">
          Arsitektur teknis
        </h2>
        <dl className="mt-6 divide-y divide-line">
          {specs.map((item) => (
            <div key={item.label} className="grid gap-1.5 py-4 sm:grid-cols-3 sm:gap-4">
              <dt className="text-sm font-medium text-ink">{item.label}</dt>
              <dd className="text-sm leading-relaxed text-ink-secondary sm:col-span-2">
                {item.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-10 border-t border-line pt-8">
        <h2 className="font-display text-xl font-medium text-ink">
          Pintasan keyboard pemutar
        </h2>
        <dl className="mt-5 divide-y divide-line">
          {shortcuts.map((item) => (
            <div
              key={item.desc}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm"
            >
              <dt className="text-ink-secondary">{item.desc}</dt>
              <dd className="flex items-center gap-1.5">
                {item.keys.map((key) => (
                  <kbd
                    key={key}
                    className="rounded-md border border-line bg-raised px-2 py-1 font-mono text-xs text-ink"
                  >
                    {key}
                  </kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
