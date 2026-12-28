import type { Locale } from '../data/repository';
import { tr } from './common';
import type { Need } from './pairNeedsLabels';

export type Needs = [Need | null, Need | null];

// Both orders use the same invitation. Only the individual examples change sides.
export function needsPlan(locale: Locale, [a, b]: Needs) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  if (!a && !b)
    return t(
      '可以先问：“什么情况下你想有人陪，什么情况下你更想自己待一会儿？” 不想回答也可以。',
      'Try asking “When would company help, and when would you prefer time alone?” You can leave it open.',
      'Cuba tanya “Bila awak mahu ditemani dan bila awak lebih suka bersendirian?” Boleh juga biarkan tanpa jawapan.',
      '“எப்போது ஒருவர் உடன் இருந்தால் உதவும், எப்போது தனியாக இருக்க விரும்புவீர்கள்?” என்று கேட்கலாம். பதில் சொல்லாமல் இருக்கலாம்.',
    );
  if (!a || !b)
    return t(
      '愿意分享的人可以说说自己的需要。另一方可以答应、婉拒或另提做法。留空不代表同意。',
      'Anyone who wants to can describe a need. The other person can agree, decline or suggest another way. A blank gives no consent.',
      'Sesiapa yang sudi boleh menyatakan keperluan. Seorang lagi boleh bersetuju, menolak atau mencadangkan cara lain. Ruang kosong bukan persetujuan.',
      'விரும்புபவர் தேவையைச் சொல்லலாம். மற்றவர் ஏற்கலாம், மறுக்கலாம் அல்லது மாற்று வழி கூறலாம். காலியாக விடுவது சம்மதமல்ல.',
    );
  const plans: Record<Need, Partial<Record<Need, string>>> = {
    listen: {
      listen: t(
        '一人先说五分钟，另一人听完再用一句话说说听到了什么。确认以后换人。',
        'Give one person five minutes to speak. The listener sums up in one sentence. Check it sounds right, then swap.',
        'Seorang bercakap selama lima minit. Pendengar ringkaskan dalam satu ayat. Semak maksudnya, kemudian bertukar giliran.',
        'ஒருவர் ஐந்து நிமிடம் பேசட்டும். கேட்டவர் ஒரு வாக்கியத்தில் புரிந்ததைச் சொல்லட்டும். சரிபார்த்த பிறகு இடம் மாறுங்கள்.',
      ),
      time: t(
        '先问什么时候方便专心聊。想说的人说完，再听听另一方想聊什么。',
        'Ask when a focused conversation would suit you both. Let one person finish, then invite the other to speak.',
        'Tanya bila sesuai untuk berbual dengan tumpuan. Dengar sehingga selesai, kemudian beri ruang kepada seorang lagi.',
        'கவனமாகப் பேச எப்போது வசதி எனக் கேளுங்கள். ஒருவர் பேசி முடித்ததும் மற்றவரைப் பேச அழையுங்கள்.',
      ),
      clarity: t(
        '先听完整个想法，再核对哪些事情确定了、哪些还要想一想。',
        'Hear the whole idea first, then check what is settled and what needs more thought.',
        'Dengar sampai habis, kemudian semak apa yang pasti dan apa yang perlu difikirkan lagi.',
        'முழுக் கருத்தையும் கேட்ட பிறகு எது உறுதி, எதை யோசிக்க வேண்டும் எனப் பாருங்கள்.',
      ),
      space: t(
        '先问想独处的人何时方便再聊。到时再确认双方都愿意，留五分钟让想说的人说完。',
        'Ask when the person wanting space might like to reconnect. Check again then and, if you both agree, set aside five minutes to listen.',
        'Tanya bila orang yang mahu bersendirian sedia berbual lagi. Semak semula ketika itu. Jika kedua-duanya setuju, luangkan lima minit untuk mendengar.',
        'தனிமை விரும்புபவரிடம் எப்போது பேசலாம் என்று கேளுங்கள். அப்போது மீண்டும் கேட்டு இருவரும் சம்மதித்தால் ஐந்து நிமிடம் ஒதுக்கிக் கேளுங்கள்.',
      ),
      help: t(
        '先问哪件事最急，商量谁能搭把手。再给想说话的人留几分钟，听完再想办法。',
        'Ask which task is urgent and who can help. Make time for the person who wants to talk before offering solutions.',
        'Tanya tugas mana paling mendesak dan siapa boleh membantu. Beri masa untuk bercerita sebelum cadangkan penyelesaian.',
        'எந்த வேலை அவசரம், யார் உதவலாம் என்று கேளுங்கள். தீர்வு சொல்வதற்கு முன் பேச விரும்புபவருக்குச் சில நிமிடம் கொடுங்கள்.',
      ),
    },
    time: {
      time: t(
        '各自说说怎样才算专心陪伴，再找出双方都觉得舒服的方式。',
        'Ask what undivided attention means to each person and which forms would suit both.',
        'Tanya apa maksud memberi perhatian penuh bagi setiap orang dan cara yang selesa untuk kedua-duanya.',
        'முழுக் கவனம் என்றால் என்ன, இருவருக்கும் எது வசதி என்று பேசுங்கள்.',
      ),
      clarity: t(
        '问问多长时间合适、什么时候方便。双方都确定后再把时间定下来。',
        'Check how much time feels right and when it would suit. Fix a time only if both agree.',
        'Tanya berapa lama dan bila masa yang sesuai. Tetapkan masa hanya jika kedua-duanya bersetuju.',
        'எவ்வளவு நேரம், எப்போது வசதி என்று கேளுங்கள். இருவரும் ஏற்றால்தான் நேரம் குறியுங்கள்.',
      ),
      space: t(
        '各自说说什么时候想独处，什么时候希望有人陪。两种需要都可以有，也可以随时改变。',
        'Ask when you prefer time alone and when you would welcome company. Both needs can coexist and change.',
        'Bila mahu bersendirian dan bila mahu ditemani? Kedua-dua keperluan ini boleh wujud serentak dan berubah.',
        'எப்போது தனிமை, எப்போது உடனிருப்பு வேண்டும் எனப் பேசுங்கள். இரண்டும் தேவைப்படலாம், மாறவும் செய்யலாம்.',
      ),
      help: t(
        '先问希望有人陪着想办法，还是希望有人具体帮忙。能提供哪一种，也请说清楚。',
        'Ask whether company while thinking or practical help would be welcome. Say what you can offer.',
        'Tanya sama ada mahu ditemani ketika berfikir atau mahukan bantuan praktikal. Jelaskan apa yang mampu dibuat.',
        'சேர்ந்து யோசிக்க வேண்டுமா, செயலில் உதவ வேண்டுமா என்று கேளுங்கள். உங்களால் முடிவதையும் சொல்லுங்கள்.',
      ),
    },
    clarity: {
      clarity: t(
        '各自说说怎样的答复才算确定。听到不同的理解时，先确认有没有明确答应。',
        'Ask what counts as a definite answer. If views differ, check whether anyone has actually agreed.',
        'Tanya apa yang dikira jawapan pasti. Jika pandangan berbeza, semak sama ada persetujuan telah diberi.',
        'எது உறுதியான பதில் என்று கேளுங்கள். கருத்து வேறுபட்டால் யாராவது ஒப்புக்கொண்டார்களா என உறுதி செய்யுங்கள்.',
      ),
      space: t(
        '商量一个方便再联系的时间。想独处的人可以先安静一下，到时若还没准备好，再约别的时间。',
        'Agree on a time to check back and leave room for quiet until then. If either of you needs longer, suggest another time.',
        'Setujui masa untuk berhubung semula dan beri ruang sementara itu. Jika masih perlu masa, cadangkan waktu lain.',
        'மீண்டும் தொடர்புகொள்ள நேரம் முடிவு செய்து அதுவரை தனிமைக்கு இடமளியுங்கள். மேலும் நேரம் தேவைப்பட்டால் வேறு நேரம் சொல்லுங்கள்.',
      ),
      help: t(
        '把需要帮忙的事说具体。问对方能否接手哪一步，再确认什么时候能完成。',
        'Name the task. Ask which step the other person can take on and agree on a realistic time to finish.',
        'Nyatakan tugasnya. Tanya bahagian mana yang boleh dibantu dan setujui masa yang sesuai untuk menyiapkannya.',
        'வேலையைத் தெளிவாகச் சொல்லுங்கள். எந்தப் படியில் உதவலாம் என்று கேட்டு முடிக்கும் நேரத்தை முடிவு செய்யுங்கள்.',
      ),
    },
    space: {
      space: t(
        '各自留一段不被打扰的时间。想再联系时，先问一句：“现在方便聊吗？”',
        'Give each other uninterrupted time alone. When you want to reconnect, ask “Is now a good time to talk?”',
        'Beri masa bersendirian tanpa gangguan. Apabila mahu berhubung semula, tanya “Sekarang sesuai untuk berbual?”',
        'இருவரும் இடையூறின்றித் தனியாக நேரம் செலவிடுங்கள். மீண்டும் பேச விரும்பினால் “இப்போது பேச வசதியா?” என்று கேளுங்கள்.',
      ),
      help: t(
        '先确认有没有一件可以独自完成的小事。愿意帮忙就约好做完怎么说一声，其他时间各自休息。',
        'Find a task that can be done independently. If someone offers to help, agree how to signal it’s done, then leave time for rest.',
        'Cari tugas yang boleh dibuat sendiri. Jika seseorang sudi membantu, setujui cara memaklumkan apabila siap dan beri ruang untuk berehat.',
        'தனியாக முடிக்கக்கூடிய வேலையைத் தேடுங்கள். உதவ முன்வந்தால் முடித்ததை எப்படித் தெரிவிப்பது என்று பேசி ஓய்வுக்கும் நேரம் விடுங்கள்.',
      ),
    },
    help: {
      help: t(
        '各说一件想请对方帮忙的事。挑一件现在有余力做的，做不到的可以改天再谈。',
        'Each name one task you’d like help with. Choose one you have capacity for now and leave the rest for another day.',
        'Masing-masing nyatakan satu tugas yang perlukan bantuan. Pilih satu yang mampu dibuat sekarang dan bincang yang lain kemudian.',
        'ஆளுக்கொரு உதவி கேளுங்கள். இப்போது செய்ய முடிந்த ஒன்றைத் தேர்ந்தெடுத்து மற்றதைப் பிறகு பேசுங்கள்.',
      ),
    },
  };
  return plans[a][b] ?? plans[b][a]!;
}
