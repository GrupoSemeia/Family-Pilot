/* Funil dos anúncios sem cookies: conta visitas, cliques nos botões de compra e cadastros por campanha e anúncio.
   Só números por dia. Não grava IP, cookie, aparelho nem nada que identifique a pessoa, então não depende do aviso de cookies.
   A campanha e o anúncio vêm do utm_campaign / utm_content do link do anúncio. */
import { Hono } from 'hono'
import type { App } from './lib'

export type Origem = { campanha: string; anuncio: string }

const limpa = (v: unknown) => String(v ?? '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40)

/** Lê a origem mandada pela página ({ campanha, anuncio }). Sem campanha = sem origem. */
export function origemDe(v: any): Origem | null {
  if (!v || typeof v !== 'object') return null
  const campanha = limpa(v.campanha)
  return campanha ? { campanha, anuncio: limpa(v.anuncio) } : null
}

/** Soma 1 na etapa do dia (Brasília). Nunca lança erro: medir não pode atrapalhar a venda. */
export async function contar(db: D1Database, etapa: 'visita' | 'clique' | 'cadastro', o: Origem | null): Promise<void> {
  try {
    await db.prepare(`INSERT INTO funil (dia, etapa, campanha, anuncio, n) VALUES (date('now','-3 hours'), ?, ?, ?, 1)
      ON CONFLICT (dia, etapa, campanha, anuncio) DO UPDATE SET n = n + 1`).bind(etapa, o?.campanha ?? '', o?.anuncio ?? '').run()
  } catch (e) { console.error('funil', e) }
}

export const funil = new Hono<App>()

// POST /api/funil { etapa: 'visita' | 'clique', origem: { campanha, anuncio } }
funil.post('/', async c => {
  const b = await c.req.json<any>().catch(() => ({}))
  if (b.etapa !== 'visita' && b.etapa !== 'clique') return c.json({ ok: false }, 400)
  await contar(c.env.DB, b.etapa, origemDe(b.origem))
  return c.json({ ok: true })
})
