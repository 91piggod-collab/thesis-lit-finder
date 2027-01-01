(function (root) {
  'use strict';

  var LitApp = (root.LitApp = root.LitApp || {});

  var KEYS = {
    papers: 'thesis_lit_v1_papers',
    folders: 'thesis_lit_v1_folders',
    history: 'thesis_lit_v1_history',
    settings: 'thesis_lit_v1_settings',
    customTerms: 'thesis_lit_v1_custom_terms'
  };

  var DEFAULT_FOLDERS = [
    { id: 'intro', name: '绪论/文献综述', builtin: true },
    { id: 'methods', name: '材料与方法', builtin: true },
    { id: 'discussion', name: '结果讨论', builtin: true },
    { id: 'to-read', name: '待精读', builtin: true }
  ];

  var DEFAULT_SETTINGS = {
    openalexApiKey: '',
    defaultDisciplineScope: 'all',
    defaultCitationFormat: 'gbt',
    autoTranslateTitles: true
  };

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  // ---------- Papers ----------
  function getPapers() {
    var list = readJSON(KEYS.papers, []);
    return Array.isArray(list) ? list : [];
  }

  function setPapers(list) {
    return writeJSON(KEYS.papers, list);
  }

  function isSaved(paperId) {
    var list = getPapers();
    return list.some(function (p) {
      return p.id === paperId;
    });
  }

  function savePaper(paper, folderId) {
    var list = getPapers();
    var idx = list.findIndex(function (p) {
      return p.id === paper.id;
    });
    if (idx !== -1) {
      return list[idx];
    }
    var record = Object.assign({}, paper, {
      folderId: folderId || 'to-read',
      status: 'unread',
      tags: [],
      note: '',
      savedAt: new Date().toISOString()
    });
    list.unshift(record);
    setPapers(list);
    return record;
  }

  function updatePaper(paperId, patch) {
    var list = getPapers();
    var idx = list.findIndex(function (p) {
      return p.id === paperId;
    });
    if (idx === -1) return null;
    list[idx] = Object.assign({}, list[idx], patch, {
      updatedAt: new Date().toISOString()
    });
    setPapers(list);
    return list[idx];
  }

  function removePaper(paperId) {
    var list = getPapers().filter(function (p) {
      return p.id !== paperId;
    });
    setPapers(list);
    return list;
  }

  // ---------- Folders ----------
  function getFolders() {
    var list = readJSON(KEYS.folders, null);
    if (!Array.isArray(list) || list.length === 0) {
      writeJSON(KEYS.folders, DEFAULT_FOLDERS.slice());
      return DEFAULT_FOLDERS.slice();
    }
    return list;
  }

  function addFolder(name) {
    var clean = String(name || '').trim();
    if (!clean) return null;
    var folders = getFolders();
    var id = 'f_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    var item = { id: id, name: clean, builtin: false };
    folders.push(item);
    writeJSON(KEYS.folders, folders);
    return item;
  }

  function renameFolder(id, newName) {
    var clean = String(newName || '').trim();
    if (!clean) return false;
    var folders = getFolders();
    var target = folders.find(function (f) {
      return f.id === id;
    });
    if (!target) return false;
    target.name = clean;
    writeJSON(KEYS.folders, folders);
    return true;
  }

  function deleteFolder(id) {
    var folders = getFolders();
    var target = folders.find(function (f) {
      return f.id === id;
    });
    if (!target || target.builtin) return false;
    var next = folders.filter(function (f) {
      return f.id !== id;
    });
    writeJSON(KEYS.folders, next);

    // 将该分组下文献迁移回「待精读」
    var papers = getPapers().map(function (p) {
      return p.folderId === id ? Object.assign({}, p, { folderId: 'to-read' }) : p;
    });
    setPapers(papers);
    return true;
  }

  // ---------- Search History ----------
  function getHistory() {
    var list = readJSON(KEYS.history, []);
    return Array.isArray(list) ? list : [];
  }

  function addHistory(query) {
    var clean = String(query || '').trim();
    if (!clean) return;
    var list = getHistory().filter(function (h) {
      return h.query !== clean;
    });
    list.unshift({ query: clean, ts: Date.now() });
    writeJSON(KEYS.history, list.slice(0, 15));
  }

  function clearHistory() {
    writeJSON(KEYS.history, []);
  }

  // ---------- Settings ----------
  function getSettings() {
    var saved = readJSON(KEYS.settings, {});
    return Object.assign({}, DEFAULT_SETTINGS, saved || {});
  }

  function saveSettings(patch) {
    var next = Object.assign({}, getSettings(), patch || {});
    writeJSON(KEYS.settings, next);
    return next;
  }

  // ---------- Custom Terms ----------
  function getCustomTerms() {
    var list = readJSON(KEYS.customTerms, []);
    return Array.isArray(list) ? list : [];
  }

  function addCustomTerm(zh, en) {
    var z = String(zh || '').trim();
    var e = String(en || '').trim();
    if (!z || !e) return null;
    var list = getCustomTerms().filter(function (item) {
      return item.zh !== z;
    });
    var entry = { zh: z, en: e };
    list.unshift(entry);
    writeJSON(KEYS.customTerms, list);
    return entry;
  }

  function removeCustomTerm(zh) {
    var list = getCustomTerms().filter(function (item) {
      return item.zh !== zh;
    });
    writeJSON(KEYS.customTerms, list);
    return list;
  }

  // ---------- Download Helpers ----------
  function downloadBlob(content, filename, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  function csvCell(val) {
    var str = String(val === null || val === undefined ? '' : val);
    return '"' + str.replace(/"/g, '""') + '"';
  }

  function getFolderNameMap() {
    var map = {};
    getFolders().forEach(function (f) {
      map[f.id] = f.name;
    });
    return map;
  }

  var STATUS_LABELS = {
    unread: '未读',
    reading: '在读',
    read: '已读',
    cited: '已引用'
  };

  function exportCSV(papers) {
    var folderMap = getFolderNameMap();
    var header = [
      '序号',
      '分组',
      '阅读状态',
      '标签',
      '标题',
      '作者',
      '期刊',
      '年份',
      '卷',
      '期',
      '页码',
      'DOI',
      '被引次数',
      '来源',
      '是否OA',
      'GB/T 7714引用',
      '阅读笔记',
      '链接'
    ];
    var rows = [header.map(csvCell).join(',')];

    papers.forEach(function (p, i) {
      var ref = LitApp.Citation ? LitApp.Citation.formatGBT7714(p, i + 1) : '';
      var row = [
        i + 1,
        folderMap[p.folderId] || '未分组',
        STATUS_LABELS[p.status] || '未读',
        Array.isArray(p.tags) ? p.tags.join('; ') : '',
        p.title || '',
        Array.isArray(p.authors) ? p.authors.join('; ') : '',
        p.journal || '',
        p.year || '',
        p.volume || '',
        p.issue || '',
        p.pages || '',
        p.doi || '',
        p.citedBy !== null && p.citedBy !== undefined ? p.citedBy : '',
        (p.sources || [p.source]).join('/'),
        p.isOA ? '是' : '否',
        ref,
        p.note || '',
        p.url || ''
      ];
      rows.push(row.map(csvCell).join(','));
    });

    // UTF-8 BOM 确保 Windows Excel / WPS 打开中文不乱码
    var csvContent = '\uFEFF' + rows.join('\r\n');
    downloadBlob(csvContent, '毕业论文参考文献清单.csv', 'text/csv;charset=utf-8');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function exportWordDoc(papers, format) {
    var fmt = format || 'gbt';
    var dateStr = new Date().toLocaleDateString('zh-CN');
    var itemsHtml = papers
      .map(function (p, i) {
        var text = LitApp.Citation ? LitApp.Citation.formatByType(p, fmt, i + 1) : p.title;
        var noteHtml = p.note
          ? '<p class="note">笔记：' + escapeHtml(p.note) + '</p>'
          : '';
        return '<p class="ref">' + escapeHtml(text) + '</p>' + noteHtml;
      })
      .join('\n');

    // 黑白便于打印的 Word 兼容 HTML（宋体 + Times New Roman）
    var html =
      '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
      'xmlns:w="urn:schemas-microsoft-com:office:word" ' +
      'xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="utf-8"><title>参考文献</title>' +
      '<style>' +
      'body{font-family:"Times New Roman","SimSun","宋体",serif;font-size:10.5pt;line-height:1.5;color:#000;margin:2.5cm 2.5cm;}' +
      'h1{font-size:15pt;font-weight:bold;text-align:center;margin:0 0 6pt;color:#000;}' +
      '.meta{font-size:9pt;text-align:center;color:#333;margin:0 0 14pt;border-bottom:1pt solid #000;padding-bottom:6pt;}' +
      '.ref{margin:0 0 6pt;text-indent:-2em;padding-left:2em;text-align:justify;}' +
      '.note{margin:0 0 8pt;padding-left:2em;font-size:9.5pt;color:#222;}' +
      '</style></head><body>' +
      '<h1>参考文献</h1>' +
      '<p class="meta">共 ' +
      papers.length +
      ' 篇 · 格式：' +
      (fmt === 'apa' ? 'APA 7th' : fmt === 'bibtex' ? 'BibTeX' : fmt === 'ris' ? 'RIS' : 'GB/T 7714-2015') +
      ' · 导出日期：' +
      dateStr +
      '</p>' +
      itemsHtml +
      '</body></html>';

    downloadBlob('\uFEFF' + html, '毕业论文参考文献.doc', 'application/msword;charset=utf-8');
  }

  function exportText(content, filename, mime) {
    downloadBlob(content, filename, mime || 'text/plain;charset=utf-8');
  }

  function buildBackupJSON() {
    return JSON.stringify(
      {
        app: 'thesis-lit-finder',
        version: 1,
        exportedAt: new Date().toISOString(),
        folders: getFolders(),
        papers: getPapers(),
        customTerms: getCustomTerms(),
        settings: getSettings()
      },
      null,
      2
    );
  }

  function importBackupJSON(jsonText) {
    var data;
    try {
      data = JSON.parse(jsonText);
    } catch (e) {
      throw new Error('JSON 文件格式不正确');
    }
    if (!data || typeof data !== 'object' || !Array.isArray(data.papers)) {
      throw new Error('备份文件缺少 papers 字段，请确认是从本工具导出的 JSON');
    }

    // 合并分组
    var existingFolders = getFolders();
    var folderIds = new Set(
      existingFolders.map(function (f) {
        return f.id;
      })
    );
    if (Array.isArray(data.folders)) {
      data.folders.forEach(function (f) {
        if (f && f.id && f.name && !folderIds.has(f.id)) {
          existingFolders.push({ id: String(f.id), name: String(f.name), builtin: Boolean(f.builtin) });
          folderIds.add(f.id);
        }
      });
      writeJSON(KEYS.folders, existingFolders);
    }

    // 合并文献（按 id 去重，保留新导入中已存在的笔记补充）
    var existingPapers = getPapers();
    var paperMap = new Map();
    existingPapers.forEach(function (p) {
      paperMap.set(p.id, p);
    });
    var addedCount = 0;
    data.papers.forEach(function (p) {
      if (!p || !p.id || !p.title) return;
      if (!paperMap.has(p.id)) {
        paperMap.set(p.id, p);
        addedCount++;
      }
    });
    setPapers(Array.from(paperMap.values()));

    // 合并自定义词条
    var addedTerms = 0;
    if (Array.isArray(data.customTerms)) {
      var curTerms = getCustomTerms();
      var zhSet = new Set(
        curTerms.map(function (t) {
          return t.zh;
        })
      );
      data.customTerms.forEach(function (t) {
        if (t && t.zh && t.en && !zhSet.has(t.zh)) {
          curTerms.push({ zh: String(t.zh), en: String(t.en) });
          zhSet.add(t.zh);
          addedTerms++;
        }
      });
      writeJSON(KEYS.customTerms, curTerms);
    }

    return { addedPapers: addedCount, addedTerms: addedTerms, totalPapers: paperMap.size };
  }

  LitApp.Storage = {
    STATUS_LABELS: STATUS_LABELS,
    getPapers: getPapers,
    isSaved: isSaved,
    savePaper: savePaper,
    updatePaper: updatePaper,
    removePaper: removePaper,
    getFolders: getFolders,
    addFolder: addFolder,
    renameFolder: renameFolder,
    deleteFolder: deleteFolder,
    getHistory: getHistory,
    addHistory: addHistory,
    clearHistory: clearHistory,
    getSettings: getSettings,
    saveSettings: saveSettings,
    getCustomTerms: getCustomTerms,
    addCustomTerm: addCustomTerm,
    removeCustomTerm: removeCustomTerm,
    exportCSV: exportCSV,
    exportWordDoc: exportWordDoc,
    exportText: exportText,
    buildBackupJSON: buildBackupJSON,
    importBackupJSON: importBackupJSON
  };
})(window);
