"use strict"

const en = {
  filterError: "Cannot filter this project list. Tidy is disabled.",
  locked: "Close other clients and retry. If projects.json.lock persists, check for active writers before removing it.",
  damaged: "Tidy preferences are damaged. Use Manage projects or /recover-tidy to restore the previous backup and keep the damaged file.",
  recover: "Restore Tidy preferences from backup", recovered: "Tidy preferences restored.",
  recoveryError: "Recovery failed. Check projects.json and its .bak backup.",
  undo: "Undo last hide", undone: "Last hide undone. The project is visible again.", nothingToUndo: "Nothing to undo.",
  title: "Manage projects", search: "Search by name, path or server", clear: "Clear selection",
  remove: "Remove from list", restore: "Restore project by path", archived: "Archived",
  loading: "Loading projects…", empty: "No projects to show.", noMatch: "No matches",
  error: "Could not load projects.", saveError: "Could not save your changes. Try again.",
  hint: "Removing a project keeps its files and conversations. Use Add project to select the folder again.",
  restored: "Project restored", removed: "Project removed from list", path: "Absolute folder path",
  unknown: "No removed project matches this path.", global: "Global",
}

const es = {
  filterError: "No se puede filtrar esta lista de proyectos. Tidy está desactivado.",
  locked: "Cierra los demás clientes y reintenta. Si persiste projects.json.lock, comprueba que nadie esté escribiendo antes de quitarlo.",
  damaged: "Preferencias de Tidy dañadas. Usa Gestionar proyectos o /recover-tidy para restaurar la copia anterior y conservar el archivo dañado.",
  recover: "Restaurar preferencias de Tidy desde la copia", recovered: "Preferencias de Tidy restauradas.",
  recoveryError: "Error de recuperación. Revisa projects.json y su copia .bak.",
  undo: "Deshacer última ocultación", undone: "Ocultación deshecha. El proyecto vuelve a estar visible.", nothingToUndo: "No hay nada que deshacer.",
  title: "Gestionar proyectos", search: "Buscar por nombre, ruta o servidor", clear: "Limpiar selección",
  remove: "Quitar de la lista", restore: "Recuperar proyecto por ruta", archived: "Archivado",
  loading: "Cargando proyectos…", empty: "No hay proyectos que mostrar.", noMatch: "Sin coincidencias",
  error: "No se pudieron cargar los proyectos.", saveError: "No se pudieron guardar los cambios. Inténtalo de nuevo.",
  hint: "Quitar un proyecto conserva sus archivos y conversaciones. Para recuperarlo, selecciona la carpeta con «Añadir proyecto».",
  restored: "Proyecto recuperado", removed: "Proyecto retirado de la lista", path: "Ruta absoluta de la carpeta",
  unknown: "No hay ningún proyecto retirado con esa ruta.", global: "Global",
}

const fr = {
  filterError: "Impossible de filtrer cette liste de projets. Tidy est désactivé.",
  locked: "Fermez les autres clients et réessayez. Si projects.json.lock persiste, vérifiez qu’aucune écriture n’est en cours avant de le supprimer.",
  damaged: "Préférences Tidy endommagées. Utilisez Gérer les projets ou /recover-tidy pour restaurer la sauvegarde précédente et conserver le fichier endommagé.",
  recover: "Restaurer les préférences Tidy depuis la sauvegarde", recovered: "Préférences Tidy restaurées.",
  recoveryError: "Échec de la restauration. Vérifiez projects.json et sa sauvegarde .bak.",
  undo: "Annuler le dernier masquage", undone: "Masquage annulé. Le projet est de nouveau visible.", nothingToUndo: "Rien à annuler.",
  title: "Gérer les projets", search: "Rechercher par nom, chemin ou serveur", clear: "Effacer la sélection",
  remove: "Retirer de la liste", restore: "Rétablir un projet par son chemin", archived: "Archivé",
  loading: "Chargement des projets…", empty: "Aucun projet à afficher.", noMatch: "Aucun résultat",
  error: "Impossible de charger les projets.", saveError: "Échec de l’enregistrement. Réessayez.",
  hint: "Les fichiers et les conversations sont conservés. Pour rétablir un projet, choisissez son dossier avec « Ajouter un projet ».",
  restored: "Projet rétabli", removed: "Projet retiré de la liste", path: "Chemin absolu du dossier",
  unknown: "Aucun projet retiré ne correspond à ce chemin.", global: "Global",
}

