import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Star, MessageSquare, ThumbsUp, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { createReview, hasUserReviewedProduct, canUserReviewProduct } from "@/lib/firestore-products";
import type { InsertReview, Product } from "@shared/schema";

interface ProductReviewProps {
  product: Product;
  onReviewSubmitted?: () => void;
}

export default function ProductReview({ product, onReviewSubmitted }: ProductReviewProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [canReview, setCanReview] = useState<boolean | null>(null);
  const [hasReviewed, setHasReviewed] = useState<boolean | null>(null);

  // Check if user can review this product
  const checkReviewEligibility = async () => {
    if (!user?.uid) return;
    
    try {
      const [canReviewResult, hasReviewedResult] = await Promise.all([
        canUserReviewProduct(user.uid, product.id),
        hasUserReviewedProduct(user.uid, product.id)
      ]);
      
      setCanReview(canReviewResult);
      setHasReviewed(hasReviewedResult);
    } catch (error) {
      console.error("Error checking review eligibility:", error);
    }
  };

  // Check eligibility on component mount
  useState(() => {
    checkReviewEligibility();
  });

  const handleRatingClick = (ratingValue: number) => {
    setRating(ratingValue);
  };

  const handleSubmit = async () => {
    if (!user?.uid || !user.displayName) {
      toast({
        title: "Authentication required",
        description: "Please log in to submit a review.",
        variant: "destructive",
      });
      return;
    }

    if (rating === 0) {
      toast({
        title: "Rating required",
        description: "Please select a star rating for your review.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const reviewData: InsertReview = {
        productId: product.id,
        userId: user.uid,
        userName: user.displayName,
        rating,
        comment: comment.trim() || undefined,
      };

      await createReview(reviewData);
      
      toast({
        title: "Review submitted!",
        description: "Thank you for your feedback. Your review has been posted.",
      });

      // Reset form
      setRating(0);
      setComment("");
      setHasReviewed(true);
      
      // Notify parent component
      onReviewSubmitted?.();
      
    } catch (error) {
      console.error("Error submitting review:", error);
      toast({
        title: "Review failed",
        description: "There was an error submitting your review. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Don't render if user hasn't authenticated yet
  if (!user || canReview === null || hasReviewed === null) {
    return null;
  }

  // Don't render if user has already reviewed
  if (hasReviewed) {
    return (
      <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20" data-testid="card-review-submitted">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
            <ThumbsUp className="w-4 h-4" />
            <span className="text-sm font-medium">Review submitted</span>
          </div>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
            Thank you for reviewing this product!
          </p>
        </CardContent>
      </Card>
    );
  }

  // Don't render if user can't review this product
  if (!canReview) {
    return (
      <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20" data-testid="card-review-not-eligible">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
            <MessageSquare className="w-4 h-4" />
            <span className="text-sm font-medium">Review this product</span>
          </div>
          <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
            You can review this product after your order is delivered.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20" data-testid="card-product-review">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Star className="w-5 h-5 text-primary" />
          Rate this product
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Share your experience with "{product.name}" to help other customers
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Product Info */}
        <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
          {product.imageUrl && (
            <img 
              src={product.imageUrl} 
              alt={product.name}
              className="w-12 h-12 rounded-md object-cover"
            />
          )}
          <div className="flex-1">
            <p className="font-medium text-sm">{product.name}</p>
            <p className="text-xs text-muted-foreground">{product.categoryName}</p>
          </div>
        </div>

        {/* Star Rating */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Your rating *</label>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="p-1 hover-elevate rounded transition-colors"
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                onClick={() => handleRatingClick(star)}
                data-testid={`button-star-${star}`}
              >
                <Star
                  className={`w-6 h-6 transition-colors ${
                    star <= (hoveredRating || rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-muted-foreground"
                  }`}
                />
              </button>
            ))}
            {rating > 0 && (
              <span className="ml-2 text-sm text-muted-foreground">
                {rating} star{rating !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Comment */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Your review (optional)</label>
          <Textarea
            placeholder="Tell us about your experience with this product..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            className="resize-none"
            data-testid="textarea-review-comment"
          />
          <p className="text-xs text-muted-foreground">
            Help other customers by sharing your honest feedback
          </p>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <Button 
            onClick={handleSubmit}
            disabled={rating === 0 || isSubmitting}
            className="min-w-[120px]"
            data-testid="button-submit-review"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-background"></div>
                Submitting...
              </div>
            ) : (
              "Submit Review"
            )}
          </Button>
        </div>

        {/* Review Guidelines */}
        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground">
            Please follow our review guidelines: be honest, respectful, and focus on the product experience.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// Star display component for showing ratings
export function StarRating({ rating, showCount = false, reviewCount = 0 }: { 
  rating: number; 
  showCount?: boolean; 
  reviewCount?: number; 
}) {
  return (
    <div className="flex items-center gap-1" data-testid="star-rating-display">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-4 h-4 ${
            star <= rating
              ? "fill-yellow-400 text-yellow-400"
              : "text-muted-foreground"
          }`}
        />
      ))}
      {showCount && (
        <span className="text-sm text-muted-foreground ml-1">
          ({reviewCount} review{reviewCount !== 1 ? 's' : ''})
        </span>
      )}
    </div>
  );
}