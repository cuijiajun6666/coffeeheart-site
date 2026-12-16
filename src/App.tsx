import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react'
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { ArrowUpRight, BrainCircuit, CloudCog, Code2, Github, Linkedin, Mail, MapPinned, Menu, Smartphone, X } from 'lucide-react'

// Screens from the Roof Replacement and Bathroom Designer projects.
const marqueeImages = [
  '/assets/project-04c.webp',
  '/assets/project-05c.webp',
  '/assets/marquee-bath-setout.webp',
  '/assets/project-04a.webp',
  '/assets/project-05b.webp',
  '/assets/marquee-bath-costs.webp',
  '/assets/project-04b.webp',
  '/assets/project-05a.webp',
  '/assets/marquee-bath-unfolded.webp',
]

const services = [
  {
    name: 'Programming Languages',
    icon: Code2,
    description:
      'Working confidently across Python, Java, C, and SQL to build application logic, data workflows, backend services, and dependable software systems.',
  },
  {
    name: 'iOS Development',
    icon: Smartphone,
    description:
      'Building intuitive, production-minded iOS experiences with SwiftUI, SwiftData, thoughtful interaction design, and reliable local data flows.',
  },
  {
    name: 'AI Product Engineering',
    icon: BrainCircuit,
    description:
      'Turning AI capabilities into focused product features for investment intelligence, travel planning, discovery, and personal knowledge workflows.',
  },
  {
    name: 'Cloud Backends',
    icon: CloudCog,
    description:
      'Creating Python services and REST APIs that connect mobile clients to cloud-hosted analysis, real-time information, and durable product logic.',
  },
  {
    name: 'Location Experiences',
    icon: MapPinned,
    description:
      'Designing context-aware journeys with Mapbox, background location tracking, travel history, discovery, and personalised collections.',
  },
]

const navigationItems = [
  { label: 'Intro', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'expertise' },
  { label: 'Projects', id: 'projects' },
]

const projects = [
  {
    number: '01',
    category: 'Full Stack',
    name: 'PortSight',
    images: ['/assets/project-01a.webp', '/assets/project-01b.webp', '/assets/project-01c.webp'],
  },
  {
    number: '02',
    category: 'iOS + AI',
    name: 'LifeTrip',
    images: ['/assets/project-02a.webp', '/assets/project-02b.webp', '/assets/project-02c.webp'],
  },
  {
    number: '03',
    category: 'Mobile',
    name: 'YumTrip',
    images: ['/assets/project-03a.webp', '/assets/project-03b.webp', '/assets/project-03c.webp'],
  },
  {
    number: '04',
    category: 'Full Stack + Maps',
    name: 'Roof Replacement',
    description:
      'RenoPilot roofing estimator. Trace roof planes and gutters on a live map, apply pitch for true surface area, then price steel panels, labour and GST into a printable quote.',
    tags: ['Next.js', 'Payload CMS', 'PostgreSQL', 'MapLibre'],
    images: ['/assets/project-04a.webp', '/assets/project-04b.webp', '/assets/project-04c.webp'],
  },
  {
    number: '05',
    category: '3D Web App',
    name: 'Bathroom Designer',
    description:
      'RenoPilot bathroom planner. Set out tiles wall by wall with every cut measured, place fixtures on a 2D plan and walk around them in WebGL 3D, then export a costed materials report.',
    tags: ['Three.js', 'WebGL', 'Canvas 2D', 'Cost engine'],
    images: ['/assets/project-05a.webp', '/assets/project-05b.webp', '/assets/project-05c.webp'],
  },
]

function scrollToSection(id: string) {
  return (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
  }
}

// The section crossing a line 35% down the viewport, matching the observer's band.
function sectionAtReadingLine() {
  const line = window.innerHeight * 0.35
  let current = navigationItems[0].id
  for (const item of navigationItems) {
    const section = document.getElementById(item.id)
    if (section && section.getBoundingClientRect().top <= line) current = item.id
  }
  return current
}

