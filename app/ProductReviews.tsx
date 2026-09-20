"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { createPortal } from "react-dom";
import type { ProductReview, ProductReviewsResponse } from "../lib/reviews";

const reviewRequests = new Map<string, Promise<ProductReviewsResponse>>();
const reviewsPerPage = 5;

function loadReviews(productId: string, refresh = false) {
  if (refresh) reviewRequests.delete(productId);
  let request = reviewRequests.get(productId);
  if (!request) {
    request = fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`, { credentials: "same-origin" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Reviews are unavailable.");
        return payload as ProductReviewsResponse;
      })
      .catch((error) => {
        reviewRequests.delete(productId);
        throw error;
      });
    reviewRequests.set(productId, request);
  }
  return request;
}

function averageRating(reviews: ProductReview[]) {
  return reviews.length ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length : 0;
}

function Stars({ rating, label }: { rating: number; label?: string }) {
  return (
    <span className="review-stars" role="img" aria-label={label ?? `${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => <span className={index < Math.round(rating) ? "is-filled" : ""} key={index}>★</span>)}
    </span>
  );
}

export function ProductRatingBadge({ productId }: { productId: string }) {
  const [data, setData] = useState<ProductReviewsResponse | null>(null);
  useEffect(() => {
    let active = true;
    loadReviews(productId).then((result) => { if (active) setData(result); }).catch(() => {});
    return () => { active = false; };
  }, [productId]);
  if (!data?.configured || data.reviews.length === 0) return null;
  const average = averageRating(data.reviews);
  return (
    <a className="product-rating-badge" href="#customer-reviews" aria-label={`${average.toFixed(1)} out of 5 from ${data.reviews.length} reviews. View customer reviews.`}>
      <Stars rating={average} />
      <span className="product-rating-metrics"><strong>{average.toFixed(1)}</strong><i aria-hidden="true" /><span>{data.reviews.length}</span></span>
    </a>
  );
}

type ReviewSort = "recent" | "highest" | "lowest" | "pictures" | "pictures-first" | "videos-first" | "helpful";

function sortHasContent(sort: ReviewSort, reviews: ProductReview[]) {
  if (sort === "pictures" || sort === "pictures-first") return reviews.some((review) => review.pictures.length > 0);
  if (sort === "videos-first") return reviews.some((review) => review.hasVideo);
  return true;
}

