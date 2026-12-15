<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Quita proyectos de la lista. Conserva los archivos y las conversaciones.</strong></p>

<p align="center">
  <a href="https://github.com/itsfinidi/opencode-tidy/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/itsfinidi/opencode-tidy/ci.yml?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-008768?style=flat-square"></a>
  <a href="https://opencode.ai"><img alt="OpenCode" src="https://img.shields.io/badge/OpenCode-2.5.1-46576b?style=flat-square"></a>
  <a href="CONTRIBUTING.md"><img alt="Node.js" src="https://img.shields.io/badge/dev-Node.js_24-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/actions"><img alt="CI platforms" src="https://img.shields.io/badge/CI-Linux_·_macOS_·_Windows-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/commits/main/"><img alt="Last commit" src="https://img.shields.io/github/last-commit/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/graphs/commit-activity"><img alt="Activity" src="https://img.shields.io/github/commit-activity/m/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/issues"><img alt="Issues" src="https://img.shields.io/github/issues/itsfinidi/opencode-tidy?style=flat-square"></a>
</p>

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (PT)](README.pt.md) · [Português (BR)](README.br.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

---

¿Terminaste un proyecto pero quieres conservar su historial? Este plugin no oficial de OpenCode filtra Inicio, el selector de proyectos de las sesiones nuevas, Ajustes → Proyectos y la terminal local. Puedes seguir buscando las sesiones. Ocultar un proyecto **no restringe el acceso**. Eliminar las sesiones de un proyecto es un paso aparte, opcional y desactivado por defecto.

![Gestor con sandbox seleccionado y la casilla de eliminación permanente de sesiones desmarcada](docs/screenshots/es.png)

*Con esta selección, quitar `sandbox` de la lista conserva sus archivos y conversaciones.*

## Instalación · v0.2.1

### Desktop y terminal

Elige **un solo comando**. OpenCode activa ambos clientes con una entrada global en `opencode.json(c)`. Si vienes de una copia local, quita antes su ruta de `opencode.json(c)` y `cli.json`.

**GitHub**
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.2.1
```

**[npm](https://www.npmjs.com/package/opencode-tidy/v/0.2.1)** (cuando esté disponible en el registro)
```sh
opencode plugin add opencode-tidy@0.2.1
```

Para desinstalar, cambia `add` por `remove` en el comando que usaste. Para actualizar, quita la entrada anterior e instala la nueva versión.

**Solo terminal:** en vez de ejecutar esos comandos, añade `"opencode-tidy@0.2.1"` a `plugins` en `~/.config/opencode/cli.json`. Para desinstalar, quita esa entrada.

### Alternativa local

1. Descomprime el [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.2.1.zip) en una carpeta permanente o clona la versión. Los dos archivos compilados ya vienen incluidos. No hace falta instalar nada con npm.

   ```sh
   git clone --branch v0.2.1 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. En esa carpeta, ejecuta el instalador (Node.js 24 o posterior). Elige Desktop, la terminal o ambos, revisa la vista previa y confirma.

   ```sh
   node scripts/install.mjs
   ```

   Conserva tus otros plugins y comentarios, nunca añade una segunda copia, sustituye una entrada anterior de Tidy y guarda una copia `.tidy-backup-<fecha>` junto a cada archivo que modifica.

   **A mano o sin Node.js:** en cada cliente que uses, añade a `plugins` la ruta absoluta de la carpeta que contiene `package.json`. Conserva las demás entradas. Sustituye la ruta de ejemplo por la tuya (`~` representa tu carpeta personal en las rutas de configuración).

   - **Desktop** → `~/.config/opencode/opencode.json` / `~/.config/opencode/opencode.jsonc`
   - **Terminal** → `~/.config/opencode/cli.json`

   ```json
   {
     "plugins": ["/home/alex/tools/opencode-tidy"]
   }
   ```

   | Linux | macOS | Windows |
   | --- | --- | --- |
   | `/home/alex/tools/opencode-tidy` | `/Users/alex/tools/opencode-tidy` | `C:/tools/opencode-tidy` |

3. Guarda y, si hace falta, ejecuta `/reload`. Para actualizar, sustituye la ruta anterior en vez de cargar dos copias. El ID del plugin es `opencode-tidy`.

## Cómo quitar y recuperar proyectos

### Desktop

Abre **Ajustes → Gestionar proyectos**. Busca por nombre, ruta o servidor. Marca uno o varios proyectos y pulsa **Quitar de la lista**. Para recuperarlos, usa **Añadir proyecto** y elige de nuevo cada carpeta original. **Deshacer última ocultación** recupera los proyectos que quitaste la última vez.

### Terminal

- `/manage-projects` — Elige un proyecto y confirma. Vuelve a abrir **Ctrl+O** después de cada comando para comprobar el resultado.
- `/restore-project` — El campo ya contiene la carpeta actual. Sustitúyela por la **ruta absoluta** del proyecto oculto, por ejemplo `/work/sandbox`. Para Global, usa `/`.
- `/undo-hide` — Recupera el proyecto que quitaste con el último `/manage-projects`.
- `/recover-tidy` — Tras pedir confirmación, restaura las preferencias dañadas desde su copia.

### Eliminar sesiones (opcional)

Desactivado por defecto. Al quitar **un único proyecto local**, marca **Eliminar también las sesiones de este proyecto de forma permanente** en Desktop o elige esa opción tras seleccionar el proyecto en `/manage-projects`. Tidy cuenta todas las sesiones de esa carpeta exacta, incluidas las archivadas y las subsesiones, y vuelve a preguntar mostrando la carpeta y el total. Solo las elimina después de ocultar el proyecto. **Las sesiones eliminadas no se pueden recuperar**: deshacer solo devuelve la visibilidad. Los archivos del proyecto nunca se tocan.

Tidy no elimina nada si hay una sesión en ejecución o abierta, si alguna pertenece a otra carpeta o si no puede leer la lista completa. La opción no está disponible para Global, servidores remotos ni proyectos con worktrees.

## Preferencias y recuperación

Los clientes locales de la misma cuenta comparten `~/.opencode-tidy/projects.json`. Contiene rutas en texto plano; no lo publiques. Desktop guarda por separado las preferencias remotas. Al actualizar, abre primero Desktop para inicializar el archivo con sus preferencias guardadas si aún no existe. Si ya existe, tiene prioridad.

Para restablecer la lista local, cierra ambos clientes, haz una copia del archivo y sustituye su contenido por `[]`. Si tras un cierre inesperado queda `projects.json.lock`, muévelo solo con ambos clientes cerrados.

Si el archivo se daña, Tidy conserva la última lista válida y te avisa. Usa **Restaurar preferencias de Tidy desde la copia** en **Gestionar proyectos** o `/recover-tidy`: restaura la última lista que guardó Tidy (`projects.json.bak`) y guarda el archivo dañado como `projects.json.damaged.<id>`. Ambos contienen también rutas. Si queda `projects.json.lock`, Tidy reintenta brevemente y después te pide cerrar los demás clientes.

Para desinstalar una copia local, elimina su ruta de ambas configuraciones. Las preferencias pueden permanecer, pero el filtro deja de aplicarse.

## Compatibilidad y límites

Pruebas manuales: Linux (Desktop y terminal 2.5.1) y Windows (Desktop 2.5.1, terminal 2.4.2 y 2.5.1). En macOS solo se han configurado pruebas automáticas. Estas simulan los clientes y no cubren la interfaz completa. Deshacer, la eliminación de sesiones, la recuperación y el instalador también se han comprobado a mano en Linux (Desktop y terminal 2.5.1) con un perfil desechable; en Windows y macOS, por ahora solo con pruebas simuladas.

Desktop depende de selectores de la interfaz e intercepta temporalmente la búsqueda de carpetas. Una actualización o cancelación puede afectar a la recuperación; vuelve a intentarlo o usa el comando local. Los nombres ambiguos pueden seguir visibles. La terminal filtra una lista compartida en memoria; usa un servidor local. Las conexiones remotas y los worktrees no se han verificado por completo.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Actividad del proyecto

[Historial de cambios](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Colaboradores

[![Colaboradores](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)
