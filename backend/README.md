# API do FastApply

API em Go que vai guardar os dados e ligar o portal, o robô e o MCP.

Hoje ela só tem a rota de saúde. O contrato das candidaturas, o login e o banco de dados vêm nos próximos cards.

## Rodar

Precisa do [Go](https://go.dev/dl/). A versão está no `go.mod`, e o próprio Go baixa a certa se a sua for outra.

Só na primeira vez, crie a configuração:

```sh
cd backend
cp .env.example .env
```

Depois, suba a API:

```sh
go run ./cmd/api
```

Confira em http://127.0.0.1:8080/healthz. A resposta é `{"status":"ok"}`. Para parar, aperte `Ctrl+C`: ela termina os pedidos em andamento antes de sair.

## Configuração

A API lê variáveis de ambiente. O arquivo `.env` é só uma ajuda para desenvolver, e a variável do ambiente sempre vence. Nunca suba o `.env`.

| Variável | Obrigatória | Para que serve |
|---|---|---|
| `API_ENDERECO` | Sim | Endereço e porta, como `127.0.0.1:8080` |
| `API_NIVEL_LOG` | Não | `debug`, `info`, `warn` ou `error`. O padrão é `info` |

Se algo faltar, a API não sobe e diz qual variável arrumar.

## Pastas

| Pasta | O que vai nela |
|---|---|
| `cmd/api/` | O começo do programa: lê a configuração e liga as peças |
| `internal/config/` | Leitura e conferência das variáveis de ambiente |
| `internal/servidor/` | Servidor HTTP, rotas e registro dos pedidos |

Cada assunto novo, como candidaturas, ganha a própria pasta em `internal/`, com os testes ao lado do código.

## Verificações

| Comando | Faz |
|---|---|
| `go build ./...` | Compila e confere os tipos |
| `go vet ./...` | Procura erros comuns |
| `go test ./...` | Roda os testes |

O GitHub roda as três em todo push na `main` e em todo PR que mexe em `backend/`.

## Logs

Saem em JSON, uma linha por evento. O registro de cada pedido guarda o modelo da rota, e não o endereço completo, para nenhum dado pessoal ou token parar no log.