export default function ProductReviews({ productId, productName }: { productId: string; productName: string }) {
  const [data, setData] = useState<ProductReviewsResponse | null>(null);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<ReviewSort>("recent");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [formRating, setFormRating] = useState(0);
  const [selectedPhotoName, setSelectedPhotoName] = useState("");
  const [selectedPhotoPreview, setSelectedPhotoPreview] = useState("");
  const [expandedPicture, setExpandedPicture] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    loadReviews(productId)
      .then((result) => { if (active) setData(result); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Reviews are unavailable."); });
    return () => { active = false; };
  }, [productId]);

  useEffect(() => {
    if (!expandedPicture) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setExpandedPicture(null); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [expandedPicture]);

  useEffect(() => () => { if (selectedPhotoPreview) URL.revokeObjectURL(selectedPhotoPreview); }, [selectedPhotoPreview]);

  const reviews = useMemo(() => data?.reviews ?? [], [data]);
  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => ({ rating, count: reviews.filter((review) => review.rating === rating).length }));
  const activeSort = sortHasContent(sort, reviews) ? sort : "recent";
  const visibleReviews = useMemo(() => {
    const result = ratingFilter ? reviews.filter((review) => review.rating === ratingFilter) : [...reviews];
    if (activeSort === "pictures") return result.filter((review) => review.pictures.length > 0);
    result.sort((left, right) => {
      if (activeSort === "highest") return right.rating - left.rating || Date.parse(right.createdAt) - Date.parse(left.createdAt);
      if (activeSort === "lowest") return left.rating - right.rating || Date.parse(right.createdAt) - Date.parse(left.createdAt);
      if (activeSort === "pictures-first") return Number(right.pictures.length > 0) - Number(left.pictures.length > 0) || Date.parse(right.createdAt) - Date.parse(left.createdAt);
      if (activeSort === "videos-first") return Number(right.hasVideo) - Number(left.hasVideo) || Date.parse(right.createdAt) - Date.parse(left.createdAt);
      if (activeSort === "helpful") return right.helpfulCount - left.helpfulCount || Date.parse(right.createdAt) - Date.parse(left.createdAt);
      return Date.parse(right.createdAt) - Date.parse(left.createdAt);
    });
    return result;
  }, [activeSort, ratingFilter, reviews]);
  const pageCount = Math.max(1, Math.ceil(visibleReviews.length / reviewsPerPage));
  const currentPage = Math.min(page, pageCount);
  const pageReviews = visibleReviews.slice((currentPage - 1) * reviewsPerPage, currentPage * reviewsPerPage);
  const average = averageRating(reviews);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setError("");
    setNotice("");
    if (!formRating) { setError("Please choose a star rating."); return; }
    setSubmitting(true);
    try {
      const photo = values.get("photo");
      let pictureUrls: string[] = [];
      if (photo instanceof File && photo.size > 0) {
        const upload = new FormData();
        upload.set("image", photo);
        const uploadResponse = await fetch("/api/reviews/images", { method: "POST", credentials: "same-origin", body: upload });
        const uploadPayload = await uploadResponse.json().catch(() => ({}));
        if (!uploadResponse.ok || typeof uploadPayload.url !== "string") {
          throw new Error(typeof uploadPayload.error === "string" ? uploadPayload.error : "We could not upload your photo.");
        }
        pictureUrls = [uploadPayload.url];
      }
      const response = await fetch("/api/reviews", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating: formRating,
          title: values.get("title"),
          body: values.get("body"),
          name: values.get("name"),
          email: values.get("email"),
          company: values.get("company"),
          pictureUrls,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Review submission failed.");
      form.reset();
      setFormRating(0);
      setSelectedPhotoName("");
      setSelectedPhotoPreview("");
      setFormOpen(false);
      setNotice("Thank you for taking the time to share your experience. Your review has been submitted.");
      loadReviews(productId, true).then(setData).catch(() => {});
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We could not submit your review.");
    } finally {
      setSubmitting(false);
    }
  }

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const photo = event.currentTarget.files?.[0];
    if (!photo) return;
    if (selectedPhotoPreview) URL.revokeObjectURL(selectedPhotoPreview);
    setSelectedPhotoName(photo.name);
    setSelectedPhotoPreview(URL.createObjectURL(photo));
  }

  function removePhoto() {
    if (selectedPhotoPreview) URL.revokeObjectURL(selectedPhotoPreview);
    if (photoInput.current) photoInput.current.value = "";
    setSelectedPhotoName("");
    setSelectedPhotoPreview("");
  }

  return (
    <section className="customer-reviews" id="customer-reviews" aria-labelledby="customer-reviews-title">
      <h2 id="customer-reviews-title">Customer reviews</h2>
      {error ? <p className="review-status is-error" role="alert">{error}</p> : null}
      {notice ? <p className="review-status is-success" role="status">{notice}</p> : null}
      {!data ? <p className="review-loading">Loading reviews…</p> : !data.configured ? (
        <p className="review-loading">Customer reviews are being prepared.</p>
      ) : (
        <>
          <div className="review-summary">
            <div className="review-average">
              <Stars rating={average} />
              <strong>{reviews.length ? average.toFixed(2) : "0.00"} out of 5</strong>
              <span>Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}</span>
            </div>
            <div className="review-breakdown" aria-label="Reviews by star rating">
              {ratingCounts.map(({ rating, count }) => (
                <button className={ratingFilter === rating ? "is-active" : ""} type="button" onClick={() => { setRatingFilter(ratingFilter === rating ? null : rating); setPage(1); }} aria-pressed={ratingFilter === rating} key={rating}>
                  <span>{rating}★</span>
                  <span className="review-bar"><i style={{ width: `${reviews.length ? (count / reviews.length) * 100 : 0}%` }} /></span>
                  <span>{count}</span>
                </button>
              ))}
            </div>
            <button className="review-write-button" type="button" onClick={() => setFormOpen((open) => !open)}>{formOpen ? "Cancel review" : "Write a review"}</button>
          </div>

          {formOpen ? (
            <form className="review-form" onSubmit={submitReview}>
              <h3>Write a review</h3>
              <p>Your review of {productName} will be checked before it appears publicly.</p>
              <fieldset><legend>Rating</legend><div className="review-rating-input">{[1, 2, 3, 4, 5].map((rating) => <button type="button" className={rating <= formRating ? "is-filled" : ""} onClick={() => setFormRating(rating)} aria-label={`${rating} star${rating === 1 ? "" : "s"}`} aria-pressed={rating === formRating} key={rating}>★</button>)}</div></fieldset>
              <label>Review title<input name="title" required maxLength={120} placeholder="Summarise your review" /></label>
              <label>Review content<textarea name="body" required maxLength={3000} rows={5} placeholder="Tell us about the product" /></label>
              <label className="review-photo-input">Attach a photo (optional)<input ref={photoInput} name="photo" type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" onChange={choosePhoto} /><span>{selectedPhotoName || "JPG or PNG, up to 5 MB"}</span></label>
              {selectedPhotoPreview ? <div className="review-photo-preview"><img src={selectedPhotoPreview} alt="Selected review photo" /><button type="button" onClick={removePhoto}>Remove photo</button></div> : null}
              <div className="review-form-pair"><label>Display name<input name="name" required maxLength={80} autoComplete="name" /></label><label>Email address<input name="email" required maxLength={160} type="email" autoComplete="email" /></label></div>
              <label className="review-honeypot" aria-hidden="true">Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
              <p className="review-consent">Your email is used only to manage this review. By submitting, you agree to our <a href="/privacy-policy">privacy policy</a>.</p>
              <div className="review-form-actions"><button type="button" onClick={() => setFormOpen(false)}>Cancel</button><button type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit review"}</button></div>
            </form>
          ) : null}

          <div className="review-toolbar">
            <label>Sort reviews<select value={activeSort} onChange={(event) => { const nextSort = event.target.value as ReviewSort; setSort(sortHasContent(nextSort, reviews) ? nextSort : "recent"); setPage(1); }}><option value="recent">Most recent</option><option value="highest">Highest rating</option><option value="lowest">Lowest rating</option><option value="pictures">Only pictures</option><option value="pictures-first">Pictures first</option><option value="videos-first">Videos first</option><option value="helpful">Most helpful</option></select></label>
            {ratingFilter ? <button type="button" onClick={() => { setRatingFilter(null); setPage(1); }}>Clear {ratingFilter}-star filter</button> : null}
          </div>

          <div className="review-list">
            {pageReviews.length ? pageReviews.map((review) => <ReviewCard review={review} onPictureOpen={setExpandedPicture} key={review.id} />) : <p className="review-empty">No reviews match this filter.</p>}
          </div>
          {visibleReviews.length > reviewsPerPage ? <ReviewPagination page={currentPage} pageCount={pageCount} setPage={setPage} /> : null}
          {expandedPicture ? <ReviewPictureDialog picture={expandedPicture} onClose={() => setExpandedPicture(null)} /> : null}
        </>
      )}
    </section>
  );
}

