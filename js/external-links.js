(function (root) {
  'use strict';

  var LitApp = (root.LitApp = root.LitApp || {});

  function buildLinks(opts) {
    var zh = String((opts && opts.zhQuery) || '').trim();
    var en = String((opts && opts.enQuery) || '').trim();
    var primaryZh = zh || en;
    var primaryEn = en || zh;

    return [
      {
        id: 'cnki',
        name: '知网 CNKI',
        shortNote: '中文核心',
        langType: 'zh',
        url: primaryZh
          ? 'https://kns.cnki.net/kns8s/defaultresult/index?kw=' + encodeURIComponent(primaryZh)
          : 'https://kns.cnki.net/'
      },
      {
        id: 'wanfang',
        name: '万方数据',
        shortNote: '学位/期刊',
        langType: 'zh',
        url: primaryZh
          ? 'https://s.wanfangdata.com.cn/paper?q=' + encodeURIComponent(primaryZh)
          : 'https://www.wanfangdata.com.cn/'
      },
      {
        id: 'cqvip',
        name: '维普期刊',
        shortNote: '中文期刊',
        langType: 'zh',
        url: primaryZh
          ? 'https://qikan.cqvip.com/Qikan/Search/Index?key=' + encodeURIComponent(primaryZh)
          : 'https://qikan.cqvip.com/'
      },
      {
        id: 'baidu',
        name: '百度学术',
        shortNote: '聚合',
        langType: 'zh',
        url: primaryZh
          ? 'https://xueshu.baidu.com/s?wd=' + encodeURIComponent(primaryZh)
          : 'https://xueshu.baidu.com/'
      },
      {
        id: 'scholar',
        name: 'Google Scholar',
        shortNote: '全球',
        langType: 'en',
        url: primaryEn
          ? 'https://scholar.google.com/scholar?q=' + encodeURIComponent(primaryEn)
          : 'https://scholar.google.com/'
      },
      {
        id: 'sciencedirect',
        name: 'ScienceDirect',
        shortNote: '爱思唯尔',
        langType: 'en',
        url: primaryEn
          ? 'https://www.sciencedirect.com/search?qs=' + encodeURIComponent(primaryEn)
          : 'https://www.sciencedirect.com/'
      },
      {
        id: 'pubmed',
        name: 'PubMed 官网',
        shortNote: '生医/农科',
        langType: 'en',
        url: primaryEn
          ? 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(primaryEn)
          : 'https://pubmed.ncbi.nlm.nih.gov/'
      },
      {
        id: 'nature',
        name: 'Nature 官网',
        shortNote: '顶刊直达',
        langType: 'en',
        url: primaryEn
          ? 'https://www.nature.com/search?q=' + encodeURIComponent(primaryEn)
          : 'https://www.nature.com/'
      },
      {
        id: 'lancet',
        name: 'The Lancet 柳叶刀',
        shortNote: '医学顶刊',
        langType: 'en',
        url: primaryEn
          ? 'https://www.thelancet.com/action/doSearch?text1=' + encodeURIComponent(primaryEn)
          : 'https://www.thelancet.com/'
      },
      {
        id: 'wos',
        name: 'Web of Science',
        shortNote: '需校园网',
        langType: 'en',
        url: 'https://www.webofscience.com/wos/woscc/basic-search'
      }
    ];
  }

  LitApp.ExternalLinks = {
    buildLinks: buildLinks
  };
})(window);