function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  // While a nav click scrolls the page, keep the pill on the clicked item instead of following every section passed on the way.
  const clickScrollLock = useRef(false)
  const clickScrollTimer = useRef(0)

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  useEffect(() => {
    const sections = navigationItems
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => Boolean(section))

    const observer = new IntersectionObserver(
      (entries) => {
        if (clickScrollLock.current) return
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]

        if (visibleSection?.target.id) {
          setActiveSection(visibleSection.target.id)
        }
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.site-navigation')
    if (!header) return

    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { willReadFrequently: true })
    let animationFrame = 0
    let lastSample = 0

    const relativeLuminance = (red: number, green: number, blue: number) => {
      const channel = (value: number) => {
        const normalized = value / 255
        return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
      }
      return channel(red) * 0.2126 + channel(green) * 0.7152 + channel(blue) * 0.0722
    }

    const parseBackgroundColor = (value: string) => {
      const channels = value.match(/[\d.]+/g)?.map(Number)
      if (!channels || channels.length < 3) return null
      return {
        red: channels[0],
        green: channels[1],
        blue: channels[2],
        alpha: channels.length > 3 ? channels[3] : 1,
      }
    }

    const sampleDomLuminance = (x: number, y: number) => {
      const layers = document.elementsFromPoint(x, y).filter((element) => !header.contains(element))

      for (const layer of layers) {
        let element: Element | null = layer
        while (element) {
          const background = parseBackgroundColor(window.getComputedStyle(element).backgroundColor)
          if (background && background.alpha >= 0.18) {
            return relativeLuminance(background.red, background.green, background.blue)
          }
          element = element.parentElement
        }
      }

      return 0
    }

    const updateAdaptiveInk = (time: number) => {
      if (time - lastSample >= 80) {
        lastSample = time
        const targets = header.querySelectorAll<HTMLElement | SVGElement>('[data-adaptive-contrast]')
        const video = document.querySelector<HTMLVideoElement>('.hero-scrub-video')
        const hero = document.getElementById('home')
        const heroRect = hero?.getBoundingClientRect()
        const isOverHero = Boolean(heroRect && heroRect.bottom > 0)
        let canSampleVideo = false

        if (context && video && video.readyState >= 2 && video.videoWidth > 0 && isOverHero) {
          canvas.width = 240
          canvas.height = Math.max(1, Math.round((window.innerHeight / window.innerWidth) * canvas.width))
          const scale = Math.max(canvas.width / video.videoWidth, canvas.height / video.videoHeight)
          const drawWidth = video.videoWidth * scale
          const drawHeight = video.videoHeight * scale
          const drawX = (canvas.width - drawWidth) * 0.7
          const drawY = (canvas.height - drawHeight) * 0.5

          try {
            context.clearRect(0, 0, canvas.width, canvas.height)
            context.drawImage(video, drawX, drawY, drawWidth, drawHeight)
            canSampleVideo = true
          } catch {
            canSampleVideo = false
          }
        }

        targets.forEach((target) => {
          if (target.closest('.liquid-nav-link.is-active')) {
            target.style.setProperty('--adaptive-ink', '#0c0c0c')
            return
          }

          const rect = target.getBoundingClientRect()
          if (rect.width === 0 || rect.height === 0) return

          const samples: number[] = []
          const columns = 5
          const rows = 3

          for (let row = 0; row < rows; row += 1) {
            for (let column = 0; column < columns; column += 1) {
              const x = rect.left + rect.width * ((column + 0.5) / columns)
              const y = rect.top + rect.height * ((row + 0.5) / rows)

              if (canSampleVideo && context && hero) {
                const sampleX = Math.max(1, Math.min(canvas.width - 2, Math.round((x / window.innerWidth) * canvas.width)))
                const sampleY = Math.max(1, Math.min(canvas.height - 2, Math.round((y / window.innerHeight) * canvas.height)))

                try {
                  const pixels = context.getImageData(sampleX - 1, sampleY - 1, 3, 3).data
                  let red = 0
                  let green = 0
                  let blue = 0
                  for (let index = 0; index < pixels.length; index += 4) {
                    red += pixels[index]
                    green += pixels[index + 1]
                    blue += pixels[index + 2]
                  }
                  const count = pixels.length / 4
                  const blackout = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.92)))
                  const shade = 1 - Math.max(0.14, blackout)
                  samples.push(relativeLuminance((red / count) * shade, (green / count) * shade, (blue / count) * shade))
                } catch {
                  samples.push(sampleDomLuminance(x, y))
                }
              } else {
                samples.push(sampleDomLuminance(x, y))
              }
            }
          }

          const averageLuminance = samples.reduce((total, value) => total + value, 0) / samples.length
          const previousTone = target.getAttribute('data-contrast-tone')
          const nextTone = averageLuminance >= 0.56
            ? 'dark'
            : averageLuminance <= 0.38
              ? 'light'
              : previousTone || 'light'

          target.setAttribute('data-contrast-tone', nextTone)
          target.style.setProperty('--adaptive-ink', nextTone === 'dark' ? '#0c0c0c' : '#ffffff')
        })
      }

      animationFrame = window.requestAnimationFrame(updateAdaptiveInk)
    }

    animationFrame = window.requestAnimationFrame(updateAdaptiveInk)
    return () => window.cancelAnimationFrame(animationFrame)
  }, [])

  useEffect(() => {
    // Release the lock once the page has stopped scrolling, then settle on wherever it actually landed.
    const onScroll = () => {
      if (!clickScrollLock.current) return
      window.clearTimeout(clickScrollTimer.current)
      clickScrollTimer.current = window.setTimeout(() => {
        clickScrollLock.current = false
        setActiveSection(sectionAtReadingLine())
      }, 180)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(clickScrollTimer.current)
    }
  }, [])

  const navigateTo = (id: string) => (event: ReactMouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false)
    setActiveSection(id)
    clickScrollLock.current = true
    window.clearTimeout(clickScrollTimer.current)
    // Covers a click on the section the page is already at, where no scroll event follows.
    clickScrollTimer.current = window.setTimeout(() => {
      clickScrollLock.current = false
    }, 400)
    scrollToSection(id)(event)
  }

  return (
    <>
      <motion.header
        className="site-navigation"
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="desktop-navigation liquid-glass">
          {navigationItems.map((item) => (
            <a
              key={item.id}
              className={`liquid-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
              href={`#${item.id}`}
              onClick={navigateTo(item.id)}
              aria-current={activeSection === item.id ? 'page' : undefined}
            >
              {activeSection === item.id && (
                <motion.span
                  className="active-navigation-pill"
                  layoutId="active-navigation-pill"
                  transition={{ type: 'spring', stiffness: 430, damping: 36 }}
                />
              )}
              <span className="navigation-label" data-adaptive-contrast>{item.label}</span>
            </a>
          ))}
          <a className="liquid-nav-link" href="/quant/" title="Quant system canvas">
            <span className="navigation-label" data-adaptive-contrast>Quant</span>
          </a>
        </div>

        <nav className="social-navigation liquid-glass" aria-label="Contact links">
          <a
            className="social-nav-link"
            href="https://github.com/cuijiajun6666"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            title="GitHub"
          >
            <Github aria-hidden="true" data-adaptive-contrast />
          </a>
          <a
            className="social-nav-link"
            href="https://www.linkedin.com/in/jiajuncui"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
          >
            <Linkedin aria-hidden="true" data-adaptive-contrast />
          </a>
          <a
            className="social-nav-link"
            href="mailto:3262160489@qq.com"
            aria-label="Email Chris"
            title="Email Chris"
          >
            <Mail aria-hidden="true" data-adaptive-contrast />
          </a>
        </nav>

        <button
          className="mobile-menu-toggle liquid-glass"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Menu className={`menu-icon ${menuOpen ? 'menu-icon-out' : 'menu-icon-in'}`} size={23} data-adaptive-contrast />
          <X className={`menu-icon ${menuOpen ? 'menu-icon-in' : 'menu-icon-out-reverse'}`} size={23} data-adaptive-contrast />
        </button>
      </motion.header>

      <div className={`mobile-menu-overlay ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <nav className="mobile-menu-panel" aria-label="Mobile navigation">
          {navigationItems.map((item, index) => (
            <a
              key={item.id}
              className="mobile-menu-link"
              href={`#${item.id}`}
              onClick={navigateTo(item.id)}
              style={{ transitionDelay: menuOpen ? `${100 + index * 50}ms` : '0ms' }}
              tabIndex={menuOpen ? 0 : -1}
            >
              {item.label}
            </a>
          ))}
          <a
            className="mobile-menu-link"
            href="/quant/"
            style={{ transitionDelay: menuOpen ? `${100 + navigationItems.length * 50}ms` : '0ms' }}
            tabIndex={menuOpen ? 0 : -1}
          >
            Quant
          </a>
        </nav>
      </div>
    </>
  )
}

type FadeInProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType
  children: ReactNode
  delay?: number
  duration?: number
  x?: number
  y?: number
}

function FadeIn({
  as = 'div',
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  ...props
}: FadeInProps) {
  const MotionElement = useMemo(() => motion.create(as), [as])

  return (
    <MotionElement
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ delay, duration, ease: [0.25, 0.1, 0.25, 1] }}
      {...props}
    >
      {children}
    </MotionElement>
  )
}

function MouseScrubMannequin() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const previousX = useRef<number | null>(null)
  const targetTime = useRef(0)
  const seeking = useRef(false)

  const seekToTarget = () => {
    const video = videoRef.current
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0 || seeking.current) return
    if (Math.abs(video.currentTime - targetTime.current) < 0.01) return

    seeking.current = true
    video.currentTime = targetTime.current
  }

  useEffect(() => {
    const sensitivity = 0.8
    const onMouseMove = (event: MouseEvent) => {
      const video = videoRef.current
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return

      if (previousX.current === null) {
        previousX.current = event.clientX
        return
      }

      const delta = event.clientX - previousX.current
      previousX.current = event.clientX
      const timeOffset = (delta / window.innerWidth) * sensitivity * video.duration
      targetTime.current = Math.min(video.duration, Math.max(0, targetTime.current + timeOffset))
      seekToTarget()
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [])

  return (
    <>
      <video
        ref={videoRef}
        className="hero-scrub-video"
        crossOrigin="anonymous"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260826_041744_63efcd78-bf7d-4039-99e2-2461e8a61903.mp4"
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={(event) => {
          targetTime.current = event.currentTarget.currentTime
        }}
        onSeeked={() => {
          seeking.current = false
          seekToTarget()
        }}
        aria-label="Interactive digital mannequin controlled by horizontal mouse movement"
      />
      <div className="hero-video-shade" aria-hidden="true" />
    </>
  )
}

function ContactButton() {
  return (
    <a className="contact-button" href="mailto:3262160489@qq.com">
      Contact Me
      <ArrowUpRight aria-hidden="true" size={18} strokeWidth={2} />
    </a>
  )
}

function LiveProjectButton() {
  return (
    <a
      className="live-button"
      href="https://github.com/cuijiajun6666"
      target="_blank"
      rel="noreferrer"
    >
      Live Project
      <ArrowUpRight aria-hidden="true" size={18} strokeWidth={2} />
    </a>
  )
}

function HeroSection() {
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const rawBlackout = useTransform(scrollYProgress, [0, 0.92], [0, 1])
  const blackoutOpacity = useSpring(rawBlackout, { stiffness: 120, damping: 30, mass: 0.45 })
  const taglineLines = [
    'A software engineer driven by',
    'building intelligent and',
    'unforgettable products',
  ]

  return (
    <section ref={heroRef} className="relative flex h-screen min-h-[680px] flex-col overflow-x-clip" id="home">
      <MouseScrubMannequin />
      <div className="hero-bottom-fade" aria-hidden="true" />
      <motion.div className="hero-scroll-blackout" style={{ opacity: blackoutOpacity }} aria-hidden="true" />
      <Navigation />

      <div className="hero-copy relative z-20 overflow-hidden px-6 pt-28 sm:px-8 sm:pt-32 md:px-10 md:pt-36">
        <FadeIn as="h1" delay={0.15} y={34} className="hero-heading hero-name-heading whitespace-nowrap text-left font-black uppercase leading-none tracking-tight">
          Hi, i&apos;m chris
        </FadeIn>
        <div className="hero-tagline mt-5 sm:mt-7" aria-label="A software engineer driven by building intelligent and unforgettable products">
          {taglineLines.map((line, index) => (
            <motion.span
              key={line}
              className="block"
              initial={{ opacity: 0, y: 24, filter: 'blur(7px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.48 + index * 0.14, duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            >
              {line}
            </motion.span>
          ))}
        </div>
      </div>

      <div className="relative z-20 mx-auto mt-auto flex w-full max-w-[1700px] items-end justify-end px-6 pb-7 sm:pb-8 md:px-10 md:pb-10">
        <FadeIn delay={0.5} y={20}>
          <ContactButton />
        </FadeIn>
      </div>
    </section>
  )
}

function MarqueeRow({ images, direction, offset }: { images: string[]; direction: 'left' | 'right'; offset: number }) {
  const repeated = [...images, ...images, ...images]
  const shift = offset - 200

  return (
    <div
      className="relative flex w-max gap-3"
      style={{
        left: direction === 'right' ? '-42%' : '-15%',
        transform: `translate3d(${direction === 'right' ? shift : -shift}px, 0, 0)`,
        willChange: 'transform',
      }}
    >
      {repeated.map((src, index) => (
        <img
          key={`${src}-${index}`}
          className="h-[270px] w-[420px] flex-none rounded-2xl bg-[#171717] object-cover"
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
        />
      ))}
    </div>
  )
}

function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const sectionTop = sectionRef.current?.offsetTop ?? 0
        setOffset((window.scrollY - sectionTop + window.innerHeight) * 0.3)
      })
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <section ref={sectionRef} className="overflow-hidden bg-[#0C0C0C] pb-10 pt-24 sm:pt-32 md:pt-40" aria-label="Selected visual work">
      <div className="flex flex-col gap-3">
        <MarqueeRow images={marqueeImages} direction="right" offset={offset} />
        <MarqueeRow images={[...marqueeImages.slice(5), ...marqueeImages.slice(0, 5)]} direction="left" offset={offset} />
      </div>
    </section>
  )
}

