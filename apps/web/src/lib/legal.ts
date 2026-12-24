/**
 * The Terms and the Privacy Policy (English; ui-legal.ts has the short version in every language).
 * Keep the Privacy Policy true to the code. When it changes, update LEGAL_UPDATED here and
 * POLICY_VERSION in lib/server/accounts.ts, which is stored with each new sign-up's consent.
 */
export const LEGAL_UPDATED = '2026-12-19';

/** A string is a paragraph; an array is a bullet list. */
export type LegalSection = { id: string; title: string; body: (string | string[])[] };

export const PRIVACY: LegalSection[] = [
  { id: 'who', title: 'Who this covers', body: [
    'This policy explains what Astromihira ("we") does with personal information when you use this website. If anything here is unclear, write to us through the Contact page.',
  ] },
  { id: 'without-account', title: 'Using the site without an account', body: [
    'You can read the panchangam and get every reading without signing up. When you enter birth details, they are sent to our server to work out the reading and are not saved there. They stay in your browser tab and are gone when you close it.',
  ] },
  { id: 'account', title: 'What we keep if you create an account', body: [
    [
      'Your email address, your username and a scrambled (hashed) form of your password. We cannot see the password itself.',
      'The profiles you save: name, relation, gender, and the date, time and place of birth.',
      'Your settings, such as home city, time zone, clock format and panchangam style.',
      'A record of when you agreed to this policy, and your current sign-ins, which last up to 30 days.',
    ],
    'Profiles and settings are encrypted before they are stored.',
  ] },
  { id: 'contact', title: 'When you write to us', body: [
    'The Contact page asks for your email address, your message and, if you like, your name. We use them only to answer you and to fix what you report. Messages kept on the site are encrypted, and are removed after about six months. If a message reaches us by email, or we reply by email, a copy also stays in our mailbox until we delete it.',
  ] },
  { id: 'technical', title: 'Technical information', body: [
    'To stop abuse, we count requests for a short time against an internet (IP) address or the username or email used to sign in. Our hosting companies also keep standard server logs, which can include IP addresses, pages requested and browser type.',
  ] },
  { id: 'cookies', title: 'Cookies and browser storage', body: [
    'We use only what the site needs to work:',
    [
      'A sign-in cookie, if you have an account.',
      'A cookie that remembers your language.',
      'Browser storage for your settings, alert choices and the profile you last picked. Birth details entered without an account are held only until the tab is closed.',
    ],
    'There are no advertising cookies, no trackers and no analytics.',
  ] },
  { id: 'use', title: 'How we use it, and what we never do', body: [
    'We use your information to show your readings, keep your account working and secure, and answer your messages. We rely on your consent for the details you choose to save.',
    'We do not sell your information, show you ads based on it, or send your birth details to an AI service. Readings are calculated by our own software.',
  ] },
  { id: 'sharing', title: 'Who else handles it', body: [
    'These companies run parts of the site for us and handle information only to do that:',
    [
      'Vercel hosts the website.',
      'Neon hosts the database.',
      'Render hosts the calculation service, which receives birth details to compute a reading and does not store them.',
      'Resend would deliver our emails if we turn email on.',
    ],
    'Their servers may be outside India, including in Singapore. We may also share information when the law requires it.',
  ] },
  { id: 'keep', title: 'How long we keep it', body: [
    'We keep account information until you delete it. Deleting a profile, or your whole account, removes it from our database straight away. Our database provider may hold recovery copies for a short time after that.',
  ] },
  { id: 'choices', title: 'Your choices and rights', body: [
    'On the Account page you can download everything in your account, change your password, or delete the account. You can edit or delete profiles at any time.',
    'You can also ask us to show, correct or erase your information, withdraw your consent, or raise a complaint: use the Contact page and choose "Help with my account". If you are in India and our answer does not settle it, you may take the complaint to the Data Protection Board of India.',
  ] },
  { id: 'others', title: 'Other people’s details and children', body: [
    'Save someone else’s birth details only with their permission. Save a child’s details only if you are their parent or guardian. Accounts are for people aged 18 or over, and Marriage Match is only for adults.',
  ] },
  { id: 'security', title: 'Security', body: [
    'We use encrypted connections, encrypted storage for birth details, hashed passwords and limits on repeated attempts. No website can promise perfect security. If a breach affects you, we will tell you and the authorities as the law requires.',
  ] },
  { id: 'changes', title: 'Changes to this policy', body: [
    'If we change this policy, we will update this page and the date at the top.',
  ] },
];

export const TERMS: LegalSection[] = [
  { id: 'agree', title: 'Agreeing to these terms', body: [
    'By using Astromihira you accept these terms. If you do not agree with them, please do not use the site.',
  ] },
  { id: 'what', title: 'What Astromihira is', body: [
    'Astromihira shows a daily panchangam and Jyotisham readings worked out by the Andhra Parashari method. It is offered for guidance and cultural interest.',
    'Readings describe what a chart indicates. They are not facts about the future, and they are not medical, legal, financial or mental-health advice. For important decisions, speak to a qualified professional. For muhurtams and rituals, confirm with your purohit.',
  ] },
  { id: 'accuracy', title: 'Accuracy', body: [
    'We take care with the calculations, but we cannot promise that they are free of errors. Results depend on the birth time and place you enter. Panchangams that follow other methods can differ. If something looks wrong, please tell us through the Contact page.',
  ] },
  { id: 'account', title: 'Your account', body: [
    [
      'You must be 18 or over to create an account.',
      'Give a correct email address and keep your password private.',
      'You are responsible for what is done through your account. Tell us if you think someone else is using it.',
      'You can delete your account at any time on the Account page.',
    ],
  ] },
  { id: 'others', title: 'Other people’s birth details', body: [
    'Enter or save another person’s details only with their permission, or as the parent or guardian of a child. Do not use readings to harass, shame, pressure or discriminate against anyone.',
  ] },
  { id: 'fair-use', title: 'Fair use', body: [
    'Please do not:',
    [
      'try to break into the site, its accounts or its servers;',
      'send automated or very heavy traffic, or copy readings in bulk;',
      'use the site for anything unlawful.',
    ],
    'We may limit or close access that breaks these terms.',
  ] },
  { id: 'price', title: 'Price and availability', body: [
    'Astromihira is free to use at present. We may change, pause or stop any part of it, and it may sometimes be unavailable.',
  ] },
  { id: 'content', title: 'Content and credits', body: [
    'The birth details you enter remain yours. You may save, print and share your own readings. Place data comes from GeoNames under the CC BY 4.0 licence. Links to other websites are for convenience; we do not control those sites.',
  ] },
  { id: 'liability', title: 'Our responsibility', body: [
    'The site is provided as it is, without guarantees. As far as the law allows, we are not responsible for losses that come from relying on a reading or from the site being unavailable. Nothing here removes rights that the law gives you.',
  ] },
  { id: 'law', title: 'Law and changes', body: [
    'These terms follow the laws of India. If we change them, we will update this page and the date at the top. Using the site after that means you accept the new terms.',
  ] },
];
