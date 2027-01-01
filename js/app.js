(function (root) {
  'use strict';

  var LitApp = (root.LitApp = root.LitApp || {});
  var Glossary = LitApp.Glossary;
  var ExternalLinks = LitApp.ExternalLinks;
  var Citation = LitApp.Citation;
  var APIs = LitApp.APIs;
  var Storage = LitApp.Storage;

  var state = {
    view: 'search',
    rawQuery: '',
    enQuery: '',
    booleanEn: '',
    matchedPairs: [],
    hasChinese: false,
    searchMode: 'bilingual', // bilingual | raw | en
    page: 1,
    hasMore: false,
    loading: false,
    results: [],
    sourceStats: null,
    searchAbort: null,
    analyzeAbort: null,
    expandedAbstracts: new Set(),
    translatedAbstracts: new Map(), // paperId -> zh text
    translatingIds: new Set(),
    translatedTitles: new Map(), // paperId -> zh title
    translatedGists: new Map(), // paperId -> zh gist
    translatingGistIds: new Set(),
    trAbort: null,
    autoTranslateTitles: true,

    // 文献库视图状态
    libFolder: 'all',
    libStatus: 'all',
    libQuery: '',

    // 引用弹窗状态
    modalPaper: null,
    modalFormat: 'gbt'
  };

  var el = {};

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, isError) {
    var container = el.toastContainer;
    if (!container) return;
    var node = document.createElement('div');
    node.className = 'toast' + (isError ? ' error' : '');
    node.textContent = msg;
    container.appendChild(node);
    requestAnimationFrame(function () {
      node.classList.add('show');
    });
    setTimeout(function () {
      node.classList.remove('show');
      setTimeout(function () {
        if (node.parentNode) node.parentNode.removeChild(node);
      }, 220);
    }, 2400);
  }

  async function copyText(text, successMsg) {
    var value = String(text || '');
    if (!value) {
      showToast('没有可复制的内容', true);
      return;
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        throw new Error('fallback');
      }
      showToast(successMsg || '已复制到剪贴板');
    } catch (e) {
      var ta = document.createElement('textarea');
      ta.value = value;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(successMsg || '已复制到剪贴板');
      } catch (err) {
        showToast('复制失败，请手动选中复制', true);
      }
      document.body.removeChild(ta);
    }
  }

  function cacheElements() {
    el.brandHome = $('brandHome');
    el.tabSearch = $('tabSearch');
    el.tabLibrary = $('tabLibrary');
    el.libraryCountBadge = $('libraryCountBadge');
    el.openSettingsBtn = $('openSettingsBtn');
    el.viewSearch = $('viewSearch');
    el.viewLibrary = $('viewLibrary');

    el.searchForm = $('searchForm');
    el.searchInput = $('searchInput');
    el.clearSearchBtn = $('clearSearchBtn');
    el.searchSubmitBtn = $('searchSubmitBtn');
    el.historyPopover = $('historyPopover');
    el.historyList = $('historyList');
    el.clearHistoryBtn = $('clearHistoryBtn');
    el.demoChips = $('demoChips');

    el.bilingualBar = $('bilingualBar');
    el.bilingualStatus = $('bilingualStatus');
    el.searchModeGroup = $('searchModeGroup');
    el.matchedTermsRow = $('matchedTermsRow');
    el.enQueryInput = $('enQueryInput');
    el.rerunWithEnBtn = $('rerunWithEnBtn');
    el.copyEnQueryBtn = $('copyEnQueryBtn');
    el.qualifierChips = $('qualifierChips');
    el.externalLinksList = $('externalLinksList');

    el.srcOpenAlex = $('srcOpenAlex');
    el.srcPubMed = $('srcPubMed');
    el.srcCrossref = $('srcCrossref');
    el.statOpenAlex = $('statOpenAlex');
    el.statPubMed = $('statPubMed');
    el.statCrossref = $('statCrossref');
    el.disciplineScope = $('disciplineScope');
    el.journalFilter = $('journalFilter');
    el.yearFilter = $('yearFilter');
    el.customYearRange = $('customYearRange');
    el.yearFromInput = $('yearFromInput');
    el.yearToInput = $('yearToInput');
    el.langFilter = $('langFilter');
    el.autoTranslateTitles = $('autoTranslateTitles');
    el.oaOnly = $('oaOnly');
    el.sortSelect = $('sortSelect');

    el.searchMetaBar = $('searchMetaBar');
    el.searchSummary = $('searchSummary');
    el.sourceWarnings = $('sourceWarnings');
    el.resultsContainer = $('resultsContainer');
    el.loadMoreWrap = $('loadMoreWrap');
    el.loadMoreBtn = $('loadMoreBtn');

    el.folderList = $('folderList');
    el.addFolderBtn = $('addFolderBtn');
    el.statusFilterList = $('statusFilterList');
    el.libSearchInput = $('libSearchInput');
    el.copyBatchGbtBtn = $('copyBatchGbtBtn');
    el.exportCsvBtn = $('exportCsvBtn');
    el.exportWordBtn = $('exportWordBtn');
    el.exportRisBtn = $('exportRisBtn');
    el.exportJsonBtn = $('exportJsonBtn');
    el.importJsonBtn = $('importJsonBtn');
    el.importJsonFile = $('importJsonFile');
    el.libraryListMeta = $('libraryListMeta');
    el.libraryResults = $('libraryResults');

    el.citationModal = $('citationModal');
    el.citationPaperTitle = $('citationPaperTitle');
    el.citationFormatTabs = $('citationFormatTabs');
    el.citationPreview = $('citationPreview');
    el.copyCitationModalBtn = $('copyCitationModalBtn');
    el.downloadSingleRefBtn = $('downloadSingleRefBtn');

    el.settingsModal = $('settingsModal');
    el.settingsTabs = $('settingsTabs');
    el.openAlexKeyInput = $('openAlexKeyInput');
    el.defaultDisciplineSelect = $('defaultDisciplineSelect');
    el.defaultCitationSelect = $('defaultCitationSelect');
    el.saveSettingsBtn = $('saveSettingsBtn');
    el.customTermForm = $('customTermForm');
    el.customZhInput = $('customZhInput');
    el.customEnInput = $('customEnInput');
    el.customTermList = $('customTermList');

    el.toastContainer = $('toastContainer');
  }

  function updateLibraryBadge() {
    el.libraryCountBadge.textContent = String(Storage.getPapers().length);
  }

  function switchView(view) {
    state.view = view;
    var isSearch = view === 'search';
    el.viewSearch.classList.toggle('active', isSearch);
    el.viewLibrary.classList.toggle('active', !isSearch);
    el.tabSearch.classList.toggle('active', isSearch);
    el.tabLibrary.classList.toggle('active', !isSearch);
    if (!isSearch) {
      renderLibrary();
    } else {
      // 同步收藏按钮状态
      renderResults();
    }
  }

  function getYearBounds() {
    var val = el.yearFilter.value;
    var currentYear = new Date().getFullYear();
    if (val === '3') return { from: currentYear - 2, to: currentYear };
    if (val === '5') return { from: currentYear - 4, to: currentYear };
    if (val === '10') return { from: currentYear - 9, to: currentYear };
    if (val === 'custom') {
      var f = parseInt(el.yearFromInput.value, 10);
      var t = parseInt(el.yearToInput.value, 10);
      return {
        from: !isNaN(f) ? f : null,
        to: !isNaN(t) ? t : null
      };
    }
    return { from: null, to: null };
  }

  function renderExternalLinks() {
    var zh = (el.searchInput.value || state.rawQuery || '').trim();
    var en = (el.enQueryInput.value || state.enQuery || '').trim();
    var links = ExternalLinks.buildLinks({ zhQuery: zh, enQuery: en });
    el.externalLinksList.innerHTML = links
      .map(function (lk) {
        return (
          '<a class="ext-link" href="' +
          escapeHtml(lk.url) +
          '" target="_blank" rel="noopener noreferrer" title="' +
          escapeHtml(lk.shortNote) +
          '">' +
          '<span>' +
          escapeHtml(lk.name) +
          '</span>' +
          '<span class="ext-tag">↗</span>' +
          '</a>'
        );
      })
      .join('');
  }

  function renderBilingualBar(statusText) {
    var raw = (state.rawQuery || '').trim();
    if (!raw) {
      el.bilingualBar.classList.add('hidden');
      return;
    }
    el.bilingualBar.classList.remove('hidden');
    el.bilingualStatus.textContent = statusText || '';

    if (state.matchedPairs.length > 0) {
      el.matchedTermsRow.classList.remove('hidden');
      el.matchedTermsRow.innerHTML = state.matchedPairs
        .map(function (pair) {
          var srcTag = pair.source === 'mt' ? ' (译)' : '';
          return (
            '<span class="term-pair">' +
            '<span>' +
            escapeHtml(pair.zh) +
            '</span>' +
            '<span class="arrow">→</span>' +
            '<span class="en">' +
            escapeHtml(pair.en) +
            '</span>' +
            (srcTag ? '<span class="muted-small">' + srcTag + '</span>' : '') +
            '</span>'
          );
        })
        .join('');
    } else {
      el.matchedTermsRow.classList.add('hidden');
      el.matchedTermsRow.innerHTML = '';
    }

    el.enQueryInput.value = state.enQuery || '';
    var btns = el.searchModeGroup.querySelectorAll('.seg-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].dataset.mode === state.searchMode);
    }
  }

  function renderHistory() {
    var items = Storage.getHistory();
    if (items.length === 0) {
      el.historyList.innerHTML = '<div class="history-item" style="cursor:default;color:#6b7280">暂无检索历史</div>';
      return;
    }
    el.historyList.innerHTML = items
      .map(function (h) {
        var d = new Date(h.ts);
        var timeLabel = d.getMonth() + 1 + '/' + d.getDate();
        return (
          '<button type="button" class="history-item" data-history-query="' +
          escapeHtml(h.query) +
          '">' +
          '<span>' +
          escapeHtml(h.query) +
          '</span>' +
          '<span class="time">' +
          timeLabel +
          '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function renderSkeleton() {
    var html = '';
    for (var i = 0; i < 4; i++) {
      html +=
        '<div class="card skeleton-card">' +
        '<div class="skel w-25"></div>' +
        '<div class="skel w-80"></div>' +
        '<div class="skel w-60"></div>' +
        '<div class="skel w-95"></div>' +
        '</div>';
    }
    el.resultsContainer.innerHTML = html;
  }

  function renderSourceStats() {
    var stats = state.sourceStats;
    var map = [
      { key: 'openalex', node: el.statOpenAlex },
      { key: 'pubmed', node: el.statPubMed },
      { key: 'crossref', node: el.statCrossref }
    ];
    var warnings = [];

    map.forEach(function (entry) {
      if (!stats) {
        entry.node.textContent = '';
        entry.node.className = 'source-stat';
        return;
      }
      var st = stats[entry.key];
      if (!st || !st.enabled) {
        entry.node.textContent = '';
        entry.node.className = 'source-stat';
      } else if (st.ok) {
        entry.node.textContent = st.note ? '(' + st.note + ')' : '(' + st.count + ')';
        entry.node.className = 'source-stat';
      } else {
        entry.node.textContent = '(暂不可用)';
        entry.node.className = 'source-stat err';
        warnings.push(entry.key.toUpperCase() + ': ' + st.error);
      }
    });

    if (warnings.length > 0) {
      el.sourceWarnings.innerHTML = warnings
        .map(function (w) {
          return '<span class="warning-pill" title="' + escapeHtml(w) + '">' + escapeHtml(w) + '</span>';
        })
        .join('');
    } else {
      el.sourceWarnings.innerHTML = '';
    }
  }

  function sourceDisplayName(key) {
    if (key === 'openalex') return 'OpenAlex';
    if (key === 'pubmed') return 'PubMed';
    if (key === 'crossref') return 'Crossref';
    return key;
  }

  function getHighlightTerms() {
    var raw = [];
    var pushTokens = function (s) {
      if (!s) return;
      String(s)
        .split(/[\s,，;；、"'()（）]+/)
        .forEach(function (tok) {
          var t = tok.trim();
          if (t.length >= 2 && !/^(and|or|not|the|for|with|from|into)$/i.test(t)) {
            raw.push(t);
          }
        });
    };
    pushTokens(state.rawQuery);
    pushTokens(state.enQuery);
    if (Array.isArray(state.matchedPairs)) {
      state.matchedPairs.forEach(function (p) {
        pushTokens(p.zh);
        pushTokens(p.en);
      });
    }
    var uniq = Array.from(new Set(raw.map(function (t) { return t; })));
    uniq.sort(function (a, b) { return b.length - a.length; });
    return uniq.slice(0, 12);
  }

  function highlightText(text, terms) {
    var str = String(text === null || text === undefined ? '' : text);
    if (!terms || terms.length === 0 || !str) return escapeHtml(str);
    var escapedTerms = terms.map(function (t) {
      return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    });
    var re = new RegExp('(' + escapedTerms.join('|') + ')', 'gi');
    var parts = str.split(re);
    return parts
      .map(function (part, i) {
        return i % 2 === 1 ? '<mark class="hl">' + escapeHtml(part) + '</mark>' : escapeHtml(part);
      })
      .join('');
  }

  function buildTitleBlockHtml(paper, hlTerms) {
    var isZh = paper.language === 'zh' || Glossary.hasChinese(paper.title);
    var zhTitle = '';
    if (!isZh && state.autoTranslateTitles) {
      zhTitle = state.translatedTitles.get(paper.id) || Glossary.getCachedTranslation(paper.title);
      if (zhTitle) state.translatedTitles.set(paper.id, zhTitle);
    }

    var titleHtml = '';
    if (!isZh && state.autoTranslateTitles && zhTitle) {
      titleHtml =
        '<h3 class="paper-title paper-title-zh">' +
        (paper.url
          ? '<a href="' + escapeHtml(paper.url) + '" target="_blank" rel="noopener noreferrer">' + highlightText(zhTitle, hlTerms) + '</a>'
          : highlightText(zhTitle, hlTerms)) +
        '</h3>' +
        '<div class="paper-title-en-sub">' +
        highlightText(paper.title, hlTerms) +
        '</div>';
    } else if (!isZh && state.autoTranslateTitles) {
      titleHtml =
        '<h3 class="paper-title">' +
        (paper.url
          ? '<a href="' + escapeHtml(paper.url) + '" target="_blank" rel="noopener noreferrer">' + highlightText(paper.title, hlTerms) + '</a>'
          : highlightText(paper.title, hlTerms)) +
        '</h3>' +
        '<div class="title-translating">正在生成中文标题…</div>';
    } else {
      titleHtml =
        '<h3 class="paper-title">' +
        (paper.url
          ? '<a href="' + escapeHtml(paper.url) + '" target="_blank" rel="noopener noreferrer">' + highlightText(paper.title, hlTerms) + '</a>'
          : highlightText(paper.title, hlTerms)) +
        '</h3>';
    }
    return '<div class="paper-title-slot">' + titleHtml + '</div>';
  }

  function buildGistBlockHtml(paper, gist, hlTerms) {
    if (!gist || !gist.keySentence) return '';
    var textToShow = gist.keySentence;
    var showTrBtn = false;

    if (!gist.keySentenceIsZh) {
      var zhGist = state.translatedGists.get(paper.id) || Glossary.getCachedTranslation(gist.keySentence);
      if (zhGist && state.autoTranslateTitles) {
        state.translatedGists.set(paper.id, zhGist);
        textToShow = zhGist;
      } else {
        showTrBtn = true;
      }
    }

    var isTranslating = state.translatingGistIds.has(paper.id);
    var btnHtml = showTrBtn
      ? '<button type="button" class="text-link gist-tr-btn" data-action="translate-gist" data-id="' +
        escapeHtml(paper.id) +
        '"' +
        (isTranslating ? ' disabled' : '') +
        '>' +
        (isTranslating ? '翻译中…' : '译中') +
        '</button>'
      : '';

    return (
      '<div class="gist-bar" data-gist-slot="1">' +
      '<strong>核心要点：</strong>' +
      '<span>' + highlightText(textToShow, hlTerms) + '</span>' +
      btnHtml +
      '</div>'
    );
  }

  function renderPaperCard(paper, idx, inLibrary) {
    var saved = inLibrary ? true : Storage.isSaved(paper.id);
    var sources = Array.isArray(paper.sources) && paper.sources.length ? paper.sources : [paper.source];
    var gist = Glossary.analyzePaperGist(paper);
    var hlTerms = inLibrary ? [] : getHighlightTerms();

    var badgesHtml = sources
      .map(function (s) {
        return '<span class="badge badge-' + escapeHtml(s) + '">' + sourceDisplayName(s) + '</span>';
      })
      .join('');

    var topTag = APIs.getTopJournalTag ? APIs.getTopJournalTag(paper.journal) : '';
    if (topTag) {
      badgesHtml += '<span class="badge badge-top">★ ' + escapeHtml(topTag) + '</span>';
    }

    if (gist.studyTypes && gist.studyTypes.length) {
      gist.studyTypes.forEach(function (st) {
        badgesHtml += '<span class="badge badge-type">' + escapeHtml(st) + '</span>';
      });
    }
    if (gist.subjectTag) {
      badgesHtml += '<span class="badge badge-subject">' + escapeHtml(gist.subjectTag) + '</span>';
    }

    badgesHtml +=
      '<span class="badge badge-lang">' + (paper.language === 'zh' ? '中文' : '英文') + '</span>';

    if (paper.isOA || paper.pdfUrl) {
      badgesHtml += '<span class="badge badge-oa">免费全文 OA</span>';
    }
    if (typeof paper.citedBy === 'number') {
      badgesHtml += '<span class="badge badge-cited">被引 ' + paper.citedBy + '</span>';
    }
    if (inLibrary && Array.isArray(paper.tags)) {
      paper.tags.forEach(function (t) {
        if (t) badgesHtml += '<span class="badge badge-tag">' + escapeHtml(t) + '</span>';
      });
    }

    var authorsStr =
      Array.isArray(paper.authors) && paper.authors.length > 0
        ? paper.authors.slice(0, 6).join(', ') + (paper.authors.length > 6 ? ' 等' : '')
        : '未知作者';

    var venueParts = [];
    if (paper.journal) venueParts.push('<span class="journal">' + escapeHtml(paper.journal) + '</span>');
    var bibStr = '';
    if (paper.year) bibStr += paper.year;
    if (paper.volume) bibStr += (bibStr ? ', ' : '') + paper.volume;
    if (paper.issue) bibStr += '(' + paper.issue + ')';
    if (paper.pages) bibStr += (bibStr ? ': ' : '') + paper.pages;
    if (bibStr) venueParts.push('<span>' + escapeHtml(bibStr) + '</span>');
    if (paper.doi) venueParts.push('<span class="paper-doi">DOI: ' + escapeHtml(paper.doi) + '</span>');

    var absHtml = '';
    if (paper.abstract) {
      var expanded = state.expandedAbstracts.has(paper.id);
      var zhAbs = state.translatedAbstracts.get(paper.id);
      var isTranslating = state.translatingIds.has(paper.id);
      absHtml =
        '<div class="abstract-wrap">' +
        '<p class="abstract-text' +
        (expanded ? '' : ' clamped') +
        '">' +
        escapeHtml(paper.abstract) +
        '</p>' +
        '<div class="abstract-controls">' +
        '<button type="button" class="text-link" data-action="toggle-abstract" data-id="' +
        escapeHtml(paper.id) +
        '">' +
        (expanded ? '收起摘要' : '展开全文摘要') +
        '</button>' +
        (paper.language !== 'zh'
          ? '<button type="button" class="text-link" data-action="translate-abstract" data-id="' +
            escapeHtml(paper.id) +
            '"' +
            (isTranslating ? ' disabled' : '') +
            '>' +
            (isTranslating ? '翻译中…' : zhAbs ? '隐藏中文翻译' : '翻译摘要 (中)') +
            '</button>'
          : '') +
        '</div>' +
        (zhAbs ? '<div class="abstract-zh">' + escapeHtml(zhAbs) + '</div>' : '') +
        '</div>';
    }

    var libControlsHtml = '';
    if (inLibrary) {
      var folders = Storage.getFolders();
      var folderOpts = folders
        .map(function (f) {
          return (
            '<option value="' +
            escapeHtml(f.id) +
            '"' +
            (paper.folderId === f.id ? ' selected' : '') +
            '>' +
            escapeHtml(f.name) +
            '</option>'
          );
        })
        .join('');
      var statusOpts = ['unread', 'reading', 'read', 'cited']
        .map(function (st) {
          return (
            '<option value="' +
            st +
            '"' +
            ((paper.status || 'unread') === st ? ' selected' : '') +
            '>' +
            Storage.STATUS_LABELS[st] +
            '</option>'
          );
        })
        .join('');
      var tagsStr = Array.isArray(paper.tags) ? paper.tags.join(', ') : '';

      libControlsHtml =
        '<div class="lib-controls">' +
        '<div class="lib-controls-row">' +
        '<label class="lib-inline-field">分组：<select class="select-sm" data-lib-field="folderId" data-id="' +
        escapeHtml(paper.id) +
        '">' +
        folderOpts +
        '</select></label>' +
        '<label class="lib-inline-field">状态：<select class="select-sm" data-lib-field="status" data-id="' +
        escapeHtml(paper.id) +
        '">' +
        statusOpts +
        '</select></label>' +
        '<label class="lib-inline-field" style="flex:1;min-width:180px">标签：<input type="text" class="tags-input" data-lib-field="tags" data-id="' +
        escapeHtml(paper.id) +
        '" value="' +
        escapeHtml(tagsStr) +
        '" placeholder="逗号分隔，如：热应激, 盲肠菌群"></label>' +
        '</div>' +
        '<div class="note-box">' +
        '<textarea class="note-textarea" data-lib-field="note" data-id="' +
        escapeHtml(paper.id) +
        '" placeholder="记录核心结论、实验设计、可引用数据或你的思考（自动保存）…">' +
        escapeHtml(paper.note || '') +
        '</textarea>' +
        '<div class="note-meta"><span>阅读笔记（自动保存至本地）</span><span id="noteSaved_' +
        escapeHtml(paper.id.replace(/[^a-zA-Z0-9]/g, '_')) +
        '"></span></div>' +
        '</div>' +
        '</div>';
    }

    var actionsHtml =
      '<div class="paper-actions">' +
      (!inLibrary
        ? '<button type="button" class="btn btn-sm ' +
          (saved ? 'btn-saved' : 'btn-outline') +
          '" data-action="toggle-save" data-id="' +
          escapeHtml(paper.id) +
          '">' +
          (saved ? '★ 已收藏' : '☆ 收藏') +
          '</button>'
        : '<button type="button" class="btn btn-sm btn-danger-ghost" data-action="remove-lib" data-id="' +
          escapeHtml(paper.id) +
          '">移出文献库</button>') +
      '<button type="button" class="btn btn-sm btn-outline" data-action="copy-gbt" data-id="' +
      escapeHtml(paper.id) +
      '">一键复制国标</button>' +
      '<button type="button" class="btn btn-sm btn-ghost" data-action="open-citation" data-id="' +
      escapeHtml(paper.id) +
      '">全部引用格式</button>' +
      (paper.pdfUrl
        ? '<a class="btn btn-sm btn-outline" href="' +
          escapeHtml(paper.pdfUrl) +
          '" target="_blank" rel="noopener noreferrer">免费 PDF ↗</a>'
        : '') +
      (paper.url
        ? '<a class="btn btn-sm btn-ghost" href="' +
          escapeHtml(paper.url) +
          '" target="_blank" rel="noopener noreferrer">查看原文 ↗</a>'
        : '') +
      '</div>';

    var titleBlockHtml = buildTitleBlockHtml(paper, hlTerms);
    var gistBlockHtml = buildGistBlockHtml(paper, gist, hlTerms);

    return (
      '<article class="card paper-card" data-paper-id="' +
      escapeHtml(paper.id) +
      '">' +
      '<div class="paper-badges">' +
      badgesHtml +
      '</div>' +
      titleBlockHtml +
      gistBlockHtml +
      '<div class="paper-authors">' +
      escapeHtml(authorsStr) +
      '</div>' +
      '<div class="paper-venue">' +
      venueParts.join('<span>·</span>') +
      '</div>' +
      absHtml +
      libControlsHtml +
      actionsHtml +
      '</article>'
    );
  }

  function patchPaperCardsInDOM(paperIds) {
    if (!paperIds || paperIds.length === 0) return;
    var rootNode = state.view === 'library' ? el.libraryResults : el.resultsContainer;
    var hlTerms = state.view === 'library' ? [] : getHighlightTerms();
    var idSet = new Set(paperIds);
    var cards = rootNode.querySelectorAll('.paper-card[data-paper-id]');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var pid = card.dataset.paperId;
      if (!idSet.has(pid)) continue;
      var paper = findPaperById(pid);
      if (!paper) continue;
      var titleSlot = card.querySelector('.paper-title-slot');
      if (titleSlot) {
        titleSlot.outerHTML = buildTitleBlockHtml(paper, hlTerms);
      }
      var gistSlot = card.querySelector('.gist-bar');
      if (gistSlot) {
        var gist = Glossary.analyzePaperGist(paper);
        gistSlot.outerHTML = buildGistBlockHtml(paper, gist, hlTerms);
      }
    }
  }

  function clearPendingTitleHints(paperIds) {
    if (!paperIds || paperIds.length === 0) return;
    var rootNode = state.view === 'library' ? el.libraryResults : el.resultsContainer;
    var idSet = new Set(paperIds);
    var cards = rootNode.querySelectorAll('.paper-card[data-paper-id]');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (!idSet.has(card.dataset.paperId)) continue;
      var hint = card.querySelector('.title-translating');
      if (hint) hint.parentNode.removeChild(hint);
    }
  }

  async function runProgressiveTranslations(papers, externalSignal) {
    if (!state.autoTranslateTitles || !Array.isArray(papers) || papers.length === 0) return;
    if (state.trAbort) state.trAbort.abort();
    state.trAbort = new AbortController();
    var signal = state.trAbort.signal;
    if (externalSignal) {
      if (externalSignal.aborted) return;
      externalSignal.addEventListener(
        'abort',
        function () {
          if (state.trAbort) state.trAbort.abort();
        },
        { once: true }
      );
    }

    // Pass 1: 标题自动译中（前 20 篇，每批 4 篇渐进更新）
    var titleTargets = [];
    for (var i = 0; i < papers.length && titleTargets.length < 20; i++) {
      var p = papers[i];
      if (!p || p.language === 'zh' || Glossary.hasChinese(p.title)) continue;
      var cached = state.translatedTitles.get(p.id) || Glossary.getCachedTranslation(p.title);
      if (cached) {
        state.translatedTitles.set(p.id, cached);
        continue;
      }
      titleTargets.push(p);
    }

    for (var offset = 0; offset < titleTargets.length; offset += 4) {
      if (signal.aborted) return;
      var chunk = titleTargets.slice(offset, offset + 4);
      var chunkTitles = chunk.map(function (c) {
        return c.title;
      });
      var trMap = await Glossary.translateBatchEnToZh(chunkTitles, signal);
      if (signal.aborted) return;
      var updatedIds = [];
      var failedIds = [];
      for (var k = 0; k < chunk.length; k++) {
        var cp = chunk[k];
        var key = String(cp.title || '').replace(/\s+/g, ' ').trim();
        var zh = trMap.get(key);
        if (zh) {
          state.translatedTitles.set(cp.id, zh);
          updatedIds.push(cp.id);
        } else {
          failedIds.push(cp.id);
        }
      }
      patchPaperCardsInDOM(updatedIds);
      clearPendingTitleHints(failedIds);
    }

    // 清除超出前 20 篇未自动翻译的提示文案
    var restIds = [];
    for (var r = 0; r < papers.length; r++) {
      var rp = papers[r];
      if (rp && !state.translatedTitles.has(rp.id)) restIds.push(rp.id);
    }
    clearPendingTitleHints(restIds);

    // Pass 2: 前 6 篇英文核心要点自动译中
    var gistTargets = [];
    for (var g = 0; g < papers.length && gistTargets.length < 6; g++) {
      var gp = papers[g];
      if (!gp) continue;
      var info = Glossary.analyzePaperGist(gp);
      if (!info.keySentence || info.keySentenceIsZh) continue;
      var cachedG = state.translatedGists.get(gp.id) || Glossary.getCachedTranslation(info.keySentence);
      if (cachedG) {
        state.translatedGists.set(gp.id, cachedG);
        continue;
      }
      gistTargets.push({ paper: gp, sentence: info.keySentence });
    }

    if (gistTargets.length > 0 && !signal.aborted) {
      var gMap = await Glossary.translateBatchEnToZh(
        gistTargets.map(function (item) {
          return item.sentence;
        }),
        signal
      );
      if (signal.aborted) return;
      var gUpdated = [];
      for (var m = 0; m < gistTargets.length; m++) {
        var gKey = String(gistTargets[m].sentence || '').replace(/\s+/g, ' ').trim();
        var gZh = gMap.get(gKey);
        if (gZh) {
          state.translatedGists.set(gistTargets[m].paper.id, gZh);
          gUpdated.push(gistTargets[m].paper.id);
        }
      }
      patchPaperCardsInDOM(gUpdated);
    }
  }

  async function handleTranslateGist(paperId) {
    var paper = findPaperById(paperId);
    if (!paper) return;
    var gist = Glossary.analyzePaperGist(paper);
    if (!gist.keySentence || gist.keySentenceIsZh) return;

    state.translatingGistIds.add(paperId);
    patchPaperCardsInDOM([paperId]);
    try {
      var zh = await Glossary.translateTextEnToZh(gist.keySentence);
      if (zh) {
        state.translatedGists.set(paperId, zh);
      }
    } catch (err) {
      showToast((err && err.message) || '要点翻译失败', true);
    } finally {
      state.translatingGistIds.delete(paperId);
      patchPaperCardsInDOM([paperId]);
    }
  }

  function renderResults() {
    renderSourceStats();
    if (!state.rawQuery && state.results.length === 0 && !state.loading) {
      el.searchMetaBar.classList.add('hidden');
      el.loadMoreWrap.classList.add('hidden');
      return;
    }

    el.searchMetaBar.classList.remove('hidden');
    if (state.loading && state.page === 1) {
      el.searchSummary.textContent = '正在并行检索开放学术数据库…';
      el.loadMoreWrap.classList.add('hidden');
      renderSkeleton();
      return;
    }

    if (state.results.length === 0) {
      el.searchSummary.textContent = '未找到匹配文献';
      el.loadMoreWrap.classList.add('hidden');
      el.resultsContainer.innerHTML =
        '<div class="card empty-state">' +
        '<h3>未检索到符合当前筛选条件的文献</h3>' +
        '<p>建议尝试：① 关闭「动物科学/农林兽医聚焦」或放宽年份/语言限制；② 微调上方英文检索词；③ 点击上方「知网 / 万方 / 谷歌学术」直达入口。</p>' +
        '</div>';
      return;
    }

    var queryShow = state.enQuery && state.hasChinese && state.searchMode !== 'raw'
      ? '「' + state.rawQuery + '」/「' + state.enQuery + '」'
      : '「' + state.rawQuery + '」';

    el.searchSummary.innerHTML =
      '共合并去重显示 <strong>' + state.results.length + '</strong> 篇相关文献（检索词：' + escapeHtml(queryShow) + '）';

    el.resultsContainer.innerHTML = state.results
      .map(function (p, i) {
        return renderPaperCard(p, i, false);
      })
      .join('');

    if (state.hasMore) {
      el.loadMoreWrap.classList.remove('hidden');
      el.loadMoreBtn.disabled = state.loading;
      el.loadMoreBtn.textContent = state.loading ? '正在加载更多…' : '加载更多结果';
    } else {
      el.loadMoreWrap.classList.add('hidden');
    }
  }

  function findPaperById(id) {
    var fromResults = state.results.find(function (p) {
      return p.id === id;
    });
    if (fromResults) return fromResults;
    return Storage.getPapers().find(function (p) {
      return p.id === id;
    });
  }

  async function runSearch(options) {
    var opts = options || {};
    var append = Boolean(opts.append);
    var skipAnalyze = Boolean(opts.skipAnalyze);

    var raw = (el.searchInput.value || '').trim();
    if (!raw) {
      showToast('请输入检索关键词', true);
      el.searchInput.focus();
      return;
    }

    var sources = {
      openalex: el.srcOpenAlex.checked,
      pubmed: el.srcPubMed.checked,
      crossref: el.srcCrossref.checked
    };
    if (!sources.openalex && !sources.pubmed && !sources.crossref) {
      showToast('请至少勾选一个数据源', true);
      return;
    }

    if (state.searchAbort) state.searchAbort.abort();
    state.searchAbort = new AbortController();
    var signal = state.searchAbort.signal;

    el.historyPopover.classList.add('hidden');
    state.rawQuery = raw;
    el.clearSearchBtn.classList.remove('hidden');
    Storage.addHistory(raw);

    if (!append) {
      state.page = 1;
      state.results = [];
      state.hasMore = false;
    }
    state.loading = true;
    el.searchSubmitBtn.disabled = true;

    if (!skipAnalyze && !append) {
      state.hasChinese = Glossary.hasChinese(raw);
      // 先做即时本地词典匹配，立即展示双语条和外链
      if (state.hasChinese) {
        var local = Glossary.matchLocalTerms(raw);
        state.matchedPairs = local.matchedPairs;
        state.enQuery = local.matchedPairs
          .map(function (p) {
            return p.en;
          })
          .join(' ');
        renderBilingualBar('正在补全英文检索词…');
      } else {
        state.matchedPairs = [];
        state.enQuery = raw;
        state.booleanEn = raw;
        renderBilingualBar('英文检索词已就绪');
      }
      renderExternalLinks();
      renderResults();

      if (state.hasChinese) {
        try {
          var analysis = await Glossary.analyzeQuery(raw, signal);
          if (signal.aborted) return;
          state.matchedPairs = analysis.matchedPairs;
          state.enQuery = analysis.translatedEn;
          state.booleanEn = analysis.booleanEn;
          renderBilingualBar(
            analysis.translatedEn
              ? '已自动匹配/翻译，可微调英文词后重搜'
              : '未获取在线翻译，可手动填写英文词'
          );
          renderExternalLinks();
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
    } else if (skipAnalyze) {
      state.enQuery = (el.enQueryInput.value || '').trim();
      renderBilingualBar('已按你修改的英文词检索');
      renderExternalLinks();
      renderResults();
    }

    var yr = getYearBounds();
    var settings = Storage.getSettings();

    try {
      var res = await APIs.searchAll({
        rawQuery: state.rawQuery,
        enQuery: state.enQuery,
        searchMode: state.searchMode,
        sources: sources,
        disciplineScope: el.disciplineScope.value,
        journalFilter: el.journalFilter.value,
        yearFrom: yr.from,
        yearTo: yr.to,
        lang: el.langFilter.value,
        oaOnly: el.oaOnly.checked,
        sort: el.sortSelect.value,
        page: state.page,
        perPage: 15,
        apiKey: settings.openalexApiKey,
        signal: signal
      });
      if (signal.aborted) return;

      if (append) {
        state.results = APIs.dedupePapers(state.results.concat(res.papers));
      } else {
        state.results = res.papers;
      }
      state.sourceStats = res.sourceStats;
      state.hasMore = res.hasMore;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      showToast((err && err.message) || '检索失败，请检查网络连接', true);
    } finally {
      if (!signal.aborted) {
        state.loading = false;
        el.searchSubmitBtn.disabled = false;
        renderResults();
        runProgressiveTranslations(state.results, signal);
      }
    }
  }

  // ==================== 文献库视图 ====================
  function getFilteredLibraryPapers() {
    var list = Storage.getPapers();
    var q = (state.libQuery || '').trim().toLowerCase();

    return list.filter(function (p) {
      if (state.libFolder !== 'all' && p.folderId !== state.libFolder) return false;
      if (state.libStatus !== 'all' && (p.status || 'unread') !== state.libStatus) return false;
      if (q) {
        var hay = [
          p.title,
          (p.authors || []).join(' '),
          p.journal,
          (p.tags || []).join(' '),
          p.note,
          p.doi
        ]
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderLibrarySidebar() {
    var allPapers = Storage.getPapers();
    var folders = Storage.getFolders();

    var folderCounts = {};
    var statusCounts = { all: allPapers.length, unread: 0, reading: 0, read: 0, cited: 0 };

    allPapers.forEach(function (p) {
      folderCounts[p.folderId] = (folderCounts[p.folderId] || 0) + 1;
      var st = p.status || 'unread';
      if (statusCounts[st] !== undefined) statusCounts[st]++;
    });

    var html =
      '<li><button type="button" class="side-item' +
      (state.libFolder === 'all' ? ' active' : '') +
      '" data-folder="all"><span>全部收藏</span><span class="side-count">' +
      allPapers.length +
      '</span></button></li>';

    folders.forEach(function (f) {
      var active = state.libFolder === f.id ? ' active' : '';
      var mini = !f.builtin
        ? '<span class="folder-mini-actions">' +
          '<button type="button" class="folder-mini-btn" data-rename-folder="' +
          escapeHtml(f.id) +
          '" title="重命名">✎</button>' +
          '<button type="button" class="folder-mini-btn del" data-delete-folder="' +
          escapeHtml(f.id) +
          '" title="删除分组">×</button>' +
          '</span>'
        : '';
      html +=
        '<li class="folder-row">' +
        '<button type="button" class="side-item' +
        active +
        '" data-folder="' +
        escapeHtml(f.id) +
        '">' +
        '<span>' +
        escapeHtml(f.name) +
        '</span>' +
        '<span class="side-count">' +
        (folderCounts[f.id] || 0) +
        '</span></button>' +
        mini +
        '</li>';
    });

    el.folderList.innerHTML = html;

    var statusBtns = el.statusFilterList.querySelectorAll('.side-item');
    for (var i = 0; i < statusBtns.length; i++) {
      var st = statusBtns[i].dataset.status;
      statusBtns[i].classList.toggle('active', state.libStatus === st);
      var cntEl = statusBtns[i].querySelector('[data-status-count]');
      if (cntEl) cntEl.textContent = String(statusCounts[st] || 0);
    }
  }

  function renderLibrary() {
    updateLibraryBadge();
    renderLibrarySidebar();
    var papers = getFilteredLibraryPapers();

    el.libraryListMeta.textContent = '当前视图共 ' + papers.length + ' 篇文献';
    if (papers.length === 0) {
      var total = Storage.getPapers().length;
      el.libraryResults.innerHTML =
        '<div class="card empty-state">' +
        '<h3>' +
        (total === 0 ? '文献库还是空的' : '当前筛选条件下暂无文献') +
        '</h3>' +
        '<p>' +
        (total === 0
          ? '回到「文献检索」搜索关键词，点击卡片上的「☆ 收藏」即可保存到这里，支持分组、标签、阅读笔记与导出。'
          : '试试切换左侧分组/阅读状态，或清空上方筛选关键词。') +
        '</p>' +
        '</div>';
      return;
    }

    el.libraryResults.innerHTML = papers
      .map(function (p, i) {
        return renderPaperCard(p, i, true);
      })
      .join('');
    runProgressiveTranslations(papers, null);
  }

  // ==================== 弹窗 ====================
  function openCitationModal(paper) {
    if (!paper) return;
    state.modalPaper = paper;
    state.modalFormat = Storage.getSettings().defaultCitationFormat || 'gbt';
    el.citationPaperTitle.textContent = paper.title;
    updateCitationModalPreview();
    el.citationModal.classList.remove('hidden');
  }

  function updateCitationModalPreview() {
    if (!state.modalPaper) return;
    var tabs = el.citationFormatTabs.querySelectorAll('.modal-tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('active', tabs[i].dataset.format === state.modalFormat);
    }
    el.citationPreview.value = Citation.formatByType(state.modalPaper, state.modalFormat, 1);
  }

  function openSettingsModal() {
    var settings = Storage.getSettings();
    el.openAlexKeyInput.value = settings.openalexApiKey || '';
    el.defaultDisciplineSelect.value = settings.defaultDisciplineScope || 'all';
    el.defaultCitationSelect.value = settings.defaultCitationFormat || 'gbt';
    renderCustomTermsTable();
    el.settingsModal.classList.remove('hidden');
  }

  function renderCustomTermsTable() {
    var list = Storage.getCustomTerms();
    if (list.length === 0) {
      el.customTermList.innerHTML =
        '<div style="padding:14px;text-align:center;color:#6b7280;font-size:12.5px">尚未添加自定义词条</div>';
      return;
    }
    var rows = list
      .map(function (t) {
        return (
          '<tr><td>' +
          escapeHtml(t.zh) +
          '</td><td>' +
          escapeHtml(t.en) +
          '</td><td style="width:64px;text-align:right"><button type="button" class="text-link" style="color:#b91c1c" data-del-term="' +
          escapeHtml(t.zh) +
          '">删除</button></td></tr>'
        );
      })
      .join('');
    el.customTermList.innerHTML =
      '<table class="term-table"><thead><tr><th>中文词</th><th>对应英文</th><th></th></tr></thead><tbody>' +
      rows +
      '</tbody></table>';
  }

  function closeModal(id) {
    var m = $(id);
    if (m) m.classList.add('hidden');
  }

  // ==================== 摘要翻译 ====================
  async function handleTranslateAbstract(paperId) {
    var paper = findPaperById(paperId);
    if (!paper || !paper.abstract) return;

    if (state.translatedAbstracts.has(paperId)) {
      state.translatedAbstracts.delete(paperId);
      if (state.view === 'search') renderResults();
      else renderLibrary();
      return;
    }

    state.translatingIds.add(paperId);
    if (state.view === 'search') renderResults();
    else renderLibrary();

    try {
      var zh = await Glossary.translateTextEnToZh(paper.abstract);
      state.translatedAbstracts.set(paperId, zh);
    } catch (err) {
      showToast((err && err.message) || '摘要翻译失败', true);
    } finally {
      state.translatingIds.delete(paperId);
      if (state.view === 'search') renderResults();
      else renderLibrary();
    }
  }

  // ==================== 事件绑定 ====================
  function handleCardAction(e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;
    var action = target.dataset.action;
    var id = target.dataset.id;
    var paper = findPaperById(id);
    if (!paper) return;

    if (action === 'toggle-abstract') {
      if (state.expandedAbstracts.has(id)) state.expandedAbstracts.delete(id);
      else state.expandedAbstracts.add(id);
      if (state.view === 'search') renderResults();
      else renderLibrary();
    } else if (action === 'translate-abstract') {
      handleTranslateAbstract(id);
    } else if (action === 'translate-gist') {
      handleTranslateGist(id);
    } else if (action === 'toggle-save') {
      if (Storage.isSaved(id)) {
        Storage.removePaper(id);
        showToast('已从文献库移除');
      } else {
        Storage.savePaper(paper, 'to-read');
        showToast('已收藏到「待精读」分组');
      }
      updateLibraryBadge();
      renderResults();
    } else if (action === 'remove-lib') {
      Storage.removePaper(id);
      showToast('已移出文献库');
      renderLibrary();
    } else if (action === 'copy-gbt') {
      var text = Citation.formatGBT7714(paper, 1);
      copyText(text, '已复制 GB/T 7714 引用');
    } else if (action === 'open-citation') {
      openCitationModal(paper);
    }
  }

  function bindEvents() {
    // 导航
    el.brandHome.addEventListener('click', function () {
      switchView('search');
    });
    el.tabSearch.addEventListener('click', function () {
      switchView('search');
    });
    el.tabLibrary.addEventListener('click', function () {
      switchView('library');
    });
    el.openSettingsBtn.addEventListener('click', openSettingsModal);

    // 搜索表单
    el.searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runSearch({ append: false });
    });

    el.searchInput.addEventListener('input', function () {
      var hasVal = Boolean(el.searchInput.value.trim());
      el.clearSearchBtn.classList.toggle('hidden', !hasVal);
      renderExternalLinks();
    });

    el.searchInput.addEventListener('focus', function () {
      renderHistory();
      el.historyPopover.classList.remove('hidden');
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search-input-wrap')) {
        el.historyPopover.classList.add('hidden');
      }
    });

    el.historyList.addEventListener('click', function (e) {
      var item = e.target.closest('[data-history-query]');
      if (!item) return;
      el.searchInput.value = item.dataset.historyQuery;
      el.clearSearchBtn.classList.remove('hidden');
      el.historyPopover.classList.add('hidden');
      runSearch({ append: false });
    });

    el.clearHistoryBtn.addEventListener('click', function () {
      Storage.clearHistory();
      renderHistory();
    });

    el.clearSearchBtn.addEventListener('click', function () {
      el.searchInput.value = '';
      el.clearSearchBtn.classList.add('hidden');
      state.rawQuery = '';
      state.enQuery = '';
      state.matchedPairs = [];
      renderBilingualBar('');
      renderExternalLinks();
      el.searchInput.focus();
    });

    // 示例词
    el.demoChips.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-query]');
      if (!btn) return;
      el.searchInput.value = btn.dataset.query;
      el.clearSearchBtn.classList.remove('hidden');
      runSearch({ append: false });
    });

    // 中英文联动条
    el.searchModeGroup.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-mode]');
      if (!btn) return;
      state.searchMode = btn.dataset.mode;
      renderBilingualBar(el.bilingualStatus.textContent);
      if (state.rawQuery) runSearch({ append: false, skipAnalyze: true });
    });

    el.enQueryInput.addEventListener('input', function () {
      state.enQuery = el.enQueryInput.value.trim();
      renderExternalLinks();
    });

    el.rerunWithEnBtn.addEventListener('click', function () {
      if (!state.rawQuery) return;
      runSearch({ append: false, skipAnalyze: true });
    });

    el.copyEnQueryBtn.addEventListener('click', function () {
      var txt = state.booleanEn || el.enQueryInput.value.trim();
      copyText(txt, '已复制英文检索式');
    });

    el.qualifierChips.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-qualifier]');
      if (!btn) return;
      var q = btn.dataset.qualifier;
      var cur = el.enQueryInput.value.trim();
      if (cur.toLowerCase().indexOf(q.toLowerCase()) === -1) {
        el.enQueryInput.value = cur ? cur + ' ' + q : q;
        state.enQuery = el.enQueryInput.value;
        state.booleanEn = '';
        renderExternalLinks();
      }
      if (state.rawQuery) runSearch({ append: false, skipAnalyze: true });
    });

    el.autoTranslateTitles.addEventListener('change', function () {
      state.autoTranslateTitles = el.autoTranslateTitles.checked;
      Storage.saveSettings({ autoTranslateTitles: state.autoTranslateTitles });
      if (state.view === 'search') {
        renderResults();
        if (state.autoTranslateTitles && state.results.length > 0) {
          runProgressiveTranslations(state.results, null);
        }
      } else {
        renderLibrary();
      }
    });

    // 筛选条件变化 -> 有词时自动重搜
    [el.srcOpenAlex, el.srcPubMed, el.srcCrossref, el.disciplineScope, el.journalFilter, el.langFilter, el.oaOnly, el.sortSelect].forEach(
      function (node) {
        node.addEventListener('change', function () {
          if (state.rawQuery) runSearch({ append: false, skipAnalyze: true });
        });
      }
    );

    el.yearFilter.addEventListener('change', function () {
      el.customYearRange.classList.toggle('hidden', el.yearFilter.value !== 'custom');
      if (state.rawQuery && el.yearFilter.value !== 'custom') {
        runSearch({ append: false, skipAnalyze: true });
      }
    });

    [el.yearFromInput, el.yearToInput].forEach(function (node) {
      node.addEventListener('change', function () {
        if (state.rawQuery && el.yearFilter.value === 'custom') {
          runSearch({ append: false, skipAnalyze: true });
        }
      });
    });

    // 加载更多
    el.loadMoreBtn.addEventListener('click', function () {
      if (state.loading) return;
      state.page += 1;
      runSearch({ append: true, skipAnalyze: true });
    });

    // 卡片动作代理
    el.resultsContainer.addEventListener('click', handleCardAction);
    el.libraryResults.addEventListener('click', handleCardAction);

    // 文献库卡片内编辑（分组、状态、标签、阅读笔记）
    el.libraryResults.addEventListener('change', function (e) {
      var target = e.target;
      var field = target.dataset && target.dataset.libField;
      var id = target.dataset && target.dataset.id;
      if (!field || !id) return;

      if (field === 'folderId') {
        Storage.updatePaper(id, { folderId: target.value });
        renderLibrary();
      } else if (field === 'status') {
        Storage.updatePaper(id, { status: target.value });
        renderLibrarySidebar();
      } else if (field === 'tags') {
        var tags = target.value
          .split(/[,，;；]+/)
          .map(function (s) {
            return s.trim();
          })
          .filter(Boolean);
        Storage.updatePaper(id, { tags: tags });
        renderLibrary();
      }
    });

    var noteSaveTimers = {};
    el.libraryResults.addEventListener('input', function (e) {
      var target = e.target;
      if (!target.dataset || target.dataset.libField !== 'note') return;
      var id = target.dataset.id;
      var statusEl = $('noteSaved_' + id.replace(/[^a-zA-Z0-9]/g, '_'));
      if (statusEl) statusEl.textContent = '保存中…';
      clearTimeout(noteSaveTimers[id]);
      noteSaveTimers[id] = setTimeout(function () {
        Storage.updatePaper(id, { note: target.value });
        if (statusEl) statusEl.textContent = '已保存';
      }, 300);
    });

    el.libraryResults.addEventListener(
      'blur',
      function (e) {
        var target = e.target;
        if (!target.dataset || target.dataset.libField !== 'note') return;
        var id = target.dataset.id;
        clearTimeout(noteSaveTimers[id]);
        Storage.updatePaper(id, { note: target.value });
        var statusEl = $('noteSaved_' + id.replace(/[^a-zA-Z0-9]/g, '_'));
        if (statusEl) statusEl.textContent = '已保存';
      },
      true
    );

    // 文献库侧栏
    el.folderList.addEventListener('click', function (e) {
      var ren = e.target.closest('[data-rename-folder]');
      if (ren) {
        var fid = ren.dataset.renameFolder;
        var nextName = prompt('输入新的分组名称：');
        if (nextName && Storage.renameFolder(fid, nextName)) {
          renderLibrary();
          showToast('分组已重命名');
        }
        return;
      }
      var del = e.target.closest('[data-delete-folder]');
      if (del) {
        var dfid = del.dataset.deleteFolder;
        if (confirm('删除该分组？其下文献将自动移至「待精读」。')) {
          Storage.deleteFolder(dfid);
          if (state.libFolder === dfid) state.libFolder = 'all';
          renderLibrary();
          showToast('分组已删除');
        }
        return;
      }
      var btn = e.target.closest('[data-folder]');
      if (!btn) return;
      state.libFolder = btn.dataset.folder;
      renderLibrary();
    });

    el.addFolderBtn.addEventListener('click', function () {
      var name = prompt('新建分组名称（如：第二章 热应激机制）：');
      if (!name || !name.trim()) return;
      var created = Storage.addFolder(name.trim());
      if (created) {
        state.libFolder = created.id;
        renderLibrary();
        showToast('已创建分组「' + created.name + '」');
      }
    });

    el.statusFilterList.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-status]');
      if (!btn) return;
      state.libStatus = btn.dataset.status;
      renderLibrary();
    });

    el.libSearchInput.addEventListener('input', function () {
      state.libQuery = el.libSearchInput.value;
      renderLibrary();
    });

    // 批量导出
    el.copyBatchGbtBtn.addEventListener('click', function () {
      var list = getFilteredLibraryPapers();
      if (list.length === 0) return showToast('当前列表没有可导出的文献', true);
      copyText(Citation.formatBatchGBT7714(list), '已复制 ' + list.length + ' 条国标参考文献');
    });

    el.exportCsvBtn.addEventListener('click', function () {
      var list = getFilteredLibraryPapers();
      if (list.length === 0) return showToast('当前列表没有可导出的文献', true);
      Storage.exportCSV(list);
      showToast('已导出 Excel (.csv)');
    });

    el.exportWordBtn.addEventListener('click', function () {
      var list = getFilteredLibraryPapers();
      if (list.length === 0) return showToast('当前列表没有可导出的文献', true);
      Storage.exportWordDoc(list, Storage.getSettings().defaultCitationFormat || 'gbt');
      showToast('已导出黑白可打印 Word (.doc)');
    });

    el.exportRisBtn.addEventListener('click', function () {
      var list = getFilteredLibraryPapers();
      if (list.length === 0) return showToast('当前列表没有可导出的文献', true);
      var ris = list.map(Citation.formatRIS).join('\n\n');
      Storage.exportText(ris, '毕业论文参考文献.ris', 'application/x-research-info-systems;charset=utf-8');
      showToast('已导出 RIS 文件（支持 EndNote / Zotero / NoteExpress）');
    });

    el.exportJsonBtn.addEventListener('click', function () {
      var json = Storage.buildBackupJSON();
      Storage.exportText(json, '农科文献库备份_' + new Date().toISOString().slice(0, 10) + '.json', 'application/json;charset=utf-8');
      showToast('已导出 JSON 备份');
    });

    el.importJsonBtn.addEventListener('click', function () {
      el.importJsonFile.value = '';
      el.importJsonFile.click();
    });

    el.importJsonFile.addEventListener('change', function () {
      var file = el.importJsonFile.files && el.importJsonFile.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var res = Storage.importBackupJSON(String(reader.result || ''));
          renderLibrary();
          showToast('导入成功：新增 ' + res.addedPapers + ' 篇文献，共 ' + res.totalPapers + ' 篇');
        } catch (err) {
          showToast(err.message || '导入失败', true);
        }
      };
      reader.readAsText(file, 'utf-8');
    });

    // 引用弹窗
    el.citationFormatTabs.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-format]');
      if (!tab) return;
      state.modalFormat = tab.dataset.format;
      updateCitationModalPreview();
    });

    el.copyCitationModalBtn.addEventListener('click', function () {
      copyText(el.citationPreview.value, '已复制引用内容');
    });

    el.downloadSingleRefBtn.addEventListener('click', function () {
      if (!state.modalPaper) return;
      var extMap = { gbt: 'txt', apa: 'txt', bibtex: 'bib', ris: 'ris' };
      var ext = extMap[state.modalFormat] || 'txt';
      Storage.exportText(el.citationPreview.value, 'reference.' + ext);
    });

    // 设置弹窗
    el.settingsTabs.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-stab]');
      if (!tab) return;
      var key = tab.dataset.stab;
      var tabs = el.settingsTabs.querySelectorAll('.modal-tab');
      for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.toggle('active', tabs[i].dataset.stab === key);
      }
      var panes = el.settingsModal.querySelectorAll('.settings-pane');
      for (var j = 0; j < panes.length; j++) {
        panes[j].classList.toggle('active', panes[j].dataset.spane === key);
      }
    });

    el.saveSettingsBtn.addEventListener('click', function () {
      Storage.saveSettings({
        openalexApiKey: el.openAlexKeyInput.value.trim(),
        defaultDisciplineScope: el.defaultDisciplineSelect.value,
        defaultCitationFormat: el.defaultCitationSelect.value
      });
      showToast('设置已保存');
    });

    el.customTermForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var zh = el.customZhInput.value.trim();
      var en = el.customEnInput.value.trim();
      if (!zh || !en) return;
      Storage.addCustomTerm(zh, en);
      el.customZhInput.value = '';
      el.customEnInput.value = '';
      renderCustomTermsTable();
      showToast('已添加词条：' + zh + ' → ' + en);
    });

    el.customTermList.addEventListener('click', function (e) {
      var del = e.target.closest('[data-del-term]');
      if (!del) return;
      Storage.removeCustomTerm(del.dataset.delTerm);
      renderCustomTermsTable();
      showToast('已删除词条');
    });

    // 关闭弹窗
    document.addEventListener('click', function (e) {
      var closeTarget = e.target.closest('[data-close-modal]');
      if (closeTarget) {
        closeModal(closeTarget.dataset.closeModal);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeModal('citationModal');
        closeModal('settingsModal');
        el.historyPopover.classList.add('hidden');
      }
    });
  }

  function init() {
    cacheElements();
    var settings = Storage.getSettings();
    el.disciplineScope.value = settings.defaultDisciplineScope || 'all';
    state.autoTranslateTitles = settings.autoTranslateTitles !== false;
    el.autoTranslateTitles.checked = state.autoTranslateTitles;
    updateLibraryBadge();
    renderExternalLinks();
    bindEvents();
  }

  LitApp.App = { init: init, runSearch: runSearch };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
