import type { DailyReview } from "../types/task";

export function getReviewForDate(reviews: DailyReview[], date: string) {
  return reviews.find((review) => review.date === date) || null;
}

export function getRecentReviews(reviews: DailyReview[], limit = 7) {
  return [...reviews]
    .sort((first, second) => second.date.localeCompare(first.date))
    .slice(0, limit);
}
