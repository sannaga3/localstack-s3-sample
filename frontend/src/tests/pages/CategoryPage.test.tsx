// カテゴリページのテスト
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { CategoryPage } from "../../pages/CategoryPage";

// テスト用ラッパー
const renderWithRouter = (component: React.ReactNode) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("CategoryPage", () => {
  it("ローディング後にカテゴリ管理セクションを表示する", async () => {
    renderWithRouter(<CategoryPage />);

    await waitFor(() => {
      expect(screen.getByText("カテゴリ管理")).toBeInTheDocument();
    });
  });

  it("カテゴリ一覧セクションを表示する", async () => {
    renderWithRouter(<CategoryPage />);

    await waitFor(() => {
      expect(screen.getByText("カテゴリ一覧")).toBeInTheDocument();
    });
  });

  it("MSWモックからカテゴリデータを表示する", async () => {
    renderWithRouter(<CategoryPage />);

    await waitFor(() => {
      expect(screen.getByText("風景")).toBeInTheDocument();
      expect(screen.getByText("人物")).toBeInTheDocument();
    });
  });
});
