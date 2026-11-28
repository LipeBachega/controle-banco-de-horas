# Banco de Horas

Aplicativo desktop para controlar **horas positivas** e **horas devidas** por mês, com saldo mensal e acumulado. Funciona 100% offline, com os dados gravados em SQLite no seu computador.

![Dashboard do Banco de Horas](docs/screenshot.png)

## Download

Baixe a versão mais recente em [Releases](https://github.com/LipeBachega/controle-banco-de-horas/releases/latest).

| Formato | Indicado para |
| --- | --- |
| **AppImage** | Qualquer distribuição Linux x64 |
| **.deb** | Debian, Ubuntu, Linux Mint e derivados |

> O build atual é para **Linux x64**. Windows e macOS ainda não são gerados.

## Como executar

### AppImage (qualquer distro)

O GitHub substitui espaços por pontos no nome do arquivo, então o download da versão 1.0.0 aparece como `Banco.de.Horas-1.0.0.AppImage`.

```bash
chmod +x "Banco.de.Horas-1.0.0.AppImage"
./"Banco.de.Horas-1.0.0.AppImage"
```

Se o nome do seu arquivo for diferente, ajuste os comandos. A partir das próximas versões, o nome será `Banco-de-Horas-<versao>-<arch>.AppImage`.

Se aparecer um erro de FUSE (comum em algumas distros), execute:

```bash
./"Banco.de.Horas-1.0.0.AppImage" --appimage-extract-and-run
```

Também é possível dar duplo clique no arquivo depois de marcar a permissão de execução.

### Debian / Ubuntu / Mint

```bash
sudo apt install ./banco-de-horas_1.0.0_amd64.deb
```

Depois, procure por **Banco de Horas** no menu de aplicativos.

### Arch / CachyOS

Use o AppImage. Alternativamente, converta o `.deb` com [debtap](https://github.com/helixarch/debtap).

## Dados e backup

- Banco de dados: `~/.config/Banco de Horas/banco-de-horas.sqlite`
- Use os botões **Exportar** e **Importar** no topo do aplicativo para salvar ou restaurar um backup `.sqlite`.
- Os dados permanecem no seu computador e sobrevivem a atualizações do app.

## Desenvolvimento

Pré-requisitos: **Node.js 20+** e **npm**.

```bash
npm install
npm run dev
```

Outros comandos:

```bash
npm run typecheck    # verificação de tipos
npm run build        # build de produção
npm run dist:linux   # gera AppImage e .deb em release/
```

### Estrutura

```text
src/
  main/       # Electron main process (SQLite + Sequelize + IPC)
  preload/    # bridge segura (window.api)
  renderer/   # React + Tailwind
  shared/     # tipos e cálculos de horas
```

## Stack

Electron, React, TypeScript, Vite, Tailwind CSS, Node.js, Sequelize e SQLite.

## Licença

MIT — consulte [LICENSE](LICENSE).