const de = {
  filterError: "Diese Projektliste lässt sich nicht filtern. Tidy ist deaktiviert.",
  locked: "Andere Clients schließen und erneut versuchen. Falls projects.json.lock bleibt, vor dem Entfernen prüfen, ob noch geschrieben wird.",
  damaged: "Tidy-Einstellungen beschädigt. Über Projekte verwalten oder /recover-tidy die vorherige Sicherung wiederherstellen und die beschädigte Datei behalten.",
  recover: "Tidy-Einstellungen aus Sicherung wiederherstellen", recovered: "Tidy-Einstellungen wiederhergestellt.",
  recoveryError: "Wiederherstellung fehlgeschlagen. projects.json und die .bak-Sicherung prüfen.",
  undo: "Letztes Ausblenden rückgängig machen", undone: "Ausblenden rückgängig gemacht. Das Projekt ist wieder sichtbar.", nothingToUndo: "Nichts rückgängig zu machen.",
  title: "Projekte verwalten", search: "Nach Name, Pfad oder Server suchen", clear: "Auswahl aufheben",
  remove: "Aus Liste entfernen", restore: "Projekt über Pfad wiederherstellen", archived: "Archiviert",
  loading: "Projekte werden geladen…", empty: "Keine Projekte vorhanden.", noMatch: "Keine Treffer",
  error: "Projekte konnten nicht geladen werden.", saveError: "Speichern fehlgeschlagen. Bitte erneut versuchen.",
  hint: "Dateien und Chats bleiben erhalten. Wähle den Ordner über „Projekt hinzufügen“ erneut aus, um das Projekt wiederherzustellen.",
  restored: "Projekt wiederhergestellt", removed: "Projekt aus der Liste entfernt", path: "Absoluter Ordnerpfad",
  unknown: "Kein entferntes Projekt entspricht diesem Pfad.", global: "Global",
}

const it = {
  filterError: "Impossibile filtrare questo elenco di progetti. Tidy è disattivato.",
  locked: "Chiudi gli altri client e riprova. Se projects.json.lock persiste, verifica che non ci siano scritture in corso prima di rimuoverlo.",
  damaged: "Preferenze di Tidy danneggiate. Usa Gestisci progetti o /recover-tidy per ripristinare il backup precedente e conservare il file danneggiato.",
  recover: "Ripristina le preferenze di Tidy dal backup", recovered: "Preferenze di Tidy ripristinate.",
  recoveryError: "Ripristino non riuscito. Controlla projects.json e il backup .bak.",
  undo: "Annulla l’ultimo occultamento", undone: "Occultamento annullato. Il progetto è di nuovo visibile.", nothingToUndo: "Niente da annullare.",
  title: "Gestisci progetti", search: "Cerca per nome, percorso o server", clear: "Annulla selezione",
  remove: "Rimuovi dall’elenco", restore: "Ripristina progetto dal percorso", archived: "Archiviato",
  loading: "Caricamento progetti…", empty: "Nessun progetto da mostrare.", noMatch: "Nessun risultato",
  error: "Impossibile caricare i progetti.", saveError: "Impossibile salvare le modifiche. Riprova.",
  hint: "I file e le conversazioni vengono conservati. Per ripristinare il progetto, scegli di nuovo la cartella con «Aggiungi progetto».",
  restored: "Progetto ripristinato", removed: "Progetto rimosso dall’elenco", path: "Percorso assoluto della cartella",
  unknown: "Nessun progetto rimosso corrisponde al percorso.", global: "Globale",
}

const pt = {
  filterError: "Não é possível filtrar esta lista de projetos. O Tidy está desativado.",
  locked: "Feche os outros clientes e tente novamente. Se projects.json.lock persistir, verifique se há escritas em curso antes de o remover.",
  damaged: "Preferências do Tidy danificadas. Use Gerir projetos ou /recover-tidy para restaurar a cópia anterior e manter o ficheiro danificado.",
  recover: "Restaurar preferências do Tidy a partir da cópia", recovered: "Preferências do Tidy restauradas.",
  recoveryError: "Falha na recuperação. Verifique projects.json e a cópia .bak.",
  undo: "Desfazer a última ocultação", undone: "Ocultação desfeita. O projeto voltou a estar visível.", nothingToUndo: "Não há nada para desfazer.",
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
  locked: "Feche os outros clientes e tente novamente. Se projects.json.lock persistir, verifique se há gravações em andamento antes de removê-lo.",
  damaged: "Preferências do Tidy danificadas. Use Gerenciar projetos ou /recover-tidy para restaurar o backup anterior e manter o arquivo danificado.",
  recover: "Restaurar preferências do Tidy a partir do backup",
  loading: "Carregando projetos…", empty: "Não há projetos para exibir.", noMatch: "Nenhum resultado",
  saveError: "Não foi possível salvar as alterações. Tente novamente.",
  hint: "Os arquivos e as conversas são mantidos. Para restaurar o projeto, selecione a pasta em “Adicionar projeto”.",
}

