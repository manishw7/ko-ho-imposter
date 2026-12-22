import { LanguageToggle, ScreenHeader } from '../components/ui'
import { formatCount, useLanguage } from '../i18n/language'

const en = {
  title: 'How to Play',
  subtitle: 'Imposter in under a minute.',
  heroTitle: 'One word. Some liars.',
  heroText:
    'Most players get the same secret word. A few imposters don’t. Talk, listen, and vote out the fakes - before they figure out the word.',
  steps: [
    {
      emoji: '👥',
      title: 'Gather 3–20 players',
      text: 'One phone or tablet is enough. Add everyone’s name, set how many imposters, and pick a word world.',
    },
    {
      emoji: '🤫',
      title: 'Pass the device',
      text: 'Each player privately flips their card. The crew sees the secret word. Imposters see a hint - or nothing at all.',
    },
    {
      emoji: '💬',
      title: 'Give clues',
      text: 'Take turns saying one short clue about the word. Crew prove they know it; imposters fake it.',
    },
    {
      emoji: '🗳️',
      title: 'Vote & find out',
      text: 'Vote for the most suspicious player. Roles get revealed and the game continues until a team wins.',
    },
  ],
  crew: 'Crew',
  imposter: 'Imposter',
  crewTitle: 'You know the word',
  crewText:
    'Give a clue that shows you know it - without making it too easy for the imposters.',
  imposterTitle: 'You don’t know the word',
  imposterText:
    'Blend in, listen to clues, and work out the word. If you’re caught, you may get one final guess.',
  clueTitle: 'Clue like a pro',
  clueIfWord: 'If the secret word is “Pizza”:',
  good: 'Good',
  tooVague: 'Too vague',
  tooObvious: 'Too obvious',
  good1: '“It comes in a box.”',
  good2: '“You share it with friends.”',
  vague1: '“It’s round.”',
  obvious1: '“Cheese and tomato on baked dough.”',
  rulesTitle: 'House rules that keep it fun',
  rules: [
    'Never say the secret word, part of it, or spell it out.',
    'One clue per turn - no long stories.',
    'Imposters win by surviving until they equal the crew, or by guessing the word.',
    'The crew wins by voting out every imposter.',
    'Pass the device carefully. No peeking at someone else’s card!',
  ],
  play: 'Let’s play',
}

type Copy = typeof en

const ne: Copy = {
  title: 'कसरी खेल्ने',
  subtitle: 'एक मिनेटमै इम्पोस्टर चिन्नुहोस्।',
  heroTitle: 'एउटा शब्द। केही झुटा।',
  heroText:
    'अधिकांश खेलाडीलाई एउटै गोप्य शब्द मिल्छ। केही इम्पोस्टरलाई मिल्दैन। कुरा गर्नुहोस्, सुन्नुहोस् र इम्पोस्टरलाई मतदानबाट निकाल्नुहोस् - उनीहरूले शब्द पत्ता लगाउनुअघि।',
  steps: [
    {
      emoji: '👥',
      title: '३–२० जना खेलाडी जम्मा गर्नुहोस्',
      text: 'एउटा फोन वा ट्याब्लेट भए पुग्छ। सबैको नाम राख्नुहोस्, कति इम्पोस्टर छन् तोक्नुहोस् र शब्द-संसार छान्नुहोस्।',
    },
    {
      emoji: '🤫',
      title: 'उपकरण घुमाउनुहोस्',
      text: 'हरेकले आफ्नो कार्ड गोप्य रूपमा पल्टाउँछ। समूहले गोप्य शब्द देख्छ। इम्पोस्टरले संकेत - वा केही पनि देख्दैन।',
    },
    {
      emoji: '💬',
      title: 'संकेत दिनुहोस्',
      text: 'पालैपालो शब्दबारे एउटा छोटो संकेत दिनुहोस्। समूहले जानेको देखाउँछ; इम्पोस्टरले झुटो बनाउँछ।',
    },
    {
      emoji: '🗳️',
      title: 'मतदान गरी पत्ता लगाउनुहोस्',
      text: 'सबैभन्दा शंकास्पद खेलाडीलाई मत दिनुहोस्। भूमिका खुल्छ र कुनै टोली जित्नेसम्म खेल चल्छ।',
    },
  ],
  crew: 'समूह',
  imposter: 'इम्पोस्टर',
  crewTitle: 'तपाईंलाई शब्द थाहा छ',
  crewText: 'आफूलाई शब्द थाहा छ भनेर देखाउने संकेत दिनुहोस् - तर इम्पोस्टरलाई सजिलो नबनाउनुहोस्।',
  imposterTitle: 'तपाईंलाई शब्द थाहा छैन',
  imposterText:
    'घुलमिल हुनुहोस्, संकेत सुन्नुहोस् र शब्द पत्ता लगाउनुहोस्। पक्रिनुभयो भने अन्तिम एक अनुमान पाउन सक्नुहुन्छ।',
  clueTitle: 'राम्रो संकेत कसरी दिने',
  clueIfWord: 'गोप्य शब्द “पिज्जा” भए:',
  good: 'राम्रो',
  tooVague: 'धेरै अस्पष्ट',
  tooObvious: 'धेरै स्पष्ट',
  good1: '“यो बाकसमा आउँछ।”',
  good2: '“साथीहरूसँग बाँडेर खान्छौं।”',
  vague1: '“यो गोलो छ।”',
  obvious1: '“पकाएको पीठोमा चिज र टमाटर।”',
  rulesTitle: 'रमाइलो राख्ने घरका नियम',
  rules: [
    'गोप्य शब्द, त्यसको अंश वा हिज्जे कहिल्यै नभन्नुहोस्।',
    'एक पालोमा एउटा संकेत - लामो कथा होइन।',
    'इम्पोस्टरले समूहको संख्यासम्म टिकेर वा शब्द अनुमान गरेर जित्छन्।',
    'समूहले सबै इम्पोस्टरलाई मतदानबाट निकालेर जित्छ।',
    'उपकरण सावधानीसाथ घुमाउनुहोस्। अरूको कार्ड नहेर्नुहोस्!',
  ],
  play: 'खेलौं',
}

