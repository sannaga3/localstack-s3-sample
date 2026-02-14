// ホームページのテスト
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Home } from "../../pages/Home";

// テスト用ラッパー
const renderWithRouter = (component: React.ReactNode) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("Home", () => {
  it("ローディング後に画像一覧セクションを表示する", async () => {
    renderWithRouter(<Home />);

    // ローディング完了後に画像一覧が表示される
    await waitFor(() => {
      expect(screen.getByText("画像一覧")).toBeInTheDocument();
    });
  });

  it("画像アップロードボタンを表示する", async () => {
    renderWithRouter(<Home />);

    await waitFor(() => {
      expect(screen.getByText("📤 画像をアップロード")).toBeInTheDocument();
    });
  });

  it("カテゴリ選択セレクトボックスを表示する", async () => {
    renderWithRouter(<Home />);

    await waitFor(() => {
      expect(screen.getByText("すべてのカテゴリ")).toBeInTheDocument();
    });
  });
});
