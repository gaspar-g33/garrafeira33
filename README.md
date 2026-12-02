# garrafeira33.com

Site do Garrafeira 33, o clube de vinhos da Garagem 33 (Soutelo, Vila Verde).
Página estática, sem passo de build: o que está na pasta `site/` é o que se publica.

## O que está onde

```
site/                  ← o que vai para o Netlify
  index.html           a página
  privacidade.html     política de privacidade (revista pelo advogado, nov. 2026)
  404.html             página de endereço errado
  agenda.txt           a agenda — edita-se aqui
  seis-a-mesa.txt      os conjuntos do Seis à Mesa — editam-se aqui
  fotos/               as fotografias — põem-se aqui (ver fotos/LEIA-ME.txt)
  partilha.png         imagem que aparece ao partilhar o link (1200×630)
  assets/              estilos, script e logótipos em vetor
  fonts/               Montserrat (alojada no próprio site)
  _headers             cabeçalhos de segurança do Netlify
ferramentas/
  verificar.mjs        confere regras, ligações, agenda e fotografias
  partilha.cjs         volta a gerar partilha.png a partir do logótipo
netlify.toml           diz ao Netlify que a pasta a publicar é site/
```

## Mudar a agenda

Abrir `site/agenda.txt`. Uma linha por data, campos separados por `|`:

```
2026-12-04 | Correio nº 1 | Parcela Única
2027-02-12 | Prova com Distribuidora | Nome | nota opcional | https://link-de-inscricao
```

As datas que já passaram deixam de aparecer sozinhas. Uma linha mal escrita é ignorada
sem estragar as outras.

## Trocar um conjunto do Seis à Mesa

Abrir `site/seis-a-mesa.txt`. Cada conjunto é um bloco:

```
conjunto: 7
preço: 95
estado: disponível
Produtor | Vinho | Colheita        (seis linhas, uma por garrafa)
```

- **Entra um conjunto novo:** muda o número, o preço e as seis linhas de um bloco.
  O botão «Reservar esta mesa» passa a levar o número novo na mensagem do WhatsApp.
- **Foi vendido:** muda `disponível` para `servida`. Quando entrar outro, apaga o bloco.
- **Fotografia:** `site/fotos/seis-7.jpg` (o número do conjunto). Sem ela, aparece um desenho.
- **Exemplos:** os blocos com `exemplo: sim` só aparecem nas pré-visualizações, nunca em
  garrafeira33.com. Num conjunto verdadeiro, apaga essa linha.
- Nesta secção não se escrevem as palavras dos Jantares Vínicos nem os nomes dos níveis
  do clube; a verificação avisa se aparecerem.

## Pôr fotografias

Copiar para `site/fotos/` com estes nomes exatos (JPG, minúsculas, lado maior até 2400 px):
`topo.jpg`, `jantar.jpg`, `correio.jpg`, `casa-brasa.jpg`, `casa-animal.jpg`, `casa-garrafeira.jpg`.
Aparecem sozinhas; enquanto faltarem, o espaço fecha-se no site publicado.
Para ver os espaços por preencher: abrir a página com `?fotos=1` no fim do endereço.

## Ver no computador e verificar

```bash
python3 -m http.server 8000 --directory site
```

```bash
node ferramentas/verificar.mjs --rede
```

A verificação confere os preços, o horário, as ligações, a imagem de partilha, a agenda e
as fotografias em falta. Correr sempre antes de publicar.

## Publicar

O site no Netlify já existe. Há três maneiras, da mais segura para a mais rápida:

1. **Rascunho primeiro (recomendado).** Dá um endereço de pré-visualização sem tocar no site público:

   ```bash
   npx netlify-cli login
   ```

   ```bash
   npx netlify-cli link
   ```

   ```bash
   npx netlify-cli deploy --dir=site
   ```

   Abrir o endereço de rascunho no telemóvel, confirmar, e só depois:

   ```bash
   npx netlify-cli deploy --dir=site --prod
   ```

2. **Ligar este repositório ao Netlify** (Site configuration → Build & deploy → Link repository).
   A partir daí cada `git push` para `main` publica, e cada ramo ganha a sua pré-visualização.
   O `netlify.toml` já indica a pasta certa.

3. **Arrastar a pasta.** Em app.netlify.com → o site → Deploys, arrastar **a pasta `site`**
   (só essa, não a pasta do repositório). Publica logo em produção, sem rascunho.

Depois de publicar, testar a pré-visualização de partilha enviando o link a si próprio no
WhatsApp. O WhatsApp guarda a pré-visualização antiga: para a renovar, enviar
`https://garrafeira33.com/?v=3`.

## Regras da casa (não mexer)

- Cores: marfim `#EAE5D9`, carvão `#292722`, burgundy `#8A302F`, oliva `#62694D`.
- Só Montserrat. O nome do clube aparece sempre pelo logótipo em vetor (`site/assets/*.svg`).
- Preços: 100 / 300 / 900 €. A palavra «desconto» não se usa.
- Os links da matrícula e do regulamento e o horário não se alteram sem ordem expressa.
