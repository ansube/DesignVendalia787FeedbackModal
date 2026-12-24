import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'

const shapes = {
  chat: 'M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.7-3A7.5 7.5 0 1 1 20 11.5Z M9 11.5h.01m3.5 0h.01m3.5 0h.01',
  x: 'm6 6 12 12M18 6 6 18', send: 'm22 2-7 20-4-9-9-4 20-7ZM22 2 11 13',
  car: 'm5 11 1.5-4h11l1.5 4M5 11h14l2 2v4h-2v2h-2v-2H7v2H5v-2H3v-4l2-2Zm2 3h1m8 0h1',
  bulb: 'M9 18h6m-5 3h4m-5-6c0-2-3-2.7-3-6a6 6 0 1 1 12 0c0 3.3-3 4-3 6Z',
  grid: 'M4 4h7v7H4zm9 0h7v7h-7zm-9 9h7v7H4zm9 0h7v7h-7z',
  layers: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  heart: 'M20.8 8.7c0 4.6-8.8 9.3-8.8 9.3S3.2 13.3 3.2 8.7A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8.8 1.1Z',
  info: 'M12 11v5m0-8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19m12-7a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  moon: 'M20.9 13.4A9 9 0 0 1 10.6 3.1a9 9 0 1 0 10.3 10.3Z',
  screen: 'M3 4h18v13H3zM8 21h8m-4-4v4', phone: 'M7 2h10v20H7zm4 17h2',
  arrow: 'M5 12h14m-6-6 6 6-6 6', back: 'M19 12H5m6-6-6 6 6 6',
  check: 'm5 12 4 4L19 6', clock: 'M12 7v5l3 2m7-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  star: 'm12 2 3 6.3 7 .9-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.1 2 9.2l7-.9L12 2Z',
  play: 'm8 5 12 7-12 7V5Z', shield: 'M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Zm-3-10 2 2 4-4',
} as const
type IconName = keyof typeof shapes
type Theme = 'light' | 'dark'
type Mode = 'default' | 'error' | 'submitting' | 'success'
type Audience = 'guest' | 'member'
const categories = [['Idea / Mejora', 'bulb'], ['Diseño / UX', 'grid'], ['Contenido o catálogo', 'layers'], ['Elogio', 'heart']] as const
const modes: [Mode, string][] = [['default', 'Predeterminado'], ['error', 'Error'], ['submitting', 'Enviando'], ['success', 'Éxito']]

