# OpenCode Tidy

[English](README.md) · Versión experimental 0.1.0 · [MIT](LICENSE)

Quita proyectos de las listas de OpenCode y conserva las carpetas, las sesiones y el historial. Las conversaciones siguen siendo accesibles.

![Gestor con un proyecto de ejemplo seleccionado](docs/screenshots/es.png)

*Formulario del plugin con datos de ejemplo. El aspecto depende del tema.*

## Instalación

Clona o descomprime el repositorio en una carpeta permanente. Incluye los archivos compilados; no hace falta instalar dependencias. Añade la ruta absoluta a `plugins` en cada cliente que utilices, conservando las demás entradas:

| Cliente | Archivo | Prueba manual en Windows |
| --- | --- | --- |
| Desktop | `~/.config/opencode/opencode.json` u `opencode.jsonc` | 2.5.1 |
| Terminal interactiva local | `~/.config/opencode/cli.json` | 2.4.2 y 2.5.1 |

```json
{
  "plugins": ["C:/tools/opencode-tidy"]
}
```

Sustituye la ruta de ejemplo por la tuya. Guarda el archivo y, si hace falta, usa `/reload`. El identificador interno es `gk-project-manager`. Si ya tenías una versión anterior, sustituye la ruta y abre Desktop primero para importar tus preferencias.

## Uso

- **Desktop:** en Ajustes → Gestionar proyectos, busca por nombre, ruta o servidor, marca los proyectos y pulsa **Quitar de la lista**. El filtro afecta a Inicio, el selector de nueva sesión, Ajustes → Proyectos y el propio gestor. Para recuperar un proyecto, usa **Añadir proyecto** y selecciona su carpeta original.
- **Terminal local:** `/manage-projects` retira un proyecto tras confirmarlo. `/restore-project` lo recupera mediante su ruta absoluta. Vuelve a abrir **Ctrl+O** para ver el cambio. Las sesiones siguen apareciendo en búsquedas. El filtro no afecta a comandos no interactivos ni a la API del servidor.
- Desktop usa el idioma de la interfaz. La terminal consulta `LC_ALL`, `LC_MESSAGES`, `LANG` y después la configuración regional del sistema. Incluye inglés por defecto, español, francés, alemán, italiano, portugués europeo y brasileño, chino simplificado, japonés y coreano.

## Preferencias y recuperación

Los clientes locales de la misma cuenta comparten rutas absolutas normalizadas en `~/.opencode-tidy/projects.json`, en texto plano. Desktop guarda además preferencias del plugin, incluidas las de servidores remotos. El archivo compartido tiene prioridad si ya existe. No lo publiques.

Si el selector no permite recuperar una carpeta local, usa `/restore-project` con la ruta original (`/` para Global). Para restablecer las listas locales, cierra ambos clientes, haz una copia del archivo y sustituye su contenido por `[]`. Si queda un `projects.json.lock` tras un cierre inesperado, aparta ese archivo solo con todos los clientes cerrados.

Para desinstalar, quita la ruta de ambas configuraciones. Las preferencias pueden quedar guardadas, pero los filtros dejan de aplicarse.

## Límites

Es un plugin no oficial. Desktop depende de la estructura de la interfaz e intercepta temporalmente la consulta de ubicación tras pulsar **Añadir proyecto**. Las actualizaciones, cancelaciones y consultas simultáneas pueden afectar a la recuperación. Comprueba el selector de carpetas en tu equipo.

En Inicio, si dos proyectos comparten nombre y uno debe seguir visible, pueden aparecer ambos. Los contadores dependen de la información disponible. La terminal filtra la lista en memoria que también pueden consultar otros plugins. Úsala solo con servidores locales.

Falta validar de extremo a extremo Linux, macOS, servidores remotos, varios servidores y worktrees. No todas las traducciones tienen revisión nativa. Las pruebas automáticas simulan los clientes.

[Contribuir](CONTRIBUTING.md) · [Cambios](CHANGELOG.md)
