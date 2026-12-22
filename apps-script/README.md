# Mugiwara Team Picks — sincronização estilo planilha (passo a passo do Victor)

Objetivo: editar o site em qualquer aparelho (você e seu amigo) e atualizar
pra todo mundo automaticamente, sem token. Os dados ficam guardados numa
planilha sua do Google, e o site lê/escreve nela por um script seu.
Escrita e leitura exigem uma senha compartilhada que só você e seu amigo têm.

Você faz isso **uma vez só** (uns 5 minutos). Depois, em cada aparelho,
é só digitar a senha uma vez na aba **Sync** do site.

## 1. Criar a planilha e colar o script

1. Abra https://sheets.google.com e crie uma **planilha em branco**.
   Nome sugerido: `Mugiwara Team Picks — dados`.
2. No menu da planilha: **Extensões → Apps Script**.
3. Apague o código que já estiver lá e cole todo o conteúdo do arquivo
   `Code.gs` (está junto deste passo a passo).
4. Na primeira linha do código, troque `TROQUE-ESTA-SENHA` por uma senha
   sua — é a senha que você vai passar pro seu amigo. Não use a senha do
   seu Google; invente uma só pra isso.
5. Salve (ícone de disquete ou Ctrl+S). Dê um nome ao projeto se ele pedir,
   ex.: `mugiwara-sync`.

## 2. Publicar o script como aplicativo da web

1. No Apps Script, clique em **Implantar → Nova implantação**.
2. Na engrenagem de tipo, escolha **Aplicativo da web**.
3. Preencha:
   - **Executar como:** Eu (seu e-mail)
   - **Quem pode acessar:** **Qualquer pessoa**
     (é isso que deixa o site conversar com o script sem login do Google;
     quem protege os dados é a senha que você colocou no código)
4. Clique em **Implantar**. O Google vai pedir autorização:
   escolha sua conta → **Avançado** → **Acessar mugiwara-sync (não seguro)**
   → **Permitir**. (O aviso é normal: é o seu próprio script.)
5. Copie a **URL do aplicativo da web** (termina com `/exec`).

## 3. Ligar o site (primeiro no SEU computador)

> ⚠️ Faça esta etapa primeiro no aparelho onde seus dados estão certos
> (seu PC). Na primeira conexão, se a planilha estiver vazia, o site
> envia os dados desse aparelho pra planilha — é assim que seus dados
> atuais entram na sincronização sem se perder.

1. Abra https://victorpaesz.github.io/mugiwara-team/ e vá na aba **Sync**.
2. No cartão **“Sincronização automática (Google Planilha)”**, cole a
   **URL do Apps Script** e digite a **senha** que você colocou no código.
3. Clique em **Conectar**. Deve aparecer “✓ Conectado”.
4. Me mande a URL `/exec` aqui no chat (ela **não é secreta** — a senha é).
   Eu coloco a URL dentro do site publicado, e aí seu amigo só precisa
   da senha, nem a URL ele precisa colar.

## 4. Seu amigo

1. Ele abre o site, aba **Sync**, digita a **senha** (e a URL, se eu ainda
   não tiver embutido no site) e clica em **Conectar** — uma vez só
   naquele aparelho.
2. Pronto: ele edita na casa dele, salva sozinho na planilha, e quando
   você abrir o site (ou voltar pra aba, ou em até ~30 segundos com a
   página aberta) você vê a edição dele. E vice-versa.

## Como funciona no dia a dia

- Toda edição continua salvando **na hora neste aparelho** (como hoje) e
  é enviada pra planilha alguns segundos depois, sozinha.
- Ao abrir o site, voltar pra aba ou a cada ~30 segundos, o site confere
  se tem versão nova na planilha e aplica.
- Se vocês dois editarem **ao mesmo tempo**, ninguém sobrescreve ninguém
  em silêncio: aparece um aviso de conflito na aba Sync pra escolher
  qual versão fica (um backup local é guardado antes de baixar a outra).
- Sem internet, o site continua funcionando com os dados do aparelho;
  ao voltar a conexão, ele envia o que ficou pendente.
- A sincronização antiga via GitHub (token) continua existindo como
  backup, mas não é mais necessária no dia a dia.

## Se um dia quiser trocar a senha / cortar o acesso

Edite a senha no código do Apps Script, salve e faça
**Implantar → Gerenciar implantações → editar (lápis) → Nova versão →
Implantar**. A URL continua a mesma; quem tiver a senha antiga para de
sincronizar na hora.
