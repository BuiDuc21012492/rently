"use client";

import { useState } from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryPills } from "@/components/home/CategoryPills";
import { OccasionSection } from "@/components/home/OccasionSection";
import { RecommendationSection } from "@/components/home/RecommendationSection";

export default function HomePage() {
  const [selectedCat, setSelectedCat] = useState("all");

  return (
    <main>
      {/* Section 1: Hero */}
      <HeroSection />

      {/* Section 2: Category Pills */}
      <CategoryPills selectedCat={selectedCat} onSelect={setSelectedCat} />

      {/* Section 3: Special Occasions */}
      <OccasionSection />

      {/* Section 4: Recommended Products */}
      <RecommendationSection />
    </main>
  );
}