function Icon({ name, size = 18, fill = 'none' }: { name: IconName; size?: number; fill?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={shapes[name]}/></svg>
}
const control = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold'
const primary = `${control} bg-action text-white hover:bg-[#12609c] focus-visible:outline-[#4b9bed] disabled:cursor-wait`
const quiet = `${control} border border-[var(--line)] text-[var(--text)] hover:bg-[var(--soft)]`

function FeedbackModal({ theme, audience, mode, live = false, mobile = false, onClose }: { theme: Theme; audience: Audience; mode: Mode; live?: boolean; mobile?: boolean; onClose: () => void }) {
  const base = useId()
  const [category, setCategory] = useState(mode === 'error' ? '' : 'Idea / Mejora')
  const [rating, setRating] = useState(0)
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [step, setStep] = useState(mode === 'submitting' ? 2 : 1)
  const [state, setState] = useState<Mode>(mode)
  const [seconds, setSeconds] = useState(3)
  const [errors, setErrors] = useState({ category: mode === 'error', message: mode === 'error', email: false })
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const categoryRef = useRef<HTMLButtonElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose }, [onClose])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (mode === 'success' || state !== 'success') return
    const interval = window.setInterval(() => setSeconds(value => Math.max(1, value - 1)), 1000)
    const end = window.setTimeout(() => close.current(), 3000)
    return () => { window.clearInterval(interval); window.clearTimeout(end) }
  }, [state, mode])
  useEffect(() => {
    const textarea = messageRef.current
    if (!textarea) return
    const grow = () => { textarea.style.height = 'auto'; textarea.style.height = `${textarea.scrollHeight + 2}px` }
    grow()
    window.addEventListener('resize', grow)
    return () => window.removeEventListener('resize', grow)
  }, [message, step, state])
  const focus = (ref: typeof messageRef | typeof categoryRef | typeof emailRef) => requestAnimationFrame(() => ref.current?.focus())
  function submit(event: FormEvent) {
    event.preventDefault()
    if (state === 'submitting' || state === 'success') return
    if (mobile && step === 1) {
      if (!category) { setState('error'); setErrors(e => ({ ...e, category: true })); focus(categoryRef); return }
      setStep(2); focus(messageRef); return
    }
    const invalid = { category: !category, message: !message.trim(), email: audience === 'guest' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) }
    setErrors(invalid)
    if (invalid.category || invalid.message || invalid.email) {
      setState('error')
      if (mobile && invalid.category) setStep(1)
      focus(invalid.category ? categoryRef : invalid.message ? messageRef : emailRef)
      return
    }
    setState('submitting')
    timer.current = window.setTimeout(() => { setSeconds(3); setState('success') }, 700)
  }
  const showCategory = !mobile || step === 1
  const showOpinion = !mobile || step === 2
  return <section data-color-scheme={theme} className={`gf-modal mx-auto w-full max-w-[680px] overflow-visible bg-[var(--card)] text-[var(--text)] shadow-[0_16px_45px_#08142738] ${mobile ? 'rounded-t-[20px]' : 'rounded-[20px]'}`}>
    <header className={`flex items-start gap-3 border-b border-[var(--line)] bg-[var(--card)] ${mobile ? 'rounded-t-[20px] px-5 pt-6 pb-4' : 'rounded-t-[20px] px-6 py-5'} ${live ? 'sticky top-0 z-10' : 'relative'}`}>
      {mobile && <span aria-hidden="true" className="absolute top-2 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-[var(--field)]"/>}
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[13px] bg-[var(--selected)] text-[var(--accent-text)]"><Icon name="chat" size={23}/></span>
      <div className="min-w-0 flex-1">
        <h2 id={live ? 'feedback-title' : undefined} className="text-xl leading-7 font-semibold tracking-[-.035em]">Enviar feedback</h2>
        <p className="mt-0.5 text-sm leading-5 text-[var(--muted)]">Tu opinión nos ayuda a mejorar Vendalia787.</p>
        <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--context)] px-2.5 py-1 text-xs font-semibold text-[var(--context-text)]"><Icon name="car" size={15}/> Marketplace / Autos</span>
      </div>
      <button type="button" onClick={onClose} aria-label="Cerrar feedback" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--soft)] text-[var(--muted)] hover:text-[var(--text)]"><Icon name="x"/></button>
    </header>
    {state === 'success' ? <>
      <div role="status" className="flex min-h-[340px] flex-col items-center justify-center px-6 py-12 text-center">
        <span className="mb-5 flex size-16 items-center justify-center rounded-full bg-[var(--good-bg)] text-[var(--good)]"><Icon name="check" size={32}/></span>
        <h3 className="font-display text-xl font-bold">¡Gracias! Recibimos tu feedback</h3>
        <p className="mt-2 max-w-80 text-sm leading-6 text-[var(--muted)]">Tu opinión nos ayuda a mejorar la experiencia en Vendalia787.</p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--soft)] px-3 py-2 text-sm text-[var(--muted)]"><Icon name="clock" size={16}/> Se cierra en {seconds} s</p>
      </div>
      <div className="flex justify-end rounded-b-[20px] border-t border-[var(--line)] px-6 py-4"><button className={primary} onClick={onClose}>Cerrar <Icon name="check" size={16}/></button></div>
    </> : <form noValidate onSubmit={submit} aria-busy={state === 'submitting'}>
      <div className={`flex flex-col gap-4 ${mobile ? 'px-5 py-4' : 'px-6 py-[18px]'}`}>
        {mobile && <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-text)]"><span className="rounded-full bg-[var(--selected)] px-2.5 py-1 text-xs">{step} / 2</span>{step === 1 ? 'Categoría y experiencia' : 'Tu opinión'}</div>}
        {showCategory && <>
          <fieldset aria-describedby={errors.category ? `${base}-category-error` : undefined}>
            <legend className="mb-2 text-sm font-semibold">¿Sobre qué quieres opinar? <span className="text-[var(--error)]">*</span></legend>
            <div className="flex flex-wrap gap-2">{categories.map(([label, icon], i) => <button key={label} type="button" ref={i === 0 ? categoryRef : undefined} aria-pressed={category === label} onClick={() => { setCategory(label); setErrors(e => ({ ...e, category: false })) }} className={`gf-chip inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-[13px] font-semibold ${category === label ? 'border-[var(--accent-text)] bg-[var(--selected)] text-[var(--accent-text)]' : 'border-[var(--line)] bg-[var(--soft)] text-[var(--text)]'}`}><Icon name={icon} size={15}/>{label}</button>)}</div>
            {errors.category && <p id={`${base}-category-error`} className="mt-2 flex items-center gap-2 text-sm text-[var(--error)]"><Icon name="info" size={15}/> Selecciona una categoría.</p>}
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">¿Cómo fue tu experiencia? <span className="ml-1 font-normal text-[var(--muted)]">Opcional</span></legend>
            <div className="flex flex-wrap items-center gap-2">{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" aria-label={`${n} de 5 estrellas`} aria-pressed={rating === n} onClick={() => setRating(rating === n ? 0 : n)} className={`flex size-11 items-center justify-center rounded-xl border ${n <= rating ? 'border-[#b96d00] bg-[#fff2d6] text-[#925300]' : 'border-[var(--line)] bg-[var(--soft)] text-[var(--muted)]'}`}><Icon name="star" size={19} fill={n <= rating ? '#f59e0b' : 'none'}/></button>)}<span className="ml-1 text-sm text-[var(--muted)]">{rating ? `${rating} de 5` : 'Sin calificar'}</span></div>
          </fieldset>
        </>}
        {showOpinion && <>
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label htmlFor={`${base}-message`} className="text-sm font-semibold">Tu opinión <span className="text-[var(--error)]">*</span></label>
              <span className="text-[13px] tabular-nums text-[var(--muted)]">{Array.from(message).length.toLocaleString('es-PR')} caracteres</span>
            </div>
            <textarea id={`${base}-message`} ref={messageRef} value={message} onChange={e => { setMessage(e.target.value); setErrors(previous => ({ ...previous, message: false })) }} aria-required="true" aria-invalid={errors.message} aria-describedby={`${base}-help${errors.message ? ` ${base}-message-error` : ''}`} placeholder="Cuéntanos qué funcionó bien o qué podemos mejorar…" className={`gf-textarea block min-h-[154px] w-full resize-none overflow-hidden rounded-xl border bg-[var(--soft)] p-3 text-sm leading-6 text-[var(--text)] placeholder:text-[var(--muted)] ${errors.message ? 'border-[var(--error)]' : 'border-[var(--field)]'}`}/>
            {errors.message && <p id={`${base}-message-error`} className="mt-2 text-sm text-[var(--error)]">Escribe tu opinión antes de enviar.</p>}
            <p id={`${base}-help`} className="mt-2.5 flex items-start gap-2 text-sm leading-5 text-[var(--muted)]"><Icon name="info" size={16}/> Si tienes un problema técnico, usa el formulario de soporte.</p>
          </div>
          {audience === 'guest' && <div>
            <label htmlFor={`${base}-email`} className="mb-2 block text-sm font-semibold">Correo electrónico <span className="text-[var(--error)]">*</span></label>
            <input id={`${base}-email`} ref={emailRef} type="email" autoComplete="email" required value={email} onChange={e => { setEmail(e.target.value); setErrors(previous => ({ ...previous, email: false })) }} placeholder="nombre@ejemplo.com" aria-invalid={errors.email} aria-describedby={errors.email ? `${base}-email-error` : undefined} className={`min-h-11 w-full rounded-xl border bg-[var(--soft)] px-3 text-sm placeholder:text-[var(--muted)] ${errors.email ? 'border-[var(--error)]' : 'border-[var(--field)]'}`}/>
            {errors.email && <p id={`${base}-email-error`} className="mt-2 text-sm text-[var(--error)]">Ingresa un correo electrónico válido.</p>}
          </div>}
        </>}
      </div>
      <footer className={`gf-footer flex items-center justify-end gap-2.5 border-t border-[var(--line)] bg-[var(--card)] ${mobile ? 'px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]' : 'rounded-b-[20px] px-6 py-4'} ${live ? 'sticky bottom-0 z-10' : ''}`}>
        <button type="button" onClick={mobile && step === 2 ? () => { setStep(1); focus(categoryRef) } : onClose} className={quiet}>{mobile && step === 2 ? <><Icon name="back" size={16}/> Atrás</> : 'Cancelar'}</button>
        <button type="submit" disabled={state === 'submitting'} className={`${primary} ${mobile ? 'flex-1' : ''}`}>{state === 'submitting' ? <><Icon name="clock" size={17}/> Enviando…</> : mobile && step === 1 ? <>Continuar <Icon name="arrow" size={17}/></> : <><Icon name="send" size={16}/> Enviar feedback</>}</button>
      </footer>
    </form>}
  </section>
}

