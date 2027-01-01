(function (root) {
  'use strict';

  var LitApp = (root.LitApp = root.LitApp || {});

  // 内置动物科学/动物营养/育种/繁殖/生产/兽医高频中英术语表（约 150 条）
  var BUILTIN_TERMS = [
    // 畜禽与水产物种
    ['肉鸡', 'broiler'],
    ['肉仔鸡', 'broiler chicken'],
    ['白羽肉鸡', 'white-feathered broiler'],
    ['黄羽肉鸡', 'yellow-feathered broiler'],
    ['蛋鸡', 'laying hen'],
    ['产蛋鸡', 'laying hen'],
    ['家禽', 'poultry'],
    ['种鸡', 'breeder chicken'],
    ['肉鸭', 'meat duck'],
    ['蛋鸭', 'laying duck'],
    ['鹅', 'goose'],
    ['鹌鹑', 'quail'],
    ['断奶仔猪', 'weaned piglet'],
    ['仔猪', 'piglet'],
    ['育肥猪', 'finishing pig'],
    ['生长育肥猪', 'growing-finishing pig'],
    ['母猪', 'sow'],
    ['妊娠母猪', 'gestating sow'],
    ['哺乳母猪', 'lactating sow'],
    ['后备母猪', 'gilt'],
    ['公猪', 'boar'],
    ['肉兔', 'meat rabbit'],
    ['獭兔', 'rex rabbit'],
    ['家兔', 'rabbit'],
    ['兔', 'rabbit'],
    ['奶牛', 'dairy cow'],
    ['荷斯坦奶牛', 'Holstein dairy cow'],
    ['肉牛', 'beef cattle'],
    ['犊牛', 'calf'],
    ['反刍动物', 'ruminant'],
    ['绵羊', 'sheep'],
    ['山羊', 'goat'],
    ['羔羊', 'lamb'],
    ['绒山羊', 'cashmere goat'],
    ['奶山羊', 'dairy goat'],
    ['水产动物', 'aquatic animal'],
    ['草鱼', 'grass carp'],
    ['罗非鱼', 'tilapia'],
    ['南美白对虾', 'Litopenaeus vannamei'],
    ['单胃动物', 'monogastric animal'],

    // 饲料与营养
    ['动物营养', 'animal nutrition'],
    ['日粮', 'diet'],
    ['饲粮', 'diet'],
    ['低蛋白日粮', 'low-protein diet'],
    ['无抗日粮', 'antibiotic-free diet'],
    ['全价饲料', 'complete feed'],
    ['粗饲料', 'roughage'],
    ['精饲料', 'concentrate feed'],
    ['青贮饲料', 'silage'],
    ['青贮', 'silage'],
    ['发酵饲料', 'fermented feed'],
    ['饲料添加剂', 'feed additive'],
    ['植物提取物', 'plant extract'],
    ['植物精油', 'essential oil'],
    ['中草药添加剂', 'Chinese herbal additive'],
    ['替抗', 'antibiotic alternative'],
    ['抗生素替代品', 'antibiotic alternative'],
    ['益生菌', 'probiotics'],
    ['益生元', 'prebiotics'],
    ['合生元', 'synbiotics'],
    ['后生元', 'postbiotics'],
    ['乳酸菌', 'Lactobacillus'],
    ['芽孢杆菌', 'Bacillus'],
    ['丁酸梭菌', 'Clostridium butyricum'],
    ['酵母菌', 'yeast'],
    ['酵母培养物', 'yeast culture'],
    ['酶制剂', 'enzyme'],
    ['植酸酶', 'phytase'],
    ['非淀粉多糖', 'non-starch polysaccharide'],
    ['氨基酸', 'amino acid'],
    ['赖氨酸', 'lysine'],
    ['蛋氨酸', 'methionine'],
    ['苏氨酸', 'threonine'],
    ['色氨酸', 'tryptophan'],
    ['精氨酸', 'arginine'],
    ['谷氨酰胺', 'glutamine'],
    ['粗蛋白', 'crude protein'],
    ['粗脂肪', 'ether extract'],
    ['粗纤维', 'crude fiber'],
    ['中性洗涤纤维', 'neutral detergent fiber'],
    ['酸性洗涤纤维', 'acid detergent fiber'],
    ['代谢能', 'metabolizable energy'],
    ['净能', 'net energy'],
    ['表观消化率', 'apparent digestibility'],
    ['养分消化率', 'nutrient digestibility'],
    ['微量元素', 'trace mineral'],
    ['有机微量元素', 'organic trace mineral'],
    ['硒', 'selenium'],
    ['酵母硒', 'selenium yeast'],
    ['维生素', 'vitamin'],
    ['多酚', 'polyphenol'],
    ['黄酮', 'flavonoid'],
    ['白藜芦醇', 'resveratrol'],
    ['姜黄素', 'curcumin'],
    ['槲皮素', 'quercetin'],
    ['褐藻多糖', 'fucoidan'],
    ['多糖', 'polysaccharide'],
    ['寡糖', 'oligosaccharide'],
    ['低聚果糖', 'fructooligosaccharide'],
    ['甘露寡糖', 'mannan-oligosaccharide'],
    ['丁酸钠', 'sodium butyrate'],
    ['短链脂肪酸', 'short-chain fatty acid'],
    ['挥发性脂肪酸', 'volatile fatty acid'],
    ['豆粕', 'soybean meal'],
    ['玉米', 'corn'],
    ['豆粕替代', 'soybean meal replacement'],
    ['霉菌毒素', 'mycotoxin'],
    ['黄曲霉毒素', 'aflatoxin'],
    ['呕吐毒素', 'deoxynivalenol'],
    ['玉米赤霉烯酮', 'zearalenone'],
    ['酸化剂', 'acidifier'],
    ['甜菜碱', 'betaine'],
    ['肉碱', 'carnitine'],

    // 消化道、菌群与瘤胃
    ['肠道菌群', 'gut microbiota'],
    ['肠道微生物', 'gut microbiota'],
    ['盲肠菌群', 'cecal microbiota'],
    ['盲肠', 'cecum'],
    ['瘤胃发酵', 'rumen fermentation'],
    ['瘤胃菌群', 'rumen microbiota'],
    ['瘤胃', 'rumen'],
    ['肠道屏障', 'intestinal barrier'],
    ['肠黏膜', 'intestinal mucosa'],
    ['肠道健康', 'gut health'],
    ['肠道形态', 'intestinal morphology'],
    ['绒毛高度', 'villus height'],
    ['隐窝深度', 'crypt depth'],
    ['紧密连接蛋白', 'tight junction protein'],
    ['甲烷排放', 'methane emission'],
    ['氮排泄', 'nitrogen excretion'],

    // 应激、生理、免疫与病理
    ['热应激', 'heat stress'],
    ['冷应激', 'cold stress'],
    ['氧化应激', 'oxidative stress'],
    ['断奶应激', 'weaning stress'],
    ['运输应激', 'transport stress'],
    ['免疫应激', 'immune stress'],
    ['抗氧化', 'antioxidant'],
    ['抗氧化能力', 'antioxidant capacity'],
    ['免疫功能', 'immune function'],
    ['免疫力', 'immunity'],
    ['免疫调节', 'immunomodulation'],
    ['免疫系统', 'immune system'],
    ['免疫', 'immunity'],
    ['抗体', 'antibody'],
    ['机制', 'mechanism'],
    ['炎症反应', 'inflammatory response'],
    ['炎症', 'inflammation'],
    ['细胞因子', 'cytokine'],
    ['细胞凋亡', 'apoptosis'],
    ['自噬', 'autophagy'],
    ['铁死亡', 'ferroptosis'],
    ['热休克蛋白', 'heat shock protein'],
    ['基因表达', 'gene expression'],
    ['转录组', 'transcriptome'],
    ['代谢组', 'metabolome'],
    ['腹泻', 'diarrhea'],
    ['乳腺炎', 'mastitis'],
    ['球虫', 'coccidia'],
    ['球虫病', 'coccidiosis'],
    ['沙门氏菌', 'Salmonella'],
    ['大肠杆菌', 'Escherichia coli'],
    ['脂肪肝', 'fatty liver'],
    ['酮病', 'ketosis'],
    ['酸中毒', 'acidosis'],
    ['瘤胃酸中毒', 'rumen acidosis'],

    // 生产性能、繁殖、育种与肉品质
    ['生产性能', 'production performance'],
    ['生长性能', 'growth performance'],
    ['料肉比', 'feed conversion ratio'],
    ['日增重', 'average daily gain'],
    ['采食量', 'feed intake'],
    ['屠宰性能', 'slaughter performance'],
    ['胴体品质', 'carcass quality'],
    ['肉品质', 'meat quality'],
    ['蛋品质', 'egg quality'],
    ['肌内脂肪', 'intramuscular fat'],
    ['产奶量', 'milk yield'],
    ['乳品质', 'milk quality'],
    ['乳脂率', 'milk fat'],
    ['乳蛋白', 'milk protein'],
    ['体细胞数', 'somatic cell count'],
    ['繁殖性能', 'reproductive performance'],
    ['孵化率', 'hatchability'],
    ['受精率', 'fertility'],
    ['胚胎发育', 'embryonic development'],
    ['卵母细胞', 'oocyte'],
    ['精液品质', 'semen quality'],
    ['精子活力', 'sperm motility'],
    ['产仔数', 'litter size'],
    ['发情', 'estrus'],
    ['卵巢', 'ovary'],
    ['家畜育种', 'animal breeding'],
    ['遗传力', 'heritability'],
    ['全基因组关联分析', 'GWAS'],
    ['基因组选择', 'genomic selection'],
    ['分子标记', 'molecular marker'],
    ['育种值', 'breeding value'],
    ['动物福利', 'animal welfare'],
    ['环境控制', 'environmental control'],
    ['温湿指数', 'temperature-humidity index'],
    ['规模化兔场', 'large-scale rabbit farm'],
    ['规模化', 'large-scale'],
    ['综述', 'review'],
    ['荟萃分析', 'meta-analysis'],

    // 医学健康、生命科学、运动代谢与跨学科前沿
    ['抗衰老', 'aging'],
    ['衰老', 'aging'],
    ['长寿', 'longevity'],
    ['肿瘤', 'cancer'],
    ['癌症', 'cancer'],
    ['糖尿病', 'diabetes'],
    ['心血管疾病', 'cardiovascular disease'],
    ['心血管', 'cardiovascular'],
    ['高血压', 'hypertension'],
    ['肥胖', 'obesity'],
    ['减脂', 'fat loss'],
    ['肌肉生长', 'muscle hypertrophy'],
    ['肌肥大', 'muscle hypertrophy'],
    ['肌肉量', 'muscle mass'],
    ['抗阻训练', 'resistance training'],
    ['力量训练', 'strength training'],
    ['运动', 'exercise'],
    ['代谢', 'metabolism'],
    ['睡眠', 'sleep'],
    ['抑郁症', 'depression'],
    ['焦虑', 'anxiety'],
    ['阿尔茨海默病', "Alzheimer's disease"],
    ['疫苗', 'vaccine'],
    ['临床试验', 'clinical trial'],
    ['随机对照试验', 'randomized controlled trial'],
    ['公共卫生', 'public health'],
    ['流行病学', 'epidemiology'],
    ['传染病', 'infectious disease'],
    ['耐药性', 'antimicrobial resistance'],
    ['免疫疗法', 'immunotherapy'],
    ['基因编辑', 'gene editing'],
    ['干细胞', 'stem cell'],
    ['类器官', 'organoid'],
    ['单细胞测序', 'single-cell RNA sequencing'],
    ['蛋白质结构', 'protein structure'],
    ['蛋白质', 'protein'],
    ['营养学', 'nutrition'],
    ['肠道微生态', 'gut microbiome'],
    ['人工智能', 'artificial intelligence'],
    ['机器学习', 'machine learning'],
    ['深度学习', 'deep learning'],
    ['大语言模型', 'large language model'],
    ['医疗诊断', 'medical diagnosis'],
    ['气候变化', 'climate change'],
    ['碳中和', 'carbon neutrality'],
    ['微塑料', 'microplastics'],
    ['可持续发展', 'sustainable development'],
    ['生物多样性', 'biodiversity']
  ];

  var zhToEnCache = new Map();
  var enToZhCache = new Map();

  function hasChinese(str) {
    return /[\u4e00-\u9fff]/.test(str || '');
  }

  function getMergedTerms() {
    var custom = [];
    if (LitApp.Storage && typeof LitApp.Storage.getCustomTerms === 'function') {
      custom = LitApp.Storage.getCustomTerms() || [];
    }
    var list = [];
    // 自定义词条优先级更高
    for (var i = 0; i < custom.length; i++) {
      var item = custom[i];
      if (item && item.zh && item.en) {
        list.push([String(item.zh).trim(), String(item.en).trim()]);
      }
    }
    for (var j = 0; j < BUILTIN_TERMS.length; j++) {
      list.push(BUILTIN_TERMS[j]);
    }
    // 最长词优先匹配，避免“肉兔”被拆成“肉”和“兔”
    list.sort(function (a, b) {
      return b[0].length - a[0].length;
    });
    return list;
  }

  function matchLocalTerms(rawQuery) {
    var text = String(rawQuery || '').trim();
    if (!text) return { matchedPairs: [], remainingSegments: [] };

    var terms = getMergedTerms();
    var matchedPairs = [];
    var seenZh = new Set();

    // 按空格/逗号/分号拆成短语，逐段做最长匹配
    var parts = text.split(/[\s,，;；、]+/).filter(Boolean);
    var remaining = [];

    for (var p = 0; p < parts.length; p++) {
      var part = parts[p];
      if (!hasChinese(part)) {
        continue;
      }
      var working = part;
      for (var t = 0; t < terms.length; t++) {
        var zh = terms[t][0];
        var en = terms[t][1];
        if (!zh) continue;
        if (working.indexOf(zh) !== -1) {
          if (!seenZh.has(zh)) {
            seenZh.add(zh);
            matchedPairs.push({ zh: zh, en: en, source: 'dict' });
          }
          working = working.split(zh).join(' ');
        }
      }
      var leftParts = working.split(/\s+/).filter(function (s) {
        return s && hasChinese(s);
      });
      for (var l = 0; l < leftParts.length; l++) {
        remaining.push(leftParts[l]);
      }
    }

    return { matchedPairs: matchedPairs, remainingSegments: remaining };
  }

  function buildBooleanEn(pairs, enTokens) {
    var items = [];
    var seen = new Set();

    for (var i = 0; i < pairs.length; i++) {
      var en = String(pairs[i].en || '').trim();
      if (!en) continue;
      var key = en.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(en.indexOf(' ') !== -1 ? '"' + en + '"' : en);
    }
    for (var j = 0; j < enTokens.length; j++) {
      var tok = String(enTokens[j] || '').trim();
      if (!tok) continue;
      var tk = tok.toLowerCase();
      if (seen.has(tk)) continue;
      seen.add(tk);
      items.push(tok.indexOf(' ') !== -1 ? '"' + tok + '"' : tok);
    }
    return items.join(' AND ');
  }

  function fetchWithTimeout(url, ms, signal) {
    var controller = new AbortController();
    var timer = setTimeout(function () {
      controller.abort();
    }, ms || 6000);

    var abortHandler = function () {
      controller.abort();
    };
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer);
        return Promise.reject(new DOMException('Aborted', 'AbortError'));
      }
      signal.addEventListener('abort', abortHandler, { once: true });
    }

    return fetch(url, { signal: controller.signal })
      .finally(function () {
        clearTimeout(timer);
        if (signal) signal.removeEventListener('abort', abortHandler);
      });
  }

  async function myMemoryTranslate(text, pair, signal) {
    var q = String(text || '').trim();
    if (!q) return '';
    var cache = pair === 'zh-CN|en' ? zhToEnCache : enToZhCache;
    if (cache.has(q)) return cache.get(q);

    var url =
      'https://api.mymemory.translated.net/get?q=' +
      encodeURIComponent(q) +
      '&langpair=' +
      encodeURIComponent(pair);

    try {
      var res = await fetchWithTimeout(url, 7000, signal);
      if (!res.ok) return '';
      var data = await res.json();
      var translated =
        data && data.responseData && data.responseData.translatedText
          ? String(data.responseData.translatedText).trim()
          : '';
      if (translated && !/MYMEMORY WARNING/i.test(translated)) {
        cache.set(q, translated);
        return translated;
      }
      return '';
    } catch (err) {
      return '';
    }
  }

  async function analyzeQuery(rawQuery, signal) {
    var raw = String(rawQuery || '').trim();
    var zhDetected = hasChinese(raw);
    if (!raw) {
      return {
        raw: '',
        hasChinese: false,
        matchedPairs: [],
        translatedEn: '',
        booleanEn: ''
      };
    }

    if (!zhDetected) {
      return {
        raw: raw,
        hasChinese: false,
        matchedPairs: [],
        translatedEn: raw,
        booleanEn: raw
      };
    }

    // 保留用户原本输入的英文词
    var rawParts = raw.split(/[\s,，;；、]+/).filter(Boolean);
    var originalEnParts = rawParts.filter(function (s) {
      return !hasChinese(s);
    });

    var local = matchLocalTerms(raw);
    var matchedPairs = local.matchedPairs.slice();
    var extraEn = originalEnParts.slice();

    // 词典未命中的中文片段，调用 MyMemory 补充翻译
    if (local.remainingSegments.length > 0) {
      var uniqueRemain = Array.from(new Set(local.remainingSegments));
      var translations = await Promise.all(
        uniqueRemain.map(async function (seg) {
          var tr = await myMemoryTranslate(seg, 'zh-CN|en', signal);
          return { zh: seg, en: tr };
        })
      );
      for (var i = 0; i < translations.length; i++) {
        var tItem = translations[i];
        if (tItem.en) {
          var cleaned = tItem.en.replace(/[.,;!?]+$/g, '').trim();
          if (cleaned) {
            matchedPairs.push({ zh: tItem.zh, en: cleaned, source: 'mt' });
          }
        }
      }
    }

    // 组装去重英文词
    var enWords = [];
    var seen = new Set();
    for (var p = 0; p < matchedPairs.length; p++) {
      var w = String(matchedPairs[p].en || '').trim();
      var k = w.toLowerCase();
      if (w && !seen.has(k)) {
        seen.add(k);
        enWords.push(w);
      }
    }
    for (var e = 0; e < extraEn.length; e++) {
      var ew = String(extraEn[e] || '').trim();
      var ek = ew.toLowerCase();
      if (ew && !seen.has(ek)) {
        seen.add(ek);
        enWords.push(ew);
      }
    }

    // 如果本地词典和分片翻译都没出结果，整句走 MyMemory
    if (enWords.length === 0) {
      var whole = await myMemoryTranslate(raw, 'zh-CN|en', signal);
      if (whole) {
        enWords.push(whole.replace(/[.,;!?]+$/g, '').trim());
      }
    }

    return {
      raw: raw,
      hasChinese: true,
      matchedPairs: matchedPairs,
      translatedEn: enWords.join(' '),
      booleanEn: buildBooleanEn(matchedPairs, extraEn)
    };
  }

  function splitIntoChunks(text, maxLen) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    if (clean.length <= maxLen) return [clean];

    var sentences = clean.split(/(?<=[.!?。！？])\s+/);
    var chunks = [];
    var current = '';

    for (var i = 0; i < sentences.length; i++) {
      var sent = sentences[i];
      if (!sent) continue;
      if ((current + ' ' + sent).trim().length <= maxLen) {
        current = (current + ' ' + sent).trim();
      } else {
        if (current) chunks.push(current);
        if (sent.length <= maxLen) {
          current = sent;
        } else {
          // 单句超长时按长度切分
          for (var pos = 0; pos < sent.length; pos += maxLen) {
            chunks.push(sent.slice(pos, pos + maxLen));
          }
          current = '';
        }
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  async function translateTextEnToZh(text, signal) {
    var chunks = splitIntoChunks(text, 420);
    if (chunks.length === 0) return '';
    // 最多翻译前 6 段，避免超长摘要触发限流
    var capped = chunks.slice(0, 6);
    var results = [];
    for (var i = 0; i < capped.length; i++) {
      var tr = await myMemoryTranslate(capped[i], 'en|zh-CN', signal);
      if (!tr) {
        throw new Error('翻译接口暂不可用或请求频率过高，请稍后重试');
      }
      results.push(tr);
    }
    var suffix = chunks.length > 6 ? '（摘要较长，仅翻译前段）' : '';
    return results.join('') + suffix;
  }

  LitApp.Glossary = {
    BUILTIN_TERMS: BUILTIN_TERMS,
    hasChinese: hasChinese,
    getMergedTerms: getMergedTerms,
    matchLocalTerms: matchLocalTerms,
    analyzeQuery: analyzeQuery,
    translateTextEnToZh: translateTextEnToZh
  };
})(window);
