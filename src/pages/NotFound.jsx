import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import VinylStage from '../components/VinylStage'
import MaskedHeading from '../components/MaskedHeading'
import Magnetic from '../components/Magnetic'
import RollingText from '../components/RollingText'

export default function NotFound() {
  useDocumentTitle('Halaman Tidak Ditemukan | Hizhi Music')
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-6 py-16 text-center">
      <div className="w-56">
        <VinylStage isSpinning={false} interactive={false} showStatus={false} />
      </div>
      <MaskedHeading
        as="h1"
        text="Halaman tidak ditemukan"
        className="mt-8 font-display text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl"
      />
      <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
        Alamat yang kamu tuju tidak tersedia di arsip Hizhi Music. Periksa kembali URL atau kembali ke beranda.
      </p>
      <div className="mt-7">
        <Magnetic strength={0.22} maxOffset={6}>
          <Link
            to="/"
            data-cursor="Lihat"
            className="group/roll inline-flex h-11 items-center rounded-full bg-ink px-6 text-sm font-medium text-canvas transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <RollingText>Kembali ke beranda</RollingText>
          </Link>
        </Magnetic>
      </div>
    </section>
  )
}
