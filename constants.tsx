
import { Training, TrainingEvent, StaffMember, TrainingRecord } from './types';

export const STATUTORY_TRAININGS: Training[] = [
  {
    id: 1,
    title: "認知症、認知症ケアに関する研修",
    frequency: "年1回以上",
    category: "clinical",
    subTopics: [
      { id: "1-1", title: "認知症の基礎知識と症状の理解" },
      { id: "1-2", title: "中核症状と周辺症状（BPSD）への対応" },
      { id: "1-3", title: "認知症の方とのコミュニケーション技法" },
      { id: "1-4", title: "パーソン・センタード・ケアの実践" }
    ]
  },
  {
    id: 2,
    title: "プライバシー保護に関する研修",
    frequency: "年1回以上",
    category: "compliance",
    subTopics: [
      { id: "2-1", title: "個人情報保護法の基本原則" },
      { id: "2-2", title: "SNS利用における注意点とリスク" },
      { id: "2-3", title: "書類・データの適切な管理と廃棄" },
      { id: "2-4", title: "多職種連携における情報共有のルール" }
    ]
  },
  {
    id: 3,
    title: "接遇に関する研修",
    frequency: "年1回以上",
    category: "clinical",
    subTopics: [
      { id: "3-1", title: "接遇の5原則（挨拶・笑顔・身だしなみ・言葉遣い・態度）" },
      { id: "3-2", title: "電話対応と来客対応の基本マナー" },
      { id: "3-3", title: "傾聴と共感のコミュニケーション" },
      { id: "3-4", title: "クレーム対応の初期動作と心構え" }
    ]
  },
  {
    id: 4,
    title: "倫理・法令遵守に関する研修",
    frequency: "年1回以上",
    category: "compliance",
    subTopics: [
      { id: "4-1", title: "職業倫理と介護職の役割" },
      { id: "4-2", title: "介護保険法及び関連法規の理解" },
      { id: "4-3", title: "不正請求の防止と適切な記録の作成" },
      { id: "4-4", title: "利益相反の回避とコンプライアンス" }
    ]
  },
  {
    id: 5,
    title: "事故の発生、予防、再発防止に関する研修",
    frequency: "年2回以上",
    category: "safety",
    subTopics: [
      { id: "5-1", title: "ヒヤリハットの収集と分析手法" },
      { id: "5-2", title: "KYT（危険予知トレーニング）の実践" },
      { id: "5-3", title: "事故発生時の初期対応と報告体制" },
      { id: "5-4", title: "事故再発防止策の立案と評価" }
    ]
  },
  {
    id: 6,
    title: "緊急時の対応に関する研修",
    frequency: "年1回以上",
    category: "safety",
    subTopics: [
      { id: "6-1", title: "急変時の観察ポイント（バイタルサイン等）" },
      { id: "6-2", title: "心肺蘇生法（CPR）とAEDの使用方法" },
      { id: "6-3", title: "誤嚥・窒息時の対応（ハイムリック法等）" },
      { id: "6-4", title: "救急車要請の判断基準と手順" }
    ]
  },
  {
    id: 7,
    title: "感染症及び食中毒の発生の予防及び蔓延の防止に関する研修",
    frequency: "年2回以上",
    category: "safety",
    subTopics: [
      { id: "7-1", title: "標準的予防策（スタンダード・プリコーション）" },
      { id: "7-2", title: "ノロウイルス・インフルエンザ対策" },
      { id: "7-3", title: "正しい手洗いとガウンテクニック" },
      { id: "7-4", title: "食中毒発生時の対応と保健所への連絡" }
    ]
  },
  {
    id: 8,
    title: "身体拘束の排除の取り組みに関する研修",
    frequency: "年2回以上",
    category: "clinical",
    subTopics: [
      { id: "8-1", title: "身体拘束ゼロ作戦の基本方針" },
      { id: "8-2", title: "身体拘束禁止の3要件（切迫性・非代替性・一時性）" },
      { id: "8-3", title: "拘束に頼らないケアの工夫と事例検討" },
      { id: "8-4", title: "やむを得ず行う場合の記録と手続き" }
    ]
  },
  {
    id: 9,
    title: "非常災害時の対応に関する研修",
    frequency: "年1回以上",
    category: "safety",
    subTopics: [
      { id: "9-1", title: "防災計画と避難経路の確認" },
      { id: "9-2", title: "火災発生時の初期消火と通報訓練" },
      { id: "9-3", title: "地域住民・消防との連携体制" },
      { id: "9-4", title: "備蓄品の管理と災害時の食事提供" }
    ]
  },
  {
    id: 10,
    title: "介護予防及び要介護の進行予防に関する研修",
    frequency: "年1回以上",
    category: "clinical",
    subTopics: [
      { id: "10-1", title: "フレイル・サルコペニアの予防知識" },
      { id: "10-2", title: "自立支援介護の考え方" },
      { id: "10-3", title: "口腔ケアと栄養改善の重要性" },
      { id: "10-4", title: "ADL維持のためのリハビリテーション" }
    ]
  },
  {
    id: 11,
    title: "医療に関する研修",
    frequency: "年1回以上",
    category: "clinical",
    subTopics: [
      { id: "11-1", title: "経管栄養（経鼻・胃ろう）の管理" },
      { id: "11-2", title: "喀痰吸引の実施と安全管理" },
      { id: "11-3", title: "服薬介助の基本と誤薬防止" },
      { id: "11-4", title: "在宅酸素療法等の医療機器の扱い" }
    ]
  },
  {
    id: 12,
    title: "ターミナルケア(終末医療)に関する研修",
    frequency: "年1回以上",
    category: "clinical",
    subTopics: [
      { id: "12-1", title: "看取り介護の基本方針とACP（人生会議）" },
      { id: "12-2", title: "疼痛緩和と苦痛の理解" },
      { id: "12-3", title: "ご家族へのグリーフケア" },
      { id: "12-4", title: "多職種による看取りの評価" }
    ]
  },
  {
    id: 13,
    title: "精神的ケアに関する研修",
    frequency: "年1回以上",
    category: "clinical",
    subTopics: [
      { id: "13-1", title: "うつ病や適応障害への理解" },
      { id: "13-2", title: "入居者の孤独感・不安の緩和手法" },
      { id: "13-3", title: "回想法・タクティールケアの導入" },
      { id: "13-4", title: "職員自身のメンタルヘルスケア" }
    ]
  },
  {
    id: 14,
    title: "ハラスメント対応に関する研修",
    frequency: "年1回以上",
    category: "management",
    subTopics: [
      { id: "14-1", title: "パワーハラスメント・セクシャルハラスメントの定義" },
      { id: "14-2", title: "利用者・家族からのカスタマーハラスメント対策" },
      { id: "14-3", title: "ハラスメント発生時の相談窓口と対応手順" },
      { id: "14-4", title: "風通しの良い職場環境づくり" }
    ]
  },
  {
    id: 15,
    title: "高齢者虐待防止、関連法含む虐待防止に関する研修",
    frequency: "年1回以上",
    category: "compliance",
    subTopics: [
      { id: "15-1", title: "高齢者虐待防止法の解説" },
      { id: "15-2", title: "虐待の5類型（身体・心理・性的・経済・放棄）" },
      { id: "15-3", title: "不適切なケアの早期発見とサイン" },
      { id: "15-4", title: "通報義務と施設内虐待防止委員会の役割" }
    ]
  },
  {
    id: 16,
    title: "介護施設・事業所における業務継続計画（ＢＣＰ）作成支援に関する研修",
    frequency: "年1回以上",
    category: "management",
    subTopics: [
      { id: "16-1", title: "感染症BCPと災害BCPの策定意義" },
      { id: "16-2", title: "優先業務の選定とリソースの確保" },
      { id: "16-3", title: "安否確認システムと代替手段の確保" },
      { id: "16-4", title: "BCPの周知徹底と継続的な見直し（PDCA）" }
    ]
  }
];

