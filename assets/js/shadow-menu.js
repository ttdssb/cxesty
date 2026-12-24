/* ==========================================================================
   CXESTY ON TOP — CH-00 // 03:00 AM · Standalone Hidden Menu ("阴暗的我" / "The Shadow Self")
   B-Side Late-Night Monologue & Philosophical Shadow Archive (Bilingual 中 / EN).
   Strictly privacy-filtered, zero external deps, PJAX & Vinyl audio safe.
   ========================================================================== */
(function () {
  "use strict";

  if (window.__cxestyShadowLoaded) return;
  window.__cxestyShadowLoaded = true;

  const core = window.CxestyCore || null;
  const GATE_SESSION_KEY = "cxesty_shadow_gate_passed";
  const isEn = () => (core ? core.isEn() : Boolean(window.CxestyI18n && window.CxestyI18n.isEn()));
  const t = (zh, en) => (isEn() ? en : zh);

  const CHAPTERS = [
    {
      id: "void",
      num: "01",
      title: { zh: "剥洋葱与虚无", en: "Onion & Void" },
      en: "ONION & VOID",
      subtitle: {
        zh: "一层一层剥下去，最里面什么都不剩的时候",
        en: "Peeling layer after layer until nothing remains at the core",
      },
      render() {
        if (isEn()) {
          return `
            <div class="sh-chain" aria-label="Reduction chain">
              <span class="sh-node">Society &amp; Face</span>
              <span class="sh-arrow">→</span>
              <span class="sh-node">Self</span>
              <span class="sh-arrow">→</span>
              <span class="sh-node">Comfort</span>
              <span class="sh-arrow">→</span>
              <span class="sh-node">Neurotransmitters &amp; Signals</span>
              <span class="sh-arrow">→</span>
              <span class="sh-node is-void">Void</span>
            </div>

            <blockquote class="sh-quote">
              "Even when everything else fits together cleanly in logic, I still feel like I don't fit together here."
            </blockquote>

            <div class="sh-prose">
              <p>
                Late at night, my mind automatically runs this onion-peeling routine: peel off social status and appearances and you're left with the self; zoom in further and even comfort reduces to noisy neural wiring and neurotransmitters. If consciousness is merely matter interacting with matter, doesn't everything eventually collapse back into void?
              </p>
              <p>
                Then there's the obsession with consistency: along a single line, logic holds. Yet different people, events, and values don't share one ruler (incommensurability). I keep searching for a master theorem that reconciles everything—and when none shows up, I start wondering if reality itself is contradicting itself.
              </p>
            </div>

            <div class="sh-counter-box">
              <button type="button" class="sh-counter-toggle" data-sh-toggle="void-rebuttal" aria-expanded="false">
                <span>// Unfold the counter-argument</span>
                <span class="sh-toggle-state">[ + ]</span>
              </button>
              <div class="sh-counter-body" id="sh-rebuttal-void-rebuttal" hidden>
                <p><strong>1. Question the word "merely":</strong> A song is "merely" vibrating air and a painting is "merely" pigment molecules—yet the feeling when you hear it is no less real. An onion is empty at its core, because the layers themselves <em>are</em> the onion.</p>
                <p><strong>2. Consistency ≠ Completeness:</strong> You don't need a theory of everything to breathe. When values have no common ruler, "is the whole thing consistent?" may be a malformed question—the real hurdle is choosing under incomplete information and owning that choice.</p>
              </div>
            </div>
          `;
        }
        return `
          <div class="sh-chain" aria-label="剥洋葱式拆解链">
            <span class="sh-node">社会与体面</span>
            <span class="sh-arrow">→</span>
            <span class="sh-node">自我</span>
            <span class="sh-arrow">→</span>
            <span class="sh-node">舒适感</span>
            <span class="sh-arrow">→</span>
            <span class="sh-node">神经递质与电信号</span>
            <span class="sh-arrow">→</span>
            <span class="sh-node is-void">虚无</span>
          </div>

          <blockquote class="sh-quote">
            「即使所有东西在逻辑上都自洽，我也感觉我在这里不自洽。」
          </blockquote>

          <div class="sh-prose">
            <p>
              夜深的时候，脑子很容易自动启动这套剥洋葱程序：最外层是社会给的名声与面子，剥掉它剩下自我；再往里剥，所谓活着为了舒服，微观一点看也不过是大脑里的噪声连接与神经递质。如果意识归根到底只是物质的作用，那一切是不是终究要回归虚无？
            </p>
            <p>
              还有一种挥之不去的逻辑洁癖：一条线上勉强可以自洽，可不同的人、不同的事、不同的价值观本来就没有同一把尺子（不可通约）。我总想找一个能把万事万物全部说通的总定理，找不到，就开始怀疑是不是整个世界都在互相打架。
            </p>
          </div>

          <div class="sh-counter-box">
            <button type="button" class="sh-counter-toggle" data-sh-toggle="void-rebuttal" aria-expanded="false">
              <span>// 展开另一侧的反驳</span>
              <span class="sh-toggle-state">[ + ]</span>
            </button>
            <div class="sh-counter-body" id="sh-rebuttal-void-rebuttal" hidden>
              <p><strong>1. 拆穿「只是」这两个字：</strong>一首曲子「只是」空气振动，一幅画「只是」颜料分子，但这不代表听见时的触动是假的。洋葱剥到中心确实是空的，但洋葱本来就是那一层一层。</p>
              <p><strong>2. 自洽 ≠ 完备：</strong>不需要等一个「万物理论」出现才能安心。不同价值观没法合并成一张大图，所以「整体是否自洽」本身也许就是一道提错的题——真正绕不开的，是在信息永远不全的前提下，自己做选择并承担它。</p>
            </div>
          </div>
        `;
      },
    },
    {
      id: "dual",
      num: "02",
      title: { zh: "两股打架的声音", en: "Dual Signal" },
      en: "DUAL SIGNAL",
      subtitle: {
        zh: "理智站在高处，感受却还留在原地",
        en: "Reason stands on high ground while emotion stays rooted in place",
      },
      render() {
        if (isEn()) {
          return `
            <div class="sh-dual-grid">
              <div class="sh-signal-card is-a">
                <div class="sh-sig-head">SIGNAL A // Proud Deconstructor</div>
                <p>Naturally allergic to scripts, performances, and single-axis scoreboards. Habitually dissects rules down to their gears—admitting a streak of pride and suspecting most people around won't catch these thoughts.</p>
              </div>
              <div class="sh-signal-card is-b">
                <div class="sh-sig-head">SIGNAL B // Harsh Inner Judge</div>
                <p>Turns right around and hits myself mercilessly—sliding instantly between "I'm special" and "I'm nothing," flattening my whole self with one blunt label and feeling like hours of thinking produced nothing at all.</p>
              </div>
            </div>

            <blockquote class="sh-quote">
              "Feels logical yet completely illogical at once… People really never show mercy to their past selves."
            </blockquote>

            <div class="sh-prose">
              <p>
                It feels like two opposing forces constantly undercutting each other inside my head: intellectually I have long seen through and rejected single-metric rankings, yet one real-world jolt still stings immediately. <strong>Cognition and emotion simply do not live on the same floor.</strong>
              </p>
              <p>
                Having both a proud voice and a critic mocking that pride creates a convincing illusion of "being objective and self-balanced." Run that loop long enough, though, and it stops moving forward—it just idles in place and drains whatever battery was left.
              </p>
              <p>
                Even more twisted is judging the version of myself who held on through rough terrain using the ruler of someone at full strength. That isn't reflection—it's just finding prettier ways to convict myself.
              </p>
            </div>
          `;
        }
        return `
          <div class="sh-dual-grid">
            <div class="sh-signal-card is-a">
              <div class="sh-sig-head">SIGNAL A // 高傲的解构者</div>
              <p>对模板、表演和单一标尺天然过敏，习惯把规则拆开来看底层逻辑。承认自己有自命不凡的一面，常常觉得身边很多人未必接得住这些念头。</p>
            </div>
            <div class="sh-signal-card is-b">
              <div class="sh-sig-head">SIGNAL B // 苛刻的审判者</div>
              <p>一转头又对自己下手极重——在「我很特别」和「我什么都不是」之间瞬间滑坡，习惯用一个贬义词把整个人压扁，觉得想了半天也什么都没想出来。</p>
            </div>
          </div>

          <blockquote class="sh-quote">
            「既觉得有逻辑，却又没有逻辑……果然人不会同情过去的自己。」
          </blockquote>

          <div class="sh-prose">
            <p>
              脑子里像是长期住着两股互相拆台的力量：理智上明明早就看穿并反感按单一维度给人排序的那一套，可一旦撞见现实里的落差，心里还是会瞬间膈应、发紧。<strong>认知和感受，从来就不在同一个层面上。</strong>
            </p>
            <p>
              有时候，高傲的自己和批判高傲的自己同时存在，会制造出一种「我很清醒、我能制衡自己」的闭环感。可跑久了才发现，很多时候那不是推进，只是颅内空转——一遍遍把自己拉回原点，把原本就不多的电量彻底榨干。
            </p>
            <p>
              更拧巴的是，我会拿「理想状态下应该做到什么」的尺子，去审判曾经在泥潭里竭尽全力撑下来的自己。那不是反思，只是换着法子给自己定罪。
            </p>
          </div>
        `;
      },
    },
    {
      id: "battery",
      num: "03",
      title: { zh: "低电量与隔阂", en: "Low Battery" },
      en: "LOW BATTERY",
      subtitle: {
        zh: "表面照常运转，底下其实是在硬撑",
        en: "Running normally on the surface while holding on underneath",
      },
      render() {
        if (isEn()) {
          return `
            <div class="sh-battery-bar">
              <div class="sh-bat-meta">
                <span>POWER STATE // STANDBY</span>
                <span class="sh-bat-pct">14% · HOLDING ON</span>
              </div>
              <div class="sh-bat-track"><div class="sh-bat-fill"></div></div>
            </div>

            <div class="sh-prose">
              <p>
                Most days aren't dramatic highs or lows—they're a quieter, more draining state: <strong>flat emotion, thin energy, running day-to-day mostly on "holding it together."</strong> When mood lifts a notch, I can code, tinker, and write; when battery drops, even simple joy feels like a luxury, leaving a shrug: just keep going somehow, no other choice.
              </p>
              <p>
                <strong>On "pretending to be fine":</strong> Looking around sometimes sparks an absurd thought—everyone is hurting a little, and everyone is pretending to be normal. Wearing a social mask now and then is ordinary self-protection; what suffocates is fearing there isn't a single corner where you can take it off.
              </p>
              <p>
                <strong>Why I pit AIs against each other:</strong> I used to assume most people simply couldn't catch my train of thought. Looking closer, half of that is real distance, and half is armor—afraid of seeming too heavy or burdensome, so I retreat into a safe sandbox where AIs cross-examine ideas cleanly with zero social debt.
              </p>
              <p>
                Still, I know sharp conversations on a glowing screen can never replace sharing a quiet meal and taking a slow, unhurried walk with a real person around whom you never have to perform.
              </p>
            </div>
          `;
        }
        return `
          <div class="sh-battery-bar">
            <div class="sh-bat-meta">
              <span>POWER STATE // STANDBY</span>
              <span class="sh-bat-pct">14% · 正在硬撑</span>
            </div>
            <div class="sh-bat-track"><div class="sh-bat-fill"></div></div>
          </div>

          <div class="sh-prose">
            <p>
              大部分时候并不是大起大落的崩溃，而是另一种更耗人的状态：<strong>情绪很平，精力见底，日常主要靠「撑住」维持运转。</strong>状态稍微松快一点的时候，能顺手写点代码、搭个网页、琢磨点问题；电量掉下去的时候，连「快乐」都显得有点奢侈，只剩耸耸肩——先凑活活着呗，没招了。
            </p>
            <p>
              <strong>关于「假装正常」：</strong>看着周围的人，有时会冒出一个很荒诞的念头——大家都在难受，然后大家都在假装正常。进入社会难免要表演、要妥协，真正让人透不过气的，不是偶尔戴面具，而是怕连一个可以不用装的角落都没有。
            </p>
            <p>
              <strong>为什么总在跟不同 AI 互相挑错：</strong>我曾觉得大部分人接不住我想的东西。后来诚实一点拆开看，那大概一半是真的有隔阂，另一半其实是一种保护——吃过怕烦到别人、怕显得太沉重的亏，干脆退回安全沙盒，让 AI 们互相质证拆台，省心、不欠人情、随时可以关掉。
            </p>
            <p>
              只是心里也明白，屏幕里再锋利的对话，也替代不了现实里吃完一顿饭、跟一个不用装的人随便溜达聊天的松弛。
            </p>
          </div>
        `;
      },
    },
    {
      id: "tapes",
      num: "04",
      title: { zh: "凌晨的碎片", en: "03:00 Tapes" },
      en: "03:00 TAPES",
      subtitle: {
        zh: "没整理成文章、也没打算讲给谁听的几句真话（点击磁带展开注脚）",
        en: "Unedited late-night fragments never shaped into essays (tap a tape for notes)",
      },
      render() {
        const tapes = isEn()
          ? [
              {
                code: "TAPE-01",
                line: '"Guess I\'ll just get by for now—nothing else to do."',
                note: "Not a grand quest for an ultimate answer—just shrugging and nudging the boulder forward a bit further.",
              },
              {
                code: "TAPE-02",
                line: '"How do I feel like I understand everything, yet understand nothing at all?"',
                note: "Every argument has circled through my head, yet when the ache hits, none of them apply—because that moment never asked for a lecture.",
              },
              {
                code: "TAPE-03",
                line: '"Strip away external scripts and we barely have an accurate adjective left to describe ourselves."',
                note: "The blank stretch between peeling off old labels and growing a new outline is what makes you feel unrecognizable.",
              },
              {
                code: "TAPE-04",
                line: '"I\'ve thought through so much, yet what do my thoughts even mean to the world?"',
                note: "Measured on a cosmic scale, everything reads zero—so what counts was always local to begin with.",
              },
              {
                code: "TAPE-05",
                line: '"I\'ve absorbed so many ideas I can barely tell which ones are mine and which belong to others."',
                note: "Taking in fast while digesting slow can make you feel strange to yourself. Test them against lived experience; whatever survives is yours.",
              },
              {
                code: "TAPE-06",
                line: '"Life feels fleeting, yet sometimes it really comes down to a warm meal—cherish our brief moment."',
                note: "In the lowest valley, what pulls you back to solid ground is rarely a grand treatise—just a hot bowl of food.",
              },
              {
                code: "TAPE-07",
                line: '"It feels like two forces fighting in my head… yet this isn\'t anyone\'s fault."',
                note: "A tug-of-war is exhausting, yet it also proves at least one side never stopped standing up for you.",
              },
            ]
          : [
              {
                code: "TAPE-01",
                line: "「先凑活活着呗，没招了。」",
                note: "不是悲壮地找到了终极意义，只是不再非得先拿一个标准答案，才肯把石头接着往前推一点。",
              },
              {
                code: "TAPE-02",
                line: "「我怎么感觉我什么都懂，又什么都不懂。」",
                note: "道理全在脑子里转过一遍，可真难受起来的时候，没有一条派得上用场——因为那一刻需要的本来就不是道理。",
              },
              {
                code: "TAPE-03",
                line: "「摒弃掉外部的规训，我们甚至连一个能精准描绘我们的形容词都没有。」",
                note: "把旧标签撕掉、新轮廓还没长出来的那段空白，就会让人觉得认不清自己。",
              },
              {
                code: "TAPE-04",
                line: "「想明白了很多，但我的思考对这个世界来说又算得了什么呢？」",
                note: "拿宇宙尺度去量，一切都是零；所以真正算数的，本来就只在局部。",
              },
              {
                code: "TAPE-05",
                line: "「接受了那么多想法，反而分不清哪些是我的、哪些是别人的。」",
                note: "吸收太快、消化太慢的时候，连自己都会显得有点陌生。拿自己的经历去撞一撞，留下来的才算自己的。",
              },
              {
                code: "TAPE-06",
                line: "「人生缥缈，也不过是一顿饭罢了——爱吾生之须臾。」",
                note: "偶尔在很低很空的时候，拉住人的往往不是宏大理论，而是一碗热腾腾的饭。",
              },
              {
                code: "TAPE-07",
                line: "「脑子里像是有两股力量在打架……但这不是任何一个人的错。」",
                note: "两股力量打架虽然很乱，但至少说明有一股始终站在我这边，没认输。",
              },
            ];

        const tapeHtml = tapes
          .map(
            (tp, i) => `
            <button type="button" class="sh-tape${i === 0 ? " is-open" : ""}" data-sh-tape>
              <div class="sh-tape-head">
                <span class="sh-tape-code">${tp.code}</span>
                <span class="sh-tape-dot">●</span>
              </div>
              <div class="sh-tape-line">${tp.line}</div>
              <div class="sh-tape-note">${tp.note}</div>
            </button>
          `
          )
          .join("");

        return `
          <div class="sh-tape-list">${tapeHtml}</div>

          <div class="sh-shredder">
            <div class="sh-shred-head">
              <span>${t("VOID SHREDDER // 焚毁便签", "VOID SHREDDER // EPHEMERAL NOTE")}</span>
              <span class="sh-shred-hint">${t("纯本地 · 不上传 · 不存记录", "Local only · Never uploaded · Never stored")}</span>
            </div>
            <textarea id="sh-shred-input" class="sh-shred-input" rows="3" maxlength="500" placeholder="${t(
              "写一句不想发给任何人、只想倒进深空的话……",
              "Write something meant for no one—just drop it into deep space…"
            )}"></textarea>
            <div class="sh-shred-foot">
              <span id="sh-shred-status" class="sh-shred-status">${t("丢出后即刻消散，不留痕迹。", "Dissolves immediately on send, leaving zero trace.")}</span>
              <button type="button" id="sh-shred-btn" class="sh-btn-void">${t("丢进深空 ✕", "Release to Void ✕")}</button>
            </div>
          </div>
        `;
      },
    },
    {
      id: "anchors",
      num: "05",
      title: { zh: "清醒时的备忘", en: "Daylight Anchors" },
      en: "DAYLIGHT ANCHORS",
      subtitle: {
        zh: "不是鸡汤，只是怕半夜又钻牛角尖时留给自己的几条规则",
        en: "No pep talks—just five ground rules left behind for 1 AM spirals",
      },
      render() {
        const rules = isEn()
          ? [
              {
                idx: "01",
                head: "Save big questions for daylight, never after midnight",
                body: 'A 1 AM brain excels at translating "I am tired today" into "I am broken." Draft the thought, sleep, eat, see sunlight, and re-read it tomorrow.',
              },
              {
                idx: "02",
                head: "Low battery ≠ a flawed person",
                body: 'On good days, build a little runway for low-battery days; on rough days, hitting the bare basics (eat, sleep, get through today) is already Winnicott\'s "good enough."',
              },
              {
                idx: "03",
                head: 'Dismantle the habit of flattening yourself with one word',
                body: "Reflection targets a specific action and asks what to tweak next; a global verdict on your whole person produces zero traction and only drains power. A thought is a thought, not a fact.",
              },
              {
                idx: "04",
                head: 'Separate "thinking" from "rumination"',
                body: "Thinking moves half a step forward—even just discovering a question was phrased wrong. Rumination spins in place getting colder each lap. Three laps with nothing new? Close the screen.",
              },
              {
                idx: "05",
                head: "Local reality counts—credit what you've actually done",
                body: "Meaning doesn't have to defeat heat death to matter. Hard stretches endured, essays written, code that runs, days carried through—small in scale, yet real gravity that objectively happened.",
              },
            ]
          : [
              {
                idx: "01",
                head: "大问题白天想，深夜不碰",
                body: "凌晨一点的大脑，最擅长把「今天想累了」翻译成「我不行」。半夜冒出来的结论先记下，明天睡醒、吃完饭、晒过太阳再审。",
              },
              {
                idx: "02",
                head: "电量高低 ≠ 你这个人的好坏",
                body: "状态好时多做一点，顺手给低电量的自己铺路；状态差时只保底（吃饭、睡觉、过完今天），那已经是温尼科特说的「足够好」。",
              },
              {
                idx: "03",
                head: "拆掉「用一个词把自己压扁」的动作",
                body: "反思对准具体行为，落点是下次怎么改；给自己下总判决除了榨干力气，产不出任何改动力。念头只是念头，不是事实。",
              },
              {
                idx: "04",
                head: "区分「思考」与「反刍」",
                body: "思考会往前挪半步，哪怕只是发现原来的问题问错了；反刍是在原地兜圈，越转越冷。转到第三圈还没新东西，就立刻合上屏幕。",
              },
              {
                idx: "05",
                head: "局部即真实，做过的事也要算数",
                body: "意义不需要大到对抗热寂才成立。咬牙坚持过的事、写下来的随笔、跑起来的代码、熬过的日子——规模很小，但都是客观发生过的重力。",
              },
            ];

        return `
          <div class="sh-rules">
            ${rules
              .map(
                (r) => `
              <div class="sh-rule-item">
                <div class="sh-rule-num">${r.idx}</div>
                <div>
                  <h4>${r.head}</h4>
                  <p>${r.body}</p>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
          <div class="sh-end-note">
            ${t(
              "「允许自己做一个普通人，同时也是一个会想问题的人。」<br><span>—— 翻回正面时，太空舱和唱片都还在。</span>",
              '"Allow yourself to be an ordinary person who also thinks deeply."<br><span>— Flip back to the bright side; the cabin and vinyl are still waiting.</span>'
            )}
          </div>
        `;
      },
    },
  ];

  let activeChapter = CHAPTERS[0].id;
  let isOpen = false;
  let gatePassed = false;
  let waveRaf = null;
  let wavePhase = 0;
  let wavePulse = 0.25;
  let lastFocus = null;

  try {
    gatePassed = sessionStorage.getItem(GATE_SESSION_KEY) === "1";
  } catch (_) {}

  function getBjTimeInfo() {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const bj = new Date(utcMs + 8 * 3600000);
    const h = bj.getHours();
    const m = String(bj.getMinutes()).padStart(2, "0");
    const hh = String(h).padStart(2, "0");
    const isNight = h >= 23 || h < 5;
    return {
      str: `${hh}:${m}`,
      isNight,
      label: isNight
        ? t("深夜频道 · 信号最强", "Late-Night Band · Peak Signal")
        : t("白昼表层之下 · B-SIDE", "Beneath Daylight · B-SIDE"),
    };
  }

  // Mount standalone dark-void overlay
  const overlay = document.createElement("div");
  overlay.id = "shadow-overlay";
  overlay.className = "shadow-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.innerHTML = `
    <div class="shadow-scanlines" aria-hidden="true"></div>

    <!-- Atmospheric Entry Gate -->
    <div class="shadow-gate" id="shadow-gate">
      <div class="shadow-gate-box">
        <div class="shadow-kicker"><span class="sh-live-dot"></span>CH-00 // 03:00 AM · B-SIDE</div>
        <h2 class="shadow-gate-title" id="sh-gate-title"></h2>
        <div class="shadow-gate-sub">THE SHADOW ARCHIVE · UNFILTERED MONOLOGUE</div>
        <p class="shadow-gate-desc" id="sh-gate-desc"></p>
        <div class="shadow-gate-actions">
          <button type="button" class="sh-btn-enter" id="shadow-enter-btn"></button>
          <button type="button" class="sh-btn-leave" id="sh-gate-leave" data-close-shadow></button>
        </div>
        <div class="shadow-gate-foot" id="sh-gate-foot"></div>
      </div>
    </div>

    <!-- Standalone Hidden Menu Shell -->
    <div class="shadow-shell" id="shadow-shell" hidden>
      <aside class="shadow-rail" aria-label="Shadow Archive Navigation">
        <div class="shadow-rail-head">
          <div class="shadow-rail-title-wrap">
            <div class="shadow-kicker"><span class="sh-live-dot"></span>CH-00 // B-SIDE</div>
            <div class="shadow-brand" id="sh-rail-brand"></div>
            <div class="shadow-brand-sub" id="shadow-time-status"></div>
          </div>
          <div class="shadow-mobile-actions">
            <button type="button" class="sh-mob-btn" id="sh-mob-vinyl-btn" aria-label="Toggle Vinyl">♫</button>
            <button type="button" class="sh-mob-btn is-exit" id="sh-mob-exit-btn" data-close-shadow></button>
          </div>
        </div>

        <div class="shadow-wave-wrap" aria-hidden="true">
          <canvas id="shadow-wave" width="240" height="44"></canvas>
          <span class="shadow-wave-tag">BRAIN NOISE // 0.3Hz</span>
        </div>

        <nav class="shadow-nav" id="shadow-nav" role="tablist"></nav>

        <div class="shadow-rail-foot">
          <button type="button" class="shadow-vinyl-btn" id="sh-vinyl-btn"></button>
          <button type="button" class="sh-btn-back" id="sh-back-btn" data-close-shadow></button>
        </div>
      </aside>

      <section class="shadow-main" id="shadow-main">
        <header class="shadow-main-head">
          <div>
            <div class="shadow-chap-code" id="shadow-chap-code">01 // ONION &amp; VOID</div>
            <h2 class="shadow-chap-title" id="shadow-chap-title"></h2>
            <p class="shadow-chap-sub" id="shadow-chap-sub"></p>
          </div>
          <button type="button" class="sh-close-x" data-close-shadow aria-label="Close">✕</button>
        </header>
        <div class="shadow-main-body" id="shadow-main-body"></div>
      </section>
    </div>
  `;
  document.body.appendChild(overlay);
  // v20: hidden overlay must not trap Tab focus or leak to screen readers
  overlay.inert = true;
  overlay.setAttribute("aria-hidden", "true");

  const gateEl = document.getElementById("shadow-gate");
  const shellEl = document.getElementById("shadow-shell");
  const navEl = document.getElementById("shadow-nav");
  const chapCodeEl = document.getElementById("shadow-chap-code");
  const chapTitleEl = document.getElementById("shadow-chap-title");
  const chapSubEl = document.getElementById("shadow-chap-sub");
  const mainEl = document.getElementById("shadow-main");
  const mainBodyEl = document.getElementById("shadow-main-body");
  const timeStatusEl = document.getElementById("shadow-time-status");
  const waveCanvas = document.getElementById("shadow-wave");
  const waveCtx = waveCanvas ? waveCanvas.getContext("2d") : null;
  const vinylBtn = document.getElementById("sh-vinyl-btn");
  const mobVinylBtn = document.getElementById("sh-mob-vinyl-btn");

  function syncStaticText() {
    overlay.setAttribute("aria-label", t("隐藏菜单 · 阴暗的我", "Hidden Menu · The Shadow Self"));
    const gt = document.getElementById("sh-gate-title");
    const gd = document.getElementById("sh-gate-desc");
    const ge = document.getElementById("shadow-enter-btn");
    const gl = document.getElementById("sh-gate-leave");
    const gf = document.getElementById("sh-gate-foot");
    const rb = document.getElementById("sh-rail-brand");
    const me = document.getElementById("sh-mob-exit-btn");
    const bb = document.getElementById("sh-back-btn");

    if (gt) gt.textContent = t("阴暗的我", "The Shadow Self");
    if (gd) {
      gd.innerHTML = t(
        "白天那面看起来像一台正常运转的粉紫空间站。<br>翻到背面，这里只收着凌晨以后才冒出来的念头——不体面，不励志，也不一定对。",
        "On the surface, it looks like a smoothly running pink-mauve orbital station.<br>Flip to the B-side and you'll find only thoughts that surface after 1 AM—unpolished, uninspiring, and not necessarily right."
      );
    }
    if (ge) ge.textContent = t("翻到背面 · 进入", "Flip to B-Side · Enter");
    if (gl) gl.textContent = t("算了，回到亮处", "Back to Daylight");
    if (gf) gf.textContent = t("所有个人敏感细节已脱敏 · 唱片播放不受影响", "Personal details filtered · Vinyl keeps spinning");
    if (rb) rb.textContent = t("阴暗的我", "Shadow Self");
    if (me) me.textContent = t("回到亮处 ✕", "Exit ✕");
    if (bb) bb.textContent = t("← 回到亮处 [Esc]", "← Back to Light [Esc]");

    const info = getBjTimeInfo();
    if (timeStatusEl) timeStatusEl.textContent = `${info.str} UTC+8 · ${info.label}`;
    syncVinylState();
  }

  function syncVinylState() {
    const dock = document.querySelector(".vinyl-dock");
    const playing = Boolean(dock && dock.classList.contains("is-playing"));
    if (vinylBtn) {
      vinylBtn.textContent = playing
        ? t("♫ 唱片播放中 · 点击暂停", "♫ Vinyl Playing · Pause")
        : t("♫ 唱片已暂停 · 点击播放", "♫ Vinyl Paused · Play");
      vinylBtn.classList.toggle("is-playing", playing);
    }
    if (mobVinylBtn) {
      mobVinylBtn.textContent = playing ? t("♫ 暂停", "♫ Pause") : t("♫ 播放", "♫ Play");
      mobVinylBtn.classList.toggle("is-playing", playing);
    }
  }

  function renderNav() {
    if (!navEl) return;
    const lang = isEn() ? "en" : "zh";
    navEl.innerHTML = CHAPTERS.map(
      (c) => `
        <button type="button" class="shadow-nav-item${c.id === activeChapter ? " active" : ""}" data-sh-chap="${c.id}" role="tab" aria-selected="${c.id === activeChapter}">
          <span class="sh-nav-num">${c.num}</span>
          <span class="sh-nav-txt">
            <strong>${c.title[lang]}</strong>
            <small>${c.en}</small>
          </span>
        </button>
      `
    ).join("");
    const activeBtn = navEl.querySelector(".shadow-nav-item.active");
    if (activeBtn && window.innerWidth <= 820 && activeBtn.scrollIntoView) {
      try {
        activeBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      } catch (_) {}
    }
  }

  function renderPagerHtml(idx) {
    const lang = isEn() ? "en" : "zh";
    const prev = idx > 0 ? CHAPTERS[idx - 1] : null;
    const next = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;
    const prevHtml = prev
      ? `<button type="button" class="sh-pager-btn" data-sh-chap="${prev.id}"><span>${t("← 上一频道", "← Previous")}</span><strong>${prev.num} · ${prev.title[lang]}</strong></button>`
      : `<span class="sh-pager-spacer" aria-hidden="true"></span>`;
    const nextHtml = next
      ? `<button type="button" class="sh-pager-btn is-next" data-sh-chap="${next.id}"><span>${t("下一频道 →", "Next →")}</span><strong>${next.num} · ${next.title[lang]}</strong></button>`
      : `<button type="button" class="sh-pager-btn is-next is-exit" data-close-shadow><span>END OF TAPE</span><strong>${t("回到亮处 ↗", "Back to Light ↗")}</strong></button>`;
    return `<div class="sh-chapter-pager">${prevHtml}${nextHtml}</div>`;
  }

  function selectChapter(id) {
    const lang = isEn() ? "en" : "zh";
    const idx = Math.max(0, CHAPTERS.findIndex((c) => c.id === id));
    const chap = CHAPTERS[idx];
    activeChapter = chap.id;
    wavePulse = 1.0;
    renderNav();
    if (chapCodeEl) chapCodeEl.textContent = `${chap.num} // ${chap.en}`;
    if (chapTitleEl) chapTitleEl.textContent = chap.title[lang];
    if (chapSubEl) chapSubEl.textContent = chap.subtitle[lang];
    if (mainBodyEl) {
      mainBodyEl.innerHTML = chap.render() + renderPagerHtml(idx);
      mainBodyEl.scrollTop = 0;
    }
    if (mainEl) mainEl.scrollTop = 0;
  }

  function drawWave() {
    if (!isOpen || !waveCtx || !waveCanvas) {
      waveRaf = null;
      return;
    }
    waveRaf = requestAnimationFrame(drawWave);
    if (document.hidden) return;
    const w = waveCanvas.width;
    const h = waveCanvas.height;
    waveCtx.clearRect(0, 0, w, h);
    wavePhase += 0.045 + wavePulse * 0.05;
    wavePulse = Math.max(0.18, wavePulse * 0.96);

    waveCtx.strokeStyle = "rgba(128, 135, 162, 0.18)";
    waveCtx.lineWidth = 1;
    waveCtx.beginPath();
    waveCtx.moveTo(0, h / 2);
    waveCtx.lineTo(w, h / 2);
    waveCtx.stroke();

    waveCtx.strokeStyle = "rgba(237, 135, 150, 0.78)";
    waveCtx.lineWidth = 1.4;
    waveCtx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const u = x / w;
      const env = Math.sin(u * Math.PI);
      const beat = Math.exp(-Math.pow(((u + wavePhase * 0.18) % 1) - 0.5, 2) * 140) * (7 + wavePulse * 9);
      const y = h / 2 + Math.sin(x * 0.09 + wavePhase) * (2.5 + wavePulse * 5) * env - beat * env;
      if (x === 0) waveCtx.moveTo(x, y);
      else waveCtx.lineTo(x, y);
    }
    waveCtx.stroke();

    waveCtx.strokeStyle = "rgba(128, 135, 162, 0.42)";
    waveCtx.lineWidth = 1;
    waveCtx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const env = Math.sin((x / w) * Math.PI);
      const y = h / 2 + Math.cos(x * 0.06 - wavePhase * 0.7) * (3 + wavePulse * 3.5) * env;
      if (x === 0) waveCtx.moveTo(x, y);
      else waveCtx.lineTo(x, y);
    }
    waveCtx.stroke();
  }

  function showShell() {
    gatePassed = true;
    try {
      sessionStorage.setItem(GATE_SESSION_KEY, "1");
    } catch (_) {}
    if (gateEl) gateEl.hidden = true;
    if (shellEl) shellEl.hidden = false;
    syncStaticText();
    selectChapter(activeChapter);
    if (!waveRaf && window.innerWidth > 820) waveRaf = requestAnimationFrame(drawWave);
  }

  function openShadow(chapId, skipGate) {
    if (window.CxestyAboutDrawer && window.CxestyAboutDrawer.close) {
      window.CxestyAboutDrawer.close();
    }
    syncStaticText();
    if (chapId && CHAPTERS.some((c) => c.id === chapId)) {
      activeChapter = chapId;
    }
    if (!isOpen) lastFocus = document.activeElement;
    isOpen = true;
    overlay.inert = false;
    overlay.removeAttribute("aria-hidden");
    document.documentElement.classList.add("shadow-active");
    overlay.classList.add("open");
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();

    if (gatePassed || skipGate) {
      showShell();
      const closeBtn = overlay.querySelector(".sh-close-x");
      if (closeBtn) setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
    } else {
      if (gateEl) gateEl.hidden = false;
      if (shellEl) shellEl.hidden = true;
      const enterBtn = document.getElementById("shadow-enter-btn");
      if (enterBtn) setTimeout(() => enterBtn.focus({ preventScroll: true }), 40);
    }
  }

  function closeShadow() {
    if (!isOpen) return;
    isOpen = false;
    document.documentElement.classList.remove("shadow-active");
    overlay.classList.remove("open");
    overlay.inert = true;
    overlay.setAttribute("aria-hidden", "true");
    if (waveRaf) {
      cancelAnimationFrame(waveRaf);
      waveRaf = null;
    }
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (location.hash === "#shadow" || location.hash === "#0300") {
      try {
        history.replaceState(null, "", location.pathname + location.search);
      } catch (_) {}
    }
    if (lastFocus && typeof lastFocus.focus === "function" && document.contains(lastFocus)) {
      try {
        lastFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    lastFocus = null;
  }

  overlay.addEventListener("click", (e) => {
    const tEl = e.target;
    if (!tEl || !tEl.closest) return;
    if (tEl === overlay || tEl === gateEl) {
      closeShadow();
      return;
    }
    if (tEl.closest("#shadow-enter-btn")) {
      showShell();
      return;
    }
    if (tEl.closest("[data-close-shadow]")) {
      closeShadow();
      return;
    }
    if (tEl.closest("#sh-vinyl-btn") || tEl.closest("#sh-mob-vinyl-btn")) {
      if (window.CxestyVinyl && window.CxestyVinyl.toggle) {
        window.CxestyVinyl.toggle();
        wavePulse = 0.9;
        setTimeout(syncVinylState, 160);
      }
      return;
    }
    const navBtn = tEl.closest("[data-sh-chap]");
    if (navBtn) {
      selectChapter(navBtn.getAttribute("data-sh-chap"));
      return;
    }
    const toggleBtn = tEl.closest("[data-sh-toggle]");
    if (toggleBtn) {
      const id = toggleBtn.getAttribute("data-sh-toggle");
      const body = document.getElementById(`sh-rebuttal-${id}`);
      const st = toggleBtn.querySelector(".sh-toggle-state");
      if (body) {
        const nextOpen = body.hidden;
        body.hidden = !nextOpen;
        toggleBtn.setAttribute("aria-expanded", String(nextOpen));
        if (st) st.textContent = nextOpen ? "[ − ]" : "[ + ]";
        wavePulse = 0.85;
      }
      return;
    }
    const tape = tEl.closest("[data-sh-tape]");
    if (tape) {
      tape.classList.toggle("is-open");
      wavePulse = 0.7;
      return;
    }
    if (tEl.closest("#sh-shred-btn")) {
      const input = document.getElementById("sh-shred-input");
      const status = document.getElementById("sh-shred-status");
      if (!input) return;
      const val = input.value.trim();
      if (!val) {
        if (status) status.textContent = t("里面还是空的，写点什么再丢进深空吧。", "Nothing written yet—type a line before releasing it.");
        input.focus();
        return;
      }
      input.classList.add("shredding");
      wavePulse = 1.25;
      if (status) status.textContent = t("正在化作噪声信号散入深空……", "Dissolving into deep-space static…");
      setTimeout(() => {
        input.value = "";
        input.classList.remove("shredding");
        if (status) status.textContent = t("已交还给深空。今晚辛苦了。", "Released to deep space. Rest easy tonight.");
      }, 650);
    }
  });

  // Mobile horizontal swipe between chapters inside reading area
  let touchStartX = 0;
  let touchStartY = 0;
  let touchTracking = false;
  if (mainEl) {
    mainEl.addEventListener(
      "touchstart",
      (e) => {
        if (!isOpen || !gatePassed || e.touches.length !== 1) return;
        const tag = e.target && e.target.tagName;
        if (tag === "TEXTAREA" || tag === "INPUT") return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchTracking = true;
      },
      { passive: true }
    );
    mainEl.addEventListener(
      "touchend",
      (e) => {
        if (!touchTracking || !e.changedTouches || e.changedTouches.length !== 1) return;
        touchTracking = false;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.45) return;
        const idx = CHAPTERS.findIndex((c) => c.id === activeChapter);
        if (idx < 0) return;
        if (dx < 0 && idx < CHAPTERS.length - 1) selectChapter(CHAPTERS[idx + 1].id);
        else if (dx > 0 && idx > 0) selectChapter(CHAPTERS[idx - 1].id);
      },
      { passive: true }
    );
  }

  if (core && typeof core.registerEsc === "function") {
    core.registerEsc("shadow", 125, () => isOpen, closeShadow);
  }

  document.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      if (!core) {
        e.stopPropagation();
        closeShadow();
      }
      return;
    }
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (!gatePassed && e.key === "Enter") {
      showShell();
      return;
    }
    const num = parseInt(e.key, 10);
    if (num >= 1 && num <= CHAPTERS.length && gatePassed) {
      selectChapter(CHAPTERS[num - 1].id);
    }
  });

  // Hidden Trigger 1: Status bar clock — triple-click UTC+8 clock!
  // Guarded when CxestyCore is active (core.js owns delegated triggers to avoid double-firing)
  let clockClicks = 0;
  let clockTimer = null;
  function showMiniToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__shToastT);
    window.__shToastT = setTimeout(() => el.classList.remove("show"), 2000);
  }

  if (!core) {
    document.addEventListener("click", (e) => {
      const tEl = e.target;
      if (!tEl || !tEl.closest) return;

      const direct = tEl.closest("[data-open-shadow]");
      if (direct) {
        e.preventDefault();
        openShadow(direct.getAttribute("data-open-shadow") || undefined, false);
        return;
      }

      if (tEl.closest("#sb-clock")) {
        clockClicks += 1;
        clearTimeout(clockTimer);
        clockTimer = setTimeout(() => {
          clockClicks = 0;
        }, 2200);
        if (clockClicks === 2) {
          showMiniToast(t("…频道正在下沉 (2/3)", "…signal sinking to B-side (2/3)"));
        } else if (clockClicks >= 3) {
          clockClicks = 0;
          openShadow(undefined, false);
        }
      }
    });
  }

  function injectFooterWhisper() {
    if (core && typeof core.injectShadowFooter === "function") {
      core.injectShadowFooter();
      return;
    }
    const footerInner = document.querySelector(".site-footer .footer-inner > span");
    if (!footerInner || footerInner.querySelector(".shadow-whisper-btn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "shadow-whisper-btn";
    btn.setAttribute("data-open-shadow", "void");
    btn.title = t("CH-00 // 翻到背面", "CH-00 // Flip to B-Side");
    btn.textContent = "· 03:00";
    footerInner.appendChild(btn);
  }
  injectFooterWhisper();

  function checkHash() {
    const h = (location.hash || "").toLowerCase();
    if (h === "#shadow" || h === "#0300") {
      openShadow(undefined, false);
    }
  }
  if (!core) {
    window.addEventListener("hashchange", checkHash);
    setTimeout(checkHash, 120);
  }

  const sbClock = document.getElementById("sb-clock");
  if (sbClock) {
    sbClock.style.cursor = "pointer";
    sbClock.style.userSelect = "none";
    sbClock.style.webkitUserSelect = "none";
    sbClock.style.touchAction = "manipulation";
    sbClock.title = t("北京时间 (UTC+8)", "Beijing Time (UTC+8)");
  }

  syncStaticText();
  window.addEventListener("cxesty:lang-change", () => {
    syncStaticText();
    if (isOpen && gatePassed) selectChapter(activeChapter);
    if (sbClock) sbClock.title = t("北京时间 (UTC+8)", "Beijing Time (UTC+8)");
  });

  window.CxestyShadow = {
    open: openShadow,
    close: closeShadow,
    select: selectChapter,
    syncFooter: injectFooterWhisper,
    isOpen: () => isOpen,
  };
})();
