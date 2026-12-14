import type { Metadata } from "next";
import { PRIVATE_ROBOTS } from "@/lib/seo";
import { MyStories } from "./MyStories";

export const metadata: Metadata = { title: "Truyện của tôi", robots: PRIVATE_ROBOTS };

export default function MyStoriesPage() {
  return <MyStories />;
}
