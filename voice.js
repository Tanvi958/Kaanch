(function () {
  "use strict";

  var NUKTA_MAP = {
    "\u0958": "\u0915", // क़ -> क
    "\u0959": "\u0916", // ख़ -> ख
    "\u095A": "\u0917", // ग़ -> ग
    "\u095B": "\u091C", // ज़ -> ज
    "\u095C": "\u0921", // ड़ -> ड
    "\u095D": "\u0922", // ढ़ -> ढ
    "\u095E": "\u092B", // फ़ -> फ
    "\u095F": "\u092F", // य़ -> य
  };

  // Color indices strictly in order: red, green, pink, blue, gold, purple
  var COLOR_MAP = {
    // 0: red
    red: 0,
    lal: 0,
    laal: 0,
    crimson: 0,
    लाल: 0,
    रेड: 0,
    रैड: 0,

    // 1: green
    green: 1,
    hara: 1,
    hari: 1,
    hare: 1,
    हरा: 1,
    हरी: 1,
    हरे: 1,
    ग्रीन: 1,

    // 2: pink
    pink: 2,
    rose: 2,
    gulabi: 2,
    gulaabi: 2,
    गुलाबी: 2,
    पिंक: 2,

    // 3: blue
    blue: 3,
    neela: 3,
    nila: 3,
    neeli: 3,
    nili: 3,
    neele: 3,
    nile: 3,
    नीला: 3,
    नीली: 3,
    नीले: 3,
    ब्लू: 3,

    // 4: gold
    gold: 4,
    golden: 4,
    sunehra: 4,
    sunahra: 4,
    sunehri: 4,
    sunahri: 4,
    sunehre: 4,
    sunahre: 4,
    सुनहरा: 4,
    सुनहरी: 4,
    सुनहरे: 4,
    सुनहला: 4,
    सुनहली: 4,
    सुनहले: 4,
    गोल्ड: 4,
    गोल्डन: 4,

    // 5: purple
    purple: 5,
    parpal: 5,
    violet: 5,
    baingani: 5,
    baingni: 5,
    baigani: 5,
    bangani: 5,
    jamuni: 5,
    jaamuni: 5,
    बैंगनी: 5,
    बैगनी: 5,
    बेंगनी: 5,
    जामुनी: 5,
    पर्पल: 5,
    परपल: 5,
    वायलेट: 5,
  };

  var VALID_SIZE_SECOND = { 2: true, 4: true, 6: true, 8: true };
  var VALID_COMPACT_SIZES = { 22: "2-2", 24: "2-4", 26: "2-6", 28: "2-8" };

  var SIZE_KEYWORDS = {
    size: true,
    sizes: true,
    sz: true,
    number: true,
    num: true,
    साइज: true,
    साइस: true,
    सैज: true,
    माप: true,
    नाप: true,
    नंबर: true,
    नं: true,
  };

  var SIZE_FILLERS = {
    no: true,
    num: true,
    number: true,
    नं: true,
    नंबर: true,
    is: true,
    hai: true,
    है: true,
    ka: true,
    ki: true,
    ke: true,
    का: true,
    की: true,
    के: true,
    of: true,
  };

  var STRONG_CONNECTORS = {
    dash: true,
    hyphen: true,
    slash: true,
    point: true,
    dot: true,
    by: true,
    बाय: true,
    डैश: true,
    डेश: true,
    हाइफन: true,
    बटा: true,
    बटे: true,
    पॉइंट: true,
    प्वाइंट: true,
    स्लैश: true,
    ओब्लिक: true,
  };

  var WEAK_CONNECTORS = {
    to: true,
    x: true,
    से: true,
  };

  var UNITS = {
    // Dozen (12)
    dozen: 12,
    dozens: 12,
    doz: 12,
    dz: 12,
    darjan: 12,
    darzan: 12,
    dajan: 12,
    दर्जन: 12,
    दरजन: 12,
    डजन: 12,

    // Pair (2)
    pair: 2,
    pairs: 2,
    jodi: 2,
    joda: 2,
    जोड़ी: 2,
    जोडी: 2,
    जोड़ा: 2,
    जोडा: 2,
    जोड़े: 2,
    जोडे: 2,

    // Pieces (1)
    piece: 1,
    pieces: 1,
    pc: 1,
    pcs: 1,
    pis: 1,
    pees: 1,
    bangle: 1,
    bangles: 1,
    chudi: 1,
    choodi: 1,
    chudiyan: 1,
    nag: 1,
    nos: 1,
    पीस: 1,
    पिस: 1,
    चूड़ी: 1,
    चूडी: 1,
    चूड़ियां: 1,
    चूडियां: 1,
    नग: 1,
    दाना: 1,
    दाने: 1,
  };

  var AND_WORDS = {
    and: true,
    aur: true,
    plus: true,
    और: true,
    व: true,
    एंड: true,
    प्लस: true,
  };

  var HALF_WORDS = {
    half: true,
    aadha: true,
    adha: true,
    aadhi: true,
    adhi: true,
    आधा: true,
    आधी: true,
    आधे: true,
    हाफ: true,
  };

  var QUARTER_WORDS = {
    quarter: true,
    quarters: true,
    पाव: true,
  };

  var DEDH_WORDS = { डेढ: true, dedh: true, ded: true };
  var DHAI_WORDS = { ढाई: true, dhai: true, dhaai: true };
  var SADHE_WORDS = { साढे: true, sadhe: true, saadhe: true };
  var SAWA_WORDS = { सवा: true, sawa: true, sava: true };
  var PAUNE_WORDS = { पौने: true, पौन: true, paune: true, pone: true };

  var FRACTION_TOKENS = {
    "1/2": 0.5,
    "1/4": 0.25,
    "3/4": 0.75,
  };

  var ENGLISH_TENS = {
    twenty: true,
    thirty: true,
    forty: true,
    fourty: true,
    fifty: true,
    sixty: true,
    seventy: true,
    eighty: true,
    ninety: true,
  };

  var ENGLISH_ONES = {
    one: true,
    two: true,
    three: true,
    four: true,
    five: true,
    six: true,
    seven: true,
    eight: true,
    nine: true,
  };

  // All Hindi/Hinglish/English word numbers (stored nukta-free with anusvara)
  var WORD_NUMBERS = {
    // English
    zero: 0,
    oh: 0,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12,
    thirteen: 13,
    fourteen: 14,
    fifteen: 15,
    sixteen: 16,
    seventeen: 17,
    eighteen: 18,
    nineteen: 19,
    twenty: 20,
    thirty: 30,
    forty: 40,
    fourty: 40,
    fifty: 50,
    sixty: 60,
    seventy: 70,
    eighty: 80,
    ninety: 90,
    hundred: 100,
    thousand: 1000,

    // English spoken in Devanagari
    जीरो: 0,
    वन: 1,
    टू: 2,
    टु: 2,
    थ्री: 3,
    फोर: 4,
    फाइव: 5,
    सिक्स: 6,
    सेवन: 7,
    एट: 8,
    ऐट: 8,
    नाइन: 9,
    टेन: 10,
    ट्वेल्व: 12,
    फिफ्टीन: 15,
    ट्वेंटी: 20,
    थर्टी: 30,
    फोर्टी: 40,
    फिफ्टी: 50,
    सिक्सटी: 60,
    हंड्रेड: 100,

    // Hinglish
    shunya: 0,
    sifar: 0,
    ek: 1,
    do: 2,
    teen: 3,
    tin: 3,
    char: 4,
    chaar: 4,
    paanch: 5,
    panch: 5,
    paach: 5,
    pach: 5,
    chhe: 6,
    che: 6,
    chah: 6,
    chhah: 6,
    chha: 6,
    saat: 7,
    sat: 7,
    aath: 8,
    ath: 8,
    nau: 9,
    das: 10,
    dus: 10,
    gyarah: 11,
    gyara: 11,
    barah: 12,
    bara: 12,
    baarah: 12,
    terah: 13,
    tera: 13,
    chaudah: 14,
    chauda: 14,
    chodah: 14,
    pandrah: 15,
    pandra: 15,
    solah: 16,
    sola: 16,
    satrah: 17,
    satra: 17,
    atharah: 18,
    athara: 18,
    attharah: 18,
    unnis: 19,
    unees: 19,
    bees: 20,
    bis: 20,
    bais: 22,
    baees: 22,
    chaubis: 24,
    chaubees: 24,
    chobis: 24,
    pachis: 25,
    pachchis: 25,
    pachees: 25,
    chhabis: 26,
    chhabbees: 26,
    chhabbis: 26,
    atthais: 28,
    athais: 28,
    tees: 30,
    tis: 30,
    chalis: 40,
    chaalis: 40,
    pachas: 50,
    pachaas: 50,
    saath: 60,
    sath: 60,
    sattar: 70,
    satar: 70,
    assi: 80,
    assee: 80,
    nabbe: 90,
    nabe: 90,
    sau: 100,
    hazar: 1000,
    hazaar: 1000,

    // Hindi 0-100 (+ spelling variants, nukta removed, chandrabindu -> anusvara)
    शून्य: 0,
    सिफर: 0,
    एक: 1,
    दो: 2,
    तीन: 3,
    चार: 4,
    पांच: 5,
    छह: 6,
    छः: 6,
    छे: 6,
    छ: 6,
    सात: 7,
    आठ: 8,
    नौ: 9,
    दस: 10,
    ग्यारह: 11,
    बारह: 12,
    तेरह: 13,
    चौदह: 14,
    पंद्रह: 15,
    पन्द्रह: 15,
    सोलह: 16,
    सत्रह: 17,
    अठारह: 18,
    अट्ठारह: 18,
    उन्नीस: 19,
    उनीस: 19,
    बीस: 20,
    इक्कीस: 21,
    इकीस: 21,
    बाईस: 22,
    बाइस: 22,
    तेईस: 23,
    तेइस: 23,
    चौबीस: 24,
    चौबिस: 24,
    पच्चीस: 25,
    पचीस: 25,
    छब्बीस: 26,
    छबीस: 26,
    सत्ताईस: 27,
    सत्ताइस: 27,
    सताईस: 27,
    अट्ठाईस: 28,
    अट्ठाइस: 28,
    अठाईस: 28,
    उनतीस: 29,
    उन्तीस: 29,
    तीस: 30,
    इकतीस: 31,
    इकत्तीस: 31,
    बत्तीस: 32,
    बतीस: 32,
    तैंतीस: 33,
    तैतीस: 33,
    तेतीस: 33,
    चौंतीस: 34,
    चौतिस: 34,
    चोतीस: 34,
    पैंतीस: 35,
    पैतीस: 35,
    छत्तीस: 36,
    छतीस: 36,
    सैंतीस: 37,
    सैतीस: 37,
    अडतीस: 38,
    उनतालीस: 39,
    उंतालीस: 39,
    चालीस: 40,
    इकतालीस: 41,
    इक्तालीस: 41,
    बयालीस: 42,
    ब्यालीस: 42,
    तैंतालीस: 43,
    तैतालीस: 43,
    तेतालीस: 43,
    चवालीस: 44,
    चौवालीस: 44,
    पैंतालीस: 45,
    पैतालीस: 45,
    छियालीस: 46,
    छयालीस: 46,
    सैंतालीस: 47,
    सैतालीस: 47,
    अडतालीस: 48,
    उनचास: 49,
    उंचास: 49,
    पचास: 50,
    इक्यावन: 51,
    इकावन: 51,
    बावन: 52,
    तिरेपन: 53,
    तिरपन: 53,
    चौवन: 54,
    पचपन: 55,
    छप्पन: 56,
    सत्तावन: 57,
    सतावन: 57,
    अट्ठावन: 58,
    अठावन: 58,
    उनसठ: 59,
    उंसठ: 59,
    साठ: 60,
    इकसठ: 61,
    इक्सठ: 61,
    बासठ: 62,
    तिरसठ: 63,
    तिरेसठ: 63,
    चौंसठ: 64,
    चोसठ: 64,
    पैंसठ: 65,
    पैसठ: 65,
    छियासठ: 66,
    छयासठ: 66,
    सरसठ: 67,
    सडसठ: 67,
    अडसठ: 68,
    उनहत्तर: 69,
    उनहतर: 69,
    सत्तर: 70,
    सतर: 70,
    इकहत्तर: 71,
    इकहतर: 71,
    बहत्तर: 72,
    बहतर: 72,
    तिहत्तर: 73,
    तिहतर: 73,
    चौहत्तर: 74,
    चौहतर: 74,
    पचहत्तर: 75,
    पचहतर: 75,
    छिहत्तर: 76,
    छियत्तर: 76,
    छिहतर: 76,
    सतहत्तर: 77,
    सतत्तर: 77,
    सतहतर: 77,
    अठहत्तर: 78,
    अठहतर: 78,
    उनासी: 79,
    उन्यासी: 79,
    उन्नासी: 79,
    अस्सी: 80,
    इक्यासी: 81,
    इकासी: 81,
    बयासी: 82,
    ब्यासी: 82,
    तिरासी: 83,
    चौरासी: 84,
    पचासी: 85,
    छियासी: 86,
    छयासी: 86,
    सत्तासी: 87,
    सतासी: 87,
    अट्ठासी: 88,
    अठासी: 88,
    नवासी: 89,
    नवाशी: 89,
    नब्बे: 90,
    नबे: 90,
    इक्यानवे: 91,
    इकानवे: 91,
    इक्यानबे: 91,
    बानवे: 92,
    बानबे: 92,
    बयानवे: 92,
    तिरानवे: 93,
    तिरानबे: 93,
    चौरानवे: 94,
    चौरानबे: 94,
    पचानवे: 95,
    पचानबे: 95,
    पच्यानवे: 95,
    छियानवे: 96,
    छियानबे: 96,
    छयानवे: 96,
    सत्तानवे: 97,
    सतानवे: 97,
    सत्तानबे: 97,
    अट्ठानवे: 98,
    अठानवे: 98,
    अट्ठानबे: 98,
    निन्यानवे: 99,
    निन्यानबे: 99,
    निन्यानवें: 99,
    सौ: 100,
    हजार: 1000,
  };

  function isOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function tokenize(raw) {
    var s = String(raw).toLowerCase();
    // Devanagari digits ०-९ -> ASCII 0-9
    s = s.replace(/[\u0966-\u096F]/g, function (ch) {
      return String(ch.charCodeAt(0) - 0x0966);
    });
    // Precomposed nukta letters -> base letter
    s = s.replace(/[\u0958-\u095F]/g, function (ch) {
      return NUKTA_MAP[ch];
    });
    // Strip combining nukta (़) and normalize chandrabindu (ँ) -> anusvara (ं)
    s = s.replace(/\u093C/g, "").replace(/\u0901/g, "\u0902");
    // Normalize dashes, unicode fractions, and multiply sign
    s = s
      .replace(/[\u2013\u2014\u2212]/g, "-")
      .replace(/\u00BD/g, " 0.5 ")
      .replace(/\u00BC/g, " 0.25 ")
      .replace(/\u00BE/g, " 0.75 ")
      .replace(/\u00D7/g, " x ");
    // Strip thousands commas inside numbers like 1,000
    s = s.replace(/(\d),(\d{3})(?!\d)/g, "$1$2");
    // Replace general punctuation (including Hindi purna viram । ॥) with spaces
    s = s.replace(/[,;:!?()\[\]{}"'`~@#$%^&*_+=<>\\|\u0964\u0965]/g, " ");
    // Collapse spaces around '-' and '/' between digits (e.g. "2 - 4" -> "2-4")
    s = s.replace(/(\d)\s*([-/])\s*(\d)/g, "$1$2$3");
    // Keep '-' and '/' only between digits; keep '.' when followed by a digit
    s = s.replace(/[-/.]/g, function (m, idx, str) {
      var prev = str[idx - 1];
      var next = str[idx + 1];
      var prevIsDigit = prev >= "0" && prev <= "9";
      var nextIsDigit = next >= "0" && next <= "9";
      if (m === ".") {
        return nextIsDigit ? "." : " ";
      }
      return prevIsDigit && nextIsDigit ? m : " ";
    });
    // Split stuck digit<->letter boundaries (e.g. "5दर्जन" -> "5 दर्जन", "2-4लाल" -> "2-4 लाल")
    s = s
      .replace(/(\d)([^\d\-/.\s])/g, "$1 $2")
      .replace(/([^\d\-/.\s])(\d)/g, "$1 $2");
    var trimmed = s.trim();
    return trimmed ? trimmed.split(/\s+/) : [];
  }

  function isUnit(t) {
    return isOwn(UNITS, t) ? UNITS[t] : 0;
  }

  function isAnd(t) {
    return isOwn(AND_WORDS, t);
  }

  function isScale(t) {
    return (
      isOwn(WORD_NUMBERS, t) &&
      (WORD_NUMBERS[t] === 100 || WORD_NUMBERS[t] === 1000)
    );
  }

  function isTensOrMod(t) {
    if (!t) return false;
    return (
      isOwn(ENGLISH_TENS, t) ||
      isOwn(SADHE_WORDS, t) ||
      isOwn(SAWA_WORDS, t) ||
      isOwn(PAUNE_WORDS, t)
    );
  }

  function readSimpleAtom(t) {
    if (!t) return null;
    if (/^\d+(?:\.\d+)?$/.test(t) || /^\.\d+$/.test(t)) {
      var n = parseFloat(t);
      return isFinite(n) ? { val: n, kind: "digit" } : null;
    }
    if (isOwn(FRACTION_TOKENS, t)) {
      return { val: FRACTION_TOKENS[t], kind: "fraction" };
    }
    if (isOwn(WORD_NUMBERS, t)) {
      var v = WORD_NUMBERS[t];
      if (v === 100 || v === 1000) return { val: v, kind: "scale" };
      if (isOwn(ENGLISH_TENS, t)) return { val: v, kind: "en_tens" };
      return { val: v, kind: "word" };
    }
    return null;
  }

  function readSingleDigit(t) {
    if (!t) return null;
    if (/^[0-9]$/.test(t)) return parseInt(t, 10);
    if (isOwn(WORD_NUMBERS, t)) {
      var v = WORD_NUMBERS[t];
      if (v >= 0 && v <= 9) return v;
    }
    return null;
  }

  function formatValidSize(a, b) {
    if (a === 2 && isOwn(VALID_SIZE_SECOND, b)) {
      return "2-" + b;
    }
    return null;
  }

  function isConnector(t, allowWeak) {
    return (
      isOwn(STRONG_CONNECTORS, t) || (allowWeak && isOwn(WEAK_CONNECTORS, t))
    );
  }

  function readSubValue(tokens, used, start) {
    function canUse(k) {
      return k >= 0 && k < tokens.length && !used[k];
    }
    if (!canUse(start)) return null;
    var t = tokens[start];
    var idx = start;
    var atom;

    if (isOwn(DEDH_WORDS, t)) return { val: 1.5, next: idx + 1 };
    if (isOwn(DHAI_WORDS, t)) return { val: 2.5, next: idx + 1 };
    if (isOwn(HALF_WORDS, t)) {
      idx++;
      if (canUse(idx) && (tokens[idx] === "a" || tokens[idx] === "an")) {
        if (
          canUse(idx + 1) &&
          (isUnit(tokens[idx + 1]) || isScale(tokens[idx + 1]))
        ) {
          idx++;
        }
      }
      return { val: 0.5, next: idx };
    }
    if (isOwn(QUARTER_WORDS, t)) return { val: 0.25, next: idx + 1 };
    if (isOwn(SAWA_WORDS, t)) {
      if (canUse(idx + 1)) {
        atom = readSimpleAtom(tokens[idx + 1]);
        if (atom && atom.kind !== "scale")
          return { val: atom.val + 0.25, next: idx + 2 };
      }
      return { val: 1.25, next: idx + 1 };
    }
    if (isOwn(PAUNE_WORDS, t)) {
      if (canUse(idx + 1)) {
        atom = readSimpleAtom(tokens[idx + 1]);
        if (atom && atom.kind !== "scale")
          return { val: atom.val - 0.25, next: idx + 2 };
      }
      return { val: 0.75, next: idx + 1 };
    }
    if (isOwn(SADHE_WORDS, t)) {
      if (canUse(idx + 1)) {
        atom = readSimpleAtom(tokens[idx + 1]);
        if (atom && atom.kind !== "scale")
          return { val: atom.val + 0.5, next: idx + 2 };
      }
      return { val: 0.5, next: idx + 1 };
    }

    atom = readSimpleAtom(t);
    if (!atom || atom.kind === "scale") return null;

    var val = atom.val;
    idx++;
    if (atom.kind === "en_tens" && canUse(idx)) {
      var nextTok = tokens[idx];
      var nextAtom = readSimpleAtom(nextTok);
      if (
        nextAtom &&
        ((nextAtom.kind === "digit" &&
          nextAtom.val >= 1 &&
          nextAtom.val <= 9 &&
          /^\d$/.test(nextTok)) ||
          isOwn(ENGLISH_ONES, nextTok))
      ) {
        val += nextAtom.val;
        idx++;
      }
    }
    return { val: val, next: idx };
  }

  function readNumberAt(tokens, used, start) {
    function canUse(k) {
      return k >= 0 && k < tokens.length && !used[k];
    }
    if (!canUse(start)) return null;

    var idx = start;
    var total = 0;
    var current = 0;
    var t = tokens[idx];

    if (t === "a" || t === "an") {
      if (
        canUse(idx + 1) &&
        (isUnit(tokens[idx + 1]) || isScale(tokens[idx + 1]))
      ) {
        current = 1;
        idx++;
      } else {
        return null;
      }
    } else {
      var sub = readSubValue(tokens, used, idx);
      if (sub) {
        current = sub.val;
        idx = sub.next;
      } else {
        var scaleAtom = readSimpleAtom(t);
        if (scaleAtom && scaleAtom.kind === "scale") {
          current = 1;
        } else {
          return null;
        }
      }
    }

    while (canUse(idx)) {
      var tok = tokens[idx];
      var atom = readSimpleAtom(tok);

      if (atom && atom.kind === "scale") {
        if (atom.val === 1000) {
          total += (current || 1) * 1000;
          current = 0;
          idx++;
        } else {
          current = (current || 1) * 100;
          idx++;
        }

        if (canUse(idx) && isAnd(tokens[idx])) {
          var afterAnd = idx + 1;
          var k = afterAnd;
          if (canUse(k) && (tokens[k] === "a" || tokens[k] === "an")) k++;
          if (
            canUse(k) &&
            (isOwn(HALF_WORDS, tokens[k]) || isOwn(QUARTER_WORDS, tokens[k]))
          ) {
            current += isOwn(HALF_WORDS, tokens[k]) ? 0.5 : 0.25;
            idx = k + 1;
            break;
          }
          if (canUse(afterAnd) && readSubValue(tokens, used, afterAnd)) {
            idx = afterAnd;
          } else {
            break;
          }
        }

        if (canUse(idx)) {
          var nxt = readSubValue(tokens, used, idx);
          if (nxt) {
            if (current === 0) {
              current = nxt.val;
            } else {
              current += nxt.val;
            }
            idx = nxt.next;
            continue;
          }
        }
        break;
      }

      if (atom && atom.kind === "fraction") {
        current += atom.val;
        idx++;
        break;
      }

      if (isAnd(tok)) {
        var j = idx + 1;
        if (canUse(j) && (tokens[j] === "a" || tokens[j] === "an")) j++;
        if (canUse(j) && isOwn(HALF_WORDS, tokens[j])) {
          current += 0.5;
          idx = j + 1;
          break;
        }
        if (canUse(j) && isOwn(QUARTER_WORDS, tokens[j])) {
          current += 0.25;
          idx = j + 1;
          break;
        }
        break;
      }

      break;
    }

    return { value: total + current, next: idx };
  }

  function parseExplicitSizeToken(t) {
    var m = /^(\d+)([-/\.])(\d+)$/.exec(t);
    if (!m) return null;
    // Skip common quantity fractions like 1/2, 1/4, 3/4
    if (m[2] === "/" && isOwn(FRACTION_TOKENS, t)) return null;
    var a = parseInt(m[1], 10);
    var b = parseInt(m[3], 10);
    if (m[2] === ".") {
      // Only treat single-digit valid bangle sizes (2.2, 2.4, 2.6, 2.8) as size
      if (m[3].length === 1 && a === 2 && isOwn(VALID_SIZE_SECOND, b)) {
        return { valid: true, size: "2-" + b };
      }
      return null;
    }
    var formatted = formatValidSize(a, b);
    return { valid: formatted !== null, size: formatted };
  }

  function markUsed(used, from, to) {
    for (var i = from; i < to; i++) used[i] = true;
  }

  function parseStock(text) {
    var empty = { color: null, qty: null, size: null };
    if (typeof text !== "string") return empty;

    var tokens = tokenize(text);
    if (tokens.length === 0) return empty;

    var used = new Array(tokens.length);
    var color = null;
    var size = null;
    var qty = null;
    var i;

    // 1. Parse color
    for (i = 0; i < tokens.length; i++) {
      if (isOwn(COLOR_MAP, tokens[i])) {
        color = COLOR_MAP[tokens[i]];
        used[i] = true;
        break;
      }
    }

    // 2a. Parse size when an explicit size keyword is present
    var sizeHandled = false;
    for (i = 0; i < tokens.length && !sizeHandled; i++) {
      if (used[i] || !isOwn(SIZE_KEYWORDS, tokens[i])) continue;

      var p = i + 1;
      while (p < tokens.length && !used[p] && isOwn(SIZE_FILLERS, tokens[p])) {
        p++;
      }

      // Check after size keyword
      if (p < tokens.length && !used[p]) {
        var exp = parseExplicitSizeToken(tokens[p]);
        if (exp) {
          size = exp.size;
          markUsed(used, i, p + 1);
          sizeHandled = true;
          break;
        }

        var d1 = readSingleDigit(tokens[p]);
        if (d1 !== null) {
          if (
            p + 2 < tokens.length &&
            !used[p + 1] &&
            !used[p + 2] &&
            isConnector(tokens[p + 1], true)
          ) {
            var dConn = readSingleDigit(tokens[p + 2]);
            if (dConn !== null) {
              size = formatValidSize(d1, dConn);
              markUsed(used, i, p + 3);
              sizeHandled = true;
              break;
            }
          }
          if (p + 1 < tokens.length && !used[p + 1]) {
            var d2 = readSingleDigit(tokens[p + 1]);
            if (d2 !== null) {
              size = formatValidSize(d1, d2);
              markUsed(used, i, p + 2);
              sizeHandled = true;
              break;
            }
            if (!isUnit(tokens[p + 1])) {
              markUsed(used, i, p + 1);
              sizeHandled = true;
              break;
            }
          } else {
            markUsed(used, i, p + 1);
            sizeHandled = true;
            break;
          }
        } else {
          // Compact two-digit size after keyword (e.g. "size 24", "साइज चौबीस")
          var numAfter = readSubValue(tokens, used, p);
          if (
            numAfter &&
            numAfter.val >= 20 &&
            numAfter.val <= 29 &&
            Math.floor(numAfter.val) === numAfter.val
          ) {
            var nextAfter = numAfter.next;
            var hasUnitAfter =
              nextAfter < tokens.length &&
              !used[nextAfter] &&
              isUnit(tokens[nextAfter]);
            if (!hasUnitAfter) {
              size = isOwn(VALID_COMPACT_SIZES, numAfter.val)
                ? VALID_COMPACT_SIZES[numAfter.val]
                : null;
              markUsed(used, i, numAfter.next);
              sizeHandled = true;
              break;
            }
          }
        }
      }

      // Check immediately before size keyword (Hindi word order, e.g. "दो चार साइज", "2-4 साइज", "24 साइज")
      if (i >= 1 && !used[i - 1]) {
        var expBefore = parseExplicitSizeToken(tokens[i - 1]);
        if (expBefore) {
          size = expBefore.size;
          markUsed(used, i - 1, i + 1);
          sizeHandled = true;
          break;
        }
        var b2 = readSingleDigit(tokens[i - 1]);
        if (b2 !== null && i >= 2 && !used[i - 2]) {
          var b1 = readSingleDigit(tokens[i - 2]);
          if (b1 !== null && (i < 3 || !isTensOrMod(tokens[i - 3]))) {
            size = formatValidSize(b1, b2);
            markUsed(used, i - 2, i + 1);
            sizeHandled = true;
            break;
          }
          if (i >= 3 && !used[i - 3] && isConnector(tokens[i - 2], true)) {
            var bConn = readSingleDigit(tokens[i - 3]);
            if (bConn !== null) {
              size = formatValidSize(bConn, b2);
              markUsed(used, i - 3, i + 1);
              sizeHandled = true;
              break;
            }
          }
        }
        if (/^(22|24|26|28)$/.test(tokens[i - 1])) {
          size = VALID_COMPACT_SIZES[parseInt(tokens[i - 1], 10)];
          markUsed(used, i - 1, i + 1);
          sizeHandled = true;
          break;
        }
        if (
          isOwn(WORD_NUMBERS, tokens[i - 1]) &&
          isOwn(VALID_COMPACT_SIZES, WORD_NUMBERS[tokens[i - 1]])
        ) {
          size = VALID_COMPACT_SIZES[WORD_NUMBERS[tokens[i - 1]]];
          markUsed(used, i - 1, i + 1);
          sizeHandled = true;
          break;
        }
      }

      // Unused dangling size keyword
      used[i] = true;
    }

    // 2b. Parse explicit formatted size token (e.g. "2-4", "2/4", "2.4")
    if (!sizeHandled) {
      for (i = 0; i < tokens.length; i++) {
        if (used[i]) continue;
        var tokSize = parseExplicitSizeToken(tokens[i]);
        if (tokSize) {
          used[i] = true;
          if (tokSize.valid) {
            size = tokSize.size;
            sizeHandled = true;
            break;
          }
        }
      }
    }

    // 2c. Parse two numbers joined by a strong connector (e.g. "दो बाय चार", "two dash four")
    if (!sizeHandled) {
      for (i = 0; i + 2 < tokens.length; i++) {
        if (used[i] || used[i + 1] || used[i + 2]) continue;
        if (!isConnector(tokens[i + 1], false)) continue;
        var c1 = readSingleDigit(tokens[i]);
        var c2 = readSingleDigit(tokens[i + 2]);
        if (c1 !== null && c2 !== null) {
          var fmt = formatValidSize(c1, c2);
          markUsed(used, i, i + 3);
          if (fmt) {
            size = fmt;
            sizeHandled = true;
            break;
          }
        }
      }
    }

    // 2d. Parse adjacent valid pair "2" + [2,4,6,8] (e.g. "दो चार", "two four", "2 4")
    if (!sizeHandled) {
      for (i = 0; i + 1 < tokens.length; i++) {
        if (used[i] || used[i + 1]) continue;
        if (i > 0 && !used[i - 1] && isTensOrMod(tokens[i - 1])) continue;
        var s1 = readSingleDigit(tokens[i]);
        var s2 = readSingleDigit(tokens[i + 1]);
        if (s1 === 2 && s2 !== null && isOwn(VALID_SIZE_SECOND, s2)) {
          // Do not steal "2 2 dozen" from qty
          if (i + 2 < tokens.length && !used[i + 2] && isUnit(tokens[i + 2])) {
            continue;
          }
          size = "2-" + s2;
          markUsed(used, i, i + 2);
          sizeHandled = true;
          break;
        }
      }
    }

    // 3. Parse quantity from remaining unconsumed tokens
    var chunks = [];
    var sawAnd = false;
    i = 0;
    while (i < tokens.length) {
      if (used[i]) {
        i++;
        continue;
      }
      if (isAnd(tokens[i])) {
        sawAnd = true;
        i++;
        continue;
      }
      var num = readNumberAt(tokens, used, i);
      if (num) {
        var nextIdx = num.next;
        var mult = 1;
        var hasUnit = false;
        if (nextIdx < tokens.length && !used[nextIdx]) {
          var u = isUnit(tokens[nextIdx]);
          if (u) {
            mult = u;
            hasUnit = true;
            nextIdx++;
          }
        }
        chunks.push({
          value: num.value * mult,
          raw: num.value,
          mult: mult,
          hasUnit: hasUnit,
          afterAnd: sawAnd,
        });
        sawAnd = false;
        i = nextIdx;
        continue;
      }
      // Bare unit like "दर्जन" / "dozen" -> 12
      var bareMult = isUnit(tokens[i]);
      if (bareMult > 1) {
        chunks.push({
          value: bareMult,
          raw: 1,
          mult: bareMult,
          hasUnit: true,
          afterAnd: sawAnd,
        });
        sawAnd = false;
      }
      i++;
    }

    if (chunks.length > 0) {
      // Pick first chunk with a unit, otherwise the first chunk
      var primaryIdx = 0;
      for (i = 0; i < chunks.length; i++) {
        if (chunks[i].hasUnit) {
          primaryIdx = i;
          break;
        }
      }
      var primary = chunks[primaryIdx];
      var totalQty = primary.value;

      // Combine smaller trailing count (e.g. "2 dozen 4", "2 dozen and 6 pieces", "2 दर्जन 1 जोड़ी")
      if (primary.mult > 1) {
        for (i = primaryIdx + 1; i < chunks.length; i++) {
          var ch = chunks[i];
          if (
            ch.mult < primary.mult &&
            (ch.hasUnit || ch.afterAnd || ch.raw < primary.mult)
          ) {
            totalQty += ch.value;
          }
        }
      }

      if (Math.abs(totalQty - Math.round(totalQty)) < 1e-9) {
        totalQty = Math.round(totalQty);
      }
      qty = totalQty;
    }

    return { color: color, qty: qty, size: size };
  }

  if (typeof window !== "undefined") {
    window.parseStock = parseStock;
  }
})();
