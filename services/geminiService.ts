
import { GoogleGenAI, Type } from "@google/genai";

/**
 * 指数バックオフを用いたリトライ処理
 */
async function withRetry<T>(fn: () => Promise<T>, retries = 2, delay = 1500): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isQuotaError = error?.message?.includes('quota') || error?.status === 429;
    const isTransientError = error?.status >= 500 || error?.status === 503;

    if (retries > 0 && (isQuotaError || isTransientError)) {
      console.warn(`API Error: ${error.message}. Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

function getAI() {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export async function generateTrainingInsights(topicTitle: string, subTopics: string[]) {
  return withRetry(async () => {
    const ai = getAI();
    const prompt = `
      あなたは介護事業所の教育担当マネージャーです。
      法定研修のテーマ「${topicTitle}」について、以下の項目を含めた短い研修レジュメ（要点）を作成してください。
      
      【構成項目】
      1. 研修の目的（なぜ重要か）
      2. 主要なポイント（${subTopics.join(', ')} について簡潔に）
      3. 職員が今日から意識すべきこと

      出力形式はMarkdownで、介護職員が読みやすい言葉遣いにしてください。
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  });
}

export async function generateSubTopicDetail(parentTitle: string, subTopicTitle: string, duration: string) {
  return withRetry(async () => {
    const ai = getAI();
    const displayDuration = duration.includes('min') ? duration.replace('min', '分') : `${duration}分`;

    const prompt = `
      あなたは介護研修の専門講師です。
      「${parentTitle}」という研修の中の、「${subTopicTitle}」という項目について、
      【${displayDuration}間】の研修を実施するための「講師用進行台本」と「受講者用レジュメ（配布用）」の2点を作成してください。
      
      以下の形式で厳密に出力してください：

      ---INSTRUCTOR_START---
      (ここに講師用の詳細な進行台本を書いてください)
      時間構成：${displayDuration}に合わせて、導入・講義・ワーク・まとめの配分を考えてください。
      ---INSTRUCTOR_END---

      ---STUDENT_START---
      # ${subTopicTitle} 研修資料
      
      【研修記録】
      実施日： 20  年   月   日
      受講者氏名：____________________
      
      (ここに受講者用の配布レジュメ本文を書いてください。印刷後にメモが取れるよう、余白や箇条書きを多用した構成にしてください。)
      ---STUDENT_END---

      Markdown形式で出力してください。
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  });
}

/**
 * 年間計画の自動生成（サブトピック選定・重複回避ロジック付き）
 */
export async function generateAutoSchedule(fiscalYear: number, trainingData: any[], previousYearHistory?: string) {
  return withRetry(async () => {
    const ai = getAI();
    const prompt = `
      あなたは介護事業所の教育担当マネージャーです。${fiscalYear}年度（4月〜翌3月）の年間研修計画を作成してください。
      
      【要件】
      1. 提供する「研修マスタデータ」にある全ての研修テーマ（ID: 1〜16）を少なくとも1回は組み込んでください。
      2. 頻度が「年2回以上」となっている研修（ID: 5, 7, 8）は、必ず年度内に2回（例：春と秋など）実施するように配置してください。
      3. 「前年度の実施履歴」が提供されている場合、各テーマにおいて「前年度に選んだサブトピック」とは異なるサブトピックを優先的に選んでください。同じ内容が2年連続にならないようにローテーションさせてください。
      4. 研修は毎月1回〜2回程度、バランスよく分散させてください。
      5. 重大事故や感染症対策など、時期的に重要なものは適切な月に配置してください（例：11月に感染症、12月にノロウイルス対策など）。

      【研修マスタデータ】
      ${JSON.stringify(trainingData)}

      【前年度の実施履歴】
      ${previousYearHistory || "履歴なし"}

      【出力フォーマット】
      以下のプロパティを持つJSON配列のみを返してください。
      - trainingId: 研修テーマの数値ID (1-16)
      - subTopicId: 選定したサブトピックの文字列ID (例: "1-1")
      - date: 実施予定日 (YYYY-MM-DD形式)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              trainingId: { type: Type.INTEGER },
              subTopicId: { type: Type.STRING },
              date: { type: Type.STRING },
            },
            required: ["trainingId", "subTopicId", "date"]
          }
        }
      }
    });
    return JSON.parse(response.text);
  });
}

export async function generateTrainingReportContent(trainingTitle: string, subTopicTitle: string) {
  return withRetry(async () => {
    const ai = getAI();
    const prompt = `
      あなたは介護事業所の教育担当者です。
      法定研修「${trainingTitle}」の実施報告書に記載する「実施内容の要旨」と「成果・今後の課題」のみをMarkdownで作成してください。
      
      【禁止事項】
      - 「記入のポイント」や「アドバイス」、「書き方のコツ」といったメタ情報・補足情報は絶対に含めないでください。
      - 印刷してそのまま保存する正式な報告書ですので、余計な解説は一切不要です。
      - 研修実施の事実と内容、およびその結果・課題のみを記述してください。
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  });
}
