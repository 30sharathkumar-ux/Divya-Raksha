/*
 * Divya Raksha - scam detector.
 *
 * Takes what a person SAID about a call / SMS / message (Hindi, Hinglish or
 * English, as produced by speech recognition) and returns:
 *   verdict: 'scam' | 'suspicious' | 'safe' | 'need_more'
 *   category: which known scam pattern it matches
 *   reasons: plain-language reasons (Hindi), steps: what to do now.
 *
 * Rule-based on purpose: works offline, needs no API key, is explainable,
 * and every rule is unit tested. Runs in the browser and in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ScamDetect = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CATEGORIES = [
    {
      id: 'digital_arrest', icon: '👮', name: 'नकली पुलिस / "डिजिटल अरेस्ट"', nameEn: 'Fake police / "digital arrest"',
      signals: [
        { w: 3, why: 'असली पुलिस या CBI फ़ोन या वीडियो कॉल पर गिरफ़्तार नहीं करती', k: ['डिजिटल अरेस्ट', 'डिजिटल गिरफ्तारी', 'digital arrest', 'वीडियो कॉल', 'video call', 'कैमरा ऑन'] },
        { w: 2, why: 'फ़ोन करने वाले ने खुद को पुलिस, CBI या सरकारी अफ़सर बताया', k: ['पुलिस', 'police', 'सीबीआई', 'cbi', 'ईडी', 'नारकोटिक्स', 'narcotics', 'कस्टम', 'customs', 'क्राइम ब्रांच', 'crime branch', 'इंस्पेक्टर', 'inspector', 'अफसर', 'officer', 'ट्राई', 'trai', 'साइबर सेल'] },
        { w: 2, why: 'गिरफ़्तारी, केस या जेल की धमकी दी गई', k: ['अरेस्ट', 'arrest', 'गिरफ्तार', 'वारंट', 'warrant', 'केस', 'case', 'एफआईआर', 'fir', 'जेल', 'jail', 'कोर्ट', 'court'] },
        { w: 2, why: 'आपके आधार या पार्सल को किसी अपराध से जोड़ा गया', k: ['मनी लॉन्ड्रिंग', 'money laundering', 'ड्रग्स', 'drugs', 'पार्सल', 'parcel', 'हवाला', 'आधार कार्ड से', 'आपके आधार'] },
      ],
      steps: ['फ़ोन तुरंत काट दीजिए। पुलिस कभी फ़ोन पर पैसे नहीं माँगती और "डिजिटल अरेस्ट" जैसा कुछ नहीं होता।', 'कोई पैसा मत भेजिए, कोई ऐप डाउनलोड मत कीजिए।', '1930 पर कॉल करके शिकायत कीजिए।'],
    },
    {
      id: 'kyc', icon: '🏦', name: 'नकली KYC / खाता बंद', nameEn: 'Fake KYC / account block',
      signals: [
        { w: 2, why: 'बैंक कभी फ़ोन या SMS पर KYC अपडेट नहीं करवाता', k: ['केवाईसी', 'kyc', 'के वाई सी', 'पैन कार्ड', 'pan card', 'अपडेट', 'update'] },
        { w: 2, why: 'खाता या सिम बंद होने का डर दिखाया गया', k: ['खाता बंद', 'अकाउंट बंद', 'account block', 'ब्लॉक', 'block', 'बंद हो जाएगा', 'बंद हो जायेगा', 'सिम बंद', 'फ्रीज', 'freeze'] },
        { w: 2, why: 'किसी लिंक या ऐप पर क्लिक करवाया गया', k: ['लिंक', 'link', 'क्लिक', 'click', 'एपीके', 'apk', 'डाउनलोड', 'download'] },
      ],
      steps: ['किसी लिंक पर क्लिक मत कीजिए।', 'अपनी बैंक शाखा में खुद जाइए, या कार्ड के पीछे लिखे नंबर पर फ़ोन कीजिए।', 'OTP या PIN किसी को मत बताइए।'],
    },
    {
      id: 'otp', icon: '🔢', name: 'OTP / PIN माँगना', nameEn: 'Asking for OTP / PIN',
      signals: [
        { w: 4, why: 'OTP, PIN या पासवर्ड कोई भी असली बैंक या कंपनी नहीं माँगती', k: ['ओटीपी', 'otp', 'ओ टी पी', 'पिन', 'pin', 'पासवर्ड', 'password', 'सीवीवी', 'cvv', 'कोड बताओ', 'कोड बताइए', 'कोड बता', 'मैसेज में जो नंबर'] },
      ],
      steps: ['OTP और PIN कभी किसी को मत बताइए — बैंक वाले को भी नहीं।', 'अगर बता दिया है, तो तुरंत बैंक को फ़ोन करके खाता और कार्ड ब्लॉक करवाइए।', '1930 पर कॉल कीजिए।'],
    },
    {
      id: 'family', icon: '🚑', name: 'परिवार के नाम पर इमरजेंसी', nameEn: 'Family emergency scam',
      signals: [
        { w: 2, why: 'परिवार के किसी सदस्य के मुसीबत में होने की बात कही गई', k: ['बेटा', 'बेटे', 'बेटी', 'son', 'daughter', 'पोता', 'पोती', 'नाती', 'नातिन', 'भतीजा', 'आपका बच्चा'] },
        { w: 2, why: 'हादसे, अस्पताल या थाने का डर दिखाया गया', k: ['एक्सीडेंट', 'accident', 'दुर्घटना', 'अस्पताल', 'hospital', 'थाने', 'पकड़ लिया', 'पकड़ा गया', 'किडनैप', 'kidnap', 'अगवा', 'रेप केस'] },
      ],
      steps: ['पहले खुद अपने परिवार वाले को उनके पुराने नंबर पर फ़ोन कीजिए।', 'घबराकर पैसे मत भेजिए।', 'शक हो तो 112 पर कॉल कीजिए।'],
    },
    {
      id: 'electricity', icon: '💡', name: 'बिजली कटने की धमकी', nameEn: 'Electricity cut threat',
      signals: [
        { w: 2, why: 'बिजली कंपनी SMS या फ़ोन पर "आज रात कनेक्शन कटेगा" नहीं कहती', k: ['बिजली', 'bijli', 'electricity', 'लाइट कट', 'लाइट काट', 'कनेक्शन', 'connection', 'मीटर', 'meter'] },
        { w: 2, why: 'पिछला बिल बाकी बताकर डराया गया', k: ['बिल', 'bill', 'बकाया', 'pending', 'पेंडिंग'] },
      ],
      steps: ['SMS में दिए नंबर पर फ़ोन मत कीजिए।', 'बिल सिर्फ़ अपनी बिजली कंपनी के ऑफ़िस या आधिकारिक ऐप से जाँचिए।'],
    },
    {
      id: 'lottery', icon: '🎁', name: 'लॉटरी / इनाम', nameEn: 'Lottery / prize',
      signals: [
        { w: 3, why: 'बिना खेले कोई लॉटरी या इनाम नहीं मिलता', k: ['लॉटरी', 'lottery', 'इनाम', 'prize', 'जीत गए', 'जीते हैं', 'जीता है', 'kbc', 'केबीसी', 'कौन बनेगा करोड़पति', 'लकी ड्रा', 'lucky draw', 'गिफ्ट', 'gift'] },
        { w: 2, why: 'इनाम देने से पहले फ़ीस या टैक्स माँगा गया', k: ['प्रोसेसिंग', 'processing', 'फीस', 'fee', 'टैक्स', 'tax', 'चार्ज', 'charge', 'जीएसटी'] },
      ],
      steps: ['इनाम के लिए कोई फ़ीस मत भरिए।', 'नंबर ब्लॉक कीजिए और 1930 पर बताइए।'],
    },
    {
      id: 'upi', icon: '📲', name: 'UPI / रिफ़ंड धोखा', nameEn: 'UPI / refund trick',
      signals: [
        { w: 3, why: 'पैसे पाने के लिए कभी PIN डालना या QR स्कैन करना नहीं पड़ता', k: ['क्यूआर', 'qr', 'स्कैन', 'scan', 'रिक्वेस्ट', 'request', 'collect', 'पैसे पाने के लिए', 'पैसे लेने के लिए', 'receive'] },
        { w: 2, why: '"गलती से पैसे भेज दिए, वापस करो" — यह आम चाल है', k: ['गलती से', 'galti se', 'by mistake', 'रिफंड', 'refund', 'कैशबैक', 'cashback', 'वापस करो', 'वापस कर दो', 'वापस कर दीजिए', 'लौटा दो'] },
      ],
      steps: ['पैसे लेने के लिए कभी PIN मत डालिए।', '"गलती से भेजे" पैसे खुद मत लौटाइए — बैंक से पूछिए।'],
    },
    {
      id: 'job', icon: '💼', name: 'घर बैठे नौकरी / टास्क', nameEn: 'Work-from-home / task job',
      signals: [
        { w: 2, why: 'घर बैठे आसान कमाई का लालच दिया गया', k: ['घर बैठे', 'work from home', 'पार्ट टाइम', 'part time', 'टास्क', 'task', 'वीडियो लाइक', 'रिव्यू', 'review', 'कमाई', 'कमाओ', 'earn'] },
        { w: 2, why: 'काम शुरू करने से पहले पैसे जमा करवाए गए', k: ['जमा करो', 'जमा करना', 'deposit', 'रजिस्ट्रेशन', 'registration', 'सिक्योरिटी', 'security'] },
      ],
      steps: ['कोई असली नौकरी पहले पैसे नहीं माँगती।', 'टेलीग्राम या व्हाट्सऐप ग्रुप छोड़ दीजिए और नंबर ब्लॉक कीजिए।'],
    },
    {
      id: 'investment', icon: '📈', name: 'पैसे दोगुने / निवेश', nameEn: 'Double-money investment',
      signals: [
        { w: 3, why: 'गारंटी वाला मोटा मुनाफ़ा धोखे का पक्का निशान है', k: ['डबल', 'double', 'दोगुना', 'दुगना', 'दोगुने', 'गारंटी', 'guarantee', 'पक्का मुनाफा'] },
        { w: 1, why: 'ट्रेडिंग या क्रिप्टो में पैसे लगाने को कहा गया', k: ['ट्रेडिंग', 'trading', 'शेयर', 'क्रिप्टो', 'crypto', 'बिटकॉइन', 'bitcoin', 'मुनाफा', 'profit'] },
      ],
      steps: ['गारंटी वाले मुनाफ़े पर भरोसा मत कीजिए।', 'सिर्फ़ SEBI में रजिस्टर्ड ब्रोकर से ही निवेश कीजिए।'],
    },
    {
      id: 'remote', icon: '🖥️', name: 'फ़ोन कंट्रोल करने वाला ऐप', nameEn: 'Screen-sharing app',
      signals: [
        { w: 4, why: 'AnyDesk या TeamViewer जैसे ऐप से ठग आपका फ़ोन चला सकते हैं', k: ['एनीडेस्क', 'anydesk', 'any desk', 'टीमव्यूअर', 'teamviewer', 'क्विक सपोर्ट', 'quicksupport', 'स्क्रीन शेयर', 'screen share'] },
      ],
      steps: ['वह ऐप तुरंत हटाइए (अनइंस्टॉल कीजिए)।', 'इंटरनेट बंद करके तुरंत बैंक को फ़ोन कीजिए।', '1930 पर शिकायत कीजिए।'],
    },
  ];


  // Extra keywords in Marathi, Bengali, Tamil and Telugu (plus common transliterations),
  // keyed by signal id (<category>_<index>) or flag id.
  const EXTRA = {
    digital_arrest_0: ['डिजिटल अटक', 'ডিজিটাল অ্যারেস্ট', 'ভিডিও কল', 'டிஜிட்டல் அரெஸ்ட்', 'வீடியோ கால்', 'డిజిటల్ అరెస్ట్', 'వీడియో కాల్'],
    digital_arrest_1: ['पोलीस', 'पोलिस', 'अधिकारी', 'পুলিশ', 'সিবিআই', 'অফিসার', 'কাস্টমস', 'போலீஸ்', 'காவல்', 'சிபிஐ', 'அதிகாரி', 'கஸ்டம்ஸ்', 'పోలీస్', 'పోలీసు', 'సీబీఐ', 'అధికారి', 'కస్టమ్స్'],
    digital_arrest_2: ['अटक', 'गुन्हा', 'तुरुंग', 'গ্রেফতার', 'গ্রেপ্তার', 'মামলা', 'জেল', 'கைது', 'வழக்கு', 'சிறை', 'అరెస్ట్', 'కేసు', 'జైలు'],
    digital_arrest_3: ['ड्रग्ज', 'পার্সেল', 'ড্রাগস', 'মানি লন্ডারিং', 'பார்சல்', 'போதைப்பொருள்', 'பணமோசடி', 'పార్సెల్', 'డ్రగ్స్', 'మనీ లాండరింగ్'],
    kyc_0: ['केवायसी', 'কেওয়াইসি', 'আপডেট', 'கேஒய்சி', 'அப்டேட்', 'కేవైసీ', 'అప్డేట్', 'అప్‌డేట్'],
    kyc_1: ['खाते बंद', 'बंद होईल', 'অ্যাকাউন্ট বন্ধ', 'বন্ধ হয়ে যাবে', 'ব্লক', 'கணக்கு முடக்க', 'முடக்கப்படும்', 'பிளாக்', 'ఖాతా బ్లాక్', 'బ్లాక్', 'మూసివేయబడుతుంది'],
    kyc_2: ['লিংক', 'লিঙ্ক', 'ক্লিক', 'லிங்க்', 'கிளிக்', 'లింక్', 'క్లిక్'],
    otp_0: ['ওটিপি', 'পিন', 'পাসওয়ার্ড', 'ஓடிபி', 'ஓ டி பி', 'பின் நம்பர்', 'கடவுச்சொல்', 'ఓటీపీ', 'ఓటిపి', 'పిన్', 'పాస్వర్డ్'],
    family_0: ['मुलगा', 'मुलगी', 'नातू', 'ছেলে', 'মেয়ে', 'নাতি', 'மகன்', 'மகள்', 'பேரன்', 'కొడుకు', 'కూతురు', 'మనవడు'],
    family_1: ['अपघात', 'रुग्णालय', 'दवाखाना', 'দুর্ঘটনা', 'হাসপাতাল', 'অ্যাক্সিডেন্ট', 'விபத்து', 'மருத்துவமனை', 'ஆஸ்பத்திரி', 'ప్రమాదం', 'ఆసుపత్రి', 'యాక్సిడెంట్'],
    electricity_0: ['वीज', 'বিদ্যুৎ', 'কারেন্ট', 'মিটার', 'மின்சாரம்', 'மின் இணைப்பு', 'கரண்ட்', 'కరెంట్', 'విద్యుత్'],
    electricity_1: ['थकबाकी', 'বিল', 'বকেয়া', 'பில்', 'நிலுவை', 'బిల్లు', 'బకాయి'],
    lottery_0: ['बक्षीस', 'লটারি', 'পুরস্কার', 'জিতেছেন', 'லாட்டரி', 'பரிசு', 'வென்றுள்ளீர்கள்', 'లాటరీ', 'బహుమతి', 'గెలిచారు'],
    lottery_1: ['शुल्क', 'ফি', 'চার্জ', 'ট্যাক্স', 'கட்டணம்', 'வரி', 'ఫీజు', 'పన్ను', 'చార్జ్'],
    upi_0: ['কিউআর', 'স্ক্যান', 'রিকোয়েস্ট', 'க்யூஆர்', 'ஸ்கேன்', 'ரிக்வெஸ்ட்', 'క్యూఆర్', 'స్కాన్', 'రిక్వెస్ట్'],
    upi_1: ['चुकून', 'परत करा', 'ভুল করে', 'ফেরত দিন', 'রিফান্ড', 'தவறுதலாக', 'திருப்பி அனுப்ப', 'ரீஃபண்ட்', 'పొరపాటున', 'తిరిగి పంపండి', 'రీఫండ్'],
    job_0: ['घरबसल्या', 'ঘরে বসে', 'টাস্ক', 'வீட்டிலிருந்தே', 'டாஸ்க்', 'ఇంటి నుండే', 'టాస్క్'],
    job_1: ['জমা দিন', 'রেজিস্ট্রেশন', 'டெபாசிட்', 'பதிவு கட்டணம்', 'డిపాజిట్', 'రిజిస్ట్రేషన్'],
    investment_0: ['दुप्पट', 'দ্বিগুণ', 'গ্যারান্টি', 'இரட்டிப்பு', 'உத்தரவாதம்', 'రెట్టింపు', 'గ్యారంటీ'],
    investment_1: ['ট্রেডিং', 'ক্রিপ্টো', 'டிரேடிங்', 'கிரிப்டோ', 'ట్రేడింగ్', 'క్రిప్టో'],
    remote_0: ['এনিডেস্ক', 'স্ক্রিন শেয়ার', 'எனிடெஸ்க்', 'ஸ்கிரீன் ஷேர்', 'ఎనీడెస్క్', 'స్క్రీన్ షేర్'],
    money: ['पैसे पाठवा', 'पैसे पाठव', 'টাকা পাঠান', 'টাকা পাঠাও', 'টাকা', 'பணம் அனுப்ப', 'பணம்', 'ரூபாய்', 'డబ్బు పంపండి', 'డబ్బు', 'రూపాయలు'],
    urgency: ['लगेच', 'ताबडतोब', 'এখনই', 'তাড়াতাড়ি', 'জরুরি', 'உடனே', 'உடனடியாக', 'அவசரம்', 'వెంటనే', 'త్వరగా', 'అత్యవసరం'],
    secrecy: ['कोणालाही सांगू नका', 'कुणाला सांगू नका', 'কাউকে বলবেন না', 'কাউকে বলো না', 'யாரிடமும் சொல்ல', 'ఎవరికీ చెప్పొద్దు', 'ఎవరికీ చెప్పకండి'],
    threat: ['धमकी', 'হুমকি', 'மிரட்ட', 'బెదిరించ'],
  };
  CATEGORIES.forEach((c) => c.signals.forEach((s, i) => {
    s.id = c.id + '_' + i;
    if (EXTRA[s.id]) s.k = s.k.concat(EXTRA[s.id]);
  }));

  // General red flags that make any story more dangerous.
  const FLAGS = [
    { id: 'money', w: 2, ask: 'क्या उन्होंने पैसे भेजने को कहा?', why: 'पैसे भेजने को कहा गया', k: ['पैसे भेजो', 'पैसे भेजिए', 'पैसे भेजने', 'पैसा भेजो', 'पैसे मांग', 'पैसे माँग', 'पेमेंट', 'payment', 'ट्रांसफर', 'transfer', 'पैसे डालो', 'भेज दो', 'send money', 'यूपीआई', 'upi', 'गूगल पे', 'google pay', 'फोनपे', 'phonepe', 'पेटीएम', 'paytm', 'रुपये', 'रुपए', '₹'] },
    { id: 'credential', w: 3, ask: 'क्या उन्होंने OTP, PIN या कोई कोड माँगा?', why: 'OTP या PIN माँगा गया', k: [] },
    { id: 'urgency', w: 1, ask: 'क्या उन्होंने जल्दी करने को कहा, जैसे "अभी नहीं किया तो…"?', why: 'जल्दबाज़ी करवाई गई — ठग सोचने का समय नहीं देते', k: ['तुरंत', 'अभी के अभी', 'अभी भेजो', 'जल्दी', 'फौरन', 'आज रात', 'दो घंटे', '2 घंटे', 'urgent', 'immediately'] },
    { id: 'secrecy', w: 2, ask: 'क्या उन्होंने कहा कि किसी को मत बताना?', why: 'किसी को न बताने को कहा गया — यह ठगों की पहचान है', k: ['किसी को मत', 'किसी को नहीं बताना', 'मत बताना', 'मत बताइए', 'मत बताओ', 'secret', 'गुप्त'] },
    { id: 'threat', w: 1, why: 'डर या धमकी दी गई', k: ['धमकी', 'डराया', 'डरा दिया', 'threat', 'सज़ा', 'सजा', 'penalty', 'जुर्माना'] },
    { id: 'link', w: 1, ask: 'क्या कोई लिंक या ऐप भेजा गया?', why: 'अनजान लिंक या ऐप भेजा गया', k: [] },
  ];
  FLAGS.forEach((f) => { if (EXTRA[f.id]) f.k = f.k.concat(EXTRA[f.id]); });
  const ASK_ORDER = ['money', 'credential', 'link', 'secrecy', 'urgency'];

  const SCAM_AT = 5;
  const SUSPICIOUS_AT = 3;

  /** Normalize a story for matching across supported scripts and spelling variants. */
  function normalize(text) {
    return ' ' + String(text || '')
      .normalize('NFC')
      .toLowerCase()
      .replace(/़/g, '') // nukta
      .replace(/ँ/g, 'ं') // chandrabindu -> anusvara
      .replace(/[^\p{L}\p{M}\p{N}₹+\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim() + ' ';
  }

  const isLatin = (s) => /^[\x00-\x7F]+$/.test(s);

  /** Phrase match: Latin phrases must match whole words; Devanagari phrases match as substrings. */
  function has(norm, phrase) {
    const p = normalize(phrase).trim();
    if (!p) return false;
    if (isLatin(p)) return norm.includes(' ' + p + ' ');
    return norm.includes(p);
  }

  function words(text) {
    return normalize(text).trim().split(' ').filter(Boolean);
  }

  /**
   * Analyse a description.
   * @param {string} text what the person said
   * @param {object} [answers] follow-up answers, e.g. {money: true, credential: false}
   */
  function analyze(text, answers = {}) {
    const norm = normalize(text);
    const wordCount = words(text).length;

    const cats = CATEGORIES.map((c) => {
      const hits = c.signals.filter((s) => s.k.some((k) => has(norm, k)));
      return { cat: c, score: hits.reduce((a, s) => a + s.w, 0), hits };
    }).sort((a, b) => b.score - a.score);

    const otpCat = cats.find((c) => c.cat.id === 'otp');
    const kycCat = cats.find((c) => c.cat.id === 'kyc');
    const flagHits = FLAGS.filter((f) => {
      if (answers[f.id] === true) return true;
      if (answers[f.id] === false) return false;
      if (f.id === 'credential') return otpCat.score > 0;
      if (f.id === 'link') return kycCat.hits.some((h) => h.k.includes('लिंक'));
      return f.k.some((k) => has(norm, k));
    });

    const top = cats[0];
    // OTP is counted once: as its category if it is the top match, else as a flag.
    const flagScore = flagHits
      .filter((f) => !(f.id === 'credential' && top.cat.id === 'otp' && !answers.credential))
      .reduce((a, f) => a + f.w, 0);
    const score = top.score + flagScore;

    let verdict;
    // Some signals are decisive on their own (asking for OTP/PIN, screen-sharing apps).
    const decisive = cats.some((c) => c.hits.some((h) => h.w >= 4));
    if (score >= SCAM_AT || decisive) verdict = 'scam';
    else if (score >= SUSPICIOUS_AT) verdict = 'suspicious';
    else if (wordCount < 5 && score === 0) verdict = 'need_more';
    else verdict = 'safe';

    const category = top.score >= 2 ? top.cat : null;
    const reasons = [];
    const reasonIds = [];
    (category ? top.hits : []).forEach((h) => { reasons.push(h.why); reasonIds.push(h.id); });
    flagHits.forEach((f) => {
      if (!(f.id === 'credential' && category && category.id === 'otp')) { reasons.push(f.why); reasonIds.push(f.id); }
    });

    const steps = category
      ? category.steps.slice()
      : verdict === 'safe' || verdict === 'need_more'
        ? ['फिर भी: OTP, PIN और पासवर्ड किसी को मत बताइए।', 'शक हो तो फ़ोन काटकर खुद आधिकारिक नंबर पर फ़ोन कीजिए।']
        : ['कोई पैसा या OTP मत दीजिए।', 'फ़ोन काटकर खुद आधिकारिक नंबर पर बात कीजिए।', 'शक हो तो 1930 पर कॉल कीजिए।'];

    // A follow-up question helps when we are not sure yet.
    let nextQuestion = null;
    if (verdict === 'suspicious' || (verdict === 'safe' && score > 0)) {
      const id = ASK_ORDER.find((q) => answers[q] === undefined && !flagHits.some((f) => f.id === q));
      if (id) nextQuestion = { id, text: FLAGS.find((f) => f.id === id).ask };
    }

    return {
      verdict,
      score,
      category: category && { id: category.id, icon: category.icon, name: category.name, nameEn: category.nameEn },
      reasons: [...new Set(reasons)].slice(0, 4),
      reasonIds: [...new Set(reasonIds)].slice(0, 4),
      steps,
      nextQuestion,
      wordCount,
    };
  }

  /** Short sentence for Peeku to speak. */
  function spokenSummary(r) {
    const head = {
      scam: 'रुकिए! यह धोखा है।',
      suspicious: 'सावधान! इसमें धोखे के निशान हैं।',
      safe: 'इसमें धोखे का कोई साफ़ निशान नहीं मिला।',
      need_more: 'थोड़ा और बताइए — किसने फ़ोन किया और क्या माँगा?',
    }[r.verdict];
    if (r.verdict === 'need_more') return head;
    const why = r.reasons[0] ? ' ' + r.reasons[0] + '।' : '';
    const step = r.steps[0] ? ' ' + r.steps[0] : '';
    return head + why + step;
  }

  /** Interpret a spoken yes/no answer. Returns true, false or null. */
  function yesNo(text) {
    const n = normalize(text);
    if (/( नहीं | नही | ना | नहि | no | nahi | nahin | नाही | नको | না | না তো | இல்லை | இல்ல | లేదు | కాదు | వద్దు )/.test(n)) return false;
    if (/( हां | हा | हान | जी | yes | haan | han | ha | yeah | माँगा | मांगा | कहा | बोला | भेजा | होय | हो | হ্যাঁ | হাঁ | হ্যা | ஆமா | ஆம் | ஆமாம் | ஆமாங்க | అవును | అవ్ | ఔను )/.test(n)) return true;
    return null;
  }

  return { CATEGORIES, FLAGS, analyze, spokenSummary, yesNo, normalize };
});
