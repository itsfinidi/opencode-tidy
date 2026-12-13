"use strict"

const en = {
  title: "Manage projects", search: "Search by name, path or server", clear: "Clear selection",
  remove: "Remove from list", restore: "Restore project by path", archived: "Archived",
  loading: "Loading projects…", empty: "No projects to show.", noMatch: "No matches",
  error: "Could not load projects.", saveError: "Could not save your changes. Try again.",
  hint: "Removing a project keeps its files and conversations. Use Add project to select the folder again.",
  restored: "Project restored", removed: "Project removed from list", path: "Absolute folder path",
  unknown: "No removed project matches this path.", global: "Global",
}

const es = {
  title: "Gestionar proyectos", search: "Buscar por nombre, ruta o servidor", clear: "Limpiar selección",
  remove: "Quitar de la lista", restore: "Recuperar proyecto por ruta", archived: "Archivado",
  loading: "Cargando proyectos…", empty: "No hay proyectos que mostrar.", noMatch: "Sin coincidencias",
  error: "No se pudieron cargar los proyectos.", saveError: "No se pudieron guardar los cambios. Inténtalo de nuevo.",
  hint: "Quitar un proyecto conserva sus archivos y conversaciones. Para recuperarlo, selecciona la carpeta con «Añadir proyecto».",
  restored: "Proyecto recuperado", removed: "Proyecto retirado de la lista", path: "Ruta absoluta de la carpeta",
  unknown: "No hay ningún proyecto retirado con esa ruta.", global: "Global",
}

const fr = {
  title: "Gérer les projets", search: "Rechercher par nom, chemin ou serveur", clear: "Effacer la sélection",
  remove: "Retirer de la liste", restore: "Rétablir un projet par son chemin", archived: "Archivé",
  loading: "Chargement des projets…", empty: "Aucun projet à afficher.", noMatch: "Aucun résultat",
  error: "Impossible de charger les projets.", saveError: "Échec de l’enregistrement. Réessayez.",
  hint: "Les fichiers et les conversations sont conservés. Pour rétablir un projet, choisissez son dossier avec « Ajouter un projet ».",
  restored: "Projet rétabli", removed: "Projet retiré de la liste", path: "Chemin absolu du dossier",
  unknown: "Aucun projet retiré ne correspond à ce chemin.", global: "Global",
}

const de = {
  title: "Projekte verwalten", search: "Nach Name, Pfad oder Server suchen", clear: "Auswahl aufheben",
  remove: "Aus Liste entfernen", restore: "Projekt über Pfad wiederherstellen", archived: "Archiviert",
  loading: "Projekte werden geladen…", empty: "Keine Projekte vorhanden.", noMatch: "Keine Treffer",
  error: "Projekte konnten nicht geladen werden.", saveError: "Speichern fehlgeschlagen. Bitte erneut versuchen.",
  hint: "Dateien und Chats bleiben erhalten. Wähle den Ordner über „Projekt hinzufügen“ erneut aus, um das Projekt wiederherzustellen.",
  restored: "Projekt wiederhergestellt", removed: "Projekt aus der Liste entfernt", path: "Absoluter Ordnerpfad",
  unknown: "Kein entferntes Projekt entspricht diesem Pfad.", global: "Global",
}

const it = {
  title: "Gestisci progetti", search: "Cerca per nome, percorso o server", clear: "Annulla selezione",
  remove: "Rimuovi dall’elenco", restore: "Ripristina progetto dal percorso", archived: "Archiviato",
  loading: "Caricamento progetti…", empty: "Nessun progetto da mostrare.", noMatch: "Nessun risultato",
  error: "Impossibile caricare i progetti.", saveError: "Impossibile salvare le modifiche. Riprova.",
  hint: "I file e le conversazioni vengono conservati. Per ripristinare il progetto, scegli di nuovo la cartella con «Aggiungi progetto».",
  restored: "Progetto ripristinato", removed: "Progetto rimosso dall’elenco", path: "Percorso assoluto della cartella",
  unknown: "Nessun progetto rimosso corrisponde al percorso.", global: "Globale",
}