const COPY: Record<'en' | 'ne', Copy> = { en, ne }

export function Tutorial({ onBack, onPlay }: { onBack: () => void; onPlay: () => void }) {
  const lang = useLanguage()
  const c = COPY[lang]

  return (
    <div className="screen tutorial">
      <ScreenHeader
        title={c.title}
        subtitle={c.subtitle}
        onBack={onBack}
        actions={<LanguageToggle compact />}
      />

      <div className="tutorial-hero">
        <span className="tutorial-hero-emoji" aria-hidden>
          🕵️
        </span>
        <h2>{c.heroTitle}</h2>
        <p>{c.heroText}</p>
      </div>

      <div className="tutorial-steps">
        {c.steps.map((s, i) => (
          <div className="tutorial-step" key={s.title}>
            <span className="tutorial-step-num">{formatCount(i + 1, lang)}</span>
            <span className="tutorial-step-emoji" aria-hidden>
              {s.emoji}
            </span>
            <div>
              <h3>{s.title}</h3>
              <p className="muted">{s.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="role-explainer">
        <div className="role-ex plain crew">
          <span className="eyebrow">{c.crew}</span>
          <span className="role-ex-emoji" aria-hidden>
            😇
          </span>
          <h3>{c.crewTitle}</h3>
          <p>{c.crewText}</p>
        </div>
        <div className="role-ex plain imposter">
          <span className="eyebrow">{c.imposter}</span>
          <span className="role-ex-emoji" aria-hidden>
            🕵️
          </span>
          <h3>{c.imposterTitle}</h3>
          <p>{c.imposterText}</p>
        </div>
      </div>

      <div className="clue-examples">
        <h3>{c.clueTitle}</h3>
        <p className="muted">{c.clueIfWord}</p>
        <div className="clue-row good">
          <span className="clue-tag">{c.good}</span>
          <span>{c.good1}</span>
          <span>{c.good2}</span>
        </div>
        <div className="clue-row bad">
          <span className="clue-tag">{c.tooVague}</span>
          <span>{c.vague1}</span>
        </div>
        <div className="clue-row bad">
          <span className="clue-tag">{c.tooObvious}</span>
          <span>{c.obvious1}</span>
        </div>
      </div>

      <div className="tutorial-rules">
        <h3>{c.rulesTitle}</h3>
        <ul>
          {c.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>

      <button className="btn btn-primary btn-xl btn-block" onClick={onPlay}>
        {c.play} <span aria-hidden>→</span>
      </button>
    </div>
  )
}
