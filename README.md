# Landing Page PARTICIPE — Deploy com Docker

Site estático (HTML/CSS/JS + imagens) servido por **nginx**.

> O formulário envia os dados para o **Google Apps Script** (arquivo `Code.gs`),
> que roda na infraestrutura do Google — **não** precisa rodar nada disso no VPS.
> O VPS só serve a página. A URL do Apps Script já está configurada em `site/app.js`.

## Estrutura

```
.
├── Dockerfile            # imagem nginx:alpine
├── nginx.conf            # config (gzip, cache, headers de segurança)
├── docker-compose.yml    # forma mais simples de subir
├── .dockerignore
└── site/                 # arquivos do site
    ├── index.html
    ├── styles.css
    ├── app.js
    └── *.png
```

## Pré-requisitos no VPS

- Docker instalado. Se não tiver:
  ```bash
  curl -fsSL https://get.docker.com | sh
  ```
- (Opcional) plugin do docker compose, que já vem no Docker moderno.

## Subir o site (opção recomendada — docker compose)

Na pasta do projeto, no VPS:

```bash
docker compose up -d --build
```

Pronto. Acesse: `http://SEU_IP_DO_VPS:8080`

Para ver logs / parar / atualizar:

```bash
docker compose logs -f          # acompanhar logs
docker compose down             # parar e remover
docker compose up -d --build    # reconstruir após mudar arquivos do site
```

## Subir sem compose (docker puro)

```bash
docker build -t landing-participe .
docker run -d --name landing-participe --restart unless-stopped -p 8080:80 landing-participe
```

## Trocar a porta

No `docker-compose.yml`, o mapeamento é `"8080:80"` (host:container).
Para servir direto na porta 80 do VPS, troque para `"80:80"`.

## Rodar na porta 80/443 com domínio e HTTPS

A forma mais comum é colocar um **reverse proxy** na frente (Nginx Proxy Manager,
Traefik ou Caddy) e apontar para o container na porta interna.

Exemplo rápido com **Caddy** (HTTPS automático via Let's Encrypt) — crie um `Caddyfile`:

```
seudominio.com.br {
    reverse_proxy landing-participe:80
}
```

Nesse caso, coloque o Caddy e o container na mesma rede do compose e remova a
exposição da porta 8080 (deixe o Caddy cuidar das portas 80/443).

## Atualizar o conteúdo do site

Edite os arquivos dentro de `site/` e rode:

```bash
docker compose up -d --build
```
