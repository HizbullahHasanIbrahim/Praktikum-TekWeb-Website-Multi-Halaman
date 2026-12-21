import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'motion/react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import Magnetic from './Magnetic'
import NavProgressDisc from './NavProgressDisc'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda' },
  { to: '/catalog', label: 'Katalog' },
  { to: '/about', label: 'Tentang' },
]

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 48
    setScrolled((prev) => (prev === next ? prev : next))
  })

  return (
    <header className="fixed left-1/2 top-4 z-40 w-max max-w-[calc(100%-1rem)] -translate-x-1/2">
      <motion.div
        animate={{ scale: scrolled ? 0.96 : 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-between gap-0.5 rounded-full border border-line bg-raised/85 px-2 py-1.5 shadow-lg backdrop-blur-xl sm:gap-1.5 sm:px-3.5"
      >
        <Link
          to="/"
          aria-label="Hizhi Music — Beranda"
          className="flex shrink-0 items-center gap-1.5 pl-0.5 pr-0.5 text-ink sm:gap-2 sm:pl-1 sm:pr-1"
        >
          <NavProgressDisc />
          <span className="hidden whitespace-nowrap font-display text-[15px] font-semibold tracking-normal min-[450px]:inline sm:text-base">
            Hizhi Music
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-0.5 sm:gap-1"
        >
          {NAV_ITEMS.map((item) => (
            <Magnetic key={item.to} strength={0.16} maxOffset={3}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative inline-flex min-h-10 items-center rounded-full px-2.5 text-xs font-medium tracking-normal transition-colors duration-150 sm:px-3.5 sm:text-sm ${
                    isActive
                      ? 'text-ink'
                      : 'text-ink-secondary hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-canvas shadow-xs ring-1 ring-line"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </>
                )}
              </NavLink>
            </Magnetic>
          ))}
        </nav>

        <span aria-hidden="true" className="h-4 w-px shrink-0 bg-line" />

        <Magnetic strength={0.22} maxOffset={5}>
          <button
            type="button"
            onClick={toggleTheme}
            data-cursor="Tema"
            aria-label={
              theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
            }
            aria-pressed={theme === 'dark'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-secondary transition-colors duration-150 hover:bg-canvas/70 hover:text-ink"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -35, scale: 0.75 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 35, scale: 0.75 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center"
              >
                {theme === 'dark' ? (
                  <Sun className="h-[18px] w-[18px]" strokeWidth={1.5} />
                ) : (
                  <Moon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        </Magnetic>
      </motion.div>
    </header>
  )
}
