-- Funil dos anúncios sem cookies (LGPD): só contagens por dia, etapa, campanha e anúncio (vindos do utm do link).
-- Nada que identifique a pessoa. Etapas: visita (abriu a página de vendas), clique (tocou em um botão de compra),
-- cadastro (criou a conta). Pedido e pagamento saem da tabela pedidos, pela origem gravada no usuário.
CREATE TABLE funil (
  dia TEXT NOT NULL,          -- dia em Brasília, AAAA-MM-DD
  etapa TEXT NOT NULL CHECK (etapa IN ('visita','clique','cadastro')),
  campanha TEXT NOT NULL DEFAULT '',
  anuncio TEXT NOT NULL DEFAULT '',
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, etapa, campanha, anuncio)
);
-- De qual campanha/anúncio a conta veio (utm_campaign / utm_content do link do anúncio), para ligar pedidos e pagamentos ao anúncio.
ALTER TABLE usuarios ADD COLUMN origem_campanha TEXT;
ALTER TABLE usuarios ADD COLUMN origem_anuncio TEXT;
