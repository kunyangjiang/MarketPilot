/* 故事页的排版配置（正文字句不在这里，见 stories/<编号>/<编号> 正文.md）。
 * photos：资料图片。只放权利已核实的；热链 Wikimedia Commons，不下载转存。权利记录见 docs/照片来源与权利记录.md「故事」一节。
 *   after：正文里一段话的原文片段（必须只出现一次），图放在这段之后。
 * docs：正文里要排成「文件」样式的段落（按段首文字识别），字句不变。 */
'use strict';
module.exports = {
  nfNote: '这是一篇纪实作品。文中的人物、事件、数字和引语都有出处，列在下面；只能依靠事后回忆、转述，或者各方说法不一的地方，正文里已经写明。',
  illusNote: { nf: '依据报道与回忆绘制的场景，不是历史影像', fic: '' },
  illusCredit: '插画与图解由 MarketPilot 绘制。',
  stories: {
    N06: {
      photos: [
        {
          kind: 'photo', after: '持有这张卡的加州人约有一百三十万',
          src: 'https://upload.wikimedia.org/wikipedia/commons/5/5d/Downtown_Fresno_in_1964.jpg', w: 865, h: 1024,
          page: 'https://commons.wikimedia.org/wiki/File:Downtown_Fresno_in_1964.jpg',
          who: 'Gordon F. Smith 的父母摄', lic: 'CC BY-SA 3.0',
          alt: '黑白照片：弗雷斯诺市中心街口，一栋高楼顶部挂着美国银行的大招牌，楼下是一排拱窗的银行营业厅，路边停满 1960 年代的汽车，一个行人走过',
          caption: '弗雷斯诺市中心的美国银行大楼，1964 年 3 月'
        },
        {
          kind: 'photo', label: '原件', after: '1970 年 10 月 26 日，《诚实借贷法》的一项修正案经总统签署',
          src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/United_States_Statutes_at_Large_Volume_84_Part_1.djvu/page1184-960px-United_States_Statutes_at_Large_Volume_84_Part_1.djvu.jpg', w: 960, h: 1434,
          page: 'https://commons.wikimedia.org/w/index.php?title=File:United_States_Statutes_at_Large_Volume_84_Part_1.djvu&page=1184',
          who: '《美国法规大全》第 84 卷第 1126 页（美国国会）', lic: '美国政府作品，公有领域', crop: { ratio: '2.15 / 1', pos: '50% 80.5%' },
          alt: '法律文本的扫描页，标题为「§132. Issuance of credit cards」，条文是：除非应申请，不得发放信用卡；下面是第 133 条，持卡人责任以 50 美元为限',
          caption: '1970 年第 91-508 号公法第 132 条：「除非应请求或申请，不得发放信用卡。」下面接着的第 133 条，把持卡人对盗刷的责任限定在 50 美元以内'
        }
      ]
    },
    N01: {
      photos: [
        {
          kind: 'photo', label: '原件', after: '如今常被说成现存最早的一张东印度公司股票',
          src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/VOC_aandeel_9_september_1606.jpg/1280px-VOC_aandeel_9_september_1606.jpg', w: 1280, h: 932,
          page: 'https://commons.wikimedia.org/wiki/File:VOC_aandeel_9_september_1606.jpg',
          who: '东印度公司恩克赫伊森分部（西弗里斯兰档案馆藏）', lic: '公有领域',
          alt: '一页 17 世纪的手写凭据，褐色墨迹，纸边发黄，下方有签名',
          caption: '恩克赫伊森分部开给彼得·哈门松的凭据，1606 年 9 月 9 日'
        },
        {
          kind: 'photo', after: '阿姆斯特丹的交易所大楼开张',
          src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Vogelvluchtgezicht_op_de_Beurs_van_Hendrik_de_Keyser_te_Amsterdam_Byrsa_Amsterodamensis_%28titel_op_object%29%2C_RP-P-1880-A-3841.jpg/1280px-Vogelvluchtgezicht_op_de_Beurs_van_Hendrik_de_Keyser_te_Amsterdam_Byrsa_Amsterodamensis_%28titel_op_object%29%2C_RP-P-1880-A-3841.jpg', w: 1280, h: 1056,
          page: 'https://commons.wikimedia.org/wiki/File:Vogelvluchtgezicht_op_de_Beurs_van_Hendrik_de_Keyser_te_Amsterdam_Byrsa_Amsterodamensis_(titel_op_object),_RP-P-1880-A-3841.jpg',
          who: '克拉斯·扬松·菲斯海尔（荷兰国立博物馆藏）', lic: 'CC0', via: 'Wikimedia Commons',
          alt: '铜版画：从高处俯看阿姆斯特丹交易所，一圈带拱廊的石砌回廊围着长方形的露天庭院，院里挤满商人',
          caption: '阿姆斯特丹交易所，1611 年开张。股份在后排的一根柱子旁边买卖'
        }
      ]
    },
    N11: {
      photos: [
        {
          kind: 'photo', label: '原件', after: '公告的理由写得很直白',
          src: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Washington%2C_D.C._-_Bank_Holiday_Proclamation_%28Speech_File_612%29_of_March_6%2C_1933_-_DPLA_-_67fd04856d868d7263bcf6b628f679eb_%28page_3%29.jpg', w: 1172, h: 1498,
          page: 'https://commons.wikimedia.org/wiki/File:Washington,_D.C._-_Bank_Holiday_Proclamation_(Speech_File_612)_of_March_6,_1933_-_DPLA_-_67fd04856d868d7263bcf6b628f679eb_(page_3).jpg',
          who: '罗斯福总统图书馆（美国国家档案馆 122178358）', lic: '美国政府作品，公有领域',
          alt: '一页打字稿，上方原来打的标题被划掉，旁边手写 Proclamation by the President；下面是几段以 WHEREAS 开头的条文，讲囤积黄金和现金、国外的外汇投机、国家紧急状态，以及 1917 年法律第 5(b) 条',
          caption: '第 2039 号公告的打字稿第 1 页。原来打的标题被划掉，改成手写的「总统公告」'
        }
      ]
    },
    F03: {
      docs: [
        { start: '接受沈立：', group: 'sheet', label: '阿珊发来的表格' },
        { start: '不接受：把', group: 'sheet', label: '阿珊发来的表格' }
      ]
    }
  }
};
