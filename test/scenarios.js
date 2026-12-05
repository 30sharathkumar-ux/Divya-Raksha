/* Both entry points must recognise the same pressure tactics in a call or pasted SMS. */
module.exports = [
  ['fake CBI video call', 'A CBI officer says I am under digital arrest on a video call.', 'scam', 'digital_arrest'],
  ['courier threat', 'Customs says a parcel in my name contains drugs and the police have a warrant.', 'scam', 'digital_arrest'],
  ['registration deposit', 'A recruiter offered work from home and asked for a registration deposit.', 'suspicious', 'job'],
  ['investment promise', 'They guarantee double the profit from crypto trading.', 'suspicious', 'investment'],
  ['familiar voice in distress', 'It sounded exactly like my daughter. She said she was in hospital after an accident.', 'suspicious', 'family'],
  ['KYC deadline', 'The bank says my KYC is pending and my account will block. Click the link immediately.', 'scam', 'kyc'],
  ['OTP disclosure', 'They want me to share my OTP immediately.', 'scam', 'otp'],
  ['secrecy and urgency', 'Please act immediately and keep this secret.', 'suspicious', null],
  ['balance notification', 'Available balance Rs. 2300. Salary credited.', 'safe', null],
];