const pt = {
  title: "Gerir projetos", search: "Pesquisar por nome, caminho ou servidor", clear: "Limpar seleção",
  remove: "Remover da lista", restore: "Restaurar projeto pelo caminho", archived: "Arquivado",
  loading: "A carregar projetos…", empty: "Não há projetos a apresentar.", noMatch: "Sem resultados",
  error: "Não foi possível carregar os projetos.", saveError: "Não foi possível guardar as alterações. Tente de novo.",
  hint: "Os ficheiros e as conversas são mantidos. Para restaurar o projeto, selecione a pasta em «Adicionar projeto».",
  restored: "Projeto restaurado", removed: "Projeto removido da lista", path: "Caminho absoluto da pasta",
  unknown: "Nenhum projeto removido corresponde a este caminho.", global: "Global",
}

const br = {
  ...pt, title: "Gerenciar projetos", search: "Buscar por nome, caminho ou servidor",
  loading: "Carregando projetos…", empty: "Não há projetos para exibir.", noMatch: "Nenhum resultado",
  saveError: "Não foi possível salvar as alterações. Tente novamente.",
  hint: "Os arquivos e as conversas são mantidos. Para restaurar o projeto, selecione a pasta em “Adicionar projeto”.",
}

const zh = {
  title: "管理项目", search: "按名称、路径或服务器搜索", clear: "清除选择",
  remove: "从列表中移除", restore: "按路径恢复项目", archived: "已归档",
  loading: "正在加载项目…", empty: "暂无项目。", noMatch: "未找到匹配项",
  error: "无法加载项目。", saveError: "无法保存更改，请重试。",
  hint: "移除项目后仍会保留文件和对话。要恢复项目，请通过“添加项目”重新选择文件夹。",
  restored: "已恢复项目", removed: "已从列表中移除项目", path: "文件夹的绝对路径",
  unknown: "找不到与该路径匹配的已移除项目。", global: "全局",
}

const ja = {
  title: "プロジェクトの管理", search: "名前、パス、サーバーで検索", clear: "選択を解除",
  remove: "一覧から削除", restore: "パスでプロジェクトを復元", archived: "アーカイブ済み",
  loading: "プロジェクトを読み込み中…", empty: "表示するプロジェクトはありません。", noMatch: "該当なし",
  error: "プロジェクトを読み込めませんでした。", saveError: "保存できませんでした。もう一度お試しください。",
  hint: "ファイルと会話は保持されます。復元するには「プロジェクトを追加」でフォルダーを選び直してください。",
  restored: "プロジェクトを復元しました", removed: "一覧から削除しました", path: "フォルダーの絶対パス",
  unknown: "指定したパスに一致する削除済みの項目がありません。", global: "グローバル",
}

const ko = {
  title: "프로젝트 관리", search: "이름, 경로 또는 서버로 검색", clear: "선택 해제",
  remove: "목록에서 제거", restore: "경로로 프로젝트 복원", archived: "보관됨",
  loading: "프로젝트 불러오는 중…", empty: "표시할 프로젝트가 없습니다.", noMatch: "검색 결과 없음",
  error: "프로젝트를 불러올 수 없습니다.", saveError: "저장하지 못했습니다. 다시 시도하세요.",
  hint: "파일과 대화는 유지됩니다. 복원하려면 ‘프로젝트 추가’에서 폴더를 다시 선택하세요.",
  restored: "프로젝트가 복원되었습니다", removed: "목록에서 프로젝트를 제거했습니다", path: "폴더의 절대 경로",
  unknown: "이 경로에 해당하는 제거된 프로젝트가 없습니다.", global: "전역",
}

const messages = { en, es, fr, de, it, pt, "pt-BR": br, zh, ja, ko }
function language(locale) {
  const tag = String(locale || "en").split(/[.@]/)[0].replaceAll("_", "-").toLowerCase()
  if (tag === "pt-br") return "pt-BR"
  const base = tag.split("-")[0]
  return Object.hasOwn(messages, base) ? base : "en"
}
module.exports = { messages, language }
