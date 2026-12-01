import type { DataSource, Recipe } from '@/data/types';

/**
 * 요리한 레시피로 식사 기록을 남길 때 영양값의 출처.
 * 식약처 DB 값이 연결된 기본 레시피 → 'verified'(화면: 식약처 DB 기준),
 * 그 밖의 기본 레시피 → 참고값(추정), AI가 만든 레시피 → AI 추정, 영양 없음 → null.
 */
export function mealNutritionSource(recipe: Pick<Recipe, 'nutrition' | 'origin' | 'nutritionSource'> | undefined | null): DataSource | null {
  if (!recipe?.nutrition) return null;
  if (recipe.origin !== 'builtin') return 'ai_estimated';
  return recipe.nutritionSource?.kind === 'mfds' ? 'verified' : 'reference_estimated';
}
