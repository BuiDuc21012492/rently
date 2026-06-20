package com.shario.specification;

import com.shario.entity.ProductEntity;
import com.shario.entity.ProductStatus;
import com.shario.entity.ReviewEntity;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

public class ProductSpecification {

    public static Specification<ProductEntity> filter(
        String keyword,
        List<UUID> categoryIds,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        Double rating,
        Double distance,
        Double userLat,
        Double userLng
    ) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Only show APPROVED products on the search/explore page
            predicates.add(criteriaBuilder.equal(root.get("status"), ProductStatus.APPROVED));

            // 1. Keyword search (fuzzy match on name and description)
            if (StringUtils.hasText(keyword)) {
                String pattern = "%" + keyword.toLowerCase() + "%";
                predicates.add(criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("description")), pattern)
                ));
            }

            // 2. Categories multi-select filter
            if (categoryIds != null && !categoryIds.isEmpty()) {
                predicates.add(root.get("category").get("id").in(categoryIds));
            }

            // 3. Price per day range (minPrice)
            if (minPrice != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("pricePerDay"), minPrice));
            }

            // 4. Price per day range (maxPrice)
            if (maxPrice != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("pricePerDay"), maxPrice));
            }

            // 5. Rating filter (average rating of product >= rating threshold)
            if (rating != null) {
                Subquery<Double> subquery = query.subquery(Double.class);
                Root<ReviewEntity> reviewRoot = subquery.from(ReviewEntity.class);
                subquery.select(criteriaBuilder.avg(reviewRoot.get("rating")));
                subquery.where(criteriaBuilder.equal(reviewRoot.get("rental").get("product"), root));
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(subquery, rating));
            }

            // 6. Distance filter (requires user coordinates)
            if (distance != null && userLat != null && userLng != null) {
                // Pythagorean theorem distance formula: 111.0 * sqrt((lat1 - lat2)^2 + (lng1 - lng2)^2)
                Expression<Double> latDiff = criteriaBuilder.diff(root.get("latitude"), userLat);
                Expression<Double> lngDiff = criteriaBuilder.diff(root.get("longitude"), userLng);
                Expression<Double> latDiffSq = criteriaBuilder.prod(latDiff, latDiff);
                Expression<Double> lngDiffSq = criteriaBuilder.prod(lngDiff, lngDiff);
                Expression<Double> sumSq = criteriaBuilder.sum(latDiffSq, lngDiffSq);
                Expression<Double> distanceExpr = criteriaBuilder.prod(criteriaBuilder.sqrt(sumSq), 111.0);
                predicates.add(criteriaBuilder.lessThanOrEqualTo(distanceExpr, distance));
            }

            return criteriaBuilder.and(predicates.toArray(Predicate[]::new));
        };
    }
}
