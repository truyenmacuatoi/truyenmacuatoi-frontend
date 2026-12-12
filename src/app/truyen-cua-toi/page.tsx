import type { Metadata } from "next";
import { MyStories } from "./MyStories";

export const metadata: Metadata = { title: "Truyện của tôi" };

export default function MyStoriesPage() {
  return <MyStories />;
}
