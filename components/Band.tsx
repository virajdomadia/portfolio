import Image from 'next/image'
import { content } from '@/lib/content'
import s from './Band.module.css'

// Letters animate one by one, but a line may only break between words: each word is one unbreakable group.
function words(text: string) {
  let start = 0
  return text.split(' ').map((word) => { const w = { word, start }; start += word.length + 1; return w })
}

export default function Band() {
  const { headline, sub, alt } = content.band
  return (
    <section className={s.band} data-progress="band" aria-label={headline}>
      <div className={s.img}><Image src="/images/band.jpg" alt={alt} fill sizes="100vw" quality={60} /></div>
      <div className={`wrap ${s.txt}`}>
        <p className={s.big}><span className={s.srOnly}>{headline}</span>{words(headline).map(({ word, start }, w) => <span key={w}>{w > 0 && ' '}<span className={s.word}>{[...word].map((c, j) => <span key={j} className={s.ch} data-ch style={{ ['--i' as string]: start + j }} aria-hidden="true">{c}</span>)}</span></span>)}</p>
        <p className={s.sub}>{sub}</p>
      </div>
    </section>
  )
}
