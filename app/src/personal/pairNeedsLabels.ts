import type { Locale } from '../data/repository';
import { tr } from './common';

export const needOptions = ['listen', 'time', 'clarity', 'space', 'help'] as const;
export type Need = (typeof needOptions)[number];

export function needsLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '什么样的支持能让你安心',
      'What helps you feel at ease',
      'Sokongan yang menenangkan',
      'நிம்மதி தரும் ஆதரவு',
    ),
    question: t(
      '如果心里没底，你希望别人怎么回应？',
      'If you felt unsure, how would you like someone to respond?',
      'Jika kurang pasti, bagaimana anda mahu orang lain memberi respons?',
      'தயக்கமாக இருந்தால் மற்றவர் எப்படி உதவ விரும்புகிறீர்கள்?',
    ),
    note: t(
      '请各自选一项，也可以留空或改选。下面的说法只是例子，可以换成自己的话。',
      'Each of you can choose one, change it or leave it blank. Say the examples in your own words.',
      'Setiap orang boleh pilih satu, tukar atau biarkan kosong. Ubah contoh ayat mengikut cara anda sendiri.',
      'ஆளுக்கு ஒன்றைத் தேர்ந்தெடுக்கலாம், மாற்றலாம் அல்லது காலியாக விடலாம். எடுத்துக்காட்டுகளை உங்கள் சொற்களில் சொல்லலாம்.',
    ),
    source: t(
      '这里记录的是这次的选择。留空表示没有作答。引号里的话是例句。',
      'These are your choices for this exercise. A blank means no answer. The quotes are examples.',
      'Ini pilihan anda untuk latihan ini. Ruang kosong bermakna tiada jawapan. Petikan ialah contoh.',
      'இவை இந்தப் பயிற்சிக்கான தேர்வுகள். காலியாக இருந்தால் பதில் இல்லை. மேற்கோள்கள் எடுத்துக்காட்டுகள்.',
    ),
    blank: t('暂不选', 'Leave blank', 'Biarkan kosong', 'தேர்வு வேண்டாம்'),
    absent: t('未作答', 'No answer', 'Tiada jawapan', 'பதில் இல்லை'),
    clear: t('清空两人的选择', 'Clear both choices', 'Padam kedua-dua pilihan', 'இரு தேர்வுகளையும் நீக்கு'),
    invite: t('从这里聊起', 'Start here', 'Mula di sini', 'இங்கே தொடங்கலாம்'),
    one: t('先问问对方', 'Check with each other', 'Tanya seorang lagi', 'முதலில் கேட்டுப் பாருங்கள்'),
    plan: t('两个人可以这样试', 'Try this together', 'Cuba bersama', 'சேர்ந்து முயலுங்கள்'),
    later: t('试过以后再聊', 'After trying it', 'Selepas mencuba', 'முயன்ற பிறகு'),
    check: t(
      '“这样做有帮助吗？有没有想改的地方？” 也可以直接说不适合。',
      '“Would that help? What would you change?” It is fine to say it would not suit you.',
      '“Adakah cara ini membantu? Apa yang ingin diubah?” Anda juga boleh kata cara itu kurang sesuai.',
      '“இது உதவுமா? எதை மாற்ற விரும்புகிறீர்கள்?” இது பொருந்தவில்லை என்றும் சொல்லலாம்.',
    ),
    names: {
      listen: t('听我说完', 'Hear me out', 'Dengarkan saya', 'கேட்டல்'),
      time: t('专心陪我', 'Time together', 'Masa bersama', 'சேர்ந்து நேரம்'),
      clarity: t('把安排说清楚', 'Clear plans', 'Rancangan jelas', 'தெளிவான திட்டம்'),
      space: t('让我独处一会儿', 'Time alone', 'Masa sendiri', 'தனிநேரம்'),
      help: t('搭把手', 'Practical help', 'Bantu saya', 'செயலில் உதவி'),
    },
    voices: {
      listen: t(
        '能先听我说完，再问我要不要听建议吗？',
        'Could you hear me out and then ask if I want advice?',
        'Boleh dengar sampai habis sebelum tanya sama ada saya mahu cadangan?',
        'முழுவதும் கேட்ட பிறகு ஆலோசனை வேண்டுமா என்று கேட்க முடியுமா?',
      ),
      time: t(
        '什么时候方便专心聊一会儿？',
        'When would be a good time for an uninterrupted chat?',
        'Bila kita boleh berbual sekejap tanpa gangguan?',
        'இடையூறு இல்லாமல் சற்றுப் பேச எப்போது வசதி?',
      ),
      clarity: t(
        '哪些已经定了，哪些还要再想想？',
        'What is settled and what still needs thought?',
        'Apa yang sudah pasti dan apa yang perlu difikirkan lagi?',
        'எது உறுதி, எதை இன்னும் யோசிக்க வேண்டும்?',
      ),
      space: t(
        '我想自己静一会儿，等准备好了再聊，可以吗？',
        'Could I have some time alone and talk when I feel ready?',
        'Boleh saya bersendirian seketika dan berbual apabila sudah bersedia?',
        'சிறிது நேரம் தனியாக இருந்துவிட்டுத் தயாரானதும் பேசலாமா?',
      ),
      help: t(
        '我可以说说需要什么帮助，再听听你方便做什么吗？',
        'Could I explain what I need and hear what you would be comfortable doing?',
        'Boleh saya jelaskan bantuan yang saya perlukan dan dengar apa yang awak sudi buat?',
        'என்ன உதவி தேவை என்று சொல்லட்டுமா? உங்களால் என்ன செய்ய முடியும்?',
      ),
    },
  };
}
