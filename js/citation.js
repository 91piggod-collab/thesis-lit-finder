(function (root) {
  'use strict';

  var LitApp = (root.LitApp = root.LitApp || {});

  function isChineseText(str) {
    return /[\u4e00-\u9fff]/.test(String(str || ''));
  }

  function cleanDOI(doi) {
    if (!doi) return '';
    return String(doi)
      .trim()
      .replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')
      .replace(/^doi:\s*/i, '')
      .trim();
  }

  function cleanTitle(title) {
    return String(title || '')
      .replace(/\s+/g, ' ')
      .replace(/\.+\s*$/, '')
      .trim();
  }

  function isPaperChinese(paper) {
    if (!paper) return false;
    if (paper.language === 'zh') return true;
    if (isChineseText(paper.title)) return true;
    if (Array.isArray(paper.authors) && paper.authors.some(isChineseText)) return true;
    return false;
  }

  // 解析英文姓名 -> { family, initials, givenParts }
  function parseWesternName(name) {
    var raw = String(name || '').trim().replace(/\s+/g, ' ');
    if (!raw) return null;

    var family = '';
    var given = '';
    if (raw.indexOf(',') !== -1) {
      var segs = raw.split(',');
      family = (segs[0] || '').trim();
      given = segs.slice(1).join(' ').trim();
    } else {
      var words = raw.split(' ');
      if (words.length === 1) {
        return { family: words[0], initials: '', givenParts: [] };
      }
      family = words[words.length - 1];
      given = words.slice(0, -1).join(' ');
    }

    var givenParts = given
      .replace(/\./g, ' ')
      .split(/[\s-]+/)
      .map(function (p) {
        return p.trim();
      })
      .filter(Boolean);

    var initials = givenParts
      .map(function (p) {
        return p[0].toUpperCase();
      })
      .join(' ');

    return {
      family: family,
      initials: initials,
      givenParts: givenParts
    };
  }

  function formatGBTAuthor(name, chinese) {
    var raw = String(name || '').trim();
    if (!raw) return '';
    if (chinese || isChineseText(raw)) {
      return raw.replace(/\s+/g, '');
    }
    var parsed = parseWesternName(raw);
    if (!parsed) return raw;
    var fam = parsed.family.toUpperCase();
    return parsed.initials ? fam + ' ' + parsed.initials : fam;
  }

  function formatGBT7714(paper, index) {
    if (!paper) return '';
    var chinese = isPaperChinese(paper);
    var authorsArr = Array.isArray(paper.authors)
      ? paper.authors.filter(Boolean)
      : [];

    var authorsStr = '';
    if (authorsArr.length > 0) {
      var shown = authorsArr.slice(0, 3).map(function (a) {
        return formatGBTAuthor(a, chinese);
      });
      authorsStr = shown.join(', ');
      if (authorsArr.length > 3) {
        authorsStr += chinese ? ', 等' : ', et al';
      }
      authorsStr += '. ';
    }

    var title = cleanTitle(paper.title) || 'Untitled';
    var journal = String(paper.journal || '').trim();
    var year = paper.year ? String(paper.year).trim() : '';
    var vol = paper.volume ? String(paper.volume).trim() : '';
    var issue = paper.issue ? String(paper.issue).trim() : '';
    var pages = paper.pages ? String(paper.pages).trim() : '';
    var doi = cleanDOI(paper.doi);

    var out = '';
    if (typeof index === 'number' && index > 0) {
      out += '[' + index + '] ';
    }
    out += authorsStr + title + '[J]. ';

    var pubParts = [];
    if (journal) pubParts.push(journal);

    var yearBlock = '';
    if (year) {
      yearBlock = year;
      if (vol) {
        yearBlock += ', ' + vol;
        if (issue) yearBlock += '(' + issue + ')';
      } else if (issue) {
        yearBlock += '(' + issue + ')';
      }
      if (pages) {
        yearBlock += ': ' + pages;
      }
    } else if (vol || issue || pages) {
      var fallback = vol ? vol : '';
      if (issue) fallback += '(' + issue + ')';
      if (pages) fallback += (fallback ? ': ' : '') + pages;
      yearBlock = fallback;
    }

    if (yearBlock) {
      pubParts.push(yearBlock);
    }

    out += pubParts.length > 0 ? pubParts.join(', ') + '.' : '';
    if (doi) {
      out += (out.endsWith(' ') ? '' : ' ') + 'DOI:' + doi + '.';
    }
    return out.trim();
  }

  function formatAPAAuthor(name, chinese) {
    var raw = String(name || '').trim();
    if (!raw) return '';
    if (chinese || isChineseText(raw)) return raw;
    var parsed = parseWesternName(raw);
    if (!parsed) return raw;
    var initials = parsed.givenParts
      .map(function (p) {
        return p[0].toUpperCase() + '.';
      })
      .join(' ');
    return initials ? parsed.family + ', ' + initials : parsed.family;
  }

  function formatAPA(paper) {
    if (!paper) return '';
    var chinese = isPaperChinese(paper);
    var authorsArr = Array.isArray(paper.authors)
      ? paper.authors.filter(Boolean)
      : [];

    var authorsStr = '';
    if (authorsArr.length === 1) {
      authorsStr = formatAPAAuthor(authorsArr[0], chinese);
    } else if (authorsArr.length > 1 && authorsArr.length <= 20) {
      var mapped = authorsArr.map(function (a) {
        return formatAPAAuthor(a, chinese);
      });
      authorsStr = mapped.slice(0, -1).join(', ') + ', & ' + mapped[mapped.length - 1];
    } else if (authorsArr.length > 20) {
      var first19 = authorsArr.slice(0, 19).map(function (a) {
        return formatAPAAuthor(a, chinese);
      });
      authorsStr = first19.join(', ') + ', ... ' + formatAPAAuthor(authorsArr[authorsArr.length - 1], chinese);
    }

    var year = paper.year ? '(' + paper.year + ').' : '(n.d.).';
    var title = cleanTitle(paper.title) || 'Untitled';
    var journal = String(paper.journal || '').trim();
    var vol = paper.volume ? String(paper.volume).trim() : '';
    var issue = paper.issue ? String(paper.issue).trim() : '';
    var pages = paper.pages ? String(paper.pages).trim() : '';
    var doi = cleanDOI(paper.doi);

    var parts = [];
    if (authorsStr) parts.push(authorsStr.replace(/\.$/, '') + '.');
    parts.push(year);
    parts.push(title + '.');

    if (journal) {
      var venue = journal;
      if (vol) {
        venue += ', ' + vol;
        if (issue) venue += '(' + issue + ')';
      } else if (issue) {
        venue += ', (' + issue + ')';
      }
      if (pages) venue += ', ' + pages;
      parts.push(venue + '.');
    }
    if (doi) {
      parts.push('https://doi.org/' + doi);
    }
    return parts.join(' ').replace(/\.\./g, '.').trim();
  }

  function makeBibKey(paper) {
    var first = (paper.authors && paper.authors[0]) || 'anon';
    var surname = first.split(/[\s,]+/).pop() || 'ref';
    surname = surname.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'ref';
    var yr = paper.year || 'nd';
    var titleWord = (paper.title || 'paper')
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)[0] || 'art';
    titleWord = titleWord.toLowerCase();
    return surname + yr + titleWord;
  }

  function formatBibTeX(paper) {
    if (!paper) return '';
    var key = makeBibKey(paper);
    var lines = ['@article{' + key + ','];
    lines.push('  title = {' + cleanTitle(paper.title) + '},');
    if (Array.isArray(paper.authors) && paper.authors.length > 0) {
      lines.push('  author = {' + paper.authors.join(' and ') + '},');
    }
    if (paper.journal) lines.push('  journal = {' + paper.journal + '},');
    if (paper.year) lines.push('  year = {' + paper.year + '},');
    if (paper.volume) lines.push('  volume = {' + paper.volume + '},');
    if (paper.issue) lines.push('  number = {' + paper.issue + '},');
    if (paper.pages) lines.push('  pages = {' + paper.pages + '},');
    var doi = cleanDOI(paper.doi);
    if (doi) lines.push('  doi = {' + doi + '},');
    if (paper.url) lines.push('  url = {' + paper.url + '},');
    lines.push('}');
    return lines.join('\n');
  }

  function formatRIS(paper) {
    if (!paper) return '';
    var lines = ['TY  - JOUR'];
    lines.push('TI  - ' + cleanTitle(paper.title));
    if (Array.isArray(paper.authors)) {
      paper.authors.forEach(function (a) {
        if (a) lines.push('AU  - ' + a);
      });
    }
    if (paper.journal) lines.push('JO  - ' + paper.journal);
    if (paper.year) lines.push('PY  - ' + paper.year);
    if (paper.volume) lines.push('VL  - ' + paper.volume);
    if (paper.issue) lines.push('IS  - ' + paper.issue);
    if (paper.pages) {
      var p = String(paper.pages).split(/[-–]/);
      if (p[0]) lines.push('SP  - ' + p[0].trim());
      if (p[1]) lines.push('EP  - ' + p[1].trim());
    }
    var doi = cleanDOI(paper.doi);
    if (doi) lines.push('DO  - ' + doi);
    if (paper.url) lines.push('UR  - ' + paper.url);
    if (paper.abstract) lines.push('AB  - ' + String(paper.abstract).replace(/\s+/g, ' ').trim());
    lines.push('ER  - ');
    return lines.join('\n');
  }

  function formatByType(paper, format, index) {
    if (format === 'apa') return formatAPA(paper);
    if (format === 'bibtex') return formatBibTeX(paper);
    if (format === 'ris') return formatRIS(paper);
    return formatGBT7714(paper, index);
  }

  function formatBatchGBT7714(papers) {
    if (!Array.isArray(papers)) return '';
    return papers
      .map(function (p, i) {
        return formatGBT7714(p, i + 1);
      })
      .join('\n');
  }

  LitApp.Citation = {
    cleanDOI: cleanDOI,
    isPaperChinese: isPaperChinese,
    formatGBT7714: formatGBT7714,
    formatAPA: formatAPA,
    formatBibTeX: formatBibTeX,
    formatRIS: formatRIS,
    formatByType: formatByType,
    formatBatchGBT7714: formatBatchGBT7714
  };
})(window);
