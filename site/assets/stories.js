/* 故事栏目目录：栏目页（index.html#stories）、故事页的「下一篇」、站内搜索和发布目录都从这里读。
 * 顺序：纪实在前（按年代），虚构在后。type：nf 纪实 · fic 原创虚构 · hist 历史背景小说。
 * 故事页由 tools/story-build/build.js 从 stories/<编号>/<编号> 正文.md 生成，地址是 stories/<slug>/。 */
(function () {
  const TYPES = { nf: '纪实', fic: '虚构', hist: '历史背景小说' };
  const list = [
    { id: 'N06', slug: 'fresno-1958', type: 'nf', t: '弗雷斯诺，1958：没人申请的信用卡', when: '美国加州 · 1958 年',
      deck: '美国银行把信用卡直接寄给一座城市的居民，消费信用就这样进了普通人的钱包' },
    { id: 'N04', slug: 'shenzhen-1992', type: 'nf', t: '深圳，1992 年 8 月：认购证', when: '深圳 · 1992 年',
      deck: '一张一百元的抽签表，引来排队、舞弊和街头冲突；此后，新股的发行办法和全国的证券监管都改了' },
    { id: 'N15', slug: 'asia-1997', type: 'nf', t: '1997：从曼谷到首尔的半年', when: '曼谷 · 雅加达 · 香港 · 首尔 · 1997 年',
      deck: '从泰铢放开到平安夜外国银行答应续借，危机在半年里一站一站传开，每一站各有各的弱点' },
    { id: 'F03', slug: 'he-was-right', type: 'fic', t: '他是对的', when: '香港 · 新加坡',
      deck: '一个基金经理看对了方向，杠杆、赎回和时间却比他的判断更快。他要决定先卖掉什么，先辜负谁' }
  ];
  list.forEach(s => { s.href = 'stories/' + s.slug + '/'; s.label = TYPES[s.type]; });
  window.MP_STORIES = { list, TYPES };
})();