export const INITIAL_EVENTS: TrainingEvent[] = [
  { id: 'ev1', trainingId: 1, date: '2024-05-15', staffCount: 12, status: 'completed' },
  { id: 'ev2', trainingId: 5, date: '2024-06-20', staffCount: 15, status: 'completed' },
  { id: 'ev3', trainingId: 7, date: '2024-07-10', staffCount: 8, status: 'completed' },
  { id: 'ev4', trainingId: 2, date: '2024-10-15', staffCount: 0, status: 'planned' },
  { id: 'ev5', trainingId: 9, date: '2024-11-05', staffCount: 0, status: 'planned' },
];

export const INITIAL_STAFF: StaffMember[] = [
  { id: 's1', name: '佐藤 花子', role: '介護職（リーダー）', joinedAt: '2020-04-01' },
  { id: 's2', name: '田中 太郎', role: '介護職', joinedAt: '2022-10-15' },
  { id: 's3', name: '鈴木 一郎', role: '生活相談員', joinedAt: '2019-01-20' },
  { id: 's4', name: '高橋 幸子', role: '看護師', joinedAt: '2021-07-01' },
  { id: 's5', name: '伊藤 健太', role: '介護職（新人）', joinedAt: '2024-04-01' },
];

export const INITIAL_RECORDS: TrainingRecord[] = [
  // Add missing fiscalYear property to match TrainingRecord interface
  { id: 'r1', staffId: 's1', trainingId: 1, completedAt: '2024-05-15', fiscalYear: 2024 },
  { id: 'r2', staffId: 's1', trainingId: 5, completedAt: '2024-06-20', fiscalYear: 2024 },
  { id: 'r3', staffId: 's2', trainingId: 1, completedAt: '2024-05-15', fiscalYear: 2024 },
  { id: 'r4', staffId: 's3', trainingId: 7, completedAt: '2024-07-10', fiscalYear: 2024 },
];
