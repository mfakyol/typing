// The 200 most common English words — the standard pool for typing tests.
const COMMON = `the be to of and a in that have i it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us the is are was but not you all can her was one our out day get has him his how man new now old see two way who boy did its let put say she too use dad mom big red run cat dog sun tree book road fast slow high low fire wind rain snow star moon lake hill farm gold king ship gift song word line hand foot head door wall roof lamp desk pen ink map key box cup egg hat bag toy net`
  .split(/\s+/)
  .filter(Boolean);

const PUNCT = [",", ".", ".", "!", "?", ";", ":", "'"];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

interface Opts {
  punctuation: boolean;
  numbers: boolean;
}

// Generate `count` random words, optionally sprinkling punctuation and numbers
// (mirrors Monkeytype's word generation).
export function generateWords(count: number, opts: Opts): string[] {
  const out: string[] = [];
  let capitalizeNext = true;
  for (let i = 0; i < count; i++) {
    if (opts.numbers && Math.random() < 0.15) {
      out.push(String(Math.floor(Math.random() * 100000)));
      continue;
    }
    let w = pick(COMMON);
    if (opts.punctuation) {
      if (capitalizeNext) {
        w = w[0].toUpperCase() + w.slice(1);
        capitalizeNext = false;
      }
      if (Math.random() < 0.15) {
        const p = pick(PUNCT);
        if (p === "'") {
          w = w + "'" + pick(["s", "t", "ll", "re", "ve"]);
        } else {
          w = w + p;
          if (".!?".includes(p)) capitalizeNext = true;
        }
      }
    }
    out.push(w);
  }
  return out;
}
