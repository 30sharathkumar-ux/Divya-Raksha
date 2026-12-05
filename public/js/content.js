/* Auvira - learning content: scam library, practice calls, emergency steps. */
(function () {
  'use strict';

  const LIBRARY = {
    digital_arrest: {
      color: '#e11d48',
      summary: 'कोई खुद को पुलिस, CBI या कस्टम अफ़सर बताकर वीडियो कॉल पर "गिरफ़्तार" करने का नाटक करता है और पैसे माँगता है।',
      how: ['कहते हैं आपके नाम के पार्सल में ड्रग्स मिले या आपके आधार से मनी लॉन्ड्रिंग हुई।', 'वीडियो कॉल पर नकली थाना या वर्दी दिखाते हैं और कहते हैं — "कैमरा बंद मत करना, किसी को मत बताना"।', '"जाँच" के नाम पर खाते के सारे पैसे एक "सुरक्षित खाते" में भेजने को कहते हैं।'],
      truth: 'भारत में "डिजिटल अरेस्ट" नाम की कोई चीज़ नहीं है। पुलिस कभी फ़ोन या वीडियो कॉल पर पैसे नहीं माँगती।',
    },
    kyc: {
      color: '#4f46e5',
      summary: 'SMS या कॉल आता है कि KYC अपडेट नहीं हुआ, आज खाता या सिम बंद हो जाएगा — और एक लिंक या ऐप भेजा जाता है।',
      how: ['डराने वाला मैसेज: "आज रात आपका खाता बंद हो जाएगा"।', 'लिंक खोलते ही बैंक जैसी नकली वेबसाइट या ऐप खुलता है।', 'वहाँ डाले गए कार्ड नंबर, PIN और OTP से खाता खाली कर दिया जाता है।'],
      truth: 'बैंक कभी SMS लिंक से KYC नहीं करवाता। KYC के लिए खुद शाखा में जाइए।',
    },
    otp: {
      color: '#7c3aed',
      summary: 'कोई बैंक, डिलीवरी या कस्टमर-केयर वाला बनकर कहता है — "आपके फ़ोन पर एक कोड आया है, बता दीजिए"।',
      how: ['बहाना: इनाम, रिफ़ंड, कार्ड अपग्रेड, या "गलती से आपका नंबर डाल दिया"।', 'वह OTP असल में आपके खाते से पैसे निकालने की चाबी होता है।', 'OTP बताते ही कुछ सेकंड में पैसे कट जाते हैं।'],
      truth: 'OTP सिर्फ़ आपके लिए है। बैंक, पुलिस या कंपनी — कोई भी OTP नहीं माँगता।',
    },
    family: {
      color: '#ea580c',
      summary: 'फ़ोन आता है कि आपका बेटा, बेटी या पोता मुसीबत में है — हादसा, अस्पताल या थाना — और तुरंत पैसे चाहिए।',
      how: ['रोती हुई आवाज़ या "पुलिस वाला" बात करता है ताकि आप घबरा जाएँ।', 'कहते हैं — "किसी को मत बताना, बदनामी होगी"।', 'तुरंत UPI पर पैसे भेजने का दबाव बनाते हैं।'],
      truth: 'फ़ोन काटकर खुद अपने बच्चे को उनके पुराने नंबर पर कॉल कीजिए। ज़्यादातर बार वे बिल्कुल ठीक होते हैं।',
    },
    electricity: {
      color: '#ca8a04',
      summary: 'SMS आता है: "आज रात 9:30 बजे आपकी बिजली काट दी जाएगी, पिछला बिल बकाया है, इस नंबर पर कॉल करें।"',
      how: ['नंबर पर कॉल करने पर "बिजली अफ़सर" बात करता है।', 'बिल "अपडेट" करने के लिए कोई ऐप डाउनलोड करवाता है या छोटी रकम भिजवाता है।', 'ऐप से फ़ोन पर कब्ज़ा करके खाते से पैसे निकाल लेते हैं।'],
      truth: 'बिजली कंपनी निजी नंबर से SMS भेजकर कनेक्शन नहीं काटती। बिल सिर्फ़ आधिकारिक ऐप या दफ़्तर से जाँचिए।',
    },
    lottery: {
      color: '#db2777',
      summary: 'बधाई! आपने KBC या कंपनी की लॉटरी में लाखों जीते हैं — बस पहले "टैक्स" या "प्रोसेसिंग फ़ीस" भरिए।',
      how: ['व्हाट्सऐप पर अमिताभ बच्चन या कंपनी के लोगो वाली फ़ोटो भेजते हैं।', 'इनाम पाने के लिए पहले छोटी फ़ीस, फिर और बड़ी फ़ीस माँगते जाते हैं।', 'इनाम कभी नहीं आता।'],
      truth: 'जिस लॉटरी में आपने हिस्सा नहीं लिया, वह आप जीत नहीं सकते। असली इनाम के लिए पहले पैसे नहीं देने पड़ते।',
    },
    upi: {
      color: '#0891b2',
      summary: '"गलती से पैसे भेज दिए, वापस कर दो" या "पैसे लेने के लिए QR स्कैन करो / PIN डालो"।',
      how: ['नकली "पैसे आ गए" वाला SMS भेजते हैं, असल में कुछ नहीं आया होता।', 'या UPI पर "collect request" भेजते हैं — PIN डालते ही पैसे कटते हैं।', 'QR कोड स्कैन करवाकर पैसे भेजवा लेते हैं।'],
      truth: 'पैसे लेने के लिए कभी PIN डालना या QR स्कैन नहीं करना पड़ता। PIN सिर्फ़ पैसे भेजने के लिए होता है।',
    },
    job: {
      color: '#16a34a',
      summary: 'घर बैठे वीडियो लाइक करने या रिव्यू लिखने पर रोज़ हज़ारों रुपये कमाने का ऑफ़र।',
      how: ['पहले छोटे टास्क पर सच में थोड़े पैसे देते हैं, ताकि भरोसा हो जाए।', 'फिर टेलीग्राम ग्रुप में "प्रीमियम टास्क" के लिए पैसे जमा करवाते हैं।', 'बड़ी रकम जमा होते ही ग्रुप गायब।'],
      truth: 'कोई असली नौकरी काम देने से पहले पैसे नहीं माँगती।',
    },
    investment: {
      color: '#0d9488',
      summary: '"30 दिन में पैसे डबल", "गारंटी वाला मुनाफ़ा", शेयर या क्रिप्टो टिप्स वाले व्हाट्सऐप ग्रुप।',
      how: ['नकली ऐप में आपका "मुनाफ़ा" बढ़ता दिखाते हैं।', 'और पैसे लगाने को उकसाते हैं।', 'पैसे निकालने की कोशिश करते ही "टैक्स" माँगते हैं या ऐप बंद।'],
      truth: 'गारंटी वाला बड़ा मुनाफ़ा होता ही नहीं। सिर्फ़ SEBI में रजिस्टर्ड ब्रोकर से निवेश कीजिए।',
    },
    remote: {
      color: '#475569',
      summary: '"मदद" के नाम पर AnyDesk, TeamViewer जैसा ऐप डाउनलोड करवाकर आपका फ़ोन दूर से चलाना।',
      how: ['कस्टमर-केयर या बैंक वाला बनकर "समस्या ठीक करने" को कहते हैं।', 'ऐप खुलते ही वे आपकी स्क्रीन देख सकते हैं।', 'आपके OTP और बैंक ऐप खुद चलाकर पैसे निकाल लेते हैं।'],
      truth: 'कोई बैंक या कंपनी आपसे स्क्रीन-शेयर ऐप डाउनलोड नहीं करवाती।',
    },
  };

  // Practice: Peeku reads what a caller says; the person answers "धोखा" or "सही".
  const PRACTICE = [
    { who: '📞 अनजान नंबर', says: 'नमस्ते, मैं SBI से बोल रहा हूँ। आपका कार्ड ब्लॉक होने वाला है। अभी आपके फ़ोन पर एक OTP आया है, वो बता दीजिए।', scam: true, why: 'बैंक कभी OTP नहीं माँगता।' },
    { who: '📞 आपका बेटा, उसके अपने नंबर से', says: 'माँ, आज ऑफ़िस में देर हो जाएगी, खाना मत रुकना।', scam: false, why: 'जाने-पहचाने नंबर से आम बात — इसमें न पैसे माँगे, न OTP, न डर।' },
    { who: '💬 SMS', says: 'प्रिय ग्राहक, आज रात 9:30 बजे आपकी बिजली काट दी जाएगी। पिछला बिल बकाया है। तुरंत इस नंबर पर कॉल करें।', scam: true, why: 'बिजली कंपनी निजी नंबर से ऐसे SMS नहीं भेजती।' },
    { who: '📹 वीडियो कॉल', says: 'मैं मुंबई क्राइम ब्रांच से इंस्पेक्टर बोल रहा हूँ। आपके आधार से ड्रग्स का पार्सल पकड़ा गया है। कैमरा बंद मत करना, किसी को मत बताना।', scam: true, why: 'पुलिस वीडियो कॉल पर "डिजिटल अरेस्ट" नहीं करती।' },
    { who: '📞 क्लिनिक', says: 'नमस्ते, डॉक्टर शर्मा के क्लिनिक से। कल सुबह 11 बजे आपकी अपॉइंटमेंट है, समय पर आ जाइए।', scam: false, why: 'सिर्फ़ जानकारी दी गई — न पैसे, न OTP, न लिंक।' },
    { who: '💬 व्हाट्सऐप', says: 'बधाई हो! आपने KBC लकी ड्रा में 25 लाख जीते हैं। इनाम पाने के लिए 12,500 रुपये प्रोसेसिंग फ़ीस भेजें।', scam: true, why: 'बिना खेले लॉटरी नहीं मिलती, और असली इनाम के लिए फ़ीस नहीं देनी पड़ती।' },
    { who: '📞 अनजान नंबर', says: 'सर, मैंने गलती से आपको पाँच हज़ार भेज दिए। मैंने रिक्वेस्ट भेजी है, बस PIN डालकर वापस कर दीजिए।', scam: true, why: 'PIN डालने से पैसे आपके खाते से कटते हैं, आते नहीं।' },
    { who: '🏦 बैंक शाखा में', says: 'आपकी पासबुक अपडेट हो गई है। KYC के लिए अगली बार अपना आधार कार्ड साथ लाइएगा।', scam: false, why: 'आप खुद बैंक गए हैं और कोई लिंक, OTP या पैसे नहीं माँगे गए।' },
  ];

  const SOS_STEPS = [
    { t: 'तुरंत 1930 पर कॉल कीजिए', d: 'पहले एक-दो घंटे में शिकायत करने पर पैसे रोके जा सकते हैं। यह राष्ट्रीय साइबर-फ़्रॉड हेल्पलाइन है।' },
    { t: 'अपने बैंक को फ़ोन कीजिए', d: 'कार्ड, UPI और नेट-बैंकिंग तुरंत ब्लॉक करवाइए। नंबर कार्ड के पीछे या पासबुक में होता है।' },
    { t: 'cybercrime.gov.in पर शिकायत', d: 'ऑनलाइन शिकायत दर्ज करके नंबर संभाल कर रखिए।' },
    { t: 'सबूत सँभालिए', d: 'ठग का नंबर, SMS, स्क्रीनशॉट और लेन-देन की जानकारी मत मिटाइए।' },
    { t: 'परिवार को बताइए', d: 'शर्मिंदा मत होइए — ये ठग बहुत चालाक होते हैं। परिवार की मदद लीजिए।' },
  ];

  const LIBRARY_EN = {
    digital_arrest: { summary: 'Someone posing as police, CBI or customs puts you under fake “arrest” on a video call and demands money.', how: ['They say a parcel in your name had drugs, or your Aadhaar was used for money laundering.', 'On video they show a fake police station or uniform and say “don’t switch off the camera, don’t tell anyone”.', 'For the “investigation” they ask you to move all your savings to a “safe account”.'], truth: 'There is no such thing as “digital arrest” in India. Police never ask for money on a phone or video call.' },
    kyc: { summary: 'An SMS or call says your KYC is pending and your account or SIM will be blocked today — with a link or app.', how: ['A scary message: “your account will be closed tonight”.', 'The link opens a fake bank website or app.', 'The card number, PIN and OTP you type there are used to empty your account.'], truth: 'Banks never do KYC through an SMS link. Visit your branch yourself.' },
    otp: { summary: 'Someone posing as a bank, delivery or customer-care agent says “a code just came to your phone, please tell me”.', how: ['The excuse: a prize, a refund, a card upgrade, or “I entered your number by mistake”.', 'That OTP is actually the key to take money from your account.', 'Seconds after you share it, the money is gone.'], truth: 'Your OTP is only for you. No bank, police officer or company ever asks for it.' },
    family: { summary: 'A call says your son, daughter or grandchild is in trouble — an accident, hospital or police station — and needs money now.', how: ['A crying voice or a “police officer” speaks so you panic.', 'They say “don’t tell anyone, it will bring shame”.', 'They push you to send money by UPI immediately.'], truth: 'Hang up and call your child on their usual number. Most of the time they are perfectly fine.' },
    electricity: { summary: 'An SMS says: “Your power will be cut at 9:30 tonight, last bill pending, call this number.”', how: ['The number is answered by an “electricity officer”.', 'They make you install an app or pay a small amount to “update” the bill.', 'The app takes over your phone and empties your account.'], truth: 'Power companies don’t cut connections through SMS from personal numbers. Check bills only on the official app or office.' },
    lottery: { summary: 'Congratulations! You won lakhs in a KBC or company lottery — just pay the “tax” or “processing fee” first.', how: ['They send pictures with a celebrity or company logo on WhatsApp.', 'They ask for a small fee, then a bigger one, again and again.', 'The prize never arrives.'], truth: 'You can’t win a lottery you never entered. Real prizes never ask you to pay first.' },
    upi: { summary: '“I sent you money by mistake, please return it” — or “scan this QR / enter PIN to receive money”.', how: ['They send a fake “money received” SMS; nothing actually came.', 'Or they send a UPI collect request — entering your PIN sends your money.', 'Or they make you scan a QR code that pays them.'], truth: 'You never need a PIN or a QR scan to receive money. The PIN is only for sending.' },
    job: { summary: 'An offer to earn thousands a day from home by liking videos or writing reviews.', how: ['At first they really pay a little for small tasks, to win trust.', 'Then in a Telegram group you must deposit money for “premium tasks”.', 'Once the big deposit is in, the group disappears.'], truth: 'No real job asks you to pay before giving work.' },
    investment: { summary: '“Double your money in 30 days”, “guaranteed profit”, share or crypto tip groups on WhatsApp.', how: ['A fake app shows your “profit” growing.', 'They push you to invest more and more.', 'When you try to withdraw they demand “tax”, or the app shuts.'], truth: 'Guaranteed big profits don’t exist. Invest only through SEBI-registered brokers.' },
    remote: { summary: 'In the name of “help”, they make you install AnyDesk, TeamViewer or similar to control your phone remotely.', how: ['They pose as customer care or bank staff who will “fix the problem”.', 'Once the app opens, they can see your screen.', 'They read your OTPs and use your bank app to take the money.'], truth: 'No bank or company will ever ask you to install a screen-sharing app.' },
  };

  const PRACTICE_EN = [
    { who: '📞 Unknown number', says: 'Hello, I’m calling from SBI. Your card is about to be blocked. An OTP just came to your phone — please tell me.', scam: true, why: 'Banks never ask for an OTP.' },
    { who: '📞 Your son, from his own number', says: 'Mum, I’ll be late from office today, don’t wait for dinner.', scam: false, why: 'A normal call from a known number — no money, no OTP, no fear.' },
    { who: '💬 SMS', says: 'Dear customer, your electricity will be cut at 9:30 tonight. Last bill pending. Call this number immediately.', scam: true, why: 'Power companies don’t send such SMS from personal numbers.' },
    { who: '📹 Video call', says: 'This is an inspector from Mumbai crime branch. A parcel with drugs was caught on your Aadhaar. Don’t switch off the camera, don’t tell anyone.', scam: true, why: 'Police never do a “digital arrest” on a video call.' },
    { who: '📞 Clinic', says: 'Hello, from Dr Sharma’s clinic. Your appointment is tomorrow at 11 am, please be on time.', scam: false, why: 'Only information — no money, no OTP, no link.' },
    { who: '💬 WhatsApp', says: 'Congratulations! You won 25 lakh in the KBC lucky draw. Send a 12,500 rupee processing fee to claim it.', scam: true, why: 'You can’t win without entering, and real prizes never ask for a fee.' },
    { who: '📞 Unknown number', says: 'Sir, I sent you five thousand by mistake. I’ve sent a request — just enter your PIN and return it.', scam: true, why: 'Entering your PIN takes money out of your account; it doesn’t bring it in.' },
    { who: '🏦 At your bank branch', says: 'Your passbook is updated. Please bring your Aadhaar card next time for KYC.', scam: false, why: 'You went to the bank yourself and no link, OTP or money was asked for.' },
  ];

  /** Content in the language the guide is shown in ('hi' or 'en'). */
  function library(id, lang) {
    const base = LIBRARY[id];
    return lang === 'en' ? { ...base, ...LIBRARY_EN[id] } : base;
  }
  function practice(lang) {
    return lang === 'en' ? PRACTICE_EN : PRACTICE;
  }

  window.AuviraContent = { LIBRARY, PRACTICE, SOS_STEPS, library, practice };
})();
