# garrafeira33.com

Site do Garrafeira 33, o clube de vinhos da Garagem 33 (Soutelo, Vila Verde).
Página estática, sem passo de build, publicada no GitHub Pages: o que está na pasta
`docs/` é o que o público vê.

## O que está onde

```
docs/                  ← o que o GitHub Pages publica
  index.html           a página
  privacidade.html     política de privacidade (revista pelo advogado, nov. 2026)
  404.html             página de endereço errado
  matricula/           garrafeira33.com/matricula → formulário de matrícula (Notion)
  regulamento/         garrafeira33.com/regulamento → regulamento (Notion)
  agenda.txt           a agenda — edita-se aqui
  seis-a-mesa.txt      os conjuntos do Seis à Mesa — editam-se aqui
  fotos/               as fotografias — põem-se aqui (ver fotos/LEIA-ME.txt)
  partilha.png         imagem que aparece ao partilhar o link (1200×630)
  assets/              estilos, script e logótipos em vetor
  fonts/               Montserrat (alojada no próprio site)
  CNAME                o domínio (garrafeira33.com); é o GitHub que o cria
ferramentas/
  verificar.mjs        confere regras, ligações, agenda, conjuntos e fotografias
  partilha.cjs         volta a gerar partilha.png a partir do logótipo
```

## Publicar

Publicar é gravar uma alteração no ramo `main`. Um a dois minutos depois está no site.

- **No browser:** em github.com, abrir o ficheiro (por exemplo `docs/seis-a-mesa.txt`),
  carregar no lápis, alterar, e «Commit changes».
- **Ficheiros novos** (fotografias): na pasta certa, «Add file → Upload files».
- **Correu mal?** Em «Commits», abrir a alteração e «Revert».

Não há rascunho: o que se grava fica público. Para alterações maiores, experimentar
primeiro no computador (ver abaixo).

## Mudar a agenda

Abrir `docs/agenda.txt`. Uma linha por data, campos separados por `|`:

```
2026-12-04 | Correio nº 1 | Parcela Única
2027-02-12 | Prova com Distribuidora | Nome | nota opcional | https://link-de-inscricao
```

As datas que já passaram deixam de aparecer sozinhas. Uma linha mal escrita é ignorada
sem estragar as outras.

## Trocar um conjunto do Seis à Mesa

Abrir `docs/seis-a-mesa.txt`. Cada conjunto é um bloco:

```
conjunto: 7
preço: 95
estado: disponível
Produtor | Vinho | Colheita        (seis linhas, uma por garrafa)
```

- **Entra um conjunto novo:** muda o número, o preço e as seis linhas de um bloco.
  O botão «Reservar esta mesa» passa a levar o número novo na mensagem do WhatsApp.
- **Foi vendido:** muda `disponível` para `servida`. Quando entrar outro, apaga o bloco.
- **Fotografia:** `docs/fotos/seis-7.jpg` (o número do conjunto). Sem ela, aparece um desenho.
- **Exemplos:** os blocos com `exemplo: sim` só aparecem fora de garrafeira33.com.
  Num conjunto verdadeiro, apaga essa linha.
- Nesta secção não se escrevem as palavras dos Jantares Vínicos nem os nomes dos níveis
  do clube; a verificação avisa se aparecerem.

## Pôr fotografias

Copiar para `docs/fotos/` com estes nomes exatos (JPG, minúsculas):
`topo.jpg`, `jantar.jpg`, `correio.jpg`, `casa-brasa.jpg`, `casa-animal.jpg`, `casa-garrafeira.jpg`.
Aparecem sozinhas; enquanto faltarem, o espaço fecha-se no site publicado.

O GitHub Pages serve cada fotografia tal como está, sem a reduzir. Exportar com o lado
maior até 2000 px e menos de 600 KB.

## Ver no computador e verificar

```bash
python3 -m http.server 8000 --directory docs
```

```bash
node ferramentas/verificar.mjs --rede
```

A verificação confere os preços, o horário, as ligações, a imagem de partilha, a agenda,
os conjuntos do Seis à Mesa e as fotografias. Fora de garrafeira33.com (no computador ou
no endereço `github.io`) aparecem os conjuntos de exemplo e os espaços de fotografia por
preencher; juntar `?exemplos=0&fotos=0` ao endereço mostra o que o público vê.

## Regras da casa (não mexer)

- Cores: marfim `#EAE5D9`, carvão `#292722`, burgundy `#8A302F`, oliva `#62694D`.
- Só Montserrat. O nome do clube aparece sempre pelo logótipo em vetor (`docs/assets/*.svg`).
- Preços: 100 / 300 / 900 €. A palavra «desconto» não se usa.
- Os links da matrícula e do regulamento e o horário não se alteram sem ordem expressa.