const zh = {
  filterError: "无法筛选此项目列表。Tidy 已停用。",
  locked: "请关闭其他客户端后重试。若 projects.json.lock 仍存在，移除前请确认没有程序正在写入。",
  damaged: "Tidy 偏好设置已损坏。请使用“管理项目”或 /recover-tidy 恢复上次备份并保留损坏的文件。",
  recover: "从备份恢复 Tidy 偏好设置", recovered: "已恢复 Tidy 偏好设置。",
  recoveryError: "恢复失败。请检查 projects.json 及其 .bak 备份。",
  undo: "撤销上次隐藏", undone: "已撤销隐藏，项目重新可见。", nothingToUndo: "没有可撤销的操作。",
  title: "管理项目", search: "按名称、路径或服务器搜索", clear: "清除选择",
  remove: "从列表中移除", restore: "按路径恢复项目", archived: "已归档",
  loading: "正在加载项目…", empty: "暂无项目。", noMatch: "未找到匹配项",
  error: "无法加载项目。", saveError: "无法保存更改，请重试。",
  hint: "移除项目后仍会保留文件和对话。要恢复项目，请通过“添加项目”重新选择文件夹。",
  restored: "已恢复项目", removed: "已从列表中移除项目", path: "文件夹的绝对路径",
  unknown: "找不到与该路径匹配的已移除项目。", global: "全局",
}

const ja = {
  filterError: "このプロジェクト一覧は絞り込めません。Tidy は無効です。",
  locked: "他のクライアントを閉じて再試行してください。projects.json.lock が残る場合、削除前に書き込み中でないことを確認してください。",
  damaged: "Tidy の設定が破損しています。「プロジェクトを管理」または /recover-tidy で破損ファイルを保持し、前回のバックアップを復元できます。",
  recover: "バックアップから Tidy の設定を復元", recovered: "Tidy の設定を復元しました。",
  recoveryError: "復元できません。projects.json と .bak バックアップを確認してください。",
  undo: "直前の非表示を取り消す", undone: "非表示を取り消しました。プロジェクトが再び表示されます。", nothingToUndo: "取り消す操作はありません。",
  title: "プロジェクトの管理", search: "名前、パス、サーバーで検索", clear: "選択を解除",
  remove: "一覧から削除", restore: "パスでプロジェクトを復元", archived: "アーカイブ済み",
  loading: "プロジェクトを読み込み中…", empty: "表示するプロジェクトはありません。", noMatch: "該当なし",
  error: "プロジェクトを読み込めませんでした。", saveError: "保存できませんでした。もう一度お試しください。",
  hint: "ファイルと会話は保持されます。復元するには「プロジェクトを追加」でフォルダーを選び直してください。",
  restored: "プロジェクトを復元しました", removed: "一覧から削除しました", path: "フォルダーの絶対パス",
  unknown: "指定したパスに一致する削除済みの項目がありません。", global: "グローバル",
}

const ko = {
  filterError: "이 프로젝트 목록을 필터링할 수 없어 Tidy를 비활성화했습니다.",
  locked: "다른 클라이언트를 닫고 다시 시도하세요. projects.json.lock이 남아 있다면 쓰기 작업이 없는지 확인한 후 삭제하세요.",
  damaged: "Tidy 설정이 손상되었습니다. 프로젝트 관리 또는 /recover-tidy로 손상된 파일을 보존하고 이전 백업을 복원하세요.",
  recover: "백업에서 Tidy 설정 복원", recovered: "Tidy 설정을 복원했습니다.",
  recoveryError: "복원 실패. projects.json과 .bak 백업을 확인하세요.",
  undo: "마지막 숨기기 실행 취소", undone: "숨기기를 취소했습니다. 프로젝트가 다시 표시됩니다.", nothingToUndo: "실행 취소할 작업이 없습니다.",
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
