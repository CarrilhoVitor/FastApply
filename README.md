<div align="center">

<img src="docs/assets/banner.png" alt="FastApply: a vaga certa, o currículo certo. Acha vagas remotas, adapta o currículo, se candidata e mostra tudo num portal." />

<br />
<br />

<img src="https://img.shields.io/badge/React%2019-111111?style=flat-square&logo=react&logoColor=00A9D5" alt="React 19" />
<img src="https://img.shields.io/badge/TypeScript-111111?style=flat-square&logo=typescript&logoColor=00A9D5" alt="TypeScript" />
<img src="https://img.shields.io/badge/Go-111111?style=flat-square&logo=go&logoColor=00A9D5" alt="Go" />
<img src="https://img.shields.io/badge/Node.js%2022%2B-111111?style=flat-square&logo=nodedotjs&logoColor=00A9D5" alt="Node.js 22 ou mais novo" />
<img src="https://img.shields.io/badge/LaTeX-111111?style=flat-square&logo=latex&logoColor=00A9D5" alt="LaTeX" />
<a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-FFCE00?style=flat-square&labelColor=111111" alt="Licença MIT" /></a>

**[O produto e os times](PRODUTO.md)** · **[Como rodar](#como-rodar)** · **[Como contribuir](#como-contribuir)** · **[Issues](https://github.com/lucasmarujo/FastApply/issues)**

</div>

## <img src="docs/assets/logo.svg" width="24" align="center" alt="" /> O que é

O FastApply cuida da parte repetitiva de procurar emprego. Ele acha vagas remotas, adapta o currículo para cada uma **sem inventar nada**, envia a candidatura e mostra o andamento num portal.

**Vem aí:** a automação também vai mandar um e-mail para o recrutador, mostrando interesse na vaga e com o currículo adaptado em PDF.

<table>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/candidaturas-dark.png" /><img src="docs/assets/candidaturas-light.png" alt="Quadro de candidaturas por etapa" /></picture>
      <br /><strong>Candidaturas</strong><br />Cada vaga na sua etapa, da enviada à oferta.
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/fila-dark.png" /><img src="docs/assets/fila-light.png" alt="Fila do robô com a próxima vaga" /></picture>
      <br /><strong>Fila do robô</strong><br />O que vai ser enviado e o que parou no captcha.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/analises-dark.png" /><img src="docs/assets/analises-light.png" alt="Análises com taxa de resposta por plataforma" /></picture>
      <br /><strong>Análises</strong><br />Onde mais respondem e quais vagas valem o envio.
    </td>
    <td width="50%" valign="top">
      <picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/perfil-dark.png" /><img src="docs/assets/perfil-light.png" alt="Perfil com currículo em LaTeX e nota de ATS" /></picture>
      <br /><strong>Perfil</strong><br />Currículo em LaTeX com nota de ATS na hora.
    </td>
  </tr>
</table>

> [!IMPORTANT]
> O projeto está em construção. O portal é um protótipo com **dados de exemplo** e ainda não conversa com o robô. Nele, o robô, o Google Agenda e o Mentor IA são simulados.

## O que tem aqui

| Pasta | O que é | Stack | Estado |
|---|---|---|---|
| [`frontend/`](frontend) | Portal de acompanhamento | React, TypeScript, Vite, Tailwind | Protótipo |
| [`apply_automation/`](apply_automation) | Robô que busca vagas, adapta o currículo e envia | Node.js, LaTeX | Funciona pela linha de comando |
| [`backend/`](backend) | API e MCP do FastApply | Go | Ainda não começou |

A visão completa, com stacks, squads e roteiro, está em **[PRODUTO.md](PRODUTO.md)**.

## Como rodar

### Portal

Precisa do Node 22 ou mais novo.

```sh
cd frontend
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

| Comando | Faz |
|---|---|
| `npm run dev` | Sobe o portal e atualiza a tela a cada mudança |
| `npm test` | Roda os testes |
| `npm run build` | Confere os tipos e gera a versão final em `dist/` |

### Robô

Ele precisa de mais coisas instaladas: navegador, compilador de LaTeX e um agente de código. O passo a passo está em [`apply_automation/README.md`](apply_automation/README.md).

> [!CAUTION]
> Currículo, respostas e logins ficam em `apply_automation/dados/`, fora do git. Nunca suba essa pasta nem o `.env`.

## Como contribuir

O trabalho é dividido em 3 squads de 4 pessoas. As tarefas são [issues](https://github.com/lucasmarujo/FastApply/issues), que vão aparecer em um quadro kanban no GitHub Projects (o quadro [ainda precisa ser criado](PRODUTO.md#como-criar-o-quadro)).

| Squad | Label | Cuida de |
|---|---|---|
| **IA** | `squad: IA` | Vagas, currículo, robô e Mentor |
| **Backend** | `squad: backend` | API, dados e MCP |
| **Frontend** | `squad: frontend` | Portal |

1. Pegue uma issue do seu squad e coloque seu nome nela.
2. Faça a mudança e rode `npm test` na pasta em que mexeu.
3. Faça push direto na `main`, se for contribuidor, ou abra um PR com a label do squad e espere **2 aprovações**. Isso é um combinado do time: o GitHub não bloqueia.

O passo a passo completo está em [Fluxo de trabalho](PRODUTO.md#fluxo-de-trabalho).

## Licença

O FastApply é open source, com a [licença MIT](LICENSE): pode usar, mudar e compartilhar, mantendo o aviso de autoria. Código de terceiros dentro do projeto mantém a licença e o autor originais.

## Créditos

Os componentes animados do portal vêm do [Fluid UI](https://fluidui.willradoux.com/).