function ReviewCard({ review, onPictureOpen }: { review: ProductReview; onPictureOpen: (picture: string) => void }) {
  const timestamp = Date.parse(review.createdAt);
  const date = Number.isFinite(timestamp)
    ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(timestamp)
    : "";
  return (
    <article className="review-card">
      <div className="review-card-heading"><Stars rating={review.rating} /><time dateTime={review.createdAt}>{date}</time></div>
      <p className="review-author">{review.reviewerName}</p>
      {review.title ? <h3>{review.title}</h3> : null}
      <p>{review.body}</p>
      {review.pictures.length ? <div className="review-pictures">{review.pictures.map((picture, index) => <button type="button" className="review-picture-button" onClick={() => onPictureOpen(picture)} aria-label={`Open customer review photo ${index + 1}`} key={picture}><img src={picture} alt={`Customer review photo ${index + 1}`} loading="lazy" /></button>)}</div> : null}
      {review.helpfulCount ? <span className="review-helpful">Helpful to {review.helpfulCount}</span> : null}
    </article>
  );
}

function ReviewPictureDialog({ picture, onClose }: { picture: string; onClose: () => void }) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="review-picture-dialog" role="dialog" aria-modal="true" aria-label="Customer review photo" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="review-picture-dialog-content">
        <button type="button" className="review-picture-dialog-close" onClick={onClose} aria-label="Close review photo">×</button>
        <img src={picture} alt="Customer review" />
      </div>
    </div>,
    document.body,
  );
}

function ReviewPagination({ page, pageCount, setPage }: { page: number; pageCount: number; setPage: (page: number) => void }) {
  const firstVisiblePage = Math.max(1, Math.min(page - 2, pageCount - 4));
  const pages = Array.from({ length: Math.min(5, pageCount) }, (_, index) => firstVisiblePage + index);
  return (
    <nav className="review-pagination" aria-label="Review pages">
      <button type="button" disabled={page === 1} onClick={() => setPage(1)} aria-label="First review page">«</button>
      <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous review page">‹</button>
      {pages.map((number) => <button type="button" className={number === page ? "is-active" : ""} aria-current={number === page ? "page" : undefined} onClick={() => setPage(number)} key={number}>{number}</button>)}
      <button type="button" disabled={page === pageCount} onClick={() => setPage(page + 1)} aria-label="Next review page">›</button>
      <button type="button" disabled={page === pageCount} onClick={() => setPage(pageCount)} aria-label="Last review page">»</button>
    </nav>
  );
}
