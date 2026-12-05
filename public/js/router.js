/*
 * Divya Raksha - voice intent router.
 * Turns anything the person says on any page into where to go / what to do.
 * Hindi, Hinglish and English. Runs in the browser and in Node (tested).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./detect.js'));
  else root.VoiceRouter = factory(root.ScamDetect);
})(typeof self !== 'undefined' ? self : this, function (D) {
  'use strict';

  const norm = (t) => D.normalize(t);
  const isLatin = (s) => /^[\x00-\x7F]+$/.test(s);
  function has(n, phrase) {
    const p = norm(phrase).trim();
    if (!p) return false;
    return isLatin(p) ? n.includes(' ' + p + ' ') : n.includes(p);
  }
  const any = (n, list) => list.some((p) => has(n, p));

  const SOS = ['पैसे गेले', 'फसवणूक झाली', 'টাকা কেটে গেছে', 'টাকা চলে গেছে', 'প্রতারিত হয়েছি', 'ঠকেছি', 'பணம் போயிடுச்சு', 'பணம் போய்விட்டது', 'ஏமாற்றப்பட்டேன்', 'ஏமாந்துட்டேன்', 'డబ్బు పోయింది', 'మోసపోయాను', 'पैसे कट', 'पैसा कट', 'पैसे चले गए', 'पैसे निकल गए', 'पैसा निकल गया', 'ठगी हो गई', 'ठग लिया', 'लुट गया', 'धोखा हो गया', 'ओटीपी बता दिया', 'ओटीपी दे दिया', 'पिन बता दिया', 'fraud ho gaya', 'paise kat gaye', 'money lost', 'lost money', 'i got scammed', 'scammed', 'sos', 'इमरजेंसी', 'emergency', 'मदद करो', 'बचाओ'];
  const HELPLINE = ['तक्रार', 'অভিযোগ', 'புகார்', 'ఫిర్యాదు', '1930', 'हेल्पलाइन', 'helpline', 'शिकायत', 'complaint', 'रिपोर्ट करना', 'report karna', 'पुलिस को बताना', 'साइबर क्राइम'];
  const ALERTS = ['आजकाल', 'कोणते घोटाळे', 'আজকাল', 'কী কী প্রতারণা', 'নতুন প্রতারণা', 'இப்போது என்ன மோசடி', 'சமீபத்திய மோசடி', 'ఈ మధ్య', 'ఏ మోసాలు', 'కొత్త మోసాలు', 'इस हफ्ते', 'आजकल', 'कौन से धोखे', 'कौनसे धोखे', 'नए धोखे', 'चल रहे', 'trend', 'trending', 'alerts', 'alert', 'चेतावनी', 'news', 'latest scams', 'what scams', 'which scams', 'going around', 'these days', 'this week'];
  const PRACTICE = ['सराव', 'অনুশীলন', 'প্র্যাকটিস', 'பயிற்சி', 'ప్రాక్టీస్', 'అభ్యాసం', 'अभ्यास', 'practice', 'quiz', 'क्विज', 'खेल', 'game', 'टेस्ट लो', 'test', 'पहचानना सिखाओ', 'सिखाओ पहचानना', 'पहचानना सीखना', 'ओळखायला शिकवा', 'शिकवा', 'চিনতে শেখাও', 'শেখাও', 'train me', 'teach me', 'spot scams', 'quiz me'];
  const HISTORY = ['मागील तपासणी', 'আগের যাচাই', 'ইতিহাস', 'முந்தைய', 'வரலாறு', 'మునుపటి', 'చరిత్ర', 'पिछली', 'पुरानी जाँच', 'पुरानी जांच', 'मेरी जाँच', 'मेरी जांच', 'history', 'हिस्ट्री', 'पहले क्या'];
  const LIBRARY = ['सर्व घोटाळे', 'সব প্রতারণা', 'எல்லா மோசடி', 'అన్ని మోసాలు', 'सारे धोखे', 'धोखों की लिस्ट', 'सब धोखे', 'library', 'लाइब्रेरी', 'सीखना है', 'सीखना चाहता', 'सीखना चाहती', 'जानकारी', 'learn'];
  const LEARN = ['म्हणजे काय', 'समजावून सांगा', 'কী জিনিস', 'কাকে বলে', 'বুঝিয়ে বলো', 'বোঝাও', 'என்றால் என்ன', 'என்னது', 'விளக்கு', 'అంటే ఏమిటి', 'అంటే ఏంటి', 'వివరించు', 'क्या है', 'क्या होता', 'क्या होती', 'समझाओ', 'समझाइए', 'समझा दो', 'के बारे में', 'what is', 'explain', 'kya hai', 'kya hota', 'samjhao', 'tell me about'];
  const HOME = ['হোম', 'முகப்பு', 'హోమ్', 'होम', 'home', 'मुख्य पेज', 'शुरू से', 'वापस जाओ', 'go back', 'main page'];
  const CAPABILITY = ['तू काय करू शकतोस', 'तुम्ही काय करू शकता', 'তুমি কী করতে পারো', 'আপনি কী করতে পারেন', 'நீ என்ன செய்ய முடியும்', 'நீங்கள் என்ன செய்வீர்கள்', 'నువ్వు ఏమి చేయగలవు', 'మీరు ఏమి చేయగలరు', 'क्या कर सकते', 'क्या कर सकता', 'क्या कर सकती', 'तुम कौन', 'आप कौन', 'what can you do', 'who are you', 'कैसे इस्तेमाल', 'how to use'];
  const CHECK = ['तपासा', 'खरं आहे का', 'যাচাই', 'আসল কিনা', 'சரிபார்', 'உண்மையா', 'తనిఖీ', 'నిజమేనా', 'जाँच', 'जांच', 'चेक', 'check', 'सही है क्या', 'असली है क्या', 'धोखा है क्या', 'फ्रॉड है क्या', 'is this a scam', 'is it a scam', 'is this real'];
  const NARRATIVE = ['फोन आला', 'कॉल आला', 'कोणीतरी', 'म्हणाला', 'म्हणाली', 'ফোন এসেছিল', 'ফোন এসেছে', 'কল এসেছে', 'মেসেজ এসেছে', 'কেউ একজন', 'বলল', 'বলেছে', 'போன் வந்தது', 'கால் வந்தது', 'மெசேஜ் வந்தது', 'யாரோ', 'சொன்னார்', 'சொன்னாங்க', 'ఫోన్ వచ్చింది', 'కాల్ వచ్చింది', 'మెసేజ్ వచ్చింది', 'ఎవరో', 'చెప్పారు', 'అన్నారు', 'फोन आया', 'फ़ोन आया', 'कॉल आया', 'कॉल आई', 'मैसेज आया', 'मेसेज आया', 'एसएमएस आया', 'किसी ने', 'एक आदमी', 'एक औरत', 'बोला', 'बोली', 'कहा कि', 'कह रहा', 'कह रही', 'उन्होंने', 'call aaya', 'message aaya', 'kisi ne', 'someone called', 'i got a call', 'i got a message', 'he said', 'they said'];
  const FAMILY = ['परिवार को बताओ', 'परिवार को भेजो', 'बेटे को भेजो', 'बेटी को भेजो', 'व्हाट्सएप पर भेजो', 'share', 'शेयर'];

  const TOPICS = {
    digital_arrest: ['डिजिटल अटक', 'ডিজিটাল অ্যারেস্ট', 'டிஜிட்டல் அரெஸ்ட்', 'డిజిటల్ అరెస్ట్', 'পুলিশ', 'போலீஸ்', 'పోలీస్', 'डिजिटल अरेस्ट', 'digital arrest', 'पुलिस', 'police', 'सीबीआई', 'cbi', 'पार्सल', 'parcel'],
    kyc: ['केवायसी', 'কেওয়াইসি', 'கேஒய்சி', 'కేవైసీ', 'केवाईसी', 'kyc', 'खाता बंद', 'के वाई सी'],
    otp: ['ওটিপি', 'ஓடிபி', 'ఓటీపీ', 'ओटीपी', 'otp', 'पिन', 'pin', 'ओ टी पी'],
    family: ['ছেলে', 'மகன்', 'కొడుకు', 'परिवार', 'बेटा', 'बेटे', 'family', 'एक्सीडेंट'],
    electricity: ['वीज', 'বিদ্যুৎ', 'মিটার', 'மின்சார', 'கரண்ட்', 'కరెంట్', 'విద్యుత్', 'बिजली', 'bijli', 'electricity'],
    lottery: ['बक्षीस', 'লটারি', 'লাটারি', 'லாட்டரி', 'లాటరీ', 'लॉटरी', 'lottery', 'इनाम', 'kbc', 'केबीसी'],
    upi: ['ভুল করে', 'தவறுதலாக', 'పొరపాటున', 'यूपीआई', 'upi', 'रिफंड', 'refund', 'गलती से', 'क्यूआर', 'qr'],
    job: ['घरबसल्या', 'ঘরে বসে', 'வீட்டிலிருந்தே', 'ఇంటి నుండే', 'नौकरी', 'job', 'टास्क', 'task', 'घर बैठे'],
    investment: ['दुप्पट', 'দ্বিগুণ', 'இரட்டிப்பு', 'రెట్టింపు', 'निवेश', 'investment', 'डबल', 'दोगुना', 'trading', 'ट्रेडिंग', 'क्रिप्टो'],
    remote: ['এনিডেস্ক', 'எனிடெஸ்க்', 'ఎనీడెస్క్', 'एनीडेस्क', 'anydesk', 'स्क्रीन शेयर', 'screen share', 'टीमव्यूअर'],
  };

  const LANG_WORDS = {
    hi: ['हिंदी', 'हिन्दी', 'hindi'],
    en: ['english', 'अंग्रेजी', 'अंग्रेज़ी', 'इंग्लिश', 'ইংরেজি', 'ஆங்கிலம்', 'ఇంగ్లీష్'],
    mr: ['मराठी', 'marathi'],
    bn: ['বাংলা', 'bangla', 'bengali', 'बंगाली', 'बांग्ला'],
    ta: ['தமிழ்', 'tamil', 'तमिल'],
    te: ['తెలుగు', 'telugu', 'तेलुगु', 'तेलगु'],
  };
  const LANG_CUES = ['में बात', 'मे बात', 'भाषा', 'language', 'बोलो', 'बोलिए', 'switch', 'change', 'मध्ये बोल', 'ভাষা', 'মে কথা', 'বলো', 'மொழி', 'பேசு', 'భాష', 'మాట్లాడు'];
  function langOf(n, wc) {
    for (const [code, list] of Object.entries(LANG_WORDS)) {
      if (any(n, list) && (wc <= 3 || any(n, LANG_CUES))) return code;
    }
    return null;
  }

  function topicOf(n) {
    for (const [id, list] of Object.entries(TOPICS)) if (any(n, list)) return id;
    return null;
  }

  /**
   * @returns {{intent:string, route:string, topic?:string, text:string}}
   */
  function route(text) {
    const n = norm(text);
    const wc = n.trim().split(' ').filter(Boolean).length;
    if (!wc) return { intent: 'empty', route: null, text };

    if (any(n, SOS)) return { intent: 'sos', route: '/help', text };
    const lang = langOf(n, wc);
    if (lang) return { intent: 'language', route: null, lang, text };
    if (any(n, CAPABILITY)) return { intent: 'capability', route: null, text };
    if (any(n, HOME) && wc <= 4) return { intent: 'home', route: '/', text };

    // "I'm on a call right now" -> Live Call Shield; "what is Divya Raksha" -> About.
    if (any(n, ['call shield', 'live call', 'shield', 'शील्ड', 'कॉल चल रही', 'कॉल पर हूँ', 'कॉल पर हूं', 'अभी कॉल', 'इस कॉल को सुनो', 'कॉल सुनो', 'listen to this call', 'on a call', 'on call now'])) {
      return { intent: 'shield', route: '/shield', text };
    }
    if (wc <= 6 && any(n, ['about', 'divya raksha kya hai', 'divya raksha क्या है', 'ये ऐप क्या है', 'यह ऐप क्या है', 'what is divya raksha', 'references', 'sources'])) {
      return { intent: 'about', route: '/about', text };
    }
    const narrative = any(n, NARRATIVE);
    // "Check my SMS" (short command, not a story about a message) opens the SMS guard.
    if (!narrative && wc <= 6 && any(n, ['sms', 'एसएमएस', 'इनबॉक्स', 'inbox', 'मैसेज जाँच', 'मैसेज जांच', 'मैसेज चेक', 'ओटीपी वाला मैसेज', 'ओटीपी मैसेज', 'check message', 'check my messages', 'otp message', 'এসএমএস', 'மெசேஜ் சரிபார்', 'ఎస్ఎంఎస్'])) {
      return { intent: 'sms', route: '/sms', text };
    }
    const scam = D.analyze(text);

    // A story about a call/message, or a question "is this a scam", is a check.
    if (narrative || (any(n, CHECK) && wc >= 5) || (wc >= 7 && scam.score >= 3)) {
      return { intent: 'check', route: '/result', text };
    }
    if (any(n, FAMILY)) return { intent: 'family', route: '/result', text };
    if (any(n, HELPLINE)) return { intent: 'helpline', route: '/help', text };
    if (any(n, PRACTICE)) return { intent: 'practice', route: '/practice', text };
    if (any(n, HISTORY)) return { intent: 'history', route: '/history', text };
    if (any(n, ALERTS)) return { intent: 'alerts', route: '/alerts', text };

    const topic = topicOf(n);
    if (any(n, LEARN) || (topic && wc <= 4)) {
      return topic ? { intent: 'learn', route: '/learn/' + topic, topic, text } : { intent: 'library', route: '/learn', text };
    }
    if (any(n, LIBRARY)) return { intent: 'library', route: '/learn', text };
    if (any(n, CHECK)) return { intent: 'check_start', route: '/check', text };

    // Longer free speech is most likely someone describing what happened.
    if (wc >= 6) return { intent: 'check', route: '/result', text };
    return { intent: 'unknown', route: null, text };
  }

  /** "धोखा" / "सही" answers in practice mode. Returns 'scam' | 'safe' | null. */
  function scamOrSafe(text) {
    const n = norm(text);
    if (any(n, ['धोखा', 'धोका', 'फ्रॉड', 'fraud', 'scam', 'स्कैम', 'नकली', 'fake', 'ठग', 'झूठ', 'गलत', 'फसवणूक', 'प्रतारणा', 'প্রতারণা', 'ঠগ', 'জাল', 'ভুয়া', 'மோசடி', 'பொய்', 'ஏமாற்று', 'మోసం', 'నకిలీ', 'ఫ్రాడ్'])) return 'scam';
    if (any(n, ['सही', 'असली', 'ठीक', 'real', 'genuine', 'सच', 'safe', 'सेफ', 'भरोसे', 'खरं', 'बरोबर', 'ঠিক', 'আসল', 'সত্যি', 'சரி', 'உண்மை', 'நிஜம்', 'సరే', 'నిజం', 'సరైనది'])) return 'safe';
    return null;
  }

  return { route, scamOrSafe, TOPICS };
});