function AnimatedCharacter({
  character,
  progress,
  start,
  end,
}: {
  character: string
  progress: MotionValue<number>
  start: number
  end: number
}) {
  const opacity = useTransform(progress, [start, end], [0.2, 1])
  const displayCharacter = character === ' ' ? '\u00A0' : character

  return (
    <span className="relative inline-block">
      <span className="opacity-0" aria-hidden="true">{displayCharacter}</span>
      <motion.span className="absolute inset-0" style={{ opacity }} aria-hidden="true">
        {displayCharacter}
      </motion.span>
    </span>
  )
}

function AnimatedText({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.8', 'end 0.2'],
  })
  const characters = Array.from(children)

  return (
    <p ref={ref} className="max-w-[560px] text-center text-[clamp(1rem,2vw,1.35rem)] font-medium leading-relaxed text-[#D7E2EA]" aria-label={children}>
      {characters.map((character, index) => {
        const start = index / characters.length
        const end = Math.min(1, start + 1 / characters.length)
        return <AnimatedCharacter key={`${character}-${index}`} character={character} progress={scrollYProgress} start={start} end={end} />
      })}
    </p>
  )
}

function AboutSection() {
  const aboutText =
    'I am a software engineering student at the University of Sydney, focused on full-stack iOS applications, AI-powered products, cloud backend services, and intuitive mobile experiences. I turn ambitious ideas into thoughtful products that feel clear, useful, and alive.'

  return (
    <section id="about" className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-20 sm:px-8 md:px-10">
      <FadeIn delay={0.1} duration={0.9} x={-80} y={0} className="decor decor-moon">
        <img src="/assets/moon.png" alt="" />
      </FadeIn>
      <FadeIn delay={0.25} duration={0.9} x={-80} y={0} className="decor decor-object">
        <img src="/assets/object.png" alt="" />
      </FadeIn>
      <FadeIn delay={0.15} duration={0.9} x={80} y={0} className="decor decor-lego">
        <img src="/assets/lego.png" alt="" />
      </FadeIn>
      <FadeIn delay={0.3} duration={0.9} x={80} y={0} className="decor decor-group">
        <img src="/assets/group.png" alt="" />
      </FadeIn>

      <div className="relative z-10 flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
        <FadeIn as="h2" y={40} className="hero-heading text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-none tracking-tight">
          About me
        </FadeIn>
        <div className="flex flex-col items-center gap-16 sm:gap-20 md:gap-24">
          <AnimatedText>{aboutText}</AnimatedText>
          <ContactButton />
        </div>
      </div>
    </section>
  )
}

