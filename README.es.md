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
  <a href="https://opencode.ai"><img alt="OpenCode" src="https://img.shields.io/badge/Desktop-2.6.4%2B-46576b?style=flat-square"></a>
  <a href="CONTRIBUTING.md"><img alt="Node.js" src="https://img.shields.io/badge/dev-Node.js_24-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/actions"><img alt="CI platforms" src="https://img.shields.io/badge/CI-Linux_·_macOS_·_Windows-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/commits/main/"><img alt="Last commit" src="https://img.shields.io/github/last-commit/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/graphs/commit-activity"><img alt="Activity" src="https://img.shields.io/github/commit-activity/m/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/issues"><img alt="Issues" src="https://img.shields.io/github/issues/itsfinidi/opencode-tidy?style=flat-square"></a>
</p>

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (PT)](README.pt.md) · [Português (BR)](README.br.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

---

Este plugin no oficial de OpenCode oculta proyectos locales del selector **Ctrl+O** de la terminal y sus sesiones de la barra lateral de Desktop. Las pestañas abiertas siguen disponibles. Ocultar conserva los archivos y las conversaciones y no restringe el acceso.

> **Desktop 2.6.4–2.7.0:** Los proyectos ocultos siguen apareciendo en Inicio y en el selector de proyectos. Para filtrar esas listas hace falta un cambio en OpenCode. [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> Para Desktop 2.5.1 conserva Tidy 0.4.0. Tidy 0.7.0 necesita Desktop 2.6.4 o posterior.

![Gestionar proyectos → Ocultos → sandbox](docs/screenshots/es.png)

`sandbox` → **Mostrar en la lista (1)**

## Instalación · v0.7.0

### Desktop, terminal y chat

Elige **un solo comando**. Una entrada global en `opencode.json(c)` activa ambos clientes y la herramienta de chat del agente. Si vienes de una copia local, quita antes su ruta de `opencode.json(c)` y `cli.json`.

Desktop pide el permiso `server-rpc` para leer y cambiar la lista compartida a través del servicio local de OpenCode. Comprueba el origen del plugin antes de activarlo. Tras una actualización puede volver a pedir permiso.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (fijado a esta versión)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.7.0
```

Para desinstalar, cambia `add` por `remove` en el comando que usaste. La entrada de npm se queda en la versión que instaló hasta que la actualices:

```sh
opencode plugin update opencode-tidy
```

Para pasar una entrada de GitHub a una versión más reciente, quítala y añade la nueva etiqueta.

**Actualizar desde 0.4.0:** las entradas fijadas a una versión nunca se actualizan. Comprueba la tuya con `opencode plugin list`, quítala con el comando correspondiente y ejecuta uno de los comandos de instalación de arriba. Se conserva tu lista local. Los proyectos que ocultaste en servidores remotos con la 0.4.0 vuelven a verse.

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**Solo terminal:** en vez de ejecutar esos comandos, añade `"opencode-tidy@0.7.0"` a `plugins` en `~/.config/opencode/cli.json`. Para desinstalar, quita esa entrada; para actualizar, sustitúyela. Así solo se añaden los comandos de la terminal. Para usar el chat, instala también la skill independiente (consulta **Chatear con el agente**).

### Alternativa local

1. Descomprime el [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.7.0.zip) en una carpeta permanente o clona la versión. Todos los archivos compilados ya vienen incluidos. No hace falta instalar nada con npm.

   ```sh
   git clone --branch v0.7.0 https://github.com/itsfinidi/opencode-tidy.git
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

Abre **Ajustes → Gestionar proyectos**. Busca por nombre o ruta, marca los proyectos y pulsa **Quitar de la lista**. Usa **Deshacer última ocultación** para revertir el último cambio de este tipo. Para recuperar cualquier proyecto más adelante, abre **Ocultos**, márcalo y pulsa **Mostrar en la lista**. Con el acceso remoto activo, Desktop aplica la lista en modo de solo lectura. Para poder hacer cambios igualmente, ejecuta `/tidy-remote` en la terminal.

Selecciona hasta 5000 proyectos por operación. Si el catálogo local supera las 5000 entradas, actualízalo con `/manage-projects` en la terminal.

### Terminal

- `/manage-projects` — Elige un proyecto y confirma. Vuelve a abrir **Ctrl+O** después de cada comando para comprobar el resultado.
- `/restore-project` — El campo ya contiene la carpeta actual. Sustitúyela por la **ruta absoluta** del proyecto oculto, por ejemplo `/work/sandbox`. Para Global, usa `/`.
- `/undo-hide` — Recupera el proyecto que quitaste con el último `/manage-projects`.
- `/recover-tidy` — Tras pedir confirmación, restaura las preferencias dañadas desde su copia.
- `/tidy-remote` — Tras pedir confirmación, permite los cambios desde Desktop mientras el acceso remoto de OpenCode esté activado, o deja de permitirlos. El permiso dura una hora. Está desactivado de forma predeterminada y se guarda en `~/.opencode-tidy/settings.json`. Quien pueda abrir OpenCode a distancia también podrá ver y cambiar la lista de ocultos. La herramienta del agente sigue bloqueada.

### Limpiar muchos proyectos

En Desktop, abre **Gestionar proyectos** y usa **Mostrar** para acotar la lista: **Todos los proyectos**, **Sin usar desde hace más de un mes**, **Sin usar desde hace más de 3 meses**, **Sin usar desde hace más de 6 meses**, **Sin usar desde hace más de 12 meses** o **Carpeta no encontrada**. Después pulsa **Seleccionar todos los mostrados (N)** (nunca marca Global), revisa la selección y quítala de la lista como siempre. También puedes ocultar o mostrar un solo proyecto desde el menú del proyecto en una sesión: **Ocultar este proyecto** o **Mostrar este proyecto de nuevo**. Un aviso **Quitado de la lista** ofrece **Deshacer**. En la terminal, usa `/manage-projects`.

En el chat, pide “oculta todo lo que hay en /tmp” u “oculta los proyectos que no uso desde hace 3 meses”. El agente muestra cada proyecto que ocultaría y el total, además de los que omite (ya ocultos, o carpeta inexistente o ilegible), y espera a que digas que sí en un mensaje aparte. Global nunca se incluye. Para ello necesita la copia local de tu lista de proyectos (consulta **Preferencias y recuperación**). Si falta o es antigua, el agente te pide abrir Desktop o ejecutar `/manage-projects`.

### Eliminar sesiones (opcional)

Solo en la terminal y desactivado por defecto. En `/manage-projects`, selecciona un único proyecto local y elige **Eliminar también las sesiones de este proyecto de forma permanente**. Tidy cuenta todas las sesiones de esa carpeta exacta, incluidas las archivadas y las subsesiones, y vuelve a preguntar mostrando la carpeta y el total. Solo las elimina después de ocultar el proyecto. **Las sesiones eliminadas no se pueden recuperar**: deshacer solo devuelve la visibilidad. Los archivos del proyecto nunca se tocan.

Tidy no elimina nada si hay una sesión en ejecución o abierta, si alguna pertenece a otra carpeta o si no puede leer la lista completa. La opción no está disponible para Global, servidores remotos ni proyectos con worktrees.

## Chatear con el agente

El plugin da al agente de OpenCode la herramienta `tidy_visibility` y la skill `opencode-tidy`. Cualquier entrada de Tidy en `opencode.json(c)` las añade, incluida la entrada de Desktop del instalador local. Pídelo con tus propias palabras, por ejemplo:

- “¿Qué proyectos tengo ocultos?”
- “Oculta este proyecto” u “Oculta /work/sandbox”
- “Vuelve a mostrar sandbox” o “Recupera todos los proyectos ocultos”
- “¿Qué carpetas ocultas ya no existen?”
- “Guarda una copia de mis proyectos ocultos” o “Importa tidy-20261215-103000.json”
- “¿Qué proyectos no he usado últimamente?”
- “Oculta todo lo que hay en /tmp” u “Oculta los proyectos que no uso desde hace 3 meses”

Qué esperar:

- **Nombres:** con el plugin, el agente conoce el proyecto en el que chateas y la lista de ocultos. El agente también busca nombres exactos en la copia local. Si falta uno, indica la ruta absoluta. Si un nombre coincide con varios proyectos, los muestra todos y pregunta. Tidy nunca lee tus conversaciones para encontrar proyectos. Global solo se incluye si lo nombras.
- **Confirmación:** un solo proyecto cambia al momento. Para varios proyectos, carpetas que faltan o una importación, el agente muestra antes cada ruta y el total, y espera a que digas que sí en un mensaje aparte. Si dices que no, nada cambia. Si la lista cambia mientras tanto o pasan 10 minutos, tampoco cambia nada y el agente muestra una nueva vista previa. Después de tu sí, el plugin hace que OpenCode también pida permiso, salvo que lo tengas configurado para aprobar todo automáticamente.
- **Deshacer:** los cambios hechos en el chat no forman parte de **Deshacer última ocultación** ni de `/undo-hide`. Pide lo contrario: recuperar lo que se ocultó o volver a ocultarlo. El agente nunca elimina sesiones ni archivos; la eliminación opcional de sesiones solo existe en `/manage-projects`, con su propia confirmación.
- **En pantalla:** Desktop suele actualizarse en segundos y vuelve a comprobar la lista cada minuto. En la terminal, vuelve a abrir **Ctrl+O**. Ambos clientes necesitan el plugin activo en el mismo equipo.
- **Carpetas que faltan:** la comprobación clasifica las carpetas ocultas en presentes, inexistentes, inaccesibles e inciertas (una unidad desconectada o una carpeta compartida en red). Nunca quita entradas por su cuenta. Si lo pides, solo se recuperan las inexistentes, tras una vista previa.
- **Copias:** las copias se guardan en `~/.opencode-tidy/backups/` como `tidy-<fecha>-<hora>.json` y nunca se sobrescriben. Para usar una copia de otro equipo, ponla en esa carpeta con su nombre original y pide importarla. Una importación solo añade rutas y antes guarda tu lista actual como `tidy-snapshot-<fecha>-<hora>.json`. Las copias de Windows solo sirven en Windows; las de Linux o macOS, solo en esos sistemas.
- **Privacidad:** Los mensajes del chat y las rutas que muestra el agente llegan al proveedor del modelo. Tidy usa el servicio local de OpenCode y no envía datos a servidores propios.
- **Dónde funciona:** la herramienta solo funciona en el servicio en segundo plano de OpenCode mientras escuche únicamente en este equipo (lo predeterminado) o en el servidor propio de la terminal. Con acceso remoto (`opencode pair --remote`), otra dirección de escucha, un workspace o un servidor iniciado por SSH, se niega y no cambia nada; usa allí `/manage-projects`. Tidy no puede detectar redirecciones de puertos ni túneles creados fuera de OpenCode. A través de ellos, los cambios se aplican al equipo donde se ejecuta OpenCode, no al tuyo.

### Skill independiente

Sin el plugin, por ejemplo con una instalación solo para la terminal, puedes añadir solo la skill. Necesita Node.js 24 o posterior. Descarga [opencode-tidy-skill-0.7.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.7.0/opencode-tidy-skill-0.7.0.zip) y descomprímelo en `~/.config/opencode/skills/opencode-tidy/`, de modo que `SKILL.md` quede directamente en esa carpeta (Linux y macOS; después, Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.7.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.7.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Esta carpeta solo se ha comprobado en Linux; en macOS y Windows no está verificada. Si usas `XDG_CONFIG_HOME`, usa en su lugar `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`. OpenCode detecta la skill sin reiniciar. El agente ejecuta con Node.js el asistente `tidy.mjs` incluido mediante su herramienta de shell, así que OpenCode puede pedirte permiso antes de cada comando. El asistente cambia las preferencias del equipo donde se ejecuta y no cambia nada en una shell abierta por SSH. Si también tienes el plugin, esta copia sustituye a la skill del plugin y el agente sigue usando la herramienta del plugin. Para actualizar, borra la carpeta y vuelve a ejecutar los comandos de arriba con el ZIP más reciente. Para quitar la skill, borra la carpeta.

## Preferencias y recuperación

Los clientes locales de la misma cuenta comparten `~/.opencode-tidy/projects.json`. Tanto este archivo como `backups/` y `previews.json` contienen rutas en texto plano. Mantenlos en privado.

Para buscar por nombre y seleccionar en bloque, `~/.opencode-tidy/catalog.json` guarda la ruta, el nombre y el último uso de cada proyecto local, además de la fecha de la copia. Excluye Global, archivados, remotos y proyectos de workspace. Desktop lo actualiza al cargar los proyectos si la lista permite cambios; la terminal, al iniciarse y con `/manage-projects`. Puedes borrar este archivo privado; Tidy lo vuelve a crear.

Para restablecer la lista local, cierra ambos clientes, haz una copia del archivo y sustituye su contenido por `[]`.

Si el archivo se daña, Tidy conserva la última lista válida y te avisa. Usa **Restaurar preferencias de Tidy desde la copia** en **Gestionar proyectos** o `/recover-tidy`: restaura la última lista que guardó Tidy (`projects.json.bak`) y guarda el archivo dañado como `projects.json.damaged.<id>`. Ambos contienen también rutas. Si tras un cierre inesperado queda `projects.json.lock`, Tidy lo elimina al cabo de un minuto.

Para desinstalar una copia local, elimina su ruta de ambas configuraciones. Las preferencias y las copias se quedan en `~/.opencode-tidy/`, pero el filtro deja de aplicarse.

## Compatibilidad y límites

Pruebas con proyectos desechables en Linux: Desktop 2.7.0 (sin ventana, incluido el aviso de permisos) y terminal 2.7.0. El contrato 1.22 del plugin determina la versión mínima de Desktop. Windows y macOS: solo pruebas automáticas.

El filtrado de Inicio y del selector solo se comprobó en una versión de desarrollo con `Projects.SetOwner`. Siguen visibles Ajustes → Proyectos y el historial de sesiones de Inicio. En la terminal, el filtro se aplica a los proyectos; `/sessions` y los resultados de sesiones de **Ctrl+O** pueden seguir mostrando las conversaciones.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Actividad del proyecto

[Historial de cambios](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Colaboradores

[![Colaboradores](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)
