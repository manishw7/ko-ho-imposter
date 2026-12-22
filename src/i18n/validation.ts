import type { ValidationIssue } from '../engine/types'
import type { Language } from './language'

/** Human message for a structured validation issue, in the active language. */
export function issueMessage(issue: ValidationIssue, lang: Language): string {
  const min = issue.min ?? 0
  const max = issue.max ?? 0
  const count = issue.count ?? 0
  const ne = lang === 'ne'

  switch (issue.code) {
    case 'minPlayers':
      return ne ? `कम्तीमा ${min} जना खेलाडी थप्नुहोस्।` : `Add at least ${min} players.`
    case 'maxPlayers':
      return ne
        ? `एउटै उपकरणमा बढीमा ${max} जना खेलाडी खेल्न सक्छन्।`
        : `At most ${max} players can play on one device.`
    case 'nameRequired':
      return ne ? 'हरेक खेलाडीको नाम आवश्यक छ।' : 'Every player needs a name.'
    case 'nameTooLong':
      return ne
        ? `नाम ${max} अक्षरभन्दा लामो हुनु हुँदैन।`
        : `Player names must be ${max} characters or fewer.`
    case 'namesUnique':
      return ne ? 'खेलाडीका नाम फरक-फरक हुनुपर्छ।' : 'Player names must be unique.'
    case 'playerIdsUnique':
      return ne ? 'खेलाडी परिचय अद्वितीय हुनुपर्छ।' : 'Player ids must be unique.'
    case 'libraryEmpty':
      return ne ? 'शब्द संग्रह खाली छ।' : 'The word library is empty.'
    case 'selectCategory':
      return ne
        ? 'कम्तीमा एउटा वर्ग छान्नुहोस्, वा अनियमित मोड प्रयोग गर्नुहोस्।'
        : 'Select at least one category, or use a random mode.'
    case 'minImposter':
      return ne ? 'कम्तीमा एक जना इम्पोस्टर हुनुपर्छ।' : 'There must be at least one imposter.'
    case 'maxImposter':
      return ne
        ? `${count} खेलाडी हुँदा बढीमा ${max} जना इम्पोस्टर हुन सक्छन्।`
        : `With ${count} players, at most ${max} can be imposters.`
    case 'chooseStarter':
      return ne ? 'पहिलो संकेत दिने खेलाडी छान्नुहोस्।' : 'Choose the player who starts.'
    case 'timerNegative':
      return ne
        ? 'छलफल टाइमर ० सेकेन्ड वा बढी हुनुपर्छ।'
        : 'The discussion timer must be 0 or more seconds.'
    case 'timerTooLong':
      return ne ? 'छलफल टाइमर धेरै लामो छ।' : 'The discussion timer is too long.'
    case 'clueRounds':
      return ne
        ? 'संकेत राउन्डको मान्य संख्या छान्नुहोस्।'
        : 'Choose a valid number of clue rounds.'
    default:
      return ''
  }
}
