import type { AIRecipe } from '@/ai/gemini';
import { allergensOf } from '@/data/catalog';
import type { Recipe } from '@/data/types';
import { scaleStepText } from '@/components/step-card';
import { newId } from './dates';
import { round } from './inventory';

/**
 * AI가 만든 레시피를 앱의 레시피 형식으로 바꾼다. 분량은 '추정'으로 남는다.
 * 앱의 인분 계산은 '1인분 × 배수'라서, AI가 1인분을 어기고 여러 인분으로 보내면
 * 재료와 단계 문장 속 양을 나눠 1인분으로 맞춘다(영양은 프롬프트대로 1인분 값).
 */
export function aiRecipeToRecipe(r: AIRecipe, origin: Recipe['origin'] = 'ai_photo'): Recipe {
  const made = Math.max(1, Math.round(Number(r.servings) || 1));
  const per = 1 / made;
  const ingredients = (r.ingredients ?? []).filter((i) => i?.name).map((i) => ({
    name: i.name,
    amount: round((Number(i.amount) || 1) * per),
    unit: i.unit || '개',
    optional: !!i.optional,
    substitute: i.substitute || undefined,
  }));
  return {
    id: newId('ai_'),
    name: r.name,
    emoji: r.emoji || '🍽️',
    servings: 1,
    timeMinutes: r.timeMinutes || 20,
    difficulty: r.difficulty ?? '보통',
    ingredients,
    steps: (r.steps ?? []).map((s) => (made > 1 ? scaleStepText(s, per) : s)),
    tags: [...(r.tags ?? []), 'AI 생성'],
    nutrition: r.nutrition,
    allergens: allergensOf(ingredients.map((i) => i.name)),
    origin,
    createdAt: new Date().toISOString(),
    videoQuery: r.videoQuery,
    features: r.features,
    aiConfidence: r.confidence,
  };
}
