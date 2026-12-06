import type { Metadata } from "next";
import NoticeSimplifier from "../../components/NoticeSimplifier";

export const metadata: Metadata = { title: "Notice Simplifier" };

export default function NoticesPage() {
  return (
    <div className="wrap">
      <div className="tool-head">
        <h1 className="h2">Notice Simplifier</h1>
        <p>Paste the text of one university notice. English only for now. Always check the result against the original.</p>
      </div>
      <NoticeSimplifier />
    </div>
  );
}
