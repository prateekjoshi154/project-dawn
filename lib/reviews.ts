export type ProductReview = {
  id: string;
  rating: number;
  title: string;
  body: string;
  reviewerName: string;
  createdAt: string;
  verified: boolean;
  helpfulCount: number;
  pictures: string[];
  hasVideo: boolean;
};
export type ProductReviewsResponse = {
  configured: boolean;
  reviews: ProductReview[];
};