function ExpertiseSection() {
  return (
    <section id="expertise" className="scroll-mt-24 rounded-t-[40px] bg-white px-5 pb-28 pt-20 text-[#0C0C0C] sm:rounded-t-[50px] sm:px-8 sm:pb-32 sm:pt-24 md:rounded-t-[60px] md:px-10 md:pb-40 md:pt-32">
      <div className="mx-auto max-w-[1700px]">
        <FadeIn as="h2" y={40} className="mb-16 text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-none tracking-tight sm:mb-20 md:mb-28">
          Expertise
        </FadeIn>
        <div className="mx-auto max-w-5xl border-b border-[rgba(12,12,12,0.15)]">
          {services.map((service, index) => (
            <FadeIn key={service.name} delay={index * 0.1} className="expertise-row grid grid-cols-[0.32fr_0.68fr] gap-5 border-t border-[rgba(12,12,12,0.15)] py-8 sm:gap-8 sm:py-10 md:gap-12 md:py-12">
              <span className="text-[clamp(3rem,10vw,140px)] font-black leading-none">{String(index + 1).padStart(2, '0')}</span>
              <div className="flex flex-col justify-center gap-3 sm:gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <span className="expertise-icon" aria-hidden="true">
                    <service.icon strokeWidth={1.7} />
                  </span>
                  <h3 className="text-[clamp(1rem,2.2vw,2.1rem)] font-medium uppercase">{service.name}</h3>
                </div>
                <p className="max-w-2xl text-[clamp(0.85rem,1.6vw,1.25rem)] font-light leading-relaxed opacity-60">{service.description}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProjectCard({ project, index, stackProgress }: { project: (typeof projects)[number]; index: number; stackProgress: MotionValue<number> }) {
  const segmentLength = 1 / (projects.length + 0.28)
  const segmentStart = index * segmentLength
  const segmentEnd = (index + 1) * segmentLength
  const targetScale = index === projects.length - 1 ? 1 : index === 0 ? 0.92 : 0.96
  const targetY = index === projects.length - 1 ? 0 : 24
  const rawScale = useTransform(stackProgress, [segmentStart, segmentEnd], [1, targetScale])
  const rawY = useTransform(stackProgress, [segmentStart, segmentEnd], [0, targetY])
  const scale = useSpring(rawScale, { stiffness: 180, damping: 28, mass: 0.35 })
  const y = useSpring(rawY, { stiffness: 180, damping: 28, mass: 0.35 })

  return (
    <motion.article
      className="project-card-shell sticky mx-auto flex w-full max-w-[1500px] flex-col overflow-hidden rounded-[32px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 text-[#D7E2EA] sm:rounded-[40px] sm:p-5 md:rounded-[48px] md:p-6"
      style={{ top: 'var(--project-sticky-top)', zIndex: 10 + index, scale, y }}
    >
        <div className="mb-4 grid flex-none grid-cols-[auto_1fr] items-end gap-3 sm:mb-5 md:mb-6 sm:grid-cols-[auto_0.55fr_1fr_auto] sm:gap-5">
          <span className="text-[clamp(2.6rem,6.5vw,92px)] font-black leading-[0.78]">{project.number}</span>
          <span className="text-xs font-medium uppercase tracking-[0.22em] opacity-60 sm:text-sm">{project.category}</span>
          <h3 className="col-span-2 text-[clamp(1.25rem,2.8vw,3.25rem)] font-medium uppercase leading-none sm:col-span-1">{project.name}</h3>
          <div className="col-span-2 justify-self-end sm:col-span-1">
            <LiveProjectButton />
          </div>
        </div>

        <div className={`project-body min-h-0 flex-1 ${'description' in project ? '' : 'is-media-only'}`}>
          {'description' in project && (
            <div className="project-intro">
              <p className="text-sm leading-snug opacity-75 sm:text-base md:text-[clamp(1rem,1.4vw,1.35rem)] md:leading-relaxed">{project.description}</p>
              <ul className="mt-3 flex flex-wrap gap-2 md:mt-5" aria-label={`${project.name} stack`}>
                {project.tags?.map((tag) => (
                  <li key={tag} className="rounded-full border border-white/20 px-3 py-1 text-[11px] uppercase tracking-[0.14em] opacity-70 sm:text-xs">
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="project-thumbs">
            <img className="project-image" src={project.images[0]} alt={`${project.name} project view one`} loading="lazy" />
            <img className="project-image" src={project.images[1]} alt={`${project.name} project view two`} loading="lazy" />
          </div>
          <img className="project-image project-hero" src={project.images[2]} alt={`${project.name} project view three`} loading="lazy" />
        </div>
    </motion.article>
  )
}

function ProjectsSection() {
  const stackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: stackProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  })

  return (
    <section id="projects" className="relative z-10 -mt-10 rounded-t-[40px] bg-[#0C0C0C] px-5 pb-10 pt-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 sm:pt-24 md:-mt-14 md:rounded-t-[60px] md:px-10 md:pb-14 md:pt-32">
      <div className="mx-auto max-w-[1700px]">
        <FadeIn as="h2" y={40} className="hero-heading mb-16 text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-none tracking-tight sm:mb-20 md:mb-28">
          Project
        </FadeIn>
        <div ref={stackRef} className="project-stack relative">
          {projects.map((project, index) => (
            <ProjectCard key={project.name} project={project} index={index} stackProgress={stackProgress} />
          ))}
        </div>
      </div>
    </section>
  )
}

function ContactFooter() {
  return (
    <section className="bg-[#0C0C0C] px-5 sm:px-8 md:px-10">
      <div className="mx-auto max-w-[1700px]">
        <footer id="contact" className="relative z-30 flex scroll-mt-24 flex-col gap-4 border-t border-white/15 py-6 text-[#D7E2EA] sm:flex-row sm:items-end sm:justify-between sm:py-7">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] opacity-50">Jiajun Cui / Chris</p>
            <p className="mt-2 text-xl font-light">Software Engineering · iOS · AI</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm uppercase tracking-wider">
            <a className="nav-link" href="mailto:3262160489@qq.com">Email</a>
            <a className="nav-link" href="https://www.linkedin.com/in/jiajuncui" target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="nav-link" href="https://github.com/cuijiajun6666" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </footer>
      </div>
    </section>
  )
}

function App() {
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [])

  const handlePointerMove = (event: ReactMouseEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--pointer-x', `${event.clientX}px`)
    event.currentTarget.style.setProperty('--pointer-y', `${event.clientY}px`)
  }

  return (
    <main className="site-wrapper" onMouseMove={handlePointerMove}>
      <HeroSection />
      <MarqueeSection />
      <AboutSection />
      <ExpertiseSection />
      <ProjectsSection />
      <ContactFooter />
    </main>
  )
}

export default App