function Scene({ theme, children }: { theme: Theme; children: ReactNode }) {
  return <div className={`relative isolate overflow-hidden rounded-b-[17px] px-4 py-6 sm:px-6 sm:py-7 ${theme === 'dark' ? 'bg-[#101827]' : 'bg-[#a4aebb]'}`}>
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <div className={`flex h-13 items-center justify-between border-b px-4 ${theme === 'dark' ? 'border-[#35495d] bg-[#0f2942] text-white' : 'border-slate-200 bg-white text-navy'}`}><span className="font-display text-sm font-extrabold">Vendalia<span className="text-orange">787</span></span><span className="text-xs">Clasificados　 Autos</span></div>
      <div className="mx-5 mt-8 h-30 rounded-2xl bg-[#487092]"/><div className="mx-5 mt-5 grid grid-cols-3 gap-4">{[1, 2, 3].map(i => <div key={i} className="h-44 rounded-xl bg-slate-300"/>)}</div>
      <div className="absolute inset-0 bg-[rgba(15,23,42,0.55)]"/>
    </div>{children}
  </div>
}

function LiveDialog({ theme, audience, onClose }: { theme: Theme; audience: Audience; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 639px)').matches)
  useEffect(() => {
    const node = dialog.current
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    node?.showModal()
    const query = window.matchMedia('(max-width: 639px)')
    const sync = () => setMobile(query.matches)
    query.addEventListener('change', sync)
    return () => {
      query.removeEventListener('change', sync)
      node?.close()
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [])
  return <dialog ref={dialog} aria-labelledby="feedback-title" onCancel={event => { event.preventDefault(); onClose() }} className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 [scrollbar-width:none] backdrop:bg-[rgba(15,23,42,0.55)]">
    <div className="flex min-h-full flex-col items-center justify-end sm:justify-center sm:p-6" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`relative w-full max-w-[680px] ${mobile ? '' : 'max-h-[calc(100dvh_-_48px)]'}`}>
        <FeedbackModal theme={theme} audience={audience} mode="default" live mobile={mobile} onClose={onClose}/>
      </div>
    </div>
  </dialog>
}

function ModalSample({ theme, audience, mode, mobile = false }: { theme: Theme; audience: Audience; mode: Mode; mobile?: boolean }) {
  const [visible, setVisible] = useState(true)
  const reopen = useRef<HTMLButtonElement>(null)
  const container = useRef<HTMLDivElement>(null)
  function dismiss() {
    setVisible(false)
    requestAnimationFrame(() => reopen.current?.focus())
  }
  return <div ref={container} className={mobile ? 'relative mx-auto max-w-[390px] pt-12' : undefined}>
    {visible ? <FeedbackModal theme={theme} audience={audience} mode={mode} mobile={mobile} onClose={dismiss}/> : <div className="grid min-h-44 place-items-center"><button ref={reopen} type="button" className={primary} onClick={() => { setVisible(true); requestAnimationFrame(() => container.current?.querySelector('button')?.focus()) }}><Icon name="chat" size={16}/> Volver a abrir</button></div>}
  </div>
}

export default function App() {
  const [mode, setMode] = useState<Mode>('default')
  const [audience, setAudience] = useState<Audience>('guest')
  const [live, setLive] = useState<Theme | null>(null)
  return <>
    <header className="border-b border-[#dce5ee] bg-white">
      <div className="mx-auto flex min-h-[72px] max-w-[1536px] flex-wrap items-center justify-between gap-3 px-5 py-2 sm:px-9">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-[12px] bg-navy text-white"><Icon name="chat" size={22}/></span>
          <span className="font-display text-[19px] font-extrabold tracking-[-.05em] text-navy">Vendalia<span className="text-[#bd460a]">787</span></span>
          <span className="ml-2 hidden border-l border-slate-200 pl-4 text-sm font-medium text-slate-600 sm:inline">Sistema de diseño</span>
        </div>
        <button onClick={() => setLive('light')} className={`${primary} !bg-navy hover:!bg-action`}><Icon name="play" size={16}/> Probar modal</button>
      </div>
    </header>
    <main className="mx-auto max-w-[1536px] px-5 pt-8 pb-16 sm:px-9 lg:pt-9">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[.15em] text-[#385675] uppercase"><span className="size-2 rounded-full bg-orange"/> Componentes / Formularios</p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.1rem)] leading-tight font-extrabold tracking-[-.065em] text-navy">Modal de feedback<span className="text-[#be490c]">.</span></h1>
          <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">Un espacio para opinar sin límites de texto.</p>
        </div>
        <label className="flex min-h-11 items-center gap-2 rounded-xl border border-[#dce5ee] bg-white px-3 text-sm font-semibold text-navy"><Icon name="shield" size={17}/><select className="min-h-11 bg-transparent" value={audience} onChange={e => setAudience(e.target.value as Audience)} aria-label="Tipo de usuario"><option value="guest">Invitado</option><option value="member">Autenticado</option></select></label>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#dce5ee] pt-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-navy"><Icon name="screen" size={18}/> Escritorio <span className="rounded-md bg-[#e7eef5] px-2 py-1 text-xs text-[#385675]">1440 px</span></div>
        <div role="group" aria-label="Estado del modal" className="flex flex-wrap gap-1 rounded-xl border border-[#dce5ee] bg-white p-1">{modes.map(([key, label]) => <button key={key} className={`min-h-11 rounded-lg px-3 text-sm font-semibold ${mode === key ? 'bg-navy text-white' : 'text-slate-600 hover:bg-slate-100'}`} aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>)}</div>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {(['light', 'dark'] as const).map(theme => <article key={theme} className="min-w-0 rounded-[18px] border border-[#dce5ee] bg-white shadow-[0_2px_6px_#0f294208]">
          <div className="flex min-h-[54px] flex-wrap items-center justify-between gap-2 px-4">
            <div className="flex items-center gap-2.5 text-sm font-bold text-navy"><span className={`grid size-8 place-items-center rounded-lg ${theme === 'light' ? 'bg-[#fff1e8] text-[#9a3910]' : 'bg-navy text-white'}`}><Icon name={theme === 'light' ? 'sun' : 'moon'} size={17}/></span>{theme === 'light' ? 'Modo claro' : 'Modo oscuro'}</div>
            <button className="inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold text-action hover:underline" onClick={() => setLive(theme)}>Abrir vista <Icon name="arrow" size={15}/></button>
          </div>
          <Scene theme={theme}><ModalSample key={`${theme}-${mode}-${audience}`} theme={theme} audience={audience} mode={mode}/></Scene>
        </article>)}
      </div>
      <div className="mt-9 mb-4 flex items-center gap-2 border-t border-[#dce5ee] pt-5 text-sm font-semibold text-navy"><Icon name="phone" size={18}/> Móvil <span className="rounded-md bg-[#e7eef5] px-2 py-1 text-xs text-[#385675]">390 px</span></div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {(['light', 'dark'] as const).map(theme => <article key={theme} className="min-w-0 rounded-[18px] border border-[#dce5ee] bg-white">
          <div className="flex min-h-[54px] items-center gap-2 px-4 text-sm font-bold text-navy"><Icon name={theme === 'light' ? 'sun' : 'moon'} size={17}/>{theme === 'light' ? 'Modo claro' : 'Modo oscuro'}</div>
          <Scene theme={theme}><ModalSample key={`${theme}-${mode}-${audience}`} theme={theme} audience={audience} mode={mode} mobile/></Scene>
        </article>)}
      </div>
      <details className="mt-6 rounded-xl border border-[#dce5ee] bg-white px-4 text-sm text-slate-700">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-navy">Especificaciones de interacción</summary>
        <ul className="mb-4 list-disc space-y-2 pl-5 leading-6">
          <li><code>gf-modal</code>: 680 px de ancho máximo; <code>max-height: calc(100dvh - 48px)</code>. El desbordamiento se desplaza en la capa exterior, nunca dentro del formulario.</li>
          <li><code>gf-chip</code>: controles de al menos 44 px; <code>gf-textarea</code>: 154 px iniciales y crecimiento sin límite de caracteres.</li>
          <li><code>gf-footer</code>: acciones al pie, con margen de área segura en móvil. El diálogo nativo se coloca encima de las cabeceras fijas; Escape, el fondo y la X cierran el diálogo y devuelven el foco.</li>
          <li>La categoría es obligatoria; la valoración es opcional. El correo es obligatorio solo para invitados. Se conserva el borrador al cambiar de paso y los errores devuelven el foco al campo que hay que corregir.</li>
          <li>Prototipo local: los envíos simulan la confirmación durante 3 segundos. No se envía ni se guarda información.</li>
        </ul>
      </details>
    </main>
    {live && <LiveDialog theme={live} audience={audience} onClose={() => setLive(null)}/>}
  </>
}
