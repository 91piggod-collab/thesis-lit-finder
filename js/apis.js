(function (root) {
  'use strict';

  var LitApp = (root.LitApp = root.LitApp || {});

  var DISCIPLINE_FIELD_MAP = {
    agri_vet: '11|34',
    medicine: '27',
    life: '13',
    env: '23',
    cs_ai: '17'
  };

  var JOURNAL_PRESETS = {
    top_all: {
      label: '顶刊合集',
      issns: [
        '0028-0836', '0140-6736', '0036-8075', '0092-8674',
        '0028-4793', '0027-8424', '0098-7484', '0959-8138',
        '1078-8956', '2041-1723', '1550-4131', '2375-2548'
      ],
      pubmed:
        '("Nature"[Journal] OR "Lancet"[Journal] OR "Science"[Journal] OR "Cell"[Journal] OR "N Engl J Med"[Journal] OR "JAMA"[Journal] OR "BMJ"[Journal] OR "Proc Natl Acad Sci U S A"[Journal] OR "Nat Med"[Journal] OR "Nat Commun"[Journal] OR "Cell Metab"[Journal] OR "Sci Adv"[Journal])'
    },
    nature: {
      label: 'Nature 及子刊',
      issns: [
        '0028-0836', '1078-8956', '2041-1723', '2058-5276',
        '2522-5812', '1061-4036', '1087-0156', '2662-1355'
      ],
      pubmed:
        '("Nature"[Journal] OR "Nat Med"[Journal] OR "Nat Commun"[Journal] OR "Nat Microbiol"[Journal] OR "Nat Metab"[Journal] OR "Nat Genet"[Journal] OR "Nat Biotechnol"[Journal] OR "Nat Food"[Journal])'
    },
    lancet: {
      label: 'The Lancet 及子刊',
      issns: [
        '0140-6736', '1473-3099', '2468-2667', '2542-5196',
        '2213-8587', '1470-2045', '2214-109X'
      ],
      pubmed:
        '("Lancet"[Journal] OR "Lancet Infect Dis"[Journal] OR "Lancet Public Health"[Journal] OR "Lancet Planet Health"[Journal] OR "Lancet Diabetes Endocrinol"[Journal] OR "Lancet Oncol"[Journal] OR "Lancet Glob Health"[Journal])'
    },
    science: {
      label: 'Science 及子刊',
      issns: ['0036-8075', '2375-2548', '1946-6234'],
      pubmed: '("Science"[Journal] OR "Sci Adv"[Journal] OR "Sci Transl Med"[Journal])'
    },
    cell: {
      label: 'Cell 及子刊',
      issns: ['0092-8674', '1550-4131', '1931-3128'],
      pubmed: '("Cell"[Journal] OR "Cell Metab"[Journal] OR "Cell Host Microbe"[Journal])'
    },
    med4: {
      label: '四大医学顶刊',
      issns: ['0140-6736', '0028-4793', '0098-7484', '0959-8138'],
      pubmed: '("Lancet"[Journal] OR "N Engl J Med"[Journal] OR "JAMA"[Journal] OR "BMJ"[Journal])'
    }
  };

  function getTopJournalTag(journalName) {
    var name = String(journalName || '').trim().toLowerCase().replace(/^the\s+/, '');
    if (!name) return '';
    if (name === 'nature' || /^nature\s+/.test(name) || /^nat\.?\s+/.test(name)) return '《自然》顶刊';
    if (name === 'lancet' || /^lancet\s+/.test(name)) return '《柳叶刀》顶刊';
    if (name === 'science' || /^science\s+(advances|translational medicine|immunology|signaling)/.test(name) || /^sci\.?\s+(adv|transl)/.test(name)) return '《科学》顶刊';
    if (name === 'cell' || /^cell\s+(metabolism|host\s*&?\s*microbe|stem cell|reports|systems|genomics)/.test(name)) return '《细胞》顶刊';
    if (name.indexOf('new england journal of medicine') !== -1 || name === 'n engl j med' || name === 'nejm') return '《新英格兰医学》顶刊';
    if (name === 'jama' || /^jama\s+/.test(name)) return 'JAMA 顶刊';
    if (name === 'bmj' || name.indexOf('british medical journal') !== -1) return 'BMJ 顶刊';
    if (name === 'pnas' || name.indexOf('proceedings of the national academy of sciences') !== -1) return 'PNAS 顶刊';
    return '';
  }

  var JOURNAL_ZH_MAP = [
    { re: /^nature$/i, zh: '《自然》' },
    { re: /^nature communications$/i, zh: '《自然·通讯》' },
    { re: /^nature medicine$/i, zh: '《自然·医学》' },
    { re: /^nature microbiology$/i, zh: '《自然·微生物学》' },
    { re: /^nature metabolism$/i, zh: '《自然·代谢》' },
    { re: /^nature genetics$/i, zh: '《自然·遗传学》' },
    { re: /^nature biotechnology$/i, zh: '《自然·生物技术》' },
    { re: /^nature food$/i, zh: '《自然·食品》' },
    { re: /^nature immunology$/i, zh: '《自然·免疫学》' },
    { re: /^nature aging$/i, zh: '《自然·衰老》' },
    { re: /^nature reviews\s+/i, zh: '《自然·综述》' },
    { re: /^(the\s+)?lancet$/i, zh: '《柳叶刀》' },
    { re: /^(the\s+)?lancet infectious diseases$/i, zh: '《柳叶刀·传染病》' },
    { re: /^(the\s+)?lancet public health$/i, zh: '《柳叶刀·公共卫生》' },
    { re: /^(the\s+)?lancet planetary health$/i, zh: '《柳叶刀·星球健康》' },
    { re: /^(the\s+)?lancet oncology$/i, zh: '《柳叶刀·肿瘤学》' },
    { re: /^(the\s+)?lancet diabetes/i, zh: '《柳叶刀·糖尿病与内分泌》' },
    { re: /^(the\s+)?lancet global health$/i, zh: '《柳叶刀·全球健康》' },
    { re: /^science$/i, zh: '《科学》' },
    { re: /^science advances$/i, zh: '《科学·进展》' },
    { re: /^science translational medicine$/i, zh: '《科学·转化医学》' },
    { re: /^science immunology$/i, zh: '《科学·免疫学》' },
    { re: /^cell$/i, zh: '《细胞》' },
    { re: /^cell metabolism$/i, zh: '《细胞·代谢》' },
    { re: /^cell host\s*(&|and)\s*microbe$/i, zh: '《细胞·宿主与微生物》' },
    { re: /^cell stem cell$/i, zh: '《细胞·干细胞》' },
    { re: /^cell reports$/i, zh: '《细胞·报告》' },
    { re: /^(the\s+)?new england journal of medicine$|^n engl j med$|^nejm$/i, zh: '《新英格兰医学杂志》' },
    { re: /^proceedings of the national academy of sciences|^pnas$/i, zh: '《美国科学院院刊》' },
    { re: /^jama$/i, zh: '《美国医学会杂志》' },
    { re: /^bmj$|^british medical journal$/i, zh: '《英国医学杂志》' }
  ];

  function formatJournalDisplay(journalName) {
    var clean = String(journalName || '').trim();
    if (!clean) return '';
    for (var i = 0; i < JOURNAL_ZH_MAP.length; i++) {
      if (JOURNAL_ZH_MAP[i].re.test(clean)) {
        return JOURNAL_ZH_MAP[i].zh + '（' + clean + '）';
      }
    }
    return clean;
  }

  function normalizeFriendlyError(err) {
    var msg = String((err && err.message) || '');
    if (/failed to fetch|networkerror|load failed|cors/i.test(msg)) {
      return '连接超时或网络波动，已自动展示其余数据库结果';
    }
    if (/http 429/i.test(msg) || /限流/.test(msg)) {
      return '请求较频繁暂时限流，稍后重试或填入免费密钥即可';
    }
    return msg || '暂时无法连接，已自动展示其余数据库结果';
  }

  function normalizeDOI(doi) {
    if (!doi) return '';
    return String(doi)
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\/(dx\.)?doi\.org\//, '')
      .replace(/^doi:\s*/, '')
      .trim();
  }

  function normalizeTitleKey(title) {
    return String(title || '')
      .toLowerCase()
      .replace(/<[^>]+>/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '')
      .trim();
  }

  function stripMarkup(text) {
    return String(text || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/<\/?正>|〈正〉/g, '')
      .replace(/^\s*【[^】]{1,12}】\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hasChinese(str) {
    return /[\u4e00-\u9fff]/.test(String(str || ''));
  }

  function detectLang(declared, title) {
    if (declared === 'zh' || declared === 'zho' || declared === 'chi') return 'zh';
    if (declared === 'en' || declared === 'eng') return 'en';
    return hasChinese(title) ? 'zh' : 'en';
  }

  function buildPaperId(paper) {
    var doi = normalizeDOI(paper.doi);
    if (doi) return 'doi:' + doi;
    if (paper.pmid) return 'pmid:' + String(paper.pmid).trim();
    if (paper.sourceId) return paper.source + ':' + paper.sourceId;
    var tk = normalizeTitleKey(paper.title);
    return 'title:' + (tk || Math.random().toString(36).slice(2));
  }

  function reconstructOpenAlexAbstract(inverted) {
    if (!inverted || typeof inverted !== 'object') return '';
    var pairs = [];
    var words = Object.keys(inverted);
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var positions = inverted[w];
      if (!Array.isArray(positions)) continue;
      for (var j = 0; j < positions.length; j++) {
        pairs.push([positions[j], w]);
      }
    }
    if (pairs.length === 0) return '';
    pairs.sort(function (a, b) {
      return a[0] - b[0];
    });
    return pairs
      .map(function (p) {
        return p[1];
      })
      .join(' ')
      .replace(/<\/?正>|〈正〉|&lt;\/?正&gt;/g, '')
      .replace(/\s+/g, ' ')
      .replace(/([\u4e00-\u9fff，。；：、！？（）])\s+(?=[\u4e00-\u9fff，。；：、！？（）])/g, '$1')
      .trim();
  }

  function parseOpenAlexWork(w) {
    if (!w) return null;
    var title = stripMarkup(w.title || '');
    if (!title) return null;

    var authors = Array.isArray(w.authorships)
      ? w.authorships
          .map(function (a) {
            return (a && a.author && a.author.display_name) || a.raw_author_name || '';
          })
          .filter(Boolean)
      : [];

    var loc = w.primary_location || {};
    var src = loc.source || {};
    var bib = w.biblio || {};
    var pages = '';
    if (bib.first_page && bib.last_page) {
      pages = bib.first_page === bib.last_page ? bib.first_page : bib.first_page + '-' + bib.last_page;
    } else if (bib.first_page) {
      pages = bib.first_page;
    }

    var doi = normalizeDOI(w.doi || '');
    var oa = w.open_access || {};
    var pdfUrl = '';
    if (loc.pdf_url) pdfUrl = loc.pdf_url;
    else if (oa.oa_url) pdfUrl = oa.oa_url;

    var url =
      (doi ? 'https://doi.org/' + doi : '') ||
      loc.landing_page_url ||
      w.id ||
      '';

    var paper = {
      source: 'openalex',
      sources: ['openalex'],
      sourceId: w.id ? String(w.id).split('/').pop() : '',
      title: title,
      authors: authors,
      journal: src.display_name || '',
      year: w.publication_year || null,
      volume: bib.volume || '',
      issue: bib.issue || '',
      pages: pages,
      doi: doi,
      pmid: '',
      pmcid: '',
      citedBy: typeof w.cited_by_count === 'number' ? w.cited_by_count : null,
      isOA: Boolean(oa.is_oa || loc.is_oa),
      pdfUrl: pdfUrl,
      url: url,
      language: detectLang(w.language, title),
      abstract: reconstructOpenAlexAbstract(w.abstract_inverted_index)
    };
    paper.id = buildPaperId(paper);
    return paper;
  }

  async function fetchOpenAlexSingle(params) {
    var query = String(params.query || '').trim();
    if (!query) return { papers: [], total: 0 };

    var url = new URL('https://api.openalex.org/works');
    url.searchParams.set('search', query);
    url.searchParams.set('page', String(params.page || 1));
    url.searchParams.set('per-page', String(params.perPage || 15));
    url.searchParams.set(
      'select',
      'id,doi,title,publication_year,cited_by_count,authorships,primary_location,open_access,abstract_inverted_index,biblio,type,language'
    );

    var filters = [];
    if (params.yearFrom && params.yearTo) {
      filters.push('publication_year:' + params.yearFrom + '-' + params.yearTo);
    } else if (params.yearFrom) {
      filters.push('publication_year:>' + (Number(params.yearFrom) - 1));
    } else if (params.yearTo) {
      filters.push('publication_year:<' + (Number(params.yearTo) + 1));
    }
    if (params.oaOnly) {
      filters.push('open_access.is_oa:true');
    }
    if (params.lang === 'zh' || params.lang === 'en') {
      filters.push('language:' + params.lang);
    }
    var scope = params.disciplineScope || (params.disciplineFocus ? 'agri_vet' : 'all');
    if (DISCIPLINE_FIELD_MAP[scope]) {
      filters.push('primary_topic.field.id:' + DISCIPLINE_FIELD_MAP[scope]);
    }
    var jPreset = params.journalFilter && JOURNAL_PRESETS[params.journalFilter];
    if (jPreset) {
      filters.push('primary_location.source.issn:' + jPreset.issns.join('|'));
    }
    if (filters.length > 0) {
      url.searchParams.set('filter', filters.join(','));
    }

    if (params.sort === 'newest') {
      url.searchParams.set('sort', 'publication_date:desc');
    } else if (params.sort === 'cited') {
      url.searchParams.set('sort', 'cited_by_count:desc');
    }

    if (params.apiKey) {
      url.searchParams.set('api_key', String(params.apiKey).trim());
    }

    var res = await fetch(url.toString(), { signal: params.signal });
    if (res.status === 429) {
      throw new Error('OpenAlex 当前请求达到限流，可在设置中填入免费 API Key 或稍后重试');
    }
    if (!res.ok) {
      throw new Error('OpenAlex 请求失败 (HTTP ' + res.status + ')');
    }
    var data = await res.json();
    var items = Array.isArray(data.results) ? data.results.map(parseOpenAlexWork).filter(Boolean) : [];
    var total = data.meta && typeof data.meta.count === 'number' ? data.meta.count : items.length;
    return { papers: items, total: total };
  }

  async function searchOpenAlex(opts) {
    var raw = String(opts.rawQuery || '').trim();
    var en = String(opts.enQuery || '').trim();
    var mode = opts.searchMode || 'bilingual';
    var hasJournalFilter = Boolean(opts.journalFilter && JOURNAL_PRESETS[opts.journalFilter]);

    var queries = [];
    if (mode === 'en') {
      queries.push(en || raw);
    } else if (hasJournalFilter && en && mode !== 'raw') {
      // 国际顶刊均为英文，开启顶刊筛选时直接用英文词提高命中率
      queries.push(en);
    } else if (mode === 'raw' || !hasChinese(raw) || !en || en.toLowerCase() === raw.toLowerCase()) {
      queries.push(raw || en);
    } else {
      // 双语联搜：并行查中文 + 英文
      if (opts.lang === 'zh') {
        queries.push(raw);
      } else if (opts.lang === 'en') {
        queries.push(en);
      } else {
        queries.push(raw, en);
      }
    }

    queries = Array.from(new Set(queries.filter(Boolean)));
    if (queries.length === 0) {
      return { papers: [], total: 0, hasMore: false };
    }

    var perEach = queries.length > 1 ? Math.max(8, Math.ceil((opts.perPage || 15) * 0.7)) : opts.perPage || 15;
    var settled = await Promise.allSettled(
      queries.map(function (q) {
        return fetchOpenAlexSingle({
          query: q,
          page: opts.page || 1,
          perPage: perEach,
          yearFrom: opts.yearFrom,
          yearTo: opts.yearTo,
          oaOnly: opts.oaOnly,
          lang: opts.lang,
          disciplineScope: opts.disciplineScope,
          disciplineFocus: opts.disciplineFocus,
          journalFilter: opts.journalFilter,
          sort: opts.sort,
          apiKey: opts.apiKey,
          signal: opts.signal
        });
      })
    );

    var okResults = [];
    var firstErr = null;
    for (var i = 0; i < settled.length; i++) {
      if (settled[i].status === 'fulfilled') okResults.push(settled[i].value);
      else if (!firstErr) firstErr = settled[i].reason;
    }

    if (okResults.length === 0) {
      throw firstErr || new Error('OpenAlex 查询失败');
    }

    var papers = [];
    var total = 0;
    for (var r = 0; r < okResults.length; r++) {
      papers = papers.concat(okResults[r].papers);
      total += okResults[r].total || 0;
    }

    return {
      papers: dedupePapers(papers),
      total: total,
      hasMore: (opts.page || 1) * perEach < total
    };
  }

  function getFirstText(parent, tagName) {
    if (!parent) return '';
    var el = parent.getElementsByTagName(tagName)[0];
    return el ? String(el.textContent || '').trim() : '';
  }

  function parsePubMedXML(xmlText) {
    if (typeof DOMParser === 'undefined') return [];
    var parser = new DOMParser();
    var doc = parser.parseFromString(xmlText, 'text/xml');
    var articles = doc.getElementsByTagName('PubmedArticle');
    var results = [];

    for (var i = 0; i < articles.length; i++) {
      var node = articles[i];
      var med = node.getElementsByTagName('MedlineCitation')[0];
      if (!med) continue;
      var pmid = getFirstText(med, 'PMID');
      var article = med.getElementsByTagName('Article')[0];
      if (!article) continue;

      var title = stripMarkup(getFirstText(article, 'ArticleTitle'));
      if (!title) continue;

      // 摘要支持分段 Label
      var absNodes = article.getElementsByTagName('AbstractText');
      var absParts = [];
      for (var a = 0; a < absNodes.length; a++) {
        var label = absNodes[a].getAttribute('Label');
        var txt = stripMarkup(absNodes[a].textContent || '');
        if (!txt) continue;
        absParts.push(label ? label + ': ' + txt : txt);
      }
      var abstract = absParts.join(' ');

      // 作者
      var authorNodes = article.getElementsByTagName('Author');
      var authors = [];
      for (var j = 0; j < authorNodes.length; j++) {
        var au = authorNodes[j];
        var last = getFirstText(au, 'LastName');
        var fore = getFirstText(au, 'ForeName');
        var collective = getFirstText(au, 'CollectiveName');
        if (last && fore) authors.push(fore + ' ' + last);
        else if (last) authors.push(last);
        else if (collective) authors.push(collective);
      }

      var journalNode = article.getElementsByTagName('Journal')[0];
      var journal = journalNode ? getFirstText(journalNode, 'Title') : '';
      var journalIssue = journalNode ? journalNode.getElementsByTagName('JournalIssue')[0] : null;
      var volume = journalIssue ? getFirstText(journalIssue, 'Volume') : '';
      var issue = journalIssue ? getFirstText(journalIssue, 'Issue') : '';

      var yearStr = '';
      if (journalIssue) {
        var pubDate = journalIssue.getElementsByTagName('PubDate')[0];
        if (pubDate) {
          yearStr = getFirstText(pubDate, 'Year');
          if (!yearStr) {
            var md = getFirstText(pubDate, 'MedlineDate');
            var ym = md.match(/\b(19|20)\d{2}\b/);
            if (ym) yearStr = ym[0];
          }
        }
      }
      var year = yearStr ? Number(yearStr) : null;
      var pages = getFirstText(article, 'MedlinePgn');

      // ArticleId (doi / pmc)
      var doi = '';
      var pmcid = '';
      var pubData = node.getElementsByTagName('PubmedData')[0];
      if (pubData) {
        var aidNodes = pubData.getElementsByTagName('ArticleId');
        for (var k = 0; k < aidNodes.length; k++) {
          var idType = aidNodes[k].getAttribute('IdType');
          var val = String(aidNodes[k].textContent || '').trim();
          if (idType === 'doi' && !doi) doi = normalizeDOI(val);
          if (idType === 'pmc' && !pmcid) pmcid = val;
        }
      }

      var langNode = getFirstText(article, 'Language');
      var isOA = Boolean(pmcid);
      var pdfUrl = pmcid ? 'https://pmc.ncbi.nlm.nih.gov/articles/' + pmcid + '/' : '';
      var url = pmid
        ? 'https://pubmed.ncbi.nlm.nih.gov/' + pmid + '/'
        : doi
        ? 'https://doi.org/' + doi
        : '';

      var paper = {
        source: 'pubmed',
        sources: ['pubmed'],
        sourceId: pmid,
        title: title,
        authors: authors,
        journal: journal,
        year: year,
        volume: volume,
        issue: issue,
        pages: pages,
        doi: doi,
        pmid: pmid,
        pmcid: pmcid,
        citedBy: null,
        isOA: isOA,
        pdfUrl: pdfUrl,
        url: url,
        language: detectLang(langNode, title),
        abstract: abstract
      };
      paper.id = buildPaperId(paper);
      results.push(paper);
    }

    return results;
  }

  async function searchPubMed(opts) {
    var raw = String(opts.rawQuery || '').trim();
    var en = String(opts.enQuery || '').trim();
    var mode = opts.searchMode || 'bilingual';

    var q = '';
    if (mode === 'raw' && !hasChinese(raw)) q = raw;
    else if (en) q = en;
    else if (!hasChinese(raw)) q = raw;

    if (!q) {
      return {
        papers: [],
        total: 0,
        hasMore: false,
        note: 'PubMed 仅支持英文检索词'
      };
    }

    var terms = ['(' + q + ')'];
    var scope = opts.disciplineScope || (opts.disciplineFocus ? 'agri_vet' : 'all');
    if (scope === 'agri_vet') {
      terms.push(
        '(animal[Title/Abstract] OR livestock[Title/Abstract] OR poultry[Title/Abstract] OR broiler[Title/Abstract] OR pig*[Title/Abstract] OR rabbit*[Title/Abstract] OR cattle[Title/Abstract] OR cow*[Title/Abstract] OR sheep[Title/Abstract] OR goat*[Title/Abstract] OR ruminant*[Title/Abstract] OR veterinary[Title/Abstract] OR nutrition[Title/Abstract] OR feed[Title/Abstract] OR diet[Title/Abstract] OR quail[Title/Abstract] OR aquaculture[Title/Abstract])'
      );
    }
    var jPreset = opts.journalFilter && JOURNAL_PRESETS[opts.journalFilter];
    if (jPreset) {
      terms.push(jPreset.pubmed);
    }
    if (opts.oaOnly) {
      terms.push('"pmc"[Filter]');
    }
    if (opts.yearFrom || opts.yearTo) {
      var y1 = opts.yearFrom ? String(opts.yearFrom) : '1900';
      var y2 = opts.yearTo ? String(opts.yearTo) : '2035';
      terms.push('("' + y1 + '/01/01"[Date - Publication] : "' + y2 + '/12/31"[Date - Publication])');
    }

    var perPage = opts.perPage || 10;
    var page = opts.page || 1;
    var retstart = (page - 1) * perPage;

    var esearchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi');
    esearchUrl.searchParams.set('db', 'pubmed');
    esearchUrl.searchParams.set('retmode', 'json');
    esearchUrl.searchParams.set('term', terms.join(' AND '));
    esearchUrl.searchParams.set('retstart', String(retstart));
    esearchUrl.searchParams.set('retmax', String(perPage));
    if (opts.sort === 'newest') {
      esearchUrl.searchParams.set('sort', 'pub_date');
    }

    var res = await fetch(esearchUrl.toString(), { signal: opts.signal });
    if (!res.ok) {
      throw new Error('PubMed 检索失败 (HTTP ' + res.status + ')');
    }
    var data = await res.json();
    var er = (data && data.esearchresult) || {};
    var idList = Array.isArray(er.idlist) ? er.idlist : [];
    var total = Number(er.count || 0);

    if (idList.length === 0) {
      return { papers: [], total: total, hasMore: false };
    }

    var efetchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi');
    efetchUrl.searchParams.set('db', 'pubmed');
    efetchUrl.searchParams.set('id', idList.join(','));
    efetchUrl.searchParams.set('retmode', 'xml');

    var xmlRes = await fetch(efetchUrl.toString(), { signal: opts.signal });
    if (!xmlRes.ok) {
      throw new Error('PubMed 详情读取失败 (HTTP ' + xmlRes.status + ')');
    }
    var xmlText = await xmlRes.text();
    var papers = parsePubMedXML(xmlText);

    return {
      papers: papers,
      total: total,
      hasMore: retstart + idList.length < total
    };
  }

  function extractCrossrefYear(item) {
    var fields = ['published-print', 'published-online', 'issued', 'created'];
    for (var i = 0; i < fields.length; i++) {
      var obj = item[fields[i]];
      if (obj && obj['date-parts'] && obj['date-parts'][0] && obj['date-parts'][0][0]) {
        return Number(obj['date-parts'][0][0]);
      }
    }
    return null;
  }

  function parseCrossrefItem(item) {
    if (!item) return null;
    var title = Array.isArray(item.title) ? stripMarkup(item.title[0] || '') : '';
    if (!title) return null;

    var authors = Array.isArray(item.author)
      ? item.author
          .map(function (a) {
            if (a.name) return a.name;
            return [a.given || '', a.family || ''].join(' ').trim();
          })
          .filter(Boolean)
      : [];

    var journal = Array.isArray(item['container-title'])
      ? stripMarkup(item['container-title'][0] || '')
      : '';
    var doi = normalizeDOI(item.DOI || '');

    var pdfUrl = '';
    var isOA = false;
    if (Array.isArray(item.license) && item.license.length > 0) {
      for (var l = 0; l < item.license.length; l++) {
        var lu = String(item.license[l].URL || '').toLowerCase();
        if (lu.indexOf('creativecommons.org') !== -1 || lu.indexOf('open') !== -1) {
          isOA = true;
          break;
        }
      }
    }
    if (Array.isArray(item.link)) {
      for (var k = 0; k < item.link.length; k++) {
        var lk = item.link[k];
        if (lk && lk.URL && /pdf/i.test(String(lk['content-type'] || ''))) {
          pdfUrl = lk.URL;
          break;
        }
      }
    }

    var paper = {
      source: 'crossref',
      sources: ['crossref'],
      sourceId: doi,
      title: title,
      authors: authors,
      journal: journal,
      year: extractCrossrefYear(item),
      volume: item.volume || '',
      issue: item.issue || '',
      pages: item.page || '',
      doi: doi,
      pmid: '',
      pmcid: '',
      citedBy: typeof item['is-referenced-by-count'] === 'number' ? item['is-referenced-by-count'] : null,
      isOA: isOA,
      pdfUrl: pdfUrl,
      url: doi ? 'https://doi.org/' + doi : item.URL || '',
      language: detectLang(item.language, title),
      abstract: stripMarkup(item.abstract || '')
    };
    paper.id = buildPaperId(paper);
    return paper;
  }

  async function searchCrossref(opts) {
    var raw = String(opts.rawQuery || '').trim();
    var en = String(opts.enQuery || '').trim();
    var mode = opts.searchMode || 'bilingual';

    var q = '';
    if (mode === 'en') q = en || raw;
    else if (mode === 'raw') q = raw || en;
    else if (opts.lang === 'zh') q = raw || en;
    else q = en || raw;

    if (!q) return { papers: [], total: 0, hasMore: false };

    var perPage = opts.perPage || 10;
    var page = opts.page || 1;
    var offset = (page - 1) * perPage;

    var url = new URL('https://api.crossref.org/works');
    url.searchParams.set('query', q);
    url.searchParams.set('rows', String(perPage));
    url.searchParams.set('offset', String(offset));
    url.searchParams.set('mailto', 'thesis-lit-finder@example.com');

    var filters = ['type:journal-article'];
    var jPreset = opts.journalFilter && JOURNAL_PRESETS[opts.journalFilter];
    if (jPreset) {
      jPreset.issns.forEach(function (issn) {
        filters.push('issn:' + issn);
      });
    }
    if (opts.yearFrom) filters.push('from-pub-date:' + opts.yearFrom);
    if (opts.yearTo) filters.push('until-pub-date:' + opts.yearTo);
    url.searchParams.set('filter', filters.join(','));

    if (opts.sort === 'newest') {
      url.searchParams.set('sort', 'published');
      url.searchParams.set('order', 'desc');
    } else if (opts.sort === 'cited') {
      url.searchParams.set('sort', 'is-referenced-by-count');
      url.searchParams.set('order', 'desc');
    }

    var res = await fetch(url.toString(), { signal: opts.signal });
    if (!res.ok) {
      throw new Error('Crossref 检索失败 (HTTP ' + res.status + ')');
    }
    var data = await res.json();
    var msg = (data && data.message) || {};
    var items = Array.isArray(msg.items) ? msg.items.map(parseCrossrefItem).filter(Boolean) : [];
    var total = typeof msg['total-results'] === 'number' ? msg['total-results'] : items.length;

    return {
      papers: items,
      total: total,
      hasMore: offset + items.length < total
    };
  }

  function mergePaper(base, extra) {
    var sources = Array.from(new Set((base.sources || [base.source]).concat(extra.sources || [extra.source])));
    var merged = Object.assign({}, base, { sources: sources });

    if (!merged.abstract && extra.abstract) merged.abstract = extra.abstract;
    if (!merged.journal && extra.journal) merged.journal = extra.journal;
    if (!merged.volume && extra.volume) merged.volume = extra.volume;
    if (!merged.issue && extra.issue) merged.issue = extra.issue;
    if (!merged.pages && extra.pages) merged.pages = extra.pages;
    if (!merged.doi && extra.doi) merged.doi = extra.doi;
    if (!merged.pmid && extra.pmid) merged.pmid = extra.pmid;
    if (!merged.pmcid && extra.pmcid) merged.pmcid = extra.pmcid;
    if (!merged.pdfUrl && extra.pdfUrl) merged.pdfUrl = extra.pdfUrl;
    if (!merged.isOA && extra.isOA) merged.isOA = true;
    if (!merged.year && extra.year) merged.year = extra.year;
    if ((merged.authors || []).length < (extra.authors || []).length) merged.authors = extra.authors;

    var c1 = typeof merged.citedBy === 'number' ? merged.citedBy : -1;
    var c2 = typeof extra.citedBy === 'number' ? extra.citedBy : -1;
    if (c2 > c1) merged.citedBy = extra.citedBy;

    return merged;
  }

  function dedupePapers(papers) {
    var byKey = new Map();
    var order = [];

    for (var i = 0; i < papers.length; i++) {
      var p = papers[i];
      if (!p) continue;
      var doiKey = p.doi ? 'doi:' + normalizeDOI(p.doi) : '';
      var titleKey = p.title ? 't:' + normalizeTitleKey(p.title) : '';
      var matchKey = '';

      if (doiKey && byKey.has(doiKey)) matchKey = doiKey;
      else if (titleKey && byKey.has(titleKey)) matchKey = titleKey;

      if (matchKey) {
        var merged = mergePaper(byKey.get(matchKey), p);
        byKey.set(matchKey, merged);
        if (doiKey) byKey.set(doiKey, merged);
        if (titleKey) byKey.set(titleKey, merged);
      } else {
        var primaryKey = doiKey || titleKey || p.id;
        byKey.set(primaryKey, p);
        if (doiKey) byKey.set(doiKey, p);
        if (titleKey) byKey.set(titleKey, p);
        order.push(primaryKey);
      }
    }

    return order.map(function (k) {
      return byKey.get(k);
    });
  }

  function sortPapers(papers, sort) {
    var list = papers.slice();
    if (sort === 'newest') {
      list.sort(function (a, b) {
        var ya = Number(a.year || 0);
        var yb = Number(b.year || 0);
        if (yb !== ya) return yb - ya;
        return Number(b.citedBy || 0) - Number(a.citedBy || 0);
      });
    } else if (sort === 'cited') {
      list.sort(function (a, b) {
        var ca = Number(a.citedBy || -1);
        var cb = Number(b.citedBy || -1);
        if (cb !== ca) return cb - ca;
        return Number(b.year || 0) - Number(a.year || 0);
      });
    } else {
      // 综合相关：优先有摘要、多源命中，同时保留接口相关度顺序
      list.sort(function (a, b) {
        var scoreA = ((a.sources || []).length > 1 ? 2 : 0) + (a.abstract ? 1 : 0) + (a.isOA ? 0.5 : 0);
        var scoreB = ((b.sources || []).length > 1 ? 2 : 0) + (b.abstract ? 1 : 0) + (b.isOA ? 0.5 : 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return 0;
      });
    }
    return list;
  }

  async function searchAll(opts) {
    var enabled = opts.sources || { openalex: true, pubmed: true, crossref: true };
    var sourceStats = {
      openalex: { enabled: Boolean(enabled.openalex), ok: false, count: 0, total: 0, error: '' },
      pubmed: { enabled: Boolean(enabled.pubmed), ok: false, count: 0, total: 0, error: '' },
      crossref: { enabled: Boolean(enabled.crossref), ok: false, count: 0, total: 0, error: '' }
    };

    var tasks = [];
    if (enabled.openalex) {
      tasks.push({ key: 'openalex', promise: searchOpenAlex(opts) });
    }
    if (enabled.pubmed) {
      tasks.push({ key: 'pubmed', promise: searchPubMed(opts) });
    }
    if (enabled.crossref) {
      tasks.push({ key: 'crossref', promise: searchCrossref(opts) });
    }

    var settled = await Promise.allSettled(
      tasks.map(function (t) {
        return t.promise;
      })
    );

    var combined = [];
    var hasMore = false;

    for (var i = 0; i < tasks.length; i++) {
      var key = tasks[i].key;
      var s = settled[i];
      if (s.status === 'fulfilled') {
        var val = s.value;
        sourceStats[key].ok = true;
        sourceStats[key].count = val.papers.length;
        sourceStats[key].total = val.total || 0;
        if (val.note) sourceStats[key].note = val.note;
        if (val.hasMore) hasMore = true;
        combined = combined.concat(val.papers);
      } else {
        var err = s.reason;
        if (err && err.name === 'AbortError') {
          throw err;
        }
        sourceStats[key].ok = false;
        sourceStats[key].error = normalizeFriendlyError(err);
      }
    }

    // 统一去重 & 应用前端二次筛选（保证 Crossref/PubMed 严格尊重 OA/语言/年份）
    var deduped = dedupePapers(combined).filter(function (p) {
      if (opts.oaOnly && !p.isOA && !p.pdfUrl) return false;
      if (opts.lang === 'zh' && p.language !== 'zh') return false;
      if (opts.lang === 'en' && p.language !== 'en') return false;
      if (opts.yearFrom && p.year && Number(p.year) < Number(opts.yearFrom)) return false;
      if (opts.yearTo && p.year && Number(p.year) > Number(opts.yearTo)) return false;
      return true;
    });

    return {
      papers: sortPapers(deduped, opts.sort || 'relevance'),
      sourceStats: sourceStats,
      hasMore: hasMore
    };
  }

  LitApp.APIs = {
    DISCIPLINE_FIELD_MAP: DISCIPLINE_FIELD_MAP,
    JOURNAL_PRESETS: JOURNAL_PRESETS,
    getTopJournalTag: getTopJournalTag,
    formatJournalDisplay: formatJournalDisplay,
    normalizeDOI: normalizeDOI,
    reconstructOpenAlexAbstract: reconstructOpenAlexAbstract,
    parseOpenAlexWork: parseOpenAlexWork,
    parsePubMedXML: parsePubMedXML,
    parseCrossrefItem: parseCrossrefItem,
    dedupePapers: dedupePapers,
    searchOpenAlex: searchOpenAlex,
    searchPubMed: searchPubMed,
    searchCrossref: searchCrossref,
    searchAll: searchAll
  };
})(window);
